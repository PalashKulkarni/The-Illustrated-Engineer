# Deploy to Vercel Hobby

The Illustrated Engineer is built to run at the root of the intended production URL, https://palash-being-built.vercel.app/. Confirm that hostname in the Vercel dashboard when assigning it. Use a personal GitHub repository as the project source.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Node.js | 24.x |
| Root directory | Repository root |
| Install command | npm ci |
| Build command | npm run build |
| Output directory | Framework default |
| Production branch | main |
| System environment variables | Expose Vercel system environment variables |

[Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables) · [Hobby limits](https://vercel.com/docs/limits)

| Variable | Environment | Meaning |
| --- | --- | --- |
| NEXT_PUBLIC_GA_MEASUREMENT_ID | Production | Public measurement ID G-RMNW1Z0ZGL for the production stream. |
| GITHUB_CONTRIBUTIONS_TOKEN | Production, optional | Secret classic GitHub PAT with every scope unchecked, for annual public GitHub activity. |
| PORTFOLIO_INDEXING | Production, optional | Leave unset or 0 for the first deploy. Set to 1 after verifying the production root and domain. |
| JOURNEY_ANALYTICS_TEST_MODE | Local only | Set to 1 to exercise the in-browser analytics mock. |

The public runtime assets total 21.55 MB. The ten VP9 WebMs account for about 20.08 MB. They load as visitors enter each scene, with only the welcome take requested on the initial desktop visit. Media transfer is the main potential Hobby resource cost. Vercel documents 100 GB of included Fast Data Transfer for Hobby and a 100 MB static upload limit. Short visits use less media, and CDN transfer varies with caching and browser range requests. The GitHub route is the only application function that makes upstream data requests. [Vercel limits](https://vercel.com/docs/limits) · [CDN transfer](https://vercel.com/docs/manage-cdn-usage)

## Release checks

1. Publish only the intended main branch to the personal GitHub repository The-Illustrated-Engineer. In Vercel, connect the repository on Hobby and apply the settings above.
2. Assign the intended hostname if available and deploy. Check the production root, all six chapters, public assets, response from /api/github/activity and privacy preferences. Confirm Vercel Previews remain untracked and unindexed.
3. After an opted-in live visit, check one page view and representative custom events in GA4 DebugView and Realtime. Review [the stream settings and analytics checklist](analytics.md).
4. Enable PORTFOLIO_INDEXING for Production and redeploy. Verify the root canonical, one-entry sitemap and robots.txt. Previews keep their noindex metadata.

## GitHub activity

The server route uses independent Next.js Data Cache entries for public totals and the annual contribution calendar. Both revalidate after 24 hours. The browser does not cache the combined response. Public totals are GitHub stars on owned non-fork repositories, authored public pull requests and authored public issues. The optional token allows the annual calendar and public repository count to be fetched through GitHub GraphQL. Requests are bounded at 6.5 seconds per source.

A best-effort warm-instance cache coalesces concurrent requests and backs off after rate limits. Next.js can reuse successful entries while they remain in the platform cache. If a source is unavailable, the page uses the dated calendar snapshot and labelled historical values, or marks the metric as unavailable. GSSoC results are fixed editorial data. [Vercel Data Cache](https://vercel.com/docs/runtime-cache/data-cache)
