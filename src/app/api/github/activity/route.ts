import { unstable_cache } from "next/cache";
import { refreshSeconds, type GitHubActivity } from "../../../../content/contributions";
import { GitHubUnavailable, retrieveAnnual, retrievePublicTotals } from "../../../../lib/github/activity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cachePolicy = { revalidate: refreshSeconds };

function cachedSource<T>(key: string, load: () => Promise<T>) {
  let lastGood: T | null = null;
  let retryAt = 0;
  let pending: Promise<T | null> | undefined;

  const read = unstable_cache(async () => {
    if (Date.now() < retryAt) throw new GitHubUnavailable(retryAt);
    try {
      return await load();
    } catch (error) {
      retryAt = error instanceof GitHubUnavailable ? error.retryAt : Date.now() + 5 * 60_000;
      // An error leaves the previous successful Next Data Cache entry intact.
      throw new GitHubUnavailable(retryAt);
    }
  }, [key], cachePolicy);

  return () => {
    pending ??= read().then(data => {
      lastGood = data;
      return data;
    }, () => lastGood).finally(() => {
      pending = undefined;
    });
    return pending;
  };
}

const getPublicTotals = cachedSource("contributions-public-v1", retrievePublicTotals);

function publicOnlyToken() {
  const token=process.env.GITHUB_CONTRIBUTIONS_TOKEN?.trim();
  return token && /^(ghp_[a-zA-Z0-9]{36}|[a-fA-F0-9]{40})$/.test(token) ? token : undefined;
}

const getAnnual = cachedSource("contributions-annual-v1", async () => {
  const token=publicOnlyToken();
  if (!token) throw new GitHubUnavailable();
  return retrieveAnnual(token);
});

export async function GET() {
  const [publicTotals, annual] = await Promise.all([
    getPublicTotals(),
    publicOnlyToken() ? getAnnual() : null,
  ]);
  const activity: GitHubActivity = { publicTotals, annual };
  return Response.json(activity, { headers: { "Cache-Control": "no-store" } });
}
