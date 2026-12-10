// Usage: node tests/scoring.test.js: checks the v2 Phase 5 grades, tuning targets, strong paths and PI map.
const fs = require('fs'), path = require('path'), assert = require('assert');
const { E, D, STRATEGIES, playGame, seeded } = require('../tools/strategies');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`ok  ${name}`);
}
const meanGpa = (strategy, n, seed = 1) => {
  const rnd = seeded(seed);
  let sum = 0, max = 0;
  for (let i = 0; i < n; i++) {
    const g = playGame(strategy, (rnd() * 2 ** 31) | 0, rnd).grades.gpa;
    sum += g;
    max = Math.max(max, g);
  }
  return { mean: sum / n, max };
};

check('Grades are the four meters plus Business', () => {
  assert.strictEqual(Object.keys(D.COPY.grades).join(), 'safety,welfare,trust,legitimacy,business');
});

const N = 150;
const res = Object.fromEntries(Object.entries(STRATEGIES).map(([k, s]) => [k, meanGpa(s, N)]));
console.log('    ' + Object.entries(res).map(([k, r]) => `${k} ${r.mean.toFixed(2)} (max ${r.max.toFixed(2)})`).join(' · '));

check('Reckless play averages below 1.0', () => assert.ok(res.reckless.mean < 1.0));
check('Always the kindest option averages 2.0 to 2.8', () => assert.ok(res.always_kindest.mean >= 2.0 && res.always_kindest.mean <= 2.8));
check('Thoughtful play averages 3.0 to 3.6', () => assert.ok(res.thoughtful.mean >= 3.0 && res.thoughtful.mean <= 3.6));
check('Always the first option does not beat thoughtful play', () => assert.ok(res.always_first_option.mean < res.thoughtful.mean));
check('No strategy reaches 4.0', () => assert.ok(Object.values(res).every((r) => r.max < 4.0)));

check('Each strong path scores at least 3.0 when played thoughtfully', () => {
  for (const sp of D.STRONG_PATHS) {
    const strat = { ...STRATEGIES.thoughtful, design: () => ({
      design: { ...E.emptyDesign(), listenLocked: true, ...sp.design, tripwires: STRATEGIES.thoughtful.design().design.tripwires.filter((tw) => tw.metric !== 'welfare' || sp.design.listened.includes('reviewers')) },
      pivots: { chosen: ['league'], retrofits: [] } }) };
    const r = meanGpa(strat, 60, 3);
    assert.ok(r.mean >= 3.0, `${sp.title}: ${r.mean.toFixed(2)}`);
  }
});

check('The three strong paths are different designs', () => {
  const keys = D.STRONG_PATHS.map((sp) => JSON.stringify([sp.design.rollout, sp.design.contract]));
  assert.strictEqual(new Set(keys).size, 3);
});

check('Months before launch cost Public Safety, and pre-launch years earn no clean-year bonus', () => {
  const { state } = playGame(STRATEGIES.always_kindest, 1, seeded(1));
  assert.ok(state.run.ledger.length > 0);
  const s = { seed: 1, design: STRATEGIES.always_kindest.design().design, pivots: { chosen: [], retrofits: [] } };
  s.run = E.startRun(s);
  E.beginYear(s);
  assert.strictEqual(s.run.yearInfo.active, 0);
  assert.ok(s.run.safety < 100 && s.run.yearInfo.unprotected === D.PROTECTION.gapPerYear);
  const trust = s.run.trust;
  s.run.queue = [{ kind: 'opportunity', key: 'summit' }];
  E.advance(s);
  assert.strictEqual(s.run.trust, trust, 'no clean-year Trust before launch');
});

check('PI values map to exactly one quadrant each, and every tag uses a known value', () => {
  const all = D.PI.quadrants.flatMap((q) => q.values);
  assert.strictEqual(all.length, new Set(all).size);
  assert.deepStrictEqual([...all].sort().join(), Object.keys(D.PI.values).sort().join());
  const tags = [];
  for (const e of [...D.ARC, ...D.POOL, ...Object.values(D.ECHOES), D.SUSPENSION])
    for (const o of e.options) for (const x of [o, ...(o.variants || [])]) if (x.pi) tags.push(x.pi);
  for (const r of D.PI.design) tags.push(r);
  for (const t of tags) for (const v of [...(t.shows || []), ...(t.skips || [])]) assert.ok(D.PI.values[v], `unknown value ${v}`);
  for (const e of D.ARC) assert.ok(e.options.every((o) => o.pi), `every Year ${e.year} option is on the PI map`);
});

check('Skipping the reviewers shows up as Perspective taking skipped', () => {
  const { state } = playGame(STRATEGIES.reckless, 2, seeded(2));
  const m = E.piMoments(state).find((x) => x.where === 'Listen First' && x.skips.includes('perspective'));
  assert.ok(m, 'Listen First moment');
  const broke = E.piMoments(state).filter((x) => x.where === 'Tripwire' && x.skips.includes('honesty'));
  assert.ok(state.run.tripwires.some((tw) => tw.outcome === 'broken') === (broke.length > 0));
});

check('The real-world section is a marked placeholder, not written text', () => {
  const RW = D.COPY.debrief.realWorld;
  assert.strictEqual(RW.paragraphs.length, 0);
  assert.ok(/TODO\(Sandrah\): write and fact-check before release/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8')));
});

check('The reference path is gone and the new discussion questions are in', () => {
  assert.ok(!('referencePath' in E) && !('simulateExpected' in E));
  for (const q of ['Who did SENTINEL depend on that you never saw on the main screen?', 'When did you decide the reviewers were, or were not, your responsibility?', 'Which tripwire did you set, and would you keep it again?'])
    assert.ok(D.COPY.discussion.includes(q), q);
});

console.log(`\n${passed} checks passed`);
