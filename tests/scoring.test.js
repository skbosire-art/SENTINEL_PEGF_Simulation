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

const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
check('The real-world section is the author\'s case, with a date field and linked sources', () => {
  const RW = D.COPY.debrief.realWorld;
  assert.strictEqual(RW.title, 'The real world');
  assert.ok(/^[A-Z][a-z]+ \d{4}$/.test(RW.lastChecked), RW.lastChecked);
  same(RW.columns, ['In the game', 'In real life']);
  same(RW.pairs.map((p) => p.game), ['The Exit', 'The contract terms', 'Listen First', 'Amani goes to the press', 'The Ruling', 'Reviewer Welfare', 'Every City Wants One']);
  same(RW.sections.map((x) => x.title), ['Closer to SENTINEL', 'What the companies say', 'Where it stands', 'The workers organized']);
  assert.ok(RW.sections.find((x) => x.title === 'Where it stands').text.startsWith('As of {lastChecked},'));
  assert.strictEqual(RW.sources.length, 9);
  for (const x of RW.sources) assert.ok(/^https:\/\//.test(x.url), x.url);
  assert.ok(!('placeholder' in RW) && !/TODO\(Sandrah\)/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8')));
  same(D.LESSONS.sentinel.map((l) => l.title), ['Meaningful human control']);
});

check('The reference path is gone and there are exactly the four discussion questions', () => {
  assert.ok(!('referencePath' in E) && !('simulateExpected' in E));
  same(D.COPY.discussion, [
    'Who did SENTINEL depend on that you never saw on the main screen?',
    'When did you decide the reviewers were, or were not, your responsibility?',
    'Which tripwire did you set, and would you keep it again?',
    'When was the moment you could still have changed course cheaply? Did you notice it at the time?',
  ]);
});

check('Debrief copy: blank final reflection, grade timing and the real-world Exit row', () => {
  assert.strictEqual(D.PI.reflect.noneEnd, 'You did not write anything.');
  assert.strictEqual(D.PI.reflect.none, 'You did not write a reason.');
  assert.ok(D.COPY.grades.trust.desc.includes('{when}'));
  assert.strictEqual(D.COPY.gradeWhen.full, 'at the end of year five');
  assert.strictEqual(D.COPY.gradeWhen.defunded, 'when your funding was cut in Year {year}');
  const RW = D.COPY.debrief.realWorld;
  assert.strictEqual(RW.pairs[0].game, 'The Exit');
  assert.ok(RW.pairs[0].real.startsWith('In early 2023, Sama stopped moderating') && RW.pairs[0].real.includes('On April 16, 2026, Sama gave 1,108 Nairobi staff notice of redundancy'));
  const urls = RW.sources.map((s) => s.url);
  assert.ok(urls.includes('https://citizen.digital/article/sama-source-to-fire-1108-employees-after-facebook-parent-meta-ends-nairobi-office-contract-n380870'));
  assert.ok(urls.includes('https://www.the-star.co.ke/business/2026-04-18-shock-redundancy-blow-as-meta-pullout-triggers-1108-job-cuts-at-sama-nairobi-hub'));
});

check('Cards are text only: Amani has a quiet sound word in every state, and no art or images are left', () => {
  const words = { steady: 'CLINK.', tired: 'tap... tap... tap...', struggling: '...', gone: 'CLICK.', placed: 'SHHH...' };
  for (const [k, w] of Object.entries(words)) {
    assert.strictEqual(D.AMANI.states[k].sfx, w, k);
    assert.ok(['slate', 'gray', 'pale'].includes(D.AMANI.states[k].tone), `${k} tone`);
  }
  const ep = Object.fromEntries(Object.entries(D.AMANI.epilogueCards).map(([k, v]) => [k, v.sfx]));
  assert.strictEqual(JSON.stringify(ep), JSON.stringify({ steady: 'SKRRT', tired: 'scritch... scritch...', struggling: '...', gone: '...', placed: '...' }));
  assert.ok(/trains the new reviewers/.test(D.AMANI.epilogue.steady) && Object.keys(D.AMANI.epilogue).every((k) => D.AMANI.epilogueCards[k]), 'SKRRT only where she trains reviewers');
  for (const st of Object.values(D.AMANI.states)) for (const y of st.years) assert.deepStrictEqual(Object.keys(y), ['caption'], 'no scene lines left');
  const quiet = Object.fromEntries(D.ARC.filter((e) => e.register === 'quiet').map((e) => [e.id, e.sfx]));
  assert.strictEqual(JSON.stringify(quiet), JSON.stringify({ backlog: 'TICK... TICK... TICK...', night: 'RING... RING...', exit: 'THUD.' }));
  const found = [];
  const walk = (o, at) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (['art', 'image', 'epilogueImage', 'credits'].includes(k)) found.push(`${at}.${k}`);
      walk(v, `${at}.${k}`);
    }
  };
  walk(D, 'D');
  assert.strictEqual(found.join(', '), '', 'art or image fields left in data.js');
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui.js'), 'utf8');
  assert.ok(!/<svg|<img|sceneArt|assets\/scenes/.test(ui), 'drawings or images left in ui.js');
});

console.log(`\n${passed} checks passed`);
