# Shared SEO Drift adoption

The existing SEO_BASELINE.json contains accepted historical production observations for 10 pages, measured 2026-10-05T01:59:38.597Z. Project only route, HTTP, canonical, robots and sitemap fields from that record. Retain the original baseline and keyword/title/H1/schema gate unchanged. The existing explicit npm run release:check now retains observed fields from the same HTTP requests, including failed/incomplete checks. The shared comparator is advisory and never changes the release check exit status. Output stays outside dist and is ignored. No new schedule, HTTP request, dependency, deployment or gate. No fresh production or indexation claim.

Source baseline blob: f94a62e51125bc0d47341b9cd0d45e6da15f61cd; shared comparator blob: c3f0305f0f68032219d16366d10373f8d3d65ca0.
