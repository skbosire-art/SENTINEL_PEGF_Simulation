// Usage: node tests/systems.test.js: checks the v2 Phase 2 and 3 systems through the engine (no browser).
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['data.js', 'engine.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8').replace(/window\.TH = window\.TH \|\| \{\};/, 'var TH = window.TH = {};'), ctx);
const { engine: E, data: D } = ctx.window.TH;

function makeState({ listened = ['residents', 'league', 'regulators'], tripwires = [{ metric: 'trust', dir: 'below', value: 10, action: 'report' }], seed = 7, pivots = [] } = {}) {
  const design = {
    ...E.emptyDesign(), listened, listenLocked: true, rollout: 'staged', safeguards: ['killswitch'],
    contract: { pay: 'living', cap: 'six', model: 'standards' }, tripwires,
  };
  const state = { seed, design, pivots: { chosen: pivots, retrofits: [] } };
  state.run = E.startRun(state);
  return state;
}
// Resolve the current event with the first available option, then move on.
function step(state) {
  const ev = E.eventFor(state, state.run.current);
  E.resolveEvent(state, ev.options.findIndex((o) => E.optionAvailable(state, o).ok));
  return E.advance(state);
}
function playToYear(state, year) {
  E.beginYear(state);
  while (state.run.year < year) if (step(state) === 'debrief') break;
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`ok  ${name}`);
}

check('Reviewer Welfare is hidden until Year 2 when reviewers were not consulted', () => {
  const s = makeState();
  assert.strictEqual(s.run.welfareRevealed, false);
  E.beginYear(s);
  assert.strictEqual(s.run.welfareRevealed, false, 'still hidden in Year 1');
  while (s.run.year < 2) step(s);
  assert.strictEqual(s.run.welfareRevealed, true, 'revealed in Year 2');
  assert.strictEqual(s.run.yearInfo.revealed, true, 'Year 2 announces the reveal');
});

check('Reviewer Welfare is visible from the start when reviewers were consulted', () => {
  const s = makeState({ listened: ['reviewers', 'league', 'regulators'] });
  assert.strictEqual(s.run.welfareRevealed, true);
});

check('The Reviewer Welfare tripwire metric needs the reviewer consultation', () => {
  assert.strictEqual(D.TRIPWIRES.metrics.welfare.requires, 'reviewers');
});

check('A tripwire fires once, and keeping it is recorded with a Legitimacy gain', () => {
  const s = makeState({ tripwires: [{ metric: 'trust', dir: 'below', value: 90, action: 'report' }] });
  E.beginYear(s);
  const legitBefore = s.run.legitimacy;
  step(s); // first decision: Trust starts below 90, so the rule fires
  assert.strictEqual(s.run.current.kind, 'tripwire');
  assert.strictEqual(s.run.tripwires[0].fired, 1);
  E.resolveEvent(s, 0); // keep
  assert.strictEqual(s.run.tripwires[0].outcome, 'kept');
  assert.ok(E.hasFlag(s.run, 'kept_tripwire'));
  assert.ok(s.run.legitimacy > legitBefore - 20, 'keeping pays Legitimacy');
  while (E.advance(s) !== 'debrief') E.resolveEvent(s, 0);
  assert.strictEqual(s.run.ledger.filter((r) => r.kind === 'tripwire').length, 1, 'fires only once');
});

check('Breaking a tripwire costs Trust and sets broke_tripwire', () => {
  const s = makeState({ tripwires: [{ metric: 'trust', dir: 'below', value: 90, action: 'pause' }] });
  E.beginYear(s);
  step(s);
  assert.strictEqual(s.run.current.kind, 'tripwire');
  const trust = s.run.trust;
  E.resolveEvent(s, 1); // break
  assert.strictEqual(s.run.tripwires[0].outcome, 'broken');
  assert.ok(E.hasFlag(s.run, 'broke_tripwire'));
  assert.ok(s.run.trust < trust);
});

check('A secret surfaces about 60% of the time, 1 to 2 years later', () => {
  let surfaced = 0;
  const N = 4000;
  for (let seed = 1; seed <= N; seed++) {
    const s = makeState({ seed });
    E.beginYear(s);
    E.applyEffect(s, { echo: 'quiet_patch' }, []);
    const e = s.run.echoes.find((x) => x.id === 'quiet_patch');
    if (e.surfaceYear != null) {
      surfaced++;
      assert.ok([2, 3].includes(e.surfaceYear), `surfaces in Year 2 or 3, got ${e.surfaceYear}`);
    }
  }
  const rate = surfaced / N;
  assert.ok(rate > 0.56 && rate < 0.64, `surface rate ${rate}`);
});

check('A surfacing secret appears as an event in its year', () => {
  for (let seed = 1; seed < 200; seed++) {
    const s = makeState({ seed });
    E.beginYear(s);
    E.applyEffect(s, { echo: 'quiet_patch' }, []);
    const e = s.run.echoes[0];
    if (e.surfaceYear !== 2) continue;
    while (s.run.year < 2) step(s);
    const kinds = [s.run.current, ...s.run.queue].map((c) => c.key);
    assert.ok(kinds.includes('quiet_patch'), 'quiet_patch is queued in Year 2');
    return;
  }
  assert.fail('no seed surfaced in Year 2');
});

check('A secret made in Year 5 lands in the Year 6 epilogue and costs Trust and Legitimacy', () => {
  for (let seed = 1; seed < 200; seed++) {
    const s = makeState({ seed });
    playToYear(s, 5);
    E.applyEffect(s, { echo: 'nda_whistleblower' }, []);
    const e = s.run.echoes.find((x) => x.id === 'nda_whistleblower');
    if (e.surfaceYear == null) continue;
    while (E.advance(s) !== 'debrief') E.resolveEvent(s, 0);
    const { trust, legitimacy } = s.run;
    E.finishRun(s);
    assert.strictEqual(s.run.epilogue.length, 1);
    assert.ok(s.run.trust <= trust && s.run.legitimacy <= legitimacy);
    E.finishRun(s); // idempotent
    assert.strictEqual(s.run.epilogue.length, 1);
    return;
  }
  assert.fail('no seed surfaced');
});

check('Blaming Captain Valor removes his endorsement and he testifies a year later', () => {
  const s = makeState();
  E.beginYear(s);
  E.applyEffect(s, { echo: 'blamed_valor' }, []);
  assert.strictEqual(s.run.echoes[0].surfaceYear, 2);
  while (E.advance(s) !== 'debrief') {
    // Year 1's pool event was drawn before the blame; in play, blaming Valor is itself the pool event.
    if (s.run.year > 1) assert.notStrictEqual(s.run.current.key, 'endorse', 'no endorsement after blaming Valor');
    E.resolveEvent(s, E.eventFor(s, s.run.current).options.findIndex((o) => E.optionAvailable(s, o).ok));
  }
  assert.ok(s.run.ledger.some((r) => r.event === D.ECHOES.blamed_valor.title));
});

check('Legitimacy at 0 triggers an emergency suspension that wipes the year\'s revenue', () => {
  const s = makeState();
  playToYear(s, 3);
  s.run.legitimacy = 0;
  const cash = s.run.cash;
  const revenue = s.run.yearInfo.revenue;
  // Pick the available option that helps Legitimacy least, so it stays at 0.
  const ev = E.eventFor(s, s.run.current);
  const idx = ev.options.map((o, i) => [o, i]).filter(([o]) => E.optionAvailable(s, o).ok)
    .sort((a, b) => (a[0].effect.legitimacy || 0) - (b[0].effect.legitimacy || 0))[0][1];
  assert.ok((ev.options[idx].effect.legitimacy || 0) <= 0, 'test needs an option that does not raise Legitimacy');
  E.resolveEvent(s, idx);
  assert.strictEqual(s.run.legitimacy, 0);
  assert.strictEqual(JSON.stringify(s.run.suspensions), "[3]");
  assert.ok(Math.abs(s.run.cash - (cash + (ev.options[idx].effect.cash || 0) - revenue)) < 1e-6, 'this year\'s revenue is clawed back');
  E.advance(s);
  const cur = s.run.current;
  assert.strictEqual(cur.kind, 'suspension');
  assert.strictEqual(cur.fallout.lost, revenue);
});

check('Damage at 0 spills over instead of vanishing', () => {
  const s = makeState();
  E.beginYear(s);
  s.run.trust = 2;
  const legit = s.run.legitimacy;
  const notes = [];
  E.applyEffect(s, { trust: -10 }, notes);
  assert.strictEqual(s.run.trust, 0);
  assert.ok(Math.abs(s.run.legitimacy - (legit - 8)) < 1e-9);
  assert.deepStrictEqual(notes.map((n) => [n.from, n.to, n.amount]), [['trust', 'legitimacy', 8]]);
});

check('Spill from hidden Reviewer Welfare is reported without naming it', () => {
  const s = makeState();
  E.beginYear(s);
  s.run.welfare = 1;
  s.run.welfareShield = 0;
  const notes = [];
  E.applyEffect(s, { welfare: -5 }, notes);
  assert.strictEqual(notes[0].hidden, true);
});

check('Trust below 15 stops market growth', () => {
  const s = makeState();
  playToYear(s, 2);
  // Finish Year 2's decisions, then drop Trust just before Year 3 begins.
  for (;;) {
    const ev = E.eventFor(s, s.run.current);
    E.resolveEvent(s, ev.options.findIndex((o) => E.optionAvailable(s, o).ok));
    if (E.nextStep(s.run) !== 'continue') break;
    E.advance(s);
  }
  s.run.trust = 10;
  const adoption = s.run.adoption;
  E.advance(s);
  assert.strictEqual(s.run.year, 3);
  assert.ok(s.run.adoption <= adoption + 1e-9, 'adoption did not grow');
  assert.strictEqual(s.run.yearInfo.stalled, true);
});

check('Investor patience below 0 cuts funding and ends the game', () => {
  const s = makeState();
  playToYear(s, 2);
  s.run.patience = -1;
  step(s);
  assert.strictEqual(s.run.ended, 'defunded');
  assert.strictEqual(E.nextStep(s.run), 'debrief');
});

check('Obsidian intel strengthens red-team testing', () => {
  const base = { ...E.emptyDesign(), rollout: 'staged', safeguards: ['redteam'], contract: { pay: 'market', cap: 'none', model: 'contractor' } };
  const without = E.derive({ ...base, listened: ['residents', 'league', 'regulators'] });
  const withIntel = E.derive({ ...base, listened: ['obsidian', 'league', 'regulators'] });
  assert.ok(withIntel.residual.misuse < without.residual.misuse);
});

console.log(`\n${passed} checks passed`);
