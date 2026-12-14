import { githubLogin, type CalendarDay, type GitHubActivity } from "../../content/contributions";

const origin = "https://api.github.com";
const dayMs = 86400000;
const levels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

export class GitHubUnavailable extends Error {
  constructor(readonly retryAt = Date.now() + 5 * 60_000) {
    super("GitHub data unavailable");
  }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new GitHubUnavailable();
  return value as Record<string, unknown>;
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new GitHubUnavailable();
  return value;
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new GitHubUnavailable();
  return value;
}

function dateOnly(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new GitHubUnavailable();
  const time = Date.parse(value);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new GitHubUnavailable();
  return value;
}

async function request(path: string, init: RequestInit) {
  const response = await fetch(origin + path, {
    ...init,
    cache: "no-store",
    redirect: "error",
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...init.headers,
    },
  });
  if (!response.ok) {
    const retry = Number(response.headers.get("retry-after"));
    const reset = Number(response.headers.get("x-ratelimit-reset"));
    throw new GitHubUnavailable(Math.max(
      Date.now() + 5 * 60_000,
      retry > 0 ? Date.now() + retry * 1000 : 0,
      response.headers.get("x-ratelimit-remaining") === "0" && reset > 0 ? reset * 1000 : 0,
    ));
  }
  return response;
}

async function publicStars(signal: AbortSignal) {
  const seen = new Set<number>();
  let stars = 0;
  // A page advertised by Link must be read before publishing a total.
  for (let page = 1; page <= 30; page++) {
    const response = await request(`/users/${githubLogin}/repos?type=owner&sort=full_name&per_page=100&page=${page}`, { signal });
    for (const entry of list(await response.json())) {
      const repo = record(entry);
      const id = count(repo.id);
      if (seen.has(id) || repo.private !== false || typeof repo.fork !== "boolean" ||
          String(record(repo.owner).login).toLowerCase() !== githubLogin.toLowerCase()) throw new GitHubUnavailable();
      seen.add(id);
      if (!repo.fork) stars += count(repo.stargazers_count);
    }
    if (!response.headers.get("link")?.includes('rel="next"')) return stars;
  }
  throw new GitHubUnavailable();
}

async function authored(kind: "pr" | "issue", signal: AbortSignal) {
  const query = new URLSearchParams({ q: `author:${githubLogin} is:public is:${kind}`, per_page: "1" });
  const data = record(await (await request(`/search/issues?${query}`, { signal })).json());
  if (data.incomplete_results !== false) throw new GitHubUnavailable();
  return count(data.total_count);
}

export async function retrievePublicTotals(): Promise<NonNullable<GitHubActivity["publicTotals"]>> {
  const signal = AbortSignal.timeout(6500);
  const [stars, pulls, issues] = await Promise.all([publicStars(signal), authored("pr", signal), authored("issue", signal)]);
  return { stars, pulls, issues, refreshedAt: new Date().toISOString() };
}

const annualQuery = `query Activity($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalRepositoriesWithContributedCommits
      totalRepositoriesWithContributedIssues
      totalRepositoriesWithContributedPullRequests
      totalRepositoriesWithContributedPullRequestReviews
      commitContributionsByRepository(maxRepositories: 100) { repository { id isPrivate } }
      issueContributionsByRepository(maxRepositories: 100) { repository { id isPrivate } }
      pullRequestContributionsByRepository(maxRepositories: 100) { repository { id isPrivate } }
      pullRequestReviewContributionsByRepository(maxRepositories: 100) { repository { id isPrivate } }
      totalRepositoryContributions
      repositoryContributions(first: 100) {
        pageInfo { hasNextPage }
        nodes { repository { id isPrivate } }
      }
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
  }
}`;

function repositoryTotal(collection: Record<string, unknown>) {
  const ids = new Set<string>();
  const created = record(collection.repositoryContributions);
  const groups = [
    [collection.commitContributionsByRepository, collection.totalRepositoriesWithContributedCommits],
    [collection.issueContributionsByRepository, collection.totalRepositoriesWithContributedIssues],
    [collection.pullRequestContributionsByRepository, collection.totalRepositoriesWithContributedPullRequests],
    [collection.pullRequestReviewContributionsByRepository, collection.totalRepositoriesWithContributedPullRequestReviews],
    [created.nodes, collection.totalRepositoryContributions],
  ];
  if (record(created.pageInfo).hasNextPage !== false) return null;
  for (const [value, total] of groups) {
    const rows = list(value);
    const group = new Set<string>();
    for (const row of rows) {
      const repo = record(record(row).repository);
      if (typeof repo.id !== "string" || !repo.id || repo.isPrivate !== false) return null;
      group.add(repo.id);
    }
    if (group.size !== count(total)) return null;
    group.forEach(id => ids.add(id));
  }
  return ids.size;
}

export function parseAnnual(body: unknown, from: string, to: string): NonNullable<GitHubActivity["annual"]> {
  const envelope = record(body);
  if (envelope.errors !== undefined) throw new GitHubUnavailable();
  const collection = record(record(record(envelope.data).user).contributionsCollection);
  const calendar = record(collection.contributionCalendar);
  const days: CalendarDay[] = list(calendar.weeks).flatMap(week =>
    list(record(week).contributionDays).map(raw => {
      const day = record(raw);
      const level = levels.indexOf(String(day.contributionLevel));
      const result = { date: dateOnly(day.date), count: count(day.contributionCount), level };
      if (level < 0 || (level === 0) !== (result.count === 0)) throw new GitHubUnavailable();
      return result;
    }),
  ).filter(day => day.date >= from && day.date <= to);
  days.sort((a, b) => a.date.localeCompare(b.date));
  const first = Date.parse(from);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  if (days.length !== (Date.parse(to) - first) / dayMs + 1 ||
      days.some((day, i) => Date.parse(day.date) !== first + i * dayMs) ||
      total !== count(calendar.totalContributions)) throw new GitHubUnavailable();

  return {
    repositories: repositoryTotal(collection),
    refreshedAt: new Date().toISOString(), from, to, days, total,
    activeDays: days.filter(day => day.count > 0).length,
  };
}

export async function retrieveAnnual(token: string) {
  const headers = { Authorization: `Bearer ${token}` };
  const signal = AbortSignal.timeout(6500);
  // Only accept a classic token with no OAuth scopes. GitHub can include
  // private/internal events in the same collection for broader credentials.
  const identity = await request("/user", { headers, signal });
  if (identity.headers.get("x-oauth-scopes") !== "") throw new GitHubUnavailable();
  await identity.body?.cancel();

  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 364 * dayMs).toISOString();
  const to = now.toISOString();
  const response = await request("/graphql", {
    method: "POST", signal, headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query: annualQuery, variables: { login: githubLogin, from, to } }),
  });
  return parseAnnual(await response.json(), from.slice(0, 10), to.slice(0, 10));
}
