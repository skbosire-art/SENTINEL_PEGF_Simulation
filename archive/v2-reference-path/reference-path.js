// Archived in v2 Phase 5 (5.3 "Remove the copyable answer"). This was the single best-balanced
// Phase I design, computed by testing every combination with average luck and shown on the
// debrief. It let players copy one answer. Replaced by three strong paths after a second
// playthrough (STRONG_PATHS in js/data.js). Not loaded by the game.

// ----- from js/engine.js -----
  // Auto-play using expected values (no event choices). Used for the reference path.
  function simulateExpected(design, pivots = emptyPivots()) {
    const d = derive(design, pivots);
    const run = startRun({ design, pivots, seed: 1 });
    for (let i = 0; i < D.YEARS; i++) {
      const y = yearDynamics(run, design, pivots);
      let pAny = 0;
      for (const ev of D.POOL.filter((e) => e.kind === 'incident')) {
        const p = incidentChance(y.dd.residual[ev.concern], y.exposure) / 2; // each incident can fire once
        applyIncidentHit(run, ev.severity, p);
        pAny += p;
      }
      applyCleanYear(run, Math.max(0, 1 - pAny));
    }
    return { run, d, grades: grade(run, d) };
  }

  // Best-balanced Phase I design by expected value. Removed in v2 Phase 5.
  function referencePath() {
    const sgIds = Object.keys(D.SAFEGUARDS);
    const opts = (k) => Object.keys(D.CONTRACT[k].options);
    let best = null;
    let count = 0;
    for (const rollout of Object.keys(D.ROLLOUT))
      for (const pay of opts('pay'))
        for (const cap of opts('cap'))
          for (const model of opts('model'))
            for (let mask = 0; mask < 1 << sgIds.length; mask++) {
              const design = { ...emptyDesign(), rollout, contract: { pay, cap, model }, safeguards: sgIds.filter((_, i) => mask & (1 << i)) };
              const { grades } = simulateExpected(design);
              count += 1;
              if (!best || grades.mean > best.grades.mean) best = { design, grades };
            }
    return { ...best, count };
  }


// ----- from js/ui.js -----
  const contractNames = (ct) => Object.entries(D.CONTRACT).map(([k, t]) => t.options[ct[k]].name).join(', ');

  // Reference path: removed in v2 Phase 5.
  function fillReference() {
    const el = document.getElementById('ref');
    if (!el) return;
    const ref = refCache || (refCache = E.referencePath());
    const { d, g } = results();
    const rd = ref.design;
    const names = (ids) => (ids.length ? ids.map((id) => D.SAFEGUARDS[id].name).join(', ') : 'None');
    const rows = [
      ['Rollout speed', d.ro.name, D.ROLLOUT[rd.rollout].name],
      ['Safeguards', names(E.safeguardIds(state.design, state.pivots)), names(rd.safeguards)],
      ['Reviewer contract', contractNames(state.run.contract), contractNames(rd.contract)],
      ['Grades', g.dims.map((x) => x.letter).join(' · '), ref.grades.dims.map((x) => x.letter).join(' · ')],
      ['GPA', g.gpa.toFixed(2), ref.grades.gpa.toFixed(2)],
    ];
    el.innerHTML = `<h3>Reference path</h3>
      <p class="small">We ran every Phase I combination for ${d.t.name} (${ref.count.toLocaleString()} designs) through the model with average luck, no pivots and no tripwires. This is the best-balanced design it found. It is a benchmark, not the "right answer". Notice that even the best design leaves some grades below A.</p>
      <div class="table-wrap"><table class="compare"><thead><tr><th></th><th>Your path</th><th>Reference</th></tr></thead><tbody>
      ${rows.map(([k, a, b]) => `<tr><th scope="row">${k}</th><td class="${a !== b ? 'diff' : ''}">${a}</td><td>${b}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

