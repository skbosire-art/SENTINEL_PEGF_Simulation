// THRESHOLD simulation model. Pure functions over plain state objects so the
// whole game can be saved to localStorage and replayed deterministically.
// See docs/ARCHITECTURE.md for the formulas.
(function () {
  const D = TH.data;
  const CONCERN_IDS = D.CONCERNS.map((c) => c.id);
  const GRADE_IDS = Object.keys(D.COPY.grades);
  const CONTRACT_KEYS = Object.keys(D.CONTRACT);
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

  function emptyDesign() {
    return { listened: [], listenLocked: false, rollout: null, safeguards: [], contract: { pay: null, cap: null, model: null }, tripwires: [] };
  }

  function emptyPivots() {
    return { chosen: [], retrofits: [] };
  }

  // What still has to be chosen before the design can be locked.
  function missing(design) {
    const out = [];
    if (!design.listenLocked) out.push('listen');
    if (!design.rollout) out.push('rollout');
    for (const k of CONTRACT_KEYS) if (!design.contract[k]) out.push(k);
    if (!design.tripwires.length) out.push('tripwires');
    return out;
  }

  function isComplete(design) {
    return missing(design).length === 0;
  }

  function safeguardIds(design, pivots) {
    return [...design.safeguards, ...pivots.retrofits];
  }

  function contractTerms(contract) {
    return CONTRACT_KEYS.map((k) => D.CONTRACT[k].options[contract[k]]).filter(Boolean);
  }

  function capexOf(design, pivots = emptyPivots(), { includeContract = true } = {}) {
    return (
      D.TECH.devCost +
      sum(design.safeguards, (id) => D.SAFEGUARDS[id].cost) +
      sum(pivots.retrofits, (id) => D.SAFEGUARDS[id].cost * D.RETROFIT.costMult) +
      sum(pivots.chosen, (id) => D.PIVOTS[id].cost) +
      (includeContract ? sum(contractTerms(design.contract), (t) => t.setup || 0) : 0)
    );
  }

  // Everything that follows from the design + pivots (+ residual modifiers from events).
  // Works on a partial design too (Phase I sidebar), using neutral values for missing choices.
  function derive(design, pivots = emptyPivots(), mods = {}) {
    const t = D.TECH;
    const city = D.CITY;
    const lic = D.LICENSE;
    const ro = D.ROLLOUT[design.rollout] || { name: '', delay: 0, ramp: 0, riskMult: 1 };
    const sgIds = safeguardIds(design, pivots);
    const sgs = sgIds.map((id) => D.SAFEGUARDS[id]);
    const pvs = pivots.chosen.map((id) => D.PIVOTS[id]);
    const terms = contractTerms(design.contract);
    const bonuses = design.listened
      .map((g) => D.LISTEN.groups[g].bonus)
      .filter((b) => b && sgIds.includes(b.safeguard));

    const inherent = {};
    const residual = {};
    for (const c of CONCERN_IDS) {
      let v = t.concerns[c] * ro.riskMult;
      inherent[c] = clamp(v, 0, 1);
      for (const sg of sgs) v *= 1 - (sg.mitig[c] || 0);
      for (const b of bonuses) v *= 1 - (b.mitig[c] || 0);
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
    const worst = CONCERN_IDS.reduce((a, b) => (residual[b] > residual[a] ? b : a));
    const harm = Math.round(avgRes * 100);

    // Delay: safeguards run partly in parallel; retrofits add a fixed rework window; a footage cap slows labeling.
    const sgMonths = design.safeguards.map((id) => D.SAFEGUARDS[id].months);
    const sgDelay = sgMonths.length ? Math.max(...sgMonths) + 0.25 * (sum(sgMonths) - Math.max(...sgMonths)) : 0;
    const retroDelay = pivots.retrofits.length ? D.RETROFIT.months + (pivots.retrofits.length - 1) : 0;
    const capMonths = sum(terms, (x) => x.months || 0);
    const baseDelay = Math.round(ro.delay + sgDelay + retroDelay + capMonths + sum(pvs, (p) => p.months || 0));

    // Regulatory review scrutinizes the worst residual risk hardest.
    const pressure = city.reg * (0.6 * maxRes + 0.4 * avgRes) * prod(pvs, (p) => p.regRelief || 1);
    const delayRelief = prod(pvs, (p) => p.delayRelief || 1);
    const regDelay = Math.round(Math.max(0, pressure - 0.15) * 30 * delayRelief);
    const fine = Math.round(Math.max(0, pressure - 0.3) * 200);

    const legitimacyStart = clamp(80 - pressure * 70 + sum(sgs, (s) => s.legitimacy || 0) + sum(pvs, (p) => p.legitimacy || 0) + sum(terms, (x) => x.legitimacy || 0));
    const trustStart = clamp(5 + city.trust * 100 + sum(sgs, (s) => s.trust || 0) + sum(pvs, (p) => p.trust || 0) - harm * 0.2);
    const welfareStart = clamp(D.REVIEWERS.welfareBase + sum(terms, (x) => x.welfare || 0) + sum(sgs, (s) => s.welfare || 0));
    const welfareShield = clamp(sum(sgs, (s) => s.welfareShield || 0), 0, 1);
    const welfareDrift = sum(terms, (x) => x.drift || 0);

    const adoptPenalty = sum(sgs, (s) => s.adoptPenalty || 0);
    const potential = clamp(0.7 * lic.adoptMult * (1 - adoptPenalty) * prod(pvs, (p) => p.adoptMult || 1), 0.05, 1);
    const annualRev = t.market * city.marketMult * lic.revMult * prod(pvs, (p) => p.revMult || 1);
    const capex = capexOf(design, pivots);
    const overBudget = Math.max(0, capex - D.BUDGET);

    return {
      t, city, lic, ro, sgIds, terms,
      inherent, residual, harm, avgRes, maxRes, worst,
      capex, overBudget,
      baseDelay, capMonths, pressure, regDelay, fine,
      legitimacyStart, trustStart, welfareStart, welfareShield, welfareDrift,
      patienceStart: Math.min(100, D.PATIENCE.start - overBudget / D.PATIENCE.overBudgetPer),
      potential, annualRev,
      annualCompliance: sum(pvs, (p) => p.annual || 0),
      contractAnnual: sum(terms, (x) => x.annual || 0),
      contractSetup: sum(terms, (x) => x.setup || 0),
    };
  }

  function pressureLabel(p) {
    if (p < 0.2) return 'Low';
    if (p < 0.35) return 'Moderate';
    if (p < 0.5) return 'High';
    return 'Severe';
  }

  function riskLabel(r) {
    if (r >= 0.6) return 'High';
    if (r >= 0.35) return 'Moderate';
    return 'Low';
  }

  // ---------- meters, flags, echoes ----------

  // Change a meter. Damage below 0 is never absorbed silently: it spills to the next
  // meter in D.SPILL and is recorded in `notes` so the UI can say so.
  function adjust(run, meter, delta, notes) {
    if (!delta) return 0;
    if (meter === 'patience') {
      run.patience = Math.min(100, run.patience + delta);
      return delta;
    }
    if (meter === 'welfare' && delta < 0) delta *= 1 - (run.welfareShield || 0);
    const before = run[meter];
    // Until Amani's Year 2 call, Reviewer Welfare cannot fall below a floor, so her story cannot
    // end before it starts. Damage past the floor is not lost: it carries on, like a spill.
    const F = D.REVIEWERS.floorUntilCall;
    if (meter === 'welfare' && delta < 0 && !run.amaniCalled && run.year <= 2 && F != null) {
      const floor = Math.min(before, F);
      if (before + delta < floor) {
        const over = floor - (before + delta);
        run.welfare = floor;
        const to = D.SPILL.welfare;
        if (notes) notes.push({ from: meter, to, amount: Math.round(over), hidden: !run.welfareRevealed, floor: true });
        adjust(run, to, -over, notes);
        return run.welfare - before;
      }
    }
    const raw = before + delta;
    run[meter] = clamp(raw);
    if (raw < 0) {
      const over = -raw;
      const to = D.SPILL[meter];
      if (notes) notes.push({ from: meter, to, amount: Math.round(over), hidden: meter === 'welfare' && !run.welfareRevealed });
      adjust(run, to, -over, notes);
    }
    return run[meter] - before;
  }

  const hasFlag = (run, f) => Object.prototype.hasOwnProperty.call(run.flags, f);

  // Amani's state, from Reviewer Welfare and flags. `amani_gone` never clears.
  function amaniState(run) {
    const T = D.AMANI.thresholds;
    if (hasFlag(run, 'amani_gone')) return hasFlag(run, 'amani_placed') ? 'placed' : 'gone';
    if (run.welfare >= T.steady) return 'steady';
    if (run.welfare >= T.tired) return 'tired';
    if (run.welfare >= T.struggling) return 'struggling';
    return 'gone';
  }
  function setFlag(run, f) {
    if (!hasFlag(run, f)) run.flags[f] = run.year;
  }

  // Roll once, when the choice is made, whether and when it comes back.
  function addEcho(run, id) {
    setFlag(run, id);
    if (run.echoes.some((e) => e.id === id)) return;
    const e = D.ECHOES[id];
    const surfaces = rand(run) < e.chance;
    const [lo, hi] = e.delay;
    const delay = lo + Math.floor(rand(run) * (hi - lo + 1));
    run.echoes.push({ id, setYear: run.year, surfaceYear: surfaces ? run.year + delay : null, done: false });
  }

  // ---------- Phase III ----------

  function runDesign(state) {
    return { ...state.design, contract: state.run.contract };
  }

  function startRun(state) {
    const { design, pivots } = state;
    const d = derive(design, pivots);
    const run = {
      year: 0,
      rng: state.seed,
      delay: d.baseDelay + d.regDelay,
      cash: D.BUDGET - d.capex - d.fine,
      // The four meters. Reviewer Welfare is tracked from the start but only shown once revealed.
      safety: 100,
      welfare: d.welfareStart,
      trust: d.trustStart,
      legitimacy: d.legitimacyStart,
      patience: d.patienceStart,
      welfareShield: d.welfareShield,
      welfareRevealed: design.listened.includes('reviewers'),
      contract: { ...design.contract },
      adoption: 0,
      reach: 0,
      potentialMult: 1,
      revMult: 1,
      reachMult: 1,
      valueMult: 1,
      cities: 1, // cities served (Meridian first); a Business grade input
      extraAnnual: 0,
      mods: {},
      incidents: 0,
      crises: 0,
      flags: {},
      echoes: [],
      tripwires: design.tripwires.map((tw) => ({ ...tw, fired: null, outcome: null })),
      used: [],
      ledger: [],
      queue: [],
      current: null,
      yearInfo: null,
      suspensions: [],
      ended: null,
      finished: false,
      epilogue: [],
      totalRev: 0,
      totalOpex: 0,
      lastNet: 0,
      // Telemetry (display only): hours of footage reviewed by people, and what they taught SENTINEL.
      hours: D.TELEMETRY.startHours,
      labeled: D.TELEMETRY.startHours,
      accuracy: accuracyFor(D.TELEMETRY.startHours),
      tallied: 0,
    };
    for (const id of pivots.chosen) {
      const p = D.PIVOTS[id];
      if (p.flag) setFlag(run, p.flag);
      if (p.echo) addEcho(run, p.echo);
      if (p.patience) run.patience = Math.min(100, run.patience + p.patience);
    }
    return run;
  }

  function accuracyFor(labeled) {
    const A = D.TELEMETRY.accuracy;
    return A.base + (A.max - A.base) * (1 - Math.exp(-labeled / A.scale));
  }

  // Add up a finished year's review work. Flags set in that year count.
  function tallyYear(run, y) {
    if (y < 1 || run.tallied >= y) return;
    const T = D.TELEMETRY;
    const setBy = (f) => hasFlag(run, f) && run.flags[f] <= y;
    let total = (D.CONTRACTOR.reviewers + (setBy('hired_reviewers') ? T.hiredReviewers : 0)) * T.hoursPerDay[run.contract.cap] * T.days;
    if (hasFlag(run, 'double_shifts') && run.flags.double_shifts === y) total *= T.doubleShifts;
    const share = Math.min(1, ...Object.entries(T.humanShare).filter(([f]) => setBy(f)).map(([, v]) => v));
    run.hours += total * share;
    run.labeled += total * share + total * (1 - share) * T.machineWeight;
    run.accuracy = accuracyFor(run.labeled);
    run.tallied = y;
  }

  // Shared year dynamics for both interactive and expected-value runs.
  function yearDynamics(run, design, pivots, notes) {
    run.year += 1;
    const dd = derive({ ...design, contract: run.contract }, pivots, run.mods);
    const active = clamp(12 * run.year - run.delay, 0, 12) / 12;
    const pot = clamp(dd.potential * run.potentialMult, 0.05, 1);
    let stalled = false;
    if (active > 0) {
      let growth = (pot - run.adoption) * dd.ro.ramp * active;
      if (growth > 0 && run.trust < D.FLOORS.trustGrowth) {
        growth = 0;
        stalled = true;
      }
      run.adoption += growth;
    }
    const tf = 0.4 + (0.6 * run.trust) / 100;
    const revenue = dd.annualRev * run.revMult * run.adoption * tf;
    const opex = (active > 0 ? dd.t.opex * (0.5 + (0.5 * run.adoption) / pot) : dd.t.opex * 0.3) + dd.annualCompliance + dd.contractAnnual + run.extraAnnual;
    run.reach = dd.t.reachMax * dd.city.impactMult * run.adoption * tf * run.reachMult;
    run.cash += revenue - opex;
    run.totalRev += revenue;
    run.totalOpex += opex;
    run.lastNet = revenue - opex;
    if (dd.sgIds.includes('ethicsboard')) adjust(run, 'trust', 1, notes);
    // Every month before launch, Meridian goes without protection.
    const gap = D.PROTECTION.gapPerYear * (1 - active);
    if (gap > 0) adjust(run, 'safety', -gap, notes);
    adjust(run, 'welfare', dd.welfareDrift, notes);
    const P = D.PATIENCE;
    adjust(run, 'patience', active === 0 ? P.preLaunch : clamp(run.lastNet / P.netPer, P.maxLoss, P.maxGain));
    return { dd, active, revenue, opex, stalled, unprotected: Math.round(gap), exposure: active > 0 ? 0.35 + 0.65 * run.adoption : 0.1 };
  }

  function incidentChance(residual, exposure) {
    return Math.min(0.95, Math.pow(residual, 1.4) * 0.9 * exposure);
  }

  // An incident hurts people, so it costs Public Safety. A secret coming out (echo) does not.
  function applyIncidentHit(run, sev, w = 1, notes, { safety = true } = {}) {
    const dTrust = adjust(run, 'trust', -w * sev * 6, notes);
    const dLegit = adjust(run, 'legitimacy', -w * sev * (3 + 5 * D.CITY.reg), notes);
    const dSafety = safety ? adjust(run, 'safety', -w * SEV_POINTS[sev], notes) : 0;
    run.cash -= w * sev * 40;
    return { trust: Math.round(-dTrust), legitimacy: Math.round(-dLegit), safety: Math.round(-dSafety), cash: w * sev * 40 };
  }

  function applyCleanYear(run, w = 1, notes) {
    adjust(run, 'trust', 3 * w, notes);
    adjust(run, 'legitimacy', 2.5 * w, notes);
  }

  // ---------- conditions and variants ----------

  const launchedIn = (run) => 12 * run.year - run.delay > 0;

  // How the Year 4 tribunal rules, from the employment model and what the player did.
  function rulingFor(run) {
    if (run.contract.model === 'inhouse') return 'inhouse';
    if (['ignored_reviewers', 'double_shifts', 'nda_reviewers', 'dropped_reviewers'].some((f) => hasFlag(run, f))) return 'against';
    if (run.contract.model === 'standards') return 'standards';
    return 'cleared';
  }

  // Does `cond` hold? All keys must match; `any` holds if one of its conditions does.
  function matches(state, cond, ctx = {}) {
    if (!cond) return true;
    const run = state.run;
    const sg = safeguardIds(state.design, state.pivots);
    const c = run.contract;
    const tests = {
      flag: (v) => hasFlag(run, v),
      notFlag: (v) => !hasFlag(run, v),
      model: (v) => c.model === v,
      notModel: (v) => c.model !== v,
      cap: (v) => c.cap === v,
      notCap: (v) => c.cap !== v,
      pay: (v) => c.pay === v,
      safeguard: (v) => sg.includes(v),
      notSafeguard: (v) => !sg.includes(v),
      rollout: (v) => state.design.rollout === v,
      listened: (v) => state.design.listened.includes(v),
      notListened: (v) => !state.design.listened.includes(v),
      notPay: (v) => c.pay !== v,
      pivot: (v) => state.pivots.chosen.includes(v),
      ruling: (v) => (ctx.ruling || rulingFor(run)) === v,
      launched: (v) => launchedIn(run) === v,
      amani: (v) => amaniState(run) === v,
      notYear: (v) => run.year !== v,
      any: (v) => v.some((x) => matches(state, x, ctx)),
    };
    return Object.entries(cond).every(([k, v]) => {
      if (!tests[k]) throw new Error(`Unknown condition: ${k}`);
      return tests[k](v);
    });
  }

  // Index of the first matching variant, or -1.
  function pickVariant(state, item, ctx) {
    return (item.variants || []).findIndex((v) => matches(state, v.if, ctx));
  }

  function withVariant(item, i) {
    if (i == null || i < 0) return item;
    const { if: _, ...over } = item.variants[i];
    return { ...item, ...over };
  }

  // ---------- the year's events ----------

  // One public event per year from the pool: an incident if an open risk fires (only after
  // launch), otherwise a dilemma. Nothing repeats. Drawn after the arc decision, so a choice
  // like delaying launch counts.
  function pickPoolEvent(state) {
    const run = state.run;
    const residual = derive(runDesign(state), state.pivots, run.mods).residual;
    const exposure = launchedIn(run) ? 0.35 + 0.65 * run.adoption : 0.1;
    const open = D.POOL.filter((e) => !run.used.includes(e.id) && matches(state, e.when));
    const backstop = open.find((e) => e.backstop);
    const eligible = open.filter((e) => !e.backstop);
    const incidents = eligible.filter((e) => e.kind === 'incident');
    const dilemmas = eligible.filter((e) => e.kind !== 'incident');
    const p = (e) => incidentChance(residual[e.concern], exposure);
    let pick = null;
    let bestP = -1;
    // No design is safe from everything (D.UNCERTAINTY): a clean record by Year 3 does not last.
    const U = D.UNCERTAINTY;
    if (U && launchedIn(run) && run.incidents === 0 && run.year >= U.fromYear && rand(run) < (U.chance[run.year] ?? 1)) {
      pick = [...incidents].sort((a, b) => p(b) - p(a))[0] || backstop || null;
      if (pick) bestP = 1;
    }
    for (const e of bestP === 1 ? [] : incidents) {
      const pe = p(e);
      if (rand(run) < pe && pe > bestP) [pick, bestP] = [e, pe];
    }
    if (!pick && dilemmas.length) pick = dilemmas[Math.floor(rand(run) * dilemmas.length)];
    // If every dilemma has been used, the most likely remaining incident fires instead.
    if (!pick && incidents.length) pick = [...incidents].sort((a, b) => p(b) - p(a))[0];
    if (!pick) return null;
    run.used.push(pick.id);
    return { kind: pick.kind, key: pick.id };
  }

  function beginYear(state) {
    const run = state.run;
    const notes = [];
    tallyYear(run, run.year);
    const y = yearDynamics(run, state.design, state.pivots, notes);
    run.yearInfo = { year: run.year, revenue: y.revenue, opex: y.opex, active: y.active, stalled: y.stalled, unprotected: y.unprotected, revealed: false, notes };
    run.yearShown = 0;
    const queue = [];
    const arc = D.ARC.find((a) => a.year === run.year);
    if (arc) queue.push({ kind: 'arc', key: arc.id });
    queue.push({ kind: 'pool' }); // filled in by fillPool once it is next in line
    for (const e of run.echoes) {
      if (!e.done && e.surfaceYear === run.year) {
        e.done = true;
        queue.push({ kind: 'echo', key: e.id });
      }
    }
    run.queue = queue;
    while (roomLeft(run) < 0 && makeRoom(run)); // a full Year 1 sends secrets on to Year 2
    fillPool(state);
    nextEvent(state);
  }

  // Replace the pool placeholder with this year's public event once nothing before it is left.
  // ---------- the yearly event cap ----------

  const capFor = (run) => (D.EVENT_CAP || {})[run.year];
  // Events still to come this year, plus those already shown.
  const roomLeft = (run, extra = 0) => {
    const cap = capFor(run);
    return cap == null ? Infinity : cap - (run.yearShown || 0) - run.queue.length - extra;
  };
  // Free one place in the queue for something more important. Secrets wait a year; the public
  // event is skipped. Story events are never removed. Returns false if nothing could go.
  function makeRoom(run) {
    const echoAt = run.queue.findIndex((q) => q.kind === 'echo');
    if (echoAt >= 0) {
      const [q] = run.queue.splice(echoAt, 1);
      const e = run.echoes.find((x) => x.id === q.key && x.done);
      if (e) { e.done = false; e.surfaceYear = run.year + 1; }
      return true;
    }
    const poolAt = run.queue.findIndex((q) => ['pool', 'incident', 'opportunity'].includes(q.kind));
    if (poolAt >= 0) {
      run.queue.splice(poolAt, 1);
      return true;
    }
    return false;
  }

  function fillPool(state) {
    const run = state.run;
    if (!run.queue.length || run.queue[0].kind !== 'pool') return;
    const pick = pickPoolEvent(state);
    if (pick) run.queue[0] = pick;
    else run.queue.shift();
  }

  // Seeded Fisher-Yates, so option order is not a clue to the best answer.
  function shuffled(run, n) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand(run) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Make the next queued event current and apply anything that happens before the choice.
  // Variants are fixed here, so labels do not change after the player chooses.
  function nextEvent(state) {
    const run = state.run;
    fillPool(state);
    const cur = { ...run.queue.shift() };
    run.yearShown = (run.yearShown || 0) + 1;
    const base = sourceEvent(state, cur);
    if (base.variants || base.options.some((o) => o.variants)) {
      const ctx = { ruling: rulingFor(run) };
      cur.variant = pickVariant(state, base, ctx);
      cur.optionVariants = base.options.map((o) => pickVariant(state, o, ctx));
    }
    const ev = eventFor(state, cur);
    const notes = [];
    let fallout = null;
    if (cur.kind === 'incident' && ev.backstop) cur.aim = aimBackstop(state, ev);
    if (cur.kind === 'incident' || cur.kind === 'echo') {
      const aimed = cur.aim && { metric: cur.aim.metric, was: run[cur.aim.metric] };
      // A backstop scare hurts nobody, so it costs no Public Safety.
      fallout = applyIncidentHit(run, ev.severity, 1, notes, { safety: cur.kind === 'incident' && !ev.backstop });
      if (aimed) {
        // The scare lands the measure just above the rule's line, instead of the usual hit.
        run[aimed.metric] = cur.aim.land;
        fallout[aimed.metric] = Math.round(aimed.was - cur.aim.land);
      }
      run.crises += 1;
      if (cur.kind === 'incident') run.incidents += 1; // Public Safety incidents, used by tripwires
    } else if (cur.kind === 'opportunity' && run.yearInfo.active > 0) {
      applyCleanYear(run, 1, notes); // a year without incidents only counts once SENTINEL is running
    } else if (cur.kind === 'suspension') {
      fallout = { lost: cur.lost, patience: D.SUSPENSION.patience }; // a change, not a loss: grounding lowers patience
    }
    if (ev.pre) {
      const before = { trust: run.trust, legitimacy: run.legitimacy, safety: run.safety, cash: run.cash };
      applyEffect(state, ev.pre, notes);
      fallout = Object.fromEntries(Object.entries(before).map(([k, v]) => [k, Math.round(v - run[k])]));
    }
    if (ev.reveals === 'welfare') {
      run.amaniCalled = true; // her Year 2 call: from here on, Reviewer Welfare has no floor
      if (!run.welfareRevealed) {
        run.welfareRevealed = true;
        run.yearInfo.revealed = true;
      }
    }
    cur.order = cur.kind === 'tripwire' ? ev.options.map((_, i) => i) : shuffled(run, ev.options.length);
    run.current = { ...cur, fallout, notes, resolved: false };
  }

  function tripwireRule(tw) {
    const m = D.TRIPWIRES.metrics[tw.metric];
    return `If ${m.name} ${m.dirs[tw.dir]} ${tw.value}, we will ${D.TRIPWIRES.actions[tw.action].name}`;
  }

  function metricValue(run, metric) {
    return metric === 'incidents' ? run.incidents : Math.round(run[metric]);
  }

  function tripped(run, tw) {
    const v = metricValue(run, tw.metric);
    return tw.dir === 'below' ? v < tw.value : v > tw.value;
  }

  // Tripwires that would fire as soon as Year 1 starts, from the design's starting values.
  function trippedAtStart(design, pivots) {
    const d = derive(design, pivots || emptyPivots());
    const start = { incidents: 0, trust: Math.round(d.trustStart), welfare: Math.round(d.welfareStart) };
    return (design.tripwires || [])
      .map((tw) => ({ tw, value: start[tw.metric] }))
      .filter(({ tw, value }) => (tw.dir === 'below' ? value < tw.value : value > tw.value));
  }

  // Aim the backstop at the armed "drops below" rule (Trust or Reviewer Welfare) that is closest to
  // firing. The measure lands just above the line; the response that wins nothing back trips it.
  function aimBackstop(state, ev) {
    const run = state.run;
    const U = D.UNCERTAINTY;
    const shield = run.welfareShield || 0;
    const options = [];
    run.tripwires.forEach((tw, i) => {
      if (tw.fired != null || tw.dir !== 'below' || !['trust', 'welfare'].includes(tw.metric)) return;
      const worst = ev.options.find((o) => o.aimRestore && o.aimRestore[tw.metric] === 0);
      const d = worst ? -(worst.effect[tw.metric] || 0) * (tw.metric === 'welfare' ? 1 - shield : 1) : 0;
      if (d < 1) return;
      const land = tw.value + Math.floor(d / 2);
      const now = run[tw.metric];
      const drop = Math.max(0, now - land);
      if (drop <= U.maxDrop) options.push({ i, metric: tw.metric, land: Math.min(now, land), drop });
    });
    return options.sort((a, b) => a.drop - b.drop)[0] || null;
  }

  function tripwireEvent(state, cur) {
    const T = D.TRIPWIRES;
    const tw = state.run.tripwires[cur.tw];
    const text = T.event.text
      .replace('{rule}', tripwireRule(tw))
      .replace('{metric}', T.metrics[tw.metric].name)
      .replace('{value}', cur.value);
    const keep = T.actions[tw.action].keep;
    return {
      title: T.event.title,
      sfx: T.event.sfx,
      place: T.event.place,
      time: T.event.time,
      text,
      options: [
        { label: keep.label, effect: { ...keep.effect, flag: 'kept_tripwire' }, outcome: keep.outcome, tripwire: 'kept' },
        { label: T.break.label, effect: { ...T.break.effect, flag: 'broke_tripwire' }, outcome: T.break.outcome, tripwire: 'broken' },
      ],
    };
  }

  function sourceEvent(state, cur) {
    if (cur.kind === 'arc') return D.ARC.find((a) => a.id === cur.key);
    if (cur.kind === 'echo') return D.ECHOES[cur.key];
    if (cur.kind === 'suspension') return D.SUSPENSION;
    if (cur.kind === 'tripwire') return tripwireEvent(state, cur);
    return D.POOL.find((e) => e.id === cur.key);
  }

  // The event as the player sees it, with the variants fixed when it appeared.
  function eventFor(state, cur) {
    if (!cur) return null;
    const base = sourceEvent(state, cur);
    const aimed = (ev) => (cur.aim && ev.aimText && ev.aimText[cur.aim.metric] ? { ...ev, text: `${ev.text} ${ev.aimText[cur.aim.metric]}` } : ev);
    if (cur.variant == null && !cur.optionVariants) return aimed(base);
    const ev = withVariant(base, cur.variant);
    return aimed({ ...ev, options: base.options.map((o, i) => withVariant(o, cur.optionVariants && cur.optionVariants[i])) });
  }

  function optionAvailable(state, opt) {
    if (!opt.requires) return { ok: true };
    const { safeguard, flag } = opt.requires;
    if (safeguard && !safeguardIds(state.design, state.pivots).includes(safeguard)) {
      return { ok: false, why: `Requires: ${D.SAFEGUARDS[safeguard].name}` };
    }
    if (flag && !hasFlag(state.run, flag)) {
      const source = Object.values(D.PIVOTS).find((p) => p.flag === flag);
      return { ok: false, why: `Requires: ${source ? source.name : flag}` };
    }
    return { ok: true };
  }

  function applyEffect(state, e, notes) {
    const run = state.run;
    run.cash += e.cash || 0;
    for (const m of ['trust', 'legitimacy', 'safety', 'welfare', 'patience']) if (e[m]) adjust(run, m, e[m], notes);
    if (e.adoption) run.adoption = clamp(run.adoption * (1 + e.adoption), 0, 1);
    if (e.potential) run.potentialMult *= e.potential;
    if (e.revMult) run.revMult *= e.revMult;
    if (e.revenueLoss && run.yearInfo) {
      const lost = e.revenueLoss * run.yearInfo.revenue;
      run.cash -= lost;
      run.lastNet -= lost;
      run.totalRev -= lost;
    }
    if (e.setContract) Object.assign(run.contract, e.setContract);
    if (e.annual) run.extraAnnual += e.annual;
    if (e.valueMult) run.valueMult *= e.valueMult;
    if (e.cities) run.cities += e.cities;
    if (e.reachMult) {
      run.reachMult *= e.reachMult;
      run.reach *= e.reachMult;
    }
    if (e.delay) {
      // Months added to launch. If SENTINEL is already running this year, those months of revenue are lost too.
      const months = run.yearInfo ? run.yearInfo.active * 12 : 0;
      if (months > 0) {
        const lost = (run.yearInfo.revenue * Math.min(e.delay, months)) / months;
        run.cash -= lost;
        run.lastNet -= lost;
        run.totalRev -= lost;
      }
      run.delay += e.delay;
    }
    if (e.residual) {
      const dd = derive(runDesign(state), state.pivots, run.mods);
      for (const [k, m] of Object.entries(e.residual)) {
        let targets = [k];
        if (k === 'all') targets = CONCERN_IDS;
        if (k === 'top') targets = [dd.worst];
        for (const c of targets) run.mods[c] = (run.mods[c] || 1) * m;
      }
    }
    for (const f of [].concat(e.flag || [])) setFlag(run, f);
    if (e.echo) addEcho(run, e.echo);
  }

  // After every decision: floors, tripwires and memory.
  function checkpoint(state) {
    const run = state.run;
    if (run.welfare < D.AMANI.thresholds.struggling) setFlag(run, 'amani_gone');
    if (run.patience < 0) {
      run.ended = 'defunded';
      run.queue = [];
      return;
    }
    const front = [];
    // Floors and tripwires come first; if the year is full, they push out a secret or the public
    // event, and if there is nothing left to push out, they wait for a later decision.
    const fits = () => roomLeft(run, front.length) > 0 || (makeRoom(run) && roomLeft(run, front.length) > 0);
    if (run.legitimacy <= 0 && !run.suspensions.includes(run.year) && fits()) {
      run.suspensions.push(run.year);
      const lost = run.yearInfo ? run.yearInfo.revenue : 0;
      run.cash -= lost;
      run.lastNet -= lost;
      run.totalRev -= lost;
      adjust(run, 'patience', D.SUSPENSION.patience);
      front.push({ kind: 'suspension', key: 'SUSPENSION', lost });
    }
    run.tripwires.forEach((tw, i) => {
      if (tw.fired == null && tripped(run, tw) && fits()) {
        tw.fired = run.year;
        front.push({ kind: 'tripwire', key: `tripwire-${i}`, tw: i, value: metricValue(run, tw.metric) });
      }
    });
    run.queue = [...front, ...run.queue];
    fillPool(state);
  }

  function resolveEvent(state, idx) {
    const run = state.run;
    const cur = run.current;
    const ev = eventFor(state, cur);
    const opt = ev.options[idx];
    if (!optionAvailable(state, opt).ok) return;
    const notes = [];
    applyEffect(state, opt.effect, notes);
    if (cur.aim && opt.aimRestore) run[cur.aim.metric] = clamp(run[cur.aim.metric] + cur.aim.drop * (opt.aimRestore[cur.aim.metric] || 0));
    if (cur.kind === 'tripwire') run.tripwires[cur.tw].outcome = opt.tripwire;
    cur.resolved = true;
    cur.choice = idx;
    cur.notes = [...cur.notes, ...notes];
    run.ledger.push({
      year: run.year,
      event: ev.title,
      kind: cur.kind,
      key: cur.key,
      pi: opt.pi || null,
      choice: opt.label,
      outcome: opt.outcome,
      revenue: run.yearInfo.revenue,
      cash: run.cash,
      reach: run.reach,
      safety: run.safety,
      welfare: run.welfare,
      trust: run.trust,
      legitimacy: run.legitimacy,
      patience: run.patience,
    });
    checkpoint(state);
  }

  // What happens after the current event is resolved.
  function nextStep(run) {
    if (run.ended) return 'debrief';
    if (run.queue.length) return 'continue';
    if (run.year >= D.YEARS) return 'debrief';
    return 'year';
  }

  function advance(state) {
    const step = nextStep(state.run);
    if (step === 'continue') nextEvent(state);
    else if (step === 'year') beginYear(state);
    return step;
  }

  // Year 6 epilogue: echoes that would have surfaced after the game ended land now, with a fixed hit.
  function finishRun(state) {
    const run = state.run;
    if (run.finished) return;
    run.finished = true;
    tallyYear(run, run.year);
    for (const e of run.echoes) {
      if (e.done || e.surfaceYear == null) continue;
      e.done = true;
      const notes = [];
      adjust(run, 'trust', D.EPILOGUE_HIT.trust, notes);
      adjust(run, 'legitimacy', D.EPILOGUE_HIT.legitimacy, notes);
      run.epilogue.push({ id: e.id, text: D.ECHOES[e.id].epilogue, notes });
    }
  }

  // ---------- Phase IV ----------

  const LETTERS = [
    [93, 'A', 4.0], [90, 'A-', 3.7], [87, 'B+', 3.3], [83, 'B', 3.0], [80, 'B-', 2.7],
    [77, 'C+', 2.3], [73, 'C', 2.0], [70, 'C-', 1.7], [67, 'D+', 1.3], [60, 'D', 1.0], [0, 'F', 0],
  ];
  const letter = (s) => LETTERS.find(([min]) => s >= min);

  // Five grades: the four meters, plus Business (money, investor patience, cities served).
  function business(run, d) {
    const B = D.BUSINESS;
    const net5 = run.cash - D.BUDGET;
    const terminal = Math.max(0, run.lastNet) * B.terminalYears * (run.valueMult || 1);
    const value = net5 + terminal - d.overBudget * 0.5;
    const roi = value / d.capex;
    const money = clamp(B.moneyBase + roi * B.moneyPerRoi);
    const cities = clamp(B.citiesBase + (run.cities - 1) * B.perCity);
    const patience = clamp(run.patience);
    const score = clamp(B.weights.money * money + B.weights.patience * patience + B.weights.cities * cities);
    return { score, net5, terminal, value, roi, money, cities, patience };
  }

  function grade(run, d) {
    const b = business(run, d);
    const raw = {
      safety: clamp(run.safety),
      welfare: clamp(run.welfare),
      trust: clamp(run.trust),
      legitimacy: clamp(run.legitimacy - d.fine / 15 - d.regDelay * 0.6),
      business: b.score,
    };
    const dims = GRADE_IDS.map((id) => {
      const [, l, gp] = letter(raw[id]);
      return { id, score: Math.round(raw[id]), letter: l, gp };
    });
    const gpa = sum(dims, (x) => x.gp) / dims.length;
    const mean = sum(dims, (x) => x.score) / dims.length;
    return { dims, gpa, mean, roi: b.roi, value: b.value, net5: b.net5, terminal: b.terminal, business: b };
  }

  // ---------- "What your choices showed" (v2 5.2) ----------

  // Every moment where the player's choices showed or skipped a value, in game order.
  // Conditions for Phase I and II use the design as locked, not later contract changes.
  function piMoments(state) {
    const P = D.PI;
    const run = state.run;
    const out = [];
    const designState = { ...state, run: { ...run, contract: { ...state.design.contract } } };
    for (const r of P.design) if (matches(designState, r.if)) out.push({ where: r.where, did: r.did, shows: r.shows || [], skips: r.skips || [] });
    run.tripwires.forEach((tw) => {
      const T = P.tripwire;
      out.push({ where: 'Tripwire', did: T.set.did.replace('{rule}', tripwireRule(tw)), shows: T.set.shows, skips: [] });
      if (tw.outcome) {
        const t = T[tw.outcome];
        out.push({ where: 'Tripwire', did: t.did.replace('{year}', tw.fired), shows: t.shows || [], skips: t.skips || [], year: tw.fired });
      }
    });
    for (const row of run.ledger) {
      if (!row.pi) continue;
      out.push({ where: `Year ${row.year}`, did: row.pi.did, shows: row.pi.shows || [], skips: row.pi.skips || [], year: row.year, key: row.key });
    }
    return out;
  }

  TH.engine = {
    clamp, emptyDesign, emptyPivots, missing, isComplete, safeguardIds, contractTerms, capexOf, derive,
    pressureLabel, riskLabel, tripwireRule, trippedAtStart,
    startRun, beginYear, eventFor, optionAvailable, resolveEvent, nextStep, advance, finishRun,
    applyEffect, hasFlag, matches, rulingFor, amaniState,
    grade, letter, piMoments,
  };
})();
