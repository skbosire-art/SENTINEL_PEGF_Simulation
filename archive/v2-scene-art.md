# Scene art and illustrations (removed December 2026)

Removed when every event and Amani card became a text-only comic card: a sound word, a place-and-time
caption box, the title and the story text. Nothing here is loaded by the game. Line numbers refer to the
files as they were just before the removal (on top of commit `a06c4bb`).

## Files in `v2-scenes/`

| File | What it was |
|---|---|
| `amani-steady.webp`, `amani-tired.webp`, `amani-struggling.webp` | The three Google Gemini illustrations for Amani's panel, 1200 x 750 WebP, under 200 KB each. They never shipped in a commit of the live game |
| `prepare-scene.mjs` | Was `tools/prepare-scene.mjs`: crops a cream border, crops to 16:10, resizes and saves WebP under 200 KB with headless Chrome. To run it from here, change its import to `../../tools/chrome.mjs` |
| `raw/` | The original JPEGs. Not committed (see `.gitignore`), so they stay on the author's machine only |

Alt text, word for word:

- steady: "A staff break room late at night: a lunch tray, a cup of tea and a phone glowing on a call, a woman's hand resting on the table."
- tired: "An office at 1:15 a.m.: a woman's hands wrapped around a cold mug of coffee beside a glowing monitor."
- struggling: "An empty office at 3:30 a.m.: a woman in a yellow cardigan sits alone at the only lit desk, her head in her hands."

Debrief credits line, in `COPY.debrief` between `// CREDITS START` and `// CREDITS END` markers (the
real-name check in `tests/playtest.js` skipped lines between them): "Illustrations created with Google Gemini."

## `js/data.js`: the `art` and `image` fields

```js
 283  id: 'backlog', year: 1, register: 'quiet', place: 'Port Haven', time: '6:00 a.m.', art: 'clock',
 284  image: { src: 'assets/scenes/backlog.webp', ready: false, alt: '' }, // see SCENE IMAGES below
 310  id: 'night', year: 2, register: 'quiet', place: 'Port Haven', time: '2:47 a.m.', reveals: 'welfare', art: 'phone',
 311  image: { src: 'assets/scenes/night.webp', ready: false, alt: '' }, // see SCENE IMAGES below
 365  id: 'exit', year: 3, register: 'quiet', place: 'Port Haven', time: '9:30 a.m.', art: 'chair',
 366  image: { src: 'assets/scenes/exit.webp', ready: false, alt: '' }, // see SCENE IMAGES below
 684  art: 'tray', firstPerson: true,
 685  image: {
 686  src: 'assets/scenes/amani-steady.webp', ready: true, band: '50%', time: '11:40 p.m.',
 687  alt: 'A staff break room late at night: a lunch tray, a cup of tea and a phone glowing on a call, a woman\'s hand resting on the table.',
 688  captions: { place: 'top-left', line: 'bottom-left' }, // keeps clear of the phone and tray
 699  art: 'screen', firstPerson: true,
 700  image: {
 701  src: 'assets/scenes/amani-tired.webp', ready: true, band: '55%', time: '1:15 a.m.',
 702  alt: 'An office at 1:15 a.m.: a woman\'s hands wrapped around a cold mug of coffee beside a glowing monitor.',
 703  captions: { place: 'top-left', line: 'bottom-left' }, // keeps clear of the hands and mug
 714  art: 'hands', firstPerson: true,
 715  image: {
 716  src: 'assets/scenes/amani-struggling.webp', ready: true, band: '40%', time: '3:30 a.m.',
 717  alt: 'An empty office at 3:30 a.m.: a woman in a yellow cardigan sits alone at the only lit desk, her head in her hands.',
 718  captions: { place: 'top-left', line: 'bottom-right' }, // keeps clear of the figure at the desk
 729  art: 'chair', firstPerson: false,
 730  image: { src: 'assets/scenes/amani-gone.webp', ready: false, alt: '' }, // no illustration yet
 740  art: 'window', firstPerson: false,
 800  epilogueImage: { src: 'assets/scenes/epilogue.webp', ready: false, alt: '' }, // see SCENE IMAGES above
```

The SCENE IMAGES comment in `AMANI`:

```js
    // SCENE IMAGES. An illustration replaces the line drawing (`art`) wherever `image.ready` is true.
    // To add one: prepare it with `node tools/prepare-scene.mjs <raw> <out.webp>`, save it at `src`,
    // write one plain sentence of `alt`, then set `ready: true`. No code changes needed. If the file
    // fails to load, the panel falls back to `art`.
    //   captions: where Amani's two caption boxes sit on the picture, so they do not cover what matters
    //     place: the place-and-time box ('top-left' or 'top-right')
    //     line:  her line ('bottom-left' or 'bottom-right'); on phones it sits just under the picture
    //   band: which horizontal band shows in the thin strip (Years 1 and 2, reviewers not met):
    //     a CSS object-position from the top, '50%' is the middle
    //   time: the time shown in the place box, to match the picture (otherwise the year's time)
    // One entry per year. First-person states are in Amani's words; gone and placed are told about her.
```

## `js/ui.js`

The line drawings, the illustrated scene, and how `renderPanel` and `amaniPanel` used them:

```js
  // Simple grayscale line drawings for quiet panels: rooms, hands, clocks and screens,
  // never what is on a screen. Decorative: the scene is always described in text too.
  function sceneArt(kind, time) {
    const glow = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" opacity="0.08" stroke="none"/>`;
    const clockHands = (cx, cy, r) => {
      const m = /(\d+):(\d+)/.exec(time || '') || [0, 6, 0];
      const h = (Number(m[1]) % 12) + Number(m[2]) / 60;
      const at = (frac, len) => [cx + len * Math.sin(frac * 2 * Math.PI), cy - len * Math.cos(frac * 2 * Math.PI)].map((v) => v.toFixed(1)).join(' ');
      const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M${at(i / 12, r - 2)} L${at(i / 12, r - 6)}"/>`).join('');
      return `<circle cx="${cx}" cy="${cy}" r="${r}"/>${ticks}<path d="M${cx} ${cy} L${at(h / 12, r * 0.5)}" stroke-width="2.5"/><path d="M${cx} ${cy} L${at(Number(m[2]) / 60, r * 0.78)}"/>`;
    };
    const art = {
      clock: `${clockHands(80, 48, 34)}<path d="M20 96 H140" opacity="0.5"/>`,
      phone: `${glow(84, 46, 30)}<circle cx="70" cy="38" r="14"/><path d="M44 96 C46 70 94 70 96 96"/><rect x="84" y="40" width="12" height="20" rx="2"/><path d="M84 54 C80 56 78 60 80 64"/><path d="M118 20 V96 M118 20 H150" opacity="0.5"/>`,
      screen: `${glow(104, 42, 34)}<rect x="84" y="20" width="48" height="34" rx="2"/><path d="M108 54 V64 M96 64 H120"/><circle cx="60" cy="44" r="13"/><path d="M36 96 C38 70 82 70 84 96"/>${clockHands(24, 22, 11).replace(/stroke-width="2.5"/, 'stroke-width="1.5"')}`,
      hands: `<rect x="22" y="58" width="96" height="24" rx="3"/><path d="M30 66 H110 M30 74 H110" opacity="0.5"/><path d="M40 58 C40 46 58 44 62 56"/><path d="M78 56 C82 44 100 46 100 58"/><path d="M130 52 H148 L145 80 H133 Z"/><path d="M148 58 C156 58 156 70 147 70"/>`,
      chair: `${glow(118, 34, 26)}<rect x="98" y="18" width="40" height="28" rx="2"/><path d="M118 46 V56 M106 56 H130 M90 56 H150"/><path d="M42 30 H70 V62 H42 Z"/><path d="M38 62 H74 M56 62 V80 M42 90 L56 80 L70 90"/>`,
      tray: `<path d="M20 80 H120 L112 90 H28 Z"/><rect x="40" y="62" width="30" height="16" rx="3"/><path d="M88 40 V78 M100 40 V78 M88 40 H100"/><rect x="104" y="48" width="12" height="28" rx="2" transform="rotate(-12 110 62)"/>`,
      window: `<rect x="40" y="12" width="80" height="60" rx="2"/><path d="M80 12 V72 M40 42 H120"/><path d="M46 60 Q54 54 62 60 T78 60 M84 60 Q92 54 100 60 T116 60" opacity="0.6"/><rect x="126" y="40" width="22" height="16" transform="rotate(8 137 48)"/><path d="M20 96 H140" opacity="0.5"/>`,
    }[kind];
    if (!art) return '';
    return `<svg viewBox="0 0 160 100" class="scene-art" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  }

  // One panel component for every event and for Amani. The style comes from `p.register`:
  // public panels are loud (bursts, display type); quiet panels never render a sound effect.
  // An illustrated scene in a comic frame (D.AMANI SCENE IMAGES). `over` puts the place and Amani's
  // line in caption boxes on the picture. If the image fails to load, the line drawing shows instead.
  const readyImage = (img) => (img && img.ready && img.src ? img : null);
  function sceneImage(img, art, time, over) {
    const pos = img.captions || {};
    return `<div class="scene" data-place="${pos.place || 'top-left'}" data-line="${pos.line || 'bottom-left'}" style="--band: ${img.band || '50%'}">
      ${over && over.place ? `<p class="scene-place">${esc(over.place)}</p>` : ''}
      <div class="scene-frame"><img src="${esc(img.src)}" alt="${esc(img.alt || '')}" width="1200" height="750" decoding="async" onerror="this.closest('.scene').classList.add('scene-failed')"></div>
      <div class="scene-fallback quiet-art">${sceneArt(art, time)}</div>
      ${over && over.line ? `<figure class="scene-line"><blockquote>${esc(over.line)}</blockquote><figcaption>${esc(over.who)}</figcaption></figure>` : ''}
    </div>`;
  }

  function renderPanel(p) {
    const id = p.id ? ` id="${p.id}" tabindex="-1"` : '';
    const label = p.id ? ` aria-labelledby="${p.id}-title"` : p.label ? ` aria-label="${esc(p.label)}"` : '';
    const titleId = p.id ? ` id="${p.id}-title"` : '';
    if (p.register === 'quiet') {
      const img = readyImage(p.image);
      const caption = p.caption && !(img && p.over) ? `<figure class="caption-box"><blockquote>${esc(p.caption.text)}</blockquote><figcaption>${esc(p.caption.who)}</figcaption></figure>` : '';
      const picture = img ? sceneImage(img, p.art, p.time, p.over) : p.art && !p.noArt ? `<div class="quiet-art">${sceneArt(p.art, p.time)}</div>` : '';
      return `<section class="panel quiet ${p.cls || ''}${img ? ' has-scene' : ''}"${id}${label}>
        ${p.kicker && !(img && p.over) ? `<p class="quiet-head">${p.kicker}</p>` : ''}
        ${picture}
        ${p.title ? `<h3${titleId}>${p.title}</h3>` : ''}
        ${p.intro || ''}
        ${p.text ? `<p class="lede">${esc(p.text)}</p>` : ''}
        ${caption}
        ${p.body || ''}
      </section>`;
    }

  // Amani's panel. Years 1 and 2: a thin strip at the foot of the page, easy to miss (larger if the
  // player met the reviewers). Once Reviewer Welfare is revealed, a full quiet panel under the event.
  function amaniPanel(run, size) {
    const A = D.AMANI;
    const st = amaniState(run);
    const s = { ...A.states[st], ...amaniYear(run, st) };
    const time = A.times[(run.year - 1) % A.times.length];
    const firstPerson = A.states[st].firstPerson;
    // With an illustration, the place and Amani's line sit in caption boxes on the picture,
    // and the time is the picture's own (its clock), if it has one.
    const img = readyImage(s.image);
    const place = `${D.CONTRACTOR.city}, ${(img && img.time) || time}`;
    if (img && firstPerson) {
      return renderPanel({
        register: 'quiet',
        cls: `amani ${size}`,
        label: place,
        image: img,
        art: s.art,
        time,
        over: { place, line: s.caption, who: A.name },
        intro: run.yearInfo.revealed ? `<p class="amani-reveal">${A.reveal}</p>` : '',
        body: s.aside ? `<p class="amani-aside">${s.aside}</p>` : '',
      });
    }
    return renderPanel({
      register: 'quiet',
      cls: `amani ${size}`,
      label: `${D.CONTRACTOR.city}, ${time}`,
      kicker: `${D.CONTRACTOR.city}, ${time}`,
      art: s.art,
      time,
      noArt: size === 'strip',
      intro: run.yearInfo.revealed ? `<p class="amani-reveal">${A.reveal}</p>` : '',
      caption: firstPerson ? { who: A.name, text: s.caption } : null,
      body: `${firstPerson ? '' : `<p class="amani-caption">${s.caption}</p>`}${s.aside ? `<p class="amani-aside">${s.aside}</p>` : ''}<p class="amani-scene">${s.scene}</p>`,
    });
  }
```

Debrief: `renderPanel({ ..., art: D.AMANI.states[st].art, image: D.AMANI.epilogueImage, ... })`, and at the end of the certificate section `<p class="small muted credits">${B.credits}</p>`.

## `styles.css`

```css
.quiet-art { color: var(--quiet-muted); width: min(300px, 70%); margin: 0 0 1.25rem; }
.scene-art { display: block; width: 100%; height: auto; }
.takeover-panel .quiet-art { width: min(380px, 80%); }
.amani .quiet-art { width: min(180px, 45%); margin-bottom: 0.75rem; }

/* Illustrated scenes (D.AMANI SCENE IMAGES): the comic frame of the loud panels, no filters on top. */
.scene { position: relative; display: flex; flex-direction: column; margin: 0 0 0.9rem; }
.scene-frame { aspect-ratio: 16 / 10; border: var(--line); box-shadow: 4px 4px 0 var(--ink); background: var(--ink); overflow: hidden; }
.scene-frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
.scene-fallback { display: none; }
.scene-place, .scene-line { position: absolute; z-index: 1; margin: 0; background: #fffdf6; color: var(--ink); border: 2px solid var(--ink); }
.scene-place { top: 0.6rem; font-family: var(--mono); font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.5rem; }
.scene[data-place='top-left'] .scene-place { left: 0.6rem; }
.scene[data-place='top-right'] .scene-place { right: 0.9rem; }
.scene-line { bottom: 0.9rem; max-width: 46%; padding: 0.45rem 0.7rem; }
.scene[data-line='bottom-left'] .scene-line { left: 0.6rem; }
.scene[data-line='bottom-right'] .scene-line { right: 0.9rem; }
.scene-line blockquote { margin: 0; font-size: 0.9rem; line-height: 1.4; }
.scene-line figcaption { margin-top: 0.2rem; font-family: var(--mono); font-size: 0.68rem; color: #4a4540; }
/* If the image fails, show the line drawing and let the captions sit in the flow. */
.scene-failed .scene-frame { display: none; }
.scene-failed .scene-fallback { display: block; }
.scene-failed .scene-place, .scene-failed .scene-line { position: static; max-width: none; align-self: flex-start; margin: 0 0 0.5rem; }
/* Phones: Amani's line moves just under the picture so it never covers it. */
@media (max-width: 600px) {
  .scene-line { position: static; max-width: none; margin: -0.4rem 0.6rem 0 0.6rem; }
  .scene-line blockquote { font-size: 0.88rem; }
  .scene-place { font-size: 0.66rem; }
}
/* The thin strip (Years 1 and 2, reviewers not met): a short band from the middle of the picture. */
.amani.strip:not(.larger) .scene { flex-direction: row; flex-wrap: wrap; align-items: baseline; gap: 0.15rem 0.6rem; margin: 0; }
.amani.strip:not(.larger) .scene-frame { order: -1; flex-basis: 100%; aspect-ratio: 8 / 1; border-width: 2px; box-shadow: 2px 2px 0 var(--ink); margin-bottom: 0.35rem; }
.amani.strip:not(.larger) .scene-frame img { object-position: 50% var(--band); }
.amani.strip:not(.larger) .scene-place, .amani.strip:not(.larger) .scene-line { position: static; max-width: none; border: 0; background: none; padding: 0; margin: 0; }
.amani.strip:not(.larger) .scene-place { font-size: 0.7rem; color: var(--quiet-muted); }
.amani.strip:not(.larger) .scene-line blockquote { display: inline; font-size: 0.8rem; }
.amani.strip:not(.larger) .scene-line figcaption, .amani.strip:not(.larger) .scene-fallback { display: none; }
@media (max-width: 600px) { .amani.strip:not(.larger) .scene-frame { aspect-ratio: 5 / 1; } }
.credits { margin: 1rem 0 0; }
```

## Amani's scene lines (removed December 2026)

Short stage directions that sat under Amani's lines, one per year, from `AMANI.states.<state>.years[].scene`
in `js/data.js`. They described a picture, so they went when the cards became text only. Word for word:

- **steady:** Year 1: "A lunch tray. A phone propped against a water bottle." / Year 2: "A car park under one streetlight. A phone, screen up." / Year 3: "A locker door, open. A newspaper clipping taped inside." / Year 4: "Two chairs pulled close at a break table. Two cups of tea." / Year 5: "A glass door. Morning light on the floor."
- **tired:** Year 1: "A face lit blue by a monitor. A clock on the wall." / Year 2: "A car park. A phone held in both hands." / Year 3: "A break room with a new sign on the wall. The chairs are empty." / Year 4: "Curtains drawn against the daylight. An alarm clock set for ten at night." / Year 5: "A notebook with sums in the margin. A pen resting on it."
- **struggling:** Year 1: "Hands resting on a keyboard. An untouched cup." / Year 2: "A car park at night. Hands on a steering wheel." / Year 3: "A dark kitchen. A phone face down on the table." / Year 4: "A birthday card on the counter, still in its envelope." / Year 5: "A folded paper in a coat pocket. A badge clipped beside it."
- **gone:** Year 1: "An empty chair. A screen still glowing." / Year 2: "An empty chair. A screen still glowing." / Year 3: "A desk with a fresh name card. A plant someone keeps watering." / Year 4: "Flour on a counter. An apron on a hook." / Year 5: "An open drawer. A small paper note."
- **placed:** Year 1: "An empty chair. A postcard pinned above the screen." / Year 2: "An empty chair. A postcard pinned above the screen." / Year 3: "An empty chair. A postcard pinned above the screen." / Year 4: "A dark bedroom. An alarm set for seven in the morning." / Year 5: "Dawn over the harbor. Two coffee cups on a windowsill."

`ui.js` rendered each as `<p class="amani-scene">${s.scene}</p>` after her line, styled `.amani-scene { margin: 0.3rem 0 0; font-size: 0.8rem; color: var(--quiet-muted); font-style: italic; }`.
