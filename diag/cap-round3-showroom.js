// cap-round3-showroom.js — SHOWROOM 100-ROUND CAMPAIGN, ROUND 3 (SR-2 + SR-3) verification rig.
// Usage: node diag/cap-round3-showroom.js <outdir>
// Serves the local worktree (pre-ship staging check) — the Round 2 pattern:
// live verification is byte-equality on www + this rig on the exact shipped bytes.
// Phase D (desktop 1440x900): wheel over a stage at z=1 scrolls the LIST
//   (scrollTop moves, zoom stays 1); double-click enters inspect (z>1);
//   wheel in inspect zooms (scrollTop unmoved); Escape resets; ctrl+wheel
//   at z=1 zooms; zooming back out to z=1 hands the wheel to the list again.
// Phase C (chrome, desktop): #p2join-card visible on the lobby, display:none
//   while the Showroom is open, restored when it closes.
// Phase P (phone 412x915, Round 2 pattern): immediate + fast-scroll probes
//   at the settled values (92/92, worstW<1.5px, px/ft on-law); the three
//   owner-screenshot cars at their Round 2 settled stage fractions;
//   CHALLENGER tab display:none on the phone surface too; captures saved.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/round3-caps';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9957;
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

async function enterSite(page) {
  // the owner's real state: intro already entered this session, so it
  // carries .gone — without this the phonejoin intro rule (not SR-3)
  // hides the tab and the chrome checks measure the wrong surface state
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
}
async function openShowroom(page) {
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
  await sleep(500);
}
const hostState = page => page.evaluate(() => {
  const h = document.getElementById('showroom360');
  const card = document.getElementById('p2join-card');
  return { scrollTop: h ? h.scrollTop : -1, open: h ? h.style.display : '?', tabDisplay: card ? getComputedStyle(card).display : 'ABSENT', tabExists: !!card };
});
const firstStage = page => page.evaluate(() => {
  const h = document.getElementById('showroom360');
  const hr = h.getBoundingClientRect();
  for (const st of h.querySelectorAll('.sr-stage')) {
    const r = st.getBoundingClientRect();
    if (r.bottom > hr.top + 30 && r.top < hr.bottom - 30) {
      const img = st.querySelector('.sr-img');
      const t = img ? getComputedStyle(img).transform : '';
      let z = 1; if (t && t !== 'none') { const m = t.match(/matrix\(([-0-9.]+)/); if (m) z = parseFloat(m[1]); }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, z };
    }
  }
  return null;
});

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

  // ---------- Phase C + D: desktop ----------
  let page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('PAGEERROR-D', String(e).slice(0, 160)));
  await enterSite(page);
  const lobby = await hostState(page);
  console.log('lobby tab:', JSON.stringify(lobby));
  check('C0 CHALLENGER tab present on lobby before Showroom', lobby.tabExists && lobby.tabDisplay !== 'none', 'display=' + lobby.tabDisplay);
  await openShowroom(page);
  const opened = await hostState(page);
  check('C1 Showroom open', opened.open === 'block', 'display=' + opened.open);
  check('C2 CHALLENGER tab suppressed while Showroom open (desktop)', opened.tabDisplay === 'none', 'display=' + opened.tabDisplay);

  let stg = await firstStage(page);
  check('D0 first stage found at z=1', !!stg && Math.abs(stg.z - 1) < 0.01, stg ? 'z=' + stg.z : 'none');
  // D1: plain wheel at z=1 scrolls the list, zoom untouched
  const s0 = (await hostState(page)).scrollTop;
  await page.mouse.move(stg.x, stg.y);
  await page.mouse.wheel({ deltaY: 600 });
  await sleep(350);
  const s1 = (await hostState(page)).scrollTop;
  const z1 = (await firstStage(page)).z;
  check('D1 wheel at z=1 scrolls the list', s1 > s0 + 100, 'scrollTop ' + s0 + ' -> ' + s1);
  check('D1 wheel at z=1 does NOT zoom', Math.abs(z1 - 1) < 0.01, 'z=' + z1);
  // scroll back to top for a stable stage target
  await page.evaluate(() => { document.getElementById('showroom360').scrollTop = 0; });
  await sleep(300);
  stg = await firstStage(page);
  // D2: double-click enters inspect (two real clicks — this
  // puppeteer-core build's clickCount:2 dispatches a single pointerup,
  // proven by an in-page pointerup counter in the debug pass)
  await page.mouse.click(stg.x, stg.y);
  await sleep(80);
  await page.mouse.click(stg.x, stg.y);
  await sleep(400);
  const zInsp = (await firstStage(page)).z;
  check('D2 double-click enters inspect (z>1)', zInsp > 1.2, 'z=' + zInsp);
  // D3: wheel inside inspect zooms, list does not scroll
  const sTop = (await hostState(page)).scrollTop;
  stg = await firstStage(page);
  await page.mouse.move(stg.x, stg.y);
  await page.mouse.wheel({ deltaY: -300 });
  await sleep(350);
  const zAfter = (await firstStage(page)).z;
  const sAfter = (await hostState(page)).scrollTop;
  check('D3 wheel in inspect zooms', Math.abs(zAfter - zInsp) > 0.1, 'z ' + zInsp + ' -> ' + zAfter);
  check('D3 wheel in inspect does NOT scroll the list', sAfter === sTop, 'scrollTop ' + sTop + ' -> ' + sAfter);
  // D4: zoom back out to z=1, then the wheel belongs to the list again
  await page.mouse.wheel({ deltaY: 1200 });
  await sleep(350);
  const zOut = (await firstStage(page)).z;
  check('D4 wheel zooms back out to z=1', Math.abs(zOut - 1) < 0.01, 'z=' + zOut);
  const sB = (await hostState(page)).scrollTop;
  await page.mouse.wheel({ deltaY: 600 });
  await sleep(350);
  const sA2 = (await hostState(page)).scrollTop;
  check('D4 wheel scrolls again once back at z=1', sA2 > sB + 100, 'scrollTop ' + sB + ' -> ' + sA2);
  // D5: ctrl+wheel at z=1 zooms (modifier path / trackpad pinch)
  await page.evaluate(() => { document.getElementById('showroom360').scrollTop = 0; });
  await sleep(300);
  const modRes = await page.evaluate(() => {
    const h = document.getElementById('showroom360');
    const hr = h.getBoundingClientRect();
    for (const st of h.querySelectorAll('.sr-stage')) {
      const r = st.getBoundingClientRect();
      if (r.bottom > hr.top + 30 && r.top < hr.bottom - 30) {
        const ev = new WheelEvent('wheel', { deltaY: -240, ctrlKey: true, bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
        st.dispatchEvent(ev);
        const img = st.querySelector('.sr-img');
        const t = getComputedStyle(img).transform;
        let z = 1; if (t && t !== 'none') { const m = t.match(/matrix\(([-0-9.]+)/); if (m) z = parseFloat(m[1]); }
        return { z, prevented: ev.defaultPrevented };
      }
    }
    return null;
  });
  check('D5 ctrl+wheel at z=1 zooms (modifier path)', !!modRes && modRes.z > 1.1 && modRes.prevented, modRes ? 'z=' + modRes.z + ' prevented=' + modRes.prevented : 'no stage');
  // D6: Escape resets zoom. NOTE: this headless shell drops CDP keyboard
  // input entirely (an independent in-page keydown probe saw zero keys
  // from keyboard.press) — the event is dispatched in-page instead; the
  // game's handler itself is what is under test, and it is pre-existing
  // v9916 code this round does not touch.
  await page.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
  await sleep(300);
  const zEsc = (await firstStage(page)).z;
  check('D6 Escape resets zoom (in-page keydown dispatch)', Math.abs(zEsc - 1) < 0.01, 'z=' + zEsc);
  // C3: close the surface — the tab returns exactly as it was
  await page.evaluate(() => { const b = document.getElementById('sr-back'); if (b) b.click(); });
  await sleep(400);
  const closed = await hostState(page);
  check('C3 CHALLENGER tab restored after Showroom closes', closed.tabExists && closed.tabDisplay !== 'none' && closed.open === 'none', 'display=' + closed.tabDisplay + ' host=' + closed.open);
  await page.close();

  // ---------- Phase P: phone (Round 2 pattern) ----------
  page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR-P', String(e).slice(0, 160)));
  await enterSite(page);
  await openShowroom(page);
  const pTab = await hostState(page);
  check('P0 CHALLENGER tab suppressed while Showroom open (phone)', pTab.tabDisplay === 'none', 'display=' + pTab.tabDisplay);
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
  // fast-scroll probe: jump deep, probe again before sprites decode
  await page.evaluate(() => { const h = document.getElementById('showroom360'); h.scrollTop = h.scrollHeight; });
  await sleep(120);
  const probe2 = await page.evaluate(() => { const S = window.__spool360; return { measured: S.measured(), cards: S.cards() }; });
  let worstW2 = 0;
  for (const cd of probe2.cards) { if (!cd.bbox) continue; const c = ALL.find(x => x.id === cd.car); const expW = Math.min(.94 * cd.stage.w / MAXL, .80 * cd.stage.h / MAXH) * lenEff(c); worstW2 = Math.max(worstW2, Math.abs(cd.bbox.w - expW)); }
  check('P3 fast-scroll probe identical settled state', probe2.measured.filter(Boolean).length === 92 && worstW2 < 1.5, 'worstW=' + worstW2.toFixed(2) + 'px');
  // captures: the owner's three cars, mid-list, no foreign pill
  for (const [id, nm] of [['jesko', 'P-42-gearjumper.png'], ['venomf5', 'P-41-twister.png'], ['wagoneer', 'P-30-schoolrun.png']]) {
    const el = await page.evaluateHandle((id) => { const card = document.querySelector('.sr-card[data-car="' + id + '"]'); if (!card) return null; card.scrollIntoView({ block: 'center' }); return card.querySelector('.sr-stage'); }, id);
    await sleep(650);
    if (el) await el.screenshot({ path: path.join(OUT, nm) });
  }
  await page.screenshot({ path: path.join(OUT, 'P-full-twister-area.png') });
  await page.close();

  await browser.close();
  server.close();
  const fails = results.filter(r => !r.pass);
  console.log('RIG SUMMARY:', results.length - fails.length + '/' + results.length, 'checks passed');
  console.log(fails.length ? 'RIG VERDICT: FAIL — ' + fails.map(f => f.name).join(' | ') : 'RIG VERDICT: PASS');
  process.exit(fails.length ? 2 : 0);
})().catch(e => { console.error('RIG FAILED', e); process.exit(1); });
