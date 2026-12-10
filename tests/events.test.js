// Usage: node tests/events.test.js: checks the v2 Phase 3 events (the five-year arc, the public
// pool, variants, shuffled options) through the engine, with no browser.
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['data.js', 'engine.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8').replace(/window\.TH = window\.TH \|\| \{\};/, 'var TH = window.TH = {};'), ctx);
const { engine: E, data: D } = ctx.window.TH;

// Seeded Math.random replacement (mulberry32) so this file gives the same answer every run.
let seedJs = 12345;
function rnd() {
  seedJs = (seedJs + 0x6d2b79f5) | 0;
  let t = Math.imul(seedJs ^ (seedJs >>> 15), seedJs | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (a) => a[Math.floor(rnd() * a.length)];
const sub = (a) => a.filter(() => rnd() < 0.4);

function randomState() {
  const listened = [...Object.keys(D.LISTEN.groups)].sort(() => rnd() - 0.5).slice(0, D.LISTEN.slots);
  const contract = Object.fromEntries(Object.entries(D.CONTRACT).map(([k, t]) => [k, pick(Object.keys(t.options))]));
  const design = {
    ...E.emptyDesign(), listened, listenLocked: true, rollout: pick(Object.keys(D.ROLLOUT)), safeguards: sub(Object.keys(D.SAFEGUARDS)), contract,
    tripwires: [{ metric: 'trust', dir: 'below', value: pick([20, 30, 40]), action: pick(Object.keys(D.TRIPWIRES.actions)) }],
  };
  return { seed: (rnd() * 2 ** 31) | 0, design, pivots: { chosen: sub(Object.keys(D.PIVOTS)), retrofits: [] } };
}

function makeState({ contract = { pay: 'living', cap: 'six', model: 'standards' }, safeguards = ['killswitch'], seed = 7, rollout = 'staged' } = {}) {
  const design = { ...E.emptyDesign(), listened: ['residents', 'league', 'regulators'], listenLocked: true, rollout, safeguards, contract, tripwires: [{ metric: 'trust', dir: 'below', value: 1, action: 'report' }] };
  const state = { seed, design, pivots: { chosen: [], retrofits: [] } };
  state.run = E.startRun(state);
  return state;
}

const available = (state, ev) => ev.options.map((o, i) => [o, i]).filter(([o]) => E.optionAvailable(state, o).ok).map(([, i]) => i);
const randomChoice = (state, ev) => pick(available(state, ev));
const STORY = new Set(['arc', 'incident', 'opportunity', 'echo']);

// Play to the end. `onEvent(state, cur, ev)` returns an option index (or undefined for random).
function play(state, onEvent = () => undefined) {
  if (!state.run) {
    state.run = E.startRun(state);
    E.beginYear(state);
  }
  for (let guard = 0; guard < 100; guard++) {
    const cur = state.run.current;
    const ev = E.eventFor(state, cur);
    const idx = onEvent(state, cur, ev);
    E.resolveEvent(state, idx == null ? randomChoice(state, ev) : idx);
    if (E.advance(state) === 'debrief') break;
  }
  E.finishRun(state);
  return E.grade(state.run, E.derive({ ...state.design, contract: state.run.contract }, state.pivots)).gpa;
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`ok  ${name}`);
}

// ---------- the data ----------

const storyEvents = [
  ...D.ARC.map((e) => [`ARC.${e.id}`, e]),
  ...D.POOL.map((e) => [`POOL.${e.id}`, e]),
  ...Object.entries(D.ECHOES).map(([k, e]) => [`ECHOES.${k}`, e]),
];

check('Every story event has three options, a register and exactly one kindest option', () => {
  for (const [id, e] of storyEvents) {
    assert.strictEqual(e.options.length, 3, `${id} has ${e.options.length} options`);
    assert.ok(['public', 'quiet'].includes(e.register), `${id} register`);
    assert.strictEqual(e.options.filter((o) => o.kindest).length, 1, `${id} kindest count`);
  }
});

check('Quiet events have no sound effect and no exclamation marks', () => {
  for (const [id, e] of storyEvents.filter(([, e]) => e.register === 'quiet')) {
    assert.ok(!e.sfx, `${id} has sfx`);
    const texts = [e.title, e.text, ...(e.variants || []).map((v) => v.text)];
    for (const o of e.options) texts.push(o.label, o.outcome, ...(o.variants || []).flatMap((v) => [v.label, v.outcome]));
    for (const t of texts.filter(Boolean)) assert.ok(!t.includes('!'), `${id}: "${t}"`);
  }
});

check('The arc has one event for each year, in order', () => {
  assert.deepStrictEqual(D.ARC.map((a) => a.year).join(), Array.from({ length: D.YEARS }, (_, i) => i + 1).join());
});

const EFFECT_KEYS = new Set(['cash', 'trust', 'legitimacy', 'safety', 'welfare', 'patience', 'adoption', 'potential', 'revMult', 'revenueLoss',
  'setContract', 'residual', 'flag', 'echo', 'delay', 'annual', 'valueMult', 'reachMult', 'cities']);
check('Every effect, condition and echo in the events is one the engine knows', () => {
  const s = makeState();
  E.beginYear(s);
  const effects = [];
  const conds = [];
  for (const [id, e] of storyEvents) {
    conds.push([id, e.when]);
    for (const v of e.variants || []) {
      conds.push([id, v.if]);
      if (v.pre) effects.push([id, v.pre]);
    }
    for (const o of e.options) {
      effects.push([id, o.effect]);
      conds.push([id, o.requires && { ...o.requires }]);
      for (const v of o.variants || []) {
        conds.push([id, v.if]);
        if (v.effect) effects.push([id, v.effect]);
      }
    }
  }
  for (const a of Object.values(D.TRIPWIRES.actions)) effects.push(['TRIPWIRES', a.keep.effect]);
  for (const [id, eff] of effects) {
    for (const k of Object.keys(eff)) assert.ok(EFFECT_KEYS.has(k), `${id}: unknown effect ${k}`);
    if (eff.echo) assert.ok(D.ECHOES[eff.echo], `${id}: unknown echo ${eff.echo}`);
    if (eff.setContract) for (const [k, v] of Object.entries(eff.setContract)) assert.ok(D.CONTRACT[k].options[v], `${id}: bad contract ${k}=${v}`);
  }
  for (const [id, c] of conds) {
    try {
      E.matches(s, c);
    } catch (err) {
      assert.fail(`${id}: ${err.message}`);
    }
  }
});

// ---------- the year structure ----------

check('200 random games: no story event repeats, arc events land in their year, incidents only after launch', () => {
  for (let g = 0; g < 200; g++) {
    const state = randomState();
    const seen = new Set();
    play(state, (s, cur, ev) => {
      if (STORY.has(cur.kind)) {
        assert.ok(!seen.has(ev.title), `repeated ${ev.title}`);
        seen.add(ev.title);
      }
      if (cur.kind === 'arc') assert.strictEqual(D.ARC.find((a) => a.id === cur.key).year, s.run.year, `${ev.title} in Year ${s.run.year}`);
      if (cur.kind === 'incident') assert.ok(12 * s.run.year - s.run.delay > 0, `${ev.title} before launch (Year ${s.run.year}, launch month ${s.run.delay})`);
      // Nothing happens before the choice on arc events (unless they say so) or dilemmas.
      if (cur.kind === 'opportunity' || (cur.kind === 'arc' && !ev.pre)) assert.strictEqual(cur.fallout, null, `${ev.title} fallout before choice`);
      return undefined;
    });
    if (!state.run.ended) {
      const arcRows = state.run.ledger.filter((r) => r.kind === 'arc');
      assert.deepStrictEqual(arcRows.map((r) => r.event).join('|'), D.ARC.map((a) => a.title).join('|'));
    }
  }
});

check('Choosing "Delay launch" in Year 1 cannot let an incident fire before launch that year', () => {
  for (let seed = 1; seed < 300; seed++) {
    const s = makeState({ seed, rollout: 'moonshot', safeguards: [] });
    E.beginYear(s);
    const delay = s.run.delay;
    const ev = E.eventFor(s, s.run.current);
    E.resolveEvent(s, ev.options.findIndex((o) => /^Delay launch/.test(o.label)));
    assert.strictEqual(s.run.delay, delay + 4);
    if (12 - s.run.delay <= 0) {
      const next = s.run.queue[0];
      assert.ok(!next || next.kind !== 'incident', 'no incident before launch');
    }
  }
});

check('Option order is shuffled, and labels stay fixed after the choice', () => {
  const firsts = new Set();
  for (let seed = 1; seed < 40; seed++) {
    const s = makeState({ seed });
    E.beginYear(s);
    const cur = s.run.current;
    assert.deepStrictEqual([...cur.order].sort().join(), '0,1,2');
    firsts.add(cur.order[0]);
    const before = E.eventFor(s, cur).options.map((o) => o.label).join('|');
    E.resolveEvent(s, cur.order[0]);
    assert.strictEqual(E.eventFor(s, s.run.current).options.map((o) => o.label).join('|'), before);
  }
  assert.strictEqual(firsts.size, 3, 'every option is sometimes shown first');
});

// ---------- variants and the ruling ----------

check('The Backlog mentions your footage cap only if you set one', () => {
  for (const [cap, expect] of [['six', true], ['none', false]]) {
    const s = makeState({ contract: { pay: 'living', cap, model: 'standards' } });
    E.beginYear(s);
    const labels = E.eventFor(s, s.run.current).options.map((o) => o.label).join('|');
    assert.strictEqual(/footage cap/.test(labels), expect, `cap ${cap}`);
  }
});

check('The tribunal ruling follows the employment model and what you did', () => {
  const cases = [
    [{ pay: 'market', cap: 'none', model: 'inhouse' }, [], 'inhouse'],
    [{ pay: 'market', cap: 'none', model: 'contractor' }, ['double_shifts'], 'against'],
    [{ pay: 'living', cap: 'six', model: 'standards' }, ['ignored_reviewers'], 'against'],
    [{ pay: 'living', cap: 'six', model: 'standards' }, [], 'standards'],
    [{ pay: 'market', cap: 'none', model: 'contractor' }, [], 'cleared'],
  ];
  for (const [contract, flags, ruling] of cases) {
    const s = makeState({ contract });
    for (const f of flags) s.run.flags[f] = 1;
    assert.strictEqual(E.rulingFor(s.run), ruling, JSON.stringify([contract, flags]));
  }
});

check('A ruling against you hits Legitimacy and Trust before you choose', () => {
  const s = makeState({ contract: { pay: 'market', cap: 'none', model: 'contractor' } });
  E.beginYear(s);
  s.run.flags.double_shifts = 1;
  while (s.run.year < 4) {
    const ev = E.eventFor(s, s.run.current);
    // Keep the contractor model so the ruling stays "against".
    const keep = ev.options.findIndex((o) => !(o.effect.setContract && o.effect.setContract.model === 'inhouse') && E.optionAvailable(s, o).ok);
    E.resolveEvent(s, keep);
    E.advance(s);
  }
  const cur = s.run.current;
  assert.strictEqual(cur.key, 'ruling');
  const ev = E.eventFor(s, cur);
  assert.ok(/real employer/.test(ev.text));
  assert.ok(cur.fallout.legitimacy > 0 && cur.fallout.trust > 0, 'pre-choice hit');
  assert.ok(ev.options.some((o) => o.label === 'Appeal'));
});

check('Bringing the team in-house in Year 3 changes the contract for the rest of the game', () => {
  const s = makeState({ contract: { pay: 'market', cap: 'none', model: 'contractor' } });
  E.beginYear(s);
  while (s.run.year < 3) {
    E.resolveEvent(s, 0);
    E.advance(s);
  }
  assert.strictEqual(s.run.current.key, 'exit');
  const ev = E.eventFor(s, s.run.current);
  E.resolveEvent(s, ev.options.findIndex((o) => o.label === 'Bring the team in-house'));
  assert.strictEqual(s.run.contract.model, 'inhouse');
  assert.ok(E.hasFlag(s.run, 'kept_team') && !E.hasFlag(s.run, 'amani_gone'));
});

// ---------- the "best option" test (v2 brief 3.4) ----------

// For each story event in 150 games, estimate each option's final GPA by playing the rest of the game many
// times at random from a copy of the state. The best option should be shown first only about a
// third of the time, so the position is no clue.
check('The best option is shown first 30 to 40% of the time', () => {
  const ROLLOUTS = 12;
  let total = 0, first = 0, kindestBest = 0;
  for (let g = 0; g < 150; g++) {
    play(randomState(), (s, cur, ev) => {
      if (!STORY.has(cur.kind)) return undefined;
      const opts = available(s, ev);
      if (opts.length < 2) return undefined;
      const snapshot = JSON.stringify(s);
      let best = null;
      for (const i of opts) {
        let sumGpa = 0;
        for (let r = 0; r < ROLLOUTS; r++) {
          const c = JSON.parse(snapshot);
          c.run.rng = (c.run.rng + 7919 * (r + 1)) | 0; // a different future each time
          E.resolveEvent(c, i);
          sumGpa += E.advance(c) === 'debrief' ? (E.finishRun(c), E.grade(c.run, E.derive({ ...c.design, contract: c.run.contract }, c.pivots)).gpa) : play(c);
        }
        if (!best || sumGpa > best.v) best = { i, v: sumGpa };
      }
      total++;
      if (cur.order.filter((i) => opts.includes(i))[0] === best.i) first++;
      if (ev.options[best.i].kindest) kindestBest++;
      return undefined;
    });
  }
  const share = first / total;
  console.log(`    best option shown first: ${(100 * share).toFixed(1)}% of ${total} decisions · best is the kindest: ${(100 * kindestBest / total).toFixed(1)}%`);
  assert.ok(share >= 0.3 && share <= 0.4, `share ${share}`);
});

console.log(`\n${passed} checks passed`);
