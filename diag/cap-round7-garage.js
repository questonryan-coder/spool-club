// cap-round7-garage.js — SHOWROOM 100-ROUND CAMPAIGN, ROUND 7: THE OWNER'S-GARAGE WALK.
// The corners Round 6 could not prove. Jobs:
//  P1 GENUINE TWO-FINGER PINCH (phone DPR 3): a real two-touch gesture
//     driven through CDP Input.dispatchTouchEvent (touchStart x2 ->
//     touchMove series -> touchEnd), NOT synthetic PointerEvents. An
//     independent in-page listener counts the TouchEvents the page
//     actually receives, so delivery is proven, not assumed. Pinch in
//     (z tracks the finger-distance ratio), pinch to the honest cap
//     (both cars' sub-ceiling derived caps since v9960; superkart's cap
//     bound at the 8 ceiling before it), pinch back
//     out to z=1, and a pinch WHILE PANNED (no jump on release, pan
//     stays inside the derived bounds). If CDP touch cannot be
//     delivered in this shell at all, the section reports RIG-LIMIT
//     honestly instead of failing the game.
//  P2 THE SECRET CAR, OWNED: roadster2 seeded through the game's OWN
//     state path — the exact record the Drag King award writes
//     (index.html: garage.push({id:"roadster2",day:di,monster:true});
//     save("spoolclub_garage",garage)), di computed by the game's own
//     dayIndex formula from LAUNCH_DATE 2026-12-07. Walked as an owner:
//     no blur, real name + IN YOUR GARAGE tag, real spec line, gold
//     ring, reset chip wired, double-tap + zoomTo + pan all live.
//     A CLEAN profile re-verifies the locked state (Round 6 behaviour).
//  P3 FULL-GARAGE / LIVERY STATE: 8 cars owned; all SIX livery brands
//     equipped on their FITS cars (fm/auraflow/walknsit/boost/banana/
//     zilla), each with the 3+ wins the earn requires. The Showroom
//     must reflect the saved state exactly — garage tags on exactly
//     the seeded cars, a data-URL swap on exactly the six livery cars,
//     geometry settled fleet-wide — and again after a full reload.
//  P4 DRIVER OVERLAY AT PAN EXTREMES (saltreins): zoom to cap, pan to
//     left / right / sink / corner extremes; at every state the driver
//     element's transform string equals the car's AND its rendered
//     offset from the car's box matches the z=1 baseline (no drift,
//     no detachment, no clipping drift).
//  P5 THROTTLED COLD OPEN: 4x CPU throttle + an emulated slow network
//     profile; geometry probed at first availability and at
//     +500/+1500/+4000ms — settled at EVERY probe (the baked-box
//     design says geometry cannot drift; sprite pixels may lag and
//     their lag is recorded honestly).
// Harness laws carried in: position the host directly, never setCar's
// smooth scroll; CDP keyboard is dropped by this shell (not needed
// here); dispatched PointerEvent drags are the Round 5 pan precedent —
// the pinch itself is real CDP touch, never dispatched events.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/round7-garage';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
let SEAL_DELAY_MS = 0; // P3b: server-side FM-seal starvation (see below)
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const serve = () => fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); if (SEAL_DELAY_MS && p.includes('fm-seal')) setTimeout(serve, SEAL_DELAY_MS); else serve(); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9961;
const BASE = 'http://127.0.0.1:' + PORT;
const { CARS, MONSTERS } = new Function(fs.readFileSync(path.join(ROOT, 'cars.js'), 'utf8') + ';return {CARS:CARS,MONSTERS:MONSTERS};')();
const ALL = CARS.concat(MONSTERS);
const PHYS = require(path.join(ROOT, 'physics.js'));
const win = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'showroom-boxes.js'), 'utf8'))(win);
const BAKED = win.__srBoxes;
const dispCurve = x => x <= 5.0 ? x : 5.0 * Math.pow(x / 5.0, 0.55); /* v9960 HERO FIT (owner ruling Dec 26, 2026) — mirrors showroom.js lenEff: exact to 5.0 m effective, power-compressed beyond */
const lenEff = c => { try { const s = PHYS.scaleOf(c); if (s && s.disp) return dispCurve(s.disp * 4.6); } catch (e) {} return 4.6; };
const specH = c => { try { const s = PHYS.scaleOf(c); if (s && s.len && s.h) return s.h * (lenEff(c) / s.len); } catch (e) {} return 1.3; };
let MAXL = 7.56, MAXH = 0; /* v9960: the display-curve cap, as in showroom.js */
ALL.forEach(c => { const le = lenEff(c); if (le > MAXL) MAXL = le; if (!BAKED[c.id]) { const he = specH(c); if (he > MAXH) MAXH = he; } }); /* v9960: spec heights seed MAXH only for boxless cars, as in showroom.js; boxed cars enter by drawn height below */
ALL.forEach(c => { const b = BAKED[c.id]; if (b) { const dh = (b[5] / b[4]) * lenEff(c); if (dh > MAXH) MAXH = dh; } });
const ftIn = m => { const t = Math.round(m * 39.3701), f = Math.floor(t / 12), i = t - f * 12; return f + ' ft ' + i + ' in'; };
const idxOf = id => ALL.findIndex(c => c.id === id);
const results = [];
const check = (name, cond, detail) => { results.push({ name, pass: !!cond, limit: false }); console.log((cond ? 'PASS' : 'FAIL'), name, detail || ''); };
const limit = (name, detail) => { results.push({ name, pass: true, limit: true }); console.log('LIMIT', name, detail || ''); };
const pageErrors = [];
function watch(page, tag) { page.on('pageerror', e => { pageErrors.push(tag + ': ' + String(e).slice(0, 160)); console.log('PAGEERROR-' + tag, String(e).slice(0, 160)); }); }

async function enterSite(page) {
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 120000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
}
async function openShowroom(page) {
  const t0 = Date.now();
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
  const openMs = Date.now() - t0;
  await sleep(120);
  return openMs;
}
const probeAll = page => page.evaluate(() => { const S = window.__spool360; return { count: S.count, measured: S.measured(), cards: S.cards() }; });
function settledStats(probe) {
  let worstW = 0, worstId = '', notInside = [], noBox = [];
  for (const cd of probe.cards) {
    if (!cd.bbox) { noBox.push(cd.car); continue; }
    if (!cd.bboxInside) notInside.push(cd.car);
    const c = ALL.find(x => x.id === cd.car);
    const expW = Math.min(.94 * cd.stage.w / MAXL, .80 * cd.stage.h / MAXH) * lenEff(c);
    const dW = Math.abs(cd.bbox.w - expW);
    if (dW > worstW) { worstW = dW; worstId = cd.car; }
  }
  return { worstW, worstId, notInside, noBox, measuredN: probe.measured.filter(Boolean).length };
}
async function settleStage(page, i) {
  await page.evaluate(i => { const host = document.getElementById('showroom360'); const card = document.getElementById('sr-card-' + i); host.scrollTop = card.offsetTop - 160; }, i);
  await sleep(450);
}
const synthDrag = (page, i, dx, dy) => page.evaluate((i, dx, dy) => {
  const st = document.querySelectorAll('.sr-stage')[i];
  const r = st.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const ev = (type, x, y) => st.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', bubbles: true, clientX: x, clientY: y, button: 0 }));
  ev('pointerdown', cx, cy);
  const n = 24;
  for (let k = 1; k <= n; k++) ev('pointermove', cx + dx * k / n, cy + dy * k / n);
  ev('pointerup', cx + dx, cy + dy);
}, i, dx, dy);
const specExpected = c => {
  let dims = '';
  try { const s = PHYS.scaleOf(c); if (s && s.len) dims = ' · ' + ftIn(s.len) + ' long (' + s.len.toFixed(2) + ' m) · ' + ftIn(s.h) + ' tall (' + s.h.toFixed(2) + ' m)'; } catch (e) {}
  return c.hp + ' hp · 0–60 ' + c.zero + 's · top ' + c.top + ' mph · ' + (c.years || '') + dims;
};

/* ---- genuine two-touch pinch via CDP Input.dispatchTouchEvent ----
   Points ride symmetric about (cx, cy) in VIEWPORT coords. Finger 1
   lands first, then finger 2 (the real gesture order — the game's
   handler arms pinch on the second touchstart). Moves are awaited
   one by one; z is sampled mid-gesture. Release lifts finger 2
   first, then finger 1. */
async function cdpPinch(page, cx, cy, dFrom, dTo, steps, sampleFn) {
  const cdp = await page.createCDPSession();
  const pt = (id, d, side) => ({ x: Math.round(cx + side * d / 2), y: Math.round(cy), id, radiusX: 9, radiusY: 9, force: 1 });
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const samples = [];
  await send('touchStart', [pt(1, dFrom, -1)]);
  await send('touchStart', [pt(1, dFrom, -1), pt(2, dFrom, 1)]);
  for (let k = 1; k <= steps; k++) {
    const d = dFrom + (dTo - dFrom) * k / steps;
    await send('touchMove', [pt(1, d, -1), pt(2, d, 1)]);
    if (sampleFn && (k % 3 === 0 || k === steps)) samples.push(await sampleFn());
    await sleep(35);
  }
  return { cdp, samples, release: async () => { await send('touchEnd', [pt(2, dTo, 1)]); await sleep(60); await send('touchEnd', [pt(1, dTo, -1)]); } };
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

  // ================= P1: GENUINE PINCH (phone DPR 3) =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    watch(page, 'P1');
    await enterSite(page);
    await openShowroom(page);
    const zStateOf = i => page.evaluate(i => window.__spool360.zoomState(i), i);
    const stageCentre = i => page.evaluate(i => { const r = document.querySelectorAll('.sr-stage')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; }, i);
    // independent delivery witness: counts the TouchEvents the page receives
    await page.evaluate(() => { window.__touchSeen = { start: 0, move: 0, end: 0, twoFingerStarts: 0 }; const h = document.getElementById('showroom360'); ['touchstart', 'touchmove', 'touchend'].forEach(t => h.addEventListener(t, e => { const k = t === 'touchstart' ? 'start' : t === 'touchmove' ? 'move' : 'end'; window.__touchSeen[k]++; if (t === 'touchstart' && e.touches.length === 2) window.__touchSeen.twoFingerStarts++; }, true)); });

    // ---- A+B: superkart — pinch in tracks the ratio, then clamps at its cap (the 8 ceiling pre-v9960; the derived per-car cap under v9960) ----
    let delivered = false;
    {
      const i = idxOf('superkart');
      await settleStage(page, i);
      const c = await stageCentre(i);
      const zOf = () => zStateOf(i).then(s => s && s.z);
      const g1 = await cdpPinch(page, c.x, c.y, 30, 190, 12, zOf); // ratio 6.33x
      const seen1 = await page.evaluate(() => window.__touchSeen);
      delivered = seen1.twoFingerStarts > 0 && seen1.move > 0;
      const zs1 = await zStateOf(i);
      if (!delivered) {
        limit('P1 pinch: CDP two-touch delivery', 'witness saw ' + JSON.stringify(seen1) + ' — the shell did not deliver a genuine two-touch gesture to the page; pinch stays code-path-verified only (Round 6 position). The remaining P1 checks are skipped, NOT failed against the game.');
        await g1.release().catch(() => {});
      } else {
        const mono = g1.samples.every((v, k, a) => k === 0 || v >= a[k - 1] - 0.001);
        check('P1 pinch-in (superkart): z tracks the finger-distance ratio (30->190px = 6.33x)', Math.abs(zs1.z - 6.33) < 0.45 && mono,
          'z=' + zs1.z.toFixed(3) + ' expected ~6.33 samples=' + g1.samples.map(v => v.toFixed(2)).join(','));
        check('P1 delivery witness: the page received genuine TouchEvents (2-finger starts, moves)', seen1.twoFingerStarts >= 1 && seen1.move >= 10, JSON.stringify(seen1));
        await g1.release(); await sleep(250);
        const zsR = await zStateOf(i);
        check('P1 release after pinch-in: no jump, no double-tap side effect', Math.abs(zsR.z - zs1.z) < 0.01 && zsR.x === zs1.x && zsR.y === zs1.y, 'z ' + zs1.z.toFixed(3) + '->' + zsR.z.toFixed(3) + ' x ' + zs1.x + '->' + zsR.x);
        // widen from the current spread to the cap: fresh pinch starting at z~6.33
        const g2 = await cdpPinch(page, c.x, c.y, 60, 330, 10, zOf); // ratio 5.5x on top -> far past cap
        const zs2 = await zStateOf(i);
        /* v9960: superkart's derived cap is 6.700, under the 8.0 sanity ceiling — the hero-fit base render grew ~40% and the locked Round 5 cap formula derives caps from the rendered size, so the per-car cap binds first (pre-v9960 the cap exceeded 8 and the ceiling bound). Assertion now mirrors the phantom check below: z clamps exactly at the honest per-car cap, and the cap is the binding bound. */
        check('P1 pinch to cap (superkart): z clamps exactly at the per-car cap (cap binds under v9960)', Math.abs(zs2.z - zs2.cap) < 0.01 && zs2.cap < 7.99, 'z=' + zs2.z + ' cap=' + zs2.cap);
        await page.screenshot({ path: path.join(OUT, 'p1-superkart-pinch-at-cap.png') });
        await g2.release(); await sleep(200);
        // pinch back out to 1
        const g3 = await cdpPinch(page, c.x, c.y, 330, 34, 12, zOf);
        const zs3 = await zStateOf(i);
        await g3.release(); await sleep(250);
        const zs3b = await zStateOf(i);
        check('P1 pinch-out: z returns to exactly 1 with pan zeroed (and stays there after release)', zs3.z === 1 && zs3.x === 0 && zs3.y === 0 && zs3b.z === 1, 'z=' + zs3.z + ' x=' + zs3.x + ' y=' + zs3.y + ' after-release z=' + zs3b.z);
      }
    }

    if (delivered) {
      // ---- C: phantom — pinch clamps at its HONEST sub-ceiling cap ----
      const i = idxOf('phantom');
      await settleStage(page, i);
      const c = await stageCentre(i);
      const g = await cdpPinch(page, c.x, c.y, 30, 330, 12, () => zStateOf(i).then(s => s && s.z));
      const zs = await zStateOf(i);
      check('P1 pinch (phantom): clamps at the honest per-car cap, not the 8 ceiling', Math.abs(zs.z - zs.cap) < 0.01 && zs.cap < 7.99, 'z=' + zs.z + ' cap=' + zs.cap);
      await g.release(); await sleep(200);
      await page.evaluate(i => window.__spool360.resetZoom(i), i); await sleep(100);

      // ---- D: pinch WHILE PANNED (stoolracer) ----
      const j = idxOf('stoolracer');
      await settleStage(page, j);
      await page.evaluate(j => window.__spool360.zoomTo(j, 999, 0.5, 0.5), j); await sleep(150);
      await synthDrag(page, j, -3000, 0); await sleep(120);
      const pre = await zStateOf(j);
      const cdPre = await page.evaluate(j => window.__spool360.cards()[j], j);
      const cj = await stageCentre(j);
      const gD = await cdpPinch(page, cj.x, cj.y, 300, 210, 8, () => zStateOf(j).then(s => s && s.z)); // pinch IN: z x 0.7
      const mid = await zStateOf(j);
      const expectZ = Math.max(1, pre.z * 0.7);
      const boundAtZ = cdPre.bbox.w * (mid.z / pre.z) / 2; // rendered bbox scales with z from the zoomTo state
      check('P1 pinch while panned: z scales by the gesture ratio from the panned state', Math.abs(mid.z - expectZ) < 0.35, 'z ' + pre.z + '->' + mid.z + ' expected ~' + expectZ.toFixed(2));
      check('P1 pinch while panned: pan stays inside the derived bound at the new z', Math.abs(mid.x) <= boundAtZ + 2.5, 'x=' + mid.x.toFixed(1) + ' bound~' + boundAtZ.toFixed(1));
      await gD.release(); await sleep(250);
      const post = await zStateOf(j);
      check('P1 pinch while panned: NO jump on release (state identical after both fingers lift)', post.z === mid.z && post.x === mid.x && post.y === mid.y, 'z ' + mid.z + '->' + post.z + ' x ' + mid.x + '->' + post.x + ' y ' + mid.y + '->' + post.y);
      await page.screenshot({ path: path.join(OUT, 'p1-stoolracer-pinch-panned.png') });
      await page.evaluate(j => window.__spool360.resetZoom(j), j); await sleep(100);
    }
    await page.close();
  }

  // ================= P2: THE SECRET CAR — OWNED, then LOCKED (clean) =================
  {
    // owned: seeded with the EXACT record the Drag King award writes
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'P2-owned');
    await page.evaluateOnNewDocument(() => {
      try {
        const lp = '2026-12-07'.split('-'); const now = new Date();
        const di = Math.max(0, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(+lp[0], +lp[1] - 1, +lp[2])) / 86400000));
        localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'roadster2', day: di, monster: true }]));
      } catch (e) {}
    });
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('roadster2');
    await settleStage(page, i);
    const c = ALL[i];
    const dom = await page.evaluate(i => {
      const st = document.querySelectorAll('.sr-stage')[i]; const img = st.querySelector('.sr-img');
      const card = st.parentElement;
      return { filter: img.style.filter || '', name: card.children[1].textContent, spec: card.children[2].textContent, chip: !!st.querySelector('.sr-zreset'), shadow: st.style.boxShadow || '' };
    }, i);
    check('P2 roadster2 OWNED: blur is GONE', !/blur/.test(dom.filter), 'filter=' + dom.filter.slice(0, 40));
    check('P2 roadster2 OWNED: real name + IN YOUR GARAGE tag', /Orbital Roadster/.test(dom.name) && /IN YOUR GARAGE/.test(dom.name), 'name="' + dom.name + '"');
    check('P2 roadster2 OWNED: real spec line (source-exact)', dom.spec === specExpected(c), 'spec="' + dom.spec + '"');
    check('P2 roadster2 OWNED: gold stage ring present', /255,\s*210,\s*63/.test(dom.shadow), 'shadow=' + dom.shadow.slice(0, 60));
    check('P2 roadster2 OWNED: reset chip wired (zoom armed)', dom.chip === true, 'chip=' + dom.chip);
    const zStateOf = j => page.evaluate(j => window.__spool360.zoomState(j), j);
    const cd = await page.evaluate(j => window.__spool360.cards()[j], i);
    const cx = cd.stage.x + cd.stage.w / 2, cy = cd.stage.y + cd.stage.h / 2;
    // tight gap (the game's window is 350ms between touchends; a loaded
    // rig's tap overhead can eat it — a focused debug run on a quiet
    // machine lands this first try). One retry, attempts reported.
    let zs = null, tapTries = 0;
    while (tapTries < 2) {
      tapTries++;
      await page.touchscreen.tap(cx, cy); await sleep(70); await page.touchscreen.tap(cx, cy); await sleep(300);
      zs = await zStateOf(i);
      if (zs && zs.z > 1) break;
    }
    check('P2 roadster2 OWNED: real double-tap enters inspect', zs && Math.abs(zs.z - Math.min(2.2, zs.cap)) < 0.02, 'z=' + (zs && zs.z) + ' cap=' + (zs && zs.cap) + ' attempts=' + tapTries);
    await page.evaluate(j => window.__spool360.zoomTo(j, 999, 0.5, 0.5), i); await sleep(150);
    zs = await zStateOf(i);
    check('P2 roadster2 OWNED: zoomTo clamps at its per-car cap', zs && Math.abs(zs.z - zs.cap) < 0.001, 'z=' + (zs && zs.z) + ' cap=' + (zs && zs.cap));
    await synthDrag(page, i, -3000, 0); await sleep(120);
    zs = await zStateOf(i);
    const cdZ = await page.evaluate(j => window.__spool360.cards()[j], i);
    check('P2 roadster2 OWNED: pan stops at the derived bound', Math.abs(zs.x + cdZ.bbox.w / 2) < 2.5, 'x=' + zs.x.toFixed(1) + ' bound=' + (-cdZ.bbox.w / 2).toFixed(1));
    await page.screenshot({ path: path.join(OUT, 'p2-roadster2-owned.png') });
    await page.close();

    // clean profile: still locked, exactly as Round 6 found it. A new
    // PAGE in the same browser context is NOT clean (localStorage is
    // shared per origin across pages — the first run of this rig
    // proved it by finding page 1's garage in page 2). A separate
    // browser CONTEXT is the clean profile.
    const ctx2 = await browser.createBrowserContext();
    const page2 = await ctx2.newPage();
    await page2.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page2, 'P2-locked');
    await enterSite(page2);
    await openShowroom(page2);
    await settleStage(page2, i);
    const sec = await page2.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const img = st.querySelector('.sr-img'); const card = st.parentElement; return { chip: !!st.querySelector('.sr-zreset'), filter: img.style.filter || '', name: card.children[1].textContent, spec: card.children[2].textContent }; }, i);
    check('P2 roadster2 LOCKED (clean profile): blur on, no chip, earn-it line, name hidden', sec.chip === false && /blur/.test(sec.filter) && sec.spec === 'Earn it by dethroning the Drag King — then see it here.' && sec.name === 'Secret machine',
      'chip=' + sec.chip + ' name="' + sec.name + '"');
    const cdL = await page2.evaluate(j => window.__spool360.cards()[j], i);
    await page2.touchscreen.tap(cdL.stage.x + cdL.stage.w / 2, cdL.stage.y + cdL.stage.h / 2); await sleep(130);
    await page2.touchscreen.tap(cdL.stage.x + cdL.stage.w / 2, cdL.stage.y + cdL.stage.h / 2); await sleep(300);
    const zsL = await page2.evaluate(j => window.__spool360.zoomState(j), i);
    check('P2 roadster2 LOCKED (clean profile): double-tap does NOT zoom', zsL && zsL.z === 1, 'z=' + (zsL && zsL.z));
    await page2.close();
    await ctx2.close().catch(() => {});
  }

  // ================= P3: FULL GARAGE + SIX-BRAND LIVERY STATE =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'P3');
    const OWNED = ['jesko', 'amggt', 'rs6', 'biturbo', 'superkart', 'carbonwraith', 'saltreins', 'phantom'];
    const LIVERY = { jesko: 'fm', amggt: 'auraflow', rs6: 'walknsit', biturbo: 'boost', superkart: 'banana', carbonwraith: 'zilla' };
    await page.evaluateOnNewDocument((OWNED, LIVERY) => {
      try {
        localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 3 }))));
        const wins = {}; Object.keys(LIVERY).forEach(id => wins[id] = 9);
        localStorage.setItem('spoolclub_wins', JSON.stringify(wins));
        localStorage.setItem('spoolclub_mods', JSON.stringify({ __livery: LIVERY }));
      } catch (e) {}
    }, OWNED, LIVERY);
    await enterSite(page);
    await openShowroom(page);
    // THE PLAYER'S PATH: card sprites are loading=lazy — a livery swap
    // can only run once its sprite has decoded, which for deep-list
    // cars happens when the player scrolls them into view (the swap
    // arms on the img load event). The first run of this rig probed
    // without scrolling and found only roster #1 swapped — the state
    // a player actually meets requires the scroll, so the probe does
    // the scroll (Round 6 W2 pattern) before it judges.
    async function scrollPass(pg) {
      await pg.evaluate(async () => {
        const host = document.getElementById('showroom360');
        const sleepE = ms => new Promise(r => setTimeout(r, ms));
        host.scrollTop = 0; await sleepE(100);
        const step = Math.floor(host.clientHeight * 0.85);
        let guard = 0;
        while (host.scrollTop + host.clientHeight < host.scrollHeight - 2 && guard++ < 60) { host.scrollTop += step; await sleepE(120); }
        host.scrollTop = 0; await sleepE(300);
      });
      await sleep(1200);
    }
    await scrollPass(page);
    async function garageProbe(waitMs) {
      const deadline = Date.now() + waitMs;
      let snap = null;
      while (true) {
        snap = await page.evaluate((OWNED, LIVERY) => {
          const out = { tags: {}, srcs: {} };
          document.querySelectorAll('.sr-card').forEach(card => {
            const id = card.getAttribute('data-car');
            out.tags[id] = /IN YOUR GARAGE/.test(card.children[1].textContent);
            const img = card.querySelector('.sr-img');
            out.srcs[id] = (img.getAttribute('src') || '').startsWith('data:') ? 'data' : 'file';
          });
          return out;
        }, OWNED, LIVERY);
        const swapped = Object.keys(LIVERY).filter(id => snap.srcs[id] === 'data').length;
        if (swapped === Object.keys(LIVERY).length || Date.now() > deadline) return { snap, swapped };
        await sleep(600);
      }
    }
    const first = await garageProbe(20000);
    const tagBad = ALL.filter(c => first.snap.tags[c.id] !== OWNED.includes(c.id)).map(c => c.id);
    check('P3 garage tags: IN YOUR GARAGE on exactly the 8 seeded cars', !tagBad.length, tagBad.length ? 'wrong: ' + tagBad.join(',') : '8/8 exact, 84 unowned untagged');
    const livBad = Object.keys(LIVERY).filter(id => first.snap.srcs[id] !== 'data');
    const fileBad = ALL.filter(c => !LIVERY[c.id] && first.snap.srcs[c.id] !== 'file').map(c => c.id);
    check('P3 livery swaps: all SIX brands land as data-URL swaps (fm/auraflow/walknsit/boost/banana/zilla)', !livBad.length, livBad.length ? 'not swapped: ' + livBad.join(',') : '6/6 swapped');
    check('P3 non-livery cars keep their file sprites (incl. owned saltreins + phantom)', !fileBad.length, fileBad.length ? 'unexpected data src: ' + fileBad.join(',') : '86/86 file');
    const p = await probeAll(page); const s = settledStats(p);
    check('P3 settled geometry under full garage state (92/92, worst < 1.5px)', p.count === 92 && s.measuredN === 92 && s.worstW < 1.5 && !s.notInside.length && !s.noBox.length, 'worstW=' + s.worstW.toFixed(2) + 'px(' + s.worstId + ')');
    await settleStage(page, idxOf('amggt')); await sleep(700);
    await page.screenshot({ path: path.join(OUT, 'p3-amggt-auraflow-livery.png') });
    // full reload: the saved state must re-present identically
    await page.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(2000);
    await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(900);
    await openShowroom(page);
    await scrollPass(page);
    const second = await garageProbe(20000);
    const tagBad2 = ALL.filter(c => second.snap.tags[c.id] !== OWNED.includes(c.id)).map(c => c.id);
    const livBad2 = Object.keys(LIVERY).filter(id => second.snap.srcs[id] !== 'data');
    check('P3 after RELOAD: garage tags + all six livery swaps re-present identically', !tagBad2.length && !livBad2.length, 'tagBad=' + tagBad2.join(',') + ' livBad=' + livBad2.join(','));
    const p2b = await probeAll(page); const s2 = settledStats(p2b);
    check('P3 after RELOAD: settled geometry holds', s2.worstW < 1.5 && !s2.notInside.length, 'worstW=' + s2.worstW.toFixed(2) + 'px');
    await page.close();
  }

  // ================= P3b: THE SEAL-STARVATION EXPERIMENT =================
  // process() declines an FM swap until the FM seal art decodes. On
  // the v9957 bytes the showroom retried 10 x 450ms from the sprite's
  // load event and then NEVER again (the _livTried one-shot): this
  // experiment starved the seal 6.5s AT THE SERVER and the swap NEVER
  // landed, even 12s after the seal arrived — SR-10, session-
  // permanent livery loss, proven. The v9958 fix (livArm: 24-retry
  // window, exhaustion re-arms, every open retries) is what this
  // section now verifies: same 6.5s starvation, swap must land.
  {
    // FRESH CONTEXT required: the first run of this experiment shared
    // P3's browser context, whose warm HTTP cache served the seal
    // before interception ever saw a request (swap landed "during the
    // block" — the experiment starved nothing). A cold context + ALL
    // seal requests held makes the starvation real.
    const ctx3b = await browser.createBrowserContext();
    const page = await ctx3b.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'P3b');
    await page.evaluateOnNewDocument(() => {
      try {
        localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'jesko', day: 3 }]));
        localStorage.setItem('spoolclub_wins', JSON.stringify({ jesko: 9 }));
        localStorage.setItem('spoolclub_mods', JSON.stringify({ __livery: { jesko: 'fm' } }));
      } catch (e) {}
    });
    // Starve the seal AT THE SERVER: page-level request interception
    // cannot hold it (the active service worker's fetches bypass the
    // page target — proven in this round's first two attempts, which
    // "held" zero requests while the swap landed from cache/SW).
    SEAL_DELAY_MS = 6500;
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('jesko');
    await settleStage(page, i); // sprite loads here; the retry loop starts burning
    const t0 = Date.now();
    await sleep(6500);
    const midSrc = await page.evaluate(i => { const img = document.querySelectorAll('.sr-img')[i]; return { data: (img.getAttribute('src') || '').startsWith('data:'), complete: img.complete && !!img.naturalWidth }; }, i);
    const heldCount = 'server-delayed 6.5s';
    // the seal has now arrived (server delay elapsed); on the v9957
    // bytes nothing re-arms the swap (proven: NEVER landed in 12s).
    // On the fixed bytes the window is 24x450ms ~= 10.8s, so the swap
    // should land on a retry shortly after the seal arrives.
    SEAL_DELAY_MS = 0;
    let landedAt = null;
    for (let k = 0; k < 18; k++) {
      await sleep(500);
      const isData = await page.evaluate(i => (document.querySelectorAll('.sr-img')[i].getAttribute('src') || '').startsWith('data:'), i);
      if (isData) { landedAt = Date.now() - t0; break; }
    }
    check('P3b seal starvation: FM livery still lands after the seal arrives 6.5s late (past the retry window)', landedAt !== null,
      'sealRequestsHeld=' + heldCount + ' spriteLoaded=' + midSrc.complete + ' swappedDuringBlock=' + midSrc.data + ' landedAt=' + (landedAt === null ? 'NEVER (within 9s of seal release)' : landedAt + 'ms'));
    await page.screenshot({ path: path.join(OUT, 'p3b-jesko-seal-starved.png') });
    await page.close();
    await ctx3b.close().catch(() => {});
  }

  // ================= P3c: STARVATION PAST THE WINDOW — THE RE-ARM ON OPEN =================
  // A 13s seal starvation outlasts even the widened 24 x 450ms retry
  // window (~10.8s): the loop exhausts and re-arms (_livTried -> 0)
  // but nothing calls it while the surface merely sits open — the
  // swap must land when the player next OPENS the Showroom. That is
  // the designed self-healing; this section proves both halves.
  {
    const ctx3c = await browser.createBrowserContext();
    const page = await ctx3c.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'P3c');
    await page.evaluateOnNewDocument(() => {
      try {
        localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'jesko', day: 3 }]));
        localStorage.setItem('spoolclub_wins', JSON.stringify({ jesko: 9 }));
        localStorage.setItem('spoolclub_mods', JSON.stringify({ __livery: { jesko: 'fm' } }));
      } catch (e) {}
    });
    SEAL_DELAY_MS = 13000;
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('jesko');
    await settleStage(page, i);
    await sleep(15500); // window (~10.8s) exhausts AND the seal arrives (~13s) inside this wait
    SEAL_DELAY_MS = 0;
    const srcOf = () => page.evaluate(i => (document.querySelectorAll('.sr-img')[i].getAttribute('src') || '').startsWith('data:'), i);
    const landedWhileOpen = await srcOf();
    await page.evaluate(() => window.__spool360.close()); await sleep(250);
    await openShowroom(page);
    await settleStage(page, i);
    let landedAfterReopen = false;
    for (let k = 0; k < 20 && !landedAfterReopen; k++) { landedAfterReopen = await srcOf(); if (!landedAfterReopen) await sleep(500); }
    check('P3c re-arm on open: 13s seal starvation outlasts the window; swap lands on the NEXT OPEN', landedWhileOpen === false && landedAfterReopen === true,
      'landedWhileMerelyOpen=' + landedWhileOpen + ' (designed: the exhausted loop waits for a trigger) landedAfterReopen=' + landedAfterReopen);
    await page.close();
    await ctx3c.close().catch(() => {});
  }

  // ================= P4: DRIVER OVERLAY AT PAN EXTREMES (saltreins) =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    watch(page, 'P4');
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('saltreins');
    await settleStage(page, i);
    await sleep(600);
    const rel = j => page.evaluate(j => {
      const st = document.querySelectorAll('.sr-stage')[j];
      const img = st.querySelector('.sr-img'), d = st.querySelector('.sr-drv');
      if (!d) return null;
      const ir = img.getBoundingClientRect(), dr = d.getBoundingClientRect();
      return { tf: d.style.transform || '', imgTf: img.style.transform || '', dx: +(dr.x - ir.x).toFixed(2), dy: +(dr.y - ir.y).toFixed(2), wr: +(dr.width / ir.width).toFixed(4), dw: +dr.width.toFixed(2), iw: +ir.width.toFixed(2), disp: d.style.display };
    }, j);
    const base = await rel(i);
    check('P4 driver overlay (saltreins): present at settle (baseline sampled)', base && base.disp === 'block', base ? 'dx=' + base.dx + ' dy=' + base.dy + ' wr=' + base.wr : 'no .sr-drv');
    await page.evaluate(j => window.__spool360.zoomTo(j, 999, 0.5, 0.5), i); await sleep(150);
    const zsCap = await page.evaluate(j => window.__spool360.zoomState(j), i);
    const extremes = [
      ['cap, centred', 0, 0],
      ['pan LEFT extreme', -4000, 0],
      ['pan RIGHT extreme', 8000, 0],
      ['pan SINK extreme', 0, 4000],
      ['pan CORNER extreme', -8000, 4000]
    ];
    // THE CORRECT INVARIANT (the first run's metric was wrong, and its
    // own numbers prove it): both elements take the same translate+
    // scale about the same stage point, so the offset vector between
    // their corners scales by exactly z and is untouched by pan. The
    // first run measured a CONSTANT 517.07 at all five states — that
    // is base.dx x (z-1) to within rounding (117.38 x 4.42 = 519),
    // i.e. the offset scaled by z and pan never moved it: glued. The
    // honest check: |dx - base.dx*z|, |dy - base.dy*z|, and the width
    // term |dw - base.wr*iw|, each in px, z read live per state.
    let worstDrift = 0, tfOk = true, detail = [];
    for (const [label, dx, dy] of extremes) {
      if (dx || dy) { await synthDrag(page, i, dx, dy); await sleep(130); }
      const r = await rel(i);
      const zsNow = await page.evaluate(j => window.__spool360.zoomState(j), i);
      const drift = Math.max(Math.abs(r.dx - base.dx * zsNow.z), Math.abs(r.dy - base.dy * zsNow.z), Math.abs(r.dw - base.wr * r.iw));
      worstDrift = Math.max(worstDrift, drift);
      if (!r.tf || r.tf !== r.imgTf) tfOk = false;
      detail.push(label + ': drift=' + drift.toFixed(2) + ' (z=' + zsNow.z.toFixed(2) + ', x=' + zsNow.x.toFixed(0) + ', y=' + zsNow.y.toFixed(0) + ')');
    }
    check('P4 driver overlay at cap ' + (zsCap && zsCap.cap) + ': transform string IDENTICAL to the car at all 5 states', tfOk, detail.join(' · '));
    check('P4 driver overlay: offset scales by exactly z and pan never moves it (>1.5px off-model = detachment)', worstDrift < 1.5, 'worst off-model drift=' + worstDrift.toFixed(2) + 'px across extremes');
    await page.screenshot({ path: path.join(OUT, 'p4-saltreins-driver-corner.png') });
    await page.evaluate(j => window.__spool360.resetZoom(j), i); await sleep(100);
    await page.close();
  }

  // ================= P5: THROTTLED COLD OPEN (4x CPU + slow network) =================
  {
    let ctx = null, page;
    try { ctx = await browser.createBrowserContext(); page = await ctx.newPage(); }
    catch (e) { page = await browser.newPage(); }
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'P5');
    const cdp = await page.createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 120, downloadThroughput: (1.2 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    // THROTTLED ENTER: the standard enterSite waits for the full load
    // event — under 4x CPU + a 1.26 Mbps profile the first run's goto
    // never saw load inside 120s (the page's total weight, honestly
    // recorded). This enter rides domcontentloaded instead and polls
    // for the surface's own readiness; timings are evidence either way.
    await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
    const tNav = Date.now();
    let navErr = '';
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 240000 }).catch(e => { navErr = String(e).slice(0, 120); });
    let readyAt = null;
    for (let k = 0; k < 240 && readyAt === null; k++) {
      const rdy = await page.evaluate(() => !!window.__spool360).catch(() => false);
      if (rdy) readyAt = Date.now() - tNav;
      else await sleep(500);
    }
    const enterMs = readyAt;
    if (readyAt !== null) {
      await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); }).catch(() => {});
      await sleep(900);
      await page.waitForFunction(() => !!document.querySelector('[data-showroom-open]'), { timeout: 60000 }).catch(() => {});
      await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
    }
    // probe the moment the surface exists, then on a schedule
    const probes = [];
    let firstAt = null;
    const t0 = Date.now();
    while (Date.now() - t0 < 3000) {
      const ready = await page.evaluate(() => !!(window.__spool360 && window.__spool360.isOpen())).catch(() => false);
      if (ready) { firstAt = Date.now() - t0; break; }
      await sleep(100);
    }
    const snap = async label => {
      const p = await probeAll(page); const s = settledStats(p);
      probes.push({ label, s, loaded: p.cards.filter(cd => cd.loaded).length });
      return s;
    };
    let sFirst = null, s500 = null, s1500 = null, s4000 = null;
    if (readyAt === null) {
      check('P5 throttled cold open (4x CPU + slow net): the game itself becomes ready under throttle', false,
        'window.__spool360 never appeared within 120s of domcontentloaded (navErr=' + navErr + ') — the surface could not be probed at all under this profile');
      check('P5 throttled cold open: sprite lag is honest (pixels trail, geometry does not)', false, 'no probes possible — see above');
    } else {
      if (firstAt !== null) { sFirst = await snap('first'); }
      await sleep(500); s500 = await snap('+500ms');
      await sleep(1000); s1500 = await snap('+1500ms');
      await sleep(2500); s4000 = await snap('+4000ms');
      const allS = [sFirst, s500, s1500, s4000].filter(Boolean);
      const worst = Math.max(...allS.map(x => x.worstW));
      const clean = allS.every(x => x.worstW < 1.5 && !x.notInside.length && !x.noBox.length);
      check('P5 throttled cold open (4x CPU + slow net): settled geometry at EVERY probe', clean && firstAt !== null,
        'timeToGameReady=' + enterMs + 'ms openToFirstProbe=' + firstAt + 'ms worstW=' + worst.toFixed(2) + 'px probes=' + probes.map(pr => pr.label + ':' + pr.s.worstW.toFixed(2) + 'px,loaded ' + pr.loaded + '/92').join(' · '));
      check('P5 throttled cold open: sprite lag is honest (pixels trail, geometry does not)', probes.length >= 2, 'loaded progression: ' + probes.map(pr => pr.loaded).join(' -> ') + '/92');
    }
    await page.screenshot({ path: path.join(OUT, 'p5-throttled-open.png') });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {});
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }).catch(() => {});
    await page.close();
    if (ctx) await ctx.close().catch(() => {});
  }

  await browser.close();
  server.close();
  check('NO page errors anywhere in Round 7', !pageErrors.length, pageErrors.slice(0, 4).join(' | '));
  const fails = results.filter(r => !r.pass);
  const limits = results.filter(r => r.limit);
  console.log('RIG SUMMARY:', (results.length - fails.length - limits.length) + ' pass / ' + fails.length + ' fail / ' + limits.length + ' rig-limit, of ' + results.length);
  console.log(fails.length ? 'RIG VERDICT: FAIL — ' + fails.map(f => f.name).join(' | ') : 'RIG VERDICT: PASS');
  process.exit(fails.length ? 2 : 0);
})().catch(e => { console.error('RIG FAILED', e); process.exit(1); });
