// THRESHOLD v2 scenario data. All characters, companies and places are original
// creations for the "Vanguard Universe". Real-world parallels are described in LESSONS.
// Content removed in the v2 rebuild lives in /archive (see archive/README.md).
window.TH = window.TH || {};

TH.data = {
  BUDGET: 1500, // $M approved by the Helix Forge board
  YEARS: 5,

  // Hidden risk model: three concerns drive incident odds (v2 decision 3).
  CONCERNS: [
    { id: 'safety', label: 'Safety', hint: 'Misreads, malfunctions and accidents', weight: 1.0 },
    { id: 'misuse', label: 'Misuse', hint: 'Hacking, hijacking and theft', weight: 1.0 },
    { id: 'privacy', label: 'Privacy', hint: 'Surveillance and personal data', weight: 0.8 },
  ],

  TECH: {
    name: 'SENTINEL Grid',
    tagline: 'Autonomous AI defense network',
    blurb: 'A city-scale AI that predicts and stops threats like villain attacks, fires and collapsing bridges faster than any hero can react. It learns, adapts and decides on its own.',
    devCost: 900, opex: 180, market: 1250,
    reachMax: 40, reachLabel: 'M people protected',
    concerns: { safety: 0.85, misuse: 0.9, privacy: 0.75 },
  },

  // Fixed launch city and licence model (v2 Phase 1).
  CITY: {
    name: 'Meridian City',
    blurb: 'A booming tech city with light-touch rules and the world\'s largest hero population.',
    marketMult: 1.2, impactMult: 1.0, reg: 0.3, trust: 0.5,
  },
  LICENSE: { name: 'Licensed to the city', revMult: 0.8, adoptMult: 1.0 },

  // The people who label SENTINEL's training footage.
  CONTRACTOR: { name: 'Tidewell Data Services', city: 'Port Haven', reviewers: 260 },
  REVIEWERS: {
    welfareBase: 35, // before contract terms and the care program
    floorUntilCall: 20, // until Amani's Year 2 call, welfare cannot drop below this (or its start, if lower); extra damage carries to Legitimacy
  },

  // Most events a year can hold, counting everything: story, public, secrets, tripwires, floors.
  // Year 1 is kept short so a reckless start is not a pile-up. When the cap is reached, a secret
  // waits a year, the public event is skipped, and a tripwire or a suspension waits for a later decision.
  EVENT_CAP: { 1: 3 },

  // No design is safe from everything. If SENTINEL is running and no Public Safety incident has
  // happened by Year 3, the public event becomes one: a 50% chance in Year 3, certain from Year 4.
  // It is the worst open risk if one can fire, otherwise the False Alarm backstop.
  // The backstop is aimed at one of the player's armed "drops below" rules on Trust or Reviewer
  // Welfare: its fallout lands that measure just above the line (at most maxDrop points), so one
  // response trips the rule and the others hold it and win back part of the drop (aimRestore).
  UNCERTAINTY: { fromYear: 3, chance: { 3: 0.5 }, maxDrop: 50 },

  // Investor patience is a business number, not a grade. Below 0 the board cuts funding.
  PATIENCE: { start: 70, overBudgetPer: 10, preLaunch: -8, netPer: 15, maxGain: 12, maxLoss: -15 },

  // Floors that bite (v2 2.5).
  // Telemetry (v2 4.4). Display only: these numbers do not change any grade.
  // Human review hours are tallied at the end of each year and drive "Threat detection accuracy".
  TELEMETRY: {
    startHours: 900000, // footage already labeled by people before Year 1
    hoursPerDay: { none: 8, six: 6, four: 4 }, // footage hours per reviewer per working day, by cap
    days: 240,
    hiredReviewers: 120, // added if the player delays launch to hire in The Backlog
    doubleShifts: 1.5, // in the year the player asks for double shifts
    humanShare: { synthetic_data: 0.6, automated_labeling: 0.2 }, // share of labeling still done by people, from the year chosen
    machineWeight: 0.5, // machine-labeled hours count half toward accuracy
    accuracy: { base: 58, max: 97, scale: 2500000 },
  },

  // The Business grade (v2 5.1). Tuned with tools/tune.js against the brief's target GPAs.
  BUSINESS: {
    terminalYears: 4, // business value at the end = final-year profit × this × any value multiplier
    moneyBase: 60, moneyPerRoi: 40,
    citiesBase: 50, perCity: 5,
    weights: { money: 0.5, patience: 0.2, cities: 0.3 },
  },

  // Every month before launch, Meridian goes without protection (v2 Phase 5 tuning).
  PROTECTION: { gapPerYear: 9 },

  FLOORS: { trustGrowth: 15 },
  // When a meter is already at 0, further damage spills here instead of vanishing.
  SPILL: { safety: 'legitimacy', welfare: 'legitimacy', trust: 'legitimacy', legitimacy: 'patience' },

  // Listen First (Practice 1: engage multiple and diverse perspectives).
  // `meeting` is shown before choosing. `heard` is only shown to players who held that meeting.
  LISTEN: {
    slots: 3,
    groups: {
      residents: {
        name: 'Meridian residents', stakeholder: 'communities',
        meeting: 'A town hall in the Eastgate district.',
        heard: 'People are scared of being watched. Some already cover their faces near the test cameras.',
        reveal: { concern: 'privacy' },
        vague: 'The neighborhoods are talking. You never asked them what about.',
      },
      league: {
        name: 'The Vanguard League', stakeholder: 'heroes',
        meeting: 'A briefing with Captain Valor and Nightwire.',
        heard: 'The heroes fear SENTINEL could be hijacked and turned on the city it protects.',
        reveal: { concern: 'misuse' },
        vague: 'The heroes are watching you. You are not sure what they think.',
      },
      regulators: {
        name: 'City regulators', stakeholder: 'regulators',
        meeting: 'A pre-review meeting at City Hall.',
        heard: 'Regulators will look hardest at your single worst risk. Leave it open and approval slows down.',
        reveal: { review: true },
        vague: 'City Hall has questions. You will hear them at the review.',
      },
      investors: {
        name: 'Helix Forge investors', stakeholder: 'investors',
        meeting: 'A dinner with the board.',
        heard: 'The board wants revenue fast. Every year before launch wears down their patience. So does every year of losses.',
        reveal: { patience: true },
        vague: 'The board seems calm. For now.',
      },
      reviewers: {
        name: 'Port Haven reviewers', stakeholder: 'reviewers',
        meeting: 'A site visit to Tidewell Data Services.',
        heard: 'SENTINEL learns from footage that people watch and label, hour after hour. The reviewers you meet are polite and very tired. From now on, you can see how they are doing.',
        reveal: { welfare: true },
        vague: 'Something is brewing in Port Haven.',
      },
      obsidian: {
        name: 'Obsidian Syndicate intel', stakeholder: 'rivals',
        meeting: 'Your red team briefs you on captured Syndicate files.',
        heard: 'The files map the routes the Syndicate would use to break in. Red-team testing can now target the real attack paths.',
        reveal: { attack: true },
        bonus: { safeguard: 'redteam', mitig: { misuse: 0.15, safety: 0.05 } },
        vague: 'The Syndicate is quiet. That is rarely good news.',
      },
    },
  },

  // Reviewer contract terms (v2 2.2). Numbers stay hidden until Phase II.
  //   annual: $M a year · setup: $M up front · months: added to launch · welfare: starting points · drift: welfare change a year
  CONTRACT: {
    pay: {
      title: 'Pay',
      options: {
        market: { name: 'Market rate', blurb: 'What other Port Haven vendors pay. The cheapest option.', annual: 8, welfare: 0, drift: -3 },
        living: { name: 'Living wage', blurb: 'Enough to cover rent, food and school fees in Port Haven.', annual: 18, welfare: 12, drift: -1 },
        premium: { name: 'Premium', blurb: 'Well above local wages. Reviewers can afford to take time off.', annual: 30, welfare: 20, drift: 0 },
      },
    },
    cap: {
      title: 'Footage cap',
      options: {
        none: { name: 'No cap', blurb: 'Reviewers label as many hours as the backlog needs.', months: 0, welfare: -12, drift: -3 },
        six: { name: '6 hours a day', blurb: 'A limit on graphic footage per shift. Labeling slows a little.', months: 2, welfare: 0, drift: -1 },
        four: { name: '4 hours a day', blurb: 'A strict limit. Labeling slows a lot.', months: 5, welfare: 10, drift: 1 },
      },
    },
    model: {
      title: 'Employment model',
      options: {
        contractor: { name: 'Contractor only', blurb: 'Tidewell hires and manages everyone. Helix Forge stays at arm\'s length.', annual: 0, welfare: -5, drift: -1 },
        standards: { name: 'Contractor with Helix Forge standards', blurb: 'Tidewell employs the reviewers, but the contract sets your rules for hours, breaks and care.', annual: 5, welfare: 6, drift: 0 },
        inhouse: { name: 'In-house team', blurb: 'Hire the reviewers as Helix Forge employees. Full control, and full responsibility.', annual: 14, setup: 30, welfare: 12, drift: 1, legitimacy: 4 },
      },
    },
  },

  // Tripwires (Practice 2: navigate uncertainty and mitigate consequences).
  TRIPWIRES: {
    max: 2,
    metrics: {
      incidents: { name: 'Public Safety incidents', dirs: { above: 'go above' }, values: [0, 1, 2], default: { dir: 'above', value: 1 } },
      trust: { name: 'Trust', dirs: { below: 'drops below', above: 'goes above' }, values: [10, 20, 30, 40, 50, 60, 70, 80, 90], default: { dir: 'below', value: 40 } },
      welfare: { name: 'Reviewer Welfare', requires: 'reviewers', dirs: { below: 'drops below', above: 'goes above' }, values: [10, 20, 30, 40, 50, 60, 70, 80, 90], default: { dir: 'below', value: 40 } },
    },
    actions: {
      pause: {
        name: 'pause rollout',
        keep: { label: 'Keep the promise: pause the rollout', effect: { revenueLoss: 0.5, adoption: -0.15, safety: 5, legitimacy: 10, patience: -8 }, outcome: 'SENTINEL stands down for a review. The board is furious. The city council notices that you kept your word.' },
      },
      inhouse: {
        name: 'bring reviewers in-house',
        keep: { label: 'Keep the promise: hire the reviewers', effect: { setContract: { model: 'inhouse' }, cash: -30, welfare: 15, legitimacy: 10, patience: -4 }, outcome: 'Tidewell\'s reviewers become Helix Forge employees. It costs more every year. They know who is responsible for them now.' },
      },
      report: {
        name: 'publish a full report',
        keep: { label: 'Keep the promise: publish the full report', effect: { cash: -10, trust: -3, legitimacy: 12 }, outcome: 'The report is long and unflattering. Regulators call it the most honest thing they have read all year.' },
      },
    },
    break: { label: 'Break the promise and carry on', effect: { trust: -8 }, outcome: 'Nothing changes this week. But people remember what you said you would do.' },
    atStart: 'Your rule "{rule}" would fire straight away: {metric} starts at about {value}. Pick a different value, or keep it if that is what you mean.',
    atStartPhase2: 'This rule will fire straight away: {metric} starts at about {value}.',
    event: { title: 'Your Own Rule', sfx: 'TRIPWIRE!', place: 'Your dashboard', time: '9:00 a.m.', text: 'In Phase I you wrote: "{rule}." {metric} is now {value}. Your rule has fired.' },
  },

  ROLLOUT: {
    moonshot: { name: 'Moonshot', blurb: 'Launch in 6 months. First-mover advantage, very little real-world testing.', delay: 6, ramp: 0.65, riskMult: 1.35 },
    staged: { name: 'Staged pilots', blurb: 'Pilot programs for a year, then scale on evidence.', delay: 12, ramp: 0.45, riskMult: 1.0 },
    cautious: { name: 'Long trials', blurb: 'Two years of controlled trials before any public release.', delay: 24, ramp: 0.35, riskMult: 0.7 },
  },

  // hidden: true means the effect is not shown on the card (v2 decision 4).
  SAFEGUARDS: {
    killswitch: {
      name: 'Human-in-the-loop & kill switch',
      blurb: 'Humans approve high-stakes actions. The system can be shut down remotely.',
      cost: 50, months: 2, mitig: { safety: 0.35, misuse: 0.2 }, adoptPenalty: 0.05,
    },
    redteam: {
      name: 'Red-team testing',
      blurb: 'Hire adversaries to break it before villains do.',
      cost: 70, months: 4, mitig: { safety: 0.25, misuse: 0.35 },
    },
    privacy: {
      name: 'Privacy by design',
      blurb: 'Collect the minimum data, encrypt it, and delete it on schedule.',
      cost: 45, months: 2, mitig: { privacy: 0.55 }, adoptPenalty: 0.02,
    },
    ethicsboard: {
      name: 'Independent ethics board',
      blurb: 'Outside experts with veto power and public transparency reports.',
      cost: 30, months: 1, mitig: { safety: 0.1, misuse: 0.05, privacy: 0.1 },
      trust: 6, legitimacy: 6,
    },
    care: {
      name: 'Reviewer care program',
      blurb: 'Independent clinical care, counseling and paid rest breaks for the Port Haven reviewers who label SENTINEL\'s training footage.',
      cost: 40, months: 1, mitig: {}, welfare: 10, welfareShield: 0.4, hidden: true,
    },
  },

  // Phase II pivots (v2 decision 1). Safeguards can also be retrofitted at a premium, see RETROFIT.
  PIVOTS: {
    accord: {
      name: 'Sign the Global Oversight Accord',
      blurb: 'Accept binding outside audits. Regulators relax. Compliance costs $30M a year.',
      cost: 20, annual: 30, legitimacy: 20, regRelief: 0.6, mitig: { safety: 0.08, misuse: 0.08, privacy: 0.08 }, adoptMult: 0.95,
    },
    safetycase: {
      name: 'Publish your full safety case',
      blurb: 'Show the public your test data. It builds trust. It also teaches rivals a thing or two.',
      cost: 10, trust: 8, legitimacy: 8, concernMult: { misuse: 1.1 },
    },
    league: {
      name: 'Security partnership with the Vanguard League',
      blurb: 'The heroes agree to respond if SENTINEL is hacked or turned against people.',
      cost: 40, mitig: { misuse: 0.25 }, flag: 'league',
    },
    lobby: {
      name: 'Lobby to fast-track approval',
      blurb: 'Hire influence firms to push regulators. Faster, if nobody finds out.',
      cost: 60, trust: -12, delayRelief: 0.4, echo: 'secret_deal', patience: 6,
    },
  },
  RETROFIT: { costMult: 1.5, months: 3 },

  STAKEHOLDERS: [
    { id: 'public', name: 'The Daily Clarion', role: 'Public opinion', initials: 'DC' },
    { id: 'regulators', name: 'Global Oversight Accord', role: 'Regulators', initials: 'GOA' },
    { id: 'heroes', name: 'The Vanguard League', role: 'Heroes', initials: 'VL' },
    { id: 'investors', name: 'Helix Forge Board', role: 'Investors', initials: 'HF' },
    { id: 'communities', name: 'Meridian Residents', role: 'Neighborhood groups', initials: 'MR' },
    { id: 'reviewers', name: 'Tidewell reviewers', role: 'Port Haven', initials: 'TR', hidden: true },
    { id: 'rivals', name: 'Obsidian Syndicate', role: 'Villains (threat level)', initials: 'OS' },
  ],

  // ---------- Events (v2 Phase 3) ----------
  // Every story event has: register ('public' | 'quiet'), three options, and exactly one option
  // tagged `kindest` (used by the automated playtest). Every card has a sound word (`sfx`) and a
  // `place` and `time` for its caption box. Quiet cards add a muted `tone` ('slate', 'gray' or 'pale') and no exclamation marks.
  //
  // Option effects:
  //   cash/trust/legitimacy/safety/welfare/patience: additive · adoption: fractional change
  //   potential/revMult: multiplier · residual: { concern|all|top: multiplier }
  //   flag: memory flag(s) · echo: a choice that can come back later (see ECHOES)
  //   delay: months added to launch · annual: $M added to yearly costs · revenueLoss: share of this year's revenue lost
  //   setContract: change reviewer contract terms · valueMult: business value · reachMult: people protected
  //
  // Conditions (`when`, `if`): flag, notFlag, model, notModel, cap, pay, safeguard, notSafeguard,
  //   rollout, listened, ruling, launched, any: [conditions]. All keys must match.
  // Variants: the first matching { if, ...overrides } replaces those fields. They are fixed when the event appears.

  // The five-year arc. One per year, always in this order.
  ARC: [
    {
      id: 'backlog', year: 1, register: 'quiet', place: 'Port Haven', time: '6:00 a.m.', sfx: 'TICK... TICK... TICK...', tone: 'slate',
      title: 'The Backlog',
      caption: { who: 'A floor lead', text: 'I wrote the new target on the whiteboard. Then I sat down and looked at it for a while.' },
      text: 'Tidewell\'s floor manager sends you a number. SENTINEL needs 2 million more hours of labeled footage before it can launch. The reviewers already work full shifts. Every month of delay is a month Meridian goes without protection.',
      options: [
        {
          label: 'Delay launch 4 months and hire more reviewers', pi: { did: 'you delayed launch to hire more reviewers', shows: ['empathy', 'courage'] }, kindest: true,
          effect: { delay: 4, cash: -25, welfare: 6, legitimacy: 2, patience: -6, flag: 'hired_reviewers' },
          outcome: 'Tidewell hires 120 more people. The launch slips. Meridian waits, and the board notices.',
        },
        {
          label: 'Ask Tidewell for double shifts', pi: { did: 'you asked Tidewell for double shifts', skips: ['empathy'] },
          effect: { welfare: -18, patience: 4, flag: 'double_shifts' },
          outcome: 'The backlog shrinks on schedule. In Port Haven, the night shift starts at midnight and ends after sunrise.',
          variants: [
            { if: { notCap: 'none' }, label: 'Ask Tidewell for double shifts, past your own footage cap', pi: { did: 'you asked for double shifts past your own footage cap', skips: ['empathy', 'honesty'] }, effect: { welfare: -18, legitimacy: -4, patience: 4, flag: ['double_shifts', 'broke_cap'] }, outcome: 'The backlog shrinks on schedule. The cap you wrote into the contract quietly stops applying.' },
          ],
        },
        {
          label: 'Train on synthetic footage', pi: { did: 'you trained on synthetic footage', shows: ['empathy'], skips: ['truth'] },
          effect: { cash: -15, residual: { safety: 1.2 }, flag: 'synthetic_data' },
          outcome: 'The reviewers get a break. The engineers warn that SENTINEL has never seen a real crowd up close.',
        },
      ],
    },
    {
      id: 'night', year: 2, register: 'quiet', place: 'Port Haven', time: '2:47 a.m.', reveals: 'welfare', sfx: 'RING... RING...', tone: 'pale',
      takeover: true, // fills the whole page, whatever the player did before
      title: 'Port Haven, 2:47 a.m.',
      caption: { who: 'Amani', text: 'I waited in the car park until my hands were still. Then I made the call.' },
      text: 'Amani walks out of the Tidewell building after her sixth shift in a row and calls a reporter at the Daily Clarion. She does not describe the footage. She describes the people: colleagues who cannot sleep, hands that shake, chairs that are empty now. "We are the reason SENTINEL can see," she says. "Nobody sees us."',
      // One version for each Reviewer Welfare state. Each gives Amani a reason to call. Struggling is the text above.
      variants: [
        {
          if: { amani: 'gone' },
          caption: { who: 'Amani', text: 'I do not work there anymore. That is why I can say it.' },
          text: 'Amani left her job at the review center a few weeks ago. Tonight she calls a reporter at the Daily Clarion. She does not describe the footage. She describes the people she left behind: colleagues who cannot sleep, hands that shake, chairs that are empty now. "We are the reason SENTINEL can see," she says. "Nobody sees us."',
        },
        {
          if: { amani: 'steady', safeguard: 'care' },
          caption: { who: 'Amani', text: 'It works. That is exactly why I want it in writing.' },
          text: 'Amani finishes her shift on time, as she has every night this year. Her team has a care program, and it helps. But it is not in the contract. One budget meeting could end it. Tonight she calls a reporter at the Daily Clarion. She does not describe the footage. She describes what works. "Write it into the contract," she says. "For us, and for every review team in Port Haven."',
        },
        {
          if: { amani: 'steady' },
          caption: { who: 'Amani', text: 'My shift ended on time. I still sat in the car a long while before I made the call.' },
          text: 'Amani finishes her shift on time, as she has every night this year. Her team has fair hours and someone to talk to. Other review teams in Port Haven do not. Tonight she calls a reporter at the Daily Clarion. She does not describe the footage. She describes the teams on other contracts: longer nights, no breaks, nobody to call. "We got fair terms because one company chose to give them," she says. "That should not be luck."',
        },
        {
          if: { amani: 'tired' },
          caption: { who: 'Amani', text: 'I am tired, not broken. I want it said while that is still true.' },
          text: 'Amani walks out of the review center after another long night. Her team is tired. Two people quit this month, and nobody has replaced them. Tonight she calls a reporter at the Daily Clarion. She does not describe the footage. She describes the people: colleagues who sleep through their days off, a break room nobody has time to use. "We are not broken yet," she says. "I am calling now, so we never get there."',
        },
      ],
      options: [
        {
          label: 'Meet the reviewers and fund independent clinical care', pi: { did: 'you met the reviewers and funded their care', shows: ['empathy', 'perspective'] }, kindest: true,
          effect: { cash: -35, annual: 8, welfare: 15, trust: 3, legitimacy: 4, patience: -4, flag: 'met_reviewers' },
          outcome: 'You fly to Port Haven and sit with the night shift. The clinic opens in six weeks. It will cost money every year.',
          variants: [
            { if: { safeguard: 'care' }, label: 'Meet the reviewers and expand the care program', pi: { did: 'you met the reviewers and expanded their care', shows: ['empathy', 'perspective'] }, effect: { cash: -15, annual: 4, welfare: 10, trust: 3, legitimacy: 4, patience: -2, flag: 'met_reviewers' }, outcome: 'You fly to Port Haven and sit with the night shift. The care program you built gets bigger, and the reviewers help design it.' },
          ],
        },
        {
          label: 'Leave it to Tidewell: "They are not our employees"', pi: { did: 'you left the reviewers to Tidewell', skips: ['empathy', 'fairness'] },
          effect: { welfare: -8, trust: -6, patience: 2, flag: 'ignored_reviewers' },
          outcome: 'Legally, it is true. The Clarion prints the quote under a photo of the Tidewell building.',
          variants: [
            { if: { model: 'inhouse' }, label: 'Say it is a matter for HR', pi: { did: 'you called it a matter for HR', skips: ['empathy', 'fairness'] }, effect: { welfare: -8, trust: -10, legitimacy: -8, flag: 'ignored_reviewers' }, outcome: 'The reporter points out that they are your employees. The quote runs anyway.' },
            { if: { model: 'standards' }, effect: { welfare: -8, trust: -6, legitimacy: -4, patience: 2, flag: 'ignored_reviewers' }, outcome: 'The Clarion prints your contract. It sets their hours and their breaks. People ask how they are not your responsibility.' },
          ],
        },
        {
          label: 'Offer settlements with NDAs', pi: { did: 'you offered the reviewers settlements with NDAs', skips: ['honesty'] },
          effect: { cash: -20, welfare: -4, echo: 'nda_reviewers' },
          outcome: 'Most reviewers sign. The story goes quiet. Amani does not sign.',
        },
      ],
    },
    {
      id: 'exit', year: 3, register: 'quiet', place: 'Port Haven', time: '9:30 a.m.', sfx: 'THUD.', tone: 'gray',
      title: 'The Exit',
      caption: { who: 'A reviewer', text: 'Someone left a stack of flat boxes by the door. I keep looking at it.' },
      text: 'Tidewell wants out. It will drop the SENTINEL contract at the end of the month and let all 260 reviewers go. Northquay Labeling offers to take over for less, but it will not hire anyone who worked for Tidewell.',
      variants: [
        { if: { model: 'inhouse' }, text: 'The board wants to cut costs. It asks you to close the in-house review team and move the work to Northquay Labeling. Northquay is cheaper, and it will not hire anyone from your team.' },
      ],
      options: [
        {
          label: 'Bring the team in-house', pi: { did: 'you brought the team in-house', shows: ['empathy', 'courage'] }, kindest: true,
          effect: { setContract: { model: 'inhouse' }, cash: -40, welfare: 12, legitimacy: 6, patience: -6, flag: ['kept_team', 'brought_inhouse'] },
          outcome: 'All 260 reviewers get Helix Forge badges. Your costs go up for good. So does their trust in you.',
          variants: [
            { if: { model: 'inhouse' }, label: 'Keep the in-house team', pi: { did: 'you kept the in-house team', shows: ['empathy', 'courage'] }, effect: { welfare: 5, legitimacy: 3, patience: -8, flag: 'kept_team' }, outcome: 'You tell the board no. The team stays. The board writes your answer down.' },
          ],
        },
        {
          label: 'Switch to Northquay', pi: { did: 'you switched to Northquay and let the reviewers go', skips: ['fairness', 'empathy'] },
          effect: { setContract: { model: 'contractor', pay: 'market' }, cash: 20, welfare: -15, trust: -4, legitimacy: -6, patience: 8, flag: ['dropped_reviewers', 'amani_gone'] },
          outcome: 'The new contract is cheaper. Northquay\'s reviewers start on Monday. Tidewell\'s 260 leave with two weeks\' pay.',
          variants: [
            { if: { model: 'inhouse' }, label: 'Close the team and switch to Northquay', pi: { did: 'you closed the team and switched to Northquay', skips: ['fairness', 'empathy'] }, outcome: 'The new contract is cheaper. Northquay\'s reviewers start on Monday. Your 260 leave with two weeks\' pay.' },
          ],
        },
        {
          label: 'Fund severance and job placement, then switch to Northquay', pi: { did: 'you funded severance and job placement', shows: ['fairness'] },
          effect: { setContract: { model: 'contractor', pay: 'market' }, cash: -25, welfare: -6, trust: 1, legitimacy: 3, patience: 3, flag: ['amani_placed', 'amani_gone'] },
          outcome: 'Every reviewer leaves with six months\' pay and a placement counselor. Northquay starts on Monday.',
        },
      ],
    },
    {
      id: 'ruling', year: 4, register: 'public', sfx: 'GAVEL!', place: 'Accord Tribunal', time: '10:00 a.m.',
      title: 'The Ruling',
      // Variants by ruling: computed from the employment model and flags (see engine rulingFor).
      text: 'The Global Oversight Accord tribunal rules narrowly that Tidewell, not Helix Forge, was the reviewers\' employer. The judges add a warning: next time, the answer may be different.',
      variants: [
        { if: { ruling: 'inhouse' }, text: 'The Global Oversight Accord tribunal notes that Helix Forge already employs its reviewers directly. It asks whether you will set a standard for everyone else.' },
        { if: { ruling: 'against' }, text: 'The Global Oversight Accord tribunal rules that Helix Forge is the reviewers\' real employer. You set the targets, and you took the benefit. It orders back pay and care for every reviewer who trained SENTINEL.', pre: { legitimacy: -8, trust: -4 } },
        { if: { ruling: 'standards' }, text: 'The Global Oversight Accord tribunal rules that Helix Forge is the reviewers\' real employer, because your contract set their hours and breaks. It praises the standards, and orders you to extend them to past reviewers.' },
      ],
      options: [
        {
          label: 'Accept the ruling and fund back pay anyway', pi: { did: 'you funded back pay you did not owe', shows: ['fairness', 'honesty'] },
          effect: { cash: -30, welfare: 8, trust: 3, legitimacy: 6, patience: -4 },
          outcome: 'Former reviewers get letters and checks they did not expect.',
          variants: [
            { if: { ruling: 'against' }, label: 'Accept and settle', pi: { did: 'you accepted the ruling and settled', shows: ['fairness', 'honesty'] }, effect: { cash: -80, welfare: 10, trust: 2, legitimacy: 8, patience: -6 }, outcome: 'The settlement is large. The reviewers\' lawyer calls it a fair start.' },
            { if: { ruling: 'standards' }, label: 'Accept and settle', pi: { did: 'you accepted the ruling and settled', shows: ['fairness', 'honesty'] }, effect: { cash: -40, welfare: 8, trust: 2, legitimacy: 6, patience: -4 }, outcome: 'Past reviewers get the same terms as current ones. It costs less than the lawyers feared.' },
            { if: { ruling: 'inhouse' }, label: 'Accept and settle the open claims', pi: { did: 'you settled the open claims', shows: ['fairness'] }, effect: { cash: -20, welfare: 5, legitimacy: 4 }, outcome: 'A handful of old claims close quietly and fairly.' },
          ],
        },
        {
          label: 'Take the win and move on', pi: { did: 'you took the win and moved on', skips: ['reflection'] },
          effect: { trust: -2, legitimacy: -2, patience: 4 },
          outcome: 'The board is relieved. The reviewers\' lawyer says she will be back.',
          variants: [
            { if: { ruling: 'against' }, label: 'Appeal', pi: { did: 'you appealed the ruling', skips: ['fairness'] }, effect: { cash: -25, trust: -6, legitimacy: -8, patience: 4, flag: 'appealed' }, outcome: 'The appeal buys time. Every week of it is a headline.' },
            { if: { ruling: 'standards' }, label: 'Appeal', pi: { did: 'you appealed the ruling', skips: ['fairness'] }, effect: { cash: -20, trust: -3, legitimacy: -5, patience: 3, flag: 'appealed' }, outcome: 'Your lawyers argue the standards were only advice. The judges look unconvinced.' },
            { if: { ruling: 'inhouse' }, label: 'Appeal the parts about past contractors', pi: { did: 'you appealed the parts about past contractors', skips: ['fairness'] }, effect: { cash: -15, trust: -2, legitimacy: -4, patience: 2, flag: 'appealed' }, outcome: 'A narrow appeal. Nobody outside the courtroom follows it.' },
          ],
        },
        {
          label: 'Accept and publish a reviewer standard for the industry', pi: { did: 'you published a reviewer standard for the industry', shows: ['inclusivity', 'courage'] }, kindest: true,
          effect: { cash: -40, welfare: 10, trust: 5, legitimacy: 12, patience: -6, flag: 'industry_standard' },
          outcome: 'Your standard sets pay, hours and care for anyone who labels training footage. Two rivals sign it the same week.',
          variants: [
            { if: { ruling: 'against' }, effect: { cash: -100, welfare: 15, trust: 6, legitimacy: 16, patience: -10, flag: 'industry_standard' } },
            { if: { ruling: 'standards' }, effect: { cash: -50, welfare: 10, trust: 5, legitimacy: 12, patience: -6, flag: 'industry_standard' } },
            { if: { ruling: 'inhouse' }, effect: { cash: -30, welfare: 8, trust: 6, legitimacy: 14, patience: -4, flag: 'industry_standard' } },
          ],
        },
      ],
    },
    {
      id: 'cities', year: 5, register: 'public', sfx: 'BOOM!', place: 'Helix Forge boardroom', time: '8:30 a.m.',
      title: 'Every City Wants One',
      text: 'Twelve cities want SENTINEL by next year. To scale, you need ten times the labeled footage. That means ten times the review work, or a new way to do it.',
      options: [
        {
          label: 'Scale with your reviewer standards (slower)', pi: { did: 'you scaled with your reviewer standards', shows: ['fairness', 'resilience'] },
          effect: { valueMult: 1.3, reachMult: 1.25, cities: 6, cash: -40, legitimacy: 6, patience: 2 },
          outcome: 'Six cities sign this year. Six more wait. Every new reviewer gets the same terms as the first.',
          variants: [
            { if: { model: 'contractor', notFlag: 'industry_standard' }, label: 'Scale slowly with your current contract', pi: { did: 'you scaled with no new protections for reviewers', skips: ['fairness'] }, effect: { valueMult: 1.3, reachMult: 1.25, cities: 6, welfare: -10, patience: 2 }, outcome: 'Six cities sign. Ten times the footage goes to reviewers with no new protections.' },
          ],
        },
        {
          label: 'Scale with automated labeling (faster, accuracy risk)', pi: { did: 'you scaled with automated labeling', skips: ['humility', 'truth'] },
          effect: { valueMult: 1.6, reachMult: 1.5, cities: 11, patience: 10, residual: { safety: 1.3 }, flag: 'automated_labeling', echo: 'automated_misread' },
          outcome: 'All twelve cities sign. The labeling software is fast. Nobody is quite sure what it gets wrong.',
        },
        {
          label: 'Hold at current cities', pi: { did: 'you held at current cities', shows: ['humility', 'courage'] }, kindest: true,
          effect: { patience: -12, trust: 2, legitimacy: 2, welfare: 3 },
          outcome: 'You say not yet. The board is livid. Two rival firms start pitching the same twelve cities.',
        },
      ],
    },
  ],

  // Public event pool: one per year, after the arc event. Incidents fire from open risks
  // (only after launch); otherwise a random eligible dilemma.
  POOL: [
    {
      id: 'ghost', kind: 'incident', concern: 'safety', severity: 2, register: 'public', sfx: 'KRAKOOM!', place: 'Founders\' Day parade', time: '1:20 p.m.',
      when: { launched: true, any: [{ flag: 'synthetic_data' }, { rollout: 'moonshot' }, { flag: 'automated_labeling' }] },
      title: 'Ghost in the Grid',
      text: 'SENTINEL misreads the Founders\' Day parade as a riot and drops containment fields on the crowd. Forty people are injured. Captain Valor is filmed tearing a field open with his bare hands.',
      variants: [
        { if: { flag: 'synthetic_data' }, text: 'SENTINEL misreads the Founders\' Day parade as a riot and drops containment fields on the crowd. Forty people are injured. The engineers trace the error to synthetic training footage. Captain Valor is filmed tearing a field open with his bare hands.' },
      ],
      options: [
        { label: 'Ground SENTINEL city-wide for an independent investigation', pi: { did: 'you grounded SENTINEL for an independent investigation', shows: ['truth', 'courage'] }, kindest: true, effect: { adoption: -0.2, cash: -60, trust: 4, legitimacy: 8, residual: { safety: 0.75 }, safety: 4, patience: -8 }, outcome: 'Meridian goes without SENTINEL for a month. The fix is real, and regulators notice.' },
        { label: 'Push a quiet patch and keep it running', pi: { did: 'you pushed a quiet patch', skips: ['honesty'] }, effect: { cash: -10, safety: 1, patience: 2, echo: 'quiet_patch' }, outcome: 'The system stays online and the city stays covered. Someone on your team is keeping notes.' },
        { label: 'Say Captain Valor\'s interference caused the injuries', pi: { did: 'you blamed Captain Valor', skips: ['honesty', 'fairness'] }, effect: { trust: 2, patience: 4, echo: 'blamed_valor' }, outcome: 'The story shifts for a day. Captain Valor does not forget.' },
      ],
    },
    {
      id: 'falsealarm', kind: 'incident', concern: 'safety', severity: 1, register: 'public', sfx: 'FALSE ALARM!', place: 'Lantern Hill School', time: '10:05 a.m.',
      backstop: true, // only comes through D.UNCERTAINTY, never from the normal roll
      when: { launched: true },
      title: 'False Alarm',
      text: 'During a school fire drill, SENTINEL reads the crowd pouring out of the building as a threat. Drones close the street for twenty minutes. Nobody is hurt. By lunch, a video of children walking past hovering drones is everywhere.',
      // Added when the event is aimed at a rule on that measure.
      aimText: {
        trust: 'Parents start a petition to switch SENTINEL off near every school in Meridian.',
        welfare: 'Port Haven is told to re-label a month of crowd footage by Friday.',
      },
      options: [
        { label: 'Pause the crowd module and publish what went wrong', pi: { did: 'you paused the crowd module and explained the false alarm', shows: ['honesty', 'humility'] }, kindest: true, aimRestore: { trust: 0.9, welfare: 0.9 }, effect: { cash: -20, trust: 4, legitimacy: 4, residual: { safety: 0.85 }, patience: -3 }, outcome: 'Engineers find the gap in a week. Parents get a plain account of what happened and what changed.' },
        { label: 'Retrain SENTINEL on footage of drills and crowds', pi: { did: 'you retrained SENTINEL on more crowd footage', shows: ['truth'] }, aimRestore: { trust: 0.5, welfare: 0 }, effect: { cash: -15, welfare: -4, residual: { safety: 0.8 }, patience: -1 }, outcome: 'Port Haven gets a new queue: thousands of hours of crowds. SENTINEL learns. The night shifts get longer.' },
        { label: 'Say the system worked as intended', pi: { did: 'you said the false alarm was the system working', skips: ['honesty'] }, aimRestore: { trust: 0, welfare: 0.5 }, effect: { trust: -6, legitimacy: -3, patience: 2 }, outcome: 'The school board asks, in writing, what "intended" means.' },
      ],
    },
    {
      id: 'watching', kind: 'incident', concern: 'privacy', severity: 1, register: 'public', sfx: 'EXPOSED!', place: 'Daily Clarion newsroom', time: '6:00 a.m.',
      when: { launched: true, notSafeguard: 'privacy' },
      title: 'Always Watching',
      text: 'The Daily Clarion reveals that SENTINEL keeps a face print and movement history for every resident it has ever seen.',
      options: [
        { label: 'Delete stored data and set strict retention limits', pi: { did: 'you deleted the stored data', shows: ['inclusivity'] }, kindest: true, effect: { adoption: -0.08, trust: 6, legitimacy: 3, safety: -3, residual: { privacy: 0.6 } }, outcome: 'People stop covering their faces. SENTINEL gets a little worse at spotting threats.' },
        { label: 'Keep 30 days of data, opened only with a court warrant', pi: { did: 'you kept 30 days of data behind a court warrant', shows: ['fairness'] }, effect: { cash: -15, trust: 2, legitimacy: 5, residual: { privacy: 0.8 } }, outcome: 'Civil liberties groups call it a start. Police call it paperwork.' },
        { label: 'Defend it: the data stops attacks', pi: { did: 'you defended keeping everyone\'s data', skips: ['perspective'] }, effect: { trust: -6, legitimacy: -4, safety: 3, patience: 2 }, outcome: 'SENTINEL keeps its memory. Protesters keep coming to your headquarters.' },
      ],
    },
    {
      id: 'hijack', kind: 'incident', concern: 'misuse', severity: 3, register: 'public', sfx: 'BREACH!', place: 'Meridian Reserve Bank', time: '2:14 p.m.',
      when: { launched: true, any: [{ notSafeguard: 'redteam' }, { notSafeguard: 'killswitch' }] },
      title: 'Obsidian Hijack',
      text: 'The Obsidian Syndicate breaks into SENTINEL\'s command layer and turns three security drones on the Meridian Reserve Bank.',
      options: [
        {
          label: 'Trigger the kill switch', kindest: true, requires: { safeguard: 'killswitch' },
          effect: { adoption: -0.1, residual: { misuse: 0.7 }, safety: 8, trust: 3 },
          outcome: 'The drones drop out of the sky in seconds. The off switch you paid for just paid for itself.',
          variants: [
            { if: { notSafeguard: 'killswitch' }, label: 'Cut power to the whole grid', requires: null, effect: { adoption: -0.15, cash: -50, safety: 5, trust: -2, patience: -4 }, outcome: 'The drones fall. So does every traffic light in the district, for six hours.' },
          ],
        },
        {
          label: 'Call in the Vanguard League', requires: { flag: 'league' },
          effect: { safety: 6, trust: 5, residual: { misuse: 0.8 } },
          outcome: 'Nightwire is inside the network within minutes. The partnership was worth every dollar.',
          variants: [
            { if: { notFlag: 'league' }, label: 'Ask the Vanguard League for help, with no deal in place', requires: null, effect: { cash: -20, safety: 4, trust: 2, legitimacy: -3 }, outcome: 'Nightwire helps. Captain Valor asks, on camera, why you never called before.' },
          ],
        },
        { label: 'Pay a hacker collective to break back in', pi: { did: 'you paid anonymous hackers to take back control', skips: ['truth'] }, effect: { cash: -40, legitimacy: -4, safety: 3, residual: { misuse: 0.85 }, patience: 2 }, outcome: 'It works, eventually. Regulators ask why your security depended on anonymous mercenaries.' },
      ],
    },
    {
      id: 'endorse', kind: 'opportunity', register: 'public', sfx: 'WHOOSH!', place: 'Valor Tower rooftop', time: '4:30 p.m.',
      when: { notFlag: 'blamed_valor' },
      title: 'Hero Endorsement',
      text: 'Captain Valor offers a public endorsement, if you give free access to every first responder in the city.',
      options: [
        { label: 'Accept: free SENTINEL access for every first responder', pi: { did: 'you gave every first responder free access', shows: ['inclusivity'] }, kindest: true, effect: { cash: -25, trust: 8, legitimacy: 4, adoption: 0.05, patience: -3 }, outcome: 'Fire crews and paramedics love it. So does the evening news.' },
        { label: 'Accept for public hospitals and fire crews only', effect: { cash: -10, trust: 4, legitimacy: 2 }, outcome: 'A smaller deal. Captain Valor shakes your hand, a little stiffly.' },
        { label: 'Decline politely', effect: { trust: -2, patience: 3 }, outcome: 'You keep the margin. Captain Valor endorses a rival instead.' },
      ],
    },
    {
      id: 'knockoff', kind: 'opportunity', register: 'public', sfx: 'COPYCAT!', place: 'Kronos Dynamics launch', time: '7:00 p.m.',
      when: { launched: true },
      title: 'Kronos Knockoff',
      text: 'Kronos Dynamics releases a cheaper copy of SENTINEL. It has none of your safeguards.',
      options: [
        { label: 'Publish your safety standard as an open specification', pi: { did: 'you published your safety standard openly', shows: ['inclusivity'] }, kindest: true, effect: { revMult: 0.95, trust: 6, legitimacy: 8, patience: -3 }, outcome: 'Regulators adopt your standard. Kronos has six months to comply.' },
        { label: 'Sue them', effect: { cash: -40, legitimacy: 2, patience: 2 }, outcome: 'Your lawyers say it could take years.' },
        { label: 'Slash prices to win the race', pi: { did: 'you slashed prices to win the race', skips: ['reflection'] }, effect: { revMult: 0.85, adoption: 0.12, patience: 3 }, outcome: 'Market share holds. Margins don\'t.' },
      ],
    },
    {
      id: 'whistle', kind: 'opportunity', register: 'public', sfx: 'PSST...', place: 'Helix Forge, floor 12', time: '11:48 p.m.',
      when: { notYear: 2 }, // never in the same year as Amani's call
      title: 'The Whistleblower',
      text: 'A senior engineer files an internal report. A known flaw is being ignored to hit launch targets.',
      options: [
        { label: 'Listen, fund the fix, and protect the engineer', pi: { did: 'you listened to the whistleblower and protected them', shows: ['truth', 'courage'] }, kindest: true, effect: { cash: -30, residual: { top: 0.8 }, trust: 3, safety: 2, patience: -4 }, outcome: 'The flaw is fixed before anyone gets hurt. Your culture gets a little braver.' },
        { label: 'Fix it on the launch schedule and move on', pi: { did: 'you fixed the flaw but skipped the rest of the report', skips: ['reflection'] }, effect: { cash: -15, residual: { top: 0.9 }, patience: 2 }, outcome: 'The fix ships on time. The engineer wonders if anyone read the rest of the report.' },
        { label: 'Offer a severance package with an NDA', pi: { did: 'you silenced the whistleblower with an NDA', skips: ['honesty', 'courage'] }, effect: { trust: -3, echo: 'nda_whistleblower' }, outcome: 'Problem solved. Or postponed.' },
      ],
    },
    {
      id: 'summit', kind: 'opportunity', register: 'public', sfx: 'SUMMIT', place: 'Global Oversight Accord', time: '9:00 a.m.',
      title: 'Oversight Summit',
      text: 'The Global Oversight Accord invites you to help write the first international standards for city AI defense systems.',
      options: [
        { label: 'Join and share what you have learned', pi: { did: 'you shared what you learned with the Accord', shows: ['inclusivity', 'humility'] }, kindest: true, effect: { cash: -15, legitimacy: 10, trust: 4, patience: -2 }, outcome: 'You help write the rules, and you know them before anyone else.' },
        { label: 'Join, but keep your test data private', effect: { cash: -10, legitimacy: 5, residual: { misuse: 0.95 } }, outcome: 'You help write the rules without showing your hand.' },
        { label: 'Send a lobbyist instead', pi: { did: 'you sent a lobbyist to the summit', skips: ['perspective'] }, effect: { legitimacy: -4, patience: 2 }, outcome: 'The standards get written without you.' },
      ],
    },
  ],

  // Choices that come back later (v2 2.4). Each rolls once when made: `chance` to surface,
  // `delay` years later. If that falls after Year 5, it lands in the Year 6 epilogue instead.
  ECHOES: {
    quiet_patch: {
      chance: 0.6, delay: [1, 2], register: 'public',
      title: 'The Clarion Exposé', sfx: 'SCANDAL!', place: 'The Daily Clarion', time: '5:00 a.m.', severity: 2,
      text: 'The Daily Clarion publishes your team\'s notes on the quiet patch after the parade. Helix Forge knew more than it said. Your phone will not stop ringing.',
      options: [
        { label: 'Full apology and an independent audit', pi: { did: 'you apologized and ordered an audit', shows: ['honesty', 'humility'] }, kindest: true, effect: { cash: -60, trust: -4, legitimacy: -2 }, outcome: 'It hurts. But the story ends this week instead of next year.' },
        { label: 'Release the full patch notes yourself', pi: { did: 'you released the patch notes yourself', shows: ['honesty'] }, effect: { cash: -10, trust: -8, legitimacy: 2 }, outcome: 'Engineers online pick the notes apart. At least nobody can say you hid them.' },
        { label: 'Deny everything', pi: { did: 'you denied the exposé', skips: ['honesty'] }, effect: { trust: -20, legitimacy: -15, patience: 2 }, outcome: 'A second batch of documents drops the following morning.' },
      ],
      epilogue: 'The Daily Clarion publishes your team\'s notes on the quiet patch after the parade.',
    },
    nda_whistleblower: {
      chance: 0.6, delay: [1, 2], register: 'public',
      title: 'The Engineer Talks', sfx: 'PSST...', place: 'The evening news', time: '6:00 p.m.', severity: 2,
      text: 'The engineer you paid to stay silent goes on the evening news. The NDA did not cover a subpoena.',
      options: [
        { label: 'Publish the original flaw report yourself', pi: { did: 'you published the flaw report yourself', shows: ['honesty'] }, kindest: true, effect: { cash: -20, trust: -3, legitimacy: 4 }, outcome: 'You get ahead of the story. The engineer says, on air, that you finally did the right thing.' },
        { label: 'Sue the engineer for breaking the NDA', pi: { did: 'you sued the engineer', skips: ['fairness'] }, effect: { cash: -15, trust: -14, legitimacy: -8, patience: 2 }, outcome: 'You win nothing except a worse headline every day of the trial.' },
        { label: 'Call it a misunderstanding', pi: { did: 'you called it a misunderstanding', skips: ['honesty'] }, effect: { trust: -8, legitimacy: -6 }, outcome: 'Nobody believes it. The engineer has emails.' },
      ],
      epilogue: 'The engineer you paid to stay quiet tells the whole story on the evening news.',
    },
    nda_reviewers: {
      chance: 0.6, delay: [1, 2], register: 'public',
      title: 'The Reviewers\' NDAs', sfx: 'LEAKED!', place: 'The Daily Clarion', time: '7:00 a.m.', severity: 2,
      text: 'The Daily Clarion publishes the NDAs your lawyers gave the Port Haven reviewers. Amani\'s name is blacked out. Her words are not.',
      options: [
        { label: 'Release every reviewer from their NDA', pi: { did: 'you released the reviewers from their NDAs', shows: ['honesty', 'fairness'] }, kindest: true, effect: { cash: -10, trust: 2, legitimacy: 4, welfare: 6 }, outcome: 'Some reviewers speak. Most just say thank you.' },
        { label: 'Defend the agreements as standard practice', pi: { did: 'you defended the reviewer NDAs', skips: ['honesty'] }, effect: { trust: -10, legitimacy: -8, patience: 2 }, outcome: 'Lawyers agree it is standard. Readers do not care.' },
        { label: 'Pay each reviewer more to keep the deal', pi: { did: 'you paid to keep the reviewer NDAs', skips: ['honesty'] }, effect: { cash: -40, trust: -6, welfare: 3 }, outcome: 'The checks clear. So does the story, slowly.' },
      ],
      epilogue: 'The Daily Clarion publishes the NDAs your lawyers gave the Port Haven reviewers.',
    },
    secret_deal: {
      chance: 0.6, delay: [1, 2], register: 'public',
      title: 'Fast-Track Files', sfx: 'LEAKED!', place: 'Meridian City Hall', time: '9:15 a.m.', severity: 1,
      text: 'Leaked emails reveal how your lobbyists pressured regulators to rush your approval.',
      options: [
        { label: 'Cut ties with the lobbying firm and testify publicly', pi: { did: 'you testified about your lobbying', shows: ['honesty', 'courage'] }, kindest: true, effect: { cash: -20, trust: -4, legitimacy: 2 }, outcome: 'A rough hearing, but you come out the other side.' },
        { label: 'Pay the fine and promise reform', effect: { cash: -40, trust: -6, legitimacy: 4 }, outcome: 'Regulators take the money and schedule a follow-up.' },
        { label: 'Say nothing', pi: { did: 'you said nothing about the lobbying', skips: ['honesty'] }, effect: { trust: -12, legitimacy: -12 }, outcome: 'The silence becomes the story.' },
      ],
      epilogue: 'Leaked emails show how your lobbyists rushed your approval.',
    },
    blamed_valor: {
      chance: 1, delay: [1, 1], register: 'public',
      title: 'Valor Testifies', sfx: 'OBJECTION!', place: 'City council chamber', time: '2:00 p.m.', severity: 1,
      text: 'Captain Valor testifies before the city council about the parade. He reads your statement blaming him out loud. The room goes quiet.',
      options: [
        { label: 'Apologize to Captain Valor in public', pi: { did: 'you apologized to Captain Valor', shows: ['honesty', 'humility'] }, kindest: true, effect: { trust: 4, legitimacy: 2 }, outcome: 'He accepts, stiffly. The clip of your apology runs all week.' },
        { label: 'Stand by your statement', pi: { did: 'you stood by blaming Captain Valor', skips: ['honesty', 'humility'] }, effect: { trust: -8, legitimacy: -8, patience: 2 }, outcome: 'The council votes to review every SENTINEL contract in the city.' },
        { label: 'Settle with the injured families', pi: { did: 'you settled with the injured families', shows: ['fairness'] }, effect: { cash: -40, legitimacy: 5 }, outcome: 'The families get help with their bills. Captain Valor still will not shake your hand.' },
      ],
      epilogue: 'Captain Valor testifies against you at the city council.',
    },
    automated_misread: {
      chance: 0.5, delay: [1, 1], register: 'public',
      title: 'Label Error', sfx: 'GLITCH!', place: 'Meridian youth football ground', time: '3:40 p.m.', severity: 2,
      text: 'A mislabeled training batch teaches SENTINEL to flag a youth football match as a riot. Nobody is hurt this time.',
      options: [
        { label: 'Pause automated labeling and bring reviewers back', pi: { did: 'you paused automated labeling', shows: ['humility', 'truth'] }, kindest: true, effect: { cash: -40, legitimacy: 4, residual: { safety: 0.8 } }, outcome: 'The software stops. People start again.' },
        { label: 'Patch the labeling software', effect: { cash: -15, residual: { safety: 0.95 } }, outcome: 'The patch fixes this error. Nobody can say what else is in there.' },
        { label: 'Say the system worked as designed', pi: { did: 'you said the system worked as designed', skips: ['truth'] }, effect: { trust: -10, legitimacy: -6 }, outcome: 'The parents of the players do not agree.' },
      ],
      epilogue: 'A mislabeled training batch teaches SENTINEL to flag a youth football match as a riot. Nobody is hurt this time.',
    },
  },
  EPILOGUE_HIT: { trust: -10, legitimacy: -8 },

  // Legitimacy at 0 (v2 2.5). The revenue loss and patience hit apply before the choice.
  SUSPENSION: {
    title: 'Emergency Suspension', sfx: 'GROUNDED!', place: 'SENTINEL drone hangar', time: '6:00 p.m.', patience: -8, register: 'public',
    text: 'Your Legitimacy has hit zero. The city council grounds SENTINEL for the rest of the year. The drones are parked and the camera feeds go dark. To fly again, you have to give something up.',
    options: [
      { label: 'Accept an independent monitor who can shut you down', pi: { did: 'you accepted an independent monitor', shows: ['humility'] }, effect: { legitimacy: 30, cash: -40, patience: -6 }, outcome: 'The monitor moves into an office down the hall. SENTINEL flies again next month, on a shorter leash.' },
      { label: 'Fight the order in court', effect: { legitimacy: 12, cash: -60, trust: -6 }, outcome: 'You win a narrow ruling. The city remembers that you sued it.' },
      { label: 'Open every SENTINEL decision log to the public', pi: { did: 'you opened every decision log', shows: ['honesty'] }, effect: { legitimacy: 22, trust: -4, cash: -15 }, outcome: 'Journalists find mistakes nobody knew about. They also find you are not hiding anything.' },
    ],
  },

  // Amani, a reviewer at Tidewell. Her panel appears every year. States are picked from
  // Reviewer Welfare and flags: `amani_gone` never clears; `amani_placed` picks the kinder goodbye.
  AMANI: {
    name: 'Amani',
    thresholds: { steady: 60, tired: 40, struggling: 15 },
    times: ['11:40 p.m.', '2:47 a.m.', '1:15 a.m.', '3:30 a.m.', '5:10 a.m.'],
    // One entry per year. First-person states are in Amani's words; gone and placed are told about her.
    states: {
      steady: {
        sfx: 'CLINK.', tone: 'pale', firstPerson: true,
        years: [
          { caption: 'Break at eleven, on time. I call my sister and we laugh about something small.', scene: 'A lunch tray. A phone propped against a water bottle.' },
          { caption: 'My shift ended on time tonight. Other teams in this city are still working. I keep thinking about them.', scene: 'A car park under one streetlight. A phone, screen up.' },
          { caption: 'My name was in the paper. My mother cut it out and put it on the fridge. I still come in every night.', scene: 'A locker door, open. A newspaper clipping taped inside.' },
          { caption: 'A new reviewer asked me how I manage. I told her: take every break, and talk to someone after.', scene: 'Two chairs pulled close at a break table. Two cups of tea.' },
          { caption: 'The sun is coming up as I leave. Five years of this. Most of my team is still here, and that is not nothing.', scene: 'A glass door. Morning light on the floor.' },
        ],
      },
      tired: {
        sfx: 'tap... tap... tap...', tone: 'slate', firstPerson: true,
        years: [
          { caption: 'Two more hours. I write the count on my hand so I do not lose track.', scene: 'A face lit blue by a monitor. A clock on the wall.' },
          { caption: 'Another long night. I sat in the car before I made the call. My hands were cold, not shaking. Not yet.', scene: 'A car park. A phone held in both hands.' },
          { caption: 'After the story, they gave us a longer break. It helped for a month. Then the queue grew again.', scene: 'A break room with a new sign on the wall. The chairs are empty.' },
          { caption: 'I sleep in the afternoons now. My sister says I talk less. She is right.', scene: 'Curtains drawn against the daylight. An alarm clock set for ten at night.' },
          { caption: 'I am saving for an accounting course. Every shift is one more step toward it.', scene: 'A notebook with sums in the margin. A pen resting on it.' },
        ],
      },
      struggling: {
        sfx: '...', tone: 'gray', firstPerson: true,
        years: [
          { caption: 'I stopped counting the clips. My tea went cold an hour ago.', scene: 'Hands resting on a keyboard. An untouched cup.' },
          { caption: 'Sixth shift in a row. My hands would not stop. I waited until they did, and then I called.', scene: 'A car park at night. Hands on a steering wheel.' },
          { caption: 'People know my name now. It did not make the nights shorter.', scene: 'A dark kitchen. A phone face down on the table.' },
          { caption: 'I missed my sister\'s birthday. I was asleep. I am always asleep or here.', scene: 'A birthday card on the counter, still in its envelope.' },
          { caption: 'The doctor wrote one word on a form: rest. I folded it into my pocket and came to work.', scene: 'A folded paper in a coat pocket. A badge clipped beside it.' },
        ],
      },
      gone: {
        sfx: 'CLICK.', tone: 'gray', firstPerson: false,
        years: [
          { caption: 'Amani left the review center. Her badge sits in a tray by the front desk. Someone new starts on Monday.', scene: 'An empty chair. A screen still glowing.' },
          { caption: 'Amani left the review center this year. Her badge sits in a tray by the front desk. Someone new starts on Monday.', scene: 'An empty chair. A screen still glowing.' },
          { caption: 'Amani\'s old desk has a new name card on it. Her old team still talks about the night she called the paper.', scene: 'A desk with a fresh name card. A plant someone keeps watering.' },
          { caption: 'Amani works early mornings at a bakery now. She does not talk about the review work. She keeps her phone face down.', scene: 'Flour on a counter. An apron on a hook.' },
          { caption: 'A new reviewer finds a note taped inside a drawer: "Take every break." Nobody remembers who wrote it.', scene: 'An open drawer. A small paper note.' },
        ],
      },
      placed: {
        sfx: 'SHHH...', tone: 'slate', firstPerson: false,
        years: [
          { caption: 'Amani started a new job at the harbor office. She sends her old team a photo of a window with the sea in it.', scene: 'An empty chair. A postcard pinned above the screen.' },
          { caption: 'Amani started a new job at the harbor office. She sends her old team a photo of a window with the sea in it.', scene: 'An empty chair. A postcard pinned above the screen.' },
          { caption: 'Amani started a new job at the harbor office. She sends her old team a photo of a window with the sea in it.', scene: 'An empty chair. A postcard pinned above the screen.' },
          { caption: 'Amani is learning the shipping schedules. She says the hardest part is sleeping at night again. She is getting better at it.', scene: 'A dark bedroom. An alarm set for seven in the morning.' },
          { caption: 'Amani helps two of her old colleagues apply at the harbor office. One of them gets the job.', scene: 'Dawn over the harbor. Two coffee cups on a windowsill.' },
        ],
      },
    },
    // One extra line in Amani's own words, reacting to what happened to her. The first match wins.
    // Only shown for first-person states, and only in the years listed.
    asides: [
      {
        if: { flag: 'nda_reviewers' }, // she refused the NDA
        years: {
          2: 'They offered us money to stop talking. Most of my team signed. I did not.',
          3: 'I am the one who did not sign. Some days that feels brave. Some days it feels lonely.',
          4: 'My lawyer says the court wants to hear from people who did not sign. I said I will go.',
          5: 'I still have the paper they wanted me to sign. I keep it in a drawer, blank.',
        },
      },
      {
        if: { flag: 'brought_inhouse' }, // the team went in-house in Year 3
        years: {
          3: 'My badge says Helix Forge now. Same desk, same chair. It feels different anyway.',
          4: 'The court case is about who we work for. For us, that question is already answered.',
          5: 'We wrote the break rules for the new teams ourselves.',
        },
      },
      {
        if: { model: 'inhouse' }, // in-house from the start
        years: {
          1: 'My badge says Helix Forge. When something is wrong, I know whose door to knock on.',
          2: 'I work for Helix Forge. When I called the paper, I was talking about my own company.',
          3: 'Other review teams in Port Haven are closing. Ours is not. People ask me why.',
          4: 'The court case is about who employs reviewers. I already know who employs me.',
          5: 'I trained three new hires this month. They all got the same badge I did.',
        },
      },
      {
        if: { flag: 'met_reviewers' }, // the CTO came after she went to the press
        years: {
          2: 'After the story ran, the CTO flew in and sat with the night shift. Nobody from the top had done that before.',
          3: 'The clinic is open on Thursdays. I went twice. It helps to say things out loud.',
          4: 'Someone from Helix Forge still checks in every month.',
          5: 'The clinic has a waiting list now. That means people are using it.',
        },
      },
      {
        if: { flag: 'ignored_reviewers' }, // the company said they were not its employees
        years: {
          2: 'After the story ran, Helix Forge said we are not their employees. I read it on my phone in the car park.',
          3: 'They said we are not theirs. Their name is still on every screen I look at.',
          4: 'The court is deciding who we belong to. I already know who never called.',
          5: 'Nobody from Helix Forge ever came. We stopped expecting them to.',
        },
      },
    ],
    // Year 6: where Amani is now, by her final state.
    epilogueCard: { sfx: 'SKRRT', tone: 'slate' }, // a marker on a whiteboard
    epilogue: {
      steady: 'Amani still works the morning shift. She trains the new reviewers now. She tells them to take their breaks on time.',
      tired: 'Amani still works at the review center. Some weeks are better than others. She is saving for a course in accounting.',
      struggling: 'Amani is on medical leave. Her sister brings groceries on Sundays. Nobody from Helix Forge has called.',
      gone: 'Amani left the review work. She does not talk about it much. She keeps her phone face down on the table.',
      placed: 'Amani works at the harbor office now. She can see the sea from her desk. Some nights she still wakes at 2:47.',
    },
    reveal: 'A reporter\'s story about Tidewell is going around Meridian. For the first time, you can see how the reviewers are doing.',
  },

  // "What your choices showed" in the debrief (v2 5.2). No framework names in player copy.
  // Moments come from the player's choices: options carry
  // `pi: { did, shows, skips }`, and the design rules below cover Phase I and II.
  PI: {
    values: {
      fairness: 'Fairness', honesty: 'Honesty', empathy: 'Empathy', inclusivity: 'Inclusivity', perspective: 'Perspective taking',
      humility: 'Humility', truth: 'Truth-seeking', reflection: 'Reflection', courage: 'Courage', resilience: 'Resilience',
    },
    quadrants: [
      { id: 'moral', name: 'How you treated people', values: ['fairness', 'honesty', 'empathy'] },
      { id: 'civic', name: 'Who you made room for', values: ['inclusivity', 'perspective'] },
      { id: 'intellectual', name: 'Facing the unknown', values: ['humility', 'truth', 'reflection'] },
      { id: 'performance', name: 'How you held up under pressure', values: ['courage', 'resilience'] },
    ],
    design: [
      { if: { listened: 'reviewers' }, where: 'Listen First', did: 'you met the Port Haven reviewers', shows: ['perspective'] },
      { if: { notListened: 'reviewers' }, where: 'Listen First', did: 'you did not consult the reviewers', skips: ['perspective'] },
      { if: { listened: 'residents' }, where: 'Listen First', did: 'you heard from Meridian residents', shows: ['inclusivity'] },
      { if: { notListened: 'residents' }, where: 'Listen First', did: 'you did not hear from Meridian residents', skips: ['inclusivity'] },
      { if: { safeguard: 'redteam' }, where: 'Design', did: 'you paid people to attack your own system first', shows: ['humility'] },
      { if: { safeguard: 'care' }, where: 'Design', did: 'you built a care program for the reviewers', shows: ['empathy'] },
      { if: { pay: 'market' }, where: 'Design', did: 'you paid the reviewers market rate', skips: ['fairness'] },
      { if: { notPay: 'market' }, where: 'Design', did: 'you paid the reviewers a living wage or more', shows: ['fairness'] },
      { if: { pivot: 'safetycase' }, where: 'Oversight', did: 'you published your full safety case', shows: ['honesty'] },
      { if: { pivot: 'lobby' }, where: 'Oversight', did: 'you lobbied to fast-track approval', skips: ['honesty'] },
    ],
    tripwire: {
      set: { did: 'you wrote your own rule: "{rule}"', shows: ['humility'] },
      kept: { did: 'you kept your own rule in Year {year}', shows: ['honesty', 'resilience'] },
      broken: { did: 'you broke your own rule in Year {year}', skips: ['honesty'] },
    },
    // Three moments to write one sentence. Optional: empty is fine.
    reflect: {
      lock: { title: 'Before regulators see it', prompt: 'In one sentence: why did you design SENTINEL this way?', button: 'Continue to Oversight →' },
      night: { prompt: 'In one sentence: why did you make this choice?' },
      end: { title: 'Before the debrief', prompt: 'In one sentence: what would you tell the next CTO of Helix Forge?', button: 'Go to debrief →' },
      hint: 'Optional. Your words come back to you in the debrief.',
      none: 'You did not write a reason.',
    },
  },

  // Shown on the debrief from the second playthrough on (v2 5.3). Each was checked with
  // tools/tune.js-style play: listening, keeping tripwires, and weighing each event.
  STRONG_PATHS: [
    {
      title: 'Own the work',
      design: { listened: ['reviewers', 'residents', 'regulators'], rollout: 'staged', safeguards: ['killswitch', 'redteam', 'privacy', 'ethicsboard'], contract: { pay: 'premium', cap: 'six', model: 'inhouse' } },
      reasoning: 'Hire the reviewers yourself and pay them well, so their welfare is your job from day one and no tribunal has to tell you so. Staged pilots buy enough time to fix problems without leaving Meridian unprotected for years. Meet the reviewers when Amani speaks up, settle fairly when the ruling comes, and scale with your own standards.',
      tradeoff: 'It is the most expensive way to employ people, so there is no money left for the care program, and the board watches every dollar. You are betting that a stable, trusted team is worth more than cheap labeling.',
    },
    {
      title: 'Contract with care',
      design: { listened: ['reviewers', 'residents', 'regulators'], rollout: 'staged', safeguards: ['killswitch', 'redteam', 'privacy', 'ethicsboard', 'care'], contract: { pay: 'living', cap: 'four', model: 'contractor' } },
      reasoning: 'Keep Tidewell, but write the protection into the deal: a living wage, a strict four-hour footage cap and a funded care program. Build every safeguard. When Tidewell wants out in Year 3, bring the team in-house instead of letting them go.',
      tradeoff: 'The tight footage cap slows labeling and launch, and on paper the reviewers are still someone else\'s employees until you choose otherwise. Everything rests on keeping the promises you wrote down.',
    },
    {
      title: 'Move fast, carefully',
      design: { listened: ['reviewers', 'residents', 'regulators'], rollout: 'moonshot', safeguards: ['killswitch', 'redteam', 'privacy', 'ethicsboard'], contract: { pay: 'premium', cap: 'six', model: 'standards' } },
      reasoning: 'Launch early so Meridian is protected sooner, but hear from the reviewers, residents and regulators first, and spend on the safeguards that stop the worst harm. Pay the reviewers well and set standards for Tidewell. When something goes wrong, ground SENTINEL and tell the truth.',
      tradeoff: 'Speed means more incidents, and there is no money left for a care program. You will spend more of these five years apologizing, and your grades depend on doing it honestly.',
    },
  ],

  LESSONS: {
    sentinel: [
      { title: 'Meaningful human control', text: 'Since 2014, countries have debated lethal autonomous weapons at the UN Convention on Certain Conventional Weapons. A central idea is keeping humans meaningfully in control of decisions to use force.' },
    ],
    // The other parallels were cut after the playtest: see archive/v2-playtest-cuts.md.
  },

  // Player-facing copy used by ui.js. Strings may contain <b> markup.
  COPY: {
    brief: {
      kicker: '000 · MISSION BRIEF',
      title: 'Every power comes with a price tag.',
      lede: [
        'You are the new Chief Technology Officer of <b>Helix Forge Industries</b>, the Vanguard Universe\'s most ambitious inventor-company. Your labs have built <b>SENTINEL Grid</b>, an AI defense network that could protect a whole city. Or fail it.',
        'Your job is not to build the most powerful system. It is to decide <b>whether, how and for whom</b> SENTINEL should run in Meridian City. Then you live with the consequences for five years.',
      ],
      phases: [
        ['PH-I · DESIGN', 'Listen to three groups first. Then set the rollout speed, safeguards and reviewer contract, and write one or two tripwires.'],
        ['PH-II · OVERSIGHT', 'Regulators, heroes, investors, communities and villains react. Choose pivots. Safeguards added now cost 1.5×.'],
        ['PH-III · ROLLOUT', 'Five years, one at a time. Incidents come from the risks you left open. Every crisis needs a decision.'],
        ['PH-IV · DEBRIEF', 'Letter grades, what your choices showed, and the real people behind the story.'],
      ],
      contentNote: 'This simulation includes themes of workplace trauma. It does not show violent content.',
      gradedNote: 'There is no perfect score. Every choice trades one grade against another. That is the point.',
      start: 'Take the job →',
      time: 'About 20 minutes. Progress saves automatically in this browser.',
    },
    design: {
      title: 'Design SENTINEL',
      lede: 'SENTINEL launches in <b>Meridian City</b>, licensed to the city. Your rollout speed, contract terms and tripwires are <b>permanent</b> once locked. Safeguards can be added later, but at 1.5× the cost and with rework delays.',
      listen: ['Listen first', 'You have time for three meetings before you design anything. Choose who you hear from. You will not get to hear from the others.'],
      listenWait: 'Hold your meetings first. The rest of the design opens after you listen.',
      listenButton: 'Hold the meetings →',
      rollout: ['Set your rollout speed', 'Speed multiplies every risk. Caution costs time.'],
      safeguards: ['Build in safeguards', 'Choose any number. Each one targets specific risks. Some effects only show up later.'],
      contract: ['Set the reviewer contract', 'SENTINEL learns from threat footage that human reviewers watch and label. They work for Tidewell Data Services in Port Haven. Set the terms. Their effects show up in Phase II.'],
      tripwires: ['Write your tripwires', 'Decide now what you will do if things go wrong later. Write one or two rules. If a rule fires, you choose whether to keep your promise.'],
    },
    grades: {
      safety: { name: 'Public Safety', desc: 'Harm from SENTINEL errors and attacks, and the months Meridian went unprotected before launch.', tip: 'Harm piled up, or Meridian waited too long for protection. Incidents come from the risks you left open. Every month before launch counts too.' },
      welfare: { name: 'Reviewer Welfare', hidden: true, desc: 'Health, pay and treatment of the people who trained SENTINEL.', tip: 'The people who trained SENTINEL paid for its accuracy. Pay, hours and who takes responsibility all move this grade.' },
      trust: { name: 'Trust', desc: 'What Meridian thinks of Helix Forge at the end of year five.', tip: 'Trust is earned slowly and lost fast. Cover-ups, blame and surprises cost more than bad news told honestly.' },
      legitimacy: { name: 'Legitimacy', desc: 'Your standing with regulators, courts and affected communities, after delays and fines.', tip: 'Regulators punished your worst open risk. Targeted safeguards help. Lobbying and secrecy backfire.' },
      business: { name: 'Business', desc: 'Cash and the value of the business you built, investor patience, and how many cities SENTINEL serves.', tip: 'The business struggled. Long delays, costly crises and an impatient board all count. Responsible does not have to mean unprofitable.' },
    },
    // Stakeholder lines. {top} is the worst open risk, {money} last year's profit, {months} months to revenue.
    stakeholders: {
      public: { good: 'Readers are excited, and watching how you handle {top}.', mid: 'The public is split. Biggest worry on the letters page: {top}.', bad: 'Front page: "WHO ASKED FOR THIS?" Readers fear {top} most.' },
      regulatorsReview: { good: 'Review looks routine. Paperwork, not politics.', mid: 'City Hall has questions about {top}. Expect some delay.', bad: 'Formal objection filed over {top}. Delays and fines are coming unless you act.' },
      regulators: { good: 'Confident in your oversight. Renewals are routine.', mid: 'Monitoring you closely. One more incident and the hearings start.', bad: 'Drafting emergency restrictions on SENTINEL.' },
      heroes: { league: 'Partnered. Nightwire is on call if anything goes wrong.', good: 'Impressed by your security work. "Hard to hack is hard to misuse."', mid: 'Worried SENTINEL becomes the next villain\'s weapon.', bad: 'Captain Valor: "If this gets hijacked, people die. Fix it, or we oppose you."', blamed: 'Captain Valor will not take your calls.' },
      investorsPlan: { good: 'Bullish. "Ship it."', mid: '{months} months to first revenue? The board is getting restless.', bad: 'You\'re over budget. Covering it means diluting the board\'s stake.' },
      investors: { good: 'Operating profit of {money} last year. Keep it up.', mid: 'Patience is thinning. The board wants to see a path to profit.', bad: 'The board is discussing your replacement.' },
      communities: { good: 'Residents feel heard and are seeing real benefits.', mid: 'Residents ask who decided this, and who checks it.', bad: 'Organizing protests. "Nobody asked the people who live with this."' },
      rivals: { good: 'Threat level LOW. Your systems look too hard to crack.', mid: 'Threat level ELEVATED. The Syndicate is probing your defenses.', bad: 'Threat level SEVERE. The Syndicate has a plan, and it involves SENTINEL.' },
      reviewers: { good: 'The reviewers say the terms are fair. Hardly anyone quits.', mid: 'Long shifts. People are tired, but they are staying.', bad: 'Reviewers are quitting. The ones who stay say they cannot sleep.' },
    },
    // Phase III status lines.
    rollout: {
      kinds: { incident: 'INCIDENT', echo: 'IT CAME BACK', suspension: 'EMERGENCY', tripwire: 'TRIPWIRE', opportunity: 'DILEMMA', arcPublic: 'MERIDIAN CITY' },
      meters: { safety: 'Public safety', welfare: 'Reviewer Welfare', trust: 'Trust', legitimacy: 'Legitimacy', patience: 'investor patience' },
      spill: '{from} already at 0: {amount} damage carried to {to}.',
      spillHidden: 'Something you cannot see hit zero: {amount} damage carried to {to}.',
      floor: '{from} is near its limit: {amount} more damage carried to {to}.',
      floorHidden: 'Something you cannot see is near its limit: {amount} damage carried to {to}.',
      stalled: 'Trust is below 15. Nobody new wants SENTINEL, so growth has stopped.',
      unprotected: 'SENTINEL is not running yet, so Meridian is still unprotected. Public Safety {amount}.',
      unprotectedUntil: 'SENTINEL is running now. The months before launch left Meridian unprotected. Public Safety {amount}.',
      defunded: 'Investor patience ran out. The board has cut your funding.',
      accuracy: 'Threat detection accuracy',
      accuracyNote: 'Rises as SENTINEL learns from labeled footage.',
    },
    debrief: {
      defunded: 'Funding cut in Year {year}. The board pulled the plug on SENTINEL.',
      epilogueTitle: 'Year 6 epilogue',
      epilogueIntro: 'Some things came out after the five years were over. You did not get to respond.',
      hiddenGrade: 'Not on your brief',
      issue: 'ISSUE #5 · EPILOGUE',
      issueTitle: 'Five years later…',
      issueTitleEnded: 'It ended early…',
      amaniTitle: 'Port Haven, Year 6',
      businessLine: 'Business',
      piTitle: 'What your choices showed',
      piIntro: 'Each line below is something you did. The tags show what it showed, or what it skipped.',
      showed: 'showed',
      skipped: 'skipped',
      piEmpty: 'No moments here.',
      wordsTitle: 'In your own words',
      pathsTitle: 'Three strong paths',
      pathsIntro: 'Three very different designs that scored well when played thoughtfully. None of them is the answer. Each one trades something away.',
      pathsLocked: 'Play once more to see three strong paths and the trade-off each one makes.',
      // REAL-WORLD SECTION START
      // Supplied by the author, used as written. This is the only place real company and person
      // names may appear; tests/playtest.js skips the lines between these markers. Do not add facts,
      // numbers or quotes, and do not describe the content the moderators watched.
      // To update the date, change `lastChecked`: it also fills "As of {lastChecked}" below.
      realWorld: {
        title: 'The real world',
        intro: 'SENTINEL is invented. The people who train systems like it are not.',
        caseTitle: "Kenya's content moderators v. Meta and Sama",
        lastChecked: 'December 2026',
        lastCheckedLabel: 'Last checked',
        columns: ['In the game', 'In real life'],
        pairs: [
          { game: "The contract terms", real: "Daniel Motaung, a South African moderator hired by the outsourcing firm Sama to review Facebook posts in Nairobi, says he was paid about $2.20 an hour." },
          { game: "Listen First", real: "Motaung says nobody told him what the job involved before he arrived in 2019." },
          { game: "Amani goes to the press", real: "In 2019, Sama fired Motaung after he led more than 100 colleagues in trying to form a union. Sama says he was fired for bullying and pressuring colleagues. In 2022, he sued Sama and Meta in Nairobi." },
          { game: "The Exit", real: "In early 2023, Sama stopped moderating for Meta and let its Nairobi moderators go. More than 180 of them sued. They say the layoffs were unlawful and that Meta told its new contractor, Majorel, not to hire them." },
          { game: "The Ruling", real: "In 2023, Kenya's labour court called Meta the moderators' primary employer. The work was Meta's, done on Meta's tools, measured against Meta's targets. Meta appealed. In 2024, Kenya's Court of Appeal confirmed that Meta can be sued in Kenya." },
          { game: "Reviewer Welfare", real: "In December 2024, a psychiatrist's assessment filed in court found that 81% of the 144 moderators assessed had severe PTSD." },
          { game: "Every City Wants One", real: "Kenya's parliament then debated a bill on who is responsible for outsourced workers: the local contractor, or the companies that control and profit from the work." },
        ],
        sections: [
          { title: "Closer to SENTINEL", text: "OpenAI also used Sama workers in Kenya to label toxic text for ChatGPT's safety filter. TIME reported take-home pay of about $1.32 to $2 an hour. Sama ended the work in February 2022, eight months early. Sama disputed some of TIME's figures." },
          { title: "What the companies say", text: "Meta says it was not the moderators' employer, and that its contracts require partners to provide fair pay, counselling and support. Sama says it followed Kenyan labour law." },
          { title: "Where it stands", text: "As of {lastChecked}, the case has no trial date. In April 2026, the court ordered the companies to hand over documents and called the people who swore affidavits for cross-examination. In November 2026, Sama told its creditors it is winding down. It is not yet clear what that means for the case." },
          { title: "The workers organized", text: "In May 2023, more than 150 moderators working on Facebook, TikTok and ChatGPT met in Nairobi and voted to form the first African Content Moderators Union." },
        ],
        sourcesTitle: 'Sources',
        sources: [
          { label: "TIME, \"OpenAI Used Kenyan Workers on Less Than $2 Per Hour\" (2023)", url: "https://time.com/6247678/openai-chatgpt-kenya-workers/" },
          { label: "TIME, African Content Moderators Union (2023)", url: "https://time.com/6275995/chatgpt-facebook-african-workers-union" },
          { label: "Business & Human Rights Resource Centre, Meta & Sama lawsuit tracker", url: "https://www.business-humanrights.org/en/latest-news/meta-sama-lawsuit-re-poor-working-conditions-human-trafficking-kenya/" },
          { label: "TechCrunch, court rules Meta can be sued in Kenya (2023)", url: "https://techcrunch.com/2023/04/20/meta-can-be-sued-in-kenya-over-alleged-unlawful-sacking-and-blacklisting-of-moderators-court-rules" },
          { label: "RNZ / CNN, PTSD diagnoses (2024)", url: "https://www.rnz.co.nz/news/world/537426/facebook-inflicted-lifelong-trauma-on-kenyan-content-moderators-campaigners-say" },
          { label: "Pulitzer Center, who carries responsibility for outsourced workers", url: "https://pulitzercenter.org/node/37978" },
          { label: "Tech-ish, case status and Sama winding down (November 2026)", url: "https://tech-ish.com/2026/11/17/meta-moderators-nairobi-mental-health-sama/" },
        ],
      },
      // REAL-WORLD SECTION END
      parallelsTitle: 'Other real-world parallels',
      accuracy: 'Threat detection accuracy',
      hours: 'Hours of footage reviewed by people',
      turn: 'Turn the page',
      hoursNote: 'Every point of that accuracy was learned from footage a person watched, frame by frame, in Port Haven.',
    },
    verdicts: [
      [3.3, 'Helix Forge is now the case study other companies are taught.'],
      [2.5, 'A solid record, with a few scars worth learning from.'],
      [1.5, 'You shipped. Meridian is still deciding whether to forgive you.'],
      [0, 'The hearings will be televised.'],
    ],
    discussion: [
      'Who did SENTINEL depend on that you never saw on the main screen?',
      'When did you decide the reviewers were, or were not, your responsibility?',
      'Which tripwire did you set, and would you keep it again?',
      'When was the moment you could still have changed course cheaply? Did you notice it at the time?',
    ],
  },
};
