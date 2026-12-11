// Usage: node tools/shots.mjs: puts every event on screen at 1280px and 390px wide in headless
// Chrome, saves screenshots to /tmp/threshold-shots/events, checks every card is text only with the
// right kind of sound word and a place box, and runs a WCAG AA contrast check on every screen (both
// visual registers), including the decorative sound words.
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep, CONTRAST_CHECK } from './chrome.mjs';

const OUT = '/tmp/threshold-shots/events';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const url = 'file://' + resolve(import.meta.dirname, '..', 'index.html');
const WIDTHS = [1280, 390];
const c = await launch();
await c.send('Page.navigate', { url });
await sleep(1200);

// Build a saved game in the page with `spec` as the current event, then reload.
const stage = (spec) => c.ev(`(() => {
  const E = TH.engine, D = TH.data, spec = ${JSON.stringify(spec)};
  const design = { ...E.emptyDesign(), listened: spec.listened || ['residents', 'league', 'regulators'], listenLocked: true,
    rollout: 'staged', safeguards: ['killswitch'], contract: spec.contract || { pay: 'living', cap: 'six', model: 'standards' },
    tripwires: [{ metric: 'trust', dir: 'below', value: 30, action: 'report' }] };
  const st = { v: 6, phase: spec.phase == null ? 3 : spec.phase, seed: 11, design, pivots: { chosen: [], retrofits: [] }, run: null, player: '', reflections: { lock: spec.words ? 'Listen first, then decide.' : '', night: '', end: '' }, counted: true };
  if (spec.plays) localStorage.setItem('threshold-sim-plays', String(spec.plays));
  if (st.phase >= 3) {
    st.run = E.startRun(st);
    E.beginYear(st);
    for (let g = 0; g < 60 && st.run.year < (spec.year || 1); g++) {
      const ev = E.eventFor(st, st.run.current);
      E.resolveEvent(st, ev.options.findIndex((o) => E.optionAvailable(st, o).ok));
      if (E.advance(st) === 'debrief') break;
    }
    for (const f of spec.flags || []) st.run.flags[f] = 1;
    if (spec.kind) {
      st.run.queue = [{ kind: spec.kind, key: spec.key, ...(spec.extra || {}) }];
      st.run.current.resolved = true;
      E.advance(st);
    }
    if (spec.resolve) {
      const ev = E.eventFor(st, st.run.current);
      E.resolveEvent(st, ev.options.findIndex((o) => E.optionAvailable(st, o).ok));
      st.run.current.deltas = { cash: -20, trust: 3, legitimacy: 2, safety: 0, welfare: 4, patience: -2 };
    }
    if (st.phase === 4) {
      while (E.nextStep(st.run) !== 'debrief') { E.advance(st); const ev = E.eventFor(st, st.run.current); E.resolveEvent(st, ev.options.findIndex((o) => E.optionAvailable(st, o).ok)); }
      E.finishRun(st);
    }
  }
  localStorage.setItem('threshold-sim-v2', JSON.stringify(st));
  location.reload();
  return true;
})()`);

const D = await c.ev('JSON.stringify(TH.data)').then(JSON.parse);
const screens = [
  { name: 'brief', phase: 0 },
  { name: 'design', phase: 1 },
  ...D.ARC.map((a) => ({ name: `arc-${a.id}`, year: a.year, kind: 'arc', key: a.id, quiet: a.register === 'quiet' })),
  { name: 'arc-backlog-resolved', year: 1, kind: 'arc', key: 'backlog', quiet: true, resolve: true },
  { name: 'arc-night-resolved', year: 2, kind: 'arc', key: 'night', quiet: true, resolve: true },
  { name: 'arc-ruling-against', year: 4, kind: 'arc', key: 'ruling', flags: ['double_shifts'], contract: { pay: 'market', cap: 'none', model: 'contractor' } },
  ...D.POOL.map((e) => ({ name: `pool-${e.id}`, year: 3, kind: e.kind, key: e.id })),
  { name: 'pool-ghost-resolved', year: 3, kind: 'incident', key: 'ghost', resolve: true },
  ...Object.keys(D.ECHOES).map((k) => ({ name: `echo-${k}`, year: 4, kind: 'echo', key: k })),
  { name: 'suspension', year: 3, kind: 'suspension', key: 'SUSPENSION', extra: { lost: 120 } },
  { name: 'tripwire', year: 3, kind: 'tripwire', key: 'tripwire-0', extra: { tw: 0, value: 25 } },
  { name: 'amani-strip', year: 1 },
  { name: 'amani-strip-larger', year: 1, listened: ['reviewers', 'league', 'regulators'] },
  { name: 'amani-open', year: 3 },
  { name: 'debrief', phase: 4, year: 5, plays: 1 },
  { name: 'debrief-second-play', phase: 4, year: 5, plays: 2, words: true },
];

const problems = [];
const sfxSeen = new Map();
// Sound words are aria-hidden, so the general check skips them. Large text needs 3:1 against what
// is behind it: the starburst on loud cards, the card on quiet ones. A word passes on its fill, or on
// its ink outline when the outline is at least 1.25px (the outline is the edge of every letter).
const SFX_CONTRAST = `(() => {
  const rgb = (c) => (/rgba?\\(([^)]+)\\)/.exec(c) || [0, '255,255,255'])[1].split(/[\\s,\\/]+/).filter(Boolean).map(Number);
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const v = rgb(c); if (v.length < 4 || v[3] > 0) { if (c !== 'rgba(0, 0, 0, 0)') return v; } } return [255, 255, 255]; };
  return [...document.querySelectorAll('.sfx')].map((el) => {
    const cs = getComputedStyle(el), quiet = el.classList.contains('sfx-quiet');
    const back = quiet ? bgOf(el.parentElement) : rgb(getComputedStyle(el, '::after').backgroundColor);
    const fill = ratio(rgb(cs.color), back), outline = ratio(rgb(cs.webkitTextStrokeColor), back);
    const ok = fill >= 3 || (parseFloat(cs.webkitTextStrokeWidth) >= 1.25 && outline >= 3);
    return { text: el.textContent.trim(), quiet, fill: Math.round(fill * 100) / 100, outline: Math.round(outline * 100) / 100, ok };
  });
})()`;
let checked = 0, files = 0;
for (const sc of screens) {
  await stage(sc);
  await sleep(sc.phase === 4 ? 3200 : 700); // the debrief page turn takes a moment
  for (const w of WIDTHS) {
    await c.viewport(w);
    await sleep(250);
    await c.shot(`${OUT}/${sc.name}-${w}.png`, w);
    files++;
    const res = await c.ev(CONTRAST_CHECK);
    checked += res.checked;
    for (const f of res.fails) problems.push(`${sc.name} @${w}: contrast ${f.ratio} < ${f.need} on ${f.where} "${f.text}"`);
    const pics = await c.ev(`document.querySelectorAll('.panel img, .panel svg').length + [...document.images].filter((i) => i.complete && !i.naturalWidth).length`);
    if (pics) problems.push(`${sc.name} @${w}: ${pics} image(s), drawing(s) or broken image(s) on the page`);
    const words = await c.ev(SFX_CONTRAST);
    for (const x of words) {
      sfxSeen.set(`${x.text} (${x.quiet ? 'quiet' : 'loud'})`, x);
      if (!x.ok) problems.push(`${sc.name} @${w}: sound word "${x.text}" fill ${x.fill}:1, outline ${x.outline}:1 on its backdrop`);
    }
    if (sc.kind || sc.name.startsWith('amani')) {
      const head = await c.ev(`[...document.querySelectorAll('#event, .amani')].map((p) => !!p.querySelector('.place-box') && !!p.querySelector('.sfx')).every(Boolean)`);
      if (!head) problems.push(`${sc.name} @${w}: a card is missing its sound word or place box`);
    }
    if (sc.quiet) {
      const loudWords = await c.ev(`document.querySelectorAll('#event .sfx:not(.sfx-quiet)').length`);
      if (loudWords) problems.push(`${sc.name}: quiet event has a loud sound word`);
      const isQuiet = await c.ev(`!!document.querySelector('#event.quiet')`);
      if (!isQuiet) problems.push(`${sc.name}: not rendered in the quiet style`);
    }
    if (sc.kind && !sc.quiet) {
      const loud = await c.ev(`!!document.querySelector('#event.public .sfx:not(.sfx-quiet)')`);
      if (!loud) problems.push(`${sc.name}: not rendered in the public style with a loud sound word`);
    }
    // Narrow screens: nothing wider than the viewport, and telemetry visible at the top.
    if (w < 600) {
      const overflow = await c.ev(`document.documentElement.scrollWidth`);
      if (overflow > w + 1) problems.push(`${sc.name} @${w}: page is ${overflow}px wide`);
      if (sc.year && !sc.phase && sc.key !== 'night') {
        const bar = await c.ev(`(() => { const b = document.querySelector('.telebar'); return !!b && getComputedStyle(b).display !== 'none' && getComputedStyle(b).position === 'sticky'; })()`);
        if (!bar) problems.push(`${sc.name} @${w}: no sticky telemetry bar`);
      }
    } else if (sc.year && !sc.phase) {
      const hidden = await c.ev(`(() => { const b = document.querySelector('.telebar'); return !b || getComputedStyle(b).display === 'none'; })()`);
      if (!hidden) problems.push(`${sc.name} @${w}: compact telemetry bar shown on a wide screen`);
    }
  }
}

// Keyboard: every option is a focusable button whose accessible text includes its full label.
await stage({ year: 3, kind: 'incident', key: 'hijack' });
await sleep(700);
const kb = await c.ev(`(() => [...document.querySelectorAll('#event .option')].map((b) => ({ tag: b.tagName, tab: b.tabIndex, text: b.innerText.replace(/\\s+/g, ' ').trim(), aria: b.getAttribute('aria-disabled') })))()`);
for (const o of kb) if (o.tag !== 'BUTTON' || o.tab < 0 || o.text.length < 8) problems.push(`option not keyboard-reachable or missing text: ${JSON.stringify(o)}`);
const disabledWhy = kb.filter((o) => o.aria === 'true');
console.log(`Keyboard: ${kb.length} options are focusable buttons${disabledWhy.length ? `; unavailable ones announce why ("${disabledWhy[0].text}")` : ''}`);

console.log(`${files} screenshots in ${OUT} · ${checked} text elements checked for contrast`);
console.log(c.errors.length ? 'JS ERRORS:\n' + c.errors.join('\n') : 'No JS errors');
console.log('Sound words (contrast against their backdrop, large text needs 3:1):');
for (const [k, x] of [...sfxSeen].sort()) console.log(`  ${k.padEnd(34)} fill ${String(x.fill).padStart(5)}:1  outline ${String(x.outline).padStart(5)}:1  ${x.ok ? (x.fill >= 3 ? 'pass' : 'pass by outline') : 'FAIL'}`);
console.log(problems.length ? `PROBLEMS (${problems.length}):\n` + problems.join('\n') : 'No problems: every card is text only, quiet cards have quiet sound words, both styles pass WCAG AA contrast');
if (problems.length || c.errors.length) process.exitCode = 1;
c.close();
