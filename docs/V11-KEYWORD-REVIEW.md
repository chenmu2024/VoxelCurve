# V11 keyword allocation review — historical pre-release snapshot (2026-12-14)

> Current release supersedes the initial feature and disabled-release statements below. V11.1 is live: registry enabled, 25 canonical routes, 623 candidate allocations (palette generator 8, library 76), 56 palettes, 8 national tricolors, 28/38 schematic glyphs above threshold, three editable exterior templates. See PR #6 acceptance and docs/V11-1-KEYWORD-INTENT-AUDIT.md. No ranking or comprehensive game verification claim.
Source: user-supplied voxelcurve-keywords-v11(1).csv SHA256 7d3af14378f211ef2f5be5252a37971dd4ed39c19f3f2f2560e861c0d8bc99e4 and voxelcurve-pages-v11(1).csv. Reconciled all 1102 rows; 1102 unique exact keyword strings. No fresh SERP or ranking verification.
- 133 existing retained; 2 existing overlap (minecraft circle generator 3d -> /; minecraft half sphere generator -> /minecraft-dome-generator). Do not count as incremental.
- 623 candidates assigned to 14 new tool pages, NOT 623 verified rankings or supported exact intents. 105 remain unassigned; 210 other site; 29 excluded. /tools has zero independent keyword candidates.
- Candidate status: gallery_recipe_review 244; planned_intent 223; recipe_review 91; dataset_review 40; feature_or_intent_review 22; blueprint_review 3.
- /minecraft-arch-generator: 1 candidates; actual primary intent: minecraft arch generator
- /minecraft-banner-designs: 244 candidates; actual primary intent: minecraft banner designs
- /minecraft-banner-letters: 86 candidates; actual primary intent: minecraft banner letters
- /minecraft-banner-maker: 77 candidates; actual primary intent: minecraft banner maker
- /minecraft-banner-patterns: 22 candidates; actual primary intent: minecraft banner patterns
- /minecraft-block-colors: 40 candidates; actual primary intent: minecraft block colors
- /minecraft-block-gradient-generator: 2 candidates; actual primary intent: minecraft block gradient generator
- /minecraft-block-palette-generator: 7 candidates; actual primary intent: minecraft block palette generator
- /minecraft-block-palettes: 77 candidates; actual primary intent: minecraft block palettes
- /minecraft-build-planner: 9 candidates; actual primary intent: minecraft build planner
- /minecraft-cone-generator: 2 candidates; actual primary intent: minecraft cone generator
- /minecraft-image-to-banner: 1 candidates; actual primary intent: minecraft image to banner
- /minecraft-shield-maker: 26 candidates; actual primary intent: minecraft shield maker
- /minecraft-sphere-generator: 29 candidates; actual primary intent: minecraft sphere generator
- /tools: 0 candidates; actual primary intent: Minecraft building tools
## Intent limitations
Gallery: 40 variants of eight motifs, not 244 theme-specific recipes. Only actual presets, no IP/brand/topic landing pages. Letters: low-overlap recipes explicitly approximate. Shield: editor focus; generic shield recipes are supporting content, not traffic forecast. Color explorer: curated 136 IDs, not comprehensive all colored blocks. Gradient: material family matching, no claimed dedicated spruce gradient or stripped log catalog. Build planner: generic shapes and full-block models; wizard tower, lighthouse, observatory terms NOT claimed as exact dedicated models. Sphere teaching and ellipsoid terms require matching explanatory content. 105 unassigned remain excluded from launch targeting, not automatically moved into gallery. Existing lock remains intact; no keyword stuffing or new thin routes.
## Release
V11_RELEASE.json is the single source of new route activation, currently false. New pages remain noindex and absent from production sitemap; old header/home unchanged until enabled. Build writes dist sitemap from registry; old production checks remain. Actual game import, screenshots and remaining product gaps must be recorded before enabling. No GSC re-submission requested. Original source CSV not copied into repository; hash and counts recorded.
