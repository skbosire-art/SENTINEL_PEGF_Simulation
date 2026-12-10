// Usage: node tools/tune.js [games]: plays each scripted strategy and compares GPAs with the brief's targets (v2 5.1).
const { STRATEGIES, playGame, seeded } = require('./strategies');
const N = Number(process.argv[2] || 400);
const TARGETS = { reckless: [0, 1.0], always_kindest: [2.0, 2.8], kindest_any_design: [2.0, 2.8], thoughtful: [3.0, 3.6] };
const rows = [];
for (const [name, strat] of Object.entries(STRATEGIES)) {
  const rnd = seeded(name.length * 7919);
  const g = [], dims = {};
  let susp = 0, defund = 0;
  for (let i = 0; i < N; i++) {
    const { state, grades } = playGame(strat, (rnd() * 2 ** 31) | 0, rnd);
    g.push(grades.gpa);
    for (const d of grades.dims) (dims[d.id] = dims[d.id] || []).push(d.score);
    if (state.run.suspensions.length) susp++;
    if (state.run.ended) defund++;
  }
  g.sort((a, b) => a - b);
  const mean = g.reduce((a, b) => a + b, 0) / N;
  const t = TARGETS[name];
  const ok = t ? (mean >= t[0] && mean <= t[1] ? 'ok' : 'MISS') : '';
  const avg = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / N)]));
  rows.push([name, mean.toFixed(2), g[N / 2 | 0].toFixed(2), g[N - 1].toFixed(2), `${Math.round(100 * susp / N)}%`, `${Math.round(100 * defund / N)}%`, t ? `${t[0]}-${t[1]} ${ok}` : '', JSON.stringify(avg)]);
}
console.log(['strategy', 'mean', 'median', 'max', 'susp', 'defund', 'target', 'mean scores'].join('\t'));
for (const r of rows) console.log(r.join('\t'));
const max = Math.max(...rows.map((r) => Number(r[3])));
console.log(max >= 4 ? 'A STRATEGY REACHED 4.0' : `No strategy reached 4.0 (max ${max.toFixed(2)})`);
