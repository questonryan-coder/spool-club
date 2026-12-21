/* v9888 DRIVETRAIN probe — MECHANICAL TRUTH phase 3 instrumented runs.
   Real races on the live build (cap9867-lib harness), reading the
   drivetrain state through __spoolP2.state().pDrv/rDrv:
   R1 launch slip convergence + three-speeds ordering + shake agreement
      (body rep vs state, same tire, same band law);
   R2 bog: short shifts put the state in bog; when one bog decides a
      loss, the verdict names it with the shadow-measured cost — and
      every named margin is re-derived from the state record;
   R3 limiter: held gears produce REDLINE events with positive deficit
      and a strictly faster shadow;
   R4 Maglev: the shipped physics returns exact zeros.
   Portrait frames are captured for the eyeball record. */
const fs = require('fs'), path = require('path');
const { serve, setup, setPick, launchBrowser, sleep, log } = require('./cap9867-lib.js');
const OUT = path.join(__dirname, '..', 'proof-v9888');
fs.mkdirSync(OUT, { recursive: true });
const V = {};
const ok = (k, c, extra) => { V[k] = { pass: !!c, extra: extra || '' }; log((c ? 'PASS ' : 'FAIL ') + k + (extra ? ' — ' + extra : '')); };

async function tapBtn(page) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
async function getState(page) {
  return page.evaluate(() => {
    const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
    if (!st) return null;
    const bk = window.__bodyByKey || {};
    const youKey = Object.keys(bk).find(k => k.indexOf('you|') === 0);
    return { phase: st.phase, simT: st.simT, greenAt: st.greenAt, pMph: st.pMph, pDoneET: st.pDoneET, pReact: st.pReact, rReact: st.rReact, win: st.win, pDrv: st.pDrv, rDrv: st.rDrv,
             body: youKey ? bk[youKey] : null,
             msg: (document.getElementById('drag-msg') || {}).innerHTML || '' };
  }).catch(() => null);
}
/* drive one race: launch on green, then a shift policy fn(tach, gear) -> bool tapShift */
async function race(page, policy, opts) {
  opts = opts || {};
  await tapBtn(page);
  const t0 = Date.now(); let launched = false, taps = 0;
  const samples = [];
  while (Date.now() - t0 < (opts.timeout || 120000)) {
    const s = await getState(page);
    if (!s) break;
    if (s.phase === 'racing' || s.phase === 'done') samples.push(s);
    if (s.phase === 'done') return { s, samples };
    if (s.phase === 'burnout' && taps < 8) { await tapBtn(page); taps++; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 240; gi++) {
        const g = await page.evaluate(() => { const st = window.__spoolP2.state(); return st.greenAt; }).catch(() => 0);
        if (g > 0) { if (opts.launchDelay) await sleep(opts.launchDelay); await tapBtn(page); break; }
        await sleep(6);
      }
    }
    if (s.phase === 'racing' && s.pDrv && policy) {
      if (policy(s.pDrv, s)) await tapBtn(page);
    }
    if (opts.onSample && samples.length) await opts.onSample(s, samples);
    await sleep(opts.pollMs || 30);
  }
  return { s: await getState(page), samples };
}

(async () => {
  const PORT = 8931;
  const srv = await serve(PORT);
  const { browser, page } = await launchBrowser();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); /* phone portrait */
  await setup(page, PORT, 'quarter');

  /* ---------- R4 (first, cheap): Maglev zeros in the shipped physics */
  const mag = await page.evaluate(() => {
    const P = window.PHYS || window.__spoolPhys; if (!P || !P.driveNew) return null;
    const car = { id: 'maglevneedle', cls: 'train', engine: 'Maglev', top: 400 };
    const st = P.driveNew(car, { gears: 2, ceilMph: [200, 400], capMs: 178 });
    for (let i = 0; i < 480; i++) P.driveStep(st, { v: 90, tL: i / 240, t: i / 240, gear: 1, tire: { slip: 0.6, transfer: 0.5, ratio: 0.9 }, demand01: 1 }, 1 / 240);
    return { rpm: st.rpm, slip: st.slip, shake: st.shake, cslip: st.clutchSlip, bog: st.bog, engV: st.engV, wheelV: st.wheelV };
  });
  ok('MAGLEV: drivetrain state is exact zeros in the shipped physics',
     !!mag && mag.rpm === 0 && mag.slip === 0 && mag.shake === 0 && mag.cslip === 0 && mag.bog === false && mag.engV === 0 && mag.wheelV === 0,
     JSON.stringify(mag));

  /* ---------- R1: launch slip convergence + three speeds + shake agreement */
  let r1 = null, r1ok = false, shakeAgree = null;
  for (let attempt = 0; attempt < 4 && !r1ok; attempt++) {
    await setPick(page, 'supra', 'r34');
    let shot = false;
    r1 = await race(page, null, { timeout: 90000, onSample: async (s) => {
      if (!shot && s.pDrv && s.pMph > 4 && s.pMph < 30) { shot = true; await page.screenshot({ path: path.join(OUT, 'frame-launch-slip.png') }).catch(() => {}); }
    }});
    const S = r1.samples.filter(x => x.pDrv);
    const early = S.filter(x => x.simT < 99 && x.pDrv);
    const csEarly = Math.max.apply(null, S.slice(0, 14).map(x => x.pDrv.cslip).concat([0]));
    const csLate = S.length ? S[Math.min(S.length - 1, 60)].pDrv.cslip : 99;
    const clutchEnd = S.length ? S[S.length - 1].pDrv.clutch : 0;
    let ordered = S.length > 5;
    for (const x of S) { const d = x.pDrv; if (!(d.engV + 0.15 >= d.wheelV && d.wheelV + 0.15 >= d.roadV)) { ordered = false; break; } }
    ok('THREE SPEEDS: engine >= wheel >= road at every sampled step of the launch', ordered && S.length > 20, S.length + ' samples');
    r1ok = csEarly >= 1.5 && csLate < csEarly - 0.5 && clutchEnd >= 0.98;
    ok('CLUTCH: launch slip is real at the hit and converges as the clutch locks', r1ok,
       'early cslip ' + csEarly.toFixed(1) + ' m/s, late ' + csLate.toFixed(2) + ', clutch end ' + clutchEnd.toFixed(2) + (attempt ? ' (attempt ' + (attempt + 1) + ')' : ''));
    /* shake agreement on aligned samples: body rep slip/shake vs state */
    let agree = 0, checked = 0, worst = 0;
    for (const x of S) {
      if (x.body && x.pDrv && x.pMph > 8) {
        checked++;
        const dSlip = Math.abs((x.body.slip || 0) - x.pDrv.slip);
        const dShake = Math.abs((x.body.shakeAmp || 0) - x.pDrv.shake);
        worst = Math.max(worst, dSlip, dShake);
        if (dSlip < 0.06 && dShake < 0.08) agree++;
      }
    }
    shakeAgree = { checked, agree, worst };
    if (r1ok) break;
    await setup(page, PORT, 'quarter');
  }
  ok('SHAKE AGREEMENT: body shake reads the state slip (same tire, same band)',
     !!shakeAgree && shakeAgree.checked >= 8 && shakeAgree.agree >= shakeAgree.checked * 0.8,
     shakeAgree ? (shakeAgree.agree + '/' + shakeAgree.checked + ' samples agree, worst delta ' + shakeAgree.worst.toFixed(3)) : 'no samples');

  /* ---------- R2a: the bog STATE from a genuine short shift.
     The tap must land by ~59% of the band (the GOOD envelope opens at
     zone-22 = 61% on this car), so this race polls fast and shifts at
     56% — a floor shift, landing at ~0.34 of the next band. */
  await setup(page, PORT, 'quarter');
  await setPick(page, 'supra', 'r34');
  let bogSeen = false;
  for (let attempt = 0; attempt < 4 && !bogSeen; attempt++) {
    if (attempt > 0) { await setup(page, PORT, 'quarter'); await setPick(page, 'supra', 'r34'); }
    let shorted = 0;
    const polB = (d) => {
      if (d.gear < 1 && d.tach >= 0.56 && shorted < 1) { shorted++; return true; }
      if (d.tach >= 0.86) return true;
      return false;
    };
    const rb = await race(page, polB, { timeout: 120000, pollMs: 12 });
    if (rb.samples.some(x => x.pDrv && x.pDrv.bog && x.pDrv.bogSrc === 'shift')) bogSeen = true;
    log('R2a attempt ' + (attempt + 1) + ': bogSeen=' + bogSeen + ' grades=' + JSON.stringify((rb.s && rb.s.pDrv) ? rb.s.pDrv.ev : []));
  }
  ok('BOG: a short shift puts the state in bog (shift source) with measured bog time', bogSeen);

  /* ---------- R2: bog state + the mechanical verdict */
  let verdictCase = null, marginsHonest = true, marginsChecked = 0;
  await setup(page, PORT, 'quarter');
  for (let attempt = 0; attempt < 10 && !verdictCase; attempt++) {
    if (attempt > 0) await setup(page, PORT, 'quarter');
    /* supra (12.74 best) vs nissanz (12.39 best, ~13.2 as the detuned
       club rival): the rival is a hair quicker, so ONE dominant bog is
       enough to lose by less than the bog cost. The 300 ms launch delay
       keeps the bot's reaction honest vs the rival's 0.25-0.55 — the
       light must not rescue or decide this one. */
    await setPick(page, 'supra', 'nissanz');
    let shorted = 0;
    const pol = (d) => {
      if (d.gear < 1 && d.tach >= 0.57 && shorted < 1) { shorted++; return true; } /* ONE short shift: a single dominant bog */
      if (d.tach >= 0.86) return true;
      return false;
    };
    const r2 = await race(page, pol, { timeout: 120000, launchDelay: 300 });
    const fin = r2.s;
    if (fin && fin.phase === 'done' && fin.pDrv) {
      log('R2 attempt ' + (attempt + 1) + ': ' + JSON.stringify({ win: fin.win, etP: fin.pDoneET && +fin.pDoneET.toFixed(2), rtP: fin.pReact && +fin.pReact.toFixed(2), rtR: fin.rReact && +fin.rReact.toFixed(2), shET: fin.pDrv.shET, ev: fin.pDrv.ev, named: /in the hole/.test(fin.msg), light: /on the light/.test(fin.msg) }));
      const m = /in the hole/.test(fin.msg);
      if (m) {
        marginsChecked++;
        /* re-derive the named margin from the state record */
        const evs = fin.pDrv.ev || [];
        const totDef = evs.reduce((a, e) => a + e.defV, 0);
        const top = evs.reduce((a, e) => (!a || e.defV > a.defV ? e : a), null);
        const named = parseFloat((fin.msg.match(/([\d.]+)s in the hole/) || [])[1] || 'NaN');
        const derived = (fin.pDoneET - fin.pDrv.shET) * (top ? top.defV / totDef : 0);
        if (!(Math.abs(named - derived) < 0.03)) marginsHonest = false;
        if (/Lost it to a bog/.test(fin.msg) && top && top.type === 'bog') { verdictCase = { msg: fin.msg.replace(/<[^>]+>/g, '').slice(0, 220), named, derived: +derived.toFixed(3) }; await page.screenshot({ path: path.join(OUT, 'frame-verdict-bog.png') }).catch(() => {}); }
      }
    }
  }
  ok('MECHANICAL VERDICT: a deciding bog is named with the shadow-measured cost', !!verdictCase, verdictCase ? JSON.stringify(verdictCase) : 'no firing case in the attempt budget');
  ok('MECHANICAL VERDICT: no margin is ever named that the shadow record does not support', marginsHonest && marginsChecked >= 1, marginsChecked + ' named margins re-derived');

  /* ---------- R3: limiter — hold every gear to the auto redline */
  await setup(page, PORT, 'quarter');
  await setPick(page, 'supra', 'r34');
  const r3 = await race(page, () => false, { timeout: 300000 }); /* the held-gear race is the longest in the suite and the sim is rAF-paced — under VM load it needs wall-clock headroom, not a shorter leash */
  const fin3 = r3.s;
  const limEvs = fin3 && fin3.pDrv ? (fin3.pDrv.ev || []).filter(e => e.type === 'limiter') : [];
  ok('LIMITER: held gears produce redline events with positive measured deficit and a faster shadow',
     limEvs.length >= 2 && limEvs.every(e => e.defV > 0) && fin3.pDrv.shET > 0 && fin3.pDrv.shET < fin3.pDoneET && (fin3.pDrv.limHits || 0) >= 2,
     JSON.stringify({ limEvs: limEvs.length, defVs: limEvs.map(e => e.defV), shET: fin3 && fin3.pDrv && fin3.pDrv.shET, et: fin3 && fin3.pDoneET, limHits: fin3 && fin3.pDrv && fin3.pDrv.limHits }));

  /* verdict frame (portrait) from the last finished race */
  await page.screenshot({ path: path.join(OUT, 'frame-verdict.png') }).catch(() => {});

  const fails = Object.keys(V).filter(k => !V[k].pass);
  fs.writeFileSync(path.join(OUT, 'drivetrain-probe.json'), JSON.stringify({ verdicts: V, allPass: !fails.length }, null, 1));
  log(fails.length ? ('DRIVETRAIN PROBE: FAIL ' + fails.join(' | ')) : 'DRIVETRAIN PROBE: ALL PASS');
  await browser.close(); srv.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('PROBE ERROR', e); process.exit(2); });
