// cap-round6-walk.js — SHOWROOM 100-ROUND CAMPAIGN, ROUND 6: THE STRANGER'S WALK.
// No named defect to fix — the register is clear of code defects. This rig
// plays the surface the way a stranger would, cold open to deep inspect,
// and registers whatever it finds (SR-8+). Jobs:
//  W1 COLD OPEN (phone, fresh profile, cold cache): time-to-open, and the
//     geometry probe at t~0 / +600ms / +1800ms — every card's bbox must be
//     the SETTLED bbox at every sample (baked layout; image pixels may
//     still be loading, geometry may never be wrong). Screenshot.
//  W2 SCROLL + FLING (phone): a natural stepped scroll top->bottom, then a
//     fast fling down and back up; at every stop the in-viewport cards are
//     probed (bboxInside, settled width); end-of-list reachability; count
//     of sprites never loaded after a full pass. Screenshots.
//  W3 INSPECT LOOP (phone DPR 3): a kart (superkart), a median car
//     (phantom), a giant (stoolracer) — double-tap in/out with REAL touch
//     taps, zoom to cap, pan nose-to-tail (in-page PointerEvent dispatch
//     through the game's own handlers, the Round 5 precedent, plus one
//     real-mouse drag), the RESET CHIP clicked for real at max pan; the
//     FM-livery car (jesko, seeded FM livery) — geometry byte-identical
//     across the data-URL swap, zoom works on the swapped pixels; the
//     SECRET car (roadster2, locked in this profile) — blur on, NO reset
//     chip, double-tap does nothing; the DRIVER overlay (saltreins) —
//     present, displayed, and taking the identical transform under zoom.
//  W4 EDGES: rotate mid-zoom (portrait->landscape->portrait at cap: no
//     error, z within the recomputed cap, transformed car still covers
//     the stage centre); desktop resize mid-zoom; close+reopen while
//     zoomed (zoom fully reset); BACK mid-inspect (surface closes, body
//     class off, CHALLENGER tab restored — Round 3); Escape ladder
//     (first Escape resets zoom, second closes); Round 3 wheel law on
//     desktop (wheel at z=1 scrolls the list, ctrl+wheel zooms, wheel in
//     inspect zooms without scrolling).
//  W5 SPEC-LINE TRUTH: 3 cars drawn by a seeded RNG (seed printed) plus a
//     full 92-car sweep — the caption under each card compared character-
//     for-character against the source of truth (cars.js hp/zero/top/
//     years + physics.js scaleOf len/h through the surface's own ftIn
//     format). Secret car expects the earn-it line.
//  W6 DESKTOP COLD OPEN: 92/92 settled probe + screenshot.
// Harness laws carried in: position the host directly (host.scrollTop =
// card.offsetTop - 160), never setCar's smooth scroll, for gesture
// targets; CDP keyboard is dropped by this shell — dispatch keydown
// in-page (Round 3 precedent); CDP mouse can truncate on heavy repaints
// — pan bounds proven by dispatched PointerEvents + one real-mouse drag.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/round6-walk';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9960;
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
const check = (name, cond, detail) => { results.push({ name, pass: !!cond }); console.log((cond ? 'PASS' : 'FAIL'), name, detail || ''); };
const pageErrors = [];
function watch(page, tag) { page.on('pageerror', e => { pageErrors.push(tag + ': ' + String(e).slice(0, 160)); console.log('PAGEERROR-' + tag, String(e).slice(0, 160)); }); }

async function enterSite(page) {
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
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

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

  // ================= W1 + W2: phone cold open, scroll, fling =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'W1');
    const tNav = Date.now();
    await enterSite(page);
    console.log('W1 enterSite ms:', Date.now() - tNav);
    const openMs = await openShowroom(page);
    const p0 = await probeAll(page);
    const s0 = settledStats(p0);
    const loaded0 = p0.cards.filter(c => c.loaded).length;
    check('W1 cold open: all 92 cards at SETTLED geometry on first probe (t~120ms)', p0.count === 92 && s0.measuredN === 92 && s0.worstW < 1.5 && !s0.notInside.length && !s0.noBox.length,
      'openMs=' + openMs + ' worstW=' + s0.worstW.toFixed(2) + 'px(' + s0.worstId + ') notInside=' + s0.notInside.length + ' noBox=' + s0.noBox.length + ' spritesLoaded=' + loaded0 + '/92 (pixels may lag; geometry may not)');
    await page.screenshot({ path: path.join(OUT, 'w1-cold-open.png') });
    await sleep(600);
    const p1 = await probeAll(page); const s1 = settledStats(p1);
    check('W1 geometry unchanged at +600ms (no settle drift)', s1.worstW < 1.5 && !s1.notInside.length, 'worstW=' + s1.worstW.toFixed(2) + ' loaded=' + p1.cards.filter(c => c.loaded).length + '/92');
    await sleep(1200);
    const p2 = await probeAll(page); const s2 = settledStats(p2);
    check('W1 geometry unchanged at +1800ms', s2.worstW < 1.5 && !s2.notInside.length, 'worstW=' + s2.worstW.toFixed(2) + ' loaded=' + p2.cards.filter(c => c.loaded).length + '/92');

    // ---- W2 natural scroll: stepped, probing the viewport at each stop ----
    const scrollRun = await page.evaluate(async () => {
      const host = document.getElementById('showroom360');
      const sleepE = ms => new Promise(r => setTimeout(r, ms));
      const stops = [];
      host.scrollTop = 0; await sleepE(80);
      const step = Math.floor(host.clientHeight * 0.85);
      let guard = 0;
      while (host.scrollTop + host.clientHeight < host.scrollHeight - 2 && guard++ < 60) {
        host.scrollTop += step; await sleepE(110);
        const S = window.__spool360; const cards = S.cards();
        const hr = host.getBoundingClientRect();
        const vis = cards.filter(cd => cd.stage.y + cd.stage.h > hr.top && cd.stage.y < hr.bottom);
        stops.push({ at: host.scrollTop, vis: vis.map(cd => ({ car: cd.car, inside: cd.bboxInside, hasBox: !!cd.bbox, loaded: cd.loaded })) });
      }
      host.scrollTop = host.scrollHeight; await sleepE(250);
      const endGap = host.scrollHeight - host.scrollTop - host.clientHeight;
      const cardsEnd = window.__spool360.cards();
      return { stops, endGap, loadedEnd: cardsEnd.filter(c => c.loaded).length, scrollHeight: host.scrollHeight };
    });
    const badStops = [];
    scrollRun.stops.forEach((st, k) => st.vis.forEach(v => { if (!v.inside || !v.hasBox) badStops.push('stop' + k + ':' + v.car); }));
    check('W2 natural scroll: every in-viewport card settled + inside at ' + scrollRun.stops.length + ' stops', !badStops.length, badStops.length ? badStops.slice(0, 6).join(',') : 'all clean; sprites loaded by end of pass=' + scrollRun.loadedEnd + '/92');
    check('W2 end of list reachable (last card scrolls fully into view)', scrollRun.endGap < 2, 'endGap=' + scrollRun.endGap.toFixed(1) + 'px scrollHeight=' + scrollRun.scrollHeight);
    await page.screenshot({ path: path.join(OUT, 'w2-bottom-of-list.png') });

    // ---- W2 fling: big fast jumps down and back, probing mid-flight ----
    const fling = await page.evaluate(async () => {
      const host = document.getElementById('showroom360');
      const sleepE = ms => new Promise(r => setTimeout(r, ms));
      const samples = [];
      host.scrollTop = 0; await sleepE(60);
      for (let k = 0; k < 14; k++) { host.scrollTop += 2600; const cs = window.__spool360.cards(); samples.push(cs.map(cd => ({ car: cd.car, inside: cd.bboxInside, hasBox: !!cd.bbox }))); await sleepE(45); }
      for (let k = 0; k < 14; k++) { host.scrollTop -= 2600; const cs = window.__spool360.cards(); samples.push(cs.map(cd => ({ car: cd.car, inside: cd.bboxInside, hasBox: !!cd.bbox }))); await sleepE(45); }
      host.scrollTop = 0; await sleepE(200);
      return { samples, finalLoaded: window.__spool360.cards().filter(c => c.loaded).length };
    });
    const flingBad = [];
    fling.samples.forEach((s, k) => s.forEach(v => { if (!v.inside || !v.hasBox) flingBad.push('s' + k + ':' + v.car); }));
    check('W2 fling (28 mid-flight samples): no wrong geometry, no blank-box cards', !flingBad.length, flingBad.length ? flingBad.slice(0, 6).join(',') : 'all 92 settled in every sample; loaded after fling=' + fling.finalLoaded + '/92');
    // mid-list screenshot at the owner's screenshot neighbourhood (Gearjumper, roster #36)
    await settleStage(page, idxOf('jesko'));
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, 'w2-midlist-gearjumper.png') });
    await page.close();
  }

  // ================= W3: the inspect loop (phone DPR 3) =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    watch(page, 'W3');
    // seed the FM livery on jesko BEFORE any page script runs (Round 2 pattern)
    await page.evaluateOnNewDocument(() => {
      try {
        localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'jesko', day: 1 }]));
        localStorage.setItem('spoolclub_wins', JSON.stringify({ jesko: 9 }));
        localStorage.setItem('spoolclub_mods', JSON.stringify({ __livery: { jesko: 'fm' } }));
      } catch (e) {}
    });
    await enterSite(page);
    await openShowroom(page);
    const zStateOf = i => page.evaluate(i => window.__spool360.zoomState(i), i);
    const cardOf = i => page.evaluate(i => window.__spool360.cards()[i], i);
    const stageRect = i => page.evaluate(i => { const r = document.querySelectorAll('.sr-stage')[i].getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, i);
    async function realDoubleTap(i) {
      const cd = await cardOf(i);
      const cx = cd.stage.x + cd.stage.w / 2, cy = cd.stage.y + cd.stage.h / 2;
      await page.touchscreen.tap(cx, cy); await sleep(130); await page.touchscreen.tap(cx, cy); await sleep(300);
    }

    // ---- a kart: superkart — real double-tap in, pan, REAL reset-chip click out ----
    {
      const i = idxOf('superkart');
      await settleStage(page, i);
      await realDoubleTap(i);
      let zs = await zStateOf(i);
      check('W3 kart (superkart): real double-tap enters inspect at 2.2', zs && Math.abs(zs.z - Math.min(2.2, zs.cap)) < 0.02, 'z=' + (zs && zs.z) + ' cap=' + (zs && zs.cap));
      await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i); await sleep(150);
      zs = await zStateOf(i);
      check('W3 kart: zoomTo clamps at its per-car cap', zs && Math.abs(zs.z - zs.cap) < 0.001, 'z=' + (zs && zs.z) + ' cap=' + (zs && zs.cap));
      await synthDrag(page, i, -3000, 0); await sleep(120);
      zs = await zStateOf(i);
      const cd = await cardOf(i);
      check('W3 kart: pan-left stops at derived bound at cap', Math.abs(zs.x + cd.bbox.w / 2) < 2.5, 'x=' + zs.x.toFixed(1) + ' bound=' + (-cd.bbox.w / 2).toFixed(1));
      // the reset chip at max pan: visible, inside the stage, and a REAL click resets
      const chip = await page.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const ch = st.querySelector('.sr-zreset'); if (!ch) return null; const r = ch.getBoundingClientRect(), sr = st.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, disp: getComputedStyle(ch).display, inStage: r.x >= sr.x - 1 && r.y >= sr.y - 1 && r.x + r.width <= sr.x + sr.width + 1 && r.y + r.height <= sr.y + sr.height + 1 }; }, i);
      check('W3 reset chip reachable at max zoom+pan (visible, inside stage)', chip && chip.disp === 'block' && chip.inStage, chip ? 'disp=' + chip.disp + ' inStage=' + chip.inStage : 'chip missing');
      if (chip) { await page.mouse.click(chip.x + chip.w / 2, chip.y + chip.h / 2); await sleep(250); }
      zs = await zStateOf(i);
      check('W3 reset chip real click returns the car to z=1', zs && zs.z === 1 && zs.x === 0 && zs.y === 0, 'z=' + (zs && zs.z) + ' x=' + (zs && zs.x) + ' y=' + (zs && zs.y));
      await realDoubleTap(i); zs = await zStateOf(i);
      const zIn = zs && zs.z;
      await realDoubleTap(i); zs = await zStateOf(i);
      check('W3 kart: second real double-tap toggles back out to z=1', zIn > 1 && zs && zs.z === 1, 'zIn=' + zIn + ' zOut=' + (zs && zs.z));
    }

    // ---- a median car: phantom — cap + nose-to-tail ----
    {
      const i = idxOf('phantom');
      await settleStage(page, i);
      await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i); await sleep(150);
      const zs0 = await zStateOf(i), cd0 = await cardOf(i);
      check('W3 median (phantom): zoom to cap', zs0 && Math.abs(zs0.z - zs0.cap) < 0.001, 'z=' + (zs0 && zs0.z) + ' cap=' + (zs0 && zs0.cap));
      await synthDrag(page, i, -4000, 0); await sleep(120);
      const zsL = await zStateOf(i);
      check('W3 median: pan to NOSE extreme at bound', Math.abs(zsL.x + cd0.bbox.w / 2) < 2.5, 'x=' + zsL.x.toFixed(1) + ' bound=' + (-cd0.bbox.w / 2).toFixed(1));
      await synthDrag(page, i, 8000, 0); await sleep(120);
      const zsR = await zStateOf(i);
      check('W3 median: pan to TAIL extreme at bound', Math.abs(zsR.x - cd0.bbox.w / 2) < 2.5, 'x=' + zsR.x.toFixed(1) + ' bound=' + (cd0.bbox.w / 2).toFixed(1));
      await page.evaluate(i => window.__spool360.resetZoom(i), i); await sleep(100);
    }

    // ---- a giant: stoolracer — cap 8 + one REAL-mouse drag ----
    {
      const i = idxOf('stoolracer');
      await settleStage(page, i);
      await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i); await sleep(150);
      const zs0 = await zStateOf(i), cd0 = await cardOf(i);
      /* v9960: stoolracer's derived cap (7.956) now sits UNDER the 8.0 sanity ceiling — the hero-fit base render grew ~40%, and the locked Round 5 cap formula derives caps from the rendered size, so the per-car cap binds first. The assertion is the effective ceiling min(cap, 8): zoom-to-max must land exactly on whichever bound binds (pre-v9960 this car's cap exceeded 8 and the sanity ceiling bound). */
      check('W3 giant (stoolracer): zoom to its effective ceiling min(cap, 8.0)', zs0 && Math.abs(zs0.z - Math.min(zs0.cap, 8)) < 0.001, 'z=' + (zs0 && zs0.z) + ' cap=' + (zs0 && zs0.cap));
      const sr = await stageRect(i);
      const cx = sr.x + sr.w / 2, cy = sr.y + sr.h / 2;
      await page.mouse.move(cx, cy); await page.mouse.down();
      for (let k = 1; k <= 10; k++) { await page.mouse.move(cx - 220 * k / 10, cy); await sleep(60); }
      await page.mouse.up(); await sleep(300);
      const zsM = await zStateOf(i);
      check('W3 giant: REAL-mouse drag pans and stays in bounds', zsM && zsM.x < -20 && Math.abs(zsM.x) <= cd0.bbox.w / 2 + 3, 'x=' + (zsM && zsM.x.toFixed(1)) + ' bound=' + (cd0.bbox.w / 2).toFixed(1));
      await page.screenshot({ path: path.join(OUT, 'w3-stoolracer-at-cap.png') });
      await page.evaluate(i => window.__spool360.resetZoom(i), i); await sleep(100);
    }

    // ---- the FM-livery car: jesko — swap lands, geometry identical, zoom works ----
    {
      const i = idxOf('jesko');
      await settleStage(page, i);
      const before = await cardOf(i);
      let swapped = false;
      for (let k = 0; k < 24 && !swapped; k++) {
        swapped = await page.evaluate(i => { const img = document.querySelectorAll('.sr-img')[i]; return (img.getAttribute('src') || '').startsWith('data:'); }, i);
        if (!swapped) await sleep(500);
      }
      const after = await cardOf(i);
      check('W3 FM-livery car (jesko): livery swap lands (data-URL src)', swapped, 'waited up to 12s');
      check('W3 FM-livery car: geometry byte-identical across the swap', swapped && Math.abs(after.bbox.w - before.bbox.w) < 0.11 && Math.abs(after.bbox.x - before.bbox.x) < 0.11 && Math.abs(after.bbox.y - before.bbox.y) < 0.11,
        'w ' + before.bbox.w + '->' + after.bbox.w + ' x ' + before.bbox.x + '->' + after.bbox.x + ' y ' + before.bbox.y + '->' + after.bbox.y);
      await page.screenshot({ path: path.join(OUT, 'w3-jesko-fm-livery.png') });
      await realDoubleTap(i);
      const zs = await zStateOf(i);
      check('W3 FM-livery car: inspect zoom works on the swapped pixels', zs && zs.z > 1, 'z=' + (zs && zs.z));
      await page.evaluate(i => window.__spool360.resetZoom(i), i); await sleep(100);
    }

    // ---- the secret car: roadster2 — locked in this profile ----
    {
      const i = idxOf('roadster2');
      await settleStage(page, i);
      const sec = await page.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const img = st.querySelector('.sr-img'); return { chip: !!st.querySelector('.sr-zreset'), filter: img.style.filter || '', nameLine: st.parentElement.children[1].textContent, specLine: st.parentElement.children[2].textContent }; }, i);
      check('W3 secret car (roadster2): blurred, NO reset chip wired', sec.chip === false && /blur/.test(sec.filter), 'chip=' + sec.chip + ' filter=' + sec.filter.slice(0, 30));
      await realDoubleTap(i);
      const zs = await zStateOf(i);
      check('W3 secret car: double-tap does NOT zoom a locked car', zs && zs.z === 1, 'z=' + (zs && zs.z) + ' name="' + sec.nameLine + '" spec="' + sec.specLine + '"');
      await page.screenshot({ path: path.join(OUT, 'w3-secret-car.png') });
    }

    // ---- the driver overlay: saltreins ----
    {
      const i = idxOf('saltreins');
      await settleStage(page, i);
      await sleep(600);
      const drv0 = await page.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const d = st.querySelector('.sr-drv'); const img = st.querySelector('.sr-img'); if (!d) return null; return { disp: d.style.display, tf: d.style.transform || '', imgTf: img.style.transform || '' }; }, i);
      check('W3 driver overlay (saltreins): present + displayed at settle', drv0 && drv0.disp === 'block', drv0 ? 'disp=' + drv0.disp : 'no .sr-drv element');
      await page.evaluate(i => window.__spool360.zoomTo(i, 3, 0.5, 0.5), i); await sleep(150);
      const drv1 = await page.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const d = st.querySelector('.sr-drv'); const img = st.querySelector('.sr-img'); return { tf: d ? (d.style.transform || '') : null, imgTf: img.style.transform || '' }; }, i);
      check('W3 driver overlay rides the identical transform under zoom', drv1 && drv1.tf !== '' && drv1.tf === drv1.imgTf, 'drv="' + (drv1 && drv1.tf) + '" img="' + (drv1 && drv1.imgTf) + '"');
      await page.evaluate(i => window.__spool360.resetZoom(i), i); await sleep(100);
    }
    await page.close();
  }

  // ================= W4: the edges (phone) =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    watch(page, 'W4');
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('phantom');
    const zStateOf = j => page.evaluate(j => window.__spool360.zoomState(j), j);
    await settleStage(page, i);
    await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i); await sleep(150);
    const zsCap = await zStateOf(i);
    check('W4 setup: phantom at cap before rotate', zsCap && Math.abs(zsCap.z - zsCap.cap) < 0.001, 'z=' + (zsCap && zsCap.z) + ' cap=' + (zsCap && zsCap.cap));

    // rotate mid-zoom: portrait -> landscape
    await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await sleep(700);
    const rot = await page.evaluate(i => {
      const S = window.__spool360; const zs = S.zoomState(i);
      const st = document.querySelectorAll('.sr-stage')[i]; const img = st.querySelector('.sr-img');
      const sr = st.getBoundingClientRect(), ir = img.getBoundingClientRect();
      return { zs, open: S.isOpen(), coversCentre: ir.x <= sr.x + sr.width / 2 && ir.x + ir.width >= sr.x + sr.width / 2 && ir.y <= sr.y + sr.height / 2 && ir.y + ir.height >= sr.y + sr.height / 2, stageW: sr.width, stageH: sr.height };
    }, i);
    check('W4 rotate mid-zoom (to landscape): no error, z within recomputed cap, car still covers centre', rot.open && rot.zs.z >= 1 && rot.zs.z <= rot.zs.cap + 0.01 && rot.coversCentre,
      'z=' + rot.zs.z + ' cap=' + rot.zs.cap + ' covers=' + rot.coversCentre + ' stage=' + rot.stageW.toFixed(0) + 'x' + rot.stageH.toFixed(0));
    await page.screenshot({ path: path.join(OUT, 'w4-rotated-mid-zoom.png') });
    // rotate back
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await sleep(700);
    const rot2 = await page.evaluate(i => { const S = window.__spool360; const zs = S.zoomState(i); return { zs, open: S.isOpen() }; }, i);
    check('W4 rotate back to portrait: still open, z sane', rot2.open && rot2.zs.z >= 1 && rot2.zs.z <= rot2.zs.cap + 0.01, 'z=' + rot2.zs.z + ' cap=' + rot2.zs.cap);

    // close + reopen while zoomed -> everything resets
    const stillZ = await zStateOf(i);
    await page.evaluate(() => window.__spool360.close()); await sleep(200);
    await openShowroom(page);
    const zsRe = await zStateOf(i);
    check('W4 reopen while zoomed: zoom fully reset on reopen', stillZ.z > 1 && zsRe && zsRe.z === 1 && zsRe.x === 0 && zsRe.y === 0, 'zBefore=' + stillZ.z + ' zAfter=' + (zsRe && zsRe.z));

    // Escape ladder: first resets, second closes (in-page keydown — this shell drops CDP keyboard, Round 3 precedent)
    await settleStage(page, i);
    await page.evaluate(i => window.__spool360.zoomTo(i, 3, 0.5, 0.5), i); await sleep(150);
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); await sleep(200);
    const esc1 = await page.evaluate(i => ({ open: window.__spool360.isOpen(), z: window.__spool360.zoomState(i).z }), i);
    check('W4 Escape #1 mid-inspect resets zoom, surface stays open', esc1.open && esc1.z === 1, 'open=' + esc1.open + ' z=' + esc1.z);
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); await sleep(200);
    const esc2 = await page.evaluate(() => ({ open: window.__spool360.isOpen(), bodyClass: document.body.classList.contains('showroom-on') }));
    check('W4 Escape #2 closes the surface + body class off', !esc2.open && !esc2.bodyClass, 'open=' + esc2.open + ' bodyClass=' + esc2.bodyClass);

    // BACK mid-inspect + CHALLENGER tab restore (Round 3 re-verify)
    await openShowroom(page);
    await settleStage(page, i);
    await page.evaluate(i => window.__spool360.zoomTo(i, 3, 0.5, 0.5), i); await sleep(150);
    const tabDuring = await page.evaluate(() => { const t = document.getElementById('p2join-card'); return t ? getComputedStyle(t).display : 'absent'; });
    await page.evaluate(() => document.getElementById('sr-back').click()); await sleep(250);
    const backState = await page.evaluate(() => ({ open: window.__spool360.isOpen(), tab: (() => { const t = document.getElementById('p2join-card'); return t ? getComputedStyle(t).display : 'absent'; })(), z: window.__spool360.zoomState(0).z }));
    check('W4 BACK mid-inspect closes + zoom reset + CHALLENGER tab restored', !backState.open && backState.tab !== 'none' && backState.z === 1, 'tabDuring=' + tabDuring + ' tabAfter=' + backState.tab + ' open=' + backState.open);
    await page.close();
  }

  // ================= W4b: desktop edges — resize mid-zoom + Round 3 wheel law =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    watch(page, 'W4b');
    await enterSite(page);
    await openShowroom(page);
    const i = idxOf('phantom');
    const zStateOf = j => page.evaluate(j => window.__spool360.zoomState(j), j);
    await settleStage(page, i);
    // wheel at z=1 scrolls the LIST (Round 3)
    const wheelScroll = await page.evaluate(i => { const st = document.querySelectorAll('.sr-stage')[i]; const r = st.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, i);
    const st0 = await page.evaluate(() => document.getElementById('showroom360').scrollTop);
    await page.mouse.move(wheelScroll.x, wheelScroll.y);
    await page.mouse.wheel({ deltaY: 600 }); await sleep(350);
    const st1 = await page.evaluate(() => document.getElementById('showroom360').scrollTop);
    const zsW = await zStateOf(i);
    check('W4b desktop wheel at z=1 scrolls the list, zoom untouched (Round 3)', st1 > st0 + 100 && zsW.z === 1, 'scroll ' + st0 + '->' + st1 + ' z=' + zsW.z);
    // ctrl+wheel zooms (trackpad-pinch route)
    await settleStage(page, i);
    const cd = await page.evaluate(j => window.__spool360.cards()[j], i);
    await page.mouse.move(cd.stage.x + cd.stage.w / 2, cd.stage.y + cd.stage.h / 2);
    await page.keyboard.down('Control');
    await page.mouse.wheel({ deltaY: -500 }); await sleep(300);
    await page.keyboard.up('Control');
    const zsC = await zStateOf(i);
    check('W4b ctrl+wheel zooms into inspect', zsC && zsC.z > 1.2, 'z=' + (zsC && zsC.z));
    // wheel inside inspect zooms without scrolling the list
    const stB = await page.evaluate(() => document.getElementById('showroom360').scrollTop);
    await page.mouse.wheel({ deltaY: -400 }); await sleep(300);
    const stA = await page.evaluate(() => document.getElementById('showroom360').scrollTop);
    const zsI = await zStateOf(i);
    check('W4b wheel in inspect zooms, list does not scroll', zsI.z > zsC.z && Math.abs(stA - stB) < 2, 'z ' + zsC.z + '->' + zsI.z + ' scroll ' + stB + '->' + stA);
    // resize mid-zoom
    await page.setViewport({ width: 900, height: 700, deviceScaleFactor: 1 });
    await sleep(700);
    const rz = await page.evaluate(i => { const S = window.__spool360; const zs = S.zoomState(i); const st = document.querySelectorAll('.sr-stage')[i]; const img = st.querySelector('.sr-img'); const sr = st.getBoundingClientRect(), ir = img.getBoundingClientRect(); return { zs, open: S.isOpen(), covers: ir.x <= sr.x + sr.width / 2 && ir.x + ir.width >= sr.x + sr.width / 2 }; }, i);
    check('W4b desktop resize mid-zoom: open, z within cap, car covers centre', rz.open && rz.zs.z >= 1 && rz.zs.z <= rz.zs.cap + 0.01 && rz.covers, 'z=' + rz.zs.z + ' cap=' + rz.zs.cap + ' covers=' + rz.covers);
    await page.close();
  }

  // ================= W5: spec-line truth =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    watch(page, 'W5');
    await enterSite(page);
    await openShowroom(page);
    const domSpecs = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('.sr-card').forEach(card => { out.push({ id: card.getAttribute('data-car'), name: card.children[1] ? card.children[1].textContent : '', spec: card.children[2] ? card.children[2].textContent : '' }); });
      return out;
    });
    const expected = c => {
      if (c.secret) return 'Earn it by dethroning the Drag King — then see it here.';
      let dims = '';
      try { const s = PHYS.scaleOf(c); if (s && s.len) dims = ' · ' + ftIn(s.len) + ' long (' + s.len.toFixed(2) + ' m) · ' + ftIn(s.h) + ' tall (' + s.h.toFixed(2) + ' m)'; } catch (e) {}
      return c.hp + ' hp · 0–60 ' + c.zero + 's · top ' + c.top + ' mph · ' + (c.years || '') + dims;
    };
    const mism = [];
    ALL.forEach((c, k) => { const d = domSpecs[k]; if (!d || d.id !== c.id || d.spec !== expected(c)) mism.push(c.id + ' :: DOM="' + (d && d.spec) + '" EXP="' + expected(c) + '"'); });
    // 3 random cars, seeded RNG (mulberry32, seed 20261226) — drawn + reported individually
    let rngState = 20261226;
    const rnd = () => { rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0; let t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const picks = new Set(); while (picks.size < 3) picks.add(Math.floor(rnd() * ALL.length));
    const pickReport = [...picks].map(k => { const c = ALL[k]; const ok = domSpecs[k] && domSpecs[k].spec === expected(c); return c.id + '(' + c.name + ') ' + (ok ? 'MATCH' : 'MISMATCH'); });
    check('W5 spec lines: 3 seeded-random cars match source exactly (seed 20261226)', [...picks].every(k => domSpecs[k] && domSpecs[k].spec === expected(ALL[k])), pickReport.join(' · '));
    check('W5 spec lines: full 92-car sweep matches cars.js + physics.js', !mism.length, mism.length ? mism.slice(0, 3).join(' || ') : '92/92 exact');
    await page.close();
  }

  // ================= W6: desktop cold open =================
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    watch(page, 'W6');
    await enterSite(page);
    await openShowroom(page);
    const p = await probeAll(page); const s = settledStats(p);
    check('W6 desktop cold open: 92/92 settled on first probe', p.count === 92 && s.measuredN === 92 && s.worstW < 1.5 && !s.notInside.length, 'worstW=' + s.worstW.toFixed(2) + 'px(' + s.worstId + ') notInside=' + s.notInside.length);
    await page.screenshot({ path: path.join(OUT, 'w6-desktop-cold-open.png') });
    await page.close();
  }

  await browser.close();
  server.close();
  check('NO page errors anywhere in the walk', !pageErrors.length, pageErrors.slice(0, 4).join(' | '));
  const fails = results.filter(r => !r.pass);
  console.log('RIG SUMMARY:', results.length - fails.length + '/' + results.length, 'checks passed');
  console.log(fails.length ? 'RIG VERDICT: FAIL — ' + fails.map(f => f.name).join(' | ') : 'RIG VERDICT: PASS');
  process.exit(fails.length ? 2 : 0);
})().catch(e => { console.error('RIG FAILED', e); process.exit(1); });
