// probe-zoom-v9884.js — OWNER GATE A evidence: does the K push + pre-stage lean-in
// render at a phone viewport (Galaxy-class 412x915 @ DSF3)? Control run, then a
// prefers-reduced-motion run (the REDUCED gate hypothesis), frame captures throughout.
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const PORT = 9899;
const OUT = path.join(__dirname, '..', 'proof-v9884');
const sleep = L.sleep;
function verdict(name, pass, evidence) { console.log((pass ? 'PASS ' : 'FAIL ') + name + ' — ' + evidence); return { name, pass: !!pass, evidence }; }

async function installKRec(page) {
  await page.evaluate(() => {
    window.__krec = [];
    (function rec() {
      try {
        const kz = window.__kZoom || {}, kp = window.__kPre || {}, kg = window.__kGeom || {}, tg = window.__treeGeom || {};
        const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : {};
        if (window.__krec.length < 12000) window.__krec.push({ t: performance.now(), phase: st.phase, z: kz.z || 1, zMax: kz.zMax || 1, pre: kp.z || 1, line: !!kp.line, kDrawn: !!kg.drawn, kPx: kg.kBodyPx || 0, treeH: tg.hPx || 0, treeBulbs: tg.bulbs || null });
      } catch (e) {}
      requestAnimationFrame(rec);
    })();
  });
}

async function stagingRun(page, label, shots) {
  await L.setPick(page, 'supra', 'z32');
  await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
  await sleep(400);
  await installKRec(page);
  // drive the race manually so we can shoot the tree sequence
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now();
  let shotState = {};
  while (Date.now() - t0 < 45000) {
    const st = await page.evaluate(() => window.__spoolP2.state()).catch(() => ({}));
    if (shots) {
      const kz = await page.evaluate(() => window.__kZoom || {}).catch(() => ({}));
      if ((st.phase === 'tree1' || st.phase === 'tree2') && !shotState.treeEarly) { shotState.treeEarly = 1; await page.screenshot({ path: path.join(OUT, label + '-tree-early.png') }).catch(() => {}); }
      if (st.phase === 'tree3' || st.phase === 'greenwait') {
        if (!shotState.treeLate && (kz.z || 1) > 1.5) { shotState.treeLate = 1; await page.screenshot({ path: path.join(OUT, label + '-tree-fullpush.png') }).catch(() => {}); }
      }
      if (st.phase === 'racing' && !shotState.green) { shotState.green = 1; await sleep(600); await page.screenshot({ path: path.join(OUT, label + '-green-launch.png') }).catch(() => {}); }
    }
    if (st.phase === 'racing') break;
    // burnout taps to advance
    if (st.phase === 'burnout') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(120);
  }
  // let the race run out so the page settles
  await L.driveRace(page, { timeout: 90000 }).catch(() => {});
  return await page.evaluate(() => window.__krec || []).catch(() => []);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  const V = [];
  try {
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3 });
    await L.setup(page, PORT, 'quarter');
    /* ---- pre-stage lean-in: idle on the deck ~14 s ---- */
    await L.setPick(page, 'supra', 'z32');
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await installKRec(page);
    await sleep(14000);
    await page.screenshot({ path: path.join(OUT, 'zoom-idle-leanin.png') }).catch(() => {});
    const idle = await page.evaluate(() => window.__krec || []);
    const preMax = idle.reduce((m, s) => Math.max(m, s.pre || 1), 1);
    const lineSeen = idle.some(s => s.line);
    V.push(verdict('PRE-STAGE LEAN-IN renders at phone size (idle 14 s: line seen, __kPre.z peaks >= 1.25)', lineSeen && preMax >= 1.25, 'preMax ' + preMax.toFixed(3) + ' lineSeen ' + lineSeen));
    const treeAtIdle = idle[idle.length - 1] || {};
    V.push(verdict('TREE GEOMETRY at z=1 phone size (housing height >= 60 device px on the 412x915 stage)', (treeAtIdle.treeH || 0) >= 60, 'treeH ' + (treeAtIdle.treeH || 0) + ' bulbs ' + JSON.stringify(treeAtIdle.treeBulbs)));
    await page.screenshot({ path: path.join(OUT, 'zoom-staging-tree.png') }).catch(() => {});
    /* ---- control race: the push ---- */
    const rec = await stagingRun(page, 'zoom', true);
    const treeFrames = rec.filter(s => ['tree1', 'tree2', 'tree3', 'greenwait'].includes(s.phase));
    const zMaxSeen = treeFrames.reduce((m, s) => Math.max(m, s.z || 1), 1);
    const dwell = treeFrames.filter(s => s.z >= 0.985 * (s.zMax || 1) && s.z > 1.5).length;
    const kFrac = treeFrames.reduce((m, s) => Math.max(m, s.kPx * (s.z || 1)), 0);
    const stageH = 915 * 3; // device px — canvas backing; kPx is in canvas units, H likewise if fit scales by dpr
    V.push(verdict('K PUSH renders at phone size (z peaks >= 2.6 during tree phases, dwell frames >= 5)', zMaxSeen >= 2.6 && dwell >= 5, 'zPeak ' + zMaxSeen.toFixed(2) + ' dwellFrames ' + dwell + ' treeFrames ' + treeFrames.length));
    console.log('  [zoom] kPxAtPush(max kPx*z) =', kFrac.toFixed(1), ' sample tree frame:', JSON.stringify(treeFrames[Math.floor(treeFrames.length / 2)] || {}));
    /* ---- reduced-motion run: the REDUCED gate ---- */
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.reload({ waitUntil: 'load' }).catch(() => {});
    await sleep(1500);
    await L.setup(page, PORT, 'quarter');
    const recRM = await stagingRun(page, 'zoomrm', false);
    const treeRM = recRM.filter(s => ['tree1', 'tree2', 'tree3', 'greenwait'].includes(s.phase));
    const zRM = treeRM.reduce((m, s) => Math.max(m, s.z || 1), 1);
    V.push(verdict('REDUCED-MOTION GATE: with prefers-reduced-motion emulated, the push is suppressed (z stays 1.00) — the mechanism that can silently kill the zoom on a phone with OS reduce-motion ON', treeRM.length > 10 && zRM <= 1.001, 'zPeak under reduce = ' + zRM.toFixed(3) + ' treeFrames ' + treeRM.length));
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  } catch (e) { V.push(verdict('probe completed without exception', false, String(e && e.message || e))); }
  finally {
    fs.writeFileSync(path.join(OUT, 'zoom-probe.json'), JSON.stringify({ verdicts: V }, null, 1));
    await browser.close().catch(() => {}); server.close();
  }
  const fails = V.filter(v => !v.pass);
  console.log(fails.length ? ('ZOOM PROBE: ' + fails.length + ' FAIL') : 'ZOOM PROBE: ALL PASS');
})();
