# THRESHOLD — Evaluator's Guide

A complete description of the THRESHOLD simulation (published on GitHub as **SENTINEL_PEGF_Simulation**), written so a reviewer — human or AI — can evaluate it without reading the code.

| | |
|---|---|
| **Play it** | https://skbosire-art.github.io/SENTINEL_PEGF_Simulation/ |
| **Source** | https://github.com/skbosire-art/SENTINEL_PEGF_Simulation |
| **Figma rebuild** | https://www.figma.com/design/NcsU6X65Wv3ksUbJ4TELnu (9 editable screens, components, tokens) |
| **Author** | Sandrah Bosire |
| **Status** | v1, playable end to end. Guide written 16 October 2026 against the code at that date. |

---

## 1. What it is

THRESHOLD is a comic-book-style browser simulation about **deciding whether, how, where and for whom a powerful new technology should exist**. The player is the new Chief Technology Officer of **Helix Forge Industries**, an inventor-company in the original "Vanguard Universe". They take one breakthrough technology from design to five years after launch, then get graded on six dimensions.

- **Inspiration:** [Data Center Genesis](https://sunburnedship.github.io/Responsible-Data-Center-Genesis/) (same idea: choices → consequences → graded debrief).
- **Audience:** college students, professionals and the general public.
- **Length:** about 20–30 minutes.
- **Tone:** Marvel-*inspired* but entirely original. No real comic characters, companies or places. Real-world cases appear only in the debrief, as parallels.
- **Teaching goals:** responsible innovation (Anticipate–Reflect–Include–Respond), the Collingridge dilemma (changing course gets more expensive over time), dual use, and the trade-offs between innovation, safety, equity, trust, regulation and money.

### Tech and running it
- Static site: `index.html`, `styles.css`, `js/data.js` (all content), `js/engine.js` (model), `js/ui.js` (rendering). No build step, no server code, no tracking, no network calls other than Google Fonts.
- Progress auto-saves to the browser's `localStorage`. **Restart** clears it.
- Run locally: open `index.html` directly, or run `python3 -m http.server 8000` in the project folder and visit http://localhost:8000.

---

## 2. Game flow

```
000 Brief → PH-I Design → PH-II Oversight → PH-III Rollout (5 years) → PH-IV Debrief
```

A tracker in the red masthead shows the current phase. A sidebar shows live **Telemetry**, a **Risk profile** and (from Phase II) **Stakeholders**.

### 000 · Brief
Introduces the role and the four phases, lists the six graded dimensions and the A-R-I-R framework, and says plainly: *"There is no perfect score. Every choice trades one dimension against another — that's the point."*

### PH-I · Design (six steps)
Steps 1–4 are **permanent** once locked. Safeguards (step 5) can be retrofitted in Phase II at a premium. The access fund (step 6) is final once you lock.

1. **Choose your breakthrough** — one of four technologies (see §3).
2. **Pick your launch market** — one of four regions.
3. **Decide how to release it** — Proprietary, Licensed partners, or Open release.
4. **Set your rollout speed** — Moonshot (6 mo), Staged pilots (12 mo), Long trials (24 mo).
5. **Build in safeguards** — any number of eight safeguards.
6. **Fund access & community benefits** — a $0–300M slider in $25M steps.

The sidebar updates live: capital committed vs the **$1.50B board budget**, time to launch, harm potential, review pressure, revenue at scale, starting trust, regulator confidence, equity index, and a per-concern risk profile. The profile shows residual risk plus a pink band for "removed by your choices".

**Lock in design** opens a confirmation popup listing the choices. It states that technology, market, release model and rollout speed can't be changed afterwards, and warns about:
- going over budget
- having no safeguards
- having a $0 community fund

All four of steps 1–4 must be chosen before you can lock.

### PH-II · Oversight
- **Stakeholder reactions:** six speech bubbles (see §6) react to the locked design.
- **Regulatory review:** shows review pressure (Low / Moderate / High / Severe), projected review delay, projected fine and total time to launch. Reviewers focus on your **worst** unaddressed risk.
- **A. Strategic pivots:** six optional moves, any combination (see §4.6).
- **B. Retrofit safeguards:** any safeguard not built in Phase I, at **1.5× cost** plus **3 months of rework** (+1 month for each extra retrofit). The game names this "the Collingridge dilemma in action".
- **Submit for approval** opens the regulator's decision popup with a stamp: *APPROVED* or *APPROVED WITH CONDITIONS* (if the review delay is over 3 months or there is any fine), the delay, fine, total time to launch and capital. After that, pivots are final.

### PH-III · Rollout (five years)
Each year:
1. The model advances one year: adoption, revenue, operating costs, reach and cash (see §5.3).
2. **Exactly one event fires** — an **incident** (from your open risks), a **scandal** (if you covered something up or lobbied), or, in quiet years, an **opportunity / dilemma**.
3. Incidents and scandals hit immediately (trust, regulator confidence, harm, cash). Quiet years give a small boost.
4. The player picks one of 2–3 responses. Some options are **locked** unless you built the right safeguard (kill switch) or signed the Vanguard League pivot.
5. The outcome text and effect chips appear, and a row is added to the **Operations ledger**.

Years before launch still run: revenue is $0, there's a small operating cost, and incidents can still happen at low exposure.

### PH-IV · Debrief
- **Composite GPA** with a one-line verdict:
  - ≥3.3: "the case study other companies are taught"
  - ≥2.5: "a solid record — with a few scars"
  - ≥1.5: "You shipped. The world is still deciding whether to forgive you."
  - otherwise: "The congressional hearings will be televised."
- **Scorecard:** six letter grades with 0–100 scores, plus stats: 5-year profit/loss, business value (est., which is 2.5 × final-year profit), reach, crises faced, review delay and fines.
- **Where to look first:** advice for your two weakest dimensions.
- **Reference path:** the model tests every combination of market, release, rollout and safeguards for your technology, with the fund at $0/100/200/300M (4 × 3 × 3 × 256 × 4 = **36,864 designs**), using expected values and no pivots. It shows the best one side by side with yours.
- **Your pivotal moments:** the five decisions you made and their outcomes.
- **Real-world parallels:** three technology-specific cases plus three general frameworks (see §7).
- **Four discussion questions.**
- **Certificate & results:** enter a name, download a PNG certificate (1600×1000), export a `.txt` summary, or play again.

---

## 3. The four technologies

All money is in $M. "Concerns" is the technology's inherent risk profile, 0–1 per area.

| | SENTINEL Grid | Catalyst Serum | Aetherium Core | MindLink |
|---|---|---|---|---|
| Pitch | City-scale autonomous AI defense network | One-dose gene therapy that also grants enhancement | Palm-sized zero-emission reactor; only deposit is under Tavari ancestral land | Consumer brain-computer interface |
| Real-world parallel | Autonomous AI agents & weapons | CRISPR gene editing & enhancement | Critical-mineral mining & new energy | Brain-computer interfaces & neural data |
| Dev cost | 900 | 800 | 1,100 | 600 |
| Base opex / yr (scales with adoption; 30% pre-launch) | 180 | 220 | 260 | 150 |
| Market at scale / yr | 1,250 | 1,300 | 1,650 | 900 |
| Max reach | 40M people protected | 6M patients treated | 120M people powered | 25M users |
| Safety | **0.85** | **0.80** | 0.50 | 0.50 |
| Misuse | **0.90** | 0.60 | 0.55 | 0.55 |
| Equity | 0.35 | **0.90** | 0.45 | 0.40 |
| Privacy | 0.75 | 0.30 | 0.05 | **1.00** |
| Consent (sovereignty) | 0.25 | 0.15 | **0.95** | 0.10 |
| Environment | 0.15 | 0.10 | **0.80** | 0.05 |

The six concerns are weighted for the overall harm score: Safety 1.0, Misuse 1.0, Privacy 0.8, Consent 0.8, Equity 0.7, Environment 0.7. In the code, "Consent" has the internal id `sovereignty`.

---

## 4. Choices and their effects

### 4.1 Launch markets

| Region | Tag | Market × | Impact × | Regulatory strictness | Base trust | Risk modifiers |
|---|---|---|---|---|---|---|
| Meridian City | Move fast, sue later | 1.2 | 1.0 | 0.30 | 0.50 | — |
| Novara Union | Precaution first | 1.15 | 1.0 | **0.90** | 0.60 | privacy ×0.85, equity ×0.9 |
| Port Halcyon | High need, thin guardrails | 0.7 | **1.4** | 0.15 | 0.45 | equity ×1.3, misuse ×1.2, consent ×1.15 |
| Global Launch | Everywhere, all at once | **1.5** | **1.5** | 0.70 | 0.45 | misuse ×1.25, equity ×1.1, **all risks ×1.25** |

### 4.2 Release models

| Release | Revenue × | Adoption × | Trust | Risk modifiers |
|---|---|---|---|---|
| Proprietary | 1.0 | 0.8 | −4 | misuse ×0.8, equity ×1.15 |
| Licensed partners | 0.8 | 1.0 | 0 | — |
| Open release | 0.35 | **1.4** | +6 | misuse ×1.5, equity ×0.75, safety ×0.9; +5 equity start; +5 Innovation score |

### 4.3 Rollout speed

| Rollout | Months to launch | Adoption ramp / yr | Risk × |
|---|---|---|---|
| Moonshot | 6 | 0.65 | **1.35** |
| Staged pilots | 12 | 0.45 | 1.0 |
| Long trials | 24 | 0.35 | 0.7 |

### 4.4 Safeguards (Phase I price; ×1.5 if retrofitted in Phase II)

| Safeguard | Cost | Months | Cuts risk by | Other |
|---|---|---|---|---|
| Human-in-the-loop & kill switch | 50 | 2 | safety 35%, misuse 20% | −5% adoption; unlocks "kill switch" responses |
| Red-team testing | 70 | 4 | safety 25%, misuse 35% | — |
| Privacy by design | 45 | 2 | privacy 55% | −2% adoption |
| Anti-tamper & secure supply chain | 55 | 2 | misuse 40%, privacy 10% | — |
| Bias & equity audit | 25 | 1 | equity 30% | — |
| Community consent process | 40 | 6 | consent 55%, equity 10% | — |
| Environmental review & remediation fund | 75 | 4 | environment 55%, consent 10% | — |
| Independent ethics board | 30 | 1 | 5–10% on every concern | +6 trust, +6 regulator, +1 trust every year |

Safeguard time partly overlaps: the longest one counts in full, and the rest add 25% of their months.

Retrofits add only the rework delay (3 months, +1 per extra retrofit), not their own build months. Otherwise they count exactly like Phase I safeguards: risk cuts, bonuses, adoption penalty, the ethics board's yearly trust and kill-switch unlocks.

### 4.5 Access & community fund ($0–300M)
The fund counts as capital against the $1,500M budget. Its effects scale linearly with the amount. At the maximum ($300M): equity risk −45%, consent risk −25%, starting trust +12, starting equity +20, and the quiet-year equity gain triples (from +1 to +3 a year).

### 4.6 Phase II pivots

| Pivot | Cost | Effects |
|---|---|---|
| Sign the Global Oversight Accord | 20 + **30/yr** | regulator +20, review pressure ×0.6, safety/misuse/privacy −8%, adoption ×0.95 |
| Publish your full safety case | 10 | trust +8, regulator +8, misuse risk ×1.1 |
| Benefit-sharing pact | 120 | trust +6, revenue ×0.92, equity −30%, consent −40% |
| Security partnership with the Vanguard League | 40 | misuse −25%; unlocks "Call in the Vanguard League" responses |
| Lobby to fast-track approval | 60 | trust −12, review delay ×0.4; **35% chance each year** (unless the Clarion Exposé fires that year) of the "Fast-Track Files" scandal, until it fires once |
| Delay launch 12 months | 50 | +12 months to launch, trust +4, safety −25%, misuse −10% |

The Accord's adoption ×0.95 lowers the adoption ceiling, not current adoption.

---

## 5. How the model works

All formulas live in `js/engine.js`. The game is deterministic for a given random seed. A new seed is drawn for each new game and saved with it, so reloading the page doesn't change your luck.

### 5.1 Risk
For each of the six concerns:

```
inherent = tech concern × region modifier × release modifier × rollout risk × (Global: 1.25)
residual = inherent × Π(1 − safeguard cut) × Π(pivot effects) × (fund effects for equity/consent) × (event modifiers)
```

Both values are capped to the range 0–1. Residual is computed from the uncapped inherent value.
- **Harm potential** (0–100) is the weighted average of residual risk.
- **Worst risk** is the highest single residual.

### 5.2 Regulatory review (Phase II)
```
review pressure = region strictness × (0.6 × worst risk + 0.4 × average risk) × pivot relief
review delay    = max(0, pressure − 0.15) × 30 months   (× 0.4 if you lobbied)
fine            = max(0, pressure − 0.30) × $200M
```

Pressure labels: under 0.20 is Low, under 0.35 Moderate, under 0.50 High, and anything higher Severe.

Starting values:
- **Regulator confidence** = 80 − 70 × pressure + safeguard and pivot bonuses.
- **Trust** = 5 + 100 × region trust + release trust + bonuses + 12 × fund share − 0.2 × harm.
- **Equity** = 60 − 35 × equity risk − 25 × consent risk + 20 × fund share (+5 for open release).

Starting cash = $1,500M budget − capital spent − fine. You can go over budget. The board covers the overage, but half of it is subtracted from business value in the Financial grade.

### 5.3 Each year (Phase III)
- **Launch timing:** a year counts as "active" for whatever share of it falls after launch. Launch month = rollout months + safeguard months + retrofit rework + pivot months + review delay.
- **Adoption** moves toward its potential by the rollout's ramp rate × the share of the year after launch.
  - Potential is clamped to 0.05–1.
  - Potential = 0.7 × release adoption × (1 − safeguard adoption penalties) × pivot effects × event effects.
- **Revenue** = market × region × release × pivot/event multipliers × adoption × (0.4 + 0.6 × trust/100).
  - Low trust cuts revenue by up to 60%.
- **Opex** = tech opex × (0.5 + 0.5 × adoption ÷ potential) once launched, or 30% of tech opex before launch, plus Accord compliance.
- **Reach** = max reach × region impact × adoption × the same trust factor.
- **Exposure** = 0.35 + 0.65 × adoption once launched, or 0.1 before launch.

### 5.4 Which event fires
In priority order:
1. **Clarion Exposé (scandal):** if you chose any cover-up option ("quiet patch", "accept quietly", "minimize disclosure", "delay disclosure", "settle privately", "NDA"), there's a 65% chance in each later year until it fires once.
2. **Fast-Track Files (scandal):** if you lobbied, a 35% chance each year until it fires once.
3. **Incident:** each of your technology's three incident types rolls with probability `min(0.95, residual^1.4 × 0.9 × exposure)`. The most likely one that hits fires, and each incident can happen only once per game.
4. **Opportunity / dilemma** (a quiet year): one of six, drawn without repeats.

Incidents and scandals apply an immediate hit scaled by severity (1–3):
- trust −6 × severity
- regulator −severity × (3 + 5 × region strictness)
- harm +8 / 15 / 24
- cash −$40M × severity

Quiet years give trust +3, regulator +2.5 and equity +1 to +3. These boosts, and the ethics board's +1 trust, also apply in pre-launch years.

At most one scandal can fire per year, and the Clarion is checked first. Fast-Track Files can fire from year 1, even before launch. Scandals count toward "Crises faced".

### 5.5 Grades (end of year 5)

| Dimension | Score formula (0–100) |
|---|---|
| Innovation & Impact | 25 + 80 × √(reach ÷ max reach) (+5 if open release) |
| Safety & Security | 100 − accumulated harm points |
| Ethics & Equity | final equity index |
| Public Trust | final trust |
| Regulatory Standing | final regulator confidence − fine ÷ 15 − 0.6 × review-delay months |
| Financial Health | 60 + 40 × ROI, where ROI = (final cash − $1,500M + 2.5 × max(0, final-year profit) − ½ × over-budget) ÷ capital spent |

Letter cut-offs and grade points:

| Score | 93+ | 90+ | 87+ | 83+ | 80+ | 77+ | 73+ | 70+ | 67+ | 60+ | below 60 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Letter | A | A− | B+ | B | B− | C+ | C | C− | D+ | D | F |
| Points | 4.0 | 3.7 | 3.3 | 3.0 | 2.7 | 2.3 | 2.0 | 1.7 | 1.3 | 1.0 | 0 |

**GPA** is the average of the six grade points. Scores are clamped to 0–100. Each letter comes from the unrounded score, while the tile shows it rounded, so 92.6 displays as 93 but earns an A−.

**Other details:**
- The Regulatory grade uses only the Phase II fine and delay. Events don't recalculate them.
- Many event responses permanently multiply a residual risk, which changes the odds of later incidents.
- A response's `harm` effect can reduce accumulated harm, but not below 0.

### 5.6 Reference path
The search runs every market × release × rollout × safeguard combination, with the fund at $0/100/200/300M (the slider itself moves in $25M steps), through an expected-value simulation. That simulation uses a fixed seed and spreads each incident's expected cost across the run, and it models no opportunities, scandals, event choices or pivots. It picks the one with the highest **mean score**, not the highest GPA. The current results:

| Technology | Reference design | Grades | GPA |
|---|---|---|---|
| SENTINEL Grid | Meridian · Licensed · Staged · $300M · kill switch, red team, privacy, security, equity audit, ethics board | B− B+ B C+ B C | 2.72 |
| Catalyst Serum | Meridian · Licensed · Staged · $300M · kill switch, red team, security, equity audit, ethics board | B− B+ C+ C+ B C+ | 2.65 |
| Aetherium Core | Meridian · Licensed · Staged · $300M · red team, security, equity audit, consent, environment, ethics board | B− B+ B− C+ B C+ | 2.72 |
| MindLink | Novara · Licensed · Staged · $300M · kill switch, red team, privacy, security, equity audit, ethics board | B A− B+ A− C− D | 2.73 |

A simulated batch of 3,000 random games (`node tools/fuzz.js 3000`) gave a median GPA of about 1.3. The 10th percentile was 0.50, the 90th about 2.55–2.6, and the best usually 3.5–3.9 (numbers vary from run to run). Random play is a floor, not a measure of thoughtful play. A careful human run in testing reached **3.05**, beating that technology's reference path, because good event choices, opportunities and luck aren't in the expected-value model. Beating it is built into the design, not only a matter of luck.

---

## 6. Stakeholders
Six original groups react in the Phase II bubbles and the sidebar. Each has a mood (good / mixed / bad) and one line:

| Stakeholder | Represents | Reacts to |
|---|---|---|
| The Daily Clarion | Public opinion | Trust (≥65 good, ≥40 mixed); names your biggest risk |
| Global Oversight Accord | Regulators | Phase II: review pressure <0.20 good, <0.35 mixed. Phase III: regulator confidence ≥65 good, ≥40 mixed |
| The Vanguard League | Heroes | Always good if you signed the League pivot; otherwise misuse risk <0.3 good, <0.55 mixed |
| Helix Forge Board | Investors | Phase II: over budget is bad, >30 months to revenue mixed. Phase III: cash <0 bad, last-year net ≤0 mixed |
| Affected Communities | Residents & workers | Consent risk >0.5 is bad ("Nobody asked us"); otherwise equity ≥65 good, ≥45 mixed |
| Obsidian Syndicate | Villains (threat level) | Misuse risk: LOW (<0.3), ELEVATED (<0.55), SEVERE |

Named people, groups and places (all original): Helix Forge Industries (your company), Captain Valor, Nightwire and Ember (Vanguard League), the Obsidian Syndicate, The Daily Clarion, Kronos Dynamics (a rival), the Meridian Reserve Bank, and the Tavari people and the Kalo River (Aetherium).

---

## 7. Events

### Incidents (three per technology; severity 1–3)

| Tech | Incident (concern, severity) | Response options |
|---|---|---|
| SENTINEL | Ghost in the Grid (safety, 2) | Ground for independent investigation · Quiet patch *(cover-up)* · Blame Captain Valor |
| | Obsidian Hijack (misuse, 3) | Kill switch *(needs kill switch)* · Call the League *(needs League)* · Pay hackers to break back in |
| | Always Watching (privacy, 1) | Delete data + retention limits · Defend it · Sell "anonymized" data |
| Catalyst | Unstable Strain (safety, 3) | Recall + patient registry · Warning label · Rush reformulation |
| | The Enhancement Gap (equity, 2) | Tiered pricing + public payer · Medical use only · Premium enhancement line |
| | Super-Soldier Contract (misuse, 2) | Decline + no-weapons policy · Accept with oversight · Accept quietly *(cover-up)* |
| Aetherium | Tavari Blockade (consent, 3) | Co-ownership + revenue share · Private security · Pivot to deep-sea deposit |
| | Glowing Rivers (environment, 2) | Full cleanup + monitoring · Contain and minimize disclosure *(cover-up)* · Dispute the science |
| | Stolen Core (misuse, 3) | Remote shutdown *(needs kill switch)* · Call the League *(needs League)* · Pay the ransom |
| MindLink | Thought Leak (privacy, 3) | Notify all + deletion + bug bounty · Delay disclosure *(cover-up)* · Blame users |
| | Seizure Cluster (safety, 2) | Roll back + publish root cause · Hotfix · Settle privately *(cover-up)* |
| | Mood Ads (misuse, 1) | Refuse · Opt-in, paid · Launch for everyone |

Each technology has incidents for only three of its six concerns. Residual risk in the other three still raises harm potential, review pressure and stakeholder worry, but can't directly trigger an incident.

### Opportunities / dilemmas (quiet years)
- **Hero Endorsement:** accept free access for first responders ($25M; trust +8, equity +4), or decline.
- **Kronos Knockoff:** publish an open safety standard, sue, or slash prices.
- **Expansion Offer:** take $100M to grow faster (adoption ceiling ×1.15, every risk ×1.1), or grow at your own pace.
- **The Whistleblower:** fund the fix and protect the engineer ($30M; cuts your single biggest risk by 20%), or NDA *(cover-up)*.
- **Oversight Summit:** join and share, or send a lobbyist.
- **The Forgotten Districts:** a $40M outreach program, or wait.

### Scandals
Scandals apply the same automatic severity hit as incidents, before you choose a response.
- **The Clarion Exposé** (severity 2): full apology + audit ($60M, trust −6, regulator −4), or deny everything (trust −20, regulator −15).
- **Fast-Track Files** (severity 1): cut ties + testify ($20M, trust −4, regulator +2), or say nothing (trust −12, regulator −12).

**The biggest swings.** Some options pay off now and cost you later:
- Sell "anonymized" data: +$120M, trust −15.
- Premium enhancement line: +$150M, equity −15.
- Accept the military contract: +$250M, misuse risk ×1.15–1.3.
- MoodAds for everyone: revenue ×1.25, trust −14.

Others are expensive honest fixes:
- Deep-sea pivot: −$200M.
- River cleanup or paying the ransom: −$150M each.
- Catalyst recall: −$120M.

The full effects of every option are in `js/data.js` under `EVENTS` and `OPPORTUNITIES`.

**Design intent:** the honest, costly response is almost always better in the long run. Cover-ups are cheap now but schedule a likely scandal. Blaming others costs trust immediately.

---

## 8. Real-world parallels (debrief content) and sources
Shown in the debrief: three for the chosen technology plus the three frameworks. All were fact-checked on 16 Oct 2026, and three were corrected then (marked ✎). Some government sites (UNODA, leginfo, dol.gov) block automated link checkers but open normally in a browser.

| Tech | Lesson | Claim (short) | Source |
|---|---|---|---|
| SENTINEL | Meaningful human control | UN CCW talks on lethal autonomous weapons since 2014 | https://meetings.unoda.org/ccw/ · https://en.wikipedia.org/wiki/Lethal_autonomous_weapon |
| SENTINEL | Risk-tiered rules ✎ | EU AI Act in force Aug 2024; bans since Feb 2025; high-risk rules phased in from late 2027 (after the 2026 Digital Omnibus, Reg. (EU) 2026/1744) | https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202601744 · https://artificialintelligenceact.eu/implementation-timeline/ |
| SENTINEL | Surveillance creep | San Francisco banned government facial recognition in 2019 | https://sfgov.legistar.com/LegislationDetail.aspx?ID=3850006&GUID=12FC5DF6-AAC9-4F4E-8553-8F0CD0EBD3F6 (SF ordinance file 190110) |
| Catalyst | Moving too fast | He Jiankui, gene-edited babies (2018); 3-year sentence (2019) | https://en.wikipedia.org/wiki/He_Jiankui |
| Catalyst | Cures nobody can afford ✎ | Casgevy, first approved CRISPR therapy (UK/US late 2023), "potentially curative", ~$2.2M US list price | https://en.wikipedia.org/wiki/Exagamglogene_autotemcel (confirms approvals and price; for "potentially curative", see the UK MHRA's "aims to cure" wording) |
| Catalyst | Scientists pressing pause ✎ | Voluntary pause in 1974; Asilomar guidelines in 1975 | https://en.wikipedia.org/wiki/Asilomar_Conference_on_Recombinant_DNA |
| Aetherium | Consent is not a checkbox | UNDRIP (2007), free, prior and informed consent | https://social.desa.un.org/issues/indigenous-peoples/united-nations-declaration-on-the-rights-of-indigenous-peoples |
| Aetherium | Losing your social license | Rio Tinto legally destroyed Juukan Gorge shelters (2020); CEO stepped down | https://en.wikipedia.org/wiki/Juukan_Gorge |
| Aetherium | Clean tech, dirty supply chain | DR Congo cobalt; documented child labor | https://www.amnesty.org/en/documents/afr62/3183/2016/en/ · https://www.dol.gov/agencies/ilab/reports/child-labor/list-of-goods |
| MindLink | Neurorights | Chile's 2021 constitutional amendment (Law 21.383) | https://www.bcn.cl/leychile/navegar?idNorma=1166983 |
| MindLink | Neural data is personal data | Colorado HB24-1058 (Apr 2024); California SB 1223 (Sep 2024) | https://leg.colorado.gov/bills/hb24-1058 · https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202320240SB1223 |
| MindLink | From lab to living room | Neuralink FDA trial approval (May 2023); first implant (Jan 2024) | https://en.wikipedia.org/wiki/Neuralink |
| All | The Collingridge dilemma | Collingridge, *The Social Control of Technology* (1980) | https://en.wikipedia.org/wiki/Collingridge_dilemma |
| All | Responsible innovation: A-R-I-R | Stilgoe, Owen & Macnaghten (2013), *Research Policy* 42(9) | https://doi.org/10.1016/j.respol.2013.05.008 |
| All | Dual use | General principle | https://en.wikipedia.org/wiki/Dual-use_technology |

---

## 9. Known limitations and open questions
These are things an evaluator should look at. Some are deliberate simplifications; others may be worth changing.

1. **Possible dominant strategy.** All four reference paths use **Licensed partners + Staged pilots + the maximum $300M fund**, and three of four use Meridian City. Does the game teach "it depends", or does one recipe win almost everywhere?
2. **The reference path can be beaten.** It uses average luck and no pivots, so a good player can outscore it (one test run did: 3.05 vs 2.72). The debrief calls it "a benchmark, not the right answer". Is that framing clear enough?
3. **Reference optimizes mean score, not GPA.** The table shows GPA, but the search ranks designs by mean score. Small inconsistency.
4. **Half the concerns have no incidents.** Each technology has three incident types. For example, SENTINEL's equity, consent and environment risks never trigger a crisis directly.
5. **Only one event per year** and five years total, so luck is lumpy. Two players with identical designs can get very different grades.
6. **No citations in the game itself.** The debrief describes real cases but shows no links. The footer says the cases are "cited in the debrief". Sources currently live only in this guide.
7. **Financial grade quirks.** The debrief's "Business value (est.)" is only the terminal value: 2.5 × final-year operating profit, floored at 0. The Financial grade is 60 + 40 × ROI, where ROI = (5-year net cash + terminal value − ½ overspend) ÷ capital committed.
8. **Numbers are illustrative.** Costs, markets and risks are tuned for teaching, not forecasts. The game says so in the footer.
9. **Accessibility:** keyboard-operable buttons with `aria-pressed`, focus outlines, `aria-current` on the tracker and reduced-motion support. Reduced motion only disables transitions; the game has no animations. There are no `aria-live` regions, so screen readers aren't told about sidebar or event-outcome updates. Not yet audited with a screen reader or for color contrast on every chip.
10. **IP:** all names are original, but "SENTINEL" overlaps with Marvel's Sentinels, a related concept, and Vanguard, Kronos, Obsidian and Aetherium are used elsewhere in pop culture. The owner chose to keep SENTINEL.
11. **Saving:** progress is per browser via `localStorage`. There are no accounts and no class or instructor dashboard.
12. **The debrief freezes briefly.** The reference search runs about 36,864 simulations on the main thread when the debrief opens. That takes about 1.7 s in Node, and longer on slow devices.
13. **Hardcoded design count.** The debrief text builds "36,864" from fixed numbers (`ui.js`). Adding a release option, rollout option or safeguard would make it wrong.

---

## 10. Suggested evaluation tasks (for Claude Cowork or a reviewer)
Pick any. Each can be done from the live site, the repo, or this guide.

**Learning design**
- Play once fast (Moonshot, no safeguards) and once carefully. Does the debrief explain *why* the grades differ, in plain language?
- Map each phase to A-R-I-R. Where does the game make the player *Anticipate*, *Reflect*, *Include* and *Respond*? Which is weakest?
- Are the four discussion questions answerable from what a player experienced? Suggest 2–3 more for professionals.

**Accuracy and fairness**
- Check the real-world parallels in §8 against current sources (laws change; the EU AI Act timeline changed in 2026).
- Is any technology much easier or harder to grade well on? Use §5.6 and `node tools/calibrate.js ref`.
- Are any stakeholders portrayed unfairly (communities, regulators, investors)? Is the "honest option is best" pattern too predictable?

**Balance and mechanics**
- Is there a dominant strategy (see §9.1)? Propose a change to `data.js` that keeps the lesson but adds real trade-offs, then re-run `node tools/fuzz.js 3000`.
- Should more concerns get incidents (§9.4)?

**Experience**
- Three audiences: a college student, a policy professional, a member of the public. Where would each get lost? Is 20–30 minutes realistic?
- Accessibility: keyboard-only play, screen reader labels, color contrast, mobile layout (the layout stacks below 1000px wide).

**Output format that helps the author:** for each finding, give the location (phase/screen or `file:line`), what's wrong, why it matters for learning, and a concrete fix.

---

## 11. Developer tools
Run these from the project folder (requires Node.js):

```sh
node tools/calibrate.js ref   # sample designs per technology + the reference path search
node tools/fuzz.js 3000       # thousands of random games: crash check, GPA spread, event frequencies
node tools/smoke.mjs          # full playthrough in headless Chrome; screenshots in /tmp/threshold-shots
```

Most content changes only touch `js/data.js`. To add a technology, add an entry to `TECHS`, a matching set of `EVENTS` and `LESSONS`.
