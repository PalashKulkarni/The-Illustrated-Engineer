# Content & System Maintenance

This guide preserves the full technical maintenance reference for **The Illustrated Engineer**—covering repository structure, content registries, project registration rules, media timing, animation pacing, environment variables, and verification checks.

## Maintain the content

| Information | Where to change it |
| --- | --- |
| Name and introduction | [portfolio.ts](../src/content/portfolio.ts) holds `portfolio.ownerName`. Edit `identity.role` and `identity.introduction` in [illustrated.ts](../src/content/illustrated.ts). |
| Education and CGPA | Update `education.institution`, `degree`, `startYear` and `endYear`, and `academicResults.firstYearCgpa` in [education.ts](../src/content/education.ts). The active chapter reads `foundations.perspective` and `interests` from [illustrated.ts](../src/content/illustrated.ts). |
| Competitive programming | Edit `solver.ratings`, `solver.solved`, `solver.contests`, `solver.platforms` and `solver.favorites` in [problem-solver.ts](../src/content/problem-solver.ts). Ratings are peak achievements. |
| GitHub and GSSoC | Edit `githubLogin`, `githubProfile`, `historicalGitHub` and `gsSoc2026` in [contributions.ts](../src/content/contributions.ts). Update `calendarSnapshot` in [contribution-calendar.ts](../src/content/contribution-calendar.ts) from a real dated GitHub capture. |
| Projects | Edit `projectNames` and the matching `exhibits` entry in [work.ts](../src/content/work.ts). The entry holds `caption`, `description`, `stack`, `source`, `architecture`, `notes` and `evidence`. |
| Chapter labels and ending | Edit `chapterById` in [chapters.ts](../src/content/chapters.ts) and keep its IDs stable. Edit `ending.thanks`, `reflection`, `signOff` and `contacts` in [ending.ts](../src/content/ending.ts). Contact IDs (`email`, `linkedin`, `github`) are analytics identifiers. |
| Character videos and stills | Store optimized files under [public/illustrated/motion](../public/illustrated/motion). Register sources and the last frame of each take in [clips.ts](../src/features/journey/character/clips.ts) and crop sizes, stills and playback endpoints in [performances.ts](../src/features/journey/character/performances.ts). The hosted asset allowlist in [proxy.ts](../src/proxy.ts) follows the performance registry (`publicClipFiles`). Keep source masters in the private archive. |
| Dialogue | Edit `dialogue` and `exhibitDialogue` cue `start`/`end` seconds in [illustrated-dialogue.ts](../src/content/illustrated-dialogue.ts). Check timing against the original audio and use matching poster and resting frames. See the [character media guide](media.md). |
| Animation | Shared easing and duration live in `pacing` in [cinematic-progress.ts](../src/features/journey/motion/cinematic-progress.ts). Raw scroll and presented progress are managed in [scroll-progress.tsx](../src/features/journey/motion/scroll-progress.tsx). Work scene timing lives in [scroll-scene.tsx](../src/features/journey/chapters/work/scroll-scene.tsx). |
| Analytics and SEO | See [analytics configuration](../src/lib/analytics/config.ts), [typed events](../src/lib/analytics/events.ts) and [site.ts](../src/config/site.ts) for metadata, the canonical URL and the indexing gate. |

## Adding or updating projects

Keep existing project IDs (`restaurant`, `rescuel`, `quantumtrade`, `illustrated`) stable when changing titles, links, captions or stack descriptions.

To add a project after editorial approval:

1. Pick one stable ID in `projectNames` and add the matching entry to `exhibits` and `exhibitOrder` in [work.ts](../src/content/work.ts).
2. Supply the corresponding montage art, exhibit component registration and demonstration fixture if needed in [src/features/journey/chapters/work](../src/features/journey/chapters/work).
3. Wire any approved performance in `exhibitPerformances` ([performances.ts](../src/features/journey/character/performances.ts)) and `exhibitDialogue` ([illustrated-dialogue.ts](../src/content/illustrated-dialogue.ts)), and supply the associated runtime files in [public/illustrated/motion](../public/illustrated/motion) and [clips.ts](../src/features/journey/character/clips.ts).
4. Rerun the asset and journey checks (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`).

Keep demonstration fixtures separate from verified project facts and clearly label simulated data in the exhibit.

## Repository layout

- [src/app](../src/app) contains App Router entries, global styles, SEO endpoints (`robots.ts`, `sitemap.ts`) and the GitHub route handler (`/api/github/activity`).
- [src/features/journey](../src/features/journey) assembles the six chapters. Chapter-specific art and exhibit logic sit alongside chapter markup. The `character` directory owns shared media playback and the `motion` directory owns scroll sampling and cinematic interpolation.
- [src/content](../src/content) contains owner-approved facts, editorial text, chapter and project identifiers, and dialogue. Work demonstration fixtures and calculations live in the Work chapter.
- [src/lib/analytics](../src/lib/analytics), [src/lib/github](../src/lib/github) and [src/config](../src/config) contain analytics, server-side GitHub data retrieval and site configuration.
- [public/illustrated](../public/illustrated) contains optimized runtime art and media. [docs](.) covers deployment, analytics, media and maintenance. [tests](../tests) covers data validation, analytics and runtime asset references.

## Environment variables

| Environment variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Set to `G-RMNW1Z0ZGL` for Vercel Production. Tracking requires the production hostname and visitor consent. |
| `GITHUB_CONTRIBUTIONS_TOKEN` | Optional server-only classic GitHub token with every scope unchecked. Annual GitHub activity falls back to the dated local snapshot when unavailable. |
| `PORTFOLIO_INDEXING` | Leave unset or at `0` until the approved hostname and public root have passed live verification. |
| `JOURNEY_ANALYTICS_TEST_MODE` | Optional local value of `1` to exercise consent and analytics with a mock data layer. |

The default local experience requires no secrets. See [.env.example](../.env.example), the [analytics guide](analytics.md) and the [deployment & GitHub data notes](deployment.md#github-activity).

## Local build & verification notes

Use Node.js 24 and its bundled npm:

```sh
npm ci
npm run dev
```

Before running a production build in the same checkout, stop the development server:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Next.js generates route types during `npm run typecheck` (`next typegen && tsc --noEmit`). The intended host is Vercel using the committed npm lockfile (`package-lock.json`) and Node.js 24. See the [deployment guide](deployment.md).
