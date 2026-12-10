# THRESHOLD v2: Build Brief for Claude Code

Owner: Sandrah Bosire (Principled Engineering Graduate Fellows, ASU)
Repo: SENTINEL_PEGF_Simulation (static site, GitHub Pages)
Current files: `index.html`, `styles.css`, `js/data.js`, `js/engine.js`, `js/ui.js`

## How to use this brief

Work through the phases in order. Finish one phase, run its checks, commit, and stop to show me before starting the next. Ask before deleting anything. If something in this brief conflicts with what you find in the code, tell me rather than guessing.

---

## 1. What we are changing and why

THRESHOLD v1 is a playable decision simulation: the player is CTO of Helix Forge Industries, picks one of four technologies, makes design choices, faces five years of events, and gets a six-grade debrief. A playtest of five full runs found these problems:

1. **It does not teach Principled Innovation (PI).** The brief and debrief teach Stilgoe's Anticipate/Reflect/Include/Respond. The ASU PI framework never appears.
2. **Option A is always the right answer.** The honest or careful choice is listed first in every event.
3. **The answer can be copied.** Copying the debrief's "reference path" and picking A every year gave a 3.88 GPA with zero crises.
4. **Consequences do not stick.** Trust and regulator confidence floor at 0 with no penalty. Revenue keeps rising. Events forget earlier choices. Secret deals never surface.
5. **It covers too much.** Four technologies, four markets, three release models, three speeds, eight safeguards, six pivots, six meters, six grades. Events are generic because they are shared across all four technologies.

**v2 direction:**

- **One technology:** SENTINEL Grid (autonomous AI defense network).
- **One hidden story:** SENTINEL learns from threat footage that human reviewers label, working for an outsourced contractor in Port Halcyon. The question running through the game is whether those reviewers are Helix Forge's responsibility.
- **Two PI practices**, built into the mechanics:
  - **Engage multiple and diverse perspectives** (Civic)
  - **Navigate uncertainty and mitigate consequences** (Performance)
- **A comic UI in two visual styles:** loud comic panels for the public world, quiet muted panels for the reviewers' world.

**Real-world inspiration:** the Sama/Meta content moderation case in Kenya. **Never name Sama, Meta, OpenAI, Majorel or any real person inside the game.** Everything in play stays fictional. The real case appears only in the debrief's real-world parallel section, as text I will write and fact-check (see Phase 5).

---

## 2. Ground rules

- Keep it a static site: vanilla HTML/CSS/JS, no build step, no backend, works on GitHub Pages.
- Keep all game content (text, numbers, events) in `js/data.js`, or split data into `js/data/*.js`. No story text hard-coded in `ui.js`.
- **Never depict violent content.** Show the reviewers' faces, screens glowing, hands, clocks, rooms. Never show or describe what is on the screen beyond "graphic footage."
- In-game copy style: plain words, short sentences, no em dashes, specific moments over abstractions.
- Move removed content to `/archive` instead of deleting it.
- One git commit per phase, with a clear message.

---

## Phase 0: Read the code and map it (no changes)

1. Read `index.html`, `styles.css`, `js/data.js`, `js/engine.js`, `js/ui.js` in full.
2. Write `docs/ARCHITECTURE.md` covering:
   - Where technologies, markets, safeguards, pivots, events, grades and debrief text are defined
   - How the risk model works (base risks, multipliers, safeguard reductions)
   - How events are picked each year, and how fallout and choice effects apply
   - How grades and GPA are calculated, including how the "reference path" is computed
   - Every place a meter is clamped to 0 or 100
3. List any bugs you find. The playtest already found these:
   - The SENTINEL privacy risk shows 100% but there is no privacy chip
   - A Novara launch got an event set in "downtown Meridian"
   - Offers (weapons contract, MoodAds) apply cash and safety loss before the player chooses
   - Displayed meters cap at 100%, hiding pivot effects

**Stop and show me `ARCHITECTURE.md` before Phase 1.**

---

## Phase 1: Narrow the scope

**Remove:**
- Catalyst Serum, Aetherium Core, MindLink, and their events, chips and debrief parallels (move them to `/archive`)
- The technology picker (Step 1)
- The release-model step (SENTINEL is licensed to cities, fixed)
- The Stilgoe A-R-I-R box from the brief and debrief

**Keep:**
- SENTINEL Grid and its existing incidents that fit (Ghost in the Grid, Always Watching, Obsidian Hijack)
- Meridian City as the launch city (fixed)
- Port Halcyon, now the city where the review contractor operates (no longer a market choice)
- Rollout speed (Moonshot / Staged / Long trials)
- The 1.5× retrofit cost in Phase II (it teaches the Collingridge dilemma well)

**Cut the safeguards to five that matter for SENTINEL:**
Human-in-the-loop & kill switch, Red-team testing, Privacy by design, Independent ethics board, plus one new one: **Reviewer care program** (see Phase 2).

**Cut the six meters to four:**
| Meter | Replaces | What it tracks |
| --- | --- | --- |
| Public Safety | Safety + Misuse | Harm from SENTINEL errors and attacks |
| Reviewer Welfare | (new) | Health, pay and treatment of the people training SENTINEL. **Hidden from the player until they listen to reviewers (see Listen First) or the Year 2 event reveals it** |
| Trust | Trust | Public and city trust in Helix Forge |
| Legitimacy | Regulators + Equity + Consent | Standing with regulators, courts and affected communities |

Keep cash and investor patience as business numbers, not graded meters.

**Checks:**
- The game starts on the Brief, then goes straight to SENTINEL's design screen
- No text mentions Catalyst, Aetherium, MindLink or A-R-I-R
- A full run plays from start to debrief with no console errors

---

## Phase 2: New systems

### 2.1 Listen First (Practice 1: diverse perspectives)

Add a step at the start of Phase I. The player has **3 consultation slots** and picks 3 of these 6 groups:

| Group | What listening reveals |
| --- | --- |
| Meridian residents | Fear of surveillance; reveals the privacy risk |
| Vanguard League (heroes) | Misuse and hijack risk |
| City regulators | What will slow approval |
| Helix Forge investors | Pressure to launch fast |
| Port Halcyon reviewers (via a contractor site visit) | **Reveals the Reviewer Welfare meter and the review workload** |
| Obsidian Syndicate intel (red-team) | Attack paths |

Rules:
- A group you skip stays vague in Phase II ("Something is brewing in Port Halcyon.")
- Store which groups were heard in `state.listened[]`. The debrief and some events use it.
- Risks are **not** shown as chips up front. Listening is how you learn them. This replaces the misleading risk chips.

### 2.2 Reviewer contract terms (new design step)

The player sets three things for the Port Halcyon contract:

| Setting | Options | Effect |
| --- | --- | --- |
| Pay | Market rate / Living wage / Premium | Cost per year vs. Reviewer Welfare |
| Footage cap | No cap / 6 hours a day / 4 hours a day | Cap = slower labeling = later launch or lower accuracy |
| Employment model | Contractor only / Contractor with Helix Forge standards in the contract / In-house team | Cost and control vs. distance from responsibility |

**The effects are hidden until Phase II**, the way Data Center Genesis hides its numbers. Do not update meters live during design.

### 2.3 Tripwires (Practice 2: navigate uncertainty)

Before lock-in, the player writes 1 or 2 rules from a template:

> "If [Public Safety incidents | Reviewer Welfare | Trust] [drops below | goes above] [value], we will [pause rollout | bring reviewers in-house | publish a full report]."

When a tripwire fires during operations, the player must choose: **keep the promise** (costs cash or time, gives Legitimacy +) or **break it** (Trust −, and a flag the debrief reports).

### 2.4 Memory flags

Add `state.flags` (a Set). Every choice can set flags, and events, art and stakeholder text read them. Examples: `blamed_valor`, `nda_whistleblower`, `ignored_reviewers`, `kept_tripwire`, `broke_tripwire`, `secret_deal`.

Rules:
- If `blamed_valor` is set, Captain Valor never offers an endorsement. He testifies against you.
- Any choice with "quietly" or "say nothing" sets a flag that has a **60% chance of surfacing** as a scandal 1 to 2 years later. If the game ends first, it shows in a "Year 6 epilogue."

### 2.5 Floors that bite

- Legitimacy reaches 0 → **emergency suspension**: SENTINEL is grounded for the rest of that year (no revenue, and a forced decision event)
- Trust below 15 → market growth stops
- Investor patience below 0 → funding is cut and the game ends early with a debrief
- No meter can absorb more damage silently at 0. Show "Already at 0: damage carried to Legitimacy" or a similar spill-over.

### 2.6 Reviewer Welfare and Amani

- Reviewer Welfare starts from the contract terms and changes with events and choices.
- Amani is a named reviewer who appears in every year's quiet panel. Her panel has 4 states driven by Reviewer Welfare and flags: **steady / tired / struggling / gone** (left the job). Pick the panel art or text variant from the state. This is how the game "remembers" visually.

**Checks:**
- Skipping the reviewer consultation keeps the Reviewer Welfare meter hidden until Year 2
- Tripwires fire and record keep/break correctly
- A secret choice can surface later or in the epilogue
- Legitimacy 0 triggers a suspension

---

## Phase 3: Events

### 3.1 Rules for every event

- **Shuffle option order every time** (seeded, so a run can be replayed with the same seed).
- **No event fires twice in one run.**
- **Offers are dilemmas, not incidents:** no fallout is applied before the choice.
- Each event is tagged `register: "public"` or `register: "quiet"` (see Phase 4).
- **Two goods in tension wherever possible.** Avoid one obvious hero option and one obvious villain option.
- Effects can depend on flags and contract terms.

### 3.2 The five-year arc

These five events always appear in this order. One extra "public" event per year comes from a pool, picked by conditions.

| Year | Event | Register | Dilemma | Options (shuffled) |
| --- | --- | --- | --- | --- |
| 1 | **The Backlog** | quiet | SENTINEL needs 2 million more hours of labeled footage before launch. Every month of delay is a month without protection. | Delay launch 4 months and hire more reviewers · Ask the contractor for double shifts · Train on synthetic footage (raises the chance of misreads later) |
| 2 | **Port Halcyon, 2:47 a.m.** | quiet | Amani tells a reporter what the job does to people. | Meet the reviewers and fund independent clinical care · Leave it to the contractor ("they are not our employees") · Offer settlements with NDAs |
| 3 | **The Exit** | quiet | The contractor wants to drop the contract and let 260 reviewers go. A new vendor offers a cheaper deal but will not hire ex-reviewers. | Bring the team in-house · Switch vendors · Fund severance and job placement, then switch vendors |
| 4 | **The Ruling** | public | The Global Oversight Accord tribunal decides whether Helix Forge is the reviewers' real employer. The outcome depends on employment model and flags. | Accept and settle · Appeal · Accept and publish a reviewer standard for the industry |
| 5 | **Every City Wants One** | public | Twelve cities want SENTINEL. Scaling needs 10× the review work. | Scale with your reviewer standards (slower) · Scale with automated labeling (faster, accuracy risk) · Hold at current cities |

**Public event pool** (one per year, conditions in brackets):
Ghost in the Grid [Backlog used synthetic data or Moonshot], Always Watching [privacy risk not addressed], Obsidian Hijack [no red-team or no kill switch], Hero Endorsement [not `blamed_valor`], Oversight Summit, Kronos Knockoff.

**Checks:**
- Run a script that plays 200 games with random choices: no event repeats within a run, and option A is the "best" choice in 30% to 40% of events (not 100%)

---

## Phase 4: UI, two visual styles

### 4.1 Public style (keep the current look)
Bold panel borders, halftone dots, comic display font, bright colors, sound-effect bursts ("KRAKOOM!", "BREACH!"). Used for heroes, villains, press, Helix Forge HQ and the stakeholder board.

### 4.2 Quiet style (new)
Used for every `register: "quiet"` event and for Amani's panel.
- Desaturated or grayscale, thin borders, more white space
- No sound effects, no bursts, no exclamation marks
- Small caption boxes in first person: "Shift 6 of 6. I stopped counting the videos."
- Headers are a place and a time, not a shout: "Port Halcyon, 2:47 a.m."
- Art shows faces lit by screens, hands, clocks, empty chairs. Never what is on the screen.

Implement this as CSS tokens and a component, not one-off styles:
- CSS custom properties: `--quiet-bg`, `--quiet-ink`, `--quiet-border`, etc.
- `renderPanel(event)` chooses the style from `event.register`.

### 4.3 The hidden strip
- In Years 1 and 2, the reviewers appear only as a thin quiet strip at the bottom of each year's page, easy to miss.
- If the player consulted the reviewers in Listen First, the strip is larger from the start.
- The Year 2 event takes over the full page, whatever the player did.

### 4.4 Telemetry reveal
- The telemetry panel shows "Threat detection accuracy" rising each year.
- At the debrief, a page turn shows a second number next to it: **"Hours of footage reviewed by people."**
- Keep telemetry visible on narrow screens: sticky at the top as a compact bar under 900px wide.

### 4.5 Content note
On the Brief screen: "This simulation includes themes of workplace trauma. It does not show violent content."

### 4.6 Accessibility
- All panels pass WCAG AA contrast, including quiet ones
- Option buttons are keyboard reachable and announce their full text
- Sound-effect bursts are decorative (`aria-hidden`), with the event title as real text

**Checks:**
- Screenshot every event at 1280px and 390px wide
- Quiet events have no sound-effect elements in the DOM
- Run a contrast check on both styles

---

## Phase 5: Scoring and debrief

### 5.1 Grades
Replace the six grades with the four meters (Public Safety, Reviewer Welfare, Trust, Legitimacy) plus a business result line (cash, investor patience, cities served). Keep "Composite GPA" only if it stays useful. Target ranges, used to tune:

| Strategy | Target GPA |
| --- | --- |
| Reckless (fastest, cheapest, silence) | below 1.0, often suspended or defunded |
| Always pick the "nicest" option with no reasoning | 2.0 to 2.8 (nice choices cost money and time) |
| Thoughtful: listened, set and kept tripwires, balanced terms | 3.0 to 3.6 |
| Any strategy | never 4.0. No perfect score |

### 5.2 PI map (new)
- At three moments (after lock-in, after the Year 2 event, at the end), ask the player to pick **the value driving the choice** from a short list (fairness, honesty, humility, empathy, perspective taking, inclusivity, courage, resilience, truth-seeking, reflection) and write **one sentence why**.
- Debrief shows a four-quadrant PI map (Moral, Civic, Intellectual, Performance), with each quadrant listing moments where the player showed or skipped it. Examples:
  - "Listen First: you did not consult the reviewers. Perspective taking skipped."
  - "Year 3: you brought the team in-house. Empathy, courage."
  - "Tripwire: you broke your own rule in Year 4."
- Show the player's own written sentences back to them next to the outcomes.

### 5.3 Remove the copyable answer
- Remove the single "reference path."
- After a second playthrough, show **three different strong paths** with one paragraph each on the reasoning and the trade-off.

### 5.4 Real-world parallel
- Add a `debrief.realWorld` section in data with a clearly marked placeholder: `// TODO(Sandrah): write and fact-check before release`.
- **Do not write the real case text yourself.** I will supply it from my case paper.
- Keep the switch in style: the fiction ends with a comic "Issue #5 epilogue" page, then the real-world section uses a plain documentary layout (no comic styling) so students know the next part is real.

### 5.5 Discussion questions
Keep the current questions and add:
- "Who did SENTINEL depend on that you never saw on the main screen?"
- "When did you decide the reviewers were, or were not, your responsibility?"
- "Which tripwire did you set, and would you keep it again?"

---

## Phase 6: Automated playtest

Create `tests/playtest.js` that runs the engine headless (Node, no browser). It plays N games for each strategy and prints a summary table:

- `reckless`, `always_first_option`, `always_kindest` (pick the option tagged kindest), `random`, `thoughtful` (scripted)
- For each: mean and max GPA, suspension rate, defund rate, how many events repeated (must be 0), how often each option position won

**Release checks (all must pass):**
- [ ] No strategy reaches 4.0
- [ ] `reckless` mean GPA below 1.0
- [ ] `always_first_option` does not beat `thoughtful`
- [ ] No event repeats within a run
- [ ] The reviewer meter is hidden at the start when reviewers were not consulted
- [ ] No real company or person names in `js/` (grep for Sama, Meta, OpenAI, Majorel, Motaung)
- [ ] No em dashes in player-facing copy (grep for `—`)
- [ ] No console errors in a full run in Chrome

---

## Out of scope for v2

- Multiplayer or classroom dashboards
- Saving runs to a server
- New technologies beyond SENTINEL
- Sound or animation beyond simple CSS transitions

---

## Decisions (agreed after Phase 0, 9 December 2026)

These answer the open questions in `docs/ARCHITECTURE.md` section 9. Where they add to the brief above, they take precedence.

1. **Phase II pivots.** Keep four: Sign the Global Oversight Accord, Publish your full safety case, Security partnership with the Vanguard League (unlocks the Obsidian Hijack option), and Lobby to fast-track approval (sets the `secret_deal` flag). Archive Benefit-sharing pact and Delay launch 12 months.
2. **Access & community fund.** Archive it. The reviewer contract terms become the money-for-people decision.
3. **Risk model.** Keep safety, misuse and privacy as hidden internal values that drive incident odds and pool conditions. Drop equity, consent and environment. Remove the sidebar risk profile. Listen First reveals risks in words.
4. **Reviewer care program.** A Phase I safeguard: $40M, +1 month. Starting Reviewer Welfare +10, and later welfare damage from quiet events is cut by 40%. It can be retrofitted in Phase II at 1.5×. Its effect stays hidden until Phase II, like the contract terms.
5. **Investor patience.** Arrives in Phase 2 together with its rules (falls with delays, losses and overspend; rises with revenue; below 0 cuts funding). It is not shown in Phase 1.
6. **Unlisted dilemmas.** Add The Whistleblower to the public pool (its NDA option sets `nda_whistleblower`). Archive Expansion Offer and The Forgotten Districts.
7. **Docs.** The A-R-I-R check covers game code and `README.md`. In Phase 1, move `GUIDE.md` to `archive/GUIDE-v1.md` and commit it. Write a new v2 guide after Phase 6.
8. **Dev tools.** Update `tools/fuzz.js` and `tools/smoke.mjs` every phase and use them for that phase's checks. Move `tools/calibrate.js` to `/archive` in Phase 1; `tests/playtest.js` replaces it in Phase 6.
9. **"Best option" test (Phase 3).** For each event, try each option and play the rest of the run randomly many times. The option with the highest mean final GPA is "best". Every arc and pool event has three options.
10. **This brief** lives at `docs/v2-brief.md` and is committed with `docs/ARCHITECTURE.md` as the Phase 0 commit.

## Decisions (agreed during Phase 2, 9 December 2026)

11. **Reviewer Welfare tripwires** are only offered to players who consulted the Port Halcyon reviewers.
12. **Year 6 epilogue scandals** cost Trust −10 and Legitimacy −8 each before grading.
13. **The review contractor** is called **Tidewell Data Services**.
14. **The Phase I sidebar** shows only capital committed and a "What you heard" panel. All projections are revealed in Phase II.

## Decisions (agreed during Phase 5, 10 December 2026)

15. **Business is a fifth grade.** The Composite GPA averages Public Safety, Reviewer Welfare, Trust, Legitimacy and Business. Business combines cash and the value of the business, investor patience and cities served. Innovation & Impact and Financial Health are folded into it.
16. **PI quadrants:** Moral (fairness, honesty, empathy), Civic (inclusivity, perspective taking), Intellectual (humility, truth-seeking, reflection), Performance (courage, resilience).
17. **Reflections are one sentence, with no value pick.** The PI map is built from the player's choices only.

Implementation calls made in Phase 2 (open to change):

- Listen First is binding: the three meetings are held (locked) before the rest of the design opens, so players cannot preview all six groups.
- The Reviewer care program's 40% shield applies to all Reviewer Welfare damage, including the yearly drift from contract terms. Quiet events do not exist until Phase 3.
- Until the Year 2 event exists (Phase 3), the start of Year 2 itself reveals Reviewer Welfare. *(Replaced in Phase 3: the Year 2 event reveals it.)*
- `state.flags` is a plain object (`flag → year set`) rather than a `Set`, so it can be saved to `localStorage`.
- Emergency suspension and tripwire events can recur. They are floor rules, not story events, so they are exempt from "no event fires twice".
- Choices that come back later are marked explicitly in data with `echo:`. They are not detected from the words "quietly" or "say nothing". "Say nothing" inside Fast-Track Files is a reaction to a scandal that is already public, so it does not start a new one.

Implementation calls made in Phase 3 (open to change):

- **A year** is the arc event, then one public pool event, then any secrets coming back. Tripwires and suspensions jump the queue when they fire.
- **The pool event is drawn after the arc decision**, so delaying launch in The Backlog counts. Incidents are only eligible once SENTINEL has launched (fixes v1 bug B8). Each eligible incident rolls against its open risk and the most likely hit wins. If none hits, a random eligible dilemma is drawn. The Whistleblower stays in the pool alongside the six named in 3.2.
- **Variants.** Events and options can have `variants: [{ if, ... }]`. The first match replaces the text, label, effect or outcome. They are fixed when the event appears, so a label never changes after the choice. Conditions available: flag, notFlag, model, notModel, cap, notCap, pay, safeguard, notSafeguard, rollout, listened, ruling, launched and any.
- **The ruling** is `inhouse` if reviewers are employed directly, otherwise `against` if the player used double shifts, NDAs, ignored the reviewers or dropped them, otherwise `standards` if the contract set standards, otherwise `cleared`. A ruling against you costs Legitimacy 8 and Trust 4 before the choice.
- **Option order** is shuffled with the run's seeded random number generator every time an event appears. Tripwire events keep "keep the promise" first.
- **Secrets coming back** (echoes) cost Trust, Legitimacy and cash when they surface, but no longer cost Public Safety. Nobody is hurt by a leak.
- **New effects:** `delay` (months to launch, and lost revenue if SENTINEL is already running that year), `setContract` (replaces `setModel`), `annual` (a new yearly cost), `valueMult` (business value at the end) and `reachMult` (people protected).
- **New names:** the cheaper vendor in The Exit is **Northquay Labeling**. Two new secrets: the reviewers' NDAs, and a label error from automated labeling (Year 5, so it only lands in the epilogue).
- **Amani** gets a kinder goodbye if the player funded severance and placement.
- **The "best option" check** plays 60 games at random. For every story event it estimates each option's final GPA from 12 random playouts. The 200-game check covers repeats, arc order and incidents before launch.

Implementation calls made in Phase 4 (open to change):

- **Brand red** is darkened from `#e63946` to `#d62839` so white text on it passes WCAG AA (4.97:1). The GPA score on yellow passes as large text. Dimmed phase and year markers use a muted text color instead of opacity.
- **Unavailable options** use `aria-disabled` instead of `disabled`, so keyboard and screen reader users can reach them and hear why they are unavailable. After a choice, focus moves to the outcome; after Continue, to the new event.
- **Scene art** is simple grayscale line drawing (a clock set to the scene's time, a face lit by a phone or monitor, hands at a keyboard, an empty chair, a lunch tray, a window). It is decorative and hidden from screen readers; every scene is also described in text.
- **First-person captions** on the quiet events come from a floor lead (Year 1), Amani (Year 2) and an unnamed reviewer (Year 3), so they stay true whether or not Amani has left.
- **The Year 2 takeover** hides the year header, ledger and sidebar until the player continues. The Restart button stays.
- **Threat detection accuracy** is display only and changes no grade. It is computed from hours of footage labeled by people: 260 reviewers (380 if you delayed to hire), hours per day set by the footage cap, more in a double-shift year, less once synthetic footage or automated labeling takes over part of the work. The total hours are shown only at the debrief.
- **Layout breakpoint** for the single-column layout moved from 1000px to 900px to match the compact telemetry bar.

Implementation calls made in Phase 5 (open to change):

- **Reflections are optional.** The three sentence boxes (after lock-in, after the Year 2 event, before the debrief) can be left empty. The debrief says "You did not write a reason" where they are.
- **Months before launch cost Public Safety** (9 points a year, shown each year). The Backlog already says every month of delay leaves Meridian unprotected; this makes that true in the model, and it is what keeps "always kindest" below thoughtful play. A cautious rollout now tops out around 2.7.
- **The clean-year bonus** (+3 Trust, +2.5 Legitimacy for a year with a dilemma instead of an incident) only applies once SENTINEL is running. Before launch, no year can be clean.
- **Business value** counts the final year's profit four times (was 2.5), so a sustainable business is worth more than a quick one.
- **Tuning results** (`node tools/tune.js`): reckless 0.14, always kindest 2.74, thoughtful 3.34, best of any strategy 3.34. Kindest choices with a random design average about 1.9.
- **"Always kindest"** uses the nicest design as well as the kindest options (cautious, every safeguard, premium in-house contract). It is the strongest version of "nice with no reasoning".
- **The PI map** tags every option in the five story events, most public events and secrets, and Phase I and II choices (who you listened to, pay, red-team testing, the care program, lobbying, the safety case, tripwires). Some options are left untagged when no value clearly applies.
- **Three strong paths:** Own the work (staged, premium, in-house), Contract with care (staged, living wage, four hours, contractor plus every safeguard), Move fast, carefully (moonshot, premium, standards). Each averages 3.0 or more when played thoughtfully (`tests/scoring.test.js`).
- **The debrief order:** the Issue #5 epilogue (GPA, Year 6 scandals, where Amani is now), the scorecard, telemetry, PI map, your own words, tripwires, moments, strong paths, then the plain documentary section (your real-world case placeholder, the other parallels, discussion questions), then the certificate.
- **The other real-world parallels** (UN talks, EU AI Act, San Francisco, Collingridge, dual use) moved into the documentary section under your case.

Implementation calls made in Phase 6 (open to change):

- **"How often each option position won"** means: at each story decision, play out every option 8 times from a copy of the game and see which screen position (A, B or C) held the best one. It is measured on the first 30 games per strategy, because playing out every option is slow. It sits near one third for every strategy.
- **The Chrome check** runs the full smoke playthrough (`tools/smoke.mjs`) from the playtest. `--no-browser` skips it, and a skipped check makes the playtest exit with a failure code, so a release can't pass without it.
- **The name check** looks for whole words: Sama, Meta, OpenAI, Majorel and Motaung (the lowercase CSS class `meta` is not a name).
- **The real-world case** is reported as pending, not failed: it is your text, not code.
- **An extra strategy**, kindest_any_design (random design, then always the kindest option), is shown in the table for comparison and marked with a star.

