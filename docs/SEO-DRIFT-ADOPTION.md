# Shared SEO Drift adoption

The existing SEO_BASELINE.json contains accepted historical production observations for 10 pages, measured 2026-10-05T01:59:38.597Z. Project only route, HTTP, canonical, robots and sitemap fields from that record. Retain the original baseline and keyword/title/H1/schema gate unchanged. The existing explicit npm run release:check now retains observed fields from the same HTTP requests, including failed/incomplete checks. The shared comparator is advisory and never changes the release check exit status. Output stays outside dist and is ignored. No new schedule, HTTP request, dependency, deployment or gate. No fresh production or indexation claim.

Source baseline blob: f94a62e51125bc0d47341b9cd0d45e6da15f61cd; shared comparator blob: c3f0305f0f68032219d16366d10373f8d3d65ca0.

## Accepted expansion baseline — 2026-12-14

Replace the 10-route projection with the 25 actual production observations from V11.1 live QA run [49228065179](https://github.com/chenmu2024/VoxelCurve/actions/runs/49228065179), artifact 16723713127, `seo-live.json`. Observed 2026-12-14T06:34:26.639Z. All 25 routes returned 200 with exact canonical, expected robots meta and sitemap membership. The downloaded drift report compared all original 10 routes and contained only 15 informational NEW_OBSERVED_ROUTE findings, no other differences. Preserve the original historical SEO_BASELINE.json and all independent checks. The new baseline describes V11.1 observed production, not fresh V11.2 live validation or actual search indexing. V11.2 retains the same 25 canonical routes. No new schedule or runtime dependency.
