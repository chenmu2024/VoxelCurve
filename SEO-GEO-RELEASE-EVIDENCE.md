# SEO and quality repair evidence — 2026-10-29

Candidate branch: `fix/seo-quality-audit`, based on `046a08add5ac1db2068d685323e7d3daefdce49e`.
Production: https://voxelcurve.com. This candidate has **not** been merged or deployed to production.
Engineering standard: Website-Starter-Standard `b5b7512d9e777e1730390b40efd43ceb98360081` (fast-forward check completed).
Existing-site maintenance only; no new keywords, pages, services or commercial research decisions.

## Findings and changes

| Priority | Evidence | Repair |
|---|---|---|
| P2 | Repository API reports `private: true`; About, Contact and all tool method sections promise public source/issue access | Route readers to on-page methods and the existing support email; remove the private repository as Organization `sameAs`. Repository visibility is unchanged. |
| P2 | Canvas and workspace actions require JavaScript; no `noscript` alternative existed | Explicit notice on all three tools, with working static chart/guide/method links; hide inactive workspace when JavaScript is disabled. |
| P2 | Circle chart scroll container lacked a keyboard focus stop or accessible region name | Named focus region, arrow-key scrolling, column scopes and visible help. Counts, previews and preset links are unchanged. |
| P2 | Wheel/pointer-move handlers drew immediately for every event | Coalesce high-frequency drawing with requestAnimationFrame. Fit, zoom buttons, geometry and progress updates remain immediate. |
| P3 | Mobile menu summary was 40×40px despite the existing 44px design requirement | Restore 44×44px target; use existing emerald focus color on dark header/workspace surfaces. |
| P2 | Full npm audit: 7 affected development/toolchain packages (4 moderate, 3 high); production dependency audit: 0 | Astro 7.2.8 → 7.3.3; Vitest 4.1.11 → 4.1.12; compatible transitive fixes in lockfile. Full audit now 0. No new direct dependency. |

## Executed checks

Runtime: Node 22.23.4, npm 11.21.0, Windows. The first baseline run used host Node 24; final checks use the declared Node 22 range.

| Check | Result | Evidence |
|---|---|---|
| `npm run check` | PASS | 42 files, 0 errors/warnings/hints, plus tsc. |
| `npm test` | PASS | 6 files / 220 tests, including geometry extremes, fixtures and independent NBT decoding. No geometry source or fixtures changed. |
| `npm run build` | PASS | 11 static HTML files including 404. |
| `npm run audit` | PASS | All 10 canonical pages; 52 locked phrases and destinations; unique metadata, H1s, internal links/assets, sitemap, robots, JSON-LD entity references and visible methods. Approximately 26KB JS and 8KB CSS gzip. |
| `npm audit` / `npm run security:audit` | PASS | 0 vulnerabilities in full and production dependency trees. |
| `npm run test:browser` | PASS | 80 tests: Chromium desktop/mobile, Firefox, WebKit mobile. New chart keyboard and no-JS tests run in all four projects. |
| Live raw HTML vs candidate | PASS | All 10 live pages 200; title, H1, canonical and robots preserved exactly. Nine descriptions preserved; `/contact` description corrected to advertise email support rather than inaccessible GitHub issues. |
| `npm run release:check` against existing production | PASS | 10 routes, robots, sitemap, real noindex 404, 301 www/pages.dev redirects preserving subpath and query (17 checks). This verifies the incumbent deployment, not release of this candidate. |
| `git diff --check` | PASS | No whitespace errors. |

The first browser baseline lacked the required Chromium executable; Firefox/WebKit passed 36 tests. After installing the pinned Playwright Chromium, the first candidate passed 79/80: WebKit caught deferred Fit rendering. Drawing was narrowed to wheel/pointer-move events and the full final suite passed 80/80. No assertion was weakened or replaced.

## Lab performance

Lighthouse 13.6.0, Chrome for Testing 151, one measured run per row. Mobile uses Lighthouse simulated mobile throttling. These are lab results, not CrUX or field INP. Production and localhost have different network conditions; the difference is not proof of a speed improvement.

| Target | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Existing production homepage mobile | 100 | 100 | 100 | 100 | 1.1s | 10ms | 0 |
| Existing production homepage desktop | 100 | 100 | 100 | 100 | 0.3s | 0ms | 0 |
| Existing production dome mobile | 100 | 100 | 100 | 100 | 0.9s | 0ms | 0 |
| Final candidate homepage mobile, local | 100 | 100 | 100 | 100 | 1.0s | 0ms | 0 |

PageSpeed API attempt returned 429 (shared quota exhausted); local Lighthouse supplied the actual lab evidence. Minor render-blocking/dependency-tree suggestions remain; replacing stable CSS loading is not justified by these measurements.

## Preserved and unavailable evidence

- Unchanged routes, title/H1 ownership, canonical/robots/sitemap, 52 keywords, geometry v4, saved-progress keys, exports, usage events and deferred analytics. No redirect, legal-page or navigation-label migration.
- Existing 12 chart previews/counts and 11/21/31 worked guide examples remain in raw HTML. No synonym pages, filler expansion, invented publication date or fabricated reviews added.
- SoftwareApplication remains truthful without invented ratings. Schema syntax and identity checks do not prove Google rich-result eligibility. Google's [software app documentation](https://developers.google.com/search/docs/appearance/structured-data/software-app) requires a rating/review for that specific rich result.
- NOT RUN: GSC/Bing query/ranking/indexation inspection, CrUX field LCP/INP/CLS, physical phones, Minecraft/Litematica import, mail delivery to the existing address, final candidate deployment/production checks.
- No ranking guarantee is inferred from audits. Existing search-critical metadata was protected; actual ranking drift requires Search Console data.
- Rollback: revert this candidate commit and redeploy the prior revision; no schema migration or progress-format change is involved.

Decision: local repair verification PASS; production release PENDING explicit owner authorization and normal CI/release gates.
