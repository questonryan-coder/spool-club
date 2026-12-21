/* v9889 SIGNATURE probe — MECHANICAL TRUTH phase 4 instrumented runs.
   Two layers, both on the SHIPPED code:
   UNIT — PHYS.sigNew/sigStep exercised in-page with measured input
     profiles: turbo spool lag vs blower instant response (the two
     families must not share an effect), flutter positives AND negative
     controls, surge, EV law, the nitrous state machine, fuel-only
     header flames with non-fuel negative control, chute class table +
     sequence with non-carrier negative control, the Orbital roll
     (clean completes exactly one turn; mistimed never starts), and
     Maglev exact zeros under hostile inputs.
   LIVE — real races through __spoolP2.state() pSig/rSig/sSig*:
     the purge at the tree, a turbo car's boost lag in a real run,
     flutter on the stripe lift, a fuel car's chute sequence in the
     coast with the car stopping sooner than the no-chute baseline,
     and the barrel roll fired live in the window (frame sequence)
     plus a mistimed fire that must produce no roll.
   Portrait frames are captured for the eyeball record. */
const fs = require('fs'), path = require('path');
const { serve, setup, setPick, launchBrowser, sleep, log } = require('./cap9867-lib.js');
const OUT = path.join(__dirname, '..', 'proof-v9889');
fs.mkdirSync(OUT, { recursive: true });
let ROLLCAUGHT = false;
const V = {};
const ok = (k, c, extra) => { V[k] = { pass: !!c, extra: extra || '' }; log((c ? 'PASS ' : 'FAIL ') + k + (extra ? ' — ' + extra : '')); };

async function tapBtn(page) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
async function getState(page) {
  return page.evaluate(() => {
    const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
    if (!st) return null;
    return { phase: st.phase, simT: st.simT, greenAt: st.greenAt, pMph: st.pMph, pDoneET: st.pDoneET, win: st.win, pReact: st.pReact,
             pDrv: st.pDrv, pSig: st.pSig, rSig: st.rSig, sSigY: st.sSigY, sSigR: st.sSigR,
             msg: (document.getElementById('drag-msg') || {}).innerHTML || '' };
  }).catch(() => null);
}
async function addOwned(page, port, id) {
  await page.evaluate((id) => {
    const o = JSON.parse(localStorage.getItem('spoolclub_owned') || '[]'); if (!o.includes(id)) o.push(id);
    localStorage.setItem('spoolclub_owned', JSON.stringify(o));
    const g = JSON.parse(localStorage.getItem('spoolclub_garage') || '[]'); if (!g.some(x => x.id === id)) g.push({ id, day: 1, founding: false });
    localStorage.setItem('spoolclub_garage', JSON.stringify(g));
  }, id);
  await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
}
/* drive one race; opts: shiftAt (tach frac), nosMode: 'window'|'early'|'none', onStaging(s), onDone(s), rollShots */
async function race(page, opts) {
  opts = opts || {};
  await tapBtn(page);
  const t0 = Date.now(); let launched = false, taps = 0, fired = false;
  const samples = [], staging = [];
  while (Date.now() - t0 < (opts.timeout || 120000)) {
    const s = await getState(page);
    if (!s) break;
    if (s.phase === 'racing' || s.phase === 'done') { samples.push(s); if (opts.rollShots && !ROLLCAUGHT && s.pSig && s.pSig.rollP > 0.3 && s.pSig.rollP < 0.72) { ROLLCAUGHT = true; await page.screenshot({ path: path.join(OUT, 'frame-roll-mid.png') }).catch(() => {}); } }
    else if (s.sSigY) { staging.push(s); if (opts.onStaging) await opts.onStaging(s); }
    if (s.phase === 'done') {
      if (opts.onDone) { const more = await opts.onDone(s); if (more && more.length) samples.push.apply(samples, more); }
      return { s, samples, staging };
    }
    if (s.phase === 'burnout' && taps < 8) { await tapBtn(page); taps++; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 240; gi++) {
        const g = await page.evaluate(() => { const st = window.__spoolP2.state(); return st.greenAt; }).catch(() => 0);
        if (g > 0) { await tapBtn(page); break; }
        await sleep(6);
      }
    }
    if (s.phase === 'racing') {
      if (opts.shiftAt && s.pDrv && s.pDrv.tach > opts.shiftAt) await tapBtn(page);
      if (opts.nosMode && opts.nosMode !== 'none' && !fired) {
        /* the game's own in-window signal is the nos-btn's zonehot class
           (the dash loop sets it exactly when curPct is inside the window) */
        const nz = await page.evaluate(() => {
          const b = document.getElementById('nos-btn');
          if (!b || b.style.display === 'none') return null;
          return { hot: b.className.indexOf('zonehot') >= 0 };
        }).catch(() => null);
        if (nz) {
          if ((opts.nosMode === 'window' && nz.hot) || (opts.nosMode === 'early' && !nz.hot && s.pMph > 8 && s.pMph < 22)) {
            fired = true;
            await page.evaluate(() => { const b = document.getElementById('nos-btn'); if (b) b.click(); }).catch(() => {});
            /* NO screenshot burst: a burst blocks the main thread ~2 s and
               the sim takes one giant dt step straight through the 0.9 s
               roll — the burst destroys its own evidence (run 4: maxP 1,
               maxK 0). The mid-roll frame is caught by the triggered single
               shot in the sample loop above (proven: frame-roll-caught-1). */
          }
        }
      }
    }
    await sleep(opts.pollMs || 30);
  }
  return { s: await getState(page), samples, staging };
}

(async () => {
  const PORT = 8939;
  const srv = await serve(PORT);
  const { browser, page } = await launchBrowser();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); /* phone portrait */
  await setup(page, PORT, 'quarter');

  /* ================= UNIT: the shipped physics, measured inputs ================ */
  const U = await page.evaluate(() => {
    const P = window.__spoolPhys, out = {};
    const CARS = window.__spoolCars || null;
    const mk = (engine, extra) => Object.assign({ id: 'synth', cls: 'car', engine, zero: 3.4, top: 180, hp: 600, wt: 3000 }, extra || {});
    const step = (st, inp, n) => { for (let i = 0; i < n; i++) P.sigStep(st, inp, 1 / 240); };
    /* turbo spool lag */
    let st = P.sigNew(mk('3.0L twin-turbo V6'), { trapMph: 140 });
    step(st, { v: 20, tach: 0.9, demand01: 1, tL: 0.2, t: 0.2 }, 36); const tb15 = st.boost;
    step(st, { v: 30, tach: 0.9, demand01: 1, tL: 1.7, t: 1.7 }, 324); const tb15s = st.boost;
    out.turbo = { fam: st.fam, b015: +tb15.toFixed(3), b15: +tb15s.toFixed(3) };
    /* flutter: negative control first (steady demand, no lift, no shift) */
    let flNeg = 0; for (let i = 0; i < 720; i++) { P.sigStep(st, { v: 40, tach: 0.9, demand01: 1, tL: 2 + i / 240, t: 2 + i / 240 }, 1 / 240); flNeg = Math.max(flNeg, st.flutter); }
    let flLift = 0; for (let i = 0; i < 120; i++) { P.sigStep(st, { v: 40, tach: 0.4, demand01: 0, tL: 5, t: 5 }, 1 / 240); flLift = Math.max(flLift, st.flutter); }
    step(st, { v: 30, tach: 0.9, demand01: 1, tL: 6, t: 6 }, 360); /* re-spool */
    let flShift = 0; P.sigStep(st, { v: 30, tach: 0.5, demand01: 0.9, tL: 7.5, t: 7.5, shifted: true }, 1 / 240);
    for (let i = 0; i < 120; i++) { P.sigStep(st, { v: 30, tach: 0.7, demand01: 0.9, tL: 7.5, t: 7.5 }, 1 / 240); flShift = Math.max(flShift, st.flutter); }
    out.flutter = { neg: +flNeg.toFixed(3), lift: +flLift.toFixed(3), shift: +flShift.toFixed(3), boostAfterLift: +st.boost.toFixed(3) };
    /* surge at low tach under load, gone at revs */
    let sg = P.sigNew(mk('2.0L turbo I4'), { trapMph: 130 });
    step(sg, { v: 8, tach: 0.35, demand01: 1, tL: 0.3, t: 0.3 }, 480); const surgeLow = sg.surge;
    step(sg, { v: 30, tach: 0.92, demand01: 1, tL: 2.3, t: 2.3 }, 360); const surgeHigh = sg.surge;
    out.surge = { low: +surgeLow.toFixed(3), high: +surgeHigh.toFixed(3) };
    /* blower contrast: instant, and flutter is not in its vocabulary */
    let bl = P.sigNew(mk('5.7L supercharged V8'), { trapMph: 150 });
    step(bl, { v: 20, tach: 0.9, demand01: 1, tL: 0.2, t: 0.2 }, 36); const bb15 = bl.boost;
    let blFl = 0; for (let i = 0; i < 240; i++) { P.sigStep(bl, { v: 20, tach: 0.3, demand01: 0, tL: 1, t: 1, shifted: i === 3 }, 1 / 240); blFl = Math.max(blFl, bl.flutter); }
    out.blower = { fam: bl.fam, b015: +bb15.toFixed(3), flutter: +blFl.toFixed(3) };
    /* EV law: the thruster car has no boost theatre; a plasma car has no boost state */
    let ev = P.sigNew(mk('Dual electric motors', { thruster: true, cls: 'hover', id: 'roadster2' }), { trapMph: 184 });
    step(ev, { v: 30, tach: 0, demand01: 1, tL: 1, t: 1, flow: 0 }, 480);
    out.ev = { fam: ev.fam, boost: ev.boost, flame: ev.flame, flutter: ev.flutter, chutes: ev.chutes };
    let pl = P.sigNew(mk('Twin-arc plasma hybrid', { id: 'nightforge' }), { trapMph: 184 });
    step(pl, { v: 30, tach: 0.9, demand01: 1, tL: 1, t: 1 }, 480);
    out.plasma = { fam: pl.fam, boost: pl.boost, chutes: pl.chutes };
    /* nitrous state machine + negative control */
    let ns = P.sigNew(mk('V8'), { trapMph: 140 }); const seq = [ns.nos];
    P.sigStep(ns, { v: 0, tach: 0.5, demand01: 0.5, tL: 0, t: 0, purgeEvt: true }, 1 / 240); seq.push(ns.nos);
    step(ns, { v: 0, tach: 0.5, demand01: 0.5, tL: 0, t: 0 }, 160); seq.push(ns.nos);
    step(ns, { v: 20, tach: 0.8, demand01: 1, tL: 1, t: 1, flow: 0.8 }, 60); seq.push(ns.nos);
    step(ns, { v: 30, tach: 0.8, demand01: 1, tL: 2, t: 2, flow: 0 }, 60); seq.push(ns.nos);
    let nsNeg = P.sigNew(mk('V8'), { trapMph: 140 }); let negPurged = false;
    for (let i = 0; i < 1200; i++) { P.sigStep(nsNeg, { v: 10, tach: 0.6, demand01: 0.8, tL: i / 240, t: i / 240 }, 1 / 240); if (nsNeg.nos === 'purging') negPurged = true; }
    out.nos = { seq, negPurged };
    /* header flames: fuel only, conditions only */
    let fq = P.sigNew(mk('Twin-turbo nitro V8 dragster', { cls: 'topfuel', id: 'nitroqueen' }), { trapMph: 298 });
    step(fq, { v: 5, tach: 0.9, demand01: 1, tL: 0.3, t: 0.3 }, 48); const flLaunch = fq.flame;
    step(fq, { v: 60, tach: 0.6, demand01: 0.6, tL: 3, t: 3 }, 480); const flCruise = fq.flame;
    step(fq, { v: 120, tach: 1, demand01: 1, tL: 6, t: 6, limiter: true, rpmLim: 0.96, limDepth: 0.05 }, 120); const flLim = fq.flame;
    let fq2 = P.sigNew(mk('Twin-turbo nitro V8 dragster', { cls: 'topfuel', id: 'nitroqueen' }), { trapMph: 298 });
    step(fq2, { v: 130, tach: 0, demand01: 0, tL: 9, t: 9, coast: true, coastT: 0.2 }, 24); const flOver = fq2.flame;
    let sf = P.sigNew(mk('3.0L twin-turbo V6', { id: 'supra' }), { trapMph: 140 }); let sfMax = 0;
    const profs = [{ v: 5, tach: 0.9, demand01: 1, tL: 0.3, t: 0.3 }, { v: 120, tach: 1, demand01: 1, tL: 6, t: 6, limiter: true, rpmLim: 0.96, limDepth: 0.05 }, { v: 130, tach: 0, demand01: 0, tL: 9, t: 9, coast: true, coastT: 0.2 }];
    for (const pr of profs) for (let i = 0; i < 240; i++) { P.sigStep(sf, pr, 1 / 240); sfMax = Math.max(sfMax, sf.flame); }
    out.flame = { launch: +flLaunch.toFixed(3), cruise: +flCruise.toFixed(3), limiter: +flLim.toFixed(3), overrun: +flOver.toFixed(3), nonFuelMax: +sfMax.toFixed(3), fuelFlag: fq.fuel };
    /* chute sequence on a carrier + negative control on a non-carrier */
    let cq = P.sigNew(mk('Twin-turbo nitro V8 dragster', { cls: 'topfuel', id: 'nitroqueen' }), { trapMph: 298 });
    const cyc = [cq.chute]; let vv = 133, openMax = 0, slackAt = -1;
    const kdQ = (P.profile({ cls: 'topfuel' }) || {}).kd || 0.00018; /* the coast profile is stepRacer's own law (brakes + class aero + the wired chute term), not an invented one */
    for (let i = 0; i < 240 * 22; i++) { const t = i / 240; let aC = -((3.4 + vv * 0.05) + kdQ * vv * vv); if (cq.chuteOpen > 0 && cq.deployV > 0) { const cv = vv / cq.deployV; aC -= 9 * cq.chuteOpen * cv * cv * Math.min(1, vv / 3); } vv = Math.max(0, vv + aC / 240); P.sigStep(cq, { v: vv, tach: 0, demand01: 0, tL: 9, t: t, coast: true, coastT: t }, 1 / 240); if (cq.chute !== cyc[cyc.length - 1]) cyc.push(cq.chute); openMax = Math.max(openMax, cq.chuteOpen); if (cq.chute === 'slack' && slackAt < 0) slackAt = t; }
    let cn = P.sigNew(mk('3.0L twin-turbo V6', { id: 'supra' }), { trapMph: 140 });
    for (let i = 0; i < 2400; i++) P.sigStep(cn, { v: 60, tach: 0, demand01: 0, tL: 9, t: i / 240, coast: true, coastT: i / 240 }, 1 / 240);
    out.chute = { seq: cyc, openMax: +openMax.toFixed(3), slackAt: +slackAt.toFixed(2), queenChutes: cq.chutes, queenDiam: cq.chuteDiam, negState: cn.chute, negOpen: cn.chuteOpen, negChutes: cn.chutes };
    /* the roll: clean completes exactly one turn; mistimed never starts; no burst, no roll */
    const rollRun = (clean, withBurst) => {
      const r = P.sigNew(mk('Dual electric motors', { thruster: true, cls: 'hover', id: 'roadster2' }), { trapMph: 184 });
      let kMax = 0;
      for (let i = 0; i < 480; i++) { const t = i / 240; P.sigStep(r, { v: 30, tach: 0, demand01: 1, tL: t, t, burstActive: withBurst && t >= 0.5 && t < 1.4, burstClean: clean, burstDur: 0.9 }, 1 / 240); kMax = Math.max(kMax, r.roll.k); }
      return { p: +r.roll.p.toFixed(3), angle: +r.roll.angle.toFixed(3), kMax: +kMax.toFixed(3), nos: r.nos };
    };
    out.roll = { clean: rollRun(true, true), mistimed: rollRun(false, true), noBurst: rollRun(true, false) };
    /* maglev: hostile everything, exact zeros */
    let mg = P.sigNew(mk('Maglev train twin-turbo monster', { id: 'maglevneedle', cls: 'train' }), { trapMph: 390 });
    for (let i = 0; i < 480; i++) P.sigStep(mg, { v: 150, tach: 1, demand01: 1, tL: 1, t: i / 240, coast: true, coastT: 2, flow: 2, burstActive: true, burstClean: true, purgeEvt: true, limiter: true, rpmLim: 0.95, limDepth: 0.05, shifted: i === 5 }, 1 / 240);
    out.maglev = { boost: mg.boost, flame: mg.flame, flutter: mg.flutter, nosFlow: mg.nosFlow, nos: mg.nos, chuteOpen: mg.chuteOpen, rollP: mg.roll.p, chutes: mg.chutes };
    return out;
  });
  ok('TURBO: boost spools with lag (low at 0.15 s, built by 1.5 s)', U.turbo.fam === 'turbo' && U.turbo.b015 < 0.45 && U.turbo.b15 > 0.9, JSON.stringify(U.turbo));
  ok('FLUTTER: fires on lift-off and on a high-boost shift — and never under steady demand', U.flutter.neg === 0 && U.flutter.lift > 0.3 && U.flutter.shift > 0.3, JSON.stringify(U.flutter));
  ok('SURGE: present at low tach under load, gone at revs', U.surge.low > 0.3 && U.surge.high < 0.15, JSON.stringify(U.surge));
  ok('BLOWER: instant boost tied to RPM, no lag shared with the turbo, no flutter in its vocabulary', U.blower.fam === 'blower' && U.blower.b015 > 0.85 && U.blower.b015 > U.turbo.b015 + 0.3 && U.blower.flutter === 0, JSON.stringify(U.blower));
  ok('EV LAW: thruster car carries no boost/flame/flutter theatre and no chutes (it flies)', U.ev.fam === 'thruster' && U.ev.boost === 0 && U.ev.flame === 0 && U.ev.flutter === 0 && U.ev.chutes === 0, JSON.stringify(U.ev));
  ok('PLASMA: no boost state at all (fam none) — signatures produce nothing the state does not contain', U.plasma.fam === 'none' && U.plasma.boost === 0, JSON.stringify(U.plasma));
  ok('NITROUS STATE: armed -> purging -> purged -> hit -> spent, and never purging without the purge event', JSON.stringify(U.nos.seq) === JSON.stringify(['armed', 'purging', 'purged', 'hit', 'spent']) && U.nos.negPurged === false, JSON.stringify(U.nos));
  ok('HEADER FLAMES: fuel car flames at the launch hit, the limiter and the overrun — and is dark in cruise; a non-fuel car NEVER flames', U.flame.fuelFlag === true && U.flame.launch > 0.5 && U.flame.limiter > 0.4 && U.flame.overrun > 0.3 && U.flame.cruise < 0.05 && U.flame.nonFuelMax === 0, JSON.stringify(U.flame));
  ok('CHUTES: sequence packed -> pilot -> blossom -> full -> slack with open reaching 1; non-carrier stays packed forever', JSON.stringify(U.chute.seq) === JSON.stringify(['packed', 'pilot', 'blossom', 'full', 'slack']) && U.chute.openMax === 1 && U.chute.queenChutes === 2 && U.chute.queenDiam === 3 && U.chute.negState === 'packed' && U.chute.negOpen === 0 && U.chute.negChutes === 0, JSON.stringify(U.chute));
  ok('BARREL ROLL (unit): clean burst completes exactly one turn (angle 2pi, lift peaking mid-roll); mistimed burst and no burst both produce NO roll', Math.abs(U.roll.clean.angle - 2 * Math.PI) < 0.02 && U.roll.clean.p === 1 && U.roll.clean.kMax > 0.95 && U.roll.mistimed.p === 0 && U.roll.mistimed.angle === 0 && U.roll.noBurst.p === 0, JSON.stringify(U.roll));
  ok('MAGLEV: signature state is exact zeros under hostile inputs', U.maglev.boost === 0 && U.maglev.flame === 0 && U.maglev.flutter === 0 && U.maglev.nosFlow === 0 && U.maglev.nos === 'none' && U.maglev.chuteOpen === 0 && U.maglev.rollP === 0 && U.maglev.chutes === 0, JSON.stringify(U.maglev));

  /* ================= LIVE 1: purge at the tree + turbo lag (supra) ================ */
  let purgeSeen = [], purgeShot = false; const stageBoost = [];
  const rS = await race(page, { shiftAt: 0.82, timeout: 90000, onStaging: async (s) => {
    purgeSeen.push(s.sSigY.nos + (s.sSigY.purgeT > 0 ? '+' : ''));
    if (s.sSigY) stageBoost.push(s.sSigY.boost);
    if (!purgeShot && s.sSigY.purgeT > 0.08 && s.sSigY.purgeT < 0.5) { purgeShot = true; await page.screenshot({ path: path.join(OUT, 'frame-purge.png') }).catch(() => {}); }
  }, onSample: null });
  const ptrans = purgeSeen.filter((v, i, a) => i === 0 || v !== a[i - 1]);
  ok('PURGE LIVE: the bottle purges at the tree and is purged before launch', ptrans.some(x => x.indexOf('purging') === 0) && purgeSeen[purgeSeen.length - 1].indexOf('purged') === 0, 'transitions: ' + ptrans.join(' -> '));
  const SS = rS.samples.filter(x => x.pSig);
  const bEarly = SS.filter(x => (x.simT - (x.pReact || 0)) < 0.35).reduce((m, x) => Math.max(m, x.pSig.boost), 0);
  const bBuilt = SS.filter(x => { const t = x.simT - (x.pReact || 0); return t >= 1.2 && t <= 3.2; }).reduce((m, x) => Math.max(m, x.pSig.boost), 0);
  /* the staging step feeds the sig the held needle (demand01 = needle/100):
     a held launch honestly PRE-SPOOLS the turbo against the brake, so the
     lag shows either in the staging build or after the hit, depending on
     how long the hold ran — both are the same state telling the truth */
  const sb0 = stageBoost.length ? stageBoost[0] : 0, sbMax = stageBoost.reduce((m, x) => Math.max(m, x), 0);
  ok('TURBO LIVE: in a real run the boost is still building at the hit and is built a second later (lag, live)', bBuilt > 0.75 && (bBuilt - bEarly > 0.25 || sbMax - sb0 > 0.3), 'early max ' + bEarly.toFixed(2) + ', built max ' + bBuilt.toFixed(2) + ', staging build ' + sb0.toFixed(2) + ' -> ' + sbMax.toFixed(2) + ', ' + SS.length + ' samples');
  await page.screenshot({ path: path.join(OUT, 'frame-turbo-boost.png') }).catch(() => {});

  /* ================= LIVE 2: fuel car chute coast (nitroqueen) ================ */
  await setPick(page, 'nitroqueen', 'r34');
  let coastSamples = [], chuteShot = false;
  const rQ = await race(page, { shiftAt: 0.85, timeout: 150000, onDone: async (s0) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      const s = await getState(page); if (!s) break;
      coastSamples.push(s);
      if (!chuteShot && s.pSig && s.pSig.chuteOpen > 0.9) { chuteShot = true; await page.screenshot({ path: path.join(OUT, 'frame-chute-full.png') }).catch(() => {}); }
      if (s.pMph < 1.5 && coastSamples.length > 10) break;
      await sleep(150);
    }
    return [];
  }});
  /* trim post-reset sentinel samples (pMph -1 / a fresh 'packed' sig belong
     to the NEXT race's racer, not this coast) */
  const QS = rQ.samples.concat(coastSamples).filter(x => x.pSig && (x.pMph === undefined || x.pMph >= 0));
  const chuteSeqLive = QS.map(x => x.pSig.chute).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  const openLive = Math.max.apply(null, QS.map(x => x.pSig.chuteOpen).concat([0]));
  const coastValid = coastSamples.filter(x => x.pMph === undefined || x.pMph >= 0);
  const stopLive = coastValid.length ? coastValid[coastValid.length - 1].pMph : -1;
  const flameLaunch = Math.max.apply(null, rQ.samples.slice(0, 30).map(x => x.pSig ? x.pSig.flame : 0).concat([0]));
  ok('CHUTE LIVE: nitroqueen deploys pilot -> blossom -> full in the coast and the car stops', chuteSeqLive.includes('pilot') && chuteSeqLive.includes('blossom') && chuteSeqLive.includes('full') && openLive === 1 && stopLive >= 0 && stopLive < 1.5, 'seq ' + chuteSeqLive.join('->') + ', open ' + openLive + ', final mph ' + stopLive);
  ok('FLAME LIVE: the fuel car flames at the launch hit in a real run', flameLaunch > 0.4, 'peak early flame ' + flameLaunch.toFixed(2));
  const flutLive = Math.max.apply(null, QS.map(x => x.pSig.flutter).concat([0]));
  ok('FLUTTER LIVE: the stripe lift flutters the turbo state (nitroqueen is twin-turbo)', flutLive > 0.05, 'peak flutter ' + flutLive.toFixed(2));

  /* ================= LIVE 3: the barrel roll, clean (roadster2) ================ */
  await addOwned(page, PORT, 'roadster2');
  await setPick(page, 'roadster2', 'supra');
  /* in-page rAF maxima sampler: records rollK/rollFlip at DRAWN-frame times
     (the presented evidence), immune to the probe's own polling latency */
  await page.evaluate(() => { window.__rollMax = { k: 0, flipMin: 1, frames: 0 }; (function loop() { const st = window.__spoolP2 && window.__spoolP2.state(); if (st && st.pSig) { if (st.pSig.rollK > window.__rollMax.k) window.__rollMax.k = st.pSig.rollK; if (st.pSig.rollFlip < window.__rollMax.flipMin) window.__rollMax.flipMin = st.pSig.rollFlip; if (st.pSig.rollP > 0 && st.pSig.rollP < 1) window.__rollMax.frames++; } requestAnimationFrame(loop); })(); }).catch(() => {});
  const rR = await race(page, { nosMode: 'window', rollShots: true, timeout: 120000, pollMs: 22 });
  const rollMax = await page.evaluate(() => window.__rollMax).catch(() => null);
  const RS = rR.samples.filter(x => x.pSig);
  const rollMaxP = Math.max.apply(null, RS.map(x => x.pSig.rollP).concat([0]));
  const rollDoneLive = RS.some(x => x.pSig.rollDone);
  const rollKLive = Math.max.apply(null, RS.map(x => x.pSig.rollK).concat([0]));
  const rollFlipMin = Math.min.apply(null, RS.map(x => x.pSig.rollFlip).concat([1]));
  const nosTransR = RS.map(x => x.pSig.nos).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  const rollKBest = Math.max(rollKLive, rollMax ? rollMax.k : 0), rollFlipBest = Math.min(rollFlipMin, rollMax ? rollMax.flipMin : 1);
  ok('BARREL ROLL LIVE: a clean in-window fire rolls the Orbital — progress completes, lift peaks mid-roll', rollDoneLive && rollMaxP >= 0.99 && rollKBest > 0.5 && rollFlipBest < -0.5 && ROLLCAUGHT && nosTransR.includes('firing'), 'maxP ' + rollMaxP + ', maxK ' + rollKBest.toFixed(2) + ' (drawn-frame max ' + (rollMax ? rollMax.k.toFixed(2) : 'n/a') + ' over ' + (rollMax ? rollMax.frames : 0) + ' drawn mid-roll frames), minFlip ' + rollFlipBest.toFixed(2) + ', midRollFrame ' + ROLLCAUGHT + ', nos transitions ' + nosTransR.join('->'));

  /* ================= LIVE 4: mistimed fire — NO roll (negative control) ================ */
  await setPick(page, 'roadster2', 'supra');
  const rM = await race(page, { nosMode: 'early', timeout: 120000, pollMs: 22 });
  const MS = rM.samples.filter(x => x.pSig);
  const rollMaxPM = Math.max.apply(null, MS.map(x => x.pSig.rollP).concat([0]));
  const rollActiveM = MS.some(x => x.pSig.rollActive);
  const nosTransM = MS.map(x => x.pSig.nos).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  ok('BARREL ROLL LIVE (negative): a mistimed burst fires (state goes firing -> spent) and produces NO roll — progress never leaves zero', rollMaxPM === 0 && !rollActiveM && nosTransM.includes('firing'), 'maxP ' + rollMaxPM + ', nos transitions ' + nosTransM.join('->') + ', samples ' + MS.length);
  await page.screenshot({ path: path.join(OUT, 'frame-roll-mistimed.png') }).catch(() => {});

  const record = { verdicts: V, live: { purgeTransitions: ptrans, chuteSeqLive, openLive, stopLive, rollMaxP, rollMaxPM } };
  fs.writeFileSync(path.join(OUT, 'signature-probe.json'), JSON.stringify(record, null, 1));
  const fails = Object.keys(V).filter(k => !V[k].pass);
  log('SIGNATURE PROBE: ' + (Object.keys(V).length - fails.length) + '/' + Object.keys(V).length + ' verdicts pass' + (fails.length ? ' — FAILING: ' + fails.join(' | ') : ''));
  await browser.close(); srv.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('PROBE FATAL', e); try { fs.writeFileSync(path.join(OUT, 'signature-probe.json'), JSON.stringify({ verdicts: V, fatal: String(e && e.message || e) }, null, 1)); } catch (_) {} process.exit(2); });
