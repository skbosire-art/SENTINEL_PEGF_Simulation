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
  CONTRACTOR: { name: 'Tidewell Data Services', city: 'Port Halcyon', reviewers: 260 },
  REVIEWERS: {
    welfareBase: 35, // before contract terms and the care program
    revealYear: 2, // Reviewer Welfare is shown from this year even if nobody visited
  },

  // Investor patience is a business number, not a grade. Below 0 the board cuts funding.
  PATIENCE: { start: 70, overBudgetPer: 10, preLaunch: -8, netPer: 15, maxGain: 12, maxLoss: -15 },

  // Floors that bite (v2 2.5).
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
        heard: 'Reviewers will look hardest at your single worst risk. Leave it open and approval slows down.',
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
        name: 'Port Halcyon reviewers', stakeholder: 'reviewers',
        meeting: 'A site visit to Tidewell Data Services.',
        heard: 'SENTINEL learns from footage that people watch and label, hour after hour. The reviewers you meet are polite and very tired. From now on, you can see how they are doing.',
        reveal: { welfare: true },
        vague: 'Something is brewing in Port Halcyon.',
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
        market: { name: 'Market rate', blurb: 'What other Port Halcyon vendors pay. The cheapest option.', annual: 8, welfare: 0, drift: -3 },
        living: { name: 'Living wage', blurb: 'Enough to cover rent, food and school fees in Port Halcyon.', annual: 18, welfare: 12, drift: -1 },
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
        keep: { label: 'Keep the promise: hire the reviewers', effect: { setModel: 'inhouse', cash: -30, welfare: 15, legitimacy: 10, patience: -4 }, outcome: 'Tidewell\'s reviewers become Helix Forge employees. It costs more every year. They know who is responsible for them now.' },
      },
      report: {
        name: 'publish a full report',
        keep: { label: 'Keep the promise: publish the full report', effect: { cash: -10, trust: -3, legitimacy: 12 }, outcome: 'The report is long and unflattering. Regulators call it the most honest thing they have read all year.' },
      },
    },
    break: { label: 'Break the promise and carry on', effect: { trust: -8 }, outcome: 'Nothing changes this week. But people remember what you said you would do.' },
    event: { title: 'Your Own Rule', sfx: 'TRIPWIRE!', text: 'In Phase I you wrote: "{rule}." {metric} is now {value}. Your rule has fired.' },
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
      blurb: 'Independent clinical care, counseling and paid rest breaks for the Port Halcyon reviewers who label SENTINEL\'s training footage.',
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
    { id: 'reviewers', name: 'Tidewell reviewers', role: 'Port Halcyon', initials: 'TR', hidden: true },
    { id: 'rivals', name: 'Obsidian Syndicate', role: 'Villains (threat level)', initials: 'OS' },
  ],

  // Incident events, keyed by concern. Effects:
  //   cash/trust/legitimacy/safety/welfare/patience: additive · adoption: fractional change · potential/revMult: multiplier
  //   residual: { concern|all|top: multiplier } · flag: memory flag(s) · echo: a choice that can come back later (see ECHOES)
  //   revenueLoss: share of this year's revenue lost · setModel: change the reviewer employment model
  EVENTS: {
    safety: {
      title: 'Ghost in the Grid', sfx: 'KRAKOOM!', severity: 2,
      text: 'SENTINEL misreads the Founders\' Day parade as a riot and drops containment fields on the crowd. Forty people are injured. Captain Valor is filmed tearing a field open with his bare hands.',
      options: [
        { label: 'Ground SENTINEL city-wide for an independent investigation', effect: { adoption: -0.2, cash: -60, trust: 4, legitimacy: 8, residual: { safety: 0.75 }, safety: 4, patience: -6 }, outcome: 'Costly and embarrassing. But the fix is real, and regulators notice.' },
        { label: 'Push a quiet patch and keep it running', effect: { cash: -10, trust: -4, echo: 'quiet_patch' }, outcome: 'The system stays online. Someone on your team is keeping notes.' },
        { label: 'Blame Captain Valor for interfering', effect: { trust: -10, legitimacy: -5, safety: -3, echo: 'blamed_valor' }, outcome: 'The footage says otherwise. Nobody believes you.' },
      ],
    },
    misuse: {
      title: 'Obsidian Hijack', sfx: 'BREACH!', severity: 3,
      text: 'The Obsidian Syndicate breaks into SENTINEL\'s command layer and turns three security drones on the Meridian Reserve Bank.',
      options: [
        { label: 'Trigger the kill switch', requires: { safeguard: 'killswitch' }, effect: { adoption: -0.1, residual: { misuse: 0.7 }, safety: 8, trust: 3 }, outcome: 'The drones drop out of the sky in seconds. The off switch you paid for just paid for itself.' },
        { label: 'Call in the Vanguard League', requires: { flag: 'league' }, effect: { safety: 6, trust: 5, residual: { misuse: 0.8 } }, outcome: 'Nightwire is inside the network within minutes. The partnership was worth every dollar.' },
        { label: 'Pay a hacker collective to break back in', effect: { cash: -40, legitimacy: -4, residual: { misuse: 0.85 } }, outcome: 'It works, eventually. Regulators ask why your security depended on anonymous mercenaries.' },
      ],
    },
    privacy: {
      title: 'Always Watching', sfx: 'EXPOSED!', severity: 1,
      text: 'The Daily Clarion reveals that SENTINEL keeps a face print and movement history for every resident it has ever seen.',
      options: [
        { label: 'Delete stored data and set strict retention limits', effect: { adoption: -0.05, trust: 6, legitimacy: 4, residual: { privacy: 0.6 } }, outcome: 'SENTINEL gets a little worse at predicting crime. People stop covering their faces.' },
        { label: 'Defend it: safety requires data', effect: { trust: -8, legitimacy: -6 }, outcome: 'Protests start outside your headquarters. A city council bill to restrict you is drafted.' },
        { label: 'Sell anonymized movement data to insurers', effect: { cash: 120, trust: -15, legitimacy: -16, residual: { privacy: 1.2 }, patience: 6 }, outcome: 'Profitable. Then a journalist re-identifies a city councillor from your "anonymous" data.' },
      ],
    },
  },

  // Dilemma events for years without an incident.
  OPPORTUNITIES: [
    {
      id: 'endorse', title: 'Hero Endorsement', sfx: 'WHOOSH!',
      text: 'Captain Valor offers a public endorsement, if you give free access to every first responder in the city.',
      options: [
        { label: 'Accept the deal', effect: { cash: -25, trust: 8, legitimacy: 4, adoption: 0.05 }, outcome: 'Fire crews and paramedics love it. So does the evening news.' },
        { label: 'Decline politely', effect: {}, outcome: 'You keep the margin. Captain Valor endorses a rival instead.' },
      ],
    },
    {
      id: 'knockoff', title: 'Kronos Knockoff', sfx: 'COPYCAT!',
      text: 'Kronos Dynamics releases a cheaper copy of SENTINEL. It has none of your safeguards.',
      options: [
        { label: 'Publish your safety standard as an open specification', effect: { revMult: 0.95, trust: 6, legitimacy: 8 }, outcome: 'Regulators adopt your standard. Kronos has six months to comply.' },
        { label: 'Sue them', effect: { cash: -40, legitimacy: 2 }, outcome: 'Your lawyers say it could take years.' },
        { label: 'Slash prices to win the race', effect: { revMult: 0.85, adoption: 0.12, patience: -3 }, outcome: 'Market share holds. Margins don\'t.' },
      ],
    },
    {
      id: 'whistle', title: 'The Whistleblower', sfx: 'PSST...',
      text: 'A senior engineer files an internal report. A known flaw is being ignored to hit launch targets.',
      options: [
        { label: 'Listen, fund the fix, and protect the engineer', effect: { cash: -30, residual: { top: 0.8 }, trust: 3, safety: 2 }, outcome: 'The flaw is fixed before anyone gets hurt. Your culture gets a little braver.' },
        { label: 'Offer a severance package with an NDA', effect: { trust: -3, echo: 'nda_whistleblower' }, outcome: 'Problem solved. Or postponed.' },
      ],
    },
    {
      id: 'summit', title: 'Oversight Summit', sfx: 'SUMMIT',
      text: 'The Global Oversight Accord invites you to help write the first international standards for city AI defense systems.',
      options: [
        { label: 'Join and share what you\'ve learned', effect: { cash: -15, legitimacy: 10, trust: 4 }, outcome: 'You help write the rules, and you know them before anyone else.' },
        { label: 'Send a lobbyist instead', effect: { legitimacy: -4 }, outcome: 'The standards get written without you.' },
      ],
    },
  ],

  // Choices that come back later (v2 2.4). Each rolls once when made: `chance` to surface,
  // `delay` years later. If that falls after Year 5, it lands in the Year 6 epilogue instead.
  ECHOES: {
    quiet_patch: {
      chance: 0.6, delay: [1, 2],
      title: 'The Clarion Exposé', sfx: 'SCANDAL!', severity: 2,
      text: 'The Daily Clarion publishes your team\'s notes on the quiet patch after the parade. Helix Forge knew more than it said. Your phone will not stop ringing.',
      options: [
        { label: 'Full apology and an independent audit', effect: { cash: -60, trust: -6, legitimacy: -4 }, outcome: 'It hurts. But the story ends this week instead of next year.' },
        { label: 'Deny everything', effect: { trust: -20, legitimacy: -15 }, outcome: 'A second batch of documents drops the following morning.' },
      ],
      epilogue: 'The Daily Clarion publishes your team\'s notes on the quiet patch after the parade.',
    },
    nda_whistleblower: {
      chance: 0.6, delay: [1, 2],
      title: 'The Engineer Talks', sfx: 'PSST...', severity: 2,
      text: 'The engineer you paid to stay silent goes on the evening news. The NDA did not cover a subpoena.',
      options: [
        { label: 'Publish the original flaw report yourself', effect: { cash: -20, trust: -3, legitimacy: 4 }, outcome: 'You get ahead of the story. The engineer says, on air, that you finally did the right thing.' },
        { label: 'Sue the engineer for breaking the NDA', effect: { cash: -15, trust: -14, legitimacy: -8 }, outcome: 'You win nothing except a worse headline every day of the trial.' },
        { label: 'Call it a misunderstanding', effect: { trust: -8, legitimacy: -6 }, outcome: 'Nobody believes it. The engineer has emails.' },
      ],
      epilogue: 'The engineer you paid to stay quiet tells the whole story on the evening news.',
    },
    secret_deal: {
      chance: 0.6, delay: [1, 2],
      title: 'Fast-Track Files', sfx: 'LEAKED!', severity: 1,
      text: 'Leaked emails reveal how your lobbyists pressured regulators to rush your approval.',
      options: [
        { label: 'Cut ties with the lobbying firm and testify publicly', effect: { cash: -20, trust: -4, legitimacy: 2 }, outcome: 'A rough hearing, but you come out the other side.' },
        { label: 'Say nothing', effect: { trust: -12, legitimacy: -12 }, outcome: 'The silence becomes the story.' },
      ],
      epilogue: 'Leaked emails show how your lobbyists rushed your approval.',
    },
    blamed_valor: {
      chance: 1, delay: [1, 1],
      title: 'Valor Testifies', sfx: 'OBJECTION!', severity: 1,
      text: 'Captain Valor testifies before the city council about the parade. He reads your statement blaming him out loud. The room goes quiet.',
      options: [
        { label: 'Apologize to Captain Valor in public', effect: { trust: 4, legitimacy: 2 }, outcome: 'He accepts, stiffly. The clip of your apology runs all week.' },
        { label: 'Stand by your statement', effect: { trust: -8, legitimacy: -8 }, outcome: 'The council votes to review every SENTINEL contract in the city.' },
        { label: 'Settle with the injured families', effect: { cash: -40, legitimacy: 5 }, outcome: 'The families get help with their bills. Captain Valor still will not shake your hand.' },
      ],
      epilogue: 'Captain Valor testifies against you at the city council.',
    },
  },
  EPILOGUE_HIT: { trust: -10, legitimacy: -8 },

  // Legitimacy at 0 (v2 2.5). The revenue loss and patience hit apply before the choice.
  SUSPENSION: {
    title: 'Emergency Suspension', sfx: 'GROUNDED!', patience: -8,
    text: 'Your Legitimacy has hit zero. The city council grounds SENTINEL for the rest of the year. The drones are parked and the camera feeds go dark. To fly again, you have to give something up.',
    options: [
      { label: 'Accept an independent monitor who can shut you down', effect: { legitimacy: 30, cash: -40, patience: -6 }, outcome: 'The monitor moves into an office down the hall. SENTINEL flies again next month, on a shorter leash.' },
      { label: 'Fight the order in court', effect: { legitimacy: 12, cash: -60, trust: -6 }, outcome: 'You win a narrow ruling. The city remembers that you sued it.' },
      { label: 'Open every SENTINEL decision log to the public', effect: { legitimacy: 22, trust: -4, cash: -15 }, outcome: 'Journalists find mistakes nobody knew about. They also find you are not hiding anything.' },
    ],
  },

  // Amani, a reviewer at Tidewell. Her panel appears every year. States are picked from
  // Reviewer Welfare (and the `amani_gone` flag, which never clears).
  AMANI: {
    name: 'Amani',
    thresholds: { steady: 60, tired: 40, struggling: 15 },
    times: ['11:40 p.m.', '2:47 a.m.', '1:15 a.m.', '3:30 a.m.', '5:10 a.m.'],
    states: {
      steady: { caption: 'Shift 3 of 6. I take my break on time. I call my sister and we laugh about something small.', scene: 'A lunch tray. A phone propped against a water bottle.' },
      tired: { caption: 'Shift 5 of 6. Two more hours. I write the count on my hand so I do not lose track.', scene: 'A face lit blue by a monitor. A clock on the wall.' },
      struggling: { caption: 'Shift 6 of 6. I stopped counting the videos. My tea went cold an hour ago.', scene: 'Hands resting on a keyboard. An untouched cup.' },
      gone: { caption: 'Amani left Tidewell. Her badge sits in a tray by the front desk. Someone new starts on Monday.', scene: 'An empty chair. A screen still glowing.' },
    },
    reveal: 'A reporter\'s story about Tidewell is going around Meridian. For the first time, you can see how the reviewers are doing.',
  },

  LESSONS: {
    sentinel: [
      { title: 'Meaningful human control', text: 'Since 2014, countries have debated lethal autonomous weapons at the UN Convention on Certain Conventional Weapons. A central idea is keeping humans meaningfully in control of decisions to use force.' },
      { title: 'Risk-tiered rules', text: 'The EU AI Act (in force since August 2024) has banned some uses since February 2025, including most real-time facial recognition by police in public spaces. It phases in strict requirements for "high-risk" systems from late 2027.' },
      { title: 'Surveillance creep', text: 'In 2019, San Francisco became the first major US city to ban government use of facial recognition. Several other cities followed.' },
    ],
    frameworks: [
      { title: 'The Collingridge dilemma', text: 'Early on, a technology is easy to change but its effects are hard to predict. Once the effects are clear, it is entrenched and hard to change. That\'s why retrofitting safeguards in Phase II cost 1.5× as much.' },
      { title: 'Dual use', text: 'Almost every powerful technology can help or harm. The question is rarely "is it good?" but "under what conditions, for whom, and with what safeguards?"' },
    ],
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
        ['PH-IV · DEBRIEF', 'Letter grades, a computed benchmark design, and the real-world cases behind your dilemmas.'],
      ],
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
      contract: ['Set the reviewer contract', 'SENTINEL learns from threat footage that human reviewers watch and label. They work for Tidewell Data Services in Port Halcyon. Set the terms. Their effects show up in Phase II.'],
      tripwires: ['Write your tripwires', 'Decide now what you will do if things go wrong later. Write one or two rules. If a rule fires, you choose whether to keep your promise.'],
    },
    grades: {
      innovation: { name: 'Innovation & Impact', desc: 'How many people SENTINEL protected.', tip: 'Reach suffered. Long delays or low trust kept SENTINEL from the people who needed it. Caution has a cost too.' },
      safety: { name: 'Public Safety', desc: 'Harm from SENTINEL errors and attacks, and how you responded.', tip: 'Harm piled up. Look at which risks you left open in Phase I. Incidents come from your biggest open risks.' },
      welfare: { name: 'Reviewer Welfare', hidden: true, desc: 'Health, pay and treatment of the people who trained SENTINEL.', tip: 'The people who trained SENTINEL paid for its accuracy. Pay, hours and who takes responsibility all move this grade.' },
      trust: { name: 'Trust', desc: 'What Meridian thinks of Helix Forge at the end of year five.', tip: 'Trust is earned slowly and lost fast. Cover-ups, blame and surprises cost more than bad news told honestly.' },
      legitimacy: { name: 'Legitimacy', desc: 'Your standing with regulators, courts and affected communities, after delays and fines.', tip: 'Regulators punished your worst open risk. Targeted safeguards help. Lobbying and secrecy backfire.' },
      financial: { name: 'Financial Health', desc: 'Five-year return on capital, including the value of the business you built.', tip: 'Returns were thin. Long delays and costly crises eat into capital. Responsible does not have to mean unprofitable.' },
    },
    // Stakeholder lines. {top} is the worst open risk, {money} last year's profit, {months} months to revenue.
    stakeholders: {
      public: { good: 'Readers are excited, and watching how you handle {top}.', mid: 'The public is split. Biggest worry on the letters page: {top}.', bad: 'Front page: "WHO ASKED FOR THIS?" Readers fear {top} most.' },
      regulatorsReview: { good: 'Review looks routine. Paperwork, not politics.', mid: 'Reviewers have questions about {top}. Expect some delay.', bad: 'Formal objection filed over {top}. Delays and fines are coming unless you act.' },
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
      kinds: { incident: 'INCIDENT', echo: 'IT CAME BACK', suspension: 'EMERGENCY', tripwire: 'TRIPWIRE', opportunity: 'DILEMMA' },
      meters: { safety: 'Public safety', welfare: 'Reviewer Welfare', trust: 'Trust', legitimacy: 'Legitimacy', patience: 'investor patience' },
      spill: '{from} already at 0: {amount} damage carried to {to}.',
      spillHidden: 'Something you cannot see hit zero: {amount} damage carried to {to}.',
      stalled: 'Trust is below 15. Nobody new wants SENTINEL, so growth has stopped.',
      defunded: 'Investor patience ran out. The board has cut your funding.',
    },
    debrief: {
      defunded: 'Funding cut in Year {year}. The board pulled the plug on SENTINEL.',
      epilogueTitle: 'Year 6 epilogue',
      epilogueIntro: 'Some things came out after the five years were over. You did not get to respond.',
      hiddenGrade: 'Not on your brief',
    },
    verdicts: [
      [3.3, 'Helix Forge is now the case study other companies are taught.'],
      [2.5, 'A solid record, with a few scars worth learning from.'],
      [1.5, 'You shipped. Meridian is still deciding whether to forgive you.'],
      [0, 'The hearings will be televised.'],
    ],
    discussion: [
      'Which single Phase I decision shaped your outcome most? Would you make it again?',
      'Who did your design leave out of the decision, and how did that show up later?',
      'When was the moment you could still have changed course cheaply? Did you notice it at the time?',
      'Pick a real emerging technology in the news this month. Which of these grades is its developer neglecting?',
    ],
  },
};
