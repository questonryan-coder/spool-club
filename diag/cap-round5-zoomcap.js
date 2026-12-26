// cap-round5-zoomcap.js — SHOWROOM 100-ROUND CAMPAIGN, ROUND 5 (SR-6 FIX).
// Jobs on the exact shipped bytes (local serve; live = byte-equality):
//  (1) SETTLED-STATE RE-PROBE (locked Round 2 layout): phone immediate +
//      fast-scroll probes, 92/92, Gearjumper/Twister/School Run at their
//      Round 2 stage fractions. Round 2 layout code is NOT touched.
//  (2) SR-6 CAP VERIFICATION: dump the REAL per-car inspect-zoom cap
//      (window.__spool360.zoomState(i).cap, i.e. img._capZ as layout()
//      computed it) at phone geometry under DPR 1 / 2 / 3 and at desktop
//      geometry, cross-checked against the offline model of the OWNER-
//      RULED headroom formula cap = clamp(1.3/(scale*DPR), 1.6, 8),
//      scale = K*lenEff/box.w. Writes the per-car table to argv[3].
//  (3) SPOT-ZOOM + PAN (phone DPR 3): chromerig (lowest cap ~2.13),
//      phantom (median ~7.45), stoolracer (formula 11.0 -> ceiling 8)
//      zoomed to cap via __spool360.zoomTo; then real mouse drags pan
//      to both horizontal extremes and the sink extreme. Asserts: z ==
//      cap; |pan x| == rendered bbox width / 2 (the derived bound);
//      the rendered bbox always covers the stage centre; the bbox
//      bottom never lifts above the 88.5% ground line; at the sink
//      extreme the bbox top reaches the stage centre. Plus a two-real-
//      clicks double-tap check on phantom (target stays 2.2).
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/round4-caps';
const CSV = process.argv[3] || '';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9958;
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
const results = [];
const check = (name, cond, detail) => { results.push({ name, pass: !!cond }); console.log((cond ? 'PASS' : 'FAIL'), name, detail || ''); };
const clampCap = v => Math.max(1.6, Math.min(8, v)); /* v9956 SR-6: owner's headroom ruling — ceiling 8 */

async function enterSite(page) {
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
}
async function openShowroom(page) {
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
  await sleep(600);
}
const capDump = page => page.evaluate(() => {
  const S = window.__spool360;
  const caps = [], stages = [];
  for (let i = 0; i < S.count; i++) { const z = S.zoomState(i); caps.push(z ? z.cap : null); }
  document.querySelectorAll('.sr-stage').forEach(st => stages.push({ w: st.clientWidth, h: st.clientHeight }));
  return { caps, stage0: stages[0] || null, dpr: window.devicePixelRatio || 1 };
});

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

  // ---------- Phase P1: phone DPR 1 — settled re-probe + caps ----------
  let page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR-P', String(e).slice(0, 160)));
  await enterSite(page);
  await openShowroom(page);
  const probe = await page.evaluate(() => { const S = window.__spool360; return { count: S.count, measured: S.measured(), cards: S.cards() }; });
  const measuredN = probe.measured.filter(Boolean).length;
  let worstW = 0, worstWid = '', notInside = [], pxftBad = [];
  for (const cd of probe.cards) {
    if (!cd.bbox) { notInside.push(cd.car + ':nobbox'); continue; }
    if (!cd.bboxInside) notInside.push(cd.car);
    const c = ALL.find(x => x.id === cd.car);
    const expW = Math.min(.94 * cd.stage.w / MAXL, .80 * cd.stage.h / MAXH) * lenEff(c);
    const dW = Math.abs(cd.bbox.w - expW);
    if (dW > worstW) { worstW = dW; worstWid = cd.car; }
    const s = PHYS.scaleOf(c);
    if (s.len <= 6.2) { const pxft = cd.bbox.w / (s.len * 3.28084); if (Math.abs(pxft - 10.51) > 0.06) pxftBad.push(cd.car); }
  }
  check('P1 phone probe 92/92 at settled scale on first paint', probe.count === 92 && measuredN === 92 && worstW < 1.5 && !notInside.length && !pxftBad.length,
    'count=' + probe.count + ' measured=' + measuredN + ' worstW=' + worstW.toFixed(2) + 'px(' + worstWid + ') notInside=' + notInside.length + ' pxftOff=' + pxftBad.length);
  const frac = id => { const cd = probe.cards.find(c => c.car === id); return cd && cd.bbox ? cd.bbox.w / cd.stage.w : -1; };
  check('P2 Gearjumper at Round 2 settled fraction (0.410)', Math.abs(frac('jesko') - 0.410) < 0.01, 'frac=' + frac('jesko').toFixed(3));
  check('P2 Twister at Round 2 settled fraction (0.415)', Math.abs(frac('venomf5') - 0.415) < 0.01, 'frac=' + frac('venomf5').toFixed(3));
  check('P2 School Run at Round 2 settled fraction (0.484)', Math.abs(frac('wagoneer') - 0.484) < 0.01, 'frac=' + frac('wagoneer').toFixed(3));
  await page.evaluate(() => { const h = document.getElementById('showroom360'); h.scrollTop = h.scrollHeight; });
  await sleep(120);
  const probe2 = await page.evaluate(() => { const S = window.__spool360; return { measured: S.measured(), cards: S.cards() }; });
  let worstW2 = 0;
  for (const cd of probe2.cards) { if (!cd.bbox) continue; const c = ALL.find(x => x.id === cd.car); const expW = Math.min(.94 * cd.stage.w / MAXL, .80 * cd.stage.h / MAXH) * lenEff(c); worstW2 = Math.max(worstW2, Math.abs(cd.bbox.w - expW)); }
  check('P3 fast-scroll probe identical settled state', probe2.measured.filter(Boolean).length === 92 && worstW2 < 1.5, 'worstW=' + worstW2.toFixed(2) + 'px');
  const dumpP1 = await capDump(page);
  await page.close();

  // ---------- Phase P2/P3: phone geometry at DPR 2 and DPR 3 ----------
  const dumps = { 1: dumpP1 };
  for (const dsf of [2, 3]) {
    page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: dsf, hasTouch: true, isMobile: true });
    page.on('pageerror', e => console.log('PAGEERROR-P' + dsf, String(e).slice(0, 160)));
    await enterSite(page);
    await openShowroom(page);
    dumps[dsf] = await capDump(page);
    await page.close();
  }

  // ---------- Phase Z: spot-zoom + pan at phone DPR 3 ----------
  {
    page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    page.on('pageerror', e => console.log('PAGEERROR-Z', String(e).slice(0, 160)));
    await enterSite(page);
    await openShowroom(page);
    const idxOf = id => ALL.findIndex(c => c.id === id);
    const cardOf = i => page.evaluate(i => window.__spool360.cards()[i], i);
    const zStateOf = i => page.evaluate(i => window.__spool360.zoomState(i), i);
    const snapOf = i => page.evaluate(i => { const S = window.__spool360; return { zs: S.zoomState(i), cd: S.cards()[i] }; }, i);
    /* Harness law (earned in this round's runs + diag-r5-pan/2.js):
       setCar's scrollIntoView smooth-scroll takes ~1.6s+ over the deep
       list and can look momentarily stable mid-glide — gestures aimed
       at a gliding/off-viewport stage deliver nothing or a truncated
       chunk, and rects read mid-glide disagree. Direct host.scrollTop
       positioning is instant and bit-stable (diag-r5-pan2: identical
       reads over 1.6s, bbox bottom == ground in every read). CDP mouse
       delivery can also truncate on the heaviest repaints, so the pan
       bounds are proven with in-page PointerEvent dispatch through the
       game's own handlers (the Round 3 Escape precedent), PLUS one
       real-mouse full drag (chromerig) as genuine-input evidence —
       diag-r5-pan.js recorded it landing at -303.67 vs bound -303.3. */
    async function settleStage(i) {
      await page.evaluate(i => {
        const host = document.getElementById('showroom360');
        const card = document.getElementById('sr-card-' + i);
        host.scrollTop = card.offsetTop - 160;
      }, i);
      await sleep(500);
      return cardOf(i);
    }
    async function drag(cx, cy, dx, dy) {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 150));
      for (let k = 1; k <= n; k++) { await page.mouse.move(cx + dx * k / n, cy + dy * k / n); await sleep(70); }
      await page.mouse.up();
      await sleep(300);
    }
    const synthDrag = (i, dx, dy) => page.evaluate((i, dx, dy) => {
      const st = document.querySelectorAll('.sr-stage')[i];
      const r = st.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ev = (type, x, y) => st.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', bubbles: true, clientX: x, clientY: y, button: 0 }));
      ev('pointerdown', cx, cy);
      const n = 24;
      for (let k = 1; k <= n; k++) ev('pointermove', cx + dx * k / n, cy + dy * k / n);
      ev('pointerup', cx + dx, cy + dy);
    }, i, dx, dy);
    // double-tap target stays 2.2 (phantom; two real clicks — Round 3 harness lesson)
    {
      const i = idxOf('phantom');
      const cd = await settleStage(i);
      const cx = cd.stage.x + cd.stage.w / 2, cy = cd.stage.y + cd.stage.h / 2;
      await page.mouse.click(cx, cy); await sleep(120); await page.mouse.click(cx, cy); await sleep(250);
      const zs = await zStateOf(i);
      check('Z0 double-tap target still 2.2 (phantom)', zs && Math.abs(zs.z - 2.2) < 0.01, 'z=' + (zs && zs.z));
      await page.evaluate(i => window.__spool360.resetZoom(i), i);
      await sleep(100);
    }
    for (const id of ['chromerig', 'phantom', 'stoolracer']) {
      const i = idxOf(id);
      const cdS = await settleStage(i);
      check('Z-settle ' + id + ' stage positioned, geometry self-consistent (bottom == ground)', Math.abs(cdS.bbox.y + cdS.bbox.h - (cdS.stage.y + 0.885 * cdS.stage.h)) < 2,
        'bot=' + (cdS.bbox.y + cdS.bbox.h).toFixed(1) + ' ground=' + (cdS.stage.y + 0.885 * cdS.stage.h).toFixed(1) + ' stageY=' + cdS.stage.y.toFixed(1));
      await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i);
      await sleep(150);
      const sn0 = await snapOf(i), zs0 = sn0.zs, cd0 = sn0.cd;
      check('Z1 ' + id + ' zoomTo clamps at its per-car cap', zs0 && Math.abs(zs0.z - zs0.cap) < 0.001, 'z=' + (zs0 && zs0.z) + ' cap=' + (zs0 && zs0.cap));
      const bw = cd0.bbox.w, bh = cd0.bbox.h, stg = cd0.stage;
      const relL = cd0.bbox.x - cd0.stage.x, relT = cd0.bbox.y - cd0.stage.y, relB = relT + bh;
      const cenS = stg.w / 2, groundS = 0.885 * stg.h;
      if (id === 'chromerig') {
        // genuine-input evidence: one chunked REAL-MOUSE drag (diag-r5-pan pattern)
        const cenX = stg.x + stg.w / 2, cenY = stg.y + stg.h / 2;
        await drag(cenX, cenY, -3000, 0);
        const zsM = await zStateOf(i);
        check('Z2m chromerig REAL-MOUSE pan-left stops at derived bound (-bboxW/2)', Math.abs(zsM.x + bw / 2) < 3, 'x=' + zsM.x.toFixed(1) + ' bound=' + (-bw / 2).toFixed(1));
        await page.evaluate(i => window.__spool360.resetZoom(i), i);
        await sleep(120);
        await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i);
        await sleep(150);
      }
      const base = await zStateOf(i);
      await synthDrag(i, -3000, 0);
      const zsL = await zStateOf(i);
      check('Z2 ' + id + ' pan-left stops at derived bound (-bboxW/2)', Math.abs(zsL.x + bw / 2) < 2.5, 'x=' + zsL.x.toFixed(1) + ' bound=' + (-bw / 2).toFixed(1));
      check('Z2 ' + id + ' pan-left: bbox covers centre, bottom never lifts', (relL + bw + (zsL.x - base.x)) >= cenS - 1.5 && (relL + (zsL.x - base.x)) <= cenS + 1.5 && (relB + (zsL.y - base.y)) >= groundS - 1.5,
        'right=' + (relL + bw + (zsL.x - base.x)).toFixed(1) + ' cen=' + cenS.toFixed(1) + ' bot=' + (relB + (zsL.y - base.y)).toFixed(1) + ' ground=' + groundS.toFixed(1));
      await synthDrag(i, 6000, 0);
      const zsR = await zStateOf(i);
      check('Z3 ' + id + ' pan-right stops at derived bound (+bboxW/2)', Math.abs(zsR.x - bw / 2) < 2.5, 'x=' + zsR.x.toFixed(1) + ' bound=' + (bw / 2).toFixed(1));
      check('Z3 ' + id + ' pan-right: bbox covers centre, bottom never lifts', (relL + (zsR.x - base.x)) <= cenS + 1.5 && (relL + bw + (zsR.x - base.x)) >= cenS - 1.5 && (relB + (zsR.y - base.y)) >= groundS - 1.5,
        'left=' + (relL + (zsR.x - base.x)).toFixed(1) + ' cen=' + cenS.toFixed(1) + ' bot=' + (relB + (zsR.y - base.y)).toFixed(1) + ' ground=' + groundS.toFixed(1));
      const myExp = Math.max(0, bh - (groundS - stg.h / 2));
      await synthDrag(i, 0, 3000);
      const zsD = await zStateOf(i);
      check('Z4 ' + id + ' sink stops at derived bound (top reaches centre, bottom never lifts)', Math.abs(zsD.y - myExp) < 2.5 && (relT + (zsD.y - base.y)) <= stg.h / 2 + 2.5 && (relB + (zsD.y - base.y)) >= groundS - 1.5,
        'y=' + zsD.y.toFixed(1) + ' myExp=' + myExp.toFixed(1) + ' top=' + (relT + (zsD.y - base.y)).toFixed(1) + ' cenY=' + (stg.h / 2).toFixed(1) + ' bot=' + (relB + (zsD.y - base.y)).toFixed(1) + ' ground=' + groundS.toFixed(1));
      await page.evaluate(i => window.__spool360.resetZoom(i), i);
      await sleep(100);
    }
    await page.close();
  }

  // ---------- Phase D: desktop geometry, DPR 1 ----------
  page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('PAGEERROR-D', String(e).slice(0, 160)));
  await enterSite(page);
  await openShowroom(page);
  const dumpD = await capDump(page);
  await page.close();

  await browser.close();
  server.close();

  // ---------- Model cross-check + per-car table ----------
  const stageP = dumpP1.stage0, stageD = dumpD.stage0;
  console.log('STAGE phone:', JSON.stringify(stageP), 'desktop:', JSON.stringify(stageD), 'MAXL=' + MAXL.toFixed(2), 'MAXH=' + MAXH.toFixed(3));
  const Kp = Math.min(.94 * stageP.w / MAXL, .80 * stageP.h / MAXH);
  const Kd = Math.min(.94 * stageD.w / MAXL, .80 * stageD.h / MAXH);
  console.log('K phone=' + Kp.toFixed(3) + ' px/m, K desktop=' + Kd.toFixed(3) + ' px/m');
  const rows = [];
  let maxDiff = 0, maxDiffId = '';
  ALL.forEach((c, i) => {
    const b = BAKED[c.id];
    const le = lenEff(c);
    if (!b) { rows.push({ id: c.id, nobox: true, capP1: dumps[1].caps[i], capP2: dumps[2].caps[i], capP3: dumps[3].caps[i], capD: dumpD.caps[i] }); return; }
    const scaleP = Kp * le / b[4], scaleD = Kd * le / b[4];
    const model = (scale, dpr) => clampCap(1.3 / (scale * dpr));
    const r = {
      id: c.id, name: c.name, nw: b[0], nh: b[1], boxW: b[4], boxH: b[5], lenEff: +le.toFixed(3),
      scaleP: +scaleP.toFixed(5),
      capP1: dumps[1].caps[i], capP2: dumps[2].caps[i], capP3: dumps[3].caps[i], capD: dumpD.caps[i],
      modelP1: +model(scaleP, 1).toFixed(3), modelP3: +model(scaleP, 3).toFixed(3), modelD: +model(scaleD, 1).toFixed(3),
      z1to1_P_dpr2: +(1 / (scaleP * 2)).toFixed(2), z1to1_P_dpr3: +(1 / (scaleP * 3)).toFixed(2),
      zHead13_P_dpr3: +(1.3 / (scaleP * 3)).toFixed(2),
      devPerSrc_P_dpr3_atCap: +(scaleP * 3 * (dumps[3].caps[i] || 0)).toFixed(3)
    };
    for (const [rig, mod] of [[r.capP1, r.modelP1], [r.capP3, r.modelP3], [r.capD, r.modelD]]) {
      if (rig != null) { const d = Math.abs(rig - mod); if (d > maxDiff) { maxDiff = d; maxDiffId = c.id; } }
    }
    rows.push(r);
  });
  check('M1 rig caps match the offline formula model (phone DPR1/DPR3 + desktop)', maxDiff < 0.02, 'maxDiff=' + maxDiff.toFixed(4) + ' (' + maxDiffId + ')');
  const dist = (key) => { const m = {}; rows.forEach(r => { const v = r[key] == null ? 'null' : (+r[key]).toFixed(2); m[v] = (m[v] || 0) + 1; }); return m; };
  console.log('CAP DISTRIBUTION phone DPR1:', JSON.stringify(dist('capP1')));
  console.log('CAP DISTRIBUTION phone DPR2:', JSON.stringify(dist('capP2')));
  console.log('CAP DISTRIBUTION phone DPR3:', JSON.stringify(dist('capP3')));
  console.log('CAP DISTRIBUTION desktop DPR1:', JSON.stringify(dist('capD')));
  const at8 = rows.filter(r => r.capP3 >= 7.999).length, at8d2 = rows.filter(r => r.capP2 >= 7.999).length, at8d1 = rows.filter(r => r.capP1 >= 7.999).length;
  console.log('AT 8.0 CEILING: phone DPR1 ' + at8d1 + '/92, DPR2 ' + at8d2 + '/92, DPR3 ' + at8 + '/92');
  const capsP3 = rows.filter(r => r.capP3 != null).map(r => +r.capP3).sort((a, b) => a - b);
  console.log('CAPS phone DPR3: min=' + capsP3[0].toFixed(2) + ' median=' + capsP3[Math.floor(capsP3.length / 2)].toFixed(2) + ' max=' + capsP3[capsP3.length - 1].toFixed(2));
  for (const id of ['chromerig', 'phantom', 'stoolracer']) { const r = rows.find(x => x.id === id); if (r) console.log('SPOT ' + id + ': capP3=' + (+r.capP3).toFixed(3) + ' modelP3=' + r.modelP3); }
  const z3 = rows.filter(r => r.z1to1_P_dpr3).map(r => r.z1to1_P_dpr3).sort((a, b) => a - b);
  console.log('HONEST 1:1 ZOOM at phone DPR3: min=' + z3[0] + ' median=' + z3[Math.floor(z3.length / 2)] + ' max=' + z3[z3.length - 1]);
  const classes = {};
  rows.forEach(r => { if (!r.nw) return; const cl = r.nw <= 1500 ? '~1400' : (r.nw >= 2880 ? '~2910' : (r.nw >= 2700 ? '~2800' : 'other-' + r.nw)); classes[cl] = (classes[cl] || 0) + 1; });
  console.log('MASTER WIDTH CLASSES:', JSON.stringify(classes));
  if (CSV) {
    const hdr = 'id,name,master_nw,master_nh,box_w,box_h,lenEff_m,scale_phone_css_per_px,cap_rig_phone_dpr1,cap_rig_phone_dpr2,cap_rig_phone_dpr3,cap_rig_desktop_dpr1,cap_model_phone_dpr3,z_1to1_phone_dpr2,z_1to1_phone_dpr3,z_formula13_phone_dpr3,device_px_per_src_px_at_cap_dpr3\n';
    const body = rows.map(r => r.nobox ? [r.id, '', '', '', '', '', '', '', r.capP1, r.capP2, r.capP3, r.capD, '', '', '', '', ''].join(',')
      : [r.id, '"' + String(r.name).replace(/"/g, '""') + '"', r.nw, r.nh, r.boxW, r.boxH, r.lenEff, r.scaleP, r.capP1, r.capP2, r.capP3, r.capD, r.modelP3, r.z1to1_P_dpr2, r.z1to1_P_dpr3, r.zHead13_P_dpr3, r.devPerSrc_P_dpr3_atCap].join(',')).join('\n');
    fs.writeFileSync(CSV, hdr + body + '\n');
    console.log('CSV written:', CSV);
  }
  fs.writeFileSync(path.join(OUT, 'zoomcap-summary.json'), JSON.stringify({ stageP, stageD, Kp, Kd, rows }, null, 1));
  const fails = results.filter(r => !r.pass);
  console.log('RIG SUMMARY:', results.length - fails.length + '/' + results.length, 'checks passed');
  console.log(fails.length ? 'RIG VERDICT: FAIL — ' + fails.map(f => f.name).join(' | ') : 'RIG VERDICT: PASS');
  process.exit(fails.length ? 2 : 0);
})().catch(e => { console.error('RIG FAILED', e); process.exit(1); });
