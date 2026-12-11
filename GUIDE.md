# THRESHOLD v2: Evaluator's Guide

A complete description of the THRESHOLD simulation (published on GitHub as **SENTINEL_PEGF_Simulation**), written so a reviewer, human or AI, can evaluate it without reading the code.

| | |
|---|---|
| **Play it** | https://skbosire-art.github.io/SENTINEL_PEGF_Simulation/ (v1 stays playable at `/archive/v1/`) |
| **Source** | https://github.com/skbosire-art/SENTINEL_PEGF_Simulation |
| **Figma rebuild** | https://www.figma.com/design/NcsU6X65Wv3ksUbJ4TELnu (shows the v1 screens; not updated for v2) |
| **Author** | Sandrah Bosire, ASU Principled Engineering Graduate Fellows |
| **Status** | v2, playable end to end, revised after the author's two playtests (§1, "Changes after the playtest"). Guide updated 10 December 2026 against commit `61d7b1f`. |
| **v1 guide** | [`archive/GUIDE-v1.md`](archive/GUIDE-v1.md) |

---

## 1. What it is

THRESHOLD is a comic-book-style browser simulation about **deciding whether, how and for whom a powerful new technology should exist**. The player is the new Chief Technology Officer of **Helix Forge Industries** in the original "Vanguard Universe". They take one technology, **SENTINEL Grid**, an AI defense network for **Meridian City**, from design through five years of operation.

v2 adds a second story the player is not told about at first. SENTINEL learns from footage labeled by **260 human reviewers at Tidewell Data Services in Port Haven**. Their welfare is tracked from the start but hidden unless the player chose to meet them. One reviewer, **Amani**, appears every year in a quiet strip at the foot of the page that is easy to miss.

- **Design goal:** built around two ASU Principled Innovation practices: *Engage multiple and diverse perspectives* (who you listen to before you design) and *Navigate uncertainty and mitigate consequences* (tripwires you write in advance, and choices that come back later).
- **Plain language rule:** the game must be easy to play whether or not the player knows that framework. It never names Principled Innovation, its practices or "character assets". The values (fairness, empathy, courage and so on) stay, in plain words. A release check enforces this.
- **Audience:** college students, professionals and the general public.
- **Length:** about 20 minutes.
- **Fiction rule:** every company, person and place in the game itself is invented. The one exception is the debrief's real-world section (§8.1), written by the author, which tells the real case the reviewer story is based on. A release check makes sure real names appear nowhere else.
- **Content rule:** the game never shows or describes violent content. It shows faces, hands, clocks, rooms and screens, never what is on a screen beyond "graphic footage". The real-world section does not describe what the moderators watched. The Brief screen carries a content note: "This simulation includes themes of workplace trauma. It does not show violent content."
- **Inspiration:** [Data Center Genesis](https://sunburnedship.github.io/Responsible-Data-Center-Genesis/).

### What changed from v1, and why

The v2 brief named five problems with v1. Each has a specific fix.

| v1 problem | v2 answer |
|---|---|
| It did not teach Principled Innovation | Listen First, tripwires, memory, and a "What your choices showed" map in the debrief |
| Option A was always the right answer | Options are shuffled with a seeded random order; the best option is shown first about a third of the time (§10) |
| The answer could be copied from the reference path | Reference path removed; three different strong paths appear only after a second playthrough |
| Consequences did not stick | Meters spill over at 0, three floors bite, and secrets can come back years later |
| It covered too much | One technology, one city, one licensing model; four technologies and their events archived |

### Changes after the playtest

The author played v2 twice (one careful run, one reckless run) and asked for four groups of changes.

| Group | What changed |
|---|---|
| 1. Plain-language debrief | "Your Principled Innovation map" became **"What your choices showed"**, with plain group names. No framework names anywhere in the game |
| 2. Story memory | Year 2 has a version for each Reviewer Welfare state. Amani's panel has new text every year in every state and reacts to what happened to her. Welfare cannot run out before her Year 2 call. The Whistleblower never comes in Year 2 |
| 3. Bugs | Regulators are never called "Reviewers". Hidden welfare is never named. Lock-in warns when a tripwire would fire at once. The "unprotected" line only shows before launch. Grounding shows patience −8. Year 1 holds at most 3 events. Every run that launches meets at least one uncertain event, aimed at the player's own rule |
| 4. Debrief scope | The author's real-world case replaces the placeholder. One other parallel and four discussion questions remain. Cut text is in [`archive/v2-playtest-cuts.md`](archive/v2-playtest-cuts.md) |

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
The role, the four phases, the graded dimensions (Reviewer Welfare is left off), the content note, and the line "There is no perfect score. Every choice trades one grade against another. That is the point." The Debrief is described as "Letter grades, what your choices showed, and the real people behind the story."

### PH-I · Design
1. **Listen First.** Choose three of six groups to meet (see §4.1). The meetings are binding: once held, the rest of the design opens and the choice is locked. What each group told you appears in a "What you heard" panel. Groups you skipped stay vague for the rest of the game.
2. **Rollout speed:** Moonshot, Staged pilots or Long trials.
3. **Safeguards:** any of five.
4. **Reviewer contract:** pay, a daily footage cap, and the employment model (§4.4). Costs and welfare effects are hidden until Phase II.
5. **Tripwires:** write one or two rules of the form "If [measure] [goes above / drops below] [value], we will [action]." A Reviewer Welfare tripwire is only offered if you met the reviewers.

The Phase I sidebar shows only capital committed against the $1.5B board budget, plus "What you heard". All projections are revealed in Phase II. **Lock in design** opens a checklist with warnings (over budget, no safeguards, and any tripwire that would fire straight away, for example: *Your rule "If Trust drops below 40, we will publish a full report" would fire straight away: Trust starts at about 35.*). Locking then asks for one optional sentence: "In one sentence: why did you design SENTINEL this way?"

### PH-II · Oversight
Stakeholder reactions, the regulators' review (pressure, delay, time to launch), the contract terms revealed (with welfare only if you met the reviewers), your tripwires (with the same "will fire straight away" warning, using the values after your pivots), then two optional steps: **strategic pivots** (§4.5) and **retrofit safeguards** at 1.5× cost plus rework months. **Submit for approval** shows the regulators' stamp.

### PH-III · Rollout (five years)
Each year:
1. The model advances: adoption, revenue, costs, reach, investor patience. Before launch, Meridian is unprotected and Public Safety falls (§5.3).
2. **The story event** for that year (§6.1). Years 1 to 3 are quiet scenes in Port Haven; Years 4 and 5 are public.
3. **One public event** from a pool, drawn after the story decision: an incident if an open risk fires, otherwise a dilemma (§6.2). From Year 3, a run with no incidents yet gets one (§5.4).
4. **Secrets coming back**, if any are due this year (§6.3).
5. **Tripwire and floor events** jump the queue whenever they trigger.

**Year 1 holds at most 3 events** (§5.4). Every event has three options in a shuffled order. Some options are locked unless you built a safeguard or signed a pivot; locked options stay focusable and say why. The **Year 2 event takes over the whole page**, whatever the player did, and reveals Reviewer Welfare. After it, the player is asked for one optional sentence about the choice.

### PH-IV · Debrief
In order:
1. **Issue #5 · Epilogue** (comic style): Composite GPA with a verdict, Year 6 scandals (secrets that came out after the game), and a quiet panel showing where Amani is now.
2. **Scorecard:** five letter grades and a Business line (cash, 5-year profit, business value, investor patience, cities served).
3. **Telemetry reveal:** "Threat detection accuracy", then a page turn shows "Hours of footage reviewed by people" beside it.
4. **Where to look first:** tips for the two weakest grades.
5. **What your choices showed** (§7).
6. **In your own words:** the player's three sentences next to what happened.
7. Tripwire outcomes and pivotal moments.
8. **Three strong paths** (second playthrough onward; a note before that).
9. **The real world** in a plain documentary layout, with no comic styling: the author's case (§8.1), one other real-world parallel (§8.2), and four discussion questions (§8.3).
10. Certificate (PNG) and results export (.txt, including "What your choices showed" and reflections).

---

## 3. Stakeholders

| Stakeholder | Role | Reacts to |
|---|---|---|
| The Daily Clarion | Public opinion | Trust, and your worst open risk |
| Global Oversight Accord | Regulators | Review pressure (Phase II), Legitimacy (Phase III) |
| The Vanguard League | Heroes | Misuse risk; the League partnership; blaming Captain Valor |
| Helix Forge Board | Investors | Overspend and time to launch (Phase II); patience and profit (Phase III) |
| Meridian Residents | Neighborhood groups | Legitimacy |
| Tidewell reviewers | Port Haven (hidden) | Reviewer Welfare, once revealed |
| Obsidian Syndicate | Villains (threat level) | Misuse risk |

A group the player skipped in Listen First gives a vague line instead ("Something is brewing in Port Haven"). In player copy, "reviewers" only ever means the Port Haven workers; the regulators are "Regulators" or "City Hall" (a test enforces this).

---

## 4. Choices and their effects

### 4.1 Listen First (choose 3 of 6)
| Group | What meeting them gives you |
|---|---|
| Meridian residents | The privacy risk, in words |
| The Vanguard League | The misuse risk, in words |
| City regulators | Review pressure, and which risk they will focus on |
| Helix Forge investors | How patience falls with delay and losses |
| Port Haven reviewers | Reviewer Welfare visible from the start; unlocks the welfare tripwire; a larger Amani strip in Years 1 and 2 |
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

Reviewer Welfare starts at 35 plus these terms and the care program (lowest possible start: 18).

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
- **Warnings:** lock-in and Phase II both flag a rule that the starting values would trip at once. The player can still keep it.
- Each rule fires once. The player then **keeps** the promise (the action happens) or **breaks** it (Trust −8). Both appear in "What your choices showed".
- Careful players meet a test of their own rule too: see the False Alarm backstop in §5.4.

---

## 5. How the model works

### 5.1 Risk (hidden)
SENTINEL has three hidden concerns: safety 0.85, misuse 0.90, privacy 0.75. Each is multiplied by the rollout's risk multiplier, then reduced by each safeguard, pivot and the Obsidian bonus, and later by event choices. The player never sees these numbers: Listen First and stakeholder lines describe them in words.

### 5.2 Regulatory review (Phase II)
Pressure = 0.3 (Meridian's light-touch rules) × (0.6 × worst risk + 0.4 × average risk), reduced by the Accord. Review delay = (pressure − 0.15) × 30 months, at most about 5. The fine formula starts above a pressure of 0.3, which Meridian cannot reach, so **the fine is always $0 in v2** (see §11).

### 5.3 Each year
- **Launch:** the share of the year SENTINEL runs comes from total months to launch (rollout + safeguards + footage cap + review delay + any delay chosen in events).
- **Months before launch cost Public Safety:** 9 points for a full year without SENTINEL. Before launch the status line says "SENTINEL is not running yet, so Meridian is still unprotected." In the launch year it says "SENTINEL is running now. The months before launch left Meridian unprotected." It never says "not running" once SENTINEL is live.
- **Growth** moves adoption toward its potential at the rollout's speed. If Trust is below 15, growth stops.
- **Revenue** = $1.25B market × 1.2 (Meridian) × 0.8 (city license) × adoption × (0.4 + 0.6 × Trust/100). Costs = operations + compliance + the reviewer contract + any new yearly costs from events.
- **Investor patience** starts at 70 (less if over budget), falls 8 a year before launch, and moves with profit after launch (between −15 and +12 a year).
- **Reviewer Welfare** drifts each year by the contract's drift.
- **Telemetry (display only):** human review hours are added up each year (reviewers × hours per day by footage cap × 240 days; more in a double-shift year; less once synthetic footage or automated labeling replaces people). Threat detection accuracy rises from 58% toward 97% as footage is labeled. It changes no grade.

### 5.4 Which events fire
- The **story event** is fixed by year.
- The **public event** is drawn after the story decision. Each eligible incident rolls against its open risk: chance = min(0.95, risk^1.4 × 0.9 × exposure), where exposure is 0.35 + 0.65 × adoption once launched. Incidents can only happen after launch. If none fires, a random eligible dilemma is drawn. Nothing repeats in a run.
- **No design is safe from everything.** If SENTINEL is running and no Public Safety incident has happened by Year 3, the public event becomes one: a 50% chance in Year 3, certain from Year 4. It is the worst open risk if one can fire. If every risk is covered, it is the **False Alarm** backstop (§6.2).
- **The backstop is aimed at the player's own rule.** It picks the armed "drops below" tripwire on Trust or Reviewer Welfare that is closest to firing, and lands that measure just above the line (it never pushes a measure down more than 50 points). Then:
  - one response wins nothing back and trips the rule, which leads to the keep-or-break promise;
  - the other two hold the rule and win back part of the drop (90% or 50%).
  - The scare hurts nobody, so it costs no Public Safety. In the automated playtest, the thoughtful strategy meets it in every run, and choosing the response that wins nothing back trips its rule every time.
- **Year 1 holds at most 3 events,** counting everything (`EVENT_CAP` in `js/data.js`). When it is full: a secret waits until Year 2, the public event is skipped, and a tripwire or a suspension waits for a later decision. Story events are never cut.
- **The Whistleblower** never comes in Year 2, so it cannot share a year with Amani's call.
- **Incidents** hit before the choice: Trust −6, Legitimacy −4.5 and cash −$40M per point of severity, and Public Safety −8, −15 or −24 for severity 1, 2 or 3.
- **A secret coming out** hits the same way, but without the Public Safety loss.
- **A dilemma** after launch counts as a clean year: Trust +3, Legitimacy +2.5.

### 5.5 Meters, spill-over and floors
- Public Safety, Reviewer Welfare, Trust and Legitimacy run from 0 to 100. Damage below 0 is never absorbed silently: it **spills over** (Safety, Welfare and Trust spill into Legitimacy; Legitimacy spills into investor patience), and the game says so.
- **While Reviewer Welfare is hidden, its name is never printed.** Notes about it say "Something you cannot see…". The game checks this when the note is made and again when the page draws it.
- **Amani's floor:** until her Year 2 call appears, Reviewer Welfare cannot drop below 20 (or its starting value, if lower). Damage past that point carries to Legitimacy, like a spill, and is reported. This keeps her story from ending before it starts. After the call there is no floor, and her state follows the meter (§6.1).
- **Legitimacy at 0:** an emergency suspension. SENTINEL is grounded, the year's revenue is lost, investor patience −8 (shown as −8), and the player picks a way back (an independent monitor, a court fight, or opening every decision log).
- **Trust below 15:** nobody new signs up.
- **Investor patience below 0:** the board cuts funding and the game ends early. The debrief's grade descriptions then say "when your funding was cut in Year N" instead of "at the end of year five".

### 5.6 Memory
Choices set flags that later events read. Text and effects change with earlier choices, contract terms and Amani's state, and they are fixed when an event appears, so a label never changes after the choice. **Secrets** (a quiet patch, an NDA, a backroom deal, blaming a hero, automated labeling) roll once when made: usually a 60% chance to come back one or two years later. If that falls after Year 5, the secret lands in the **Year 6 epilogue** with Trust −10 and Legitimacy −8, and the player cannot respond.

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

Every story event has three options, a register (`public` or `quiet`) and one option tagged `kindest` (used only by the automated playtest). Every card has a sound word, a place and a time. Quiet (Port Haven) events use a quiet sound word and no exclamation marks.

### 6.1 The five-year arc
| Year | Event | Register | What happens | Options (shown shuffled) |
|---|---|---|---|---|
| 1 | **The Backlog** | quiet, Port Haven 6:00 a.m. | SENTINEL needs 2 million more hours of labeled footage before launch. | **Delay launch 4 months and hire** (120 more reviewers, Welfare +6, patience −6) · **Ask Tidewell for double shifts** (Welfare −18, patience +4; with a footage cap, it breaks your own cap, Legitimacy −4) · **Train on synthetic footage** ($15M; raises the safety risk and makes Ghost in the Grid possible) |
| 2 | **Port Haven, 2:47 a.m.** | quiet, takes over the page | Amani calls a reporter at the Daily Clarion. Why she calls depends on Reviewer Welfare (below). Reveals Reviewer Welfare. | **Meet the reviewers and fund clinical care** ($35M + $8M a year, Welfare +15; cheaper if you built the care program) · **Leave it to Tidewell** (Welfare −8, Trust −6; worse if they are your employees or follow your standards) · **Offer settlements with NDAs** ($20M; starts a secret; Amani does not sign) |
| 3 | **The Exit** | quiet, Port Haven 9:30 a.m. | Tidewell drops the contract and lets 260 reviewers go. Northquay Labeling is cheaper but will not hire them. (If already in-house, the board asks you to close the team.) | **Bring the team in-house** ($40M, Welfare +12, Legitimacy +6) · **Switch to Northquay** (+$20M, Welfare −15, patience +8; Amani leaves) · **Fund severance and placement, then switch** ($25M; Amani leaves with a kinder goodbye) |
| 4 | **The Ruling** | public | The Global Oversight Accord tribunal decides who employed the reviewers. The ruling depends on your employment model and choices: in-house, against you (double shifts, NDAs, ignoring or dropping the reviewers; Legitimacy −8 and Trust −4 before you choose), standards, or cleared. | **Accept and settle** · **Appeal** (or take the win, if cleared) · **Accept and publish a reviewer standard for the industry** (costs vary with the ruling) |
| 5 | **Every City Wants One** | public | Twelve cities want SENTINEL. Scaling needs ten times the review work. | **Scale with your reviewer standards** (+6 cities, $40M; Welfare −10 if you have no standards) · **Scale with automated labeling** (+11 cities, patience +10, more safety risk; a label error can surface in the epilogue) · **Hold at current cities** (patience −12) |

**Year 2 has a version for each Reviewer Welfare state.** Each one gives Amani a reason to call. Thresholds: steady 60+, tired 40+, struggling 15+, gone below 15.

| State | Why she calls |
|---|---|
| Steady | Her team has fair terms; other review teams in Port Haven do not. "We got fair terms because one company chose to give them. That should not be luck." With the care program built, she asks for it to be written into the contract instead |
| Tired | Two people quit this month and nobody replaced them. "We are not broken yet. I am calling now, so we never get there." |
| Struggling | Her sixth shift in a row; colleagues who cannot sleep, hands that shake, chairs that are empty now |
| Gone | She left a few weeks ago and speaks for the people she left behind. Because of Amani's floor (§5.5), this version can no longer appear; it stays as a safety net |

In the automated playtest, random runs arrive at the call about one third steady, one third tired, one third struggling. Reckless runs always arrive struggling.

**Amani's yearly panel** has its own caption and scene for every year in every state (steady, tired and struggling in her own words; gone and placed told about her). A test fails if any of them repeats. One extra line in her words reacts to what happened to her, first match wins:
1. She refused the NDA ("I am the one who did not sign.")
2. The team went in-house in Year 3
3. The team was in-house from the start
4. You came after she went to the press (the clinic)
5. You said the reviewers were not your employees

### 6.2 The public event pool
| Event | Kind | Appears when |
|---|---|---|
| Ghost in the Grid | incident, safety, severity 2 | After launch, if you used synthetic footage, a Moonshot rollout or automated labeling |
| Always Watching | incident, privacy, severity 1 | After launch, without Privacy by design |
| Obsidian Hijack | incident, misuse, severity 3 | After launch, without red-team testing or without a kill switch |
| False Alarm | incident, safety, severity 1 (no Public Safety loss) | Only as the backstop (§5.4): SENTINEL misreads a school fire drill; drones close the street for twenty minutes; nobody is hurt |
| Hero Endorsement | dilemma | Unless you blamed Captain Valor |
| Kronos Knockoff | dilemma | After launch |
| The Whistleblower | dilemma | Any year except Year 2 |
| Oversight Summit | dilemma | Any year |

Each has three options designed as two goods in tension. For example, in Always Watching: delete the stored data (Trust up, SENTINEL a little worse at spotting threats), keep 30 days behind a court warrant, or defend keeping it. In False Alarm: pause the crowd module and publish what went wrong, retrain on more crowd footage (more work for the reviewers), or say the system worked as intended.

### 6.3 Secrets that come back
| Secret | Started by | Chance | When |
|---|---|---|---|
| The Clarion Exposé | A quiet patch after Ghost in the Grid | 60% | 1 to 2 years later |
| The Engineer Talks | An NDA for the whistleblower | 60% | 1 to 2 years later |
| The Reviewers' NDAs | Settlements with NDAs in Year 2 | 60% | 1 to 2 years later |
| Fast-Track Files | The lobbying pivot | 60% | 1 to 2 years later (Year 2 if Year 1 is full) |
| Valor Testifies | Blaming Captain Valor | 100% | the next year (and no endorsement) |
| Label Error | Automated labeling in Year 5 | 50% | the epilogue |

---

## 7. What your choices showed

The debrief sorts the player's moments into four groups. They follow the four ASU Principled Innovation character quadrants, but the game uses plain names and never names the framework:

| In the game | Quadrant (not shown) | Values |
|---|---|---|
| How you treated people | Moral | Fairness, Honesty, Empathy |
| Who you made room for | Civic | Inclusivity, Perspective taking |
| Facing the unknown | Intellectual | Humility, Truth-seeking, Reflection |
| How you held up under pressure | Performance | Courage, Resilience |

The intro reads: "Each line below is something you did. The tags show what it showed, or what it skipped."

Moments come only from what the player did, never from self-report:
- **Listen First:** meeting or skipping the reviewers (Perspective taking) and the residents (Inclusivity).
- **Design and Oversight:** pay (Fairness), red-team testing (Humility), the care program (Empathy), the safety case (Honesty), lobbying (Honesty skipped).
- **Tripwires:** writing one (Humility); keeping it (Honesty, Resilience) or breaking it (Honesty skipped).
- **Event choices:** every option in the five story events, and most public events and secrets, carry a tag. Example: "Year 3: you brought the team in-house." shows Empathy and Courage; "Year 3: you switched to Northquay and let the reviewers go." skips Fairness and Empathy.

**Reflections.** At three moments (after lock-in, after the Year 2 event, before the debrief) the player can write one sentence. Writing is optional. The debrief shows each sentence next to what happened, or "You did not write a reason." (for the final reflection, "You did not write anything.")

---

## 8. Real-world content

### 8.1 The main case
Written by the author and used as written. It is stored in `COPY.debrief.realWorld` in `js/data.js`, between `REAL-WORLD SECTION START` and `END` markers. The "last checked" date is one data field (`lastChecked`, now "December 2026"). It also fills "As of December 2026" in "Where it stands", so one edit updates both. The playtest prints the date as a reminder.

- **Heading and intro:** "The real world". "SENTINEL is invented. The people who train systems like it are not."
- **Case:** *Kenya's content moderators v. Meta and Sama*. Seven two-column rows ("In the game" / "In real life"), stacked into labelled pairs on phones:

| In the game | In real life (summary; see the game for the full text) |
|---|---|
| The Exit | In early 2023 Sama stopped moderating for Meta; more than 180 moderators sued over the layoffs and say Meta told its new contractor not to hire them. On April 16, 2026, Sama gave 1,108 Nairobi staff notice of redundancy after Meta ended a major data annotation contract, and said it tried to keep the work and could not |
| The contract terms | Daniel Motaung, a moderator hired by Sama to review Facebook posts in Nairobi, says he was paid about $2.20 an hour |
| Listen First | He says nobody told him what the job involved before he arrived in 2019 |
| Amani goes to the press | Fired in 2019 after leading colleagues in trying to form a union (Sama gives a different reason); sued Sama and Meta in 2022 |
| The Ruling | In 2023 Kenya's labour court called Meta the primary employer; in 2024 the Court of Appeal confirmed Meta can be sued in Kenya |
| Reviewer Welfare | A December 2024 psychiatric assessment filed in court found severe PTSD in 81% of the 144 moderators assessed |
| Every City Wants One | Kenya's parliament debated who is responsible for outsourced workers |

- **Four short sections:** Closer to SENTINEL (labeling for a chatbot's safety filter), What the companies say, Where it stands, The workers organized.
- **Sources,** shown as links at the end of the section:
  - TIME, "OpenAI Used Kenyan Workers on Less Than $2 Per Hour" (2023): https://time.com/6247678/openai-chatgpt-kenya-workers/
  - TIME, African Content Moderators Union (2023): https://time.com/6275995/chatgpt-facebook-african-workers-union
  - Business & Human Rights Resource Centre, Meta & Sama lawsuit tracker: https://www.business-humanrights.org/en/latest-news/meta-sama-lawsuit-re-poor-working-conditions-human-trafficking-kenya/
  - TechCrunch, court rules Meta can be sued in Kenya (2023): https://techcrunch.com/2023/04/20/meta-can-be-sued-in-kenya-over-alleged-unlawful-sacking-and-blacklisting-of-moderators-court-rules
  - RNZ / CNN, PTSD diagnoses (2024): https://www.rnz.co.nz/news/world/537426/facebook-inflicted-lifelong-trauma-on-kenyan-content-moderators-campaigners-say
  - Pulitzer Center, who carries responsibility for outsourced workers: https://pulitzercenter.org/node/37978
  - Tech-ish, case status and Sama winding down (November 2026): https://tech-ish.com/2026/11/17/meta-moderators-nairobi-mental-health-sama/
  - Citizen Digital (April 16, 2026): https://citizen.digital/article/sama-source-to-fire-1108-employees-after-facebook-parent-meta-ends-nairobi-office-contract-n380870
  - The Star (April 18, 2026): https://www.the-star.co.ke/business/2026-04-18-shock-redundancy-blow-as-meta-pullout-triggers-1108-job-cuts-at-sama-nairobi-hub

The section states each company's own position ("What the companies say") and notes where facts are disputed. It does not describe the content the moderators watched.

### 8.2 Other parallel
Shown under "Other real-world parallels". The other four from earlier versions were cut after the playtest and archived in [`archive/v2-playtest-cuts.md`](archive/v2-playtest-cuts.md) with their sources.

| Lesson | Claim (short) | Source |
|---|---|---|
| Meaningful human control | UN CCW talks on lethal autonomous weapons since 2014 | https://meetings.unoda.org/ccw/ · https://en.wikipedia.org/wiki/Lethal_autonomous_weapon |

### 8.3 Discussion questions
1. Who did SENTINEL depend on that you never saw on the main screen?
2. When did you decide the reviewers were, or were not, your responsibility?
3. Which tripwire did you set, and would you keep it again?
4. When was the moment you could still have changed course cheaply? Did you notice it at the time?

---

## 9. Two visual registers and accessibility

- **Every event and Amani card is text only:** a sound word at the top, a cream caption box with the place and time (for example "Port Haven, 2:47 a.m."), the title, the story, and character lines in caption boxes with the speaker's name. No images or drawings.
- **Public style** (heroes, villains, press, Helix Forge, the stakeholder board): bold borders, halftone dots, comic display type, bright colors. The sound word (KRAKOOM!, BREACH!, GAVEL!) is big, tilted and outlined, on a halftone starburst.
- **Port Haven style** (Port Haven events, Amani's strip and panel, and the Year 6 epilogue): the same comic frame, title font, caption box and option buttons as the loud cards, in a blue world: a pale sky-blue card with a blue halftone, a cyan starburst with navy letters behind the sound word, a yellow place-and-time caption, and character lines in white speech balloons with the speaker's name under them. The thin Year 1 and 2 strip is the same card, shorter. Sound words keep their quiet punctuation (TICK... TICK... TICK..., RING... RING..., THUD.; for Amani CLINK., tap... tap... tap..., ..., CLICK., SHHH...; in the Year 6 epilogue SKRRT, a marker on a whiteboard, only when she trains new reviewers, scritch... scritch... (a pencil doing sums) while she is still at the review center, and ... once she has stepped away). One component, `renderPanel`, picks the style from the event's register; the blue scheme lives in the `.panel.quiet` rules in `styles.css`.
- **Documentary style** (the real world): plain serif text on white, no comic styling, a two-column table that stacks on phones.
- **Accessibility, checked automatically** by `tools/shots.mjs` on every event at 1280px and 390px:
  - All visible text meets WCAG AA contrast (8,900+ elements), and no page is wider than a phone screen.
  - Every card has a sound word and a place box, quiet cards only quiet sound words, and no page shows an image, drawing or broken image. Sound words are `aria-hidden`, with the event title as real text, and their letters pass 3:1 against what is behind them (the starburst or the card), before counting the ink outline.
  - Options are buttons that announce their full text; unavailable ones stay focusable and say why.
  - After a choice, focus moves to the outcome, and after Continue to the next event.
  - Reduced-motion settings turn off the debrief page turn.

---

## 10. Balance: the automated playtest

`node tests/playtest.js` plays 500 games for each scripted strategy (10 December 2026, after the playtest changes):

| Strategy | What it does | Mean GPA | Max | Suspended | Defunded |
|---|---|---|---|---|---|
| reckless | Moonshot, no safeguards, cheapest contract, lobbying; takes the best immediate cash and patience; breaks its rules | 0.12 | 0.66 | 100% | 65% |
| always_first_option | Random design; always the first option on screen | 0.92 | 2.80 | 4% | 0% |
| always_kindest | Nicest design (Long trials, every safeguard, premium in-house) and always the kindest option | 2.74 | 2.74 | 0% | 0% |
| kindest_any_design (extra) | Random design, then always the kindest option | 1.85 | 3.20 | 0% | 1% |
| random | Random design and choices | 0.87 | 2.80 | 4% | 0% |
| thoughtful | Listens to reviewers, residents and regulators; Staged pilots, targeted safeguards and care; living wage, 6 hours, standards; keeps two tripwires; kind where it counts | 3.30 | 3.34 | 0% | 0% |

The brief's targets were: reckless below 1.0; nicest-with-no-reasoning 2.0 to 2.8; thoughtful 3.0 to 3.6; never 4.0. All are met. Across all strategies, the best option sits in screen position A, B or C about a third of the time each (29% to 38%), and no event ever repeats.

All nine release checks pass:
- no strategy reaches 4.0
- reckless is below 1.0
- always-A does not beat thoughtful
- no event repeats
- the reviewer meter is hidden unless consulted
- no real names outside the real-world section
- no em dashes
- no framework names in player copy
- no console errors in Chrome

**Three strong paths** (shown from the second playthrough): *Own the work* (Staged, premium, 6 hours, in-house), *Contract with care* (Staged, living wage, 4 hours, contractor plus every safeguard), *Move fast, carefully* (Moonshot, premium, 6 hours, standards). Each averages 3.0 or more when played thoughtfully; a test enforces this.

---

## 11. Known limitations and open questions

1. **Kindness usually pays.** When each option is played out, the kindest one is best in about two thirds of decisions (65% to 67%). The tension comes mostly from Business and from the cost of delay. Is that the right lesson, or should more kind options have a real downside?
2. **"Nice with no reasoning" depends on the design.** With the nicest design, always-kindest scores 2.74 (inside the target). With a random design and kind choices, it averages about 1.85, just under the band.
3. **Long trials top out around 2.5.** The thoughtful script scores 3.30 with Staged pilots, 3.12 with Moonshot and 2.54 with Long trials. Months without protection, plus the guaranteed incident once SENTINEL runs, make the most cautious rollout a weak choice. Defensible ("caution has a cost too"), but worth a look.
4. **The fine is always $0** (§5.2). The review screen still shows a projected fine and the Legitimacy grade still subtracts it. Either raise Meridian's oversight, lower the fine threshold, or remove the fine from the UI.
5. **The False Alarm is aimed, and that is hidden.** It lands a measure just above the player's own line, which tests the rule but is engineered. A player who replays may notice it always arrives near their threshold. It fires at most once a run, and only if nothing else has gone wrong.
6. **The Year 1 cap skips content.** In a crowded Year 1 the public event can be skipped, and a suspension or tripwire can wait, so SENTINEL can run at Legitimacy 0 for the rest of Year 1.
7. **Amani's floor moves damage.** Before her Year 2 call, welfare damage past the floor goes to Legitimacy instead. As a result, the Year 2 "gone" version no longer appears.
8. **The thoughtful strategy is scripted by the developer.** The targets are relative to that script; a real thoughtful student may play differently.
9. **Luck is lumpy.** One public event a year over five years, so identical designs can grade differently. Strong paths are judged on averages of 60 games.
10. **Amani leaves in about two thirds of random games,** mostly in Year 3, because two of the three Exit options let the team go.
11. **Telemetry accuracy is display only.** It tells the story of human labor but does not affect any grade.
12. **Reflections are optional and stay in the browser.** There is no class dashboard or teacher view; the export file is the only way to share them.
13. **Accessibility** has been checked automatically (contrast, keyboard reach, layout) but not with a screen reader by a person. Sidebar updates are not announced (no `aria-live`).
14. **The welfare name leak from the playtest could not be reproduced.** It was seen once in a reckless run. The game now checks twice, when a note is made and when it is drawn, but the original path is unknown.
15. **The real-world facts need re-checking over time.** The case is ongoing ("Where it stands"). Update `lastChecked` after each re-check.
16. **IP:** all names are original, but "SENTINEL" overlaps with Marvel's Sentinels, and Vanguard, Kronos and Obsidian are used elsewhere in pop culture. The owner chose to keep SENTINEL.
17. **v1 is public** at `/archive/v1/` once deployed, including the four-technology version and its reference path.
18. **Old saves may play oddly** after these changes: the save format (version 6) did not change, so a game started before them carries on with the new rules mid-run. Restart gives a clean run.

---

## 12. Suggested evaluation tasks

Pick any. Each can be done from the live site, the repo, or this guide.

**Learning design**
- Play once without meeting the reviewers and once after meeting them. How differently do Years 1 and 2 feel? Does the Year 2 takeover land?
- Play a steady run and a struggling run. Does Amani's call make sense in both? Does her yearly panel feel like one person over five years?
- Does "What your choices showed" describe your play fairly? Find a moment it tagged that you would tag differently. Would a player who has never heard of Principled Innovation understand it?
- Write a careful design with a tripwire. When the False Alarm comes, does it feel like a fair test or a trick?
- Are the four discussion questions answerable from what a player experienced?

**Fairness and accuracy**
- Is any stakeholder portrayed unfairly (Tidewell, regulators, investors, residents)?
- Read every quiet event and Amani panel. Do they stay within the content rule (no description of what is on the screens)?
- Check the real-world section (§8.1) against its sources. Is each company's position stated fairly? Is anything out of date?

**Balance and mechanics**
- Run `node tests/playtest.js`. Then try to beat the thoughtful strategy by hand, or find a design that games the Business grade.
- Look at limitations 1 to 6. Propose a change to `js/data.js` that adds a real trade-off, then re-run the playtest.

**Experience**
- A college student, a policy professional and a member of the public: where would each get lost? Is 20 minutes realistic?
- Keyboard-only play and a phone-width play-through (390px), including the real-world table.

**Output format that helps the author:** for each finding, give the location (phase and screen, or `file:line`), what is wrong, why it matters for learning, and a concrete fix.

---

## 13. Developer tools

Run from the project folder (requires Node.js; the browser checks need Google Chrome):

```sh
node tests/playtest.js        # release check: strategies table and all release checks (add --no-browser to skip Chrome)
node tools/fuzz.js 3000       # thousands of random games: invariants, GPA spread, event frequencies
node tests/systems.test.js    # Listen First, tripwires, echoes, floors, spill-over
node tests/events.test.js     # arc, pool, variants, shuffled options, Amani's text, the event cap, the backstop
node tests/scoring.test.js    # grades, target GPAs, strong paths, choice map, real-world section, questions
node tools/tune.js 400        # GPA by strategy against the brief's targets (quick tuning loop)
node tools/smoke.mjs          # full playthrough in headless Chrome; screenshots in /tmp/threshold-shots
node tools/shots.mjs          # every event at 1280px and 390px; contrast and quiet-style checks
```

Most content changes only touch `js/data.js`:
- Story events live in `ARC` (one per year) and `POOL` (public events with `when` conditions); secrets in `ECHOES`.
- Amani's yearly text and reactions are in `AMANI.states` and `AMANI.asides`.
- The rules added after the playtest are `EVENT_CAP`, `UNCERTAINTY` and `REVIEWERS.floorUntilCall`.

The model is described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and the build decisions in [`docs/v2-brief.md`](docs/v2-brief.md). Removed content is in [`archive/`](archive/README.md).
