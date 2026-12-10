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

  // The people who label SENTINEL's training footage. Contract terms arrive in Phase 2;
  // until then Reviewer Welfare starts from this placeholder and stays hidden.
  REVIEW_SITE: { city: 'Port Halcyon' },
  REVIEWERS: { welfareStart: 45 },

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
      cost: 60, trust: -12, delayRelief: 0.4, flag: 'lobbied',
    },
  },
  RETROFIT: { costMult: 1.5, months: 3 },

  STAKEHOLDERS: [
    { id: 'public', name: 'The Daily Clarion', role: 'Public opinion', initials: 'DC' },
    { id: 'regulators', name: 'Global Oversight Accord', role: 'Regulators', initials: 'GOA' },
    { id: 'heroes', name: 'The Vanguard League', role: 'Heroes', initials: 'VL' },
    { id: 'investors', name: 'Helix Forge Board', role: 'Investors', initials: 'HF' },
    { id: 'communities', name: 'Affected Communities', role: 'Residents & workers', initials: 'AC' },
    { id: 'rivals', name: 'Obsidian Syndicate', role: 'Villains (threat level)', initials: 'OS' },
  ],

  // Incident events, keyed by concern. Effects:
  //   cash/trust/legitimacy/safety/welfare: additive · adoption: fractional change · potential/revMult: multiplier
  //   residual: { concern|all|top: multiplier } · flag: string
  EVENTS: {
    safety: {
      title: 'Ghost in the Grid', sfx: 'KRAKOOM!', severity: 2,
      text: 'SENTINEL misreads the Founders\' Day parade as a riot and drops containment fields on the crowd. Forty people are injured. Captain Valor is filmed tearing a field open with his bare hands.',
      options: [
        { label: 'Ground SENTINEL city-wide for an independent investigation', effect: { adoption: -0.2, cash: -60, trust: 4, legitimacy: 8, residual: { safety: 0.75 }, safety: 4 }, outcome: 'Costly and embarrassing. But the fix is real, and regulators notice.' },
        { label: 'Push a quiet patch and keep it running', effect: { cash: -10, trust: -4, flag: 'coverup' }, outcome: 'The system stays online. Someone on your team is keeping notes.' },
        { label: 'Blame Captain Valor for interfering', effect: { trust: -10, legitimacy: -5, safety: -3 }, outcome: 'The footage says otherwise. Nobody believes you.' },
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
        { label: 'Sell anonymized movement data to insurers', effect: { cash: 120, trust: -15, legitimacy: -16, residual: { privacy: 1.2 } }, outcome: 'Profitable. Then a journalist re-identifies a city councillor from your "anonymous" data.' },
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
        { label: 'Slash prices to win the race', effect: { revMult: 0.85, adoption: 0.12 }, outcome: 'Market share holds. Margins don\'t.' },
      ],
    },
    {
      id: 'whistle', title: 'The Whistleblower', sfx: 'PSST...',
      text: 'A senior engineer files an internal report. A known flaw is being ignored to hit launch targets.',
      options: [
        { label: 'Listen, fund the fix, and protect the engineer', effect: { cash: -30, residual: { top: 0.8 }, trust: 3, safety: 2 }, outcome: 'The flaw is fixed before anyone gets hurt. Your culture gets a little braver.' },
        { label: 'Offer a severance package with an NDA', effect: { trust: -3, flag: 'coverup' }, outcome: 'Problem solved. Or postponed.' },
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

  SCANDAL: {
    title: 'The Clarion Exposé', sfx: 'SCANDAL!', severity: 2,
    text: 'The Daily Clarion publishes internal documents showing Helix Forge knew more than it said. Your phone will not stop ringing.',
    options: [
      { label: 'Full apology and an independent audit', effect: { cash: -60, trust: -6, legitimacy: -4 }, outcome: 'It hurts. But the story ends this week instead of next year.' },
      { label: 'Deny everything', effect: { trust: -20, legitimacy: -15 }, outcome: 'A second batch of documents drops the following morning.' },
    ],
  },
  LOBBY_SCANDAL: {
    title: 'Fast-Track Files', sfx: 'LEAKED!', severity: 1,
    text: 'Leaked emails reveal how your lobbyists pressured regulators to rush your approval.',
    options: [
      { label: 'Cut ties with the lobbying firm and testify publicly', effect: { cash: -20, trust: -4, legitimacy: 2 }, outcome: 'A rough hearing, but you come out the other side.' },
      { label: 'Say nothing', effect: { trust: -12, legitimacy: -12 }, outcome: 'The silence becomes the story.' },
    ],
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
        ['PH-I · DESIGN', 'Set how fast SENTINEL rolls out and which safeguards you build in. It launches in Meridian City, licensed to the city.'],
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
      lede: 'SENTINEL launches in <b>Meridian City</b>, licensed to the city. Your rollout speed is <b>permanent</b> once locked. Safeguards can be added later, but at 1.5× the cost and with rework delays.',
      rollout: ['Set your rollout speed', 'Speed multiplies every risk. Caution costs time.'],
      safeguards: ['Build in safeguards', 'Choose any number. Each one targets specific risks. Some effects only show up later.'],
    },
    grades: {
      innovation: { name: 'Innovation & Impact', desc: 'How many people SENTINEL protected.', tip: 'Reach suffered. Long delays or low trust kept SENTINEL from the people who needed it. Caution has a cost too.' },
      safety: { name: 'Public Safety', desc: 'Harm from SENTINEL errors and attacks, and how you responded.', tip: 'Harm piled up. Look at which risks you left open in Phase I. Incidents come from your biggest open risks.' },
      trust: { name: 'Trust', desc: 'What Meridian thinks of Helix Forge at the end of year five.', tip: 'Trust is earned slowly and lost fast. Cover-ups, blame and surprises cost more than bad news told honestly.' },
      legitimacy: { name: 'Legitimacy', desc: 'Your standing with regulators, courts and affected communities, after delays and fines.', tip: 'Regulators punished your worst open risk. Targeted safeguards help. Lobbying and secrecy backfire.' },
      financial: { name: 'Financial Health', desc: 'Five-year return on capital, including the value of the business you built.', tip: 'Returns were thin. Long delays and costly crises eat into capital. Responsible does not have to mean unprofitable.' },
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
