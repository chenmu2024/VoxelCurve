# V11.1 keyword intent triage — 2026-12-14
Source: original 1,102 unique keyword CSV (SHA-256 7d3af14378f211ef2f5be5252a37971dd4ed39c19f3f2f2560e861c0d8bc99e4). Local row-level triage exported separately to user; raw commercial dataset not copied into source tree. Original US volume/KD/CPC retained, not fresh measurements.
## Nine high-priority terms: public search sample
Queries executed individually in one public search batch, with a separate grouped search. Returned evidence pooled; not a geolocated US Google top-ten capture, not a verified ranking or successful-newcomer traffic check.
| Keyword | US volume | KD | CPC | Canonical intent |
|---|---:|---:|---:|---|
| banner maker minecraft | 5400 | 24 | 5.14 | /minecraft-banner-maker |
| minecraft banner maker | 5400 | 26 | 5.14 | /minecraft-banner-maker |
| minecraft banner generator | 3600 | 25 | 5.14 | /minecraft-banner-maker |
| banner designer minecraft | 1300 | 21 | 5.14 | /minecraft-banner-maker |
| mc banner creator | 480 | 29 | 5.14 | /minecraft-banner-maker |
| mc banners maker | 110 | 26 | 5.14 | /minecraft-banner-maker |
| minecraft banners maker | 50 | 27 | 5.14 | /minecraft-banner-maker |
| banner designs on minecraft | 4400 | 29 | 1.80 | /minecraft-banner-designs |
| mc banner designs | 1600 | 26 | 1.80 | /minecraft-banner-designs |

Editor evidence: https://mctools.gg/banner-generator (loom and command), https://mcprofiles.me/tools/banner (layer editing), https://mineschematic.com/tools/banner-designer (Bedrock loom/Java command distinction), https://mcworldtools.com/tools/banner-editor (version-specific commands), https://www.minecraftmaps.com/tools/banner-maker (preview), https://bannerpixel.com/ (image/preview). Gallery evidence: https://mcbuildkit.com/banner-designs/ (layers and recipes), https://bannerpixel.com/banner-ideas/ (editor transfer), https://www.craftmc.net/banners (catalog), https://builditapp.com/banners/?cat=minecraft (category and recipe breadth). Competitor claims not independently game-tested. Current VoxelCurve source supports layered editing, material totals, JSON, share, fixed-version commands and schematic previews; precise in-game appearance, full version coverage and actual game execution remain gaps. Distinct gallery intent retained. No new duplicate synonyms pages.
## 623 mapped candidate rows: initial source-to-feature triage
- 9 core terms: public search sample supports grouped intent.
- 257 initial page-intent matches (not verified individual SERPs).
- 125 specific themes not verified (flags, missing animals, other motifs, etc.).
- 46 partial theme matches (existing schematic motifs, actual appearance unverified).
- 171 partial functional matches (letters, shield, pattern, color, planner).
- 5 mixed shield intents (ordinary shield/crafting vs designer).
- 7 unsupported punctuation terms (exclamation/question mark/punctuation).
- 2 version-incompatible pale oak terms (1.21.1 scope).
- 1 suggested correction: minecraft palette maker -> /minecraft-block-palette-generator rather than /minecraft-block-palettes; pending exact SERP before changing official registry.
These are rule-based keyword/feature triage categories, not final coverage results. The 105 unassigned remain pending; 133 legacy retain, 2 legacy overlap review, 210 other-site, 29 excluded. Total 1,102. No registry count or canonical change. Specific flags require accurate designs, not generic stripes. Specific animal and symbol recipes need visual and game evidence. Curated color directory is not an exhaustive all-block list.
## Action taken
Improve core editor title, practical numbered loom workflow, scoped version language and internal links to designs, patterns, alphabet, image conversion and shields; refine gallery title/intent and limitations. Preserve URLs, original SEO lock, local compute and no additional runtime services. Pending: 614 other mapped candidates' individual SERP review, fresh US ranking evidence, 105 unassigned decisions, game verification, full CI and production deployment. CI 49214103545 ended without steps; do not mark this commit accepted.

## Targeted follow-up — punctuation, shield, palette
- Reopened seven exact punctuation keyword rows, totaling 440 US monthly searches in the supplied data (not unique users). Source examples https://www.planetminecraft.com/banner/question-mark-88901/ and https://www.planetminecraft.com/banner/exclamation-mark-banner/ confirm a specific-symbol design intent; the latter explicitly exceeds survival craftability. Do not copy these designs. Independent bounded 12×20 bitset search created six-layer exclamation candidate scoring 73.4375% with a separated dot; an unconstrained 85% vertical stripe was rejected because it lacks the dot. Question-mark separated-dot candidate scores 50.5376%; actual build chooses best eligible candidate and must withhold unsupported output. 38 characters now evaluated; not 38 proven recipes. Original seven rows remain partial pending actual game and full CI evidence. No threshold reduction.
- Shield recipe reference: https://minecraft.wiki/w/Shield — added exact 3×3 plain shield crafting arrangement and decoration workflow, while retaining mixed-intent qualification and version disclaimers.
- Palette maker public sample: https://www.pugtools.com/tools/block-palette-generator/, https://www.myblockbase.com/tools/block-palette-generator, https://www.minecraftmaps.com/tools/block-palette-generator — generator/editor is the closer functional match; changed one internal allocation from library (77→76) to generator (7→8), preserving 623 total. Original source CSV remains immutable, no new page. Public sample is not a fixed US Google top-ten capture.
- CI 49214793986 failed; acceptance remains blocked.