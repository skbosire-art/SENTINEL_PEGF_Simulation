// Usage: node tools/smoke.mjs: plays one full game in headless Chrome via CDP, saving screenshots to /tmp/threshold-shots.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = '/tmp/threshold-shots';
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const url = 'file://' + resolve(import.meta.dirname, '..', 'index.html');
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=/tmp/thr-chrome', '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(expr + ' → ' + r.result.exceptionDetails.exception?.description); return r.result.result.value; };
const click = (sel) => ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) throw new Error('missing ${sel.replace(/'/g, '')}'); el.click(); return true; })()`);
let n = 0;
const pageText = {};
const grabText = async (name) => { pageText[name] = await ev('document.body.innerText + " " + (document.getElementById("modal-body")?.innerText || "")'); };
const shot = async (name, full = true) => {
  await sleep(250);
  const { result: m } = await send('Page.getLayoutMetrics');
  const h = full ? Math.min(m.cssContentSize.height, 7000) : 1000;
  const { result } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, clip: { x: 0, y: full ? 0 : m.cssVisualViewport.pageY, width: 1440, height: h, scale: full ? 0.6 : 0.8 } });
  writeFileSync(`${OUT}/${String(++n).padStart(2, '0')}-${name}.png`, Buffer.from(result.data, 'base64'));
};

await send('Runtime.enable'); await send('Page.enable');
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT });
await send('Page.navigate', { url }); await sleep(1500);
await ev('localStorage.clear(); location.reload(); true'); await sleep(1500);
await shot('brief'); await grabText('brief');
await click('[data-action=start]');
await grabText('design-initial');
// Listen First: skip the reviewers so we can check Reviewer Welfare stays hidden until Year 2.
for (const g of ['residents', 'league', 'regulators']) await click(`[data-action=listen][data-id=${g}]`);
await shot('listen-chosen', false);
await click('[data-action=hold-meetings]');
await grabText('design-after-listen');
await click('[data-action=pick-rollout][data-id=staged]');
for (const s of ['killswitch', 'redteam', 'privacy']) await click(`[data-action=toggle-sg][data-id=${s}]`);
for (const [term, id] of [['pay', 'living'], ['cap', 'six'], ['model', 'standards']]) await click(`[data-action=pick-term][data-term=${term}][data-id=${id}]`);
await click('[data-action=tw-add]');
await ev(`(() => { const el = document.getElementById('tw-0-action'); el.value = 'report'; el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
const twOptions = await ev(`[...document.querySelectorAll('#tw-0-metric option')].map((o) => o.textContent).join('|')`);
await grabText('design');
await shot('design');
await click('[data-action=lock]'); await shot('lock-modal', false); await grabText('lock-modal');
await click('[data-action=confirm-lock]');
await shot('reflect-lock', false); await grabText('reflect-lock');
await ev(`(() => { const el = document.getElementById('reflect-lock'); el.value = 'I wanted to hear from the people closest to the risk.'; el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
await click('[data-action=reflect-done]');
await click('[data-action=toggle-pivot][data-id=league]');
await click('[data-action=toggle-retro][data-id=care]');
await shot('oversight'); await grabText('oversight');
await click('[data-action=submit-review]'); await shot('review-modal', false); await grabText('review-modal');
await click('[data-action=begin-ops]');
const yearNow = () => ev('JSON.parse(localStorage.getItem("threshold-sim-v2")).run.year');
let steps = 0;
const orders = [];
let firstEvent = null;
const looks = [];
for (; steps < 40; steps++) {
  const y = await yearNow();
  const tag = `y${y}-e${steps}`;
  if (steps === 0) await shot('year1');
  await grabText(tag);
  const look = JSON.parse(await ev(`JSON.stringify((() => { const e = document.getElementById('event'); return {
    kicker: (e.querySelector('.place-box') || {}).textContent, sfx: (e.querySelector('.sfx') || {}).textContent || '', sfxQuiet: !!e.querySelector('.sfx.sfx-quiet'), quiet: e.classList.contains('quiet'),
    pictures: document.querySelectorAll('main img, main svg, .panel img, .panel svg').length, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
    letters: [...e.querySelectorAll('.option .letter')].map((x) => x.textContent).join(''),
    idx: [...e.querySelectorAll('.option')].map((x) => x.dataset.idx).join('') }; })())`));
  if (steps === 0) firstEvent = look;
  looks.push(look);
  orders.push(look.idx);
  await click('.option:not([aria-disabled=true])');
  await grabText(tag + '-resolved');
  if (y === 2 && !pageText.shotY2) { pageText.shotY2 = ''; await shot('year2'); }
  const next = await ev(`(document.querySelector('[data-action=continue],[data-action=next-year],[data-action=to-debrief]') || {}).dataset?.action || ''`);
  if (!next) throw new Error('no next button after ' + tag);
  await click(`[data-action=${next}]`);
  if (next === 'to-debrief') {
    await grabText('y5-reflect-end');
    await click('[data-action=reflect-done]');
    break;
  }
}
await sleep(3500);
await ev(`(() => { const el = document.getElementById('player'); el.value = 'Test Player'; el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
await shot('debrief'); await grabText('debrief');
await click('[data-action=download-cert]'); await sleep(2500); await click('[data-action=export]'); await sleep(2000);
const phase = await ev('JSON.parse(localStorage.getItem("threshold-sim-v2")).phase');
console.log('final phase', phase, '| decisions', steps + 1, '| files:', readdirSync(OUT).join(', '));
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'No JS errors');
const BANNED = /Catalyst|Aetherium|MindLink|A-R-I-R|Anticipate|Stilgoe|Novara|\u2014/;
const hits = Object.entries(pageText).filter(([, t]) => BANNED.test(t)).map(([k, t]) => `${k}: "${t.match(BANNED)[0]}"`);
console.log(hits.length ? 'BANNED TEXT ON SCREEN:\n' + hits.join('\n') : `No banned text on ${Object.keys(pageText).length} screens`);
// Reviewers were skipped: "Reviewer Welfare" must not appear before Year 2 (the debrief may reveal it).
const early = Object.entries(pageText).filter(([k]) => !/^y[2-5]|^debrief/.test(k));
const leaks = early.filter(([, t]) => /reviewer welfare/i.test(t)).map(([k]) => k);
console.log(leaks.length ? 'REVIEWER WELFARE LEAKED ON: ' + leaks.join(', ') : `Reviewer Welfare hidden on ${early.length} screens before Year 2`);
const shownY2 = Object.entries(pageText).some(([k, t]) => /^y2/.test(k) && /reviewer welfare/i.test(t));
console.log(shownY2 ? 'Reviewer Welfare revealed in Year 2' : 'REVIEWER WELFARE NOT SHOWN IN YEAR 2');
console.log('Tripwire measures offered without the reviewer visit:', twOptions);
// Phase 3: the five-year arc, the quiet register and shuffled options.
const arcTitles = JSON.parse(await ev('JSON.stringify(TH.data.ARC.map((a) => a.title))'));
const missingArc = arcTitles.filter((t) => !Object.values(pageText).some((x) => x.includes(t)));
console.log(missingArc.length ? 'ARC EVENTS NOT SHOWN: ' + missingArc.join(', ') : `All ${arcTitles.length} arc events shown`);
const quietOk = firstEvent.quiet && firstEvent.sfxQuiet && firstEvent.sfx === 'TICK... TICK... TICK...' && firstEvent.kicker === 'Port Haven, 6:00 a.m.' && firstEvent.letters === 'ABC';
console.log(quietOk ? `Year 1 opens quietly: "${firstEvent.sfx}" over "${firstEvent.kicker}", options ${firstEvent.letters}` : 'YEAR 1 NOT QUIET: ' + JSON.stringify(firstEvent));
const pictures = looks.reduce((n, l) => n + l.pictures + l.broken, 0);
console.log(pictures ? `PICTURES OR BROKEN IMAGES ON EVENT SCREENS: ${pictures}` : `Text-only cards: no images, drawings or broken images on ${looks.length} event screens`);
const downloads = readdirSync(OUT);
const filesOk = downloads.includes('threshold-certificate.png') && downloads.includes('threshold-results.txt');
console.log(filesOk ? 'Certificate and results downloaded' : 'DOWNLOAD MISSING: ' + downloads.join(', '));
const wordsOk = /I wanted to hear from the people closest to the risk\./.test(pageText.debrief) && /You did not write a reason\./.test(pageText.debrief) && /You did not write anything\./.test(pageText.debrief) && !/\.\.\s*You chose/.test(pageText.debrief);
console.log(wordsOk ? 'Reflections come back in the debrief (written, blank reason, blank final words), no double full stops in the pivotal moments' : 'REFLECTIONS OR PIVOTAL MOMENTS WRONG IN THE DEBRIEF');
const debriefOk = /What your choices showed/.test(pageText.debrief) && !/Principled Innovation/i.test(pageText.debrief) && /ISSUE #5/i.test(pageText.debrief) && /The real world/.test(pageText.debrief) && !/Reference path/i.test(pageText.debrief);
console.log(debriefOk ? 'Debrief has the Issue #5 epilogue, "What your choices showed" and real-world section, and no reference path' : 'DEBRIEF SECTIONS WRONG');
const noteOk = /This simulation includes themes of workplace trauma\. It does not show violent content\./.test(pageText.brief);
console.log(noteOk ? 'Content note shown on the Brief' : 'CONTENT NOTE MISSING FROM THE BRIEF');
const shuffledSeen = orders.some((o) => o.length === 3 && o !== '012');
console.log(shuffledSeen ? `Options shuffled (orders seen: ${[...new Set(orders)].join(' ')})` : 'OPTIONS NEVER SHUFFLED');
const twLeak = /reviewer welfare/i.test(twOptions);
if (pictures || errors.length || hits.length || leaks.length || !shownY2 || twLeak || missingArc.length || !quietOk || !shuffledSeen || !noteOk || !filesOk || !wordsOk || !debriefOk) process.exitCode = 1;
ws.close(); chrome.kill();
