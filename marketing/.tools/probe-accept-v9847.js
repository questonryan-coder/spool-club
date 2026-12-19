// probe-accept-v9847: FIVE-SURFACE acceptance for v9847.
// (a) phone landscape hub numbers + staging retry (dash vs LANE 2 plate)
// (b) the real arcade cabinet: 1920x1080, button-only flow through the
//     cabinet panel (DOWN cycles focus, SELECT confirms), visible ring,
//     hub/bracket/drop/garage/clubhouse/shop/staging captures.
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'proof-v9847-post');
const PORT = 9856;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
async function seed(page) {
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
  });
}
function focusInfo() {
  const ae = document.activeElement;
  const ring = document.querySelector('.cab-focus');
  return {
    ae: ae ? (ae.getAttribute('data-door') || ae.id || ae.className || ae.tagName) : null,
    ringOn: ring ? (ring.getAttribute('data-door') || ring.id || ring.className) : null,
    screen: document.body.getAttribute('data-arcade-screen')
  };
}
function hubMeasure() {
  const R = id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) }; };
  const doors = [...document.querySelectorAll('.hub-door')].map(d => { const r = d.getBoundingClientRect(); return { door: d.getAttribute('data-door'), y: Math.round(r.y), bottom: Math.round(r.bottom), right: Math.round(r.right) }; });
  const inn = document.querySelector('.hub-in');
  return { vw: innerWidth, vh: innerHeight, credits: R('hub-credits'), doors, zoomInline: inn ? (inn.style.zoom || '') : null, zoomComputed: inn ? getComputedStyle(inn).zoom : null };
}
const inView = (r, vw, vh) => !!r && r.x >= -1 && r.y >= -1 && r.right <= vw + 1 && r.bottom <= vh + 1;

async function staging(page, tag, rep) {
  // the strip lives on the HOME screen (matrix-probe route): pick the
  // car, scroll the strip in, STAGE IT via #drag-btn
  await page.evaluate(() => {
    if (window.__spoolScreen) window.__spoolScreen('home', true);
    var sel = document.getElementById('drag-car');
    if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    var d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(900);
  await page.evaluate(() => { var b = document.getElementById('drag-btn'); if (b) b.click(); });
  let ok = false;
  for (let i = 0; i < 24 && !ok; i++) { await sleep(500); ok = await page.evaluate(() => document.body.classList.contains('race-fs') || document.body.classList.contains('race-live')); }
  rep[tag + 'RaceFs'] = ok;
  rep[tag + 'BodyCls'] = await page.evaluate(() => document.body.className.slice(0, 120));
  rep[tag + 'Dash'] = await page.evaluate(() => { const d = document.getElementById('drag-dash'); const s = document.getElementById('drag-scene'); if (!d || !s) return null; const dr = d.getBoundingClientRect(), sr = s.getBoundingClientRect(); return { dashX: Math.round(dr.x), dashRight: Math.round(dr.right), dashY: Math.round(dr.y), dashH: Math.round(dr.height), sceneW: Math.round(sr.width), sceneH: Math.round(sr.height) }; });
  await page.screenshot({ path: path.join(OUT, 'staging-' + tag + '.png') });
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const rep = {};

  // ---------- (a) phone landscape ----------
  const pa = await browser.newPage();
  pa.on('pageerror', e => console.log('A PAGEERROR', String(e).slice(0, 140)));
  await pa.setViewport({ width: 915, height: 412, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await pa.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(pa);
  await pa.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(4500);
  rep.landHub = await pa.evaluate(hubMeasure);
  rep.landHub.creditsVisible = inView(rep.landHub.credits, 915, 412);
  rep.landHub.doorsVisible = rep.landHub.doors.every(d => d.y >= 0 && d.bottom <= 412 && d.right <= 915);
  rep.landFocus = await pa.evaluate(focusInfo);
  await pa.screenshot({ path: path.join(OUT, 'hub-land.png') });
  await staging(pa, 'land-v2', rep);
  await pa.close();

  // ---------- (b) cabinet 1920x1080 ----------
  const pc = await browser.newPage();
  pc.on('pageerror', e => console.log('C PAGEERROR', String(e).slice(0, 140)));
  await pc.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await pc.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(pc);
  await pc.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(4500);
  rep.cabHub = await pc.evaluate(hubMeasure);
  rep.cabHub.creditsVisible = inView(rep.cabHub.credits, 1920, 1080);
  rep.cabHub.doorsVisible = rep.cabHub.doors.every(d => d.y >= 0 && d.bottom <= 1080 && d.right <= 1920);
  rep.cabFocusBoot = await pc.evaluate(focusInfo);
  await pc.screenshot({ path: path.join(OUT, 'hub-cab.png') });
  // button-only via the cabinet keystrokes (UP/DOWN cycle, Enter=SELECT)
  await pc.keyboard.press('ArrowDown'); await sleep(600);
  rep.cabFocusAfterDown = await pc.evaluate(focusInfo);
  await pc.keyboard.press('ArrowDown'); await sleep(600);
  rep.cabFocusAfterDown2 = await pc.evaluate(focusInfo);
  await pc.keyboard.press('Enter'); await sleep(1800);
  rep.cabAfterSelect = await pc.evaluate(focusInfo);
  await pc.screenshot({ path: path.join(OUT, 'cab-after-select.png') });
  await pc.keyboard.press('Escape'); await sleep(1200);
  rep.cabAfterEsc = await pc.evaluate(focusInfo);
  // every other named screen, one capture each
  for (const s of ['pink', 'drop', 'garage', 'clubhouse', 'shop']) {
    await pc.evaluate(n => window.__spoolScreen && window.__spoolScreen(n, true), s); await sleep(1300);
    rep['cab_' + s] = await pc.evaluate(() => ({ screen: document.body.getAttribute('data-arcade-screen'), focus: (document.querySelector('.cab-focus') || {}).id || (document.querySelector('.cab-focus') || {}).className || null }));
    await pc.screenshot({ path: path.join(OUT, s + '-cab.png') });
  }
  await staging(pc, 'cab', rep);

  console.log(JSON.stringify(rep, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
