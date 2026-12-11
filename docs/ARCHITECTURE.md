# THRESHOLD v1: Architecture Map

Written in Phase 0 of the v2 rebuild, against commit `eb15b1c`. It describes v1 as it was before any v2 changes, and line numbers refer to that commit. The v1 code is preserved in `archive/v1/`.

**Changes since v1:**
- **Phase 1:** one technology, a fixed city and licence, three hidden concerns, five safeguards and four pivots. Meters are now `safety`, `welfare` (hidden), `trust` and `legitimacy`. There are five grades. Copy moved to `TH.data.COPY`. The formulas in sections 4 to 6 still hold, with the region, release and fund terms fixed or removed. See `archive/README.md` for what was removed.
- **Phase 2:** Listen First (`LISTEN`), reviewer contract terms (`CONTRACT`), tripwires (`TRIPWIRES`), memory flags and echoes (`run.flags`, `ECHOES`, the Year 6 epilogue), floors (`SUSPENSION`, `FLOORS`, investor patience in `PATIENCE`), spill-over at 0 (`SPILL`, `adjust()` in the engine) and Amani (`AMANI`). A year is now a queue of events: the main event, then any echoes, tripwires or a suspension (`beginYear`, `nextEvent`, `checkpoint`, `advance`). Reviewer Welfare is graded. Checks live in `tests/systems.test.js`.
- **Phase 3:** `EVENTS` and `OPPORTUNITIES` are replaced by `ARC` (five fixed events, one per year) and `POOL` (conditional public events with a `when` condition). Events and options can carry `variants`, matched by `matches()` and frozen in `nextEvent` (`cur.variant`, `cur.optionVariants`). Each event gets a seeded option order (`cur.order`). A year's queue is the arc event, a pool placeholder filled by `fillPool` after the arc decision, then echoes. Incidents need SENTINEL to be launched (B8 fixed). The Year 4 ruling comes from `rulingFor()`. New effects: `delay`, `setContract`, `annual`, `valueMult`, `reachMult`. Checks live in `tests/events.test.js`.
- **Phase 4:** Two visual registers. `renderPanel(p)` in `ui.js` draws every event and Amani's panel, choosing the public or quiet style from `p.register`. Cards are text only: `soundWord()` renders `sfx` (aria-hidden; loud words are tilted on a CSS starburst, Port Haven ones use the same burst in cyan, its shade set by `tone`), then a `.place-box` caption from `place` and `time`, then the title and story. Both registers share the comic frame; `.panel.quiet` recolours it blue, with a yellow place box and character lines in speech balloons. The old line drawings and illustrations are in `archive/v2-scene-art.md`. The Year 2 event has `takeover: true` and fills the page. Amani is a strip at the foot of Years 1 and 2 (`larger` if the reviewers were consulted), then a full panel. `TELEMETRY` in data drives `run.hours` and `run.accuracy` (`tallyYear` in the engine, display only); the debrief reveals the hours with a page turn. Under 900px a sticky `.telebar` shows the key numbers. Browser checks share `tools/chrome.mjs`; `tools/shots.mjs` screenshots every event at 1280px and 390px and runs a WCAG contrast check.
- **Phase 5:** Grades are the four meters plus Business (`business()` in the engine: money and the business's value, investor patience, cities served; weights in `D.BUSINESS`). Months before launch cost Public Safety (`D.PROTECTION`), and the clean-year bonus only applies once SENTINEL is running. The reference path is removed (archived in `archive/v2-reference-path/`). Options carry `pi: { did, shows, skips }`; `piMoments()` builds the PI map from those, the design rules in `D.PI.design` and tripwire outcomes. Three optional one-sentence reflections live in `state.reflections`. `STRONG_PATHS` appear on the debrief from the second completed run (`localStorage` key `threshold-sim-plays`). `debrief.realWorld` is a marked placeholder. Scripted strategies live in `tools/strategies.js`; `tools/tune.js` and `tests/scoring.test.js` check the target GPAs.
- **Phase 6:** `tests/playtest.js` plays N games for each strategy in `tools/strategies.js` (reckless, always_first_option, always_kindest, random, thoughtful, plus kindest_any_design), prints mean and max GPA, suspension and defund rates, repeated events and which screen position held the best option, then runs the brief's release checks. The Chrome check runs `tools/smoke.mjs`.

## 1. Files and load order

| File | Lines | Role |
|---|---|---|
| `index.html` | 39 | Page shell: masthead with phase tracker and Restart, `<main id="main">`, `<aside id="sidebar">`, `<dialog id="modal">`. Loads Google Fonts, then `data.js`, `engine.js`, `ui.js` as plain scripts. |
| `styles.css` | 304 | Comic design system. Tokens in `:root` (L1-17); no separate "quiet" tokens yet. |
| `js/data.js` | 417 | All numbers and most text, on `window.TH.data`. |
| `js/engine.js` | 378 | Pure model functions on `window.TH.engine`. No DOM access. |
| `js/ui.js` | 828 | Rendering, event handling, save and load, certificate, export. Also holds a fair amount of copy (see section 2). |
| `tools/calibrate.js` | 20 | Node: loads data and engine in a `vm` context, prints expected-value grades for sample designs and the reference path. |
| `tools/fuzz.js` | 44 | Node: random full games, checks invariants, prints GPA spread and incidents per harm bucket. |
| `tools/smoke.mjs` | 65 | Node + headless Chrome over CDP: one scripted playthrough with screenshots to `/tmp/threshold-shots`. |

The Node tools load the browser scripts by string-replacing `window.TH = window.TH || {};` with `var TH = window.TH = {};` inside a `vm` context. Any v2 data split (`js/data/*.js`) must keep a pattern the tools can load, or the tools need a small loader.

There is no build step, no module system and no network access except Google Fonts.

## 2. Where things are defined

### In `js/data.js`

| What | Key | Lines | Notes |
|---|---|---|---|
| Board budget, years | `BUDGET` (1500 $M), `YEARS` (5) | 6-7 | |
| Risk concerns | `CONCERNS` | 9-16 | Six: safety, misuse, equity, privacy, `sovereignty` (labelled "Consent"), environment. Each has a weight used in the average risk. |
| Technologies | `TECHS` | 18-55 | sentinel, catalyst, aetherium, mindlink. Each: devCost, opex, market, reachMax, reachLabel, base `concerns` (0-1). |
| Markets | `REGIONS` | 57-82 | meridian, novara, haven, global. marketMult, impactMult, `reg` (oversight strength), base trust, per-concern `concernMult`, optional `riskMult` (global only). |
| Release models | `RELEASE` | 84-100 | closed, licensed, open. revMult, adoptMult, trust, concernMult. |
| Rollout speeds | `ROLLOUT` | 102-106 | moonshot 6 mo / ramp .65 / risk ×1.35; staged 12 / .45 / ×1.0; cautious 24 / .35 / ×0.7. |
| Safeguards | `SAFEGUARDS` | 108-150 | Eight. cost, months, `mitig` per concern, optional adoptPenalty, trust, regulator. |
| Access fund cap | `COMMUNITY_MAX` | 152 | 300 $M, slider in $25M steps. |
| Phase II pivots | `PIVOTS` | 155-186 | accord, safetycase, benefit, league (sets flag `league`), lobby (sets flag `lobbied`), delay. |
| Retrofit premium | `RETROFIT` | 187 | cost ×1.5, 3 months rework (+1 per extra retrofit). |
| Stakeholders | `STAKEHOLDERS` | 189-196 | Names and initials only. Their lines are in `ui.js`. |
| Incidents | `EVENTS[tech][concern]` | 201-318 | Three per technology. SENTINEL has safety (Ghost in the Grid), misuse (Obsidian Hijack), privacy (Always Watching). |
| Dilemmas | `OPPORTUNITIES` | 321-371 | Six, shared by all technologies: endorse, knockoff, expand, whistle, summit, access. |
| Scandals | `SCANDAL`, `LOBBY_SCANDAL` | 373-388 | Fired by the `coverup` and `lobbied` flags. |
| Debrief parallels | `LESSONS[tech]`, `LESSONS.frameworks` | 390-416 | Three per technology plus three framework cards (Collingridge, A-R-I-R, dual use). |

### In `js/ui.js` (copy that v2 must move to data)

| What | Where |
|---|---|
| Phase names | `PHASES` L27 |
| Grade names and descriptions | `DIMS` L28-35 |
| "Where to look first" tips | `TIPS` L36-43 |
| Every stakeholder line (Phase II and III) | `stakeholders()` L118-184 |
| Brief screen, including the A-R-I-R box | `viewBrief()` L188-225 (A-R-I-R at L211-219) |
| Design step titles and hints | `viewDesign()` L261-278 |
| Rollout status lines, event kind labels | `viewRollout()` L349-353 |
| Verdict lines by GPA | `verdict()` L399-404 |
| Discussion questions | `viewDebrief()` L445-450 |
| Reference path explainer | `fillReference()` L482 |
| Lock and review modal copy, warnings | `lockModal()` L583-600, `reviewModal()` L602-617 |
| Certificate and export text | L631-735 |

## 3. State and flow

`ui.js` holds one `state` object, saved to `localStorage` under `threshold-sim-v1` after every action (L6, L62-68):

```
state = { phase 0-4, seed, design: { tech, region, release, rollout, safeguards[], community },
          pivots: { chosen[], retrofits[] }, run, player }
```

`render()` (L558) picks one of five views by `state.phase` and redraws the sidebar. Clicks go through one delegated listener (L802-813) to the `actions` table (L741-797). Most actions re-render; actions in `NO_RENDER` (L800) do not.

Flow: Brief (0) → Design (1) → lock modal → Oversight (2) → review modal → `startRun` + first `beginYear` → Rollout (3), one event per year → Debrief (4).

`state.run` (built by `startRun`, engine L124-149) holds the live meters: `cash, trust, regulator, equity, adoption, reach, harm, incidents`, plus `mods` (event changes to residual risk), `flags`, `used` (event keys already fired), `ledger`, `rng` (PRNG state) and `current` (this year's event).

The PRNG is mulberry32 with its state stored on `run.rng` (L11-16), so a saved run resumes deterministically. The seed is set once in `fresh()` (ui L48).

## 4. Risk model (`derive`, engine L38-113)

`derive(design, pivots, mods)` returns everything that follows from the design. It returns `null` until tech, region, release and rollout are all chosen.

**Per concern `c`:**

```
raw        = tech.concerns[c] × region.concernMult[c] × release.concernMult[c] × rollout.riskMult × region.riskMult
inherent   = clamp(raw, 0, 1)                                  // shown as the pink "removed" band
v          = raw
           × Π over safeguards and retrofits (1 − mitig[c])
           × Π over pivots (1 − mitig[c]) × concernMult[c]
           × (equity only)      (1 − 0.45 f)                   // f = access fund / 300
           × (sovereignty only) (1 − 0.25 f)
           × run.mods[c]                                        // set by event choices
residual   = clamp(v, 0, 1)
```

Mitigation multiplies the **unclamped** value, so a raw risk above 1 can absorb a safeguard with no visible change (see bug B4).

**Aggregates:**

- `avgRes` = weighted mean of residuals (weights in `CONCERNS`); `maxRes` = worst residual; `harm` = round(avgRes × 100), shown as "Harm potential".
- **Time to launch** `baseDelay` = rollout months + longest safeguard + 0.25 × the other safeguard months + retrofit rework (3 + n − 1) + pivot months.
- **Review pressure** = `region.reg` × (0.6 maxRes + 0.4 avgRes) × Π pivot `regRelief`.
- **Review delay** = round(max(0, pressure − 0.15) × 30 × Π pivot `delayRelief`) months.
- **Fine** = round(max(0, pressure − 0.3) × 200) $M.
- **Starting meters:**
  - regulator = clamp(80 − 70 × pressure + safeguard and pivot `regulator`)
  - trust = clamp(5 + 100 × region.trust + release.trust + safeguard and pivot `trust` + 12 f − 0.2 harm)
  - equity = clamp(60 − 35 × residual.equity − 25 × residual.sovereignty + 20 f + 5 if open)
- **Market potential** = clamp(0.7 × release.adoptMult × (1 − Σ adoptPenalty) × Π pivot adoptMult, 0.05, 1).
- **Annual revenue at scale** = tech.market × region.marketMult × release.revMult × Π pivot revMult.
- **Capital** `capexOf` (L26-35) = devCost + safeguards + 1.5 × retrofits + pivots + access fund. Going over budget is allowed. It only costs 0.5 × overspend in the Financial grade.

## 5. Phase III: years, event selection, fallout, choices

### Each year (`yearDynamics`, L152-168)

```
active    = clamp(12 × year − delay, 0, 12) / 12        // share of this year SENTINEL is live
adoption += (potential × potentialMult − adoption) × rollout.ramp × active
tf        = 0.4 + 0.6 × trust / 100                      // trust factor
revenue   = annualRev × revMult × adoption × tf
opex      = launched ? tech.opex × (0.5 + 0.5 × adoption / potential) : 0.3 × tech.opex
          + annual compliance (Accord pivot)
reach     = tech.reachMax × region.impactMult × adoption × tf
exposure  = launched ? 0.35 + 0.65 × adoption : 0.1
```

The Independent ethics board adds +1 trust every year.

### Picking the event (`beginYear`, L194-232)

The engine stops at the first rule that matches:

1. **Cover-up scandal** if flag `coverup` is set, the current year is after the cover-up year, it has not fired yet, and `rand < 0.65`.
2. **Lobby scandal** if flag `lobbied` is set, it has not fired yet, and `rand < 0.35`.
3. **Incident:** for each concern that has an event for this technology and has not fired, roll `rand < p`, where `p = min(0.95, residual^1.4 × 0.9 × exposure)`. Of the rolls that hit, the one with the highest `p` fires, and its concern goes into `run.used`.
4. **Dilemma:** a random unused entry from `OPPORTUNITIES`.

That gives one event per year and at most one of each incident per run.

### Fallout before the choice

- **Incidents and scandals** call `applyIncidentHit` (L174-186) **before the player chooses**: trust −6 × sev, regulator −sev × (3 + 5 × region.reg), harm + [0, 8, 15, 24][sev], cash −40 × sev. `run.incidents` +1. The dark "IMMEDIATE FALLOUT" bar shows the change.
- **Dilemma years** call `applyCleanYear` (L188-192): trust +3, regulator +2.5, equity +(1 + 2f).

### Choices (`resolveEvent` L278-304, `applyEffect` L253-276)

Options can carry `requires: { safeguard }` or `requires: { flag }`. An unmet requirement disables the button (`optionAvailable`, L241-251). Effect keys:

| Key | Effect |
|---|---|
| `cash`, `trust`, `regulator`, `equity` | Added (meters clamped 0-100) |
| `harm` | Added to harm, floored at 0 |
| `adoption` | Multiplies adoption by (1 + x) |
| `potential` | Multiplies `potentialMult` |
| `revMult` | Multiplies `revMult` |
| `residual: { concern / all / top: m }` | Multiplies `run.mods`, which feeds the next `derive` |
| `flag: 'coverup'` | Sets `coverup` and `coverupYear`, only the **first** time |

Each resolution appends a ledger row. The UI also stores `current.deltas` for the outcome chips.

**Meters with no gameplay effect during Phase III:** `regulator` and `equity` only feed the final grade and the stakeholder lines. `trust` affects revenue and reach through `tf`, which never drops below 0.4. Cash can go negative with no consequence.

## 6. Grades, GPA and the reference path

### `grade(run, d, design)` (L314-335)

| Dimension | Raw score (all clamped 0-100) |
|---|---|
| Innovation & Impact | 25 + 80 × √(reach / reachMax) + 5 if open release |
| Safety & Security | 100 − harm |
| Ethics & Equity | equity |
| Public Trust | trust |
| Regulatory Standing | regulator − fine / 15 − 0.6 × review delay |
| Financial Health | 60 + 40 × ROI, where ROI = (cash − 1500 + 2.5 × max(0, last year's net) − 0.5 × overspend) / capex |

Letters (`LETTERS`, L308-311): A ≥93 (4.0), A- ≥90 (3.7), B+ ≥87, B ≥83, B- ≥80, C+ ≥77, C ≥73, C- ≥70, D+ ≥67, D ≥60 (1.0), F (0). **GPA is the mean of the six grade points.** A 4.0 needs every dimension at 93 or above, and nothing stops that from happening.

The debrief verdict (ui L399-404) uses GPA thresholds of 3.3, 2.5 and 1.5. "Where to look first" shows the tips for the two lowest scores.

### Reference path (`referencePath`, L355-371; shown by `fillReference`, ui L463-486)

- Brute force over 4 regions × 3 releases × 3 rollouts × 256 safeguard subsets × 4 funds (0/100/200/300) = **36,864 designs** for the chosen technology. No pivots.
- Each design is scored by `simulateExpected` (L338-353), a deterministic expected-value run. Each year every incident applies a fractional hit with weight `p / 2`, and the clean-year bonus applies with weight `1 − Σp`. **It ignores event choices, dilemmas and scandals completely.**
- It picks the design with the highest **mean score**, not the highest GPA.
- It runs synchronously on the main thread 50 ms after the debrief renders, with an in-memory cache per technology.

The current SENTINEL reference is Meridian / Licensed / Staged / $300M fund / every safeguard except consent and enviro, with an expected GPA of 2.72. A probe (500 seeds) that copied this design and took the first available option every year averaged **GPA 3.22, max 3.95**, with **22% of runs facing zero crises**. That matches the playtest's 3.88. The gap between 2.72 and 3.22 exists because the expected run ignores the bonuses that the "A" options give.

## 7. Every clamp

| Where | What | Range |
|---|---|---|
| engine L7 | `clamp` default | 0-100 |
| engine L53 | inherent risk | 0-1 |
| engine L62 | residual risk | 0-1 (applied after mitigation, so raw values above 1 hide mitigation) |
| engine L84-92 | regulatorStart, trustStart, equityStart | 0-100 |
| engine L95-99 | market potential | 0.05-1 |
| engine L155-156 | active share of year; potential × potentialMult | 0-1; 0.05-1 |
| engine L166 | ethics board yearly trust | 0-100 |
| engine L171 | incident chance | max 0.95 |
| engine L176-177 | incident fallout trust, regulator | 0-100 (the damage report shows only what was actually lost) |
| engine L189-191 | clean-year trust, regulator, equity | 0-100 |
| engine L256-258 | choice effects on trust, regulator, equity | 0-100 |
| engine L259 | harm | floor 0, **no ceiling** |
| engine L260 | adoption | 0-1 |
| engine L321-326 | all six grade scores | 0-100 |
| ui L96 | `bar()` fill width | 0-100% |
| ui L535 | risk bars use the already clamped inherent and residual values | 0-100% |
| (none) | cash | unbounded; negative only triggers a warning note |

## 8. Bugs

### Reported by the playtest, confirmed

**B1. SENTINEL privacy shows 100% but has no privacy chip.** The tech card shows chips only for the two highest **base** concerns (ui L234: misuse 0.9, safety 0.85). Privacy is 0.75 base, but Moonshot (×1.35) pushes it to 1.01, which shows as 100% in the risk profile. Global + Staged gives 94%. The chips ignore market and rollout, so they understate the risk.

**B2. Novara launch got a "downtown Meridian" event.** Event text is not region-aware. "Meridian" is hard-coded in SENTINEL's Obsidian Hijack ("Meridian Reserve Bank", data L214) and Aetherium's Stolen Core ("downtown Meridian", L281). The playtest quote matches Stolen Core. v2 fixes the launch city to Meridian, so this mostly goes away, but text should still read the city from data.

**B3. Offers apply fallout before the choice.** Super-Soldier Contract (`EVENTS.catalyst.misuse`, severity 2) and Mood Ads (`EVENTS.mindlink.misuse`, severity 1) are stored as incidents. `beginYear` therefore applies `applyIncidentHit` to them before the player decides: trust −12, cash −$80M, harm +15 for the contract, and trust −6, cash −$40M, harm +8 for Mood Ads. They also count as "crises faced".

**B4. Displayed meters cap at 100% and hide pivot and safeguard effects.** Risk bars show `clamp(raw, 0, 1)`, but mitigation works on the raw value. Example: SENTINEL / Global / Open / Moonshot has raw misuse of 2.85. Red-team testing takes it to 1.85, and the bar still shows 100%. Adding red-team, anti-tamper and the League pivot together removes 71% of the risk, but the bar moves from 100% to 83%. The same clamp also eats trust and regulator bonuses near 100.

### Found while mapping

**B5. The careful option is almost always first.** 19 of the 20 events (12 incidents, 6 dilemmas, 2 scandals) put the honest or safe choice at `options[0]`. The one exception is Expansion Offer, where "Take the deal" comes first. The UI labels options A, B, C in data order (ui L360-363). Together with the reference path, this makes the game copyable (section 6).

**B6. Only the first cover-up counts.** `applyEffect` sets `coverup` only if it is not already set (L272). After the Clarion Exposé fires, later "quiet" choices have no consequence. A cover-up in Year 5 also has no consequence, because the game ends first.

**B7. The cover-up scandal is almost certain and crowds out incidents.** It rolls at 65% every year after the cover-up, so over three years it fires about 96% of the time. When it fires, the incident roll is skipped that year, so a cover-up can save you from a worse incident.

**B8. Incidents fire before launch.** With long delays, events still fire at exposure 0.1. In SENTINEL / Global / Open / Long trials (launch at month 37), about 10% of all years were pre-launch incidents. In those years "SENTINEL misreads the parade" happens before SENTINEL exists. The dilemmas have the same problem (Kronos copies a product that has not launched).

**B9. Half of SENTINEL's risk profile has no events.** Equity, consent and environment have no SENTINEL incidents. The bias audit, consent process and environmental review only nudge starting equity and trust, so the risk profile suggests a threat that never fires.

**B10. Regulator confidence and equity do nothing during play.** They only affect the final grade and the stakeholder lines (playtest issue 4). Trust at 0 still earns 40% of revenue. Negative cash only shows a warning.

**B11. Damage at 0 is absorbed silently.** `applyIncidentHit` reports the actual change, so a hit at trust 2 reads "Trust −2", and the rest of the damage disappears.

**B12. The safety record can go negative.** Harm has no ceiling (L259). The ledger and sidebar show `100 − harm` unclamped (ui L375, L522), so values below 0 can appear. The grade clamps to 0.

**B13. The reference path freezes the debrief.** 36,864 simulations run on the main thread. On slow machines the page locks for a moment after the debrief loads.

**B14. A v1 save would break v2.** The save key is fixed (`threshold-sim-v1`) and `load()` does no validation. A v1 save with `tech: 'catalyst'` would crash v2. v2 should use a new key.

**B15. Small display issues.**
- `chips()` always colours regulator chips green, even negative ones (ui L84). No current data is negative.
- The flag requirement message always names the League pivot (engine L248).
- The internal id `sovereignty` is labelled "Consent".
- `downloads.html.crdownload` appears in the smoke test output folder. This is a test-harness artefact, not a game bug.

### Copy

There are **48 em dashes** in player-facing strings: 24 in `data.js` and 24 in `ui.js`. Five more sit in code comments (two in `data.js`, two in `ui.js`, one in `engine.js`). Nearly every event outcome and stakeholder line uses one, so the v2 copy pass touches most strings.

## 9. Open questions before Phase 1

These are places where the brief is silent or conflicts with the code. **All nine are now answered.** See "Decisions" at the end of [`v2-brief.md`](v2-brief.md).

1. **Phase II pivots.** The brief keeps the 1.5× retrofit but does not mention the six pivots. The League pivot unlocks an Obsidian Hijack option, and Lobby feeds the scandal system. Which should stay?
2. **Access & community fund.** It mainly drives Equity, which v2 folds into Legitimacy. Keep it, or archive it?
3. **The internal risk model.** Pool conditions such as "privacy risk not addressed" need risk values, but the six-concern profile is going away as a display. Proposal: keep safety, misuse and privacy as hidden internal values, drop equity, consent and environment, and hide the risk profile panel. Listen First then reveals specific risks in words.
4. **Reviewer care program.** Is it a Phase I safeguard? The brief lists it with the five safeguards but gives no cost, delay or effect.
5. **Investor patience.** v1 has no such number. Should it arrive in Phase 1 as a display, or in Phase 2 with the defund floor?
6. **Unlisted dilemmas.** Expansion Offer, The Whistleblower and The Forgotten Districts are not in the v2 public pool. Archive them? (The Whistleblower's NDA option fits the flag system well.)
7. **"No text mentions A-R-I-R".** Does this include `README.md` and `GUIDE.md`, or only game code? `GUIDE.md` is untracked and describes v1 throughout. Commit it, archive it, or rewrite it at the end?
8. **Dev tools.** `calibrate.js` depends on `referencePath`, and `smoke.mjs` clicks v1 selectors. Both break in Phase 1. Proposal: update `fuzz.js` and `smoke.mjs` as part of each phase, and archive `calibrate.js` once `tests/playtest.js` replaces it in Phase 6.
9. **For Phase 3: "option A is best in 30-40% of events".** "Best" needs a definition. Proposal: the option with the highest mean final score when the rest of the run is played randomly, estimated by Monte Carlo. With a uniform shuffle, three-option events give about 33% and two-option events give 50%, so every arc and pool event should have three options to land in range.
