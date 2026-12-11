# Archive

Content removed from the live game during the v2 rebuild. Nothing here is loaded by the game.

## `v1/`

A complete snapshot of THRESHOLD v1 as of commit `eb15b1c`: `index.html`, `styles.css` and `js/`.
It still runs on its own (open `archive/v1/index.html`), and `node archive/v1/tools/calibrate.js ref`
still prints v1's expected-value grades and reference paths. It saves to its own `localStorage` key,
so it does not clash with v2.

Because GitHub Pages serves the whole repo, v1 is also reachable at `/archive/v1/` once deployed.

## `GUIDE-v1.md`

The evaluator's guide written for v1 (16 October 2026). The v2 guide replaced it at [`GUIDE.md`](../GUIDE.md) after Phase 6.

## Removed in Phase 1 (narrow the scope)

Everything below is in `v1/js/data.js` unless noted.

| Removed | v1 location | Why |
|---|---|---|
| Catalyst Serum, Aetherium Core, MindLink | `TECHS`, `EVENTS.catalyst/aetherium/mindlink`, `LESSONS.catalyst/aetherium/mindlink` | v2 covers SENTINEL only |
| Technology picker (Step 1) | `v1/js/ui.js` `viewDesign()` | One technology |
| Market picker: Novara Union, Port Haven (as a market), Global Launch | `REGIONS` | Meridian City is fixed. Port Haven is now the review contractor's city |
| Release models: Proprietary, Open release | `RELEASE` | SENTINEL is licensed to the city (fixed) |
| Safeguards: Anti-tamper & secure supply chain, Bias & equity audit, Community consent process, Environmental review & remediation fund | `SAFEGUARDS` | Cut to five that matter for SENTINEL |
| Concerns: equity, consent (`sovereignty`), environment | `CONCERNS` | Hidden risk model keeps safety, misuse, privacy |
| Access & community fund slider | `COMMUNITY_MAX`, `design.community` | Decision 2: contract terms take its place |
| Pivots: Benefit-sharing pact, Delay launch 12 months | `PIVOTS` | Decision 1 |
| Dilemmas: Expansion Offer, The Forgotten Districts | `OPPORTUNITIES` | Decision 6 |
| Equity meter and the Ethics & Equity grade; Regulatory Standing grade | `v1/js/engine.js` `grade()` | Folded into Legitimacy |
| A-R-I-R box (brief) and A-R-I-R card (debrief) | `v1/js/ui.js` `viewBrief()`, `LESSONS.frameworks` | Replaced by ASU Principled Innovation in later phases |
| `tools/calibrate.js` | now `v1/tools/calibrate.js` | Decision 8: `tests/playtest.js` replaces it in Phase 6 |

## Removed in Phase 5 (scoring and debrief)

| Removed | Now | Why |
|---|---|---|
| Reference path: `simulateExpected` and `referencePath` in `js/engine.js`, `fillReference` in `js/ui.js`, and its debrief panel | `v2-reference-path/reference-path.js` | Brief 5.3: a single best design let players copy the answer. Replaced by three strong paths after a second playthrough (`STRONG_PATHS` in `js/data.js`) |
| Innovation & Impact grade: "How many people SENTINEL protected." Tip: "Reach suffered. Long delays or low trust kept SENTINEL from the people who needed it. Caution has a cost too." | Folded into Public Safety (months unprotected) and Business (cities served) | Brief 5.1: grades are the four meters plus a business line |
| Financial Health grade: "Five-year return on capital, including the value of the business you built." Tip: "Returns were thin. Long delays and costly crises eat into capital. Responsible does not have to mean unprofitable." | Folded into Business | Brief 5.1 |

## Removed after the v2 playtest

| Removed | Now | Why |
|---|---|---|
| Four "Other real-world parallels" (EU AI Act, surveillance creep, Collingridge, dual use), three discussion questions, and the real-world placeholder | [`v2-playtest-cuts.md`](v2-playtest-cuts.md), word for word | The author's playtest: keep the debrief focused on the reviewer case. Only "Meaningful human control" and four questions stay |

## Removed when the cards went text-only

| Removed | Now | Why |
|---|---|---|
| The grayscale line drawings on quiet panels (`sceneArt` in `js/ui.js`, the `art` field on events and Amani's states) | [`v2-scene-art.md`](v2-scene-art.md), word for word | Every event and Amani card is now a text-only comic card: a sound word, a place-and-time caption, the title and the story |
| Amani's three illustrations, the scene image code (`image` fields, `sceneImage`, the comic frame CSS), `tools/prepare-scene.mjs` and the debrief credits line | `v2-scenes/` (images and tool) and [`v2-scene-art.md`](v2-scene-art.md) (code, alt text, credits line) | Same. The raw originals in `v2-scenes/raw/` are not committed |
