// Usage: node tools/fuzz.js [games]: plays random full games through the engine and checks invariants.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['data.js', 'engine.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8').replace(/window\.TH = window\.TH \|\| \{\};/, 'var TH = window.TH = {};'), ctx);
const { engine: E, data: D } = ctx.window.TH;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const sub = (a) => a.filter(() => Math.random() < 0.4);
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const METERS = ['safety', 'welfare', 'trust', 'legitimacy'];

function randomTripwire(listened) {
  const metrics = Object.entries(D.TRIPWIRES.metrics).filter(([, m]) => !m.requires || listened.includes(m.requires));
  const [metric, m] = pick(metrics);
  return { metric, dir: pick(Object.keys(m.dirs)), value: pick(m.values), action: pick(Object.keys(D.TRIPWIRES.actions)) };
}

function randomState() {
  const listened = shuffle(Object.keys(D.LISTEN.groups)).slice(0, D.LISTEN.slots);
  const contract = Object.fromEntries(Object.entries(D.CONTRACT).map(([k, t]) => [k, pick(Object.keys(t.options))]));
  const design = { ...E.emptyDesign(), listened, listenLocked: true, rollout: pick(Object.keys(D.ROLLOUT)), safeguards: sub(Object.keys(D.SAFEGUARDS)), contract };
  design.tripwires = Array.from({ length: 1 + (Math.random() < 0.5 ? 1 : 0) }, () => randomTripwire(listened));
  if (!E.isComplete(design)) throw new Error('random design incomplete: ' + E.missing(design));
  const state = { seed: (Math.random() * 2 ** 31) | 0, design, pivots: { chosen: sub(Object.keys(D.PIVOTS)), retrofits: [] } };
  state.pivots.retrofits = sub(Object.keys(D.SAFEGUARDS).filter((s) => !design.safeguards.includes(s)));
  return state;
}

// Play one game; `choose(state, ev)` returns an option index.
function play(state, choose) {
  state.run = E.startRun(state);
  E.beginYear(state);
  const seen = new Set();
  for (let guard = 0; guard < 100; guard++) {
    const cur = state.run.current;
    const ev = E.eventFor(state, cur);
    if (!ev) throw new Error('no event');
    if (cur.kind !== 'tripwire' && cur.kind !== 'suspension') { // floor rules can recur; story events cannot
      if (seen.has(ev.title)) throw new Error('repeated event ' + ev.title);
      seen.add(ev.title);
    }
    E.resolveEvent(state, choose(state, ev));
    if (!cur.resolved) throw new Error('not resolved: ' + ev.title);
    for (const m of METERS) if (!(state.run[m] >= 0 && state.run[m] <= 100)) throw new Error(`meter ${m} out of range: ${state.run[m]}`);
    if (E.advance(state) === 'debrief') break;
  }
  E.finishRun(state);
  return E.grade(state.run, E.derive({ ...state.design, contract: state.run.contract }, state.pivots));
}

const randomChoice = (state, ev) => pick(ev.options.map((o, j) => [o, j]).filter(([o]) => E.optionAvailable(state, o).ok))[1];
// "Always A": the first available option as shown on screen (options are shuffled).
const firstChoice = (state, ev) => state.run.current.order.find((i) => E.optionAvailable(state, ev.options[i]).ok);
// The option tagged `kindest` when available, else always A.
const kindestChoice = (state, ev) => {
  const k = ev.options.findIndex((o) => o.kindest && E.optionAvailable(state, o).ok);
  return k >= 0 ? k : firstChoice(state, ev);
};

const N = Number(process.argv[2] || 3000), kinds = {}, gpas = [];
const stats = { defunded: 0, suspended: 0, tripFired: 0, kept: 0, broken: 0, echoesSurfaced: 0, epilogue: 0, amaniGone: 0, events: 0 };
for (let i = 0; i < N; i++) {
  const state = randomState();
  const g = play(state, (s, ev) => {
    kinds[ev.title] = (kinds[ev.title] || 0) + 1;
    stats.events += 1;
    return randomChoice(s, ev);
  });
  for (const x of g.dims) if (!Number.isFinite(x.score)) throw new Error('NaN score ' + x.id);
  const run = state.run;
  if (!run.ended && !run.ledger.some((r) => r.year === D.YEARS)) throw new Error('run stopped before Year 5 without being defunded');
  if (run.ended) stats.defunded++;
  if (run.suspensions.length) stats.suspended++;
  for (const tw of run.tripwires) {
    if (tw.fired != null) stats.tripFired++;
    if (tw.outcome === 'kept') stats.kept++;
    if (tw.outcome === 'broken') stats.broken++;
  }
  stats.echoesSurfaced += run.ledger.filter((r) => r.kind === 'echo').length;
  stats.epilogue += run.epilogue.length;
  if (E.hasFlag(run, 'amani_gone')) stats.amaniGone++;
  gpas.push(g.gpa);
}
gpas.sort((a, b) => a - b);
const pctOf = (n) => `${((100 * n) / N).toFixed(1)}%`;
console.log(`${N} games OK. GPA p10 ${gpas[N * 0.1 | 0].toFixed(2)} median ${gpas[N / 2 | 0].toFixed(2)} p90 ${gpas[N * 0.9 | 0].toFixed(2)} max ${gpas[N - 1].toFixed(2)}`);
console.log(`defunded ${pctOf(stats.defunded)} · suspended at least once ${pctOf(stats.suspended)} · Amani gone ${pctOf(stats.amaniGone)} · events/game ${(stats.events / N).toFixed(2)}`);
console.log(`tripwires fired ${stats.tripFired} (kept ${stats.kept}, broken ${stats.broken}) · echoes surfaced ${stats.echoesSurfaced} · epilogue entries ${stats.epilogue}`);
console.log('');
console.log(Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join('\n'));

// Fixed strategies, for comparison with random play.
for (const [name, choose] of [['always A (first option on screen)', firstChoice], ['always the kindest option', kindestChoice]]) {
  const g = [];
  for (let i = 0; i < 1000; i++) g.push(play(randomState(), choose).gpa);
  g.sort((a, b) => a - b);
  console.log(`${name}, 1000 games: median GPA ${g[500].toFixed(2)} max ${g[999].toFixed(2)}`);
}
