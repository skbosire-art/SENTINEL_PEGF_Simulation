// THRESHOLD simulation model. Pure functions over plain state objects so the
// whole game can be saved to localStorage and replayed deterministically.
// See docs/ARCHITECTURE.md for the formulas.
(function () {
  const D = TH.data;
  const CONCERN_IDS = D.CONCERNS.map((c) => c.id);
  const GRADE_IDS = Object.keys(D.COPY.grades);
  const SEV_POINTS = [0, 8, 15, 24];
  const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const sum = (arr, f) => arr.reduce((s, x) => s + (f ? f(x) : x), 0);
  const prod = (arr, f) => arr.reduce((m, x) => m * f(x), 1);

  // Serializable PRNG (mulberry32): the state lives on the run object.
  function rand(run) {
    let t = (run.rng = (run.rng + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function isComplete(design) {
    return !!design.rollout;
  }

  function emptyPivots() {
    return { chosen: [], retrofits: [] };
  }

  function safeguardIds(design, pivots) {
    return [...design.safeguards, ...pivots.retrofits];
  }

  function capexOf(design, pivots = emptyPivots()) {
    return (
      D.TECH.devCost +
      sum(design.safeguards, (id) => D.SAFEGUARDS[id].cost) +
      sum(pivots.retrofits, (id) => D.SAFEGUARDS[id].cost * D.RETROFIT.costMult) +
      sum(pivots.chosen, (id) => D.PIVOTS[id].cost)
    );
  }

  // Everything that follows from the design + pivots (+ residual modifiers from events).
  function derive(design, pivots = emptyPivots(), mods = {}) {
    if (!isComplete(design)) return null;
    const t = D.TECH;
    const city = D.CITY;
    const lic = D.LICENSE;
    const ro = D.ROLLOUT[design.rollout];
    const sgIds = safeguardIds(design, pivots);
    const sgs = sgIds.map((id) => D.SAFEGUARDS[id]);
    const pvs = pivots.chosen.map((id) => D.PIVOTS[id]);

    const inherent = {};
    const residual = {};
    for (const c of CONCERN_IDS) {
      let v = t.concerns[c] * ro.riskMult;
      inherent[c] = clamp(v, 0, 1);
      for (const sg of sgs) v *= 1 - (sg.mitig[c] || 0);
      for (const pv of pvs) {
        v *= 1 - ((pv.mitig && pv.mitig[c]) || 0);
        v *= (pv.concernMult && pv.concernMult[c]) || 1;
      }
      v *= mods[c] || 1;
      residual[c] = clamp(v, 0, 1);
    }

    const wsum = sum(D.CONCERNS, (c) => c.weight);
    const avgRes = sum(D.CONCERNS, (c) => c.weight * residual[c.id]) / wsum;
    const maxRes = Math.max(...CONCERN_IDS.map((c) => residual[c]));
    const harm = Math.round(avgRes * 100);

    // Delay: safeguards run partly in parallel; retrofits add a fixed rework window.
    const sgMonths = design.safeguards.map((id) => D.SAFEGUARDS[id].months);
    const sgDelay = sgMonths.length ? Math.max(...sgMonths) + 0.25 * (sum(sgMonths) - Math.max(...sgMonths)) : 0;
    const retroDelay = pivots.retrofits.length ? D.RETROFIT.months + (pivots.retrofits.length - 1) : 0;
    const baseDelay = Math.round(ro.delay + sgDelay + retroDelay + sum(pvs, (p) => p.months || 0));

    // Regulatory review scrutinizes the worst residual risk hardest.
    const pressure = city.reg * (0.6 * maxRes + 0.4 * avgRes) * prod(pvs, (p) => p.regRelief || 1);
    const delayRelief = prod(pvs, (p) => p.delayRelief || 1);
    const regDelay = Math.round(Math.max(0, pressure - 0.15) * 30 * delayRelief);
    const fine = Math.round(Math.max(0, pressure - 0.3) * 200);

    const legitimacyStart = clamp(80 - pressure * 70 + sum(sgs, (s) => s.legitimacy || 0) + sum(pvs, (p) => p.legitimacy || 0));
    const trustStart = clamp(5 + city.trust * 100 + sum(sgs, (s) => s.trust || 0) + sum(pvs, (p) => p.trust || 0) - harm * 0.2);
    const welfareStart = clamp(D.REVIEWERS.welfareStart + sum(sgs, (s) => s.welfare || 0));
    const welfareShield = clamp(sum(sgs, (s) => s.welfareShield || 0), 0, 1);

    const adoptPenalty = sum(sgs, (s) => s.adoptPenalty || 0);
    const potential = clamp(0.7 * lic.adoptMult * (1 - adoptPenalty) * prod(pvs, (p) => p.adoptMult || 1), 0.05, 1);
    const annualRev = t.market * city.marketMult * lic.revMult * prod(pvs, (p) => p.revMult || 1);
    const capex = capexOf(design, pivots);

    return {
      t, city, lic, ro, sgIds,
      inherent, residual, harm, avgRes, maxRes,
      capex, overBudget: Math.max(0, capex - D.BUDGET),
      baseDelay, pressure, regDelay, fine,
      legitimacyStart, trustStart, welfareStart, welfareShield,
      potential, annualRev,
      annualCompliance: sum(pvs, (p) => p.annual || 0),
      flags: Object.fromEntries(pvs.filter((p) => p.flag).map((p) => [p.flag, true])),
    };
  }

  function pressureLabel(p) {
    if (p < 0.2) return 'Low';
    if (p < 0.35) return 'Moderate';
    if (p < 0.5) return 'High';
    return 'Severe';
  }

  // ---------- Phase III ----------

  function startRun(state) {
    const d = derive(state.design, state.pivots);
    return {
      year: 0,
      rng: state.seed,
      delay: d.baseDelay + d.regDelay,
      cash: D.BUDGET - d.capex - d.fine,
      // The four meters. Reviewer Welfare is tracked but hidden from the player.
      safety: 100,
      welfare: d.welfareStart,
      trust: d.trustStart,
      legitimacy: d.legitimacyStart,
      adoption: 0,
      reach: 0,
      potentialMult: 1,
      revMult: 1,
      mods: {},
      incidents: 0,
      flags: { ...d.flags },
      used: [],
      ledger: [],
      totalRev: 0,
      totalOpex: 0,
      lastNet: 0,
      current: null,
    };
  }

  // Shared year dynamics for both interactive and expected-value runs.
  function yearDynamics(run, design, pivots) {
    run.year += 1;
    const dd = derive(design, pivots, run.mods);
    const active = clamp(12 * run.year - run.delay, 0, 12) / 12;
    const pot = clamp(dd.potential * run.potentialMult, 0.05, 1);
    if (active > 0) run.adoption += (pot - run.adoption) * dd.ro.ramp * active;
    const tf = 0.4 + (0.6 * run.trust) / 100;
    const revenue = dd.annualRev * run.revMult * run.adoption * tf;
    const opex = (active > 0 ? dd.t.opex * (0.5 + (0.5 * run.adoption) / pot) : dd.t.opex * 0.3) + dd.annualCompliance;
    run.reach = dd.t.reachMax * dd.city.impactMult * run.adoption * tf;
    run.cash += revenue - opex;
    run.totalRev += revenue;
    run.totalOpex += opex;
    run.lastNet = revenue - opex;
    if (dd.sgIds.includes('ethicsboard')) run.trust = clamp(run.trust + 1);
    return { dd, active, revenue, opex, exposure: active > 0 ? 0.35 + 0.65 * run.adoption : 0.1 };
  }

  function incidentChance(residual, exposure) {
    return Math.min(0.95, Math.pow(residual, 1.4) * 0.9 * exposure);
  }

  function applyIncidentHit(run, sev, w = 1) {
    const before = { trust: run.trust, legitimacy: run.legitimacy, safety: run.safety };
    run.trust = clamp(run.trust - w * sev * 6);
    run.legitimacy = clamp(run.legitimacy - w * sev * (3 + 5 * D.CITY.reg));
    run.safety = clamp(run.safety - w * SEV_POINTS[sev]);
    run.cash -= w * sev * 40;
    return {
      trust: Math.round(before.trust - run.trust),
      legitimacy: Math.round(before.legitimacy - run.legitimacy),
      safety: Math.round(before.safety - run.safety),
      cash: w * sev * 40,
    };
  }

  function applyCleanYear(run, w = 1) {
    run.trust = clamp(run.trust + 3 * w);
    run.legitimacy = clamp(run.legitimacy + 2.5 * w);
  }

  function beginYear(state) {
    const run = state.run;
    const { design, pivots } = state;
    const y = yearDynamics(run, design, pivots);
    const incidentKeys = Object.keys(D.EVENTS).filter((c) => !run.used.includes(c));
    let current = null;

    if (run.flags.coverup && !run.flags.scandalDone && run.year > run.flags.coverupYear && rand(run) < 0.65) {
      current = { kind: 'scandal', key: 'SCANDAL' };
    } else if (run.flags.lobbied && !run.flags.lobbyDone && rand(run) < 0.35) {
      current = { kind: 'scandal', key: 'LOBBY_SCANDAL' };
    } else {
      let best = null;
      for (const c of incidentKeys) {
        const p = incidentChance(y.dd.residual[c], y.exposure);
        if (rand(run) < p && (!best || p > best.p)) best = { c, p };
      }
      const pool = D.OPPORTUNITIES.filter((o) => !run.used.includes(o.id));
      // If every dilemma has been used, the most likely remaining incident fires instead.
      if (!best && !pool.length && incidentKeys.length) {
        best = incidentKeys.map((c) => ({ c, p: incidentChance(y.dd.residual[c], y.exposure) })).sort((a, b) => b.p - a.p)[0];
      }
      if (best) {
        current = { kind: 'incident', key: best.c, concern: best.c };
        run.used.push(best.c);
      } else {
        const o = pool[Math.floor(rand(run) * pool.length)];
        current = { kind: 'opportunity', key: o.id };
        run.used.push(o.id);
      }
    }

    const ev = eventFor(state, current);
    let fallout = null;
    if (current.kind !== 'opportunity') {
      fallout = applyIncidentHit(run, ev.severity);
      run.incidents += 1;
    } else {
      applyCleanYear(run);
    }
    run.current = { ...current, fallout, revenue: y.revenue, opex: y.opex, active: y.active, resolved: false };
  }

  function eventFor(state, cur) {
    if (!cur) return null;
    if (cur.kind === 'scandal') return D[cur.key];
    if (cur.kind === 'incident') return D.EVENTS[cur.key];
    return D.OPPORTUNITIES.find((o) => o.id === cur.key);
  }

  function optionAvailable(state, opt) {
    if (!opt.requires) return { ok: true };
    const { safeguard, flag } = opt.requires;
    if (safeguard && !safeguardIds(state.design, state.pivots).includes(safeguard)) {
      return { ok: false, why: `Requires: ${D.SAFEGUARDS[safeguard].name}` };
    }
    if (flag && !state.run.flags[flag]) {
      const source = Object.values(D.PIVOTS).find((p) => p.flag === flag);
      return { ok: false, why: `Requires: ${source ? source.name : flag}` };
    }
    return { ok: true };
  }

  function applyEffect(state, e) {
    const run = state.run;
    run.cash += e.cash || 0;
    run.trust = clamp(run.trust + (e.trust || 0));
    run.legitimacy = clamp(run.legitimacy + (e.legitimacy || 0));
    run.safety = clamp(run.safety + (e.safety || 0));
    if (e.welfare) {
      // The Reviewer care program softens welfare damage (v2 decision 4).
      const shield = e.welfare < 0 ? derive(state.design, state.pivots).welfareShield : 0;
      run.welfare = clamp(run.welfare + e.welfare * (1 - shield));
    }
    if (e.adoption) run.adoption = clamp(run.adoption * (1 + e.adoption), 0, 1);
    if (e.potential) run.potentialMult *= e.potential;
    if (e.revMult) run.revMult *= e.revMult;
    if (e.residual) {
      const dd = derive(state.design, state.pivots, run.mods);
      for (const [k, m] of Object.entries(e.residual)) {
        let targets = [k];
        if (k === 'all') targets = CONCERN_IDS;
        if (k === 'top') targets = [CONCERN_IDS.reduce((a, b) => (dd.residual[b] > dd.residual[a] ? b : a))];
        for (const c of targets) run.mods[c] = (run.mods[c] || 1) * m;
      }
    }
    if (e.flag === 'coverup' && !run.flags.coverup) {
      run.flags.coverup = true;
      run.flags.coverupYear = run.year;
    }
  }

  function resolveEvent(state, idx) {
    const run = state.run;
    const cur = run.current;
    const ev = eventFor(state, cur);
    const opt = ev.options[idx];
    if (!optionAvailable(state, opt).ok) return;
    applyEffect(state, opt.effect);
    if (cur.key === 'SCANDAL') run.flags.scandalDone = true;
    if (cur.key === 'LOBBY_SCANDAL') run.flags.lobbyDone = true;
    cur.resolved = true;
    cur.choice = idx;
    run.ledger.push({
      year: run.year,
      event: ev.title,
      kind: cur.kind,
      choice: opt.label,
      outcome: opt.outcome,
      revenue: cur.revenue,
      opex: cur.opex,
      cash: run.cash,
      reach: run.reach,
      safety: run.safety,
      trust: run.trust,
      legitimacy: run.legitimacy,
      welfare: run.welfare,
    });
  }

  // ---------- Phase IV ----------

  const LETTERS = [
    [93, 'A', 4.0], [90, 'A-', 3.7], [87, 'B+', 3.3], [83, 'B', 3.0], [80, 'B-', 2.7],
    [77, 'C+', 2.3], [73, 'C', 2.0], [70, 'C-', 1.7], [67, 'D+', 1.3], [60, 'D', 1.0], [0, 'F', 0],
  ];
  const letter = (s) => LETTERS.find(([min]) => s >= min);

  // Reviewer Welfare is not graded yet: it stays hidden until Phase 2 reveals it.
  function grade(run, d) {
    const net5 = run.cash - D.BUDGET;
    const terminal = Math.max(0, run.lastNet) * 2.5;
    const value = net5 + terminal - d.overBudget * 0.5;
    const roi = value / d.capex;
    const reachFrac = run.reach / d.t.reachMax;
    const raw = {
      innovation: clamp(25 + 80 * Math.sqrt(reachFrac)),
      safety: clamp(run.safety),
      trust: clamp(run.trust),
      legitimacy: clamp(run.legitimacy - d.fine / 15 - d.regDelay * 0.6),
      financial: clamp(60 + roi * 40),
    };
    const dims = GRADE_IDS.map((id) => {
      const [, l, gp] = letter(raw[id]);
      return { id, score: Math.round(raw[id]), letter: l, gp };
    });
    const gpa = sum(dims, (x) => x.gp) / dims.length;
    const mean = sum(dims, (x) => x.score) / dims.length;
    return { dims, gpa, mean, roi, value, net5, terminal };
  }

  // Auto-play using expected values (no event choices). Used for the reference path.
  function simulateExpected(design, pivots = emptyPivots()) {
    const d = derive(design, pivots);
    const run = startRun({ design, pivots, seed: 1 });
    for (let i = 0; i < D.YEARS; i++) {
      const y = yearDynamics(run, design, pivots);
      let pAny = 0;
      for (const c of Object.keys(D.EVENTS)) {
        const p = incidentChance(y.dd.residual[c], y.exposure) / 2; // each incident can fire once
        applyIncidentHit(run, D.EVENTS[c].severity, p);
        pAny += p;
      }
      applyCleanYear(run, Math.max(0, 1 - pAny));
    }
    return { run, d, grades: grade(run, d) };
  }

  // Best-balanced Phase I design by expected value. Removed in v2 Phase 5.
  function referencePath() {
    const sgIds = Object.keys(D.SAFEGUARDS);
    let best = null;
    let count = 0;
    for (const rollout of Object.keys(D.ROLLOUT))
      for (let mask = 0; mask < 1 << sgIds.length; mask++) {
        const design = { rollout, safeguards: sgIds.filter((_, i) => mask & (1 << i)) };
        const { grades } = simulateExpected(design);
        count += 1;
        if (!best || grades.mean > best.grades.mean) best = { design, grades };
      }
    return { ...best, count };
  }

  TH.engine = {
    clamp, isComplete, emptyPivots, safeguardIds, capexOf, derive, pressureLabel,
    startRun, beginYear, eventFor, optionAvailable, resolveEvent,
    grade, simulateExpected, referencePath, letter,
  };
})();
