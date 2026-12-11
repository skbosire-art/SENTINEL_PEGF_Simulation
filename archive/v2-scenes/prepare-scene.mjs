// Usage: node tools/prepare-scene.mjs <raw image> <out.webp> [focusX]
// Prepares an illustrated scene for the game, using headless Chrome (no extra installs):
//   1. crops off a cream paper border, if the image has one;
//   2. crops to 16:10 (focusX 0..1 picks which part to keep when trimming width; default 0.5);
//   3. resizes to 1200 x 750 and saves WebP at the best quality that stays under 200 KB.
// Raw files live in assets/scenes/raw/, which is not committed (see .gitignore).
import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { launch, sleep } from './chrome.mjs';

const [src, out, focusArg] = process.argv.slice(2);
if (!src || !out) {
  console.error('Usage: node tools/prepare-scene.mjs <raw image> <out.webp> [focusX]');
  process.exit(1);
}
const focusX = focusArg == null ? 0.5 : Number(focusArg);
const WIDTH = 1200, HEIGHT = 750, MAX_BYTES = 200 * 1024;
const mime = { '.png': 'image/png', '.webp': 'image/webp' }[extname(src).toLowerCase()] || 'image/jpeg';
const b64 = readFileSync(src).toString('base64');

const c = await launch({ port: 9346 });
await c.send('Page.navigate', { url: 'about:blank' });
await sleep(300);
const res = await c.ev(`(async () => {
  const img = new Image();
  img.src = 'data:${mime};base64,${b64}';
  await img.decode();
  const W = img.width, H = img.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H).data;
  // Cream paper: light, warm, low saturation.
  const cream = (i, j) => { const k = (j * W + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2]; return r > 205 && g > 195 && b > 165 && r - b > 8 && r - b < 70 && Math.abs(r - g) < 30; };
  const rowCream = (j) => { let n = 0; for (let i = 0; i < W; i += 2) n += cream(i, j); return n / (W / 2) > 0.6; };
  const colCream = (i) => { let n = 0; for (let j = 0; j < H; j += 2) n += cream(i, j); return n / (H / 2) > 0.6; };
  let top = 0, bottom = H - 1, left = 0, right = W - 1;
  while (top < H / 4 && rowCream(top)) top++;
  while (bottom > H * 3 / 4 && rowCream(bottom)) bottom--;
  while (left < W / 4 && colCream(left)) left++;
  while (right > W * 3 / 4 && colCream(right)) right--;
  const border = { top, bottom: H - 1 - bottom, left, right: W - 1 - right };
  // Trim a few more pixels where a border was found, to lose any anti-aliased edge.
  if (border.top) top += 3; if (border.bottom) bottom -= 3; if (border.left) left += 3; if (border.right) right -= 3;
  let cw = right - left + 1, ch = bottom - top + 1;
  // Crop to 16:10.
  if (cw / ch > 1.6) { const nw = Math.round(ch * 1.6); left += Math.round((cw - nw) * ${focusX}); cw = nw; }
  else if (cw / ch < 1.6) { const nh = Math.round(cw / 1.6); top += Math.round((ch - nh) / 2); ch = nh; }
  const o = document.createElement('canvas'); o.width = ${WIDTH}; o.height = ${HEIGHT};
  const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high';
  ox.drawImage(img, left, top, cw, ch, 0, 0, ${WIDTH}, ${HEIGHT});
  let q = 0.92, url;
  for (; q >= 0.4; q -= 0.04) {
    url = o.toDataURL('image/webp', q);
    if ((url.length - url.indexOf(',') - 1) * 0.75 < ${MAX_BYTES}) break;
  }
  return { W, H, border, crop: { left, top, width: cw, height: ch }, quality: Math.round(q * 100) / 100, url };
})()`);
c.close();
const bytes = Buffer.from(res.url.split(',')[1], 'base64');
writeFileSync(out, bytes);
console.log(`${src} (${res.W}x${res.H}) border ${JSON.stringify(res.border)} crop ${JSON.stringify(res.crop)}`);
console.log(`  -> ${out}: ${WIDTH}x${HEIGHT}, WebP quality ${res.quality}, ${(bytes.length / 1024).toFixed(0)} KB`);
if (bytes.length >= MAX_BYTES) { console.error('  still over 200 KB'); process.exitCode = 1; }
