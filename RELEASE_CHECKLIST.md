# VoxelCurve Release Checklist

This checklist is intentionally short. VoxelCurve is designed to be finished, deployed and then monitored at low frequency rather than continuously redesigned.

The user's unique final standard is `FINAL_STANDARD.txt`. This checklist implements its acceptance gates and cannot expand or reduce product scope. Latest user decision (2026-10-04): analytics is temporarily deferred. No provider is configured; analytics is not a current release blocker and must not be reported as enabled.

## 1. Automated gates

A release is not ready unless GitHub Actions is green.

CI currently runs:

- production dependency security audit;
- Astro / TypeScript checks;
- geometry regression and golden row fixture tests;
- independent NBT decoding and export cell parity;
- Chromium desktop/mobile, Firefox and WebKit mobile browser flows;
- Astro production build;
- production site audit;
- Title / Meta Description uniqueness;
- exactly one H1 per page;
- canonical host validation;
- internal-link validation;
- local-asset validation;
- exact Sitemap URL validation;
- 404 noindex validation;
- Cloudflare `_headers` validation and rejection of unsupported host redirects in `_redirects`;
- Open Graph PNG validation;
- JS/CSS performance budgets.

## 2. Core product pages

Verify these URLs on the production domain:

- [ ] `/`
- [ ] `/minecraft-circle-chart`
- [ ] `/how-to-make-a-circle-in-minecraft`
- [ ] `/minecraft-dome-generator`
- [ ] `/minecraft-oval-generator`
- [ ] `/about`
- [ ] `/contact`
- [ ] `/privacy`
- [ ] `/terms`
- [ ] `/disclaimer`

## 3. Circle generator

Test:

- [ ] odd diameter, e.g. 21;
- [ ] even diameter, e.g. 20;
- [ ] Thin;
- [ ] Thick;
- [ ] Filled;
- [ ] common preset buttons;
- [ ] Build Mode enter / exit;
- [ ] Build Mode hides site chrome and long-form content;
- [ ] Escape exits Build Mode on desktop;
- [ ] Center instructions;
- [ ] Edge instructions;
- [ ] progress save after refresh;
- [ ] Complete Segment;
- [ ] Complete Row;
- [ ] Undo;
- [ ] Reset progress;
- [ ] Fit / zoom;
- [ ] Copy link;
- [ ] Send to phone QR;
- [ ] PNG;
- [ ] Print;
- [ ] TXT;
- [ ] Litematic.

Golden counts:

- 11×11 Thin = 28 blocks
- 21×21 Thin = 56 blocks
- 31×31 Thin = 84 blocks

## 4. Oval generator

Test:

- [ ] odd/odd dimensions;
- [ ] even/odd dimensions;
- [ ] extreme wide oval;
- [ ] extreme tall oval;
- [ ] Thin / Thick / Filled;
- [ ] guided rows;
- [ ] exports;
- [ ] share state.

## 5. Dome generator

Test:

- [ ] hemisphere shortcut;
- [ ] low dome;
- [ ] tall dome;
- [ ] Thin shell;
- [ ] Thick shell;
- [ ] Filled;
- [ ] layer count;
- [ ] layer block count;
- [ ] Previous / Next layer;
- [ ] direct Layer N jump;
- [ ] Ghost Layer;
- [ ] row boundary delta;
- [ ] Complete Segment;
- [ ] Complete Row;
- [ ] Complete Layer;
- [ ] local progress restore;
- [ ] PNG exports current layer;
- [ ] Print includes blueprint + full plan;
- [ ] TXT includes Layer / Row / Segment instructions;
- [ ] Litematic.

## 6. Litematic manual import gate

Automated tests validate NBT metadata, V6/3700 version pairing, metadata tag types and every occupied palette cell and its orientation against geometry, but **do not claim full real-world compatibility until these files have been imported into a supported Litematica workflow**.

Manual gate:

- [ ] Circle odd
- [ ] Circle even
- [ ] Oval
- [ ] Dome hollow
- [ ] Dome filled
- [ ] Stone Bricks palette
- [ ] fallback Stone palette
- [ ] imported block count equals VoxelCurve block count
- [ ] origin and orientation are correct

Record the Minecraft / Litematica versions used for validation.

## 7. Mobile

Check at approximately 375px width on:

- [ ] iOS Safari
- [ ] Android Chrome

Verify:

- [ ] Build Mode fills the viewport without horizontal overflow;
- [ ] Blueprint appears before settings;
- [ ] Build controls remain usable in Build Mode;
- [ ] Shape settings collapse;
- [ ] mobile navigation opens and closes;
- [ ] pinch zoom works;
- [ ] double-click / double-tap returns the blueprint to Fit;
- [ ] dragging pans without marking progress;
- [ ] no horizontal page overflow;
- [ ] 44px touch targets;
- [ ] QR dialog fits;
- [ ] large Dome layer controls remain usable.

## 8. Desktop browser smoke test

Check:

- [ ] Chrome
- [ ] Firefox
- [ ] Edge
- [ ] Safari when available

## 9. Repository security

- [ ] Private vulnerability reporting or the documented private contact email is usable.
- [ ] Public Geometry / Export / Browser issue templates are available.
- [ ] Exploit details are kept out of public Issues.

## 10. Cloudflare / domain

- [ ] `https://voxelcurve.com` loads over HTTPS
- [ ] Cloudflare Bulk Redirect: `www.voxelcurve.com/*` → `https://voxelcurve.com/:splat` with 301
- [ ] Cloudflare Bulk Redirect: `voxelcurve.pages.dev/*` → `https://voxelcurve.com/:splat` with 301
- [ ] Preserve query string + subpath/path suffix on both Bulk Redirects
- [ ] Disable Include subdomains so Pages commit/branch previews remain accessible and noindex
- [ ] Preview Pages hosts are noindex
- [ ] CSP does not block the tool
- [ ] QR dynamic import works under CSP
- [ ] Litematic dynamic import works under CSP
- [ ] static hashed assets receive immutable cache headers
- [ ] `npm run release:check` passes against the production domain and redirects

## 11. Search

- [ ] `https://voxelcurve.com/sitemap.xml` returns 200
- [ ] `https://voxelcurve.com/robots.txt` returns 200
- [ ] Submit Sitemap to Google Search Console
- [ ] Submit Sitemap to Bing Webmaster Tools
- [ ] Inspect homepage
- [ ] Inspect Circle Chart
- [ ] Inspect Circle Guide
- [ ] Inspect Dome
- [ ] Inspect Oval

Do not submit fragment states as URLs.

## 12. Social sharing

- [ ] `og.png` is 1200×630
- [ ] shared homepage shows VoxelCurve preview
- [ ] Copy Link always uses `voxelcurve.com`
- [ ] QR always encodes `voxelcurve.com`

## 13. Performance

Automated bundle budgets are only a guardrail.

After production deployment, run Lighthouse / PageSpeed on:

- [ ] homepage desktop
- [ ] homepage mobile
- [ ] Dome mobile

Target lab scores:

- Performance ≥ 95
- Accessibility ≥ 95
- Best Practices ≥ 95
- SEO ≥ 95

Treat field Core Web Vitals as the real long-term signal.

## 14. Monitoring cadence

After the release is stable:

### Week 2

Check:

- indexing;
- Sitemap;
- crawl errors;
- 404;
- Core Web Vitals;
- initial queries.

### Week 6

Check:

- impressions;
- query distribution;
- CTR;
- Circle vs Chart vs Guide vs Dome/Oval visibility.

### Week 12

Decide:

- leave stable;
- make small evidence-based fixes;
- invest further only if search data justifies it.

Avoid redesigning VoxelCurve without evidence after release.


## V11 release-candidate supplement (2026-12-14)
The legacy FINAL_STANDARD.txt remains frozen for the original 10 URLs and Geometry V4. The approved expansion request is implemented separately, with 15 new routes in V11_RELEASE.json and the bounded changes documented in docs/V11-RELEASE-EVIDENCE.md. Candidate activation is on the feature branch only. Verify all new routes and retain original CI/production checks. New multi-material game formats stay QA-only until actual Litematica/WorldEdit import; no claim of in-game verification. Banner recipes and command syntax remain explicitly versioned and unverified in-game. The real game checks and the resulting scope difference must be reported, not treated as passed. No new analytics, ads, infrastructure, or release service.
