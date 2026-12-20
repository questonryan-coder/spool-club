// capture-consequences-v9864.js — v9864 CONSEQUENCES proof.
// (1) a SCRAPED car at the line (damage seeded through the game's own
// __spoolConseq surface, read live by the render), (2) a BENT car on
// its garage card (damage seeded in localStorage before load — the
// real persistence path), (3) a forced engine failure mid-run (steam
// burst + SHE'S HURT), (4) the DNF slip that failure produces, and
// (5) a clean full pass — the honest slip with splits, trap speeds
// at every board, and the speed trace.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9864');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'crushking', 'z32', 'nissanz', 'r34', 'superkart'];
function dayIndex() { const lp = '2026-12-07'.split('-'); const now = new Date(); const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); const l = Date.UTC(+lp[0], +lp[1] - 1, +lp[2]); return Math.max(0, Math.round((a - l) / 86400000)); }
async function seed(page, dmg) {
  await page.evaluate((OWNED, dmg) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
    if (dmg) localStorage.setItem('spoolclub_damage', JSON.stringify(dmg)); else localStorage.removeItem('spoolclub_damage');
  }, OWNED, dmg);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
}
async function setPick(page, id) {
  for (let i = 0; i < 12; i++) {
    const ok = await page.evaluate((id) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === id) && sel.value !== id) { sel.value = id; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === id : false;
    }, id).catch(() => false);
    if (ok) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('nissanz'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
}
const phaseOf = page => page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
async function launchRace(page) {
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const ph = await phaseOf(page);
    if (ph === 'racing') return true;
    if (ph === 'burnout' || ph === 'idle') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(120);
  }
  return false;
}
async function slipShot(page, name) {
  for (let i = 0; i < 40; i++) {
    /* a NEW HIGH SCORE initials modal can cover the slip — Skip it */
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => /^skip$/i.test((b.textContent || '').trim())); if (sk) sk.click(); }).catch(() => {});
    const el = await page.$('.timeslip');
    if (el) { await sleep(350); await el.screenshot({ path: path.join(OUT, name) }); return true; }
    await sleep(400);
  }
  return false;
}
async function waitMph(page, mph) {
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const m = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? (st.pMph || 0) : 0; }).catch(() => 0);
    if (m >= mph) return m;
    await sleep(90);
  }
  return -1;
}
(async () => {
  await new Promise(r => server.listen(9867, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const report = {};
  try {
    /* ---- page 1: SCRAPED at the line, failure moment, DNF slip ---- */
    let page = await browser.newPage();
    page.on('pageerror', e => console.log('p1 pageerror: ' + String(e).slice(0, 160)));
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
    await page.goto('http://127.0.0.1:9867/', { waitUntil: 'load' });
    await seed(page, null);
    await page.reload({ waitUntil: 'load' }); await sleep(2600);
    await enterHub(page);
    await setPick(page, 'supra');
    report.scrapedState = await page.evaluate(() => window.__spoolConseq.setDamage('supra', 15, -1));
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(1600);
    await page.screenshot({ path: path.join(OUT, 'scraped-at-the-line.png') });
    console.log('scraped-at-the-line done, state=', JSON.stringify(report.scrapedState));
    /* back out to a fresh race for the failure: reload keeps the damage (same event) */
    await page.reload({ waitUntil: 'load' }); await sleep(2600);
    await enterHub(page);
    await setPick(page, 'supra');
    report.launched = await launchRace(page);
    report.mphAtFail = await waitMph(page, 55); /* genuinely underway: real splits banked, a trace that rises */
    report.failForced = await page.evaluate(() => window.__spoolConseq.forceFail('engine'));
    await sleep(380);
    await page.screenshot({ path: path.join(OUT, 'failure-engine.png') });
    console.log('failure-engine done, forced=', report.failForced);
    for (let i = 0; i < 60 && (await phaseOf(page)) !== 'done'; i++) await sleep(400);
    await sleep(2200);
    report.dnfSlip = await slipShot(page, 'slip-dnf.png');
    console.log('slip-dnf done=', report.dnfSlip);
    await page.close();

    /* ---- page 2: the clean pass + honest slip ---- */
    page = await browser.newPage();
    page.on('pageerror', e => console.log('p2 pageerror: ' + String(e).slice(0, 160)));
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
    await page.goto('http://127.0.0.1:9867/', { waitUntil: 'load' });
    await seed(page, null);
    await page.reload({ waitUntil: 'load' }); await sleep(2600);
    await enterHub(page);
    await setPick(page, 'supra');
    report.launched2 = await launchRace(page);
    const t0 = Date.now();
    while (Date.now() - t0 < 45000) {
      if ((await phaseOf(page)) === 'done') break;
      const lbl = await page.evaluate(() => { const b = document.getElementById('drag-btn'); return b ? b.textContent : ''; }).catch(() => '');
      if (/SHIFT/i.test(lbl || '')) await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
      await sleep(100);
    }
    await sleep(2200);
    report.cleanSlip = await slipShot(page, 'slip-clean.png');
    console.log('slip-clean done=', report.cleanSlip);
    await page.close();

    /* ---- page 3: BENT on the garage card (real persistence path) ---- */
    page = await browser.newPage();
    page.on('pageerror', e => console.log('p3 pageerror: ' + String(e).slice(0, 160)));
    await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
    await page.goto('http://127.0.0.1:9867/', { waitUntil: 'load' });
    await seed(page, { day: dayIndex(), cars: { supra: { f: 45, side: -1 } } });
    await page.reload({ waitUntil: 'load' }); await sleep(2600);
    await enterHub(page);
    report.bentState = await page.evaluate(() => window.__spoolConseq.state('supra'));
    await page.evaluate(() => { const n = document.querySelector('[data-goto="garage"]'); if (n) n.click(); });
    await sleep(1200);
    const card = await page.$('.mini[data-cid="supra"]');
    if (card) { await card.scrollIntoView(); await sleep(600); const bb = await card.boundingBox(); if (bb) await page.screenshot({ path: path.join(OUT, 'bent-garage-card.png'), clip: { x: Math.max(0, bb.x - 6), y: Math.max(0, bb.y - 6), width: bb.width + 12, height: bb.height + 12 } }); report.bentCard = !!bb; }
    console.log('bent-garage-card done=', !!card, 'state=', JSON.stringify(report.bentState));
    await page.close();
  } finally {
    fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify(report, null, 1));
    await browser.close();
    server.close();
  }
  console.log('CAPTURE DONE ' + JSON.stringify(report));
})();
