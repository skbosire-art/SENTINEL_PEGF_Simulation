// THRESHOLD rendering and interaction. State is a single plain object saved to
// localStorage after every action; views are re-rendered from it.
(function () {
  const D = TH.data;
  const E = TH.engine;
  const C = D.COPY;
  const KEY = 'threshold-sim-v2';
  const STATE_VERSION = 6;

  const $ = (s) => document.querySelector(s);
  const main = $('#main');
  const side = $('#sidebar');
  const tracker = $('#tracker');
  const modal = $('#modal');
  const modalBody = $('#modal-body');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (m) => {
    const a = Math.abs(m);
    const s = a >= 1000 ? `$${(a / 1000).toFixed(2)}B` : `$${Math.round(a)}M`;
    return m < 0 ? `−${s}` : s;
  };
  const pct = (x) => `${Math.round(x * 100)}%`;
  const signed = (n, f = (v) => Math.round(v)) => (n >= 0 ? `+${f(n)}` : `−${f(-n)}`);
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
  const concern = (id) => D.CONCERNS.find((c) => c.id === id);
  const tone = (v, good = 65, mid = 40) => (v >= good ? 'good' : v >= mid ? 'mid' : 'bad');
  const GRADES = C.grades;
  const GROUPS = D.LISTEN.groups;
  const METER_NAMES = C.rollout.meters;

  const PHASES = [['000', 'Brief'], ['PH-I', 'Design'], ['PH-II', 'Oversight'], ['PH-III', 'Rollout'], ['PH-IV', 'Debrief']];

  function fresh() {
    return {
      v: STATE_VERSION,
      phase: 0,
      seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) | 0,
      design: E.emptyDesign(),
      pivots: E.emptyPivots(),
      run: null,
      player: '',
      reflections: { lock: '', night: '', end: '' },
      counted: false,
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      return s && s.v === STATE_VERSION ? s : null;
    } catch {
      return null;
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable (private mode): the game still works, it just won't resume */
    }
  }

  let state = load() || fresh();

  const listened = (g) => state.design.listened.includes(g);
  const welfareVisible = () => (state.run ? state.run.welfareRevealed : listened('reviewers'));

  // ---------- shared fragments ----------

  function chips(o, { costMult = 1, showCost = true } = {}) {
    const out = [];
    if (showCost && o.cost != null) out.push(`<span class="chip dark">${money(o.cost * costMult)}</span>`);
    if (o.annual) out.push(`<span class="chip red">+${money(o.annual)}/yr</span>`);
    if (o.months) out.push(`<span class="chip">+${o.months} mo</span>`);
    if (o.hidden) return out.join('');
    for (const [c, v] of Object.entries(o.mitig || {})) if (v >= 0.1) out.push(`<span class="chip green">${concern(c).label} −${pct(v)}</span>`);
    for (const [c, v] of Object.entries(o.concernMult || {})) out.push(`<span class="chip red">${concern(c).label} +${pct(v - 1)}</span>`);
    if (o.trust) out.push(`<span class="chip ${o.trust > 0 ? 'green' : 'red'}">Trust ${signed(o.trust)}</span>`);
    if (o.legitimacy) out.push(`<span class="chip ${o.legitimacy > 0 ? 'green' : 'red'}">Legitimacy ${signed(o.legitimacy)}</span>`);
    if (o.revMult) out.push(`<span class="chip red">Revenue −${pct(1 - o.revMult)}</span>`);
    if (o.adoptPenalty) out.push(`<span class="chip red">Reach −${pct(o.adoptPenalty)}</span>`);
    if (o.adoptMult) out.push(`<span class="chip red">Reach −${pct(1 - o.adoptMult)}</span>`);
    if (o.regRelief) out.push(`<span class="chip green">Review pressure −${pct(1 - o.regRelief)}</span>`);
    if (o.delayRelief) out.push(`<span class="chip green">Review delay −${pct(1 - o.delayRelief)}</span>`);
    if (o.flag === 'league') out.push('<span class="chip blue">Heroes on call</span>');
    if (o.echo) out.push('<span class="chip red">Scandal risk</span>');
    return out.join('');
  }

  function bar(value, max = 100, cls = '') {
    return `<div class="bar ${cls}"><span style="width:${Math.max(0, Math.min(100, (value / max) * 100))}%"></span></div>`;
  }

  function metric(label, value, extra = '') {
    return `<div class="metric"><span class="label">${label}</span><span class="value">${value}</span>${extra}</div>`;
  }

  function stepHead(n, title, sub) {
    return `<div class="step-head"><span class="step-num">${n}</span><h3>${title}</h3></div>${sub ? `<p class="muted small">${sub}</p>` : ''}`;
  }

  function oversightLabel(reg) {
    return reg < 0.35 ? 'Light' : reg < 0.75 ? 'Moderate' : 'Strict';
  }

  function deriveNow() {
    return state.run ? E.derive({ ...state.design, contract: state.run.contract }, state.pivots, state.run.mods) : E.derive(state.design, state.pivots);
  }

  function noteList(notes) {
    if (!notes || !notes.length) return '';
    const R = C.rollout;
    // While Reviewer Welfare is hidden, never print its name, whatever the note says.
    const hide = (n) => n.hidden || (!welfareVisible() && (n.from === 'welfare' || n.to === 'welfare'));
    return `<ul class="spill">${notes.map((n) => `<li>${fill(n.floor ? (hide(n) ? R.floorHidden : R.floor) : hide(n) ? R.spillHidden : R.spill, { from: METER_NAMES[n.from], to: METER_NAMES[n.to], amount: n.amount })}</li>`).join('')}</ul>`;
  }

  // ---------- stakeholders ----------

  function stakeholders(d, run) {
    const S = C.stakeholders;
    const top = concern(d.worst).label.toLowerCase();
    const pickLine = (set, mood, vars = {}) => [mood, fill(set[mood], { top, ...vars })];
    const lines = {};

    const trust = run ? run.trust : d.trustStart;
    lines.public = pickLine(S.public, tone(trust, 65, 40));

    lines.regulators = run
      ? pickLine(S.regulators, tone(run.legitimacy, 65, 40))
      : pickLine(S.regulatorsReview, d.pressure < 0.2 ? 'good' : d.pressure < 0.35 ? 'mid' : 'bad');

    const blamed = run && E.hasFlag(run, 'blamed_valor');
    lines.heroes = blamed ? ['bad', S.heroes.blamed]
      : (run ? E.hasFlag(run, 'league') : state.pivots.chosen.includes('league')) ? ['good', S.heroes.league]
        : pickLine(S.heroes, d.residual.misuse < 0.3 ? 'good' : d.residual.misuse < 0.55 ? 'mid' : 'bad');

    if (run) {
      lines.investors = pickLine(S.investors, run.patience >= 50 && run.lastNet > 0 ? 'good' : run.patience >= 25 ? 'mid' : 'bad', { money: money(run.lastNet) });
    } else {
      const months = d.baseDelay + d.regDelay;
      lines.investors = pickLine(S.investorsPlan, d.overBudget > 0 ? 'bad' : months > 30 ? 'mid' : 'good', { months });
    }

    lines.communities = pickLine(S.communities, tone(run ? run.legitimacy : d.legitimacyStart, 65, 45));
    lines.rivals = pickLine(S.rivals, d.residual.misuse < 0.3 ? 'good' : d.residual.misuse < 0.55 ? 'mid' : 'bad');
    lines.reviewers = pickLine(S.reviewers, tone(run ? run.welfare : d.welfareStart, 60, 40));

    return D.STAKEHOLDERS.map((s) => {
      const group = Object.entries(GROUPS).find(([, g]) => g.stakeholder === s.id);
      // Phase II: groups you skipped stay vague. Phase III: the reviewers stay vague until revealed.
      const vague = group && ((!run && !listened(group[0])) || (run && s.id === 'reviewers' && !run.welfareRevealed));
      if (vague) return { ...s, mood: 'unknown', line: group[1].vague };
      return { ...s, mood: lines[s.id][0], line: lines[s.id][1] };
    });
  }

  // ---------- views ----------

  function viewBrief() {
    const b = C.brief;
    return `
      <section class="panel yellow">
        <span class="kicker">${b.kicker}</span>
        <h2>${b.title}</h2>
        ${b.lede.map((p) => `<p class="lede">${p}</p>`).join('')}
        <p class="content-note" role="note"><b>Content note.</b> ${b.contentNote}</p>
      </section>
      <section class="panel">
        <h3>How it works</h3>
        <div class="phase-list">
          ${b.phases.map(([code, text]) => `<div class="panel tight"><div class="code">${code}</div><p class="small">${text}</p></div>`).join('')}
        </div>
      </section>
      <section class="panel">
        <h3>How you're graded</h3>
        <ul class="tight small">${Object.values(GRADES).filter((g) => !g.hidden).map((g) => `<li><b>${g.name}:</b> ${g.desc}</li>`).join('')}</ul>
        <p class="small muted" style="margin-top:.6rem">${b.gradedNote}</p>
      </section>
      <div class="actions">
        <button class="btn red" data-action="start" type="button">${b.start}</button>
        <span class="muted small">${b.time}</span>
      </div>`;
  }

  function choiceCard(action, attrs, selected, body) {
    const data = Object.entries(attrs).map(([k, v]) => `data-${k}="${v}"`).join(' ');
    return `<button type="button" class="card ${selected ? 'selected' : ''}" data-action="${action}" ${data} aria-pressed="${selected}">${body}</button>`;
  }

  function viewListen() {
    const dz = state.design;
    const c = C.design;
    const n = dz.listened.length;
    const cards = Object.entries(GROUPS).map(([id, g]) => {
      if (dz.listenLocked) {
        const heard = dz.listened.includes(id);
        return `<div class="card static ${heard ? 'selected' : 'skipped'}"><span class="title">${g.name}</span>
          <span class="desc">${heard ? g.heard : 'You did not meet them.'}</span></div>`;
      }
      const on = dz.listened.includes(id);
      return choiceCard('listen', { id }, on, `<span class="title">${g.name}</span><span class="desc">${g.meeting}</span>`);
    }).join('');
    const footer = dz.listenLocked
      ? ''
      : `<div class="actions"><span class="mono small" aria-live="polite">${n} of ${D.LISTEN.slots} meetings chosen</span>
          <button class="btn blue small" data-action="hold-meetings" type="button" ${n === D.LISTEN.slots ? '' : 'disabled'}>${c.listenButton}</button></div>`;
    return `<section class="panel">${stepHead(1, c.listen[0], c.listen[1])}<div class="cards">${cards}</div>${footer}</section>`;
  }

  function tripwireRow(tw, i) {
    const T = D.TRIPWIRES;
    const metrics = Object.entries(T.metrics).filter(([, m]) => !m.requires || listened(m.requires));
    const m = T.metrics[tw.metric];
    const sel = (field, label, opts) => `<select data-tw="${i}" data-field="${field}" id="tw-${i}-${field}" aria-label="Tripwire ${i + 1}: ${label}">
      ${opts.map(([v, text]) => `<option value="${v}" ${String(tw[field]) === String(v) ? 'selected' : ''}>${text}</option>`).join('')}</select>`;
    return `<div class="tripwire"><span class="mono small">Rule ${i + 1}</span>
      <p>If ${sel('metric', 'measure', metrics.map(([id, x]) => [id, x.name]))}
        ${sel('dir', 'direction', Object.entries(m.dirs))}
        ${sel('value', 'value', m.values.map((v) => [v, v]))},
        we will ${sel('action', 'action', Object.entries(T.actions).map(([id, a]) => [id, a.name]))}.</p>
      <button type="button" class="btn ghost small" data-action="tw-remove" data-tw="${i}">Remove rule ${i + 1}</button></div>`;
  }

  function viewDesign() {
    const dz = state.design;
    const c = C.design;
    const intro = `
      <section class="panel">
        <span class="kicker">PH-I · DESIGN</span>
        <h2>${c.title}</h2>
        <p class="lede">${D.TECH.blurb}</p>
        <p>${c.lede}</p>
      </section>`;
    if (!dz.listenLocked) return intro + viewListen() + `<section class="panel muted-panel"><p class="muted">${c.listenWait}</p></section>`;

    const rolloutCards = Object.entries(D.ROLLOUT).map(([id, r]) => choiceCard('pick-rollout', { id }, dz.rollout === id, `
      <span class="title">${r.name}</span><span class="desc">${r.blurb}</span>
      <span class="meta"><span class="chip">${r.delay} mo to launch</span><span class="chip ${r.riskMult > 1 ? 'red' : 'green'}">Risk ×${r.riskMult}</span></span>`)).join('');

    const sgCards = Object.entries(D.SAFEGUARDS).map(([id, s]) => {
      const on = dz.safeguards.includes(id);
      return `<button type="button" class="card ${on ? 'selected' : ''}" data-action="toggle-sg" data-id="${id}" aria-pressed="${on}">
        <span class="title">${s.name}</span><span class="desc">${s.blurb}</span><span class="meta">${chips(s)}</span></button>`;
    }).join('');

    const contract = Object.entries(D.CONTRACT).map(([term, t]) => `
      <h4 class="term-title">${t.title}</h4>
      <div class="cards">${Object.entries(t.options).map(([id, o]) => choiceCard('pick-term', { term, id }, dz.contract[term] === id, `
        <span class="title">${o.name}</span><span class="desc">${o.blurb}</span>`)).join('')}</div>`).join('');

    const tws = dz.tripwires.map(tripwireRow).join('');
    const addTw = dz.tripwires.length < D.TRIPWIRES.max ? '<button type="button" class="btn blue small" data-action="tw-add">Add a rule</button>' : '';

    return `${intro}${viewListen()}
      <section class="panel">${stepHead(2, c.rollout[0], c.rollout[1])}<div class="cards">${rolloutCards}</div></section>
      <section class="panel">${stepHead(3, c.safeguards[0], c.safeguards[1])}<div class="cards">${sgCards}</div></section>
      <section class="panel">${stepHead(4, c.contract[0], c.contract[1])}${contract}</section>
      <section class="panel">${stepHead(5, c.tripwires[0], c.tripwires[1])}<div class="tripwires">${tws}</div><div class="actions">${addTw}</div></section>
      <div class="actions"><button class="btn red" data-action="lock" type="button">Lock in design →</button></div>`;
  }

  function contractPanel(d) {
    const ct = state.design.contract;
    const names = Object.entries(D.CONTRACT).map(([k, t]) => t.options[ct[k]].name).join(' · ');
    return `<section class="panel">
      <h3>${D.CONTRACTOR.name} contract · revealed</h3>
      <p>${names}</p>
      <div class="stats">
        <div class="stat"><div class="label">Cost per year</div><div class="value">${money(d.contractAnnual)}</div></div>
        <div class="stat"><div class="label">Added to launch</div><div class="value">${d.capMonths} mo</div></div>
        ${d.contractSetup ? `<div class="stat"><div class="label">Setup cost</div><div class="value">${money(d.contractSetup)}</div></div>` : ''}
        ${listened('reviewers') ? `<div class="stat"><div class="label">Reviewer Welfare</div><div class="value">${Math.round(d.welfareStart)}</div>${bar(d.welfareStart, 100, tone(d.welfareStart, 60, 40))}</div>` : ''}
      </div>
    </section>`;
  }

  function viewOversight() {
    const d = E.derive(state.design, state.pivots);
    const dz = state.design;
    const top = concern(d.worst).label;
    const bubbles = stakeholders(d, null).map((s) => `
      <div class="bubble ${s.mood}"><div class="who">${s.name}</div><div class="role">${s.role}</div><p style="margin:.4rem 0 0">${s.line}</p></div>`).join('');

    const pivotCards = Object.entries(D.PIVOTS).map(([id, p]) => {
      const on = state.pivots.chosen.includes(id);
      return `<button type="button" class="card ${on ? 'selected' : ''}" data-action="toggle-pivot" data-id="${id}" aria-pressed="${on}">
        <span class="title">${p.name}</span><span class="desc">${p.blurb}</span><span class="meta">${chips(p)}</span></button>`;
    }).join('');

    const retroCards = Object.entries(D.SAFEGUARDS).filter(([id]) => !dz.safeguards.includes(id)).map(([id, s]) => {
      const on = state.pivots.retrofits.includes(id);
      return `<button type="button" class="card ${on ? 'selected' : ''}" data-action="toggle-retro" data-id="${id}" aria-pressed="${on}">
        <span class="title">${s.name}</span><span class="desc">${s.blurb}</span>
        <span class="meta">${chips({ ...s, months: 0 }, { costMult: D.RETROFIT.costMult })}<span class="chip">rework</span></span></button>`;
    }).join('');

    const level = E.pressureLabel(d.pressure);
    return `
      <section class="panel">
        <span class="kicker">PH-II · OVERSIGHT</span>
        <h2>The world reacts</h2>
        <p class="lede">Your commitments are locked: <b>${d.t.name}</b> · ${d.city.name} · ${d.lic.name} · ${d.ro.name}. Now everyone with a stake in SENTINEL has something to say.</p>
      </section>
      <section class="panel"><h3>Stakeholder reactions</h3><div class="bubbles">${bubbles}</div></section>
      ${contractPanel(d)}
      <section class="panel"><h3>Your tripwires</h3>
        <ul class="tight">${dz.tripwires.map((tw) => {
          const now = E.trippedAtStart({ ...dz, tripwires: [tw] }, state.pivots)[0];
          return `<li>${E.tripwireRule(tw)}.${now ? ` <span class="warn">${fill(D.TRIPWIRES.atStartPhase2, { metric: D.TRIPWIRES.metrics[tw.metric].name, value: now.value })}</span>` : ''}</li>`;
        }).join('')}</ul>
        <p class="small muted">If a rule fires, you will decide whether to keep your promise.</p></section>
      <section class="panel sky">
        <h3>Regulatory review · ${d.city.name}</h3>
        <p>Oversight here is <b>${oversightLabel(d.city.reg).toLowerCase()}</b>. Regulators focus hardest on your worst open risk: <b>${top}</b> (${E.riskLabel(d.residual[d.worst]).toLowerCase()}).</p>
        <div class="stats">
          <div class="stat"><div class="label">Review pressure</div><div class="value">${level}</div>${bar(d.pressure, 0.7, d.pressure < 0.2 ? 'good' : d.pressure < 0.35 ? 'mid' : 'bad')}</div>
          <div class="stat"><div class="label">Projected review delay</div><div class="value">${d.regDelay} mo</div></div>
          <div class="stat"><div class="label">Projected fine</div><div class="value">${money(d.fine)}</div></div>
          <div class="stat"><div class="label">Total time to launch</div><div class="value">${d.baseDelay + d.regDelay} mo</div></div>
        </div>
      </section>
      <section class="panel">${stepHead('A', 'Strategic pivots', 'Optional. Choose any combination. Every option has a cost.')}<div class="cards">${pivotCards}</div></section>
      <section class="panel">${stepHead('B', 'Retrofit safeguards', `Adding safeguards after design costs ${D.RETROFIT.costMult}× and forces ${D.RETROFIT.months}+ months of rework. This is the Collingridge dilemma in action.`)}
        ${retroCards ? `<div class="cards">${retroCards}</div>` : '<p class="muted">You already built every safeguard.</p>'}</section>
      <div class="actions"><button class="btn red" data-action="submit-review" type="button">Submit for approval →</button></div>`;
  }

  function deltaChips(dl) {
    if (!dl) return '';
    const items = [
      ['Cash', dl.cash, (v) => money(v)],
      ['Trust', dl.trust],
      ['Legitimacy', dl.legitimacy],
      ['Public safety', dl.safety],
      ...(welfareVisible() ? [['Reviewer Welfare', dl.welfare]] : []),
      ['Investor patience', dl.patience],
    ].filter(([, v]) => Math.abs(v) >= 0.5);
    if (!items.length) return '<span class="chip">No immediate change</span>';
    return items.map(([k, v, f]) => `<span class="chip ${v > 0 ? 'green' : 'red'}">${k} ${f ? (v > 0 ? '+' : '') + f(v) : signed(v)}</span>`).join(' ');
  }

  // ---------- panels: two visual registers (v2 4.1, 4.2) ----------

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
  function renderPanel(p) {
    const id = p.id ? ` id="${p.id}" tabindex="-1"` : '';
    const label = p.id ? ` aria-labelledby="${p.id}-title"` : p.label ? ` aria-label="${esc(p.label)}"` : '';
    const titleId = p.id ? ` id="${p.id}-title"` : '';
    if (p.register === 'quiet') {
      const caption = p.caption ? `<figure class="caption-box"><blockquote>${esc(p.caption.text)}</blockquote><figcaption>${esc(p.caption.who)}</figcaption></figure>` : '';
      return `<section class="panel quiet ${p.cls || ''}"${id}${label}>
        ${p.kicker ? `<p class="quiet-head">${p.kicker}</p>` : ''}
        ${p.art && !p.noArt ? `<div class="quiet-art">${sceneArt(p.art, p.time)}</div>` : ''}
        ${p.title ? `<h3${titleId}>${p.title}</h3>` : ''}
        ${p.intro || ''}
        ${p.text ? `<p class="lede">${esc(p.text)}</p>` : ''}
        ${caption}
        ${p.body || ''}
      </section>`;
    }
    return `<section class="panel public ${p.cls || ''}"${id}${label}>
      ${p.sfx ? `<div class="sfx" aria-hidden="true">${p.sfx}</div>` : ''}
      ${p.kicker ? `<span class="kicker">${p.kicker}</span>` : ''}
      ${p.title ? `<h3${titleId}>${p.title}</h3>` : ''}
      ${p.intro || ''}
      ${p.text ? `<p class="lede">${esc(p.text)}</p>` : ''}
      ${p.body || ''}
    </section>`;
  }

  const amaniState = (run) => E.amaniState(run);

  // This year's panel text for Amani's state, plus one line that reacts to what happened to her.
  function amaniYear(run, st) {
    const A = D.AMANI;
    const years = A.states[st].years;
    const s = years[Math.min(run.year, years.length) - 1] || years[0];
    const aside = A.states[st].firstPerson
      ? A.asides.find((x) => x.years[run.year] && E.matches(state, x.if))
      : null;
    return { caption: s.caption, scene: s.scene, aside: aside ? aside.years[run.year] : '' };
  }

  // Amani's panel. Years 1 and 2: a thin strip at the foot of the page, easy to miss (larger if the
  // player met the reviewers). Once Reviewer Welfare is revealed, a full quiet panel under the event.
  function amaniPanel(run, size) {
    const A = D.AMANI;
    const st = amaniState(run);
    const s = { ...A.states[st], ...amaniYear(run, st) };
    const time = A.times[(run.year - 1) % A.times.length];
    const firstPerson = A.states[st].firstPerson;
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

  // Compact telemetry for narrow screens (v2 4.4): sticky at the top, hidden on wide screens.
  function telebar() {
    const run = state.run;
    if (state.phase === 3 && run) {
      const items = [
        ['Cash', money(run.cash)], ['Patience', Math.round(run.patience)], ['Safety', Math.round(run.safety)],
        ...(run.welfareRevealed ? [['Welfare', Math.round(run.welfare)]] : []),
        ['Trust', Math.round(run.trust)], ['Legit.', Math.round(run.legitimacy)], ['Accuracy', `${Math.round(run.accuracy)}%`],
      ];
      return `<dl class="telebar" aria-label="Telemetry summary">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    }
    if (state.phase === 1 || state.phase === 2) {
      const capex = state.phase === 1 ? E.capexOf(state.design, state.pivots, { includeContract: false }) : E.derive(state.design, state.pivots).capex;
      return `<dl class="telebar" aria-label="Telemetry summary"><div><dt>Capital</dt><dd>${money(capex)} / ${money(D.BUDGET)}</dd></div></dl>`;
    }
    return '';
  }

  function viewRollout() {
    const run = state.run;
    const cur = run.current;
    const ev = E.eventFor(state, cur);
    const d = deriveNow();
    const yi = run.yearInfo;
    const R = C.rollout;
    const years = Array.from({ length: D.YEARS }, (_, i) => {
      const y = i + 1;
      const done = y < run.year || (y === run.year && cur.resolved && E.nextStep(run) !== 'continue');
      const cls = done ? 'done' : y === run.year ? 'now' : '';
      return `<div class="y ${cls}" aria-label="Year ${y}">Y${y}</div>`;
    }).join('');

    const status = yi.active === 0
      ? `Pre-launch: still in trials and review. Launch is scheduled for month ${run.delay}.`
      : yi.active < 1 ? `Launch year: ${d.t.name} goes live in month ${run.delay}.` : `${d.t.name} is operating at ${pct(run.adoption)} of its addressable market.`;

    let kindLabel = R.kinds[cur.kind];
    if (cur.kind === 'incident') kindLabel = `${R.kinds.incident} · ${concern(ev.concern).label.toUpperCase()}`;
    // The arc's quiet events name a place and a time instead of a category.
    if (cur.kind === 'arc') {
      const where = `${ev.place}, ${ev.time}`;
      kindLabel = ev.register !== 'quiet' ? R.kinds.arcPublic : where === ev.title ? ev.place : where;
    }
    let fallout = '';
    if (cur.fallout && cur.kind === 'suspension') {
      fallout = `<div class="fallout">SENTINEL GROUNDED → Revenue lost this year ${money(cur.fallout.lost)} · Investor patience ${signed(cur.fallout.patience)}</div>`;
    } else if (cur.fallout) {
      const parts = [['Trust', -cur.fallout.trust], ['Legitimacy', -cur.fallout.legitimacy], ['Public safety', -cur.fallout.safety], ...(welfareVisible() ? [['Reviewer Welfare', -(cur.fallout.welfare || 0)]] : [])]
        .filter(([, v]) => v).map(([k, v]) => `${k} ${signed(v)}`);
      if (cur.fallout.cash) parts.push(`Cash −${money(cur.fallout.cash)}`);
      fallout = `<div class="fallout">IMMEDIATE FALLOUT → ${parts.join(' · ')}</div>`;
    }

    let body;
    if (!cur.resolved) {
      body = `${noteList(cur.notes)}<p class="small mono"><b>What do you do?</b></p><div class="options">${(cur.order || ev.options.map((_, i) => i)).map((i, pos) => {
        const o = ev.options[i];
        const av = E.optionAvailable(state, o);
        // aria-disabled (not disabled) keeps unavailable options focusable, so the reason is announced.
        return `<button type="button" class="option" data-action="choose" data-idx="${i}" ${av.ok ? '' : 'aria-disabled="true"'}>
          <span class="letter" aria-hidden="true">${'ABC'[pos]}</span><span>${esc(o.label)}${av.ok ? '' : `<span class="why">${esc(av.why)}</span>`}</span></button>`;
      }).join('')}</div>`;
    } else {
      const o = ev.options[cur.choice];
      const step = E.nextStep(run);
      const next = {
        continue: '<button class="btn red" data-action="continue" type="button">Continue →</button>',
        year: `<button class="btn red" data-action="next-year" type="button">Advance to year ${run.year + 1} →</button>`,
        debrief: '<button class="btn red" data-action="to-debrief" type="button">Go to debrief →</button>',
      }[step];
      const R2 = D.PI.reflect;
      const reflect = cur.key === 'night' ? `<label class="reflect"><span>${R2.night.prompt}</span>
        <textarea id="reflect-night" data-reflect="night" rows="2" maxlength="400">${esc(state.reflections.night || '')}</textarea></label>
        <p class="small muted">${R2.hint}</p>` : '';
      body = `<div class="outcome" tabindex="-1"><p class="small mono"><b>You chose:</b> ${esc(o.label)}</p><p>${esc(o.outcome)}</p><div class="meta">${deltaChips(cur.deltas)}</div>${noteList(cur.notes)}</div>
        ${reflect}
        ${run.ended ? `<p class="warn">${R.defunded}</p>` : ''}
        <div class="actions">${next}</div>`;
    }

    const showWelfare = run.welfareRevealed;
    const rows = run.ledger.map((r) => `<tr><td>Y${r.year}</td><td>${esc(r.event)}<br><span class="muted">${esc(r.choice)}</span></td>
      <td>${money(r.cash)}</td><td>${Math.round(r.safety)}</td>${showWelfare ? `<td>${Math.round(r.welfare)}</td>` : ''}<td>${Math.round(r.trust)}</td><td>${Math.round(r.legitimacy)}</td><td>${Math.round(r.patience)}</td></tr>`).join('');

    const eventPanel = renderPanel({
      ...ev,
      id: 'event',
      cls: `event ${cur.kind}${ev.takeover ? ' takeover-panel' : ''}`,
      kicker: kindLabel,
      body: `${fallout}${body}`,
    });
    // The Year 2 event takes over the whole page, whatever the player did (v2 4.3).
    if (ev.takeover) return eventPanel;

    const early = run.year <= 2;
    const amaniSize = !early ? 'open' : listened('reviewers') ? 'strip larger' : 'strip';
    return `
      ${telebar()}
      <section class="panel">
        <span class="kicker">PH-III · ROLLOUT</span>
        <h2>Year ${run.year} of ${D.YEARS}</h2>
        <div class="years">${years}</div>
        <p class="mono small">${status} Revenue this year: <b>${money(yi.revenue)}</b> · Operating costs: <b>${money(yi.opex)}</b></p>
        ${yi.stalled ? `<p class="warn small">${R.stalled}</p>` : ''}
        ${yi.unprotected ? `<p class="small mono">${12 * run.year - run.delay > 0
          ? fill(R.unprotectedUntil, { amount: signed(-yi.unprotected) })
          : fill(R.unprotected, { amount: signed(-yi.unprotected) })}</p>` : ''}
        ${noteList(yi.notes)}
      </section>
      ${eventPanel}
      ${early ? '' : amaniPanel(run, amaniSize)}
      <section class="panel">
        <h3>Operations ledger</h3>
        ${rows ? `<div class="table-wrap"><table class="ledger"><thead><tr><th>Year</th><th>Event / decision</th><th>Cash</th><th>Safety</th>${showWelfare ? '<th>Welfare</th>' : ''}<th>Trust</th><th>Legit.</th><th>Patience</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : '<p class="muted">The ledger fills in as each decision closes.</p>'}
      </section>
      ${early ? amaniPanel(run, amaniSize) : ''}`;
  }

  function verdict(gpa) {
    return C.verdicts.find(([min]) => gpa >= min)[1];
  }

  function results() {
    E.finishRun(state);
    const d = E.derive({ ...state.design, contract: state.run.contract }, state.pivots);
    return { d, g: E.grade(state.run, d) };
  }

  function tripwireOutcome(tw) {
    if (tw.fired == null) return 'Never fired.';
    if (tw.outcome === 'kept') return `Fired in Year ${tw.fired}. You kept your promise.`;
    if (tw.outcome === 'broken') return `Fired in Year ${tw.fired}. You broke your promise.`;
    return `Fired in Year ${tw.fired}. The game ended before you decided.`;
  }

  // ---------- debrief helpers ----------

  const PLAYS_KEY = 'threshold-sim-plays'; // completed runs; survives Restart so strong paths unlock
  function plays() {
    try {
      return Number(localStorage.getItem(PLAYS_KEY)) || 0;
    } catch {
      return 0;
    }
  }
  function countPlay() {
    if (state.counted) return;
    state.counted = true;
    try {
      localStorage.setItem(PLAYS_KEY, String(plays() + 1));
    } catch {
      /* storage unavailable */
    }
  }

  const valueName = (v) => D.PI.values[v];
  function designSummary(design, contract = design.contract) {
    return `${D.ROLLOUT[design.rollout].name} · ${contractNames(contract)} · ${design.safeguards.map((id) => D.SAFEGUARDS[id].name).join(', ') || 'no safeguards'}`;
  }

  function piMap() {
    const B = C.debrief;
    const moments = E.piMoments(state);
    const quads = D.PI.quadrants.map((q) => {
      const items = moments
        .map((m) => ({ m, shows: m.shows.filter((v) => q.values.includes(v)), skips: m.skips.filter((v) => q.values.includes(v)) }))
        .filter((x) => x.shows.length || x.skips.length)
        .map(({ m, shows, skips }) => `<li><b>${m.where}:</b> ${esc(m.did)}.
          ${shows.map((v) => `<span class="chip green">${valueName(v)} · ${B.showed}</span>`).join(' ')}
          ${skips.map((v) => `<span class="chip skip">${valueName(v)} · ${B.skipped}</span>`).join(' ')}</li>`).join('');
      return `<div class="pi-quadrant"><h4>${q.name}</h4><p class="small muted">${q.values.map(valueName).join(', ')}</p>
        ${items ? `<ul class="pi-list">${items}</ul>` : `<p class="small muted">${B.piEmpty}</p>`}</div>`;
    }).join('');
    return `<section class="panel"><h3>${B.piTitle}</h3><p class="small">${B.piIntro}</p><div class="pi-map">${quads}</div></section>`;
  }

  function ownWords(g) {
    const R = D.PI.reflect;
    const run = state.run;
    const said = (k) => (state.reflections[k] || '').trim();
    const night = run.ledger.find((r) => r.key === 'night');
    const rows = [
      [R.lock.prompt, `Design locked: ${designSummary(state.design)}.`, said('lock')],
      ...(night ? [[R.night.prompt, `Year 2: you chose to ${night.choice.charAt(0).toLowerCase() + night.choice.slice(1)}. ${night.outcome}`, said('night')]] : []),
      [R.end.prompt, `Final GPA ${g.gpa.toFixed(2)}. ${verdict(g.gpa)}`, said('end')],
    ];
    return `<section class="panel"><h3>${C.debrief.wordsTitle}</h3><div class="words">${rows.map(([q, outcome, words]) => `
      <div class="word-row"><p class="small mono">${q}</p><p class="small">${esc(outcome)}</p>
        <blockquote class="${words ? '' : 'none'}">${words ? `"${esc(words)}"` : R.none}</blockquote></div>`).join('')}</div></section>`;
  }

  function strongPaths() {
    const B = C.debrief;
    if (plays() < 2) return `<section class="panel muted-panel"><h3>${B.pathsTitle}</h3><p>${B.pathsLocked}</p></section>`;
    return `<section class="panel"><h3>${B.pathsTitle}</h3><p class="small">${B.pathsIntro}</p><div class="paths">${D.STRONG_PATHS.map((sp) => `
      <div class="path"><h4>${sp.title}</h4><p class="small mono">${designSummary(sp.design)}</p>
        <p class="small">Listen first to: ${sp.design.listened.map((gid) => GROUPS[gid].name).join(', ')}.</p>
        <p>${sp.reasoning}</p><p><b>The trade-off.</b> ${sp.tradeoff}</p></div>`).join('')}</div></section>`;
  }

  // The real world: a plain documentary layout, no comic styling (v2 5.4).
  function documentary() {
    const RW = C.debrief.realWorld;
    const lessons = D.LESSONS.sentinel.map((l) => `<div class="doc-item"><h4>${l.title}</h4><p>${l.text}</p></div>`).join('');
    const [colGame, colReal] = RW.columns;
    const pairs = RW.pairs.map((r) => `<tr><th scope="row" data-label="${colGame}">${esc(r.game)}</th><td data-label="${colReal}">${esc(r.real)}</td></tr>`).join('');
    const sections = RW.sections.map((x) => `<h4>${esc(x.title)}</h4><p>${esc(fill(x.text, { lastChecked: RW.lastChecked }))}</p>`).join('');
    const sources = RW.sources.map((x) => `<li><a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a></li>`).join('');
    return `<section class="documentary" aria-labelledby="doc-title">
      <h2 id="doc-title">${RW.title}</h2>
      <p class="doc-intro">${RW.intro}</p>
      <h3>${esc(RW.caseTitle)}</h3>
      <p class="doc-checked">${RW.lastCheckedLabel}: ${RW.lastChecked}</p>
      <table class="doc-pairs">
        <thead><tr><th scope="col">${colGame}</th><th scope="col">${colReal}</th></tr></thead>
        <tbody>${pairs}</tbody>
      </table>
      ${sections}
      <h4>${RW.sourcesTitle}</h4>
      <ul class="doc-sources">${sources}</ul>
      <h3>${C.debrief.parallelsTitle}</h3>
      <div class="doc-items">${lessons}</div>
      <h3>Discussion questions</h3>
      <ol class="doc-questions">${C.discussion.map((q) => `<li>${q}</li>`).join('')}</ol>
    </section>`;
  }

  function viewDebrief() {
    const run = state.run;
    const { d, g } = results();
    const B = C.debrief;
    const b = g.business;
    const weakest = [...g.dims].sort((a, b2) => a.score - b2.score).slice(0, 2);
    const tiles = g.dims.map((x) => `
      <div class="grade"><div class="letter ${x.letter[0]}">${x.letter}</div><div class="dim">${GRADES[x.id].name}${GRADES[x.id].hidden ? ` <span class="chip">${B.hiddenGrade}</span>` : ''}</div><div class="why">${GRADES[x.id].desc} <b>${x.score}/100</b></div></div>`).join('');
    const stat = (label, value, note = '') => `<div class="stat"><div class="label">${label}</div><div class="value">${value}</div>${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
    const moments = run.ledger.map((r) => `<li><b>Year ${r.year}: ${esc(r.event)}.</b> You chose: <i>${esc(r.choice)}</i>. ${esc(r.outcome)}</li>`).join('');
    const epilogue = run.epilogue.length ? `
      <div class="issue-block"><h3>${B.epilogueTitle}</h3><p class="small">${B.epilogueIntro}</p>
        <ol class="moments">${run.epilogue.map((e) => `<li>${e.text} <span class="chip red">Trust ${signed(D.EPILOGUE_HIT.trust)}</span> <span class="chip red">Legitimacy ${signed(D.EPILOGUE_HIT.legitimacy)}</span>${noteList(e.notes)}</li>`).join('')}</ol></div>` : '';
    const st = amaniState(run);
    const amani = renderPanel({ register: 'quiet', cls: 'amani open', label: B.amaniTitle, kicker: B.amaniTitle, art: D.AMANI.states[st].art, text: D.AMANI.epilogue[st] });

    return `
      <section class="panel yellow issue">
        <span class="kicker">${B.issue}</span>
        <h2>${run.ended ? B.issueTitleEnded : B.issueTitle}</h2>
        ${run.ended ? `<p class="warn">${fill(B.defunded, { year: run.year })}</p>` : ''}
        <div class="gpa"><div class="score">${g.gpa.toFixed(2)}</div><div><p class="lede" style="margin:0"><b>Composite GPA.</b> ${verdict(g.gpa)}</p>
          <p class="small muted" style="margin:0">${d.t.name} · ${d.city.name} · ${d.ro.name}</p></div></div>
        ${epilogue}
      </section>
      ${amani}
      <section class="panel"><h3>Scorecard</h3><div class="grades">${tiles}</div>
        <h4 class="term-title">${B.businessLine}</h4>
        <div class="stats">
          ${stat('Cash on hand', money(run.cash))}
          ${stat('5-year profit / loss', money(g.net5))}
          ${stat('Business value (est.)', money(g.terminal))}
          ${stat('Investor patience', Math.round(run.patience))}
          ${stat('Cities served', run.cities)}
        </div>
        <div class="stats">
          ${stat('Crises faced', run.crises)}
          ${stat('Suspensions', run.suspensions.length)}
          ${stat('Review delay', `${d.regDelay} mo`)}
          ${stat('Fines', money(d.fine))}
        </div>
      </section>
      <section class="panel reveal" aria-label="Telemetry">
        <div class="reveal-pages">
          <div class="reveal-page"><div class="label">${B.accuracy}</div><div class="value">${Math.round(run.accuracy)}%</div></div>
          <div class="reveal-page turned"><div class="label">${B.hours}</div><div class="value">${(run.hours / 1e6).toFixed(1)} million</div><p class="small">${B.hoursNote}</p></div>
        </div>
      </section>
      <section class="panel sky"><h3>Where to look first</h3>${weakest.map((x) => `<p><b>${GRADES[x.id].name} (${x.letter}).</b> ${GRADES[x.id].tip}</p>`).join('')}</section>
      ${piMap()}
      ${ownWords(g)}
      <section class="panel"><h3>Your tripwires</h3>
        <ul class="tight">${run.tripwires.map((tw) => `<li><b>${E.tripwireRule(tw)}.</b> ${tripwireOutcome(tw)}</li>`).join('')}</ul></section>
      <section class="panel"><h3>Your pivotal moments</h3><ol class="moments">${moments}</ol></section>
      ${strongPaths()}
      ${documentary()}
      <section class="panel">
        <h3>Certificate & results</h3>
        <div class="actions">
          <input type="text" id="player" placeholder="Your name" value="${esc(state.player)}" aria-label="Your name for the certificate" maxlength="48" />
          <button class="btn blue" data-action="download-cert" type="button">Download certificate</button>
          <button class="btn ghost" data-action="export" type="button">Export results (.txt)</button>
          <button class="btn red" data-action="reset" type="button">Play again</button>
        </div>
      </section>`;
  }

  const contractNames = (ct) => Object.entries(D.CONTRACT).map(([k, t]) => t.options[ct[k]].name).join(', ');

  // ---------- sidebar ----------

  function heardPanel(d) {
    const dz = state.design;
    if (!dz.listenLocked) return `<div class="panel tight"><div class="side-title">What you heard</div><p class="small muted">Choose ${D.LISTEN.slots} meetings. What you hear will show up here.</p></div>`;
    const insight = {
      residents: () => `Privacy risk: <b>${E.riskLabel(d.residual.privacy)}</b>`,
      league: () => `Misuse risk: <b>${E.riskLabel(d.residual.misuse)}</b>`,
      regulators: () => `Review pressure: <b>${E.pressureLabel(d.pressure)}</b>. They will focus on ${concern(d.worst).label.toLowerCase()}.`,
      investors: () => `Patience falls about ${-D.PATIENCE.preLaunch} points for every year before launch, and with every loss.`,
      reviewers: () => `${D.CONTRACTOR.reviewers} reviewers label SENTINEL's footage. You will see their welfare from Phase II.`,
      obsidian: () => (dz.safeguards.includes('redteam') ? 'Your red team will test the real attack paths.' : 'Red-team testing would block more attacks now.'),
    };
    const skipped = Object.keys(GROUPS).filter((g) => !dz.listened.includes(g)).map((g) => GROUPS[g].name);
    return `<div class="panel tight"><div class="side-title">What you heard</div>
      ${dz.listened.map((g) => `<div class="heard"><div class="who">${GROUPS[g].name}</div><div class="said">${insight[g]()}</div></div>`).join('')}
      <p class="small muted">You did not hear from: ${skipped.join(', ')}.</p></div>`;
  }

  function stakeholderPanel(d, run) {
    return `<div class="panel tight"><div class="side-title">Stakeholders</div>
      ${stakeholders(d, run).map((s) => `
        <div class="stake"><div class="avatar ${s.mood}">${s.initials}</div><div><div class="who">${s.name} <span>· ${s.role}</span></div><div class="said">${s.line}</div></div></div>`).join('')}
    </div>`;
  }

  function renderSidebar() {
    const dz = state.design;
    const t = D.TECH;
    if (state.phase === 0) {
      side.innerHTML = `<div class="panel tight"><div class="side-title">Telemetry</div><p class="small muted">Your capital, timeline and stakeholder mood will appear here as you make decisions.</p></div>`;
      return;
    }
    let html = '';
    const d = deriveNow();

    if (state.phase === 1) {
      // Phase I hides projections: listening is how you learn (v2 2.1, 2.2).
      const capex = E.capexOf(dz, state.pivots, { includeContract: false });
      html += `<div class="panel tight"><div class="side-title">Telemetry</div>
        ${metric('Capital committed', `${money(capex)} / ${money(D.BUDGET)}`, bar(capex, D.BUDGET, capex > D.BUDGET ? 'bad' : capex > D.BUDGET * 0.85 ? 'mid' : 'good') + '<span class="note">Contract costs, timelines and risks are revealed in Phase II.</span>')}
      </div>${heardPanel(d)}`;
    } else if (state.phase === 2) {
      const over = d.capex - D.BUDGET;
      html += `<div class="panel tight"><div class="side-title">Telemetry <span class="small mono muted">· projected</span></div>
        ${metric('Capital committed', `${money(d.capex)} / ${money(D.BUDGET)}`, bar(d.capex, D.BUDGET, over > 0 ? 'bad' : d.capex > D.BUDGET * 0.85 ? 'mid' : 'good') + (over > 0 ? `<span class="note warn">Over budget by ${money(over)}. The board will dilute your stake (Financial penalty).</span>` : ''))}
        ${metric('Time to launch', `${d.baseDelay + d.regDelay} mo`, '<span class="note">Includes projected review delay.</span>')}
        ${metric('Harm potential', `${d.harm}/100`, bar(d.harm, 100, d.harm < 30 ? 'good' : d.harm < 50 ? 'mid' : 'bad'))}
        ${metric('Revenue at scale', `${money(d.annualRev * d.potential)}/yr`)}
        ${metric('Contract cost', `${money(d.contractAnnual)}/yr`)}
        ${metric('Starting trust', Math.round(d.trustStart), bar(d.trustStart, 100, tone(d.trustStart)))}
        ${metric('Starting legitimacy', Math.round(d.legitimacyStart), bar(d.legitimacyStart, 100, tone(d.legitimacyStart)))}
        ${welfareVisible() ? metric('Reviewer Welfare', Math.round(d.welfareStart), bar(d.welfareStart, 100, tone(d.welfareStart, 60, 40))) : ''}
        ${metric('Investor patience', Math.round(d.patienceStart), bar(d.patienceStart, 100, tone(d.patienceStart, 50, 25)))}
      </div>${stakeholderPanel(d, null)}`;
    } else {
      const run = state.run;
      html += `<div class="panel tight"><div class="side-title">Telemetry <span class="small mono muted">· year ${run.year}</span></div>
        ${metric('Cash on hand', money(run.cash), run.cash < 0 ? '<span class="note warn">Negative: you are borrowing against the company.</span>' : '')}
        ${metric('Investor patience', Math.round(run.patience), bar(run.patience, 100, tone(run.patience, 50, 25)) + '<span class="note">Below 0, the board cuts your funding.</span>')}
        ${metric('Reach', `${run.reach.toFixed(1)}${t.reachLabel}`)}
        ${metric('Cities served', run.cities)}
        ${metric(C.rollout.accuracy, `${Math.round(run.accuracy)}%`, bar(run.accuracy, 100) + `<span class="note">${C.rollout.accuracyNote}</span>`)}
        ${metric('Public safety', Math.round(run.safety), bar(run.safety, 100, tone(run.safety, 80, 60)))}
        ${run.welfareRevealed ? metric('Reviewer Welfare', Math.round(run.welfare), bar(run.welfare, 100, tone(run.welfare, 60, 40))) : ''}
        ${metric('Trust', Math.round(run.trust), bar(run.trust, 100, tone(run.trust)) + `<span class="note">Below ${D.FLOORS.trustGrowth}, growth stops.</span>`)}
        ${metric('Legitimacy', Math.round(run.legitimacy), bar(run.legitimacy, 100, tone(run.legitimacy)) + '<span class="note">At 0, SENTINEL is suspended.</span>')}
        ${metric('Crises faced', run.crises)}
      </div>
      <div class="panel tight"><div class="side-title">Tripwires</div>
        ${run.tripwires.map((tw) => `<div class="heard"><div class="said">${E.tripwireRule(tw)}.</div><div class="small mono">${tw.fired == null ? 'Armed' : tw.outcome ? `${tw.outcome === 'kept' ? 'Kept' : 'Broken'} in Year ${tw.fired}` : 'Fired'}</div></div>`).join('')}
      </div>${stakeholderPanel(d, run)}`;
    }
    side.innerHTML = html;
  }

  function renderTracker() {
    tracker.innerHTML = PHASES.map(([code, name], i) => {
      const cls = i < state.phase ? 'done' : i === state.phase ? 'now' : '';
      return `<span class="step ${cls}" ${i === state.phase ? 'aria-current="step"' : ''}>${code} ${name}</span>`;
    }).join('');
  }

  let pendingFocus = null;
  function render() {
    renderTracker();
    const html = [viewBrief, viewDesign, viewOversight, viewRollout, viewDebrief][state.phase]();
    main.innerHTML = (state.phase === 1 || state.phase === 2 ? telebar() : '') + html;
    document.body.classList.toggle('takeover', !!main.querySelector('.takeover-panel'));
    renderSidebar();
    if (pendingFocus) {
      document.querySelector(pendingFocus)?.focus({ preventScroll: true });
      pendingFocus = null;
    }
  }

  function goPhase(p) {
    state.phase = p;
    save();
    render();
    window.scrollTo({ top: 0 });
    main.focus({ preventScroll: true });
  }

  // ---------- modals ----------

  function openModal(html) {
    modalBody.innerHTML = html;
    if (!modal.open) modal.showModal();
  }
  function closeModal() {
    if (modal.open) modal.close();
  }

  function lockModal() {
    const dz = state.design;
    const miss = E.missing(dz);
    const capex = E.capexOf(dz, E.emptyPivots(), { includeContract: false });
    const warnings = [];
    if (capex > D.BUDGET) warnings.push(`You're <b>${money(capex - D.BUDGET)}</b> over the board's budget. They'll cover it by diluting your stake. That costs investor patience.`);
    if (!dz.safeguards.length) warnings.push('No safeguards selected. Bold. Retrofitting later costs 1.5×.');
    for (const { tw, value } of E.trippedAtStart(dz)) {
      warnings.push(fill(D.TRIPWIRES.atStart, { rule: E.tripwireRule(tw), metric: D.TRIPWIRES.metrics[tw.metric].name, value }));
    }
    const row = (ok, label, value) => `<li><span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✕'}</span>${label}: ${ok ? `<b>${value}</b>` : '<span class="warn">required</span>'}</li>`;
    const ct = dz.contract;
    openModal(`
      <h3>Lock in your design?</h3>
      <ul class="checklist">
        <li><span class="ok">✓</span>Launch city: <b>${D.CITY.name}</b> · ${D.LICENSE.name}</li>
        ${row(dz.listenLocked, 'Meetings', dz.listened.map((g) => GROUPS[g].name).join(', '))}
        ${row(!!dz.rollout, 'Rollout speed', dz.rollout && D.ROLLOUT[dz.rollout].name)}
        ${Object.entries(D.CONTRACT).map(([k, t]) => row(!!ct[k], t.title, ct[k] && t.options[ct[k]].name)).join('')}
        ${row(dz.tripwires.length > 0, 'Tripwires', dz.tripwires.length)}
        <li><span class="ok">✓</span>Safeguards: <b>${dz.safeguards.length}</b> · Capital: <b>${money(capex)}</b></li></ul>
      ${warnings.map((w) => `<p class="small">⚠ ${w}</p>`).join('')}
      <p class="small muted">Rollout speed, contract terms and tripwires cannot be changed after this point.</p>
      <div class="actions"><button class="btn ghost small" data-action="close-modal" type="button">Keep editing</button>
        <button class="btn red" data-action="confirm-lock" type="button" ${miss.length ? 'disabled' : ''}>Lock it in</button></div>`);
  }

  // One optional sentence at three moments (v2 5.2).
  function reflectModal(key, next) {
    const R = D.PI.reflect;
    openModal(`
      <h3>${R[key].title}</h3>
      <label class="reflect"><span>${R[key].prompt}</span>
        <textarea id="reflect-${key}" data-reflect="${key}" rows="3" maxlength="400">${esc(state.reflections[key] || '')}</textarea></label>
      <p class="small muted">${R.hint}</p>
      <div class="actions"><button class="btn red" data-action="reflect-done" data-next="${next}" type="button">${R[key].button}</button></div>`);
    document.getElementById(`reflect-${key}`)?.focus();
  }

  function reviewModal() {
    const d = E.derive(state.design, state.pivots);
    const clean = d.regDelay <= 3 && d.fine === 0;
    openModal(`
      <h3>Regulatory decision · ${d.city.name}</h3>
      <div class="stamp ${clean ? '' : 'cond'}">${clean ? 'APPROVED' : 'APPROVED WITH CONDITIONS'}</div>
      <ul class="checklist">
        <li><span class="${d.regDelay <= 3 ? 'ok' : 'no'}">${d.regDelay <= 3 ? '✓' : '!'}</span>Review delay: <b>${d.regDelay} months</b></li>
        <li><span class="${d.fine === 0 ? 'ok' : 'no'}">${d.fine === 0 ? '✓' : '!'}</span>Compliance fine: <b>${money(d.fine)}</b></li>
        <li><span class="ok">✓</span>Total time to launch: <b>${d.baseDelay + d.regDelay} months</b></li>
        <li><span class="${d.overBudget ? 'no' : 'ok'}">${d.overBudget ? '!' : '✓'}</span>Capital committed: <b>${money(d.capex)}</b>${d.overBudget ? ` (${money(d.overBudget)} over budget)` : ''}</li>
      </ul>
      <p class="small muted">Pivots are now final. Five years of operations begin.</p>
      <div class="actions"><button class="btn ghost small" data-action="close-modal" type="button">Reconsider pivots</button>
        <button class="btn red" data-action="begin-ops" type="button">Begin operations →</button></div>`);
  }

  // ---------- certificate & export ----------

  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function downloadCertificate() {
    try {
      await document.fonts.load('80px Bangers');
    } catch {
      /* fall back to Impact */
    }
    const { d, g } = results();
    const W = 1600;
    const H = 1000;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    const display = (px) => `${px}px Bangers, Impact, sans-serif`;

    x.fillStyle = '#fff8e7';
    x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(21,17,14,0.07)';
    for (let i = 0; i < W; i += 16) for (let j = 0; j < H; j += 16) { x.beginPath(); x.arc(i, j, 2, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#d62839';
    x.fillRect(0, 0, W, 190);
    x.lineWidth = 16;
    x.strokeStyle = '#15110e';
    x.strokeRect(8, 8, W - 16, H - 16);
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(0, 190); x.lineTo(W, 190); x.stroke();

    x.textAlign = 'center';
    x.font = display(140);
    x.lineJoin = 'round';
    x.lineWidth = 10;
    x.strokeText('THRESHOLD', W / 2 + 6, 150 + 6);
    x.fillStyle = '#ffd60a';
    x.fillText('THRESHOLD', W / 2, 150);
    x.strokeText('THRESHOLD', W / 2, 150);
    x.fillText('THRESHOLD', W / 2, 150);

    x.fillStyle = '#15110e';
    x.font = 'bold 34px "Space Mono", Menlo, monospace';
    x.fillText('CERTIFICATE OF COMPLETION', W / 2, 270);
    x.font = display(110);
    x.fillText(state.player.trim() || 'Chief Technology Officer', W / 2, 400);
    x.font = '30px Inter, system-ui, sans-serif';
    x.fillText('completed THRESHOLD: An Emerging Tech Decision Simulation', W / 2, 465);
    x.fillText(`as CTO of Helix Forge Industries, launching ${d.t.name} in ${d.city.name}`, W / 2, 510);

    const n = g.dims.length;
    const gap = 20;
    const tw = Math.min(260, (W - 120 - gap * (n - 1)) / n);
    const startX = (W - (tw * n + gap * (n - 1))) / 2;
    g.dims.forEach((dim, i) => {
      const bx = startX + i * (tw + gap);
      const by = 570;
      x.fillStyle = '#15110e';
      x.fillRect(bx + 6, by + 6, tw, 200);
      x.fillStyle = { A: '#c9f2e3', B: '#dbeafe', C: '#fde68a' }[dim.letter[0]] || '#ffc2c7';
      x.fillRect(bx, by, tw, 200);
      x.lineWidth = 4;
      x.strokeRect(bx, by, tw, 200);
      x.fillStyle = '#15110e';
      x.font = display(96);
      x.fillText(dim.letter, bx + tw / 2, by + 110);
      x.font = display(22);
      x.fillText(GRADES[dim.id].name.toUpperCase(), bx + tw / 2, by + 165);
    });

    x.font = display(64);
    x.fillStyle = '#d62839';
    x.fillText(`GPA ${g.gpa.toFixed(2)}`, W / 2, 870);
    x.fillStyle = '#5f574d';
    x.font = '24px "Space Mono", Menlo, monospace';
    x.fillText(new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 930);

    c.toBlob((b) => download(b, 'threshold-certificate.png'), 'image/png');
  }

  function exportResults() {
    const { d, g } = results();
    const run = state.run;
    const dz = state.design;
    const lines = [
      'THRESHOLD: An Emerging Tech Decision Simulation',
      `Player: ${state.player.trim() || '(unnamed)'}`,
      `Date: ${new Date().toISOString().slice(0, 10)}`,
      '',
      'DESIGN',
      `  Technology:   ${d.t.name}`,
      `  City:         ${d.city.name} (${d.lic.name})`,
      `  Listened to:  ${dz.listened.map((x) => GROUPS[x].name).join(', ')}`,
      `  Rollout:      ${d.ro.name}`,
      `  Safeguards:   ${dz.safeguards.map((id) => D.SAFEGUARDS[id].name).join(', ') || 'None'}`,
      `  Contract:     ${contractNames(dz.contract)}`,
      `  Retrofits:    ${state.pivots.retrofits.map((id) => D.SAFEGUARDS[id].name).join(', ') || 'None'}`,
      `  Pivots:       ${state.pivots.chosen.map((id) => D.PIVOTS[id].name).join(', ') || 'None'}`,
      `  Capital:      ${money(d.capex)}   Review delay: ${d.regDelay} mo   Fine: ${money(d.fine)}`,
      '',
      'TRIPWIRES',
      ...run.tripwires.map((tw) => `  ${E.tripwireRule(tw)}. ${tripwireOutcome(tw)}`),
      '',
      'OPERATIONS',
      ...run.ledger.map((r) => `  Y${r.year}  ${r.event} → ${r.choice}\n       cash ${money(r.cash)} · safety ${Math.round(r.safety)} · welfare ${Math.round(r.welfare)} · trust ${Math.round(r.trust)} · legitimacy ${Math.round(r.legitimacy)} · patience ${Math.round(r.patience)}`),
      ...(run.ended ? ['', `  ${fill(C.debrief.defunded, { year: run.year })}`] : []),
      ...(run.epilogue.length ? ['', C.debrief.epilogueTitle.toUpperCase(), ...run.epilogue.map((e) => `  ${e.text}`)] : []),
      '',
      'SCORECARD',
      ...g.dims.map((x) => `  ${GRADES[x.id].name.padEnd(22)} ${x.letter.padEnd(3)} (${x.score}/100)`),
      `  ${'Composite GPA'.padEnd(22)} ${g.gpa.toFixed(2)}`,
      '',
      `Cash ${money(run.cash)} · 5-year profit/loss ${money(g.net5)} · Business value ${money(g.terminal)} · Investor patience ${Math.round(run.patience)} · Cities served ${run.cities}`,
      '',
      'WHAT YOUR CHOICES SHOWED',
      ...E.piMoments(state).map((m) => `  ${m.where}: ${m.did}.${m.shows.length ? ' Showed ' + m.shows.map((v) => D.PI.values[v]).join(', ') + '.' : ''}${m.skips.length ? ' Skipped ' + m.skips.map((v) => D.PI.values[v]).join(', ') + '.' : ''}`),
      '',
      'IN YOUR OWN WORDS',
      ...['lock', 'night', 'end'].map((k) => `  ${D.PI.reflect[k].prompt}\n    ${(state.reflections[k] || '').trim() || D.PI.reflect.none}`),
    ];
    download(new Blob([lines.join('\n')], { type: 'text/plain' }), 'threshold-results.txt');
  }

  // ---------- actions ----------

  const toggle = (arr, id) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  const inDesign = () => state.phase === 1;

  // Each tripwire stays valid for its metric: changing the metric resets direction and value.
  function setTripwireField(i, field, value) {
    const tw = state.design.tripwires[i];
    if (!tw) return;
    const T = D.TRIPWIRES;
    if (field === 'value') tw.value = Number(value);
    else tw[field] = value;
    if (field === 'metric') Object.assign(tw, T.metrics[value].default);
  }

  const actions = {
    start: () => goPhase(1),
    listen: (el) => {
      const dz = state.design;
      if (!inDesign() || dz.listenLocked) return;
      const id = el.dataset.id;
      if (!dz.listened.includes(id) && dz.listened.length >= D.LISTEN.slots) return;
      dz.listened = toggle(dz.listened, id);
    },
    'hold-meetings': () => {
      const dz = state.design;
      if (!inDesign() || dz.listened.length !== D.LISTEN.slots) return;
      dz.listenLocked = true;
    },
    'pick-rollout': (el) => {
      if (inDesign()) state.design.rollout = el.dataset.id;
    },
    'pick-term': (el) => {
      if (inDesign()) state.design.contract[el.dataset.term] = el.dataset.id;
    },
    'toggle-sg': (el) => {
      if (inDesign()) state.design.safeguards = toggle(state.design.safeguards, el.dataset.id);
    },
    'tw-add': () => {
      const dz = state.design;
      if (!inDesign() || dz.tripwires.length >= D.TRIPWIRES.max) return;
      dz.tripwires.push({ metric: 'trust', ...D.TRIPWIRES.metrics.trust.default, action: 'pause' });
    },
    'tw-remove': (el) => {
      if (inDesign()) state.design.tripwires.splice(Number(el.dataset.tw), 1);
    },
    lock: () => lockModal(),
    'confirm-lock': () => {
      if (!E.isComplete(state.design)) return;
      reflectModal('lock', 2);
    },
    'reflect-done': (el) => {
      closeModal();
      const next = Number(el.dataset.next);
      if (next === 4) {
        E.finishRun(state);
        countPlay();
      }
      goPhase(next);
    },
    'close-modal': () => closeModal(),
    'toggle-pivot': (el) => {
      state.pivots.chosen = toggle(state.pivots.chosen, el.dataset.id);
    },
    'toggle-retro': (el) => {
      state.pivots.retrofits = toggle(state.pivots.retrofits, el.dataset.id);
    },
    'submit-review': () => reviewModal(),
    'begin-ops': () => {
      closeModal();
      state.run = E.startRun(state);
      E.beginYear(state);
      goPhase(3);
    },
    choose: (el) => {
      const run = state.run;
      if (run.current.resolved) return;
      const keys = ['cash', 'trust', 'legitimacy', 'safety', 'welfare', 'patience'];
      const before = Object.fromEntries(keys.map((k) => [k, run[k]]));
      E.resolveEvent(state, Number(el.dataset.idx));
      if (!run.current.resolved) return;
      run.current.deltas = Object.fromEntries(keys.map((k) => [k, run[k] - before[k]]));
      pendingFocus = '#event .outcome';
    },
    continue: () => advanceTo('continue'),
    'next-year': () => advanceTo('year'),
    'to-debrief': () => reflectModal('end', 4),
    reset: () => openModal(`<h3>Start over?</h3><p>This clears your current run. There's no undo.</p>
      <div class="actions"><button class="btn ghost small" data-action="close-modal" type="button">Cancel</button>
      <button class="btn red" data-action="confirm-reset" type="button">Start over</button></div>`),
    'confirm-reset': () => {
      closeModal();
      state = fresh();
      goPhase(0);
    },
    'download-cert': () => downloadCertificate(),
    export: () => exportResults(),
  };

  function advanceTo(expected) {
    if (E.nextStep(state.run) !== expected) return true;
    E.advance(state);
    save();
    pendingFocus = '#event';
    render();
    document.getElementById('event')?.scrollIntoView({ block: 'start' });
    return true;
  }

  // Actions that only open dialogs or download files don't need a re-render.
  const NO_RENDER = new Set(['lock', 'submit-review', 'close-modal', 'reset', 'download-cert', 'export', 'start', 'confirm-lock', 'begin-ops', 'to-debrief', 'confirm-reset', 'reflect-done']);

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    const name = el.dataset.action;
    if (!actions[name]) return;
    const handled = actions[name](el);
    if (NO_RENDER.has(name) || handled) return;
    save();
    const y = window.scrollY;
    render();
    window.scrollTo({ top: y });
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.tw == null || !el.dataset.field || !inDesign()) return;
    setTripwireField(Number(el.dataset.tw), el.dataset.field, el.value);
    save();
    const y = window.scrollY;
    render();
    window.scrollTo({ top: y });
    document.getElementById(el.id)?.focus();
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'player') {
      state.player = e.target.value;
      save();
    }
    if (e.target.dataset.reflect) {
      state.reflections[e.target.dataset.reflect] = e.target.value;
      save();
    }
  });

  render();
})();
