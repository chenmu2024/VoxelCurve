# UI verification — 2026-10-29

Scope: existing VoxelCurve tool workspace (Operate), chart/guide and support pages (Read). Existing brand, layout and `DESIGN.md` retained. No redesign or new public routes.

## Captured flow and observations

1. Production homepage mobile/desktop: working tool entry; existing compact header, controls and blueprint retained. On narrow phones, the full blueprint requires scrolling; Build Mode supplies the focused workflow.
2. Production completion: marking a segment advances to row 2 and changes progress from 0% to 8%; Undo restores the initial state. No progress-format changes.
3. Production sharing: Send to phone opens a rendered QR dialog with canonical blueprint link; close and Escape flows verified. Downloads/print verified by automated tests.
4. Candidate circle chart, 390px: counts/previews remain visible; horizontal overflow is contained in the table. Added scrolling help and a named focusable region. Keyboard ArrowRight scrolling verified in all browser projects.
5. Candidate Build Mode, 360×800: blueprint above instructions; completion button within viewport, 46px high. No horizontal page overflow. Short portrait and landscape cases also pass existing browser tests.
6. Candidate normal workspace at 768×1024, 1024×900 and 1440×1000: screenshot review and DOM width checks show no page overflow; stacked/two-/three-column layout behavior retained. Viewport override reset after review.
7. No-JS recovery: all three tools hide inactive workspaces, show explanatory links and retain static methods/examples; following the chart link yields 12 real table rows. Automated in four browser projects; no manual no-JS screenshot captured.

Screenshot set, raw Lighthouse JSON, raw live-vs-candidate metadata and test logs are delivered with the separate local audit report. Evidence was captured in this audit, not borrowed from the old SEO baseline.

| Area | Result | Evidence |
|---|---|---|
| Core tasks, odd/even/extreme/invalid sizes | PASS | Existing geometry tests and browser paths, including max circle, empty layers, clamp/normalization. |
| Progress, undo, reload, storage failure | PASS | Persistent saved/restored/unavailable state tests. |
| Share/QR, PNG/TXT/Litematic, print | PASS | Browser download checks, QR canvas/link, print sheet; exports compared independently in unit tests. |
| Mobile 360/375/390, tablet 768, laptop 1024, desktop 1440 | PASS | Captured views plus browser geometry/overflow assertions; emulation only. |
| Keyboard/chart focus and scrolling | PASS | Existing guide region tests plus new circle chart regression. |
| Focus/target size/contrast | PASS within reviewed scope | Menu 44×44; emerald focus on dark surfaces; Lighthouse accessibility 100 on sampled pages. Not full WCAG certification. |
| Repeated drag/pinch, Fit, QR Escape | PASS | Full 80 browser tests after limiting deferred repaint to high-frequency events. |
| Reduced motion | PASS within tested scope | Existing reduced-motion stylesheet and browser interaction case; no new decorative motion. |
| No-JS alternatives | PASS | New browser test on three routes in all projects. |
| Build/type/security/SEO | PASS | See SEO-GEO-RELEASE-EVIDENCE.md. |
| Field INP, physical devices, in-game import | NOT RUN | Require separate real-world evidence. |
| Production candidate verification | NOT RUN | Candidate not deployed. |
| Impeccable CLI/hooks | NOT RUN | Optional software not installed; review process applied. |
| Localization/references/new conversion funnel | NOT APPLICABLE | Existing English tool repair; no new design or commercial claims. |

No unresolved P0/P1 was observed in the tested local flows. Local UI repair accepted; production release remains pending. See [SEO evidence](SEO-GEO-RELEASE-EVIDENCE.md) for constraints and rollback.
