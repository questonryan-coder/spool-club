// capture-effects-v9857b.js — v9857 proof, second rig run: the two
// frames the first rig missed.
//   03-topend        — clean run: from 85 mph up, every poll overwrites
//                      the frame; the last overwrite is the fastest
//                      frame of the run (top-end exhaust stream).
//   04-missed-shift  — miss run: once the car is genuinely launched and
//                      moving (mph>=25), ONE shift tap at a low sweep
//                      (SHORT grade, severity>0), then a 40ms watch for
//                      the spark window: the frame is taken on the
//                      first poll where fx.spark>0 or groundFX.sparks
//                      is true (fallback: +0.4s frame, flagged).
// Same house rig as capture-effects-v9857.js (local server, byte-
// identical build, captures labeled as local).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = '/tmp/effects-v9857';
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9888;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'nissanz', 'z32', 'r34', 'crushking', 'superkart'];
const diag = {};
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
  await sleep(1000);
}
async function setPick(page, PICK) {
  for (let i = 0; i < 16; i++) {
    const cur = await page.evaluate((PK) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === PK) && sel.value !== PK) { sel.value = PK; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick : null;
    }, PICK).catch(() => null);
    if (cur === PICK) return true;
    await sleep(400);
  }
  return false;
}
const readFx = () => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  return {
    phase: st ? st.phase : null, mph: st ? Math.round(st.pMph || 0) : 0, gear: st ? st.pGear : 0,
    you: window.__effectsFX ? window.__effectsFX.you : null,
    groundSparks: window.__groundFX ? !!window.__groundFX.sparks : null,
    coverSpark: window.__comicCover ? window.__comicCover.fxSpark : null,
    coverCause: window.__comicCover ? window.__comicCover.fxSparkCause : null
  };
};
const clickBtn = () => { const b = document.getElementById('drag-btn'); if (b) b.click(); };
async function setupPage(browser) {
  const p = await browser.newPage();
  p.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await p.setViewport({ width: 1280, height: 420, deviceScaleFactor: 2 });
  await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
  await sleep(2500);
  await seed(p);
  await p.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(3000);
  await enterHub(p);
  await setPick(p, 'supra');
  await p.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('nissanz'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(900);
  return p;
}
async function cleanRun(browser) {
  const p = await setupPage(browser);
  const t0 = Date.now(); let best = null, nosHit = false;
  while (Date.now() - t0 < 40000) {
    const s = await p.evaluate(readFx).catch(() => null);
    if (!s) break;
    if (s.phase === 'done') break;
    if (s.phase === 'burnout' || s.phase === 'idle') await p.evaluate(clickBtn);
    if (s.phase === 'racing') {
      if (!nosHit && s.mph > 55 && s.mph < 95) { nosHit = true; await p.evaluate(() => { const b = document.getElementById('nos-btn'); if (b) b.click(); }); }
      const lbl = await p.evaluate(() => { const b = document.getElementById('drag-btn'); return b ? b.textContent : ''; }).catch(() => '');
      if (/SHIFT/i.test(lbl || '')) await p.evaluate(clickBtn);
      if (s.mph >= 85) {
        await p.screenshot({ path: path.join(OUT, '03-topend.png') }).catch(() => {});
        best = s;
      }
    }
    await sleep(90);
  }
  diag['03-topend'] = best;
  console.log('03-topend -> ' + JSON.stringify(best));
  await p.close();
}
async function missRun(browser) {
  const p = await setupPage(browser);
  const t0 = Date.now(); let tapped = false, caught = null, fallback = null;
  while (Date.now() - t0 < 40000) {
    const s = await p.evaluate(readFx).catch(() => null);
    if (!s) break;
    if (s.phase === 'done') break;
    if (s.phase === 'burnout' || s.phase === 'idle') await p.evaluate(clickBtn);
    if (s.phase === 'racing') {
      if (!tapped && s.mph >= 12) {
        tapped = true;
        await p.evaluate(clickBtn); // shift NOW: ~0.5s into gear 1 the sweep is still ~30%, far below the GOOD floor (~zone-22) = SHORT grade, severity high
        const w0 = Date.now();
        while (Date.now() - w0 < 1400) {
          const w = await p.evaluate(readFx).catch(() => null);
          if (w && ((w.you && w.you.spark > 0) || w.groundSparks || (w.coverSpark || 0) > 0)) {
            await p.screenshot({ path: path.join(OUT, '04-missed-shift.png') }).catch(() => {});
            caught = w; break;
          }
          if (!fallback && Date.now() - w0 > 400) {
            await p.screenshot({ path: path.join(OUT, '04-missed-shift-fallback.png') }).catch(() => {});
            fallback = w;
          }
          await sleep(40);
        }
        break;
      }
    }
    await sleep(90);
  }
  diag['04-missed-shift'] = { caught, fallback };
  console.log('04-missed-shift -> caught=' + JSON.stringify(caught) + ' fallback=' + JSON.stringify(fallback));
  await p.close();
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try { if (process.env.ONLY !== 'miss') await cleanRun(browser); await missRun(browser); }
  finally {
    fs.writeFileSync(path.join(OUT, 'diag-b.json'), JSON.stringify(diag, null, 1));
    await browser.close(); server.close();
  }
  console.log('DONE');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
