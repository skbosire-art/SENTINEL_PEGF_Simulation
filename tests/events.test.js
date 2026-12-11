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

check('Every card has a sound word, a place and a time', () => {
  const cards = [...storyEvents, ['SUSPENSION', D.SUSPENSION], ['TRIPWIRES.event', D.TRIPWIRES.event]];
  for (const [id, e] of cards) {
    assert.ok(e.sfx && e.sfx.trim(), `${id}: no sound word`);
    assert.ok(e.place && e.time, `${id}: no place or time`);
    if (e.register !== 'quiet') assert.ok(!e.tone, `${id}: loud cards have no muted tone`);
  }
});

check('Quiet events have a muted sound word and no exclamation marks', () => {
  for (const [id, e] of storyEvents.filter(([, e]) => e.register === 'quiet')) {
    assert.ok(['slate', 'gray', 'pale'].includes(e.tone), `${id}: tone ${e.tone}`);
    assert.ok(!e.sfx.includes('!'), `${id}: "${e.sfx}"`);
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

// ---------- story memory (playtest feedback, Group 2) ----------

check('Year 2 has a different version for each Reviewer Welfare state', () => {
  const night = D.ARC.find((a) => a.id === 'night');
  const texts = new Map();
  for (const [welfare, flags, want] of [[80, [], 'steady'], [50, [], 'tired'], [25, [], 'struggling'], [10, ['amani_gone'], 'gone']]) {
    const s = makeState();
    s.run.year = 2;
    s.run.welfare = welfare;
    for (const f of flags) s.run.flags[f] = 1;
    assert.strictEqual(E.amaniState(s.run), want);
    const i = night.variants.findIndex((v) => E.matches(s, v.if));
    const text = i < 0 ? night.text : night.variants[i].text;
    assert.ok(/calls a reporter/.test(text), `${want}: gives a reason for the call`);
    if (want === 'steady') assert.ok(!/sixth shift|hands that shake/.test(text), 'steady text does not say she is breaking');
    texts.set(want, text);
  }
  assert.strictEqual(new Set(texts.values()).size, 4);
});

check('Amani\'s panel text never repeats from year to year in any state', () => {
  const reachable = { steady: [1, 2, 3, 4, 5], tired: [1, 2, 3, 4, 5], struggling: [1, 2, 3, 4, 5], gone: [2, 3, 4, 5], placed: [3, 4, 5] };
  for (const [st, years] of Object.entries(reachable)) {
    const ys = D.AMANI.states[st].years;
    assert.strictEqual(ys.length, D.YEARS, st);
    const caps = years.map((y) => ys[y - 1].caption);
    assert.strictEqual(new Set(caps).size, caps.length, `${st} repeats a caption`);
    const scenes = years.map((y) => ys[y - 1].scene);
    assert.strictEqual(new Set(scenes).size, scenes.length, `${st} repeats a scene`);
  }
  for (const a of D.AMANI.asides) assert.strictEqual(new Set(Object.values(a.years)).size, Object.keys(a.years).length);
  for (const t of [...Object.values(D.AMANI.states).flatMap((x) => x.years.flatMap((y) => [y.caption, y.scene])), ...D.AMANI.asides.flatMap((a) => Object.values(a.years))]) {
    assert.ok(!t.includes('!'), `no exclamation marks: ${t}`);
  }
});

check('Amani reacts to the NDA, the in-house team, and how you answered her call', () => {
  const aside = (s) => (D.AMANI.asides.find((x) => x.years[s.run.year] && E.matches(s, x.if)) || {}).years?.[s.run.year];
  const s = makeState({ contract: { pay: 'living', cap: 'six', model: 'contractor' } });
  s.run.year = 3;
  assert.strictEqual(aside(s), undefined);
  s.run.flags.met_reviewers = 2;
  assert.ok(/clinic/.test(aside(s)));
  s.run.flags.brought_inhouse = 3;
  assert.ok(/badge says Helix Forge now/.test(aside(s)));
  s.run.flags.nda_reviewers = 2;
  assert.ok(/did not sign/.test(aside(s)));
  const inhouse = makeState({ contract: { pay: 'living', cap: 'six', model: 'inhouse' } });
  inhouse.run.year = 1;
  assert.ok(/whose door/.test(aside(inhouse)));
});

check('Reviewer Welfare cannot run out before Amani\'s Year 2 call, even with the worst contract and double shifts', () => {
  for (let seed = 1; seed < 200; seed++) {
    const s = makeState({ seed, contract: { pay: 'market', cap: 'none', model: 'contractor' }, safeguards: [] });
    E.beginYear(s);
    for (let g = 0; g < 12 && !s.run.amaniCalled; g++) {
      const ev = E.eventFor(s, s.run.current);
      const dbl = ev.options.findIndex((o) => /double shifts/.test(o.label));
      E.resolveEvent(s, dbl >= 0 ? dbl : available(s, ev)[0]);
      assert.ok(s.run.welfare >= 15, `Year ${s.run.year} welfare ${s.run.welfare}`);
      assert.ok(!E.hasFlag(s.run, 'amani_gone'), 'Amani is still there');
      if (E.advance(s) === 'debrief') break;
    }
    if (s.run.amaniCalled) {
      assert.strictEqual(s.run.current.key, 'night');
      assert.notStrictEqual(E.amaniState(s.run), 'gone', 'Amani makes the call herself');
    }
  }
});

check('The Whistleblower never comes in the same year as Amani\'s call', () => {
  for (let g = 0; g < 300; g++) {
    play(randomState(), (s, cur) => {
      if (cur.kind === 'opportunity' && cur.key === 'whistle') assert.notStrictEqual(s.run.year, 2);
      return undefined;
    });
  }
});

// ---------- playtest bugs (Group 3) ----------

check('"Reviewers" only ever means the Port Haven workers, never the regulators', () => {
  const S = D.COPY.stakeholders;
  const texts = [...Object.values(D.LISTEN.groups.regulators), ...Object.values(S.regulators), ...Object.values(S.regulatorsReview)].filter((t) => typeof t === 'string');
  for (const t of texts) assert.ok(!/reviewer/i.test(t), t);
});

check('Lock-in can tell which tripwires would fire straight away', () => {
  const s = makeState();
  const trust = Math.round(E.derive(s.design, E.emptyPivots()).trustStart);
  const design = { ...s.design, tripwires: [{ metric: 'trust', dir: 'below', value: trust + 5, action: 'report' }, { metric: 'trust', dir: 'below', value: Math.max(10, trust - 15), action: 'report' }] };
  const hits = E.trippedAtStart(design);
  assert.strictEqual(hits.length, 1);
  assert.strictEqual(hits[0].value, trust);
  assert.ok(D.TRIPWIRES.atStart.includes('{rule}'));
});

check('Grounding SENTINEL lowers investor patience, and says so', () => {
  assert.ok(D.SUSPENSION.patience < 0);
  const s = makeState({ seed: 3, rollout: 'moonshot', safeguards: [] });
  E.beginYear(s);
  E.resolveEvent(s, 0);
  s.run.legitimacy = 0;
  s.run.yearShown = 0;
  const before = s.run.patience;
  E.advance(s);
  let cur = s.run.current;
  for (let g = 0; g < 4 && cur.kind !== 'suspension'; g++) { E.resolveEvent(s, available(s, E.eventFor(s, cur))[0]); s.run.legitimacy = 0; E.advance(s); cur = s.run.current; }
  assert.strictEqual(cur.kind, 'suspension');
  assert.ok(cur.fallout.patience < 0, `shown as ${cur.fallout.patience}`);
  assert.ok(s.run.patience <= before + D.SUSPENSION.patience + 1e-9 || s.run.patience < before);
});

check('Year 1 never has more than 3 events, even for a reckless start', () => {
  const { STRATEGIES, playGame, seeded } = require('../tools/strategies');
  const rr = seeded(77);
  for (const name of Object.keys(STRATEGIES)) for (let g = 0; g < 80; g++) {
    let n = 0;
    const strat = STRATEGIES[name];
    playGame({ ...strat, choose: (st, cur, ev, r) => { if (st.run.year === 1) n++; return strat.choose(st, cur, ev, r); } }, (rr() * 2 ** 31) | 0, rr);
    assert.ok(n <= D.EVENT_CAP[1], `${name}: ${n} events in Year 1`);
  }
});

check('Every run that launches meets an incident by Year 4, and a careful rule can be tripped', () => {
  const { STRATEGIES, playGame, seeded } = require('../tools/strategies');
  const rr = seeded(78);
  const strat = STRATEGIES.thoughtful;
  let aimed = 0, fired = 0;
  for (let g = 0; g < 60; g++) {
    let hit = false;
    const { state } = playGame({ ...strat, choose: (st, cur, ev, r) => {
      if (cur.aim) {
        aimed++;
        assert.ok(st.run[cur.aim.metric] >= st.run.tripwires[cur.aim.i].value, 'the scare alone does not trip the rule');
        return ev.options.findIndex((o) => o.aimRestore && o.aimRestore[cur.aim.metric] === 0);
      }
      if (cur.kind === 'incident') hit = true;
      return strat.choose(st, cur, ev, r);
    } }, (rr() * 2 ** 31) | 0, rr);
    const inc = state.run.ledger.some((r) => r.kind === 'incident' && r.year <= 4);
    if (12 * 3 - state.run.delay > 0) assert.ok(inc || hit, 'an incident by Year 4');
    if (state.run.tripwires.some((t) => t.fired != null)) fired++;
  }
  assert.ok(aimed > 0, 'the backstop was aimed at a rule');
  assert.strictEqual(fired, aimed, 'the worst response trips the rule every time');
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
