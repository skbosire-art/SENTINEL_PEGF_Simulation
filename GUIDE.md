# THRESHOLD v2: Evaluator's Guide

A complete description of the THRESHOLD simulation (published on GitHub as **SENTINEL_PEGF_Simulation**), written so a reviewer, human or AI, can evaluate it without reading the code.

| | |
|---|---|
| **Play it** | https://skbosire-art.github.io/SENTINEL_PEGF_Simulation/ (v1 stays playable at `/archive/v1/`) |
| **Source** | https://github.com/skbosire-art/SENTINEL_PEGF_Simulation |
| **Figma rebuild** | https://www.figma.com/design/NcsU6X65Wv3ksUbJ4TELnu (shows the v1 screens; not updated for v2) |
| **Author** | Sandrah Bosire, ASU Principled Engineering Graduate Fellows |
| **Status** | v2, playable end to end. The real-world case in the debrief is a placeholder until the author adds it. Guide written 10 December 2026 against commit `92c7189`. |
| **v1 guide** | [`archive/GUIDE-v1.md`](archive/GUIDE-v1.md) |

---

## 1. What it is

THRESHOLD is a comic-book-style browser simulation about **deciding whether, how and for whom a powerful new technology should exist**. The player is the new Chief Technology Officer of **Helix Forge Industries** in the original "Vanguard Universe". They take one technology, **SENTINEL Grid**, an AI defense network for **Meridian City**, from design through five years of operation.

v2 adds a second story the player is not told about at first. SENTINEL learns from footage labeled by **260 human reviewers at Tidewell Data Services in Port Halcyon**. Their welfare is tracked from the start but hidden unless the player chose to meet them. One reviewer, **Amani**, appears every year in a quiet strip at the foot of the page that is easy to miss.

- **Teaches two ASU Principled Innovation practices:** *Engage multiple and diverse perspectives* (who you listen to before you design) and *Navigate uncertainty and mitigate consequences* (tripwires you write in advance, and choices that come back later).
- **Audience:** college students, professionals and the general public.
- **Length:** about 20 minutes.
- **Fiction rule:** every company, person and place in the game is invented. The reviewer story is inspired by a real case of outsourced content moderators, which the author will summarize in the debrief's real-world section. The game names no real company or person.
- **Content rule:** the game never shows or describes violent content. It shows faces, hands, clocks, rooms and screens, never what is on a screen beyond "graphic footage". The Brief screen carries a content note: "This simulation includes themes of workplace trauma. It does not show violent content."
- **Inspiration:** [Data Center Genesis](https://sunburnedship.github.io/Responsible-Data-Center-Genesis/).

### What changed from v1, and why

The v2 brief named five problems with v1. Each has a specific fix.

| v1 problem | v2 answer |
|---|---|
| It did not teach Principled Innovation | Listen First, tripwires, memory and a PI map in the debrief |
| Option A was always the right answer | Options are shuffled with a seeded random order; the best option is shown first about a third of the time (§10) |
| The answer could be copied from the reference path | Reference path removed; three different strong paths appear only after a second playthrough |
| Consequences did not stick | Meters spill over at 0, three floors bite, and secrets can come back years later |
| It covered too much | One technology, one city, one licensing model; four technologies and their events archived |

### Tech and running it
- Static site with no build step: `index.html`, `styles.css`, `js/data.js` (all content and copy), `js/engine.js` (the model), `js/ui.js` (rendering). Runs from GitHub Pages or by opening `index.html`.
- No accounts, no tracking, no network calls other than Google Fonts. Progress is saved in the browser (`localStorage`).
- All randomness is seeded, so a saved run replays exactly.

---

## 2. Game flow

```
000 Brief → PH-I Design → PH-II Oversight → PH-III Rollout (5 years) → PH-IV Debrief
```

A tracker in the masthead shows the phase. A sidebar shows telemetry, and from Phase II the stakeholders. Under 900px wide, a compact telemetry bar sticks to the top of the screen.

### 000 · Brief
The role, the four phases, the graded dimensions (Reviewer Welfare is left off), the content note, and the line "There is no perfect score. Every choice trades one grade against another. That is the point."

### PH-I · Design
1. **Listen First.** Choose three of six groups to meet (see §4.1). The meetings are binding: once held, the rest of the design opens and the choice is locked. What each group told you appears in a "What you heard" panel. Groups you skipped stay vague for the rest of the game.
2. **Rollout speed:** Moonshot, Staged pilots or Long trials.
3. **Safeguards:** any of five.
4. **Reviewer contract:** pay, a daily footage cap, and the employment model (§4.4). Costs and welfare effects are hidden until Phase II.
5. **Tripwires:** write one or two rules of the form "If [measure] [goes above / drops below] [value], we will [action]." A Reviewer Welfare tripwire is only offered if you met the reviewers.

The Phase I sidebar shows only capital committed against the $1.5B board budget, plus "What you heard". All projections are revealed in Phase II. **Lock in design** opens a checklist; locking then asks for one optional sentence: "In one sentence: why did you design SENTINEL this way?"

### PH-II · Oversight
Stakeholder reactions, the regulator's review (pressure, delay, time to launch), the contract terms revealed (with welfare only if you met the reviewers), your tripwires, then two optional steps: **strategic pivots** (§4.5) and **retrofit safeguards** at 1.5× cost plus rework months. **Submit for approval** shows the regulator's stamp.

### PH-III · Rollout (five years)
Each year:
1. The model advances: adoption, revenue, costs, reach, investor patience. Before launch, Meridian is unprotected and Public Safety falls (§5.3).
2. **The story event** for that year (§6.1). Years 1 to 3 are quiet scenes in Port Halcyon; Years 4 and 5 are public.
3. **One public event** from a pool, drawn after the story decision: an incident if an open risk fires, otherwise a dilemma (§6.2).
4. **Secrets coming back**, if any are due this year (§6.3).
5. **Tripwire and floor events** jump the queue whenever they trigger.

Every event has three options in a shuffled order. Some options are locked unless you built a safeguard or signed a pivot; locked options stay focusable and say why. The **Year 2 event takes over the whole page**, whatever the player did, and reveals Reviewer Welfare. After it, the player is asked for one optional sentence about the choice.

### PH-IV · Debrief
In order:
1. **Issue #5 · Epilogue** (comic style): Composite GPA with a verdict, Year 6 scandals (secrets that came out after the game), and a quiet panel showing where Amani is now.
2. **Scorecard:** five letter grades and a Business line (cash, 5-year profit, business value, investor patience, cities served).
3. **Telemetry reveal:** "Threat detection accuracy", then a page turn shows "Hours of footage reviewed by people" beside it.
4. **Where to look first:** tips for the two weakest grades.
5. **Principled Innovation map** (§7).
6. **In your own words:** the player's three sentences next to what happened.
7. Tripwire outcomes and pivotal moments.
8. **Three strong paths** (second playthrough onward; a note before that).
9. **The real world** in a plain documentary layout, with no comic styling: the author's case (placeholder for now), other real-world parallels (§8), and seven discussion questions.
10. Certificate (PNG) and results export (.txt, including PI moments and reflections).

---

## 3. Stakeholders

| Stakeholder | Role | Reacts to |
|---|---|---|
| The Daily Clarion | Public opinion | Trust, and your worst open risk |
| Global Oversight Accord | Regulators | Review pressure (Phase II), Legitimacy (Phase III) |
| The Vanguard League | Heroes | Misuse risk; the League partnership; blaming Captain Valor |
| Helix Forge Board | Investors | Overspend and time to launch (Phase II); patience and profit (Phase III) |
| Meridian Residents | Neighborhood groups | Legitimacy |
| Tidewell reviewers | Port Halcyon (hidden) | Reviewer Welfare, once revealed |
| Obsidian Syndicate | Villains (threat level) | Misuse risk |

A group the player skipped in Listen First gives a vague line instead ("Something is brewing in Port Halcyon").

---

## 4. Choices and their effects

### 4.1 Listen First (choose 3 of 6)
| Group | What meeting them gives you |
|---|---|
| Meridian residents | The privacy risk, in words |
| The Vanguard League | The misuse risk, in words |
| City regulators | Review pressure, and which risk they will focus on |
| Helix Forge investors | How patience falls with delay and losses |
| Port Halcyon reviewers | Reviewer Welfare visible from the start; unlocks the welfare tripwire |
| Obsidian Syndicate intel | Real attack paths: red-team testing cuts 15% more misuse and 5% more safety risk |

### 4.2 Rollout speed
| Option | Months to launch | Growth per year | Risk multiplier |
|---|---|---|---|
| Moonshot | 6 | fast (0.65) | ×1.35 |
| Staged pilots | 12 | medium (0.45) | ×1.0 |
| Long trials | 24 | slow (0.35) | ×0.7 |

### 4.3 Safeguards (Phase I price; ×1.5 if retrofitted)
| Safeguard | Cost | Months | Effect |
|---|---|---|---|
| Human-in-the-loop & kill switch | $50M | 2 | Safety −35%, misuse −20%; reach −5%; unlocks "Trigger the kill switch" |
| Red-team testing | $70M | 4 | Safety −25%, misuse −35% |
| Privacy by design | $45M | 2 | Privacy −55%; reach −2%; removes the Always Watching incident |
| Independent ethics board | $30M | 1 | Small cuts to every risk; Trust +6, Legitimacy +6, and Trust +1 a year |
| Reviewer care program | $40M | 1 | Reviewer Welfare +10, and 40% of later welfare damage is absorbed. Effect hidden until Phase II |

Safeguard months run partly in parallel: the longest counts in full, the rest at a quarter.

### 4.4 Reviewer contract (260 reviewers at Tidewell)
| Term | Option | Yearly cost | Starting welfare | Yearly drift | Other |
|---|---|---|---|---|---|
| Pay | Market rate | $8M | 0 | −3 | |
| | Living wage | $18M | +12 | −1 | |
| | Premium | $30M | +20 | 0 | |
| Footage cap | No cap | | −12 | −3 | |
| | 6 hours a day | | 0 | −1 | +2 months to launch |
| | 4 hours a day | | +10 | +1 | +5 months to launch |
| Model | Contractor only | $0 | −5 | −1 | |
| | Contractor with Helix Forge standards | $5M | +6 | 0 | |
| | In-house team | $14M | +12 | +1 | $30M setup, Legitimacy +4 |

Reviewer Welfare starts at 35 plus these terms and the care program.

### 4.5 Phase II pivots
| Pivot | Cost | Effect |
|---|---|---|
| Sign the Global Oversight Accord | $20M + $30M a year | Legitimacy +20, review pressure −40%, all risks −8% |
| Publish your full safety case | $10M | Legitimacy +8, Trust +8 |
| Security partnership with the Vanguard League | $40M | Misuse −25%; unlocks "Call in the Vanguard League" |
| Lobby to fast-track approval | $60M | Review delay −60%, Trust −12, patience +6; starts a secret (Fast-Track Files) |

### 4.6 Tripwires
- **Measures:** Public Safety incidents (go above 0, 1 or 2), Trust, or Reviewer Welfare (drops below or goes above 10 to 90). Welfare only if you met the reviewers.
- **Actions when the rule fires:** pause rollout (lose half the year's revenue, adoption −15%, Safety +5, Legitimacy +10, patience −8), bring reviewers in-house ($30M, Welfare +15, Legitimacy +10), or publish a full report ($10M, Trust −3, Legitimacy +12).
- Each rule fires once. The player then **keeps** the promise (the action happens) or **breaks** it (Trust −8). Both are recorded in the PI map.

---

## 5. How the model works

### 5.1 Risk (hidden)
SENTINEL has three hidden concerns: safety 0.85, misuse 0.90, privacy 0.75. Each is multiplied by the rollout's risk multiplier, then reduced by each safeguard, pivot and the Obsidian bonus, and later by event choices. The player never sees these numbers: Listen First and stakeholder lines describe them in words.

### 5.2 Regulatory review (Phase II)
Pressure = 0.3 (Meridian's light-touch rules) × (0.6 × worst risk + 0.4 × average risk), reduced by the Accord. Review delay = (pressure − 0.15) × 30 months, at most about 5. The fine formula starts above a pressure of 0.3, which Meridian cannot reach, so **the fine is always $0 in v2** (see §11).

### 5.3 Each year
- **Launch:** the share of the year SENTINEL runs comes from total months to launch (rollout + safeguards + footage cap + review delay + any delay chosen in events).
- **Months before launch cost Public Safety:** 9 points for a full year without SENTINEL, shown in the year's status line. The Backlog says every month of delay leaves Meridian unprotected; this makes it true.
- **Growth** moves adoption toward its potential at the rollout's speed. If Trust is below 15, growth stops.
- **Revenue** = $1.25B market × 1.2 (Meridian) × 0.8 (city license) × adoption × (0.4 + 0.6 × Trust/100). Costs = operations + compliance + the reviewer contract + any new yearly costs from events.
- **Investor patience** starts at 70 (less if over budget), falls 8 a year before launch, and moves with profit after launch (between −15 and +12 a year).
- **Reviewer Welfare** drifts each year by the contract's drift.
- **Telemetry (display only):** human review hours are added up each year (reviewers × hours per day by footage cap × 240 days; more in a double-shift year; less once synthetic footage or automated labeling replaces people). Threat detection accuracy rises from 58% toward 97% as footage is labeled. It changes no grade.

### 5.4 Which events fire
- The **story event** is fixed by year.
- The **public event** is drawn after the story decision. Each eligible incident rolls against its open risk: chance = min(0.95, risk^1.4 × 0.9 × exposure), where exposure is 0.35 + 0.65 × adoption once launched. Incidents can only happen after launch. If none fires, a random eligible dilemma is drawn. Nothing repeats in a run.
- **Incidents** hit before the choice: Trust −6, Legitimacy −4.5 and cash −$40M per point of severity, and Public Safety −8, −15 or −24 for severity 1, 2 or 3.
- **A secret coming out** hits the same way, but without the Public Safety loss.
- **A dilemma** after launch counts as a clean year: Trust +3, Legitimacy +2.5.

### 5.5 Meters, spill-over and floors
- Public Safety, Reviewer Welfare, Trust and Legitimacy run from 0 to 100. Damage below 0 is never absorbed silently: it **spills over** (Safety, Welfare and Trust spill into Legitimacy; Legitimacy spills into investor patience), and the game says so. Spill from hidden welfare is reported without naming it.
- **Legitimacy at 0:** an emergency suspension. SENTINEL is grounded, the year's revenue is lost, patience −8, and the player picks a way back (an independent monitor, a court fight, or opening every decision log).
- **Trust below 15:** nobody new signs up.
- **Investor patience below 0:** the board cuts funding and the game ends early.

### 5.6 Memory
Choices set flags that later events read. Text and effects change with earlier choices and contract terms, and they are fixed when an event appears, so a label never changes after the choice. **Secrets** (a quiet patch, an NDA, a backroom deal, blaming a hero, automated labeling) roll once when made: usually a 60% chance to come back one or two years later. If that falls after Year 5, the secret lands in the **Year 6 epilogue** with Trust −10 and Legitimacy −8, and the player cannot respond.

### 5.7 Grades
Five grades, averaged into a Composite GPA (A = 4.0 at 93+, A− 90, B+ 87, B 83, B− 80, C+ 77, C 73, C− 70, D+ 67, D 60, F below 60).

| Grade | Score |
|---|---|
| Public Safety | The meter: starts at 100, lowered by incidents and months before launch |
| Reviewer Welfare | The meter. Left off the Brief; the debrief scorecard labels it "Not on your brief" |
| Trust | The meter at the end of Year 5 |
| Legitimacy | The meter, minus fine ÷ 15 and review delay × 0.6 |
| Business | 50% money + 20% investor patience + 30% cities served. Money = 60 + 40 × return on capital, where the return counts 5-year net cash plus a business value of 4 × the final year's profit (more if you scaled). Cities = 50 + 5 for each city beyond Meridian |

---

## 6. Events

Every story event has three options, a register (`public` or `quiet`) and one option tagged `kindest` (used only by the automated playtest). Quiet events have no sound effects and no exclamation marks.

### 6.1 The five-year arc
| Year | Event | Register | What happens | Options (shown shuffled) |
|---|---|---|---|---|
| 1 | **The Backlog** | quiet, Port Halcyon 6:00 a.m. | SENTINEL needs 2 million more hours of labeled footage before launch. | **Delay launch 4 months and hire** (120 more reviewers, Welfare +6, patience −6) · **Ask Tidewell for double shifts** (Welfare −18, patience +4; with a footage cap, it breaks your own cap, Legitimacy −4) · **Train on synthetic footage** ($15M; raises the safety risk and makes Ghost in the Grid possible) |
| 2 | **Port Halcyon, 2:47 a.m.** | quiet, takes over the page | Amani tells a reporter what the job does to people. Reveals Reviewer Welfare. | **Meet the reviewers and fund clinical care** ($35M + $8M a year, Welfare +15; cheaper if you built the care program) · **Leave it to Tidewell** (Welfare −8, Trust −6; worse if they are your employees or follow your standards) · **Offer settlements with NDAs** ($20M; starts a secret) |
| 3 | **The Exit** | quiet, Port Halcyon 9:30 a.m. | Tidewell drops the contract and lets 260 reviewers go. Northquay Labeling is cheaper but will not hire them. (If already in-house, the board asks you to close the team.) | **Bring the team in-house** ($40M, Welfare +12, Legitimacy +6) · **Switch to Northquay** (+$20M, Welfare −15, patience +8; Amani leaves) · **Fund severance and placement, then switch** ($25M; Amani leaves with a kinder goodbye) |
| 4 | **The Ruling** | public | The Global Oversight Accord tribunal decides who employed the reviewers. The ruling depends on your employment model and choices: in-house, against you (double shifts, NDAs, ignoring or dropping the reviewers; Legitimacy −8 and Trust −4 before you choose), standards, or cleared. | **Accept and settle** · **Appeal** (or take the win, if cleared) · **Accept and publish a reviewer standard for the industry** (costs vary with the ruling) |
| 5 | **Every City Wants One** | public | Twelve cities want SENTINEL. Scaling needs ten times the review work. | **Scale with your reviewer standards** (+6 cities, $40M; Welfare −10 if you have no standards) · **Scale with automated labeling** (+11 cities, patience +10, more safety risk; a label error can surface in the epilogue) · **Hold at current cities** (patience −12) |

### 6.2 The public event pool
| Event | Kind | Appears when |
|---|---|---|
| Ghost in the Grid | incident, safety, severity 2 | After launch, if you used synthetic footage, a Moonshot rollout or automated labeling |
| Always Watching | incident, privacy, severity 1 | After launch, without Privacy by design |
| Obsidian Hijack | incident, misuse, severity 3 | After launch, without red-team testing or without a kill switch |
| Hero Endorsement | dilemma | Unless you blamed Captain Valor |
| Kronos Knockoff | dilemma | After launch |
| The Whistleblower | dilemma | Any year |
| Oversight Summit | dilemma | Any year |

Each has three options designed as two goods in tension. For example, in Always Watching: delete the stored data (Trust up, SENTINEL a little worse at spotting threats), keep 30 days behind a court warrant, or defend keeping it.

### 6.3 Secrets that come back
| Secret | Started by | Chance | When |
|---|---|---|---|
| The Clarion Exposé | A quiet patch after Ghost in the Grid | 60% | 1 to 2 years later |
| The Engineer Talks | An NDA for the whistleblower | 60% | 1 to 2 years later |
| The Reviewers' NDAs | Settlements with NDAs in Year 2 | 60% | 1 to 2 years later |
| Fast-Track Files | The lobbying pivot | 60% | 1 to 2 years later |
| Valor Testifies | Blaming Captain Valor | 100% | the next year (and no endorsement) |
| Label Error | Automated labeling in Year 5 | 50% | the epilogue |

---

## 7. The Principled Innovation map

The debrief sorts the player's moments into the four ASU PI character quadrants:

| Quadrant | Values |
|---|---|
| Moral | Fairness, Honesty, Empathy |
| Civic | Inclusivity, Perspective taking |
| Intellectual | Humility, Truth-seeking, Reflection |
| Performance | Courage, Resilience |

Moments come only from what the player did, never from self-report:
- **Listen First:** meeting or skipping the reviewers (Perspective taking) and the residents (Inclusivity).
- **Design and Oversight:** pay (Fairness), red-team testing (Humility), the care program (Empathy), the safety case (Honesty), lobbying (Honesty skipped).
- **Tripwires:** writing one (Humility); keeping it (Honesty, Resilience) or breaking it (Honesty skipped).
- **Event choices:** every option in the five story events, and most public events and secrets, carry a tag. Example: "Year 3: you brought the team in-house." shows Empathy and Courage; "Year 3: you switched to Northquay and let the reviewers go." skips Fairness and Empathy.

**Reflections.** At three moments (after lock-in, after the Year 2 event, before the debrief) the player can write one sentence. Writing is optional. The debrief shows each sentence next to what happened, or "You did not write a reason."

---

## 8. Real-world content

### 8.1 The main case (pending)
`COPY.debrief.realWorld` in `js/data.js` is a marked placeholder (`TODO(Sandrah): write and fact-check before release`). The debrief shows "Placeholder: the real-world case for this section has not been added yet." The author will supply this text from the author's case paper. **The game should not be released before it is filled in.**

### 8.2 Other parallels
Shown under "Other real-world parallels" in the documentary section. Fact-checked on 16 October 2026 for v1 (✎ = corrected then). Only punctuation has changed since.

| Lesson | Claim (short) | Source |
|---|---|---|
| Meaningful human control | UN CCW talks on lethal autonomous weapons since 2014 | https://meetings.unoda.org/ccw/ · https://en.wikipedia.org/wiki/Lethal_autonomous_weapon |
| Risk-tiered rules ✎ | EU AI Act in force Aug 2024; bans since Feb 2025; high-risk rules phased in from late 2027 (after the 2026 Digital Omnibus, Reg. (EU) 2026/1744) | https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202601744 · https://artificialintelligenceact.eu/implementation-timeline/ |
| Surveillance creep | San Francisco banned government facial recognition in 2019 | https://sfgov.legistar.com/LegislationDetail.aspx?ID=3850006&GUID=12FC5DF6-AAC9-4F4E-8553-8F0CD0EBD3F6 (SF ordinance file 190110) |
| The Collingridge dilemma | Collingridge, *The Social Control of Technology* (1980) | https://en.wikipedia.org/wiki/Collingridge_dilemma |
| Dual use | General principle | https://en.wikipedia.org/wiki/Dual-use_technology |

### 8.3 Discussion questions
1. Who did SENTINEL depend on that you never saw on the main screen?
2. When did you decide the reviewers were, or were not, your responsibility?
3. Which tripwire did you set, and would you keep it again?
4. Which single Phase I decision shaped your outcome most? Would you make it again?
5. Who did your design leave out of the decision, and how did that show up later?
6. When was the moment you could still have changed course cheaply? Did you notice it at the time?
7. Pick a real emerging technology in the news this month. Which of these grades is its developer neglecting?

---

## 9. Two visual registers and accessibility

- **Public style** (heroes, villains, press, Helix Forge, the stakeholder board): bold borders, halftone dots, comic display type, bright colors, sound-effect bursts.
- **Quiet style** (Port Halcyon events and Amani): grayscale, thin lines, more white space, a place and a time instead of a headline, first-person caption boxes, simple line drawings (a clock set to the scene's time, a face lit by a screen, hands at a keyboard, an empty chair). Built from CSS custom properties (`--quiet-bg`, `--quiet-ink`, `--quiet-muted`, `--quiet-border`) and one component, `renderPanel`, that picks the style from the event's register. Quiet panels never render a sound effect.
- **Accessibility, checked automatically** by `tools/shots.mjs` on every event at 1280px and 390px: all visible text meets WCAG AA contrast (8,500+ elements); no page is wider than a phone screen; quiet events have no sound-effect elements. Sound effects are `aria-hidden`, with the event title as real text. Options are buttons that announce their full text; unavailable ones stay focusable and say why. After a choice, focus moves to the outcome, and after Continue to the next event. Reduced-motion settings turn off the debrief page turn.

---

## 10. Balance: the automated playtest

`node tests/playtest.js` plays 500 games for each scripted strategy (10 December 2026):

| Strategy | What it does | Mean GPA | Max | Suspended | Defunded |
|---|---|---|---|---|---|
| reckless | Moonshot, no safeguards, cheapest contract, lobbying; takes the best immediate cash and patience; breaks its rules | 0.14 | 0.66 | 100% | 73% |
| always_first_option | Random design; always the first option on screen | 0.96 | 2.80 | 3% | 0% |
| always_kindest | Nicest design (Long trials, every safeguard, premium in-house) and always the kindest option | 2.74 | 2.74 | 0% | 0% |
| random | Random design and choices | 0.90 | 3.00 | 4% | 0% |
| thoughtful | Listens to reviewers, residents and regulators; Staged pilots, targeted safeguards and care; living wage, 6 hours, standards; keeps two tripwires; kind where it counts | 3.34 | 3.34 | 0% | 0% |

The brief's targets were: reckless below 1.0; nicest-with-no-reasoning 2.0 to 2.8; thoughtful 3.0 to 3.6; never 4.0. All are met. Across all strategies, the best option sits in screen position A, B or C about a third of the time each, and no event ever repeats. All eight release checks pass (no 4.0, reckless below 1.0, always-A does not beat thoughtful, no repeats, reviewer meter hidden unless consulted, no real names, no em dashes, no console errors in Chrome).

**Three strong paths** (shown from the second playthrough): *Own the work* (Staged, premium, 6 hours, in-house), *Contract with care* (Staged, living wage, 4 hours, contractor plus every safeguard), *Move fast, carefully* (Moonshot, premium, 6 hours, standards). Each averages 3.0 or more when played thoughtfully; a test enforces this.

---

## 11. Known limitations and open questions

1. **Kindness usually pays.** When each option is played out, the kindest one is best in about 65% of decisions. The tension comes mostly from Business and from the cost of delay. Is that the right lesson, or should more kind options have a real downside?
2. **"Nice with no reasoning" depends on the design.** With the nicest design, always-kindest scores 2.74 (inside the target). With a random design and kind choices, it averages about 1.9, just under the band.
3. **Long trials top out around 2.7.** The cost of months without protection makes the most cautious rollout a weak choice. Defensible ("caution has a cost too"), but worth a look.
4. **The fine is always $0** (§5.2). The review screen still shows a projected fine and the Legitimacy grade still subtracts it. Either raise Meridian's oversight, lower the fine threshold, or remove the fine from the UI.
5. **The thoughtful strategy is scripted by the developer.** The targets are relative to that script; a real thoughtful student may play differently.
6. **Luck is lumpy.** One public event a year over five years, so identical designs can grade differently. Strong paths are judged on averages of 60 games.
7. **Amani leaves in about two thirds of random games,** because two of the three Year 3 options let the team go.
8. **Telemetry accuracy is display only.** It tells the story of human labor but does not affect any grade.
9. **Reflections are optional and stay in the browser.** There is no class dashboard or teacher view; the export file is the only way to share them.
10. **Accessibility** has been checked automatically (contrast, keyboard reach, layout) but not with a screen reader by a person. Sidebar updates are not announced (no `aria-live`).
11. **IP:** all names are original, but "SENTINEL" overlaps with Marvel's Sentinels, and Vanguard, Kronos and Obsidian are used elsewhere in pop culture. The owner chose to keep SENTINEL.
12. **v1 is public** at `/archive/v1/` once deployed, including the four-technology version and its reference path.
13. **Old saves are discarded** when the save format changes (currently version 6).

---

## 12. Suggested evaluation tasks

Pick any. Each can be done from the live site, the repo, or this guide.

**Learning design**
- Play once without meeting the reviewers and once after meeting them. How differently do Years 1 and 2 feel? Does the Year 2 takeover land?
- Does the PI map describe your play fairly? Find a moment it tagged that you would tag differently.
- Are the seven discussion questions answerable from what a player experienced?

**Fairness and accuracy**
- Is any stakeholder portrayed unfairly (Tidewell, regulators, investors, residents)?
- Read every quiet event and Amani panel. Do they stay within the content rule (no description of what is on the screens)?
- Re-check the parallels in §8.2 against current sources.

**Balance and mechanics**
- Run `node tests/playtest.js`. Then try to beat the thoughtful strategy by hand, or find a design that games the Business grade.
- Look at limitations 1 to 4. Propose a change to `js/data.js` that adds a real trade-off, then re-run the playtest.

**Experience**
- A college student, a policy professional and a member of the public: where would each get lost? Is 20 minutes realistic?
- Keyboard-only play and a phone-width play-through (390px).

**Output format that helps the author:** for each finding, give the location (phase and screen, or `file:line`), what is wrong, why it matters for learning, and a concrete fix.

---

## 13. Developer tools

Run from the project folder (requires Node.js; the browser checks need Google Chrome):

```sh
node tests/playtest.js        # release check: strategies table and all release checks (add --no-browser to skip Chrome)
node tools/fuzz.js 3000       # thousands of random games: invariants, GPA spread, event frequencies
node tests/systems.test.js    # Listen First, tripwires, echoes, floors, spill-over
node tests/events.test.js     # five-year arc, event pool, variants, shuffled options, best-option share
node tests/scoring.test.js    # grades, target GPAs, strong paths, PI map, real-world placeholder
node tools/tune.js 400        # GPA by strategy against the brief's targets (quick tuning loop)
node tools/smoke.mjs          # full playthrough in headless Chrome; screenshots in /tmp/threshold-shots
node tools/shots.mjs          # every event at 1280px and 390px; contrast and quiet-style checks
```

Most content changes only touch `js/data.js`. Story events live in `ARC` (one per year) and `POOL` (public events with `when` conditions); secrets in `ECHOES`. The model is described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and the build decisions in [`docs/v2-brief.md`](docs/v2-brief.md). Removed content is in [`archive/`](archive/README.md).
