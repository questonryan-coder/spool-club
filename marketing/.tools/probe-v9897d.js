// probe-v9897d: f488 true STAGING frame — select f488 via #drag-car
// (verified through __spoolP2.state().pick), start the race, and capture
// the pre-green tree window WITHOUT launching. Last pre-green frame wins.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9897');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
async function main() {
  await new Promise(r => server.listen(9920, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const base = 'http://127.0.0.1:9920/';
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 99999 }));
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_tutorial_done', '1');
    const owned = ['p996', 'vector', 'f488', 'snowkart', 'lightningbolt', 'f40'];
    localStorage.setItem('spoolclub_owned', JSON.stringify(owned));
    localStorage.setItem('spoolclub_garage', JSON.stringify(owned.map(id => ({ id, day: 1, founding: false }))));
  });
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); const ok = document.getElementById('ws-ok'); if (ok) ok.click(); });
  await sleep(1200);
  const sel = await page.evaluate(() => {
    const s = document.getElementById('drag-car');
    if (!s) return { err: 'no select' };
    s.value = 'f488'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const st = window.__spoolP2.state();
    return { pick: st.pick, pickName: st.pickName };
  });
  console.log('select', JSON.stringify(sel));
  await sleep(800);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const seen = [];
  let lastShot = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const ph = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
    if (ph && !seen.includes(ph)) seen.push(ph);
    if (ph === 'racing' || ph === 'done' || ph === 'foul') break;
    if (ph && ph !== 'idle' && Date.now() - lastShot > 350) {
      lastShot = Date.now();
      await page.screenshot({ path: path.join(OUT, 'wheels-f488-staging.png') }).catch(() => {});
    }
    await sleep(30);
  }
  console.log('phases', JSON.stringify(seen), 'staging file:', fs.existsSync(path.join(OUT, 'wheels-f488-staging.png')));
  await browser.close(); server.close();
  console.log('PROBE-V9897D done');
}
main().catch(e => { console.error(e); process.exit(1); });
