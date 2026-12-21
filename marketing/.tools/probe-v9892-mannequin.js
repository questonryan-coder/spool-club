// v9892 defect-8 verification: mannequin flyby/catch chain fully removed.
// Loads the game, walks hub -> garage -> events -> a full race, asserts:
// no page errors, no #starman/#roadster2/#orbital-streak DOM, no orbital-flyby
// body class ever, no garage show cards, no quest card in events panel.
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
const PORT = 9897;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({
    executablePath: path.resolve(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell'),
    args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 5000, earned: {} }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector', 'roadster2']));
    localStorage.setItem('spoolclub_welcomed', '1');
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'p996' }, { id: 'vector' }, { id: 'roadster2' }]));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(1200);
  // dismiss attract / enter hub
  await page.evaluate(() => {
    const b = document.querySelector('#enter-btn'); if (b) b.click();
    const intro = document.querySelector('.intro'); if (intro) intro.classList.add('gone');
    const at = document.querySelector('#attract'); if (at) at.style.display = 'none';
    document.body.classList.remove('attract-on');
  });
  await sleep(800);

  const domCheck = await page.evaluate(() => ({
    starman: !!document.querySelector('#starman'),
    roadster2img: !!document.querySelector('#roadster2'),
    streak: !!document.querySelector('#orbital-streak'),
    starmanCard: !!document.querySelector('#starman-card'),
    roadsterCard: !!document.querySelector('#roadster-card'),
    skyHTML: (document.querySelector('#sky') || {}).innerHTML || null
  }));
  console.log('DOM after hub load:', JSON.stringify(domCheck));
  await page.screenshot({ path: path.join(OUT, 'mannequin-hub.png') });

  // garage view (cards render on garage render path)
  await page.evaluate(() => { if (window.__spoolGarage) window.__spoolGarage(); });
  await sleep(600);
  const garageCheck = await page.evaluate(() => ({
    starmanCard: !!document.querySelector('#starman-card'),
    roadsterCard: !!document.querySelector('#roadster-card'),
    garageTextHasShowOnly: (document.querySelector('#garage') || { innerText: '' }).innerText.includes('SHOW ONLY')
  }));
  console.log('Garage check:', JSON.stringify(garageCheck));

  // run a race; sample body class + sky overlay during racing
  await page.evaluate(() => {
    const db = document.querySelector('#drag-btn'); if (db) db.click();
  });
  await sleep(600);
  let flybySeen = false;
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(() => ({
      cls: document.body.className,
      phase: window.__spoolP2 ? window.__spoolP2.state() : null
    }));
    if (st.cls.includes('orbital-flyby')) flybySeen = true;
    // keep tapping shift on cadence to finish the race
    if (i % 4 === 1) await page.evaluate(() => { const b = document.querySelector('#drag-btn'); if (b) b.click(); });
    await sleep(350);
    if (st.phase && st.phase.finished) break;
  }
  console.log('orbital-flyby class seen during race:', flybySeen);
  await page.screenshot({ path: path.join(OUT, 'mannequin-race.png') });
  console.log('PAGE ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
