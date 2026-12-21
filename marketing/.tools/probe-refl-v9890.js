// probe-refl-v9890.js — REFLECTION TRUTH PASS proof.
// Drives one real race (player p993 Aircooled vs rival m5g90 Heavyweight —
// the owner's own Dec 20 23:30 matchup) at phone portrait 412x915 and:
//   1. captures the finish-hold frame (verdict in the dash, body race-live)
//   2. captures the parked frame (both cars stopped past the stripe)
//   3. measures dash geometry: #drag-gap vs #nos-gauge / #drag-gear overlap
//   4. (after build) unit-checks window.__spoolRefl's alpha profile:
//      monotonic vertical fade to zero, feathered sides, no step edge.
// Usage: node probe-refl-v9890.js <before|after>
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const PORT = 9890;
const TAG = process.argv[2] || 'before';
const OUT = path.join(__dirname, '..', 'proof-v9890');
fs.mkdirSync(OUT, { recursive: true });
const sleep = L.sleep;
const log = (...a) => { const s = a.join(' '); console.log(s); fs.appendFileSync(path.join(OUT, 'refl-probe-' + TAG + '.log'), s + '\n'); };

const DASH_JS = () => {
  const r = id => { const e = document.getElementById(id); if (!e) return null; const b = e.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), right: +b.right.toFixed(1), bottom: +b.bottom.toFixed(1) }; };
  const gap = document.getElementById('drag-gap');
  const ov = (a, b) => { if (!a || !b) return 0; const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)); const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)); return +(x * y).toFixed(1); };
  const G = r('drag-gap'), N = r('nos-gauge'), GR = r('drag-gear');
  // painted extent of the nowrap verdict text: scrollWidth wide, centered
  // in its box, so any overflow spills equally on both sides.
  let painted = null;
  if (gap && G) { const pw = Math.max(G.w, gap.scrollWidth); const px = G.x + (G.w - pw) / 2; painted = { x: +px.toFixed(1), y: G.y, w: pw, h: G.h, right: +(px + pw).toFixed(1), bottom: G.bottom }; }
  return {
    bodyClass: document.body.className,
    gap: G, nos: N, gear: GR, mph: r('drag-mph'), dash: r('drag-dash'),
    gapText: gap ? gap.textContent : null,
    gapClientW: gap ? gap.clientWidth : null, gapScrollW: gap ? gap.scrollWidth : null,
    gapFontPx: gap ? parseFloat(getComputedStyle(gap).fontSize) : null,
    nosText: (() => { const n = document.getElementById('nos-state'); return n ? n.textContent : null; })(),
    overlapGapNos: ov(G, N), overlapGapGear: ov(G, GR),
    gapPainted: painted, paintedOverlapNos: ov(painted, N), paintedOverlapGear: ov(painted, GR)
  };
};

(async () => {
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 });
  try {
    // setup with p993 owned (lib OWNED lacks it)
    await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
    await sleep(2500);
    await page.evaluate(() => {
      const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart', 'nitroqueen', 'bandit1216', 'p993', 'm5g90'];
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
      localStorage.setItem('spoolclub_muted', 'false');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
      localStorage.setItem('spoolclub_drag', JSON.stringify({ __dist: 'quarter' }));
      localStorage.removeItem('spoolclub_pinkslip_v1');
    });
    await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
    await sleep(2500);
    await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(900);
    await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
    await sleep(500);
    await L.setPick(page, 'p993');
    const rv = await page.evaluate(() => window.__spoolP2.setRival('m5g90'));
    log('setRival m5g90 ->', rv);
    await sleep(600);

    let holdShot = false, holdDash = null;
    const fin = await L.driveRace(page, {
      onFrame: async (s) => {
        if (s.phase === 'done' && !holdShot) {
          holdShot = true;
          // the owner's phone shows the PAGE layout (never the fs popout):
          // exit fs if the harness entered it, let the layout reflow,
          // then measure the dash exactly as his surface renders it.
          await page.evaluate(() => { if (window.__spoolRaceFs && window.__spoolRaceFs.isFs()) window.__spoolRaceFs.exit(); }).catch(() => {});
          await sleep(500);
          holdDash = await page.evaluate(DASH_JS).catch(() => null);
          await page.screenshot({ path: path.join(OUT, 'finish-hold-' + TAG + '.png') }).catch(() => {});
          log('finish-hold captured');
        }
      }
    });
    log('race done:', JSON.stringify(fin && { phase: fin.phase, pMph: Math.round(fin.pMph), rMph: Math.round(fin.rMph) }));

    // wait for the coast to park both cars
    let parked = null;
    for (let i = 0; i < 60; i++) {
      const s = await page.evaluate(() => { const st = window.__spoolP2.state(); return { pMph: st.pMph, rMph: st.rMph, phase: st.phase }; }).catch(() => null);
      if (s && s.pMph < 0.5 && s.rMph < 0.5) { parked = s; break; }
      await sleep(400);
    }
    log('parked:', JSON.stringify(parked));
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => b.textContent.trim() === 'Skip'); if (sk) sk.click(); }).catch(() => {});
    await sleep(600);
    const cv = await page.evaluate(() => { const c = document.getElementById('drag-canvas'); const b = c.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; }).catch(() => null);
    log('canvas rect:', JSON.stringify(cv));
    if (cv && cv.w > 10) await page.screenshot({ path: path.join(OUT, 'parked-scene-' + TAG + '.png'), clip: cv }).catch(() => {});
    await page.screenshot({ path: path.join(OUT, 'parked-full-' + TAG + '.png') }).catch(() => {});
    const lateDash = await page.evaluate(DASH_JS).catch(() => null);

    // reflection helper unit check (after build only)
    let unit = null;
    const hasHelper = await page.evaluate(() => typeof window.__spoolRefl === 'function').catch(() => false);
    if (hasHelper) {
      unit = await page.evaluate(() => {
        const spr = document.createElement('canvas'); spr.width = 200; spr.height = 100;
        const sc = spr.getContext('2d'); sc.fillStyle = '#e8e8e8'; sc.fillRect(0, 0, 200, 100);
        const cv = window.__spoolRefl(spr, 0, 0, 200, 100, 200, 100, 0.30);
        const wd = cv._wd, dep = cv._dep;
        const cx2 = cv.getContext('2d');
        const img = cx2.getImageData(0, 0, wd, dep).data;
        const A = (x, y) => img[(y * wd + x) * 4 + 3];
        const col = []; for (let y = 0; y < dep; y++) col.push(A(wd >> 1, y));
        let mono = true, maxStep = 0;
        for (let y = 1; y < dep; y++) { if (col[y] > col[y - 1] + 2) mono = false; maxStep = Math.max(maxStep, col[y - 1] - col[y]); }
        const midRow = []; const my = Math.floor(dep * 0.5); for (let x = 0; x < wd; x++) midRow.push(A(x, my));
        return { wd, dep, top: col[0], mid: col[Math.floor(dep / 2)], bottom: col[dep - 1], monotonic: mono, maxRowStep: maxStep, sideL: midRow[0], sideR: midRow[wd - 1], midCenter: midRow[wd >> 1] };
      }).catch(e => ({ err: String(e) }));
    }
    const result = { tag: TAG, holdDash, lateDash, unit };
    fs.writeFileSync(path.join(OUT, 'refl-measure-' + TAG + '.json'), JSON.stringify(result, null, 2));
    log('MEASURE ' + JSON.stringify(result));
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
})().catch(e => { console.error('FATAL', e); process.exit(1); });
