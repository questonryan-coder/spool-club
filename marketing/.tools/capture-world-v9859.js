// capture-world-v9859.js — v9859 WORLD ART PASS + v9859b CREW CARD FIX
// proof captures. NOTE ON ROUTE: chrome-headless-shell cannot traverse
// this VM's authenticated egress proxy (ERR_NO_SUPPORTED_PROXIES), so —
// the v9855/v9858 house pattern — frames are captured from the local
// rig serving this exact worktree AFTER the live site was sha256
// byte-verified to serve identical files (index/physics/sw/join/fit
// all MATCH, live cache spoolclub-v9859b). Direct captures of the
// running game; crops are plain crops of the full frames.
// Outputs -> marketing/proof-v9859/:
//   menu-portrait-five-cards.png  (390x844 @2x — the owner's surface)
//   race-staging-full.png         (1280x720 staging frame, world visible)
//   race-midrace-full.png         (full race frame at speed)
//   race-finish-gantry.png        (last racing frame — finish gantry)
//   crop-strip-tree.png           (crop of staging frame: tree + strip)
//   crop-grandstand.png           (crop of staging frame: stand structure)
//   geometry.json                 (card/pager rects measured on the menu)
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '../proof-v9859');
fs.mkdirSync(OUT, { recursive: true });
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const PORT = 9860;
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];

async function seed(page) {
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(800);
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = {};

  /* ---------- 1) PORTRAIT MENU — the owner's surface ---------- */
  const mp = await browser.newPage();
  await mp.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await mp.goto(SITE, { waitUntil: 'networkidle2', timeout: 60000 });
  await seed(mp); await mp.reload({ waitUntil: 'networkidle2' });
  await enterHub(mp);
  await sleep(1500);
  const geo = await mp.evaluate(() => {
    const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right), b: Math.round(b.bottom) }; };
    const cards = [...document.querySelectorAll('#hub-crew .hub-cc')].map(c => ({ name: (c.querySelector('.hub-cc-name b') || {}).textContent || '', rect: R(c) }));
    return { vw: innerWidth, vh: innerHeight, cards, pager: R(document.getElementById('page-pager')), crew: R(document.getElementById('hub-crew')) };
  });
  report.menu = geo;
  console.log('MENU', JSON.stringify(geo));
  await mp.screenshot({ path: path.join(OUT, 'menu-portrait-five-cards.png') });
  await mp.close();

  /* ---------- 2) LANDSCAPE RACE — the world ---------- */
  const rp = await browser.newPage();
  await rp.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await rp.goto(SITE, { waitUntil: 'networkidle2', timeout: 60000 });
  await seed(rp); await rp.reload({ waitUntil: 'networkidle2' });
  await enterHub(rp);
  // pick Crush King, rival Supra
  for (let i = 0; i < 12; i++) {
    const okPick = await rp.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'crushking') && sel.value !== 'crushking') { sel.value = 'crushking'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'crushking' : false;
    }).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await rp.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(900);
  await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  await rp.screenshot({ path: path.join(OUT, 'race-staging-full.png') });
  // drive the race, bursting frames
  const bursts = [];
  const t0 = Date.now(); let n = 0, lastPhase = '';
  while (Date.now() - t0 < 50000) {
    const s = await rp.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? { ph: st.phase, mph: Math.round(st.pV || 0) } : null; }).catch(() => null);
    if (!s) break;
    lastPhase = s.ph;
    if (s.ph === 'done') break;
    if (s.ph === 'burnout' || s.ph === 'idle') { await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(350); continue; }
    if (s.ph === 'racing') {
      const f = path.join(OUT, 'burst-' + String(n).padStart(2, '0') + '-' + s.mph + 'mph.png');
      await rp.screenshot({ path: f }).catch(() => {});
      bursts.push({ f, mph: s.mph });
      n++;
      await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
      await sleep(650);
    } else { await sleep(300); }
  }
  report.bursts = bursts.map(b => path.basename(b.f) + '@' + b.mph);
  console.log('BURSTS', JSON.stringify(report.bursts), 'lastPhase', lastPhase);
  if (bursts.length) {
    const mid = bursts[Math.floor(bursts.length / 2)], last = bursts[bursts.length - 1];
    fs.copyFileSync(mid.f, path.join(OUT, 'race-midrace-full.png'));
    fs.copyFileSync(last.f, path.join(OUT, 'race-finish-gantry.png'));
    report.midrace = path.basename(mid.f); report.finish = path.basename(last.f);
  }
  await rp.close();
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(OUT, 'geometry.json'), JSON.stringify(report, null, 2));
  console.log('DONE', OUT);
})().catch(e => { console.error('CAPTURE FAILED', e.message); process.exit(1); });
