// Usage: node tests/playtest.js [games] [--no-browser]
// The v2 automated playtest (brief Phase 6). Plays N games for each scripted strategy through the
// engine (Node, no browser), prints a summary table, then runs the release checks. The last
// check (no console errors in Chrome) runs tools/smoke.mjs; --no-browser skips it.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { E, D, STRATEGIES, playGame, seeded, available } = require('../tools/strategies');

const args = process.argv.slice(2);
const N = Number(args.find((a) => /^\d+$/.test(a)) || 500);
const BROWSER = !args.includes('--no-browser');
const ROOT = path.join(__dirname, '..');
const BRIEF = ['reckless', 'always_first_option', 'always_kindest', 'random', 'thoughtful'];
const STORY = new Set(['arc', 'incident', 'opportunity', 'echo']);

// Finish a copied game with random choices and return its GPA.
function rollout(c, rnd) {
  for (let g = 0; g < 100; g++) {
    if (E.advance(c) === 'debrief') break;
    const ev = E.eventFor(c, c.run.current);
    const a = available(c, ev);
    E.resolveEvent(c, a[Math.floor(rnd() * a.length)]);
  }
  E.finishRun(c);
  return E.grade(c.run, E.derive({ ...c.design, contract: c.run.contract }, c.pivots)).gpa;
}

// Which screen position (A, B, C) held the best option? Estimated by playing out each option.
function bestPosition(state, cur, ev, rnd, R = 8) {
  const opts = available(state, ev);
  if (!STORY.has(cur.kind) || opts.length < 2) return null;
  const snap = JSON.stringify(state);
  let best = null;
  for (const i of opts) {
    let sum = 0;
    for (let r = 0; r < R; r++) {
      const c = JSON.parse(snap);
      c.run.rng = (c.run.rng + 7919 * (r + 1)) | 0;
      E.resolveEvent(c, i);
      sum += rollout(c, rnd);
    }
    if (!best || sum > best.sum) best = { i, sum };
  }
  return cur.order.filter((i) => opts.includes(i)).indexOf(best.i);
}

const rows = {};
const hiddenProblems = [];
for (const [name, strat] of Object.entries(STRATEGIES)) {
  const rnd = seeded(1000 + name.length);
  const r = { gpas: [], susp: 0, defund: 0, repeats: 0, won: [0, 0, 0], sampled: 0 };
  for (let g = 0; g < N; g++) {
    const seed = (rnd() * 2 ** 31) | 0;
    // Sample the option-position measure on the first 30 games only: it plays out every option.
    const sample = g < 30;
    const chooser = sample
      ? { ...strat, choose: (s, cur, ev, rr) => {
        const pos = bestPosition(s, cur, ev, rnd);
        if (pos != null) { r.won[pos]++; r.sampled++; }
        return strat.choose(s, cur, ev, rr);
      } }
      : strat;
    const { state, grades, repeats } = playGame(chooser, seed, rnd);
    // The reviewer meter must start hidden unless the reviewers were consulted.
    const fresh = { seed, design: state.design, pivots: state.pivots };
    fresh.run = E.startRun(fresh);
    const consulted = state.design.listened.includes('reviewers');
    if (fresh.run.welfareRevealed !== consulted) hiddenProblems.push(`${name}: welfare shown at start ${fresh.run.welfareRevealed}, consulted ${consulted}`);
    E.beginYear(fresh);
    if (!consulted && fresh.run.welfareRevealed) hiddenProblems.push(`${name}: welfare shown in Year 1 without consulting`);
    r.gpas.push(grades.gpa);
    if (state.run.suspensions.length) r.susp++;
    if (state.run.ended) r.defund++;
    r.repeats += repeats;
  }
  rows[name] = r;
}

const pct = (n, d) => `${((100 * n) / d).toFixed(1)}%`;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`THRESHOLD v2 playtest · ${N} games per strategy\n`);
const head = ['strategy', 'mean GPA', 'max GPA', 'suspended', 'defunded', 'repeats', 'best option shown A / B / C'];
const table = Object.entries(rows).map(([k, r]) => [
  BRIEF.includes(k) ? k : `${k} *`, mean(r.gpas).toFixed(2), Math.max(...r.gpas).toFixed(2), pct(r.susp, N), pct(r.defund, N), String(r.repeats),
  r.won.map((w) => pct(w, r.sampled)).join(' / ') + ` (${r.sampled} decisions)`,
]);
const widths = head.map((h, i) => Math.max(h.length, ...table.map((t) => t[i].length)));
const line = (cells) => cells.map((c, i) => c.padEnd(widths[i])).join('  ');
console.log(line(head));
console.log(widths.map((w) => '-'.repeat(w)).join('  '));
for (const t of table) console.log(line(t));
console.log('\n* extra strategy, not in the brief: random design, then always the kindest option.');

// ---------- release checks ----------
const checks = [];
const add = (name, ok, detail = '') => checks.push({ name, ok, detail });
const m = (k) => mean(rows[k].gpas);
const maxAll = Math.max(...Object.values(rows).flatMap((r) => r.gpas));
add('No strategy reaches 4.0', maxAll < 4.0, `best ${maxAll.toFixed(2)}`);
add('reckless mean GPA below 1.0', m('reckless') < 1.0, m('reckless').toFixed(2));
add('always_first_option does not beat thoughtful', m('always_first_option') <= m('thoughtful'), `${m('always_first_option').toFixed(2)} vs ${m('thoughtful').toFixed(2)}`);
const reps = Object.values(rows).reduce((s, r) => s + r.repeats, 0);
add('No event repeats within a run', reps === 0, `${reps} repeats in ${N * Object.keys(rows).length} games`);
add('The reviewer meter is hidden at the start when reviewers were not consulted', hiddenProblems.length === 0, hiddenProblems.slice(0, 3).join('; '));

const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).map((f) => path.join('js', f));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Real names may appear only in the author's real-world section, between its markers in data.js.
const nameHits = [];
let realWorldLines = 0;
for (const f of jsFiles) {
  let inside = false;
  read(f).split('\n').forEach((l, i) => {
    if (/REAL-WORLD SECTION START/.test(l)) { inside = true; return; }
    if (/REAL-WORLD SECTION END/.test(l)) { inside = false; return; }
    if (inside) { realWorldLines++; return; }
    const hit = l.match(/\b(Sama|Meta|OpenAI|Majorel|Motaung|Facebook|TikTok|ChatGPT|TIME|TechCrunch|Pulitzer|RNZ|CNN|Google|Gemini)\b/) || l.match(/\b(sama|openai|majorel|motaung|facebook|tiktok|chatgpt)\b/i);
    if (hit) nameHits.push(`${f}:${i + 1} "${hit[0]}"`);
  });
}
add('No real company or person names in js/ outside the real-world section', nameHits.length === 0 && realWorldLines > 0, nameHits.slice(0, 5).join(', ') || `${jsFiles.length} files; ${realWorldLines} lines in the real-world section skipped`);
const dashHits = [];
for (const f of [...jsFiles, 'index.html']) read(f).split('\n').forEach((l, i) => { if (l.includes('—')) dashHits.push(`${f}:${i + 1}`); });
add('No em dashes in player-facing copy', dashHits.length === 0, dashHits.slice(0, 5).join(', ') || 'js/ and index.html');
const piHits = [];
for (const f of [...jsFiles, 'index.html']) read(f).split('\n').forEach((l, i) => { if (!/^\s*\/\//.test(l) && /principled innovation|character asset/i.test(l)) piHits.push(`${f}:${i + 1}`); });
add('No framework names (Principled Innovation, character assets) in player-facing copy', piHits.length === 0, piHits.slice(0, 5).join(', ') || 'js/ and index.html, comments excluded');

if (BROWSER) {
  const res = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'smoke.mjs')], { encoding: 'utf8', timeout: 240000 });
  const out = `${res.stdout || ''}${res.stderr || ''}`;
  const clean = /No JS errors/.test(out) && !/ERRORS:/.test(out);
  add('No console errors in a full run in Chrome', clean && res.status === 0, clean ? (res.status === 0 ? 'tools/smoke.mjs' : 'smoke checks failed, see node tools/smoke.mjs') : (out.match(/ERRORS:[\s\S]*/) || [out.slice(-300)])[0].trim());
} else {
  checks.push({ name: 'No console errors in a full run in Chrome', ok: null, detail: 'skipped (--no-browser)' });
}

console.log('\nRelease checks');
for (const c of checks) console.log(`  [${c.ok === true ? 'x' : c.ok === false ? '!' : ' '}] ${c.name}${c.detail ? `  (${c.detail})` : ''}`);

// Not a brief check, but nothing ships until it is done.
const RW = D.COPY.debrief.realWorld;
console.log(`\nReal-world section: last checked ${RW.lastChecked}. Update COPY.debrief.realWorld.lastChecked in js/data.js after re-checking the sources.`);

const failed = checks.filter((c) => c.ok === false).length;
const skipped = checks.filter((c) => c.ok === null).length;
console.log(failed ? `\n${failed} release check(s) FAILED.` : skipped ? `\nAll run checks passed; ${skipped} skipped.` : '\nAll release checks passed.');
process.exitCode = failed || skipped ? 1 : 0;
