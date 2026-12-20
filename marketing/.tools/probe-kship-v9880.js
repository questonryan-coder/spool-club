// probe-kship-v9880.js — THE K SHIP certification probe (v2 rig:
// the deck canvas pauses when offscreen by design, so every deck
// section first scrolls the deck into view and proves frames are
// flowing — the same condition as a player looking at the deck).
// Surfaces: phone portrait (the certification surface), phone
// landscape, TV. Verdicts land in marketing/proof-v9880/kship-probe.json
// and are asserted by diag/test-v9837.js (v9880 block).
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9880');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9889;
const sleep = L.sleep;
const doc = { verdicts: {}, metrics: {} };
const ONLY = (process.env.KSHIP_ONLY || '').split(',').map(x => x.trim()).filter(Boolean);
const want = s => !ONLY.length || ONLY.includes(s);
const touched = [];
if (ONLY.length) { try { const prev = JSON.parse(fs.readFileSync(path.join(OUT, 'kship-probe.json'), 'utf8')); if (prev && prev.verdicts) { doc.verdicts = prev.verdicts; doc.metrics = prev.metrics || {}; } } catch (e) {} }
function V(k, pass, ev) { doc.verdicts[k] = { pass: !!pass, evidence: String(ev) }; touched.push(k); console.log((pass ? 'PASS ' : 'FAIL ') + k + ' — ' + ev); try { fs.writeFileSync(path.join(OUT, 'kship-probe.json'), JSON.stringify(doc, null, 2)); } catch (e) {} /* incremental: a killed run still leaves its verdicts on disk */ }
async function setupRetry(page, dist) { for (let i = 0; i < 3; i++) { try { await L.setup(page, PORT, dist); return; } catch (e) { await sleep(800); } } throw new Error('setup failed'); }
async function state(page) { return page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : {}; return { phase: st.phase, greenAt: st.greenAt || 0 }; }).catch(() => ({})); }
async function clickBtn(page) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
async function unstagedAdv(page, ms) { const a = await page.evaluate(() => window.__kUnstaged || 0).catch(() => 0); await sleep(ms || 600); const b = await page.evaluate(() => window.__kUnstaged || 0).catch(() => 0); return b > a; }
async function showDeck(page, mode) {
  /* The deck canvas pauses offscreen by design (its observer parks
     the loop), and the screen manager holds off screens transformed
     away — so a deck reading is only real once the canvas is
     genuinely on screen. Bring-up modes, each proven on its surface
     across the v9880 probe runs (the FS/observer race under CPU
     contention makes any single path flaky, so sections run
     focused — see KSHIP_ONLY):
       'scroll' — leave navigation alone; a race started from the
                  parked state goes fullscreen and frames flow.
       'door'   — hub race door + settle (landscape/TV/foul path).
       'deck'   — door, then page DOWN through the pager, sampling
                  the unstaged clock only while the canvas rect is
                  actually inside the viewport (idle-deck sections:
                  the pre-stage moment and the HUD heal). */
  if (mode === 'scroll') { await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {}); await sleep(400); return unstagedAdv(page); }
  await page.evaluate(() => { const door = document.querySelector('[data-door="race"]'); if (door) door.click(); }).catch(() => {});
  await sleep(900);
  if (mode === 'door') return unstagedAdv(page, 1200);
  for (let i = 0; i < 10; i++) {
    const on = await page.evaluate(() => { const cv = document.querySelector('#drag-scene canvas'); if (!cv) return false; const r = cv.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }).catch(() => false);
    if (on && await unstagedAdv(page, 1000)) return true;
    const clicked = await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const dn = bs.find(b => /DOWN/.test(b.textContent || '')); if (dn) { dn.click(); return true; } return false; }).catch(() => false);
    if (!clicked) break;
    await sleep(700);
  }
  return unstagedAdv(page, 1000);
}
async function installRaceRig(page) {
  await page.evaluate(() => {
    window.__rec = []; window.__cloneBest = null; window.__cloneA1 = null;
    (function rec() {
      try {
        const st = window.__spoolP2.state(), kz = window.__kZoom || {}, kg = window.__kGeom || {}, tg = window.__treeGeom || {};
        window.__rec.push({ t: performance.now(), phase: st.phase, greenAt: st.greenAt || 0, z: kz.z == null ? 1 : kz.z, zMax: kz.zMax || 1,
          kg: { kBodyPx: kg.kBodyPx, ppmF: kg.ppmF, W: kg.W, H: kg.H, kX: kg.kX, lineX: kg.lineX, youFrontToLineM: kg.youFrontToLineM, rivFrontToLineM: kg.rivFrontToLineM },
          tg: { x: tg.x, hPx: tg.hPx, wPx: tg.wPx, ppmF: tg.ppmF, bulbs: tg.bulbs } });
        const c = document.querySelector('#drag-scene canvas');
        if (c) {
          if (st.phase === 'tree2' && !window.__cloneA1) { const cl = document.createElement('canvas'); cl.width = c.width; cl.height = c.height; cl.getContext('2d').drawImage(c, 0, 0); window.__cloneA1 = { url: cl.toDataURL('image/png'), snap: { z: kz.z, kg: window.__kGeom, tg: window.__treeGeom } }; }
          if (st.phase === 'greenwait' && st.greenAt === 0 && kz.z >= 0.985 * (kz.zMax || 1)) { const cl2 = document.createElement('canvas'); cl2.width = c.width; cl2.height = c.height; cl2.getContext('2d').drawImage(c, 0, 0); window.__cloneBest = { url: cl2.toDataURL('image/png'), snap: { z: kz.z, zMax: kz.zMax, kg: window.__kGeom, tg: window.__treeGeom } }; }
        }
      } catch (e) {}
      if ((window.__spoolP2.state() || {}).phase === 'done') return;
      requestAnimationFrame(rec);
    })();
  });
}
async function driveToDone(page, heatTaps) {
  let taps = 0; const t0 = Date.now(); let launched = false, lastShift = 0;
  while (Date.now() - t0 < 90000) {
    const s = await state(page);
    if (s.phase === 'done') return true;
    if (s.phase === 'burnout' && taps < (heatTaps || 6)) { await clickBtn(page); taps++; await sleep(120); continue; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => (window.__spoolP2.state() || {}).greenAt || 0).catch(() => 0); if (g > 0) { await clickBtn(page); break; } await sleep(6); }
    }
    if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await clickBtn(page); }
    await sleep(35);
  }
  return false;
}
function raceVerdicts(tag, rec) {
  const firstAmber = rec.find(r => r.phase === 'tree1' && r.z > 1.02);
  V(tag + ' push starts at first amber', !!firstAmber, 'first tree1 frame with z>1.02: ' + (firstAmber ? 'z=' + firstAmber.z : 'NONE'));
  const dwell = rec.filter(r => r.greenAt === 0 && r.z >= 0.985 * r.zMax);
  const giT = rec.findIndex(r => r.greenAt > 0);
  const dwellMs = dwell.length ? Math.round(((giT > 0 ? rec[giT].t : dwell[dwell.length - 1].t) || 0) - (dwell[0].t || 0)) : 0;
  V(tag + ' dwell at full push before green', dwell.length >= 3 && dwellMs >= 400 && dwell[dwell.length - 1].phase === 'greenwait', dwell.length + ' frames at >=0.985*zMax spanning ' + dwellMs + ' ms pre-green, last phase ' + (dwell.length ? dwell[dwell.length - 1].phase : '-'));
  const gi = rec.findIndex(r => r.greenAt > 0);
  let cutLag = -1; if (gi >= 0) { for (let i = gi; i < Math.min(rec.length, gi + 3); i++) { if (rec[i].z === 1) { cutLag = i - gi; break; } } }
  V(tag + ' hard cut at green', gi > 0 && cutLag >= 0 && cutLag <= 1, 'first greenAt>0 frame z=' + (gi >= 0 ? rec[gi].z : '-') + '; z=1 reached ' + cutLag + ' frame(s) later (a step, never a ramp — one frame of recorder lag off the state clock is sampling, two would be a ramp)');
  const pre = gi > 0 ? rec[gi - 1] : null;
  V(tag + ' KZ-6 front tires on the line at green', !!pre && Math.abs(pre.kg.youFrontToLineM) <= 0.005 && Math.abs(pre.kg.rivFrontToLineM) <= 0.005, 'last pre-green frame youFrontToLineM=' + (pre ? pre.kg.youFrontToLineM : '-') + ' rivFrontToLineM=' + (pre ? pre.kg.rivFrontToLineM : '-'));
  const dw = dwell.length ? dwell[dwell.length - 1] : (rec[Math.floor(rec.length / 2)] || { kg: {}, tg: {} });
  const tg = dw.tg || {}, kg = dw.kg || {};
  const treeM = tg.hPx && tg.ppmF ? tg.hPx / tg.ppmF : 0, treeWM = tg.wPx && tg.ppmF ? tg.wPx / tg.ppmF : 0, kM = kg.kBodyPx && kg.ppmF ? kg.kBodyPx / kg.ppmF : 0;
  V(tag + ' tree at bible scale', Math.abs(treeM - 1.83) <= 0.02 && Math.abs(treeWM - 0.46) <= 0.02, 'tree hPx/ppmF=' + treeM.toFixed(3) + ' m, wPx/ppmF=' + treeWM.toFixed(3) + ' m');
  V(tag + ' K at bible scale vs tree', Math.abs(kM - 1.52) <= 0.02 && Math.abs(tg.hPx / kg.kBodyPx - 1.83 / 1.52) <= 0.01, 'K kBodyPx/ppmF=' + kM.toFixed(3) + ' m; tree/K px ratio=' + (tg.hPx && kg.kBodyPx ? (tg.hPx / kg.kBodyPx).toFixed(3) : '-') + ' (law 1.204)');
  const frac = kg.kBodyPx && dw.z && kg.H ? (kg.kBodyPx * dw.z) / kg.H : 0;
  doc.metrics[tag] = { zMax: dw.zMax, kBodyPx: kg.kBodyPx, frameH: kg.H, frameW: kg.W, kScreenFracAtFullPush: +frac.toFixed(3), treeHPx: tg.hPx };
  return { frac: frac, zMax: dw.zMax };
}
async function saveClone(page, which, name) {
  const cl = await page.evaluate(w => window[w] || null, which).catch(() => null);
  if (cl && cl.url) { fs.writeFileSync(path.join(OUT, name), Buffer.from(cl.url.split(',')[1], 'base64')); console.log('SHOT ' + name); return cl.snap; }
  console.log('CLONE MISSED ' + name); return null;
}
async function closePage(page) { try { await Promise.race([page.close(), sleep(5000)]); } catch (e) {} }

(async () => {
  const server = await L.serve(PORT);
  const { browser } = await L.launchBrowser();
  /* ============ PHONE PORTRAIT — the certification surface ============ */
  if (want('portrait')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    const flowing = await showDeck(page, 'deck');
    let pushed = null; const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      const kp = await page.evaluate(() => window.__kPre || null).catch(() => null);
      if (kp && kp.line && kp.z >= 1.30) { pushed = kp; break; }
      await sleep(200);
    }
    V('PRE-1 line appears and the push-in engages', !!pushed, 'frames flowing at the deck=' + flowing + '; ' + (pushed ? '__kPre.z reached ' + pushed.z + ' with the stare-3 line on screen' : 'line/push never engaged in 30 s'));
    doc.metrics.deckPortrait = await page.evaluate(() => ({ kPre: window.__kPre, kg: window.__kGeom, tg: window.__treeGeom })).catch(() => null);
    await sleep(300);
    await page.screenshot({ path: path.join(OUT, 'deck-prestage-portrait.png') });
    console.log('SHOT deck-prestage-portrait.png');
    await installRaceRig(page);
    await clickBtn(page);
    let leftIdle = false; const t1 = Date.now();
    while (Date.now() - t1 < 25000) { const s = await state(page); if (s.phase && s.phase !== 'idle') { leftIdle = true; break; } await sleep(120); }
    await sleep(950);
    const kpAfter = await page.evaluate(() => window.__kPre || null).catch(() => null);
    V('PRE-2 ease-back when the player acts', leftIdle && kpAfter && kpAfter.z <= 1.03, 'phase left idle=' + leftIdle + '; __kPre.z 950 ms after the action=' + (kpAfter ? kpAfter.z : '-'));
    const done = await driveToDone(page, 6);
    V('V2-0 portrait race completes', done, 'race reached phase done');
    const rec = await page.evaluate(() => window.__rec || []).catch(() => []);
    const rv = raceVerdicts('PORTRAIT', rec);
    V('PORTRAIT K unmissable at full push', rv.frac >= 0.34, 'K on-screen body fraction at zMax = ' + rv.frac.toFixed(3) + ' of frame height in frame units (zMax ' + rv.zMax + ')');
    const seq = { tree1: null, tree2: null, tree3: null, greenwait: null, racing: null };
    for (const r of rec) { if (seq[r.phase] !== undefined && r.tg && r.tg.bulbs) seq[r.phase] = r.tg.bulbs; } /* LAST frame per phase: bulb state accumulates through staging, and the recorder can pair a fresh phase with the previous frame's tree geometry for one tick */
    V('TREE-2 bulb sequence follows the staging state', !!(seq.tree1 && seq.tree1.s1 && seq.tree2 && seq.tree2.a1 && seq.tree3 && seq.tree3.a2 && seq.greenwait && seq.greenwait.a3 && seq.racing && seq.racing.grn),
      'tree1 s1=' + (seq.tree1 && seq.tree1.s1) + ' tree2 a1=' + (seq.tree2 && seq.tree2.a1) + ' tree3 a2=' + (seq.tree3 && seq.tree3.a2) + ' greenwait a3=' + (seq.greenwait && seq.greenwait.a3) + ' racing grn=' + (seq.racing && seq.racing.grn));
    const bestSnap = await saveClone(page, '__cloneBest', 'kz-fullpush-portrait.png');
    await saveClone(page, '__cloneA1', 'tree-amber1-portrait.png');
    if (bestSnap) doc.metrics.fullPushPortrait = bestSnap;
    await page.evaluate(() => { if (window.__spoolBackRace) window.__spoolBackRace(); });
    let idle = false; const t2 = Date.now();
    while (Date.now() - t2 < 12000) { const s = await state(page); if (s.phase === 'idle') { idle = true; break; } await sleep(200); }
    await sleep(450);
    const dash = await page.evaluate(() => { const t = id => { const e = document.getElementById(id); return e ? e.textContent : null; }; const ng = document.getElementById('nos-gauge'); return { mph: t('drag-mph'), gap: t('drag-gap'), clock: t('drag-clock'), gear: t('drag-gear'), nos: t('nos-state'), spent: ng ? ng.classList.contains('spent') : null, phase: (window.__spoolP2.state() || {}).phase }; }).catch(() => null);
    const staging = d => d && d.mph === '0' && d.gap === '—' && d.clock === 'ET 0.00s' && d.gear === '—' && d.nos === 'READY' && d.spent === false;
    V('HUD-1 natural return lands on staging values', idle && staging(dash), 'after race + back: phase=' + (dash && dash.phase) + ' dash=' + JSON.stringify(dash));
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => b.textContent.trim() === 'Skip'); if (sk) sk.click(); }).catch(() => {});
    await sleep(400);
    await showDeck(page, 'scroll');
    await page.screenshot({ path: path.join(OUT, 'hud-staging-portrait.png') });
    console.log('SHOT hud-staging-portrait.png');
    await closePage(page);
  }
  /* ============ HUD corrupt-and-heal (fresh idle deck, on screen) ============ */
  if (want('hud')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    let flowing = await showDeck(page, 'deck');
    if (!flowing) flowing = await showDeck(page, 'deck'); /* one retry: bring-up races the pager under load */
    const s0 = await state(page);
    await page.evaluate(() => {
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      set('drag-mph', '167'); set('drag-gap', '▼ BEHIND 15.1'); set('drag-clock', 'ET 23.38s · 1583 ft to go'); set('drag-gear', 'TOP END'); set('nos-state', 'SPENT');
      const ng = document.getElementById('nos-gauge'); if (ng) ng.classList.add('spent');
    });
    await sleep(500);
    const dash = await page.evaluate(() => { const t = id => { const e = document.getElementById(id); return e ? e.textContent : null; }; const ng = document.getElementById('nos-gauge'); return { mph: t('drag-mph'), gap: t('drag-gap'), clock: t('drag-clock'), gear: t('drag-gear'), nos: t('nos-state'), spent: ng ? ng.classList.contains('spent') : null }; }).catch(() => null);
    V('HUD-2 corrupt dash heals at idle within a frame or two', flowing && s0.phase === 'idle' && dash && dash.mph === '0' && dash.gap === '—' && dash.clock === 'ET 0.00s' && dash.gear === '—' && dash.nos === 'READY' && dash.spent === false,
      'frames flowing=' + flowing + '; owner-evidence values written by hand at idle; 500 ms later: ' + JSON.stringify(dash));
    await closePage(page);
  }
  /* ============ FOUL: the red bulb ============ */
  if (want('foul')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    await showDeck(page, 'door');
    await clickBtn(page);
    let foul = false; const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      const s = await state(page);
      if (s.phase === 'burnout') { await clickBtn(page); await sleep(120); continue; }
      if (s.phase === 'tree2') { await clickBtn(page); await sleep(400); const s2 = await state(page); foul = s2.phase === 'foul'; break; }
      if (s.phase && s.phase !== 'idle' && s.phase !== 'tree1') break;
      await sleep(60);
    }
    await sleep(350);
    const tg = await page.evaluate(() => window.__treeGeom || null).catch(() => null);
    V('TREE-3 foul lights the red bulb (and only red)', foul && tg && tg.bulbs && tg.bulbs.red === true && tg.bulbs.grn === false, 'phase foul=' + foul + ' bulbs=' + JSON.stringify(tg && tg.bulbs));
    const shot = await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); return c ? c.toDataURL('image/png') : null; }).catch(() => null);
    if (shot) { fs.writeFileSync(path.join(OUT, 'tree-foul-portrait.png'), Buffer.from(shot.split(',')[1], 'base64')); console.log('SHOT tree-foul-portrait.png'); }
    await closePage(page);
  }
  /* ============ PHONE LANDSCAPE ============ */
  if (want('landscape')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    const flowing = await showDeck(page, 'door');
    let pushed = null; const t0 = Date.now();
    while (Date.now() - t0 < 30000) { const kp = await page.evaluate(() => window.__kPre || null).catch(() => null); if (kp && kp.line && kp.z >= 1.30) { pushed = kp; break; } await sleep(200); }
    V('PRE-LAND deck push-in engages (06:51 surface)', !!pushed, 'frames flowing=' + flowing + '; ' + (pushed ? '__kPre.z=' + pushed.z : 'never engaged'));
    await sleep(300);
    await page.screenshot({ path: path.join(OUT, 'deck-prestage-landscape.png') });
    console.log('SHOT deck-prestage-landscape.png');
    await installRaceRig(page);
    await clickBtn(page);
    const done = await driveToDone(page, 6);
    V('V2-0 landscape race completes', done, 'race reached phase done');
    const rec = await page.evaluate(() => window.__rec || []).catch(() => []);
    raceVerdicts('LANDSCAPE', rec);
    await saveClone(page, '__cloneBest', 'kz-fullpush-landscape.png');
    await closePage(page);
  }
  /* ============ TV ============ */
  if (want('tv')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    await showDeck(page, 'door');
    await installRaceRig(page);
    await clickBtn(page);
    const done = await driveToDone(page, 6);
    V('V2-0 TV race completes', done, 'race reached phase done');
    const rec = await page.evaluate(() => window.__rec || []).catch(() => []);
    raceVerdicts('TV', rec);
    doc.metrics.tvDiag = { recLen: rec.length, phases: [...new Set(rec.map(r => r.phase))], cloneBest: await page.evaluate(() => !!window.__cloneBest).catch(() => null) };
    await saveClone(page, '__cloneBest', 'kz-fullpush-tv.png');
    await closePage(page);
  }
  /* ============ ROSTER NUMBERS ============ */
  if (want('num')) {

    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await setupRetry(page, '4'); await L.setPick(page, 'supra', 'z32');
    const nums = await page.evaluate(() => {
      const out = { errs: [] };
      try { document.querySelectorAll('.mini[data-cid]').forEach(el => { const b = el.querySelector('b'); if (b && !out[el.getAttribute('data-cid')]) out[el.getAttribute('data-cid')] = b.textContent; }); } catch (e) { out.errs.push('garage:' + e); }
      try { document.querySelectorAll('.mini').forEach(el => { const b = el.querySelector('b'); if (b && /^#\d+/.test(b.textContent) && b.textContent.includes('Twinheart')) out.biturbo = b.textContent; }); } catch (e) { out.errs.push('vault:' + e); }
      try {
        if (window.__spool360) { const n = window.__spool360.count; for (let i = 0; i < n; i++) { try { window.__spool360.setCar(i); } catch (e) { out.errs.push('setCar' + i + ':' + e); continue; } const t = document.getElementById('sr-name').textContent; if (t.includes('Ironblock')) out.sr_supra = t; if (t.includes('Twinheart')) out.sr_biturbo = t; if (t.includes('Maglev Needle')) out.sr_maglev = t; if (t.includes('Kingvolt')) out.sr_kingvolt = t; } }
      } catch (e) { out.errs.push('showroom:' + e); }
      return out;
    }).catch(e => ({ errs: ['eval:' + e] }));
    doc.metrics.nums = nums;
    V('NUM-1 garage + showroom cards carry the roster numbers', !!(nums.supra && nums.supra.indexOf('#12') === 0 && nums.biturbo && nums.biturbo.indexOf('#1') === 0 && nums.sr_supra && nums.sr_supra.indexOf('#12') === 0 && nums.sr_biturbo && nums.sr_biturbo.indexOf('#1') === 0 && nums.sr_maglev && nums.sr_maglev.indexOf('#96') === 0 && nums.sr_kingvolt && nums.sr_kingvolt.indexOf('#95') === 0),
      'garage supra=' + JSON.stringify(nums.supra) + ' biturbo=' + JSON.stringify(nums.biturbo) + ' | showroom supra=' + JSON.stringify(nums.sr_supra) + ' biturbo=' + JSON.stringify(nums.sr_biturbo) + ' maglev=' + JSON.stringify(nums.sr_maglev) + ' kingvolt=' + JSON.stringify(nums.sr_kingvolt) + ' errs=' + JSON.stringify(nums.errs));
    await closePage(page);
  }
  fs.writeFileSync(path.join(OUT, 'kship-probe.json'), JSON.stringify(doc, null, 2));
  const fails = touched.filter(k => !doc.verdicts[k].pass);
  const allFails = Object.keys(doc.verdicts).filter(k => !doc.verdicts[k].pass);
  console.log(fails.length ? 'PROBE FAILS (this run): ' + fails.join(', ') : 'PROBE ALL PASS (this run: ' + touched.length + ' verdicts; record total ' + Object.keys(doc.verdicts).length + ', record fails: ' + (allFails.join(', ') || 'none') + ')');
  try { await Promise.race([browser.close(), sleep(5000)]); } catch (e) {}
  server.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); try { fs.writeFileSync(path.join(OUT, 'kship-probe.json'), JSON.stringify(doc, null, 2)); } catch (e2) {} process.exit(2); });
