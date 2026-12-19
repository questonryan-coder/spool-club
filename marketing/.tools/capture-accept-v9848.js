// capture-accept-v9848: v9848 acceptance set -> marketing/proof-v9848/
// plates (staged + mid-race, phone-land + desktop), headings at 1080p,
// portrait menu, mystery drop, prize counter (phone-land + 1080p), hub,
// attract heroes beat (poster frame + mid-fade caption) + deck bounds at
// TV/Chromebook sizes.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9848');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9867;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
async function seed(page) {
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'].map(id => ({ id }))));
  });
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
}
async function nav(page, name) { await page.evaluate(n => { if (window.__spoolScreen) window.__spoolScreen(n, true); }, name); await sleep(1100); }
async function stageRace(page) {
  await nav(page, 'home');
  await page.evaluate(() => {
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(900);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1400);
}
async function driveToRacing(page) {
  const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const ph = await page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null);
    if (ph === 'racing') return true;
    if (ph === 'done') return false;
    if (ph === 'burnout' || ph === 'idle') { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(650); }
    else await sleep(200);
  }
  return false;
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const log = [];
  // ---- phone landscape: hub, race plates, prize counter ----
  const ph = await browser.newPage();
  await ph.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ph.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(ph); await ph.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500);
  await enterHub(ph);
  await ph.screenshot({ path: path.join(OUT, 'hub-phone-land.png') });
  await stageRace(ph);
  await ph.screenshot({ path: path.join(OUT, 'plates-staged-phone.png') });
  if (await driveToRacing(ph)) { await sleep(1600); await ph.screenshot({ path: path.join(OUT, 'plates-midrace-phone.png') }); log.push('midrace phone ok'); } else log.push('midrace phone NOT reached');
  await nav(ph, 'shop'); await ph.screenshot({ path: path.join(OUT, 'prize-counter-phone.png') });
  await ph.close();
  // ---- portrait menu ----
  const po = await browser.newPage();
  await po.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await po.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(po); await po.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500);
  await enterHub(po);
  await po.screenshot({ path: path.join(OUT, 'menu-portrait-720.png') });
  await po.close();
  // ---- desktop 1080p: headings, mystery, prize counter, race plates ----
  const dk = await browser.newPage();
  await dk.setViewport({ width: 1920, height: 1080 });
  await dk.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(dk); await dk.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500);
  await enterHub(dk);
  await nav(dk, 'garage'); await dk.screenshot({ path: path.join(OUT, 'headings-garage-1080p.png') });
  await nav(dk, 'drop'); await dk.screenshot({ path: path.join(OUT, 'drop-mystery-1080p.png') });
  await nav(dk, 'shop'); await dk.screenshot({ path: path.join(OUT, 'prize-counter-1080p.png') });
  await stageRace(dk);
  await dk.screenshot({ path: path.join(OUT, 'plates-staged-desktop.png') });
  if (await driveToRacing(dk)) { await sleep(1600); await dk.screenshot({ path: path.join(OUT, 'plates-midrace-desktop.png') }); log.push('midrace desktop ok'); } else log.push('midrace desktop NOT reached');
  await dk.close();
  // ---- attract: deck bounds at TV/Chromebook sizes + heroes beat frames ----
  for (const [w, h, tag] of [[1920, 1080, '1920'], [1536, 864, '1536'], [1366, 768, '1366'], [1280, 720, '1280']]) {
    const ap = await browser.newPage();
    await ap.setViewport({ width: w, height: h });
    await ap.goto(`http://127.0.0.1:${PORT}/?attract=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(3000);
    await ap.evaluate(() => { const A = window.__spoolAttract; if (A) A.seek(19350); });
    await sleep(700);
    const m = await ap.evaluate(() => {
      const f = document.getElementById('attract-foot'), d = document.getElementById('attract-deck');
      const fr = f ? f.getBoundingClientRect() : null, dr = d ? d.getBoundingClientRect() : null;
      return { iw: window.innerWidth, ih: window.innerHeight, foot: fr ? { l: Math.round(fr.left), r: Math.round(fr.right), b: Math.round(fr.bottom) } : null, deck: dr ? { l: Math.round(dr.left), r: Math.round(dr.right), b: Math.round(dr.bottom) } : null, beat: document.querySelector('#attract') ? document.querySelector('#attract').dataset.beat : null };
    });
    log.push(`deck ${tag}: ` + JSON.stringify(m));
    if (tag === '1920') {
      await ap.screenshot({ path: path.join(OUT, 'attract-poster-1080p.png') });
      await ap.evaluate(() => { const A = window.__spoolAttract; if (A) A.seek(19275); });
      await sleep(350);
      await ap.screenshot({ path: path.join(OUT, 'attract-caption-fade-1080p.png') });
    }
    await ap.close();
  }
  console.log(log.join('\n'));
  console.log('DONE', OUT);
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
