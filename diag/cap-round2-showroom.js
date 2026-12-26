// cap-round2-showroom.js — SHOWROOM 100-ROUND CAMPAIGN, ROUND 2 (SR-1) verification rig.
// Usage: node diag/cap-round2-showroom.js <outdir> [live]
//   default: serves the local worktree (pre-ship staging check).
//   live:    hits https://www.spoolclubcars.com (post-push verification).
// Cold cache (fresh profile) both phases. Phase A: open the Showroom
// and probe __spool360.cards() IMMEDIATELY (no settle wait) — every
// card must already carry its baked box at the settled scale; then a
// fast-scroll capture set. Phase B: FM-livery rig test — jesko with
// the FM livery equipped + earned; geometry before vs after the
// data-URL swap must be identical.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/round2-caps';
const LIVE = process.argv[3] === 'live';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9956;
const BASE = LIVE ? 'https://www.spoolclubcars.com' : 'http://127.0.0.1:' + PORT;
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

async function openShowroom(page) {
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
}
async function probe(page) {
  return page.evaluate(() => {
    const S = window.__spool360;
    return { count: S.count, measured: S.measured(), cards: S.cards() };
  });
}
function analyze(probeOut, label) {
  const cards = probeOut.cards;
  const measuredN = probeOut.measured.filter(Boolean).length;
  let worstW = 0, worstWid = '', worstG = 0, worstGid = '', notInside = [], pxftBad = [];
  for (const cd of cards) {
    if (!cd.bbox) { notInside.push(cd.car + ':nobbox'); continue; }
    if (!cd.bboxInside) notInside.push(cd.car);
    const c = ALL.find(x => x.id === cd.car);
    const expW = Math.min(.94 * cd.stage.w / MAXL, .80 * cd.stage.h / MAXH) * lenEff(c);
    const dW = Math.abs(cd.bbox.w - expW);
    if (dW > worstW) { worstW = dW; worstWid = cd.car; }
    const g = (cd.bbox.y + cd.bbox.h - cd.stage.y) / cd.stage.h;
    const dG = Math.abs(g - 0.885);
    if (dG > worstG) { worstG = dG; worstGid = cd.car; }
    const s = PHYS.scaleOf(c);
    if (s.len <= 6.2) { const pxft = cd.bbox.w / (s.len * 3.28084); if (Math.abs(pxft - 10.51) > 0.06) pxftBad.push(cd.car + ':' + pxft.toFixed(2)); }
  }
  console.log(label, 'count=' + probeOut.count, 'measured=' + measuredN + '/' + cards.length,
    'worstWdev=' + worstW.toFixed(2) + 'px(' + worstWid + ')',
    'worstGroundDev=' + (worstG * 100).toFixed(2) + '%(' + worstGid + ')',
    'notInside=' + (notInside.length ? notInside.join(',') : 'none'),
    'pxftOff=' + (pxftBad.length ? pxftBad.join(',') : 'none'));
  return { measuredN, worstW, worstG, notInside, pxftBad };
}
async function capCard(page, id, name) {
  const el = await page.evaluateHandle((id) => {
    const card = document.querySelector('.sr-card[data-car="' + id + '"]');
    if (!card) return null;
    card.scrollIntoView({ block: 'center' });
    return card.querySelector('.sr-stage');
  }, id);
  await sleep(650);
  if (el) await el.screenshot({ path: path.join(OUT, name) });
  return !!el;
}

(async () => {
  if (!LIVE) await new Promise(r => server.listen(PORT, r));
  const launchArgs = ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'];
  let proxyAuth = null;
  if (LIVE && process.env.HTTPS_PROXY) { // the VM egress proxy (curl uses it via env; the headless shell needs it explicitly — resolved to an IP because the shell cannot resolve the internal proxy hostname)
    const u = new URL(process.env.HTTPS_PROXY);
    const ip = await new Promise((res, rej) => require('dns').lookup(u.hostname, (e, a) => e ? rej(e) : res(a)));
    const host = ip.includes(':') ? '[' + ip + ']:' + u.port : ip + ':' + u.port;
    launchArgs.push('--proxy-server=' + u.protocol + '//' + host);
    if (u.username) proxyAuth = { username: decodeURIComponent(u.username), password: decodeURIComponent(u.password) };
  }
  const browser = await puppeteer.launch({ executablePath: exe, args: launchArgs });

  // ---- Phase A: cold cache, immediate probe + fast-scroll captures ----
  let page = await browser.newPage();
  if (proxyAuth) await page.authenticate(proxyAuth);
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await openShowroom(page);
  const pA = await probe(page); // no settle wait: this is the first-paint state
  const aA = analyze(pA, 'A-immediate');
  fs.writeFileSync(path.join(OUT, 'probe-A.json'), JSON.stringify(pA, null, 1));
  // fast scroll: jump deep instantly, probe again before sprites decode
  await page.evaluate(() => { const h = document.getElementById('showroom360'); h.scrollTop = h.scrollHeight; });
  await sleep(120);
  const pA2 = await probe(page);
  const aA2 = analyze(pA2, 'A-fastscroll');
  for (const [id, nm] of [['jesko', 'A-42-gearjumper.png'], ['venomf5', 'A-41-twister.png'], ['wagoneer', 'A-30-schoolrun.png'], ['voltkart', 'A-voltkart.png'], ['maglevneedle', 'A-maglevneedle.png']]) {
    console.log('cap', id, await capCard(page, id, nm));
  }
  await page.close();

  // ---- Phase B: FM livery on jesko — layout must not move ----
  page = await browser.newPage();
  if (proxyAuth) await page.authenticate(proxyAuth);
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR-B', String(e).slice(0, 160)));
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'jesko', day: 1 }]));
      localStorage.setItem('spoolclub_wins', JSON.stringify({ jesko: 5 }));
      localStorage.setItem('spoolclub_mods', JSON.stringify({ __livery: { jesko: 'fm' } }));
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_entered', '1');
    } catch (e) {}
  });
  await openShowroom(page);
  await sleep(600);
  // bring jesko into view so its lazy sprite loads and go() attempts the swap
  await page.evaluate(() => { const card = document.querySelector('.sr-card[data-car="jesko"]'); if (card) card.scrollIntoView({ block: 'center' }); });
  let swapped = false;
  for (let i = 0; i < 60 && !swapped; i++) {
    swapped = await page.evaluate(() => {
      const img = document.querySelector('.sr-card[data-car="jesko"] .sr-img');
      return !!img && (img.getAttribute('src') || '').startsWith('data:');
    }).catch(() => false);
    if (!swapped) await sleep(500);
  }
  await sleep(800);
  const after = await page.evaluate(() => window.__spool360.cards().find(c => c.car === 'jesko'));
  // compare stage-relative geometry against the no-livery Phase A read of the same car
  const rel = c => ({ iw: c.img.w, ih: c.img.h, bw: c.bbox.w, bh: c.bbox.h, rx: +(c.bbox.x - c.stage.x).toFixed(1), ry: +(c.bbox.y - c.stage.y).toFixed(1) });
  const before = pA.cards.find(c => c.car === 'jesko');
  const same = JSON.stringify(rel(before)) === JSON.stringify(rel(after));
  console.log('B-livery swapped=' + swapped, 'geometryIdentical=' + same);
  console.log('B before (phase A, no livery)', JSON.stringify(rel(before)));
  console.log('B after  (FM livery)       ', JSON.stringify(rel(after)));
  await capCard(page, 'jesko', 'B-jesko-fm-livery.png');
  await browser.close();
  if (!LIVE) server.close();
  const pass = aA.measuredN === 92 && aA2.measuredN === 92 && aA.worstW < 1.5 && aA2.worstW < 1.5 && !aA.notInside.length && !aA2.notInside.length && !aA.pxftBad.length && swapped && same;
  console.log(pass ? 'RIG VERDICT: PASS' : 'RIG VERDICT: CHECK ABOVE');
})().catch(e => { console.error('RIG FAILED', e); process.exit(1); });
