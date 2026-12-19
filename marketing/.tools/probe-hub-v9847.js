// probe-hub-v9847: hub CREDITS findability (owner Dec 18 17:39) +
// ROLL CREDITS path + cy-future bracket card + top-dash staging.
// Viewports match the owner's phone shots: 915x412 and 412x915, DSF 3.
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'proof-v9847-post');
const PORT = 9855;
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
function hubMeasure() {
  const R = id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) }; };
  const doors = [...document.querySelectorAll('.hub-door')].map(d => { const r = d.getBoundingClientRect(); return { door: d.getAttribute('data-door'), y: Math.round(r.y), bottom: Math.round(r.bottom), right: Math.round(r.right) }; });
  const inn = document.querySelector('.hub-in');
  return { vw: innerWidth, vh: innerHeight, credits: R('hub-credits'), howto: R('hub-howto'), founder: R('hub-founder'), doors, zoom: inn ? (inn.style.zoom || '1') : null, hubInH: inn ? inn.scrollHeight : null, hubSecH: document.getElementById('hub-sec') ? document.getElementById('hub-sec').clientHeight : null };
}
const inView = (r, vw, vh) => !!r && r.x >= -1 && r.y >= -1 && r.right <= vw + 1 && r.bottom <= vh + 1;

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  const report = {};

  // ---------- landscape hub ----------
  await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page);
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(4200);
  report.land = await page.evaluate(hubMeasure);
  report.land.creditsVisible = inView(report.land.credits, 915, 412);
  report.land.doorsVisible = report.land.doors.every(d => d.y >= 0 && d.bottom <= 412 && d.right <= 915);
  await page.screenshot({ path: path.join(OUT, 'hub-land.png') });

  // hub CREDITS button opens the roll
  await page.evaluate(() => document.getElementById('hub-credits').click()); await sleep(1200);
  report.land.creditsOpen = await page.evaluate(() => { const c = document.getElementById('spool-credits'); return c ? { cls: c.className, open: c.classList.contains('open'), play: c.classList.contains('play') } : null; });
  await page.screenshot({ path: path.join(OUT, 'hub-land-credits-roll.png') });
  await page.evaluate(() => { const c = document.getElementById('spool-credits'); if (c) c.click(); }); await sleep(500);

  // ROLL CREDITS path: champion ending -> ending-credits -> roll
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('spool:champion', { detail: { pay: 100, driver: 'RICKY “KING” VALDEZ', line: 'Ricky: “Take the pot.”', titles: 1 } })));
  await sleep(2400);
  report.land.endingShown = await page.evaluate(() => { const e = document.getElementById('spool-ending'); const b = document.getElementById('ending-credits'); return { open: e ? e.classList.contains('open') : false, btn: !!b, btnText: b ? b.textContent : null }; });
  if (report.land.endingShown.btn) { await page.evaluate(() => document.getElementById('ending-credits').click()); await sleep(1200); }
  report.land.rollFromEnding = await page.evaluate(() => { const c = document.getElementById('spool-credits'); return c ? { open: c.classList.contains('open'), play: c.classList.contains('play') } : null; });
  await page.evaluate(() => { const c = document.getElementById('spool-credits'); if (c) c.click(); }); await sleep(500);

  // cy-future bracket card
  await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('pink', true)); await sleep(1200);
  await page.evaluate(() => document.body.classList.add('cy-future')); await sleep(600);
  report.land.psFuture = await page.evaluate(() => { const c = document.getElementById('ps-card'); if (!c) return null; const cs = getComputedStyle(c); return { bg: cs.backgroundColor, bgImage: cs.backgroundImage.slice(0, 60), color: cs.color }; });
  await page.screenshot({ path: path.join(OUT, 'pink-future-land.png') });
  await page.evaluate(() => document.body.classList.remove('cy-future')); await sleep(300);

  // staging: top dash vs LANE 2 plate
  await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('garage', true)); await sleep(900);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /RACE THE CREW/.test(x.textContent || '')); if (b) b.click(); });
  await sleep(3500);
  report.land.staging = await page.evaluate(() => { const d = document.getElementById('drag-dash'); const s = document.getElementById('drag-scene'); if (!d || !s) return null; const dr = d.getBoundingClientRect(), sr = s.getBoundingClientRect(); return { dashX: Math.round(dr.x), dashRight: Math.round(dr.right), dashY: Math.round(dr.y), dashH: Math.round(dr.height), sceneW: Math.round(sr.width) }; });
  await page.screenshot({ path: path.join(OUT, 'staging-land-v2.png') });

  // ---------- portrait hub ----------
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await sleep(4200);
  await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('home', true)); await sleep(800);
  report.port = await page.evaluate(hubMeasure);
  report.port.creditsVisible = inView(report.port.credits, 412, 915);
  report.port.doorsVisible = report.port.doors.every(d => d.y >= 0 && d.bottom <= 915 && d.right <= 412);
  await page.screenshot({ path: path.join(OUT, 'hub-port.png') });

  console.log(JSON.stringify(report, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
