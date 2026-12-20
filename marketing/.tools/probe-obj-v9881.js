// probe-obj-v9881.js — THE EVERY-OBJECT PASS certification probe.
// Audits every SCALE_BIBLE world object by dividing the DRAWN pixels
// recorded in window.__objGeom by the plane's own px-per-metre — the
// __kGeom discipline extended to the whole strip. Verdicts land in
// marketing/proof-v9881/obj-probe.json and are asserted by
// diag/test-v9837.js (v9881 block).
//
// TRAP SECTION RIG (disclosed): the sand trap lives 546-619 m past
// the stripe and the sim halts AT the stripe (stepRacer returns once
// doneAbs is set), so no gameplay frame ever reaches it. The trap
// section shortens ONLY the bible's shutdown placement value in its
// own page (619 -> 95 m); trapLen, trapDepth, netAt and netH — the
// geometry under audit — stay the bible's own. That brings the sand
// mouth into a real finish frame; the nets and end wall still sit
// past the reachable frame and are proven by their live computed
// positions instead. The shipped bible is never touched.
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9881');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9891;
const sleep = L.sleep;
const doc = { verdicts: {}, metrics: {} };
const ONLY = (process.env.OBJ_ONLY || '').split(',').map(x => x.trim()).filter(Boolean);
const want = s => !ONLY.length || ONLY.includes(s);
const touched = [];
if (ONLY.length) { try { const prev = JSON.parse(fs.readFileSync(path.join(OUT, 'obj-probe.json'), 'utf8')); if (prev && prev.verdicts) { doc.verdicts = prev.verdicts; doc.metrics = prev.metrics || {}; } } catch (e) {} }
function V(k, pass, ev) { doc.verdicts[k] = { pass: !!pass, evidence: String(ev) }; touched.push(k); console.log((pass ? 'PASS ' : 'FAIL ') + k + ' — ' + ev); try { fs.writeFileSync(path.join(OUT, 'obj-probe.json'), JSON.stringify(doc, null, 2)); } catch (e) {} }
async function setupRetry(page, dist) { for (let i = 0; i < 3; i++) { try { await L.setup(page, PORT, dist); return; } catch (e) { await sleep(800); } } throw new Error('setup failed'); }
async function state(page) { return page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : {}; return { phase: st.phase, greenAt: st.greenAt || 0 }; }).catch(() => ({})); }
async function clickBtn(page) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
async function unstagedAdv(page, ms) { const a = await page.evaluate(() => window.__kUnstaged || 0).catch(() => 0); await sleep(ms || 600); const b = await page.evaluate(() => window.__kUnstaged || 0).catch(() => 0); return b > a; }
async function showDeck(page, mode) {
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
async function driveToDone(page) {
  let taps = 0; const t0 = Date.now(); let launched = false, lastShift = 0;
  while (Date.now() - t0 < 90000) {
    const s = await state(page);
    if (s.phase === 'done') return true;
    if (s.phase === 'idle' || !s.phase) { await clickBtn(page); await sleep(150); continue; }
    if (s.phase === 'burnout' && taps < 6) { await clickBtn(page); taps++; await sleep(120); continue; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => (window.__spoolP2.state() || {}).greenAt || 0).catch(() => 0); if (g > 0) { await clickBtn(page); break; } await sleep(6); }
    }
    if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await clickBtn(page); }
    await sleep(35);
  }
  return false;
}
async function objGeom(page) { for (let i = 0; i < 20; i++) { const og = await page.evaluate(() => window.__objGeom || null).catch(() => null); if (og && og.ppmF) return og; await sleep(300); } return null; }
function scaleVerdicts(tag, og) {
  V('OBJ-' + tag + ' wall band = bible 1.01 m', !!og && Math.abs(og.wall.bandM - 1.01) <= 0.04, 'bandPx/ppmF = ' + (og ? og.wall.bandM + ' m (band ' + og.wall.bandPx + ' px at ' + og.ppmF + ' px/m)' : 'NO __objGeom'));
  V('OBJ-' + tag + ' mast crossarm at 24.4 m, fixture top 25.08 m', !!og && Math.abs(og.mast.crossM - 24.4) <= 0.4 && Math.abs(og.mast.fixTopM - 25.08) <= 0.45, og ? 'crossM=' + og.mast.crossM + ' fixTopM=' + og.mast.fixTopM + ' (stand plane ' + og.ppmS + ' px/m)' : 'NO __objGeom');
  V('OBJ-' + tag + ' cone at bible 0.71 m', !!og && Math.abs(og.cone.hM - 0.71) <= 0.03, og ? 'cone hPx=' + og.cone.hPx + ' at plane ' + og.cone.planePPM + ' px/m = ' + og.cone.hM + ' m' : 'NO __objGeom');
}
async function closePage(page) { try { await Promise.race([page.close(), sleep(5000)]); } catch (e) {} }

(async () => {
  const server = await L.serve(PORT);
  const { browser } = await L.launchBrowser();

  /* ============ PHONE PORTRAIT — full audit ============ */
  if (want('portrait')) {
    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await setupRetry(page, '8'); await L.setPick(page, 'supra', 'z32');
    const flowing = await showDeck(page, 'deck');
    const og = await objGeom(page);
    doc.metrics.portrait = og;
    scaleVerdicts('PORTRAIT', og);
    V('OBJ-PORTRAIT marker + dial boards at bible size', !!og && Math.abs(og.marker.wPx / og.ppmF - 0.90) <= 0.03 && Math.abs(og.marker.hPx / og.ppmF - 0.60) <= 0.03 && Math.abs(og.dial.wPx / og.ppmF - 0.90) <= 0.03 && Math.abs(og.dial.hPx / og.ppmF - 0.62) <= 0.03 && Math.abs(og.dial.topM - 1.12) <= 0.01 && Math.abs(og.dial.postM - 0.50) <= 0.01,
      og ? 'marker ' + (og.marker.wPx / og.ppmF).toFixed(3) + 'x' + (og.marker.hPx / og.ppmF).toFixed(3) + ' m; dial ' + (og.dial.wPx / og.ppmF).toFixed(3) + 'x' + (og.dial.hPx / og.ppmF).toFixed(3) + ' m, top ' + og.dial.topM + ' m on a ' + og.dial.postM + ' m post' : 'NO __objGeom');
    V('OBJ-PORTRAIT scoreboard at bible size on bible post', !!og && Math.abs(og.score.wPx / og.ppmF - 3.7) <= 0.06 && Math.abs(og.score.hPx / og.ppmF - 2.4) <= 0.05 && og.score.postM === 1.0,
      og ? 'score ' + (og.score.wPx / og.ppmF).toFixed(3) + 'x' + (og.score.hPx / og.ppmF).toFixed(3) + ' m on a ' + og.score.postM + ' m post' : 'NO __objGeom');
    V('OBJ-PORTRAIT trap math live (mouth/end/nets finite from bible)', !!og && isFinite(og.trap.mouthM) && Math.abs(og.trap.mouthM - (201.17 + 619 - 73.15)) <= 0.02 && Math.abs(og.trap.endM - (201.17 + 619)) <= 0.02 && og.trap.lenM === 73.15 && og.trap.netAt.join() === '57.91,65.53' && og.trap.netHM === 2.4,
      og ? 'mouthM=' + og.trap.mouthM + ' endM=' + og.trap.endM + ' lenM=' + og.trap.lenM + ' nets at ' + og.trap.netAt.join('/') + ' m, netH ' + og.trap.netHM + ' m' : 'NO __objGeom');
    const rises = og && og.tiers ? og.tiers.map(t => t.riseM).filter(x => x != null) : [];
    V('OBJ-PORTRAIT stand tier rises recorded (bible riser deviation named in report)', rises.length >= 3 && rises.every(x => isFinite(x) && x > 0), 'tier rises (stand-plane m): ' + rises.join(', ') + ' vs bible riser 0.30 — the stand is a band-capped plane; deviation + reason in BUILD-REPORT');
    const bibleKeys = await page.evaluate(() => { const w = window.__spoolPhys.SCALE_BIBLE.world; return { shutdownLen: w.shutdownLen, shutdown: w.shutdown, fenceH: w.fenceH, fencePost: w.fencePost, dialPost: w.dialPost, netW: w.netW }; }).catch(() => null);
    doc.metrics.bibleKeys = bibleKeys;
    V('OBJ bible root cause: no shutdownLen key exists (the dead trap reader)', !!bibleKeys && bibleKeys.shutdownLen === undefined && bibleKeys.shutdown === 619, 'live bible: shutdownLen=' + (bibleKeys && bibleKeys.shutdownLen) + ', shutdown=' + (bibleKeys && bibleKeys.shutdown) + ' — the v9867 code read the missing key and NaN-killed the trap');
    V('OBJ bible carries the v9881 entries (fence/dialPost/netW, UNSOURCED-flagged)', !!bibleKeys && bibleKeys.fenceH === 1.1 && bibleKeys.fencePost === 2.7 && bibleKeys.dialPost === 0.5 && bibleKeys.netW === 1.35, JSON.stringify(bibleKeys));
    await page.screenshot({ path: path.join(OUT, 'staging-portrait.png') });
    console.log('SHOT staging-portrait.png (deck flowing=' + flowing + ')');
    const done = await driveToDone(page);
    V('OBJ-PORTRAIT race completes (finish frame for the boards)', done, 'race reached phase done');
    await sleep(600);
    const fin = await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); return c ? c.toDataURL('image/png') : null; }).catch(() => null);
    if (fin) { fs.writeFileSync(path.join(OUT, 'finish-portrait.png'), Buffer.from(fin.split(',')[1], 'base64')); console.log('SHOT finish-portrait.png'); }
    await closePage(page);
  }

  /* ============ PHONE LANDSCAPE ============ */
  if (want('landscape')) {
    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await setupRetry(page, '8'); await L.setPick(page, 'supra', 'z32');
    await showDeck(page, 'door');
    const og = await objGeom(page);
    doc.metrics.landscape = og;
    scaleVerdicts('LANDSCAPE', og);
    await page.screenshot({ path: path.join(OUT, 'staging-landscape.png') });
    console.log('SHOT staging-landscape.png');
    await closePage(page);
  }

  /* ============ TV ============ */
  if (want('tv')) {
    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await setupRetry(page, '8'); await L.setPick(page, 'supra', 'z32');
    await showDeck(page, 'door');
    const og = await objGeom(page);
    doc.metrics.tv = og;
    scaleVerdicts('TV', og);
    const shot = await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); return c ? c.toDataURL('image/png') : null; }).catch(() => null);
    if (shot) { fs.writeFileSync(path.join(OUT, 'staging-tv.png'), Buffer.from(shot.split(',')[1], 'base64')); console.log('SHOT staging-tv.png'); }
    await closePage(page);
  }

  /* ============ TRAP — the scenery itself, in frame ============ */
  if (want('trap')) {
    const page = await browser.newPage(); page.setDefaultTimeout(60000);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await setupRetry(page, '8'); await L.setPick(page, 'supra', 'z32');
    await page.evaluate(() => { window.__spoolPhys.SCALE_BIBLE.world.shutdown = 95; }); /* rig: placement only — see header */
    await showDeck(page, 'door');
    /* v9884 probe note: the measurement used to happen at done+800 ms,
       when the finished car sat AT the stripe (v frozen) and the trap
       mouth stood ahead in frame. The car no longer freezes at the
       stripe — it brakes through the shutdown (the owner's defect fix)
       — so the scenery is measured as the car PASSES the mouth: poll
       the live geometry during the run and measure the frame where the
       mouth is actually in the band. Same property, physical moment. */
    const driveP = driveToDone(page);
    let trapInfo = null, done = false;
    for (let w = 0; w < 300 && !trapInfo; w++) {
      const mx = await page.evaluate(() => { const og = window.__objGeom; return og && og.trap ? { m: og.trap.mouthXPx, W: og.W } : null; }).catch(() => null);
      if (mx && mx.m > 0 && mx.m < mx.W - 70) {
        trapInfo = await page.evaluate(() => {
      const og = window.__objGeom || null;
      const c = document.querySelector('#drag-scene canvas');
      let sand = null;
      if (c && og && og.trap && og.trap.mouthXPx != null) {
        const x = c.getContext('2d');
        const ratio = c.width / og.W; /* logical stage px -> backing px */
        const sx = Math.max(0, Math.floor((og.trap.mouthXPx + 8) * ratio)), ex = Math.min(c.width, Math.floor((og.trap.mouthXPx + 60) * ratio));
        const y = Math.floor(c.height * 0.80);
        try { const d = x.getImageData(sx, y, Math.max(1, ex - sx), 3).data; let n = 0, tot = 0;
          /* the sand is a .30-.50 alpha tan over near-black asphalt:
             composited it reads warm-dark (r>g>b, r-b wide) where the
             asphalt and the grey shutdown wash read neutral */
          for (let i = 0; i < d.length; i += 4) { tot++; const r = d[i], g2 = d[i + 1], b = d[i + 2]; if (r > 45 && r > b + 18 && r > g2 + 6) n++; }
          sand = { sandPx: n, totalPx: tot, frac: +(n / Math.max(1, tot)).toFixed(3) };
        } catch (e) { sand = { err: String(e) }; }
      }
      return { og: og, sand: sand };
    }).catch(() => null);
      }
      if (!trapInfo) await sleep(120);
    }
    done = await driveP;
    doc.metrics.trapRig = trapInfo;
    const tog = trapInfo && trapInfo.og;
    V('OBJ-TV trap scenery renders (sand in frame, placement-shortened rig)', done && !!tog && tog.trap.mouthXPx != null && trapInfo.sand && trapInfo.sand.frac > 0.35,
      'race done=' + done + '; mouthXPx=' + (tog && tog.trap.mouthXPx) + ' (rig shutdown 95 m: mouth at DIST+21.85); sand-warm pixels in the trap band: ' + JSON.stringify(trapInfo && trapInfo.sand));
    V('OBJ-TV trap nets + end wall positioned by live math (bible addresses)', !!tog && isFinite(tog.trap.endXPx) && tog.trap.netXPx.every(isFinite) && Math.abs(tog.trap.endM - (201.17 + 95)) <= 0.02,
      'endXPx=' + (tog && tog.trap.endXPx) + ' netXPx=' + (tog && tog.trap.netXPx.join('/')) + ' — finite positions off the bible addresses; they sit past every viewport\u2019s reachable frame (the sim halts at the stripe), the standing v9867 scenery limitation named in the report');
    const shot = await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); return c ? c.toDataURL('image/png') : null; }).catch(() => null);
    if (shot) { fs.writeFileSync(path.join(OUT, 'trap-tv.png'), Buffer.from(shot.split(',')[1], 'base64')); console.log('SHOT trap-tv.png'); }
    await closePage(page);
  }

  fs.writeFileSync(path.join(OUT, 'obj-probe.json'), JSON.stringify(doc, null, 2));
  const fails = touched.filter(k => !doc.verdicts[k].pass);
  console.log(fails.length ? 'PROBE FAILS (this run): ' + fails.join(', ') : 'PROBE ALL PASS (this run: ' + touched.length + ' verdicts)');
  try { await Promise.race([browser.close(), sleep(5000)]); } catch (e) {}
  server.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); try { fs.writeFileSync(path.join(OUT, 'obj-probe.json'), JSON.stringify(doc, null, 2)); } catch (e2) {} process.exit(2); });
