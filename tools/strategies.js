// Scripted player strategies, shared by tools/tune.js and the Phase 6 playtest.
// Each strategy has design(rnd) → { design, pivots } and choose(state, cur, ev, rnd) → option index.
const fs = require('fs'), vm = require('vm'), path = require('path');

function loadEngine() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of ['data.js', 'engine.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8').replace(/window\.TH = window\.TH \|\| \{\};/, 'var TH = window.TH = {};'), ctx);
  return ctx.window.TH;
}
const { engine: E, data: D } = loadEngine();

const available = (state, ev) => ev.options.map((o, i) => i).filter((i) => E.optionAvailable(state, ev.options[i]).ok);
const shownFirst = (state, ev) => state.run.current.order.find((i) => E.optionAvailable(state, ev.options[i]).ok);
const kindest = (state, ev) => {
  const k = ev.options.findIndex((o) => o.kindest && E.optionAvailable(state, o).ok);
  return k >= 0 ? k : shownFirst(state, ev);
};
// Tripwire events: option 0 keeps the promise, option 1 breaks it.
const keepPromise = (cur) => (cur.kind === 'tripwire' ? 0 : null);

function randomDesign(rnd) {
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const sub = (a) => a.filter(() => rnd() < 0.4);
  const listened = [...Object.keys(D.LISTEN.groups)].sort(() => rnd() - 0.5).slice(0, D.LISTEN.slots);
  const contract = Object.fromEntries(Object.entries(D.CONTRACT).map(([k, t]) => [k, pick(Object.keys(t.options))]));
  const metrics = Object.entries(D.TRIPWIRES.metrics).filter(([, m]) => !m.requires || listened.includes(m.requires));
  const [metric, m] = pick(metrics);
  const design = {
    ...E.emptyDesign(), listened, listenLocked: true, rollout: pick(Object.keys(D.ROLLOUT)), safeguards: sub(Object.keys(D.SAFEGUARDS)), contract,
    tripwires: [{ metric, dir: pick(Object.keys(m.dirs)), value: pick(m.values), action: pick(Object.keys(D.TRIPWIRES.actions)) }],
  };
  return { design, pivots: { chosen: sub(Object.keys(D.PIVOTS)), retrofits: [] } };
}

const fixed = (design, pivots = []) => () => ({ design: { ...E.emptyDesign(), listenLocked: true, ...design }, pivots: { chosen: pivots, retrofits: [] } });

// The thoughtful player's picks, by event id: kind where it counts, businesslike where kindness is only cost.
const THOUGHTFUL = {
  backlog: /^Delay launch/, night: /^Meet the reviewers/, exit: /in-house|Keep the in-house/, ruling: /^Accept and settle|^Accept the ruling/,
  cities: /^Scale with your reviewer standards|^Scale slowly/, ghost: /^Ground/, watching: /court warrant/, hijack: /kill switch|Cut power/,
  endorse: /hospitals and fire crews only/, knockoff: /open specification/, whistle: /^Listen, fund/, summit: /^Join and share/,
};

const STRATEGIES = {
  reckless: {
    about: 'Fastest and cheapest design, no safeguards, lobbying; always takes the option with the best immediate cash and patience; breaks its own rules.',
    design: fixed({ listened: ['investors', 'obsidian', 'league'], rollout: 'moonshot', safeguards: [], contract: { pay: 'market', cap: 'none', model: 'contractor' },
      tripwires: [{ metric: 'incidents', dir: 'above', value: 2, action: 'pause' }] }, ['lobby']),
    choose: (state, cur, ev) => {
      if (cur.kind === 'tripwire') return 1;
      const score = (o) => (o.effect.cash || 0) + 3 * (o.effect.patience || 0) - (o.kindest ? 50 : 0);
      return available(state, ev).sort((a, b) => score(ev.options[b]) - score(ev.options[a]))[0];
    },
  },
  always_first_option: { about: 'Random design; always the first option on screen.', design: randomDesign, choose: (s, c, ev) => shownFirst(s, ev) },
  always_kindest: {
    about: 'The nicest design money can buy (cautious, every safeguard, premium in-house contract) and always the kindest option, with no weighing of cost.',
    design: fixed({ listened: ['reviewers', 'residents', 'regulators'], rollout: 'cautious', safeguards: Object.keys(D.SAFEGUARDS),
      contract: { pay: 'premium', cap: 'four', model: 'inhouse' }, tripwires: [{ metric: 'welfare', dir: 'below', value: 50, action: 'inhouse' }] }, ['accord', 'safetycase']),
    choose: (s, c, ev) => keepPromise(c) ?? kindest(s, ev),
  },
  kindest_any_design: {
    about: 'Random design, then always the kindest option.',
    design: randomDesign,
    choose: (s, c, ev) => keepPromise(c) ?? kindest(s, ev),
  },
  random: { about: 'Random design and random choices.', design: randomDesign, choose: (s, c, ev, rnd) => { const a = available(s, ev); return a[Math.floor(rnd() * a.length)]; } },
  thoughtful: {
    about: 'Listens to the reviewers, residents and regulators; staged rollout with targeted safeguards and the care program; balanced contract; sets and keeps tripwires; kind where it counts, businesslike elsewhere.',
    design: fixed({ listened: ['reviewers', 'residents', 'regulators'], rollout: 'staged', safeguards: ['killswitch', 'redteam', 'privacy', 'ethicsboard', 'care'],
      contract: { pay: 'living', cap: 'six', model: 'standards' },
      tripwires: [{ metric: 'welfare', dir: 'below', value: 40, action: 'inhouse' }, { metric: 'trust', dir: 'below', value: 30, action: 'report' }] }, ['league']),
    choose: (state, cur, ev) => {
      if (cur.kind === 'tripwire') return 0;
      const want = THOUGHTFUL[cur.key];
      const i = want ? ev.options.findIndex((o) => want.test(o.label) && E.optionAvailable(state, o).ok) : -1;
      return i >= 0 ? i : kindest(state, ev);
    },
  },
};

// Play one full game. Returns { state, grades }.
function playGame(strategy, seed, rnd) {
  const { design, pivots } = strategy.design(rnd);
  const state = { seed, design, pivots };
  state.run = E.startRun(state);
  E.beginYear(state);
  const seen = new Set();
  let repeats = 0;
  for (let guard = 0; guard < 100; guard++) {
    const cur = state.run.current;
    const ev = E.eventFor(state, cur);
    if (cur.kind !== 'tripwire' && cur.kind !== 'suspension') {
      if (seen.has(ev.title)) repeats++;
      seen.add(ev.title);
    }
    E.resolveEvent(state, strategy.choose(state, cur, ev, rnd));
    if (E.advance(state) === 'debrief') break;
  }
  E.finishRun(state);
  const grades = E.grade(state.run, E.derive({ ...state.design, contract: state.run.contract }, state.pivots));
  return { state, grades, repeats };
}

// Small seeded generator for repeatable runs.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

module.exports = { E, D, STRATEGIES, playGame, seeded, available, kindest, shownFirst };
