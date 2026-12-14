export const githubLogin = "PalashKulkarni";
export const githubProfile = `https://github.com/${githubLogin}`;

export const historicalGitHub = {
  stars: 44,
  pulls: 49,
  issues: 44,
  repositories: 29,
} as const;

export const gsSoc2026 = {
  name: "GirlScript Summer of Code",
  year: 2026,
  leaderboard: "https://gssoc.girlscript.org/leaderboard",
  rank: 555,
  participants: 47924,
  standing: "Top 2%",
  merged: 28,
  repositories: 17,
  score: 8017,
  badges: 12,
} as const;

export type CalendarDay = { date: string; count: number; level: number };
export type ContributionCalendar = {
  from: string;
  to: string;
  days: CalendarDay[];
  total: number;
  activeDays: number;
};
export type GitHubActivity = {
  publicTotals: { stars: number; pulls: number; issues: number; refreshedAt: string } | null;
  annual: ContributionCalendar & {
    repositories: number | null;
    refreshedAt: string;
  } | null;
};

export const historicalActivity: GitHubActivity = { publicTotals: null, annual: null };
export const refreshSeconds = 86400;

