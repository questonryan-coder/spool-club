// probe-v9892-rest: CONTINUE card state after a race + the three
// DATA-suspect cars (apexformula, machneedle, snowkart) at speed.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const OWNED = ['p996', 'vector', 'apexformula', 'machneedle', 'snowkart', 'supra'];

async function setPick(page, pickId, rivalId) {
  for (let i = 0; i < 14; i++) {
    const ok = await page.evaluate((pickId) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === pickId) && sel.value !== pickId) { sel.value = pickId; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === pickId : false;
    }, pickId).catch(() => false);
    if (ok) break; await sleep(400);
  }
  await page.evaluate((rivalId) => { if (window.__spoolP2) window.__spoolP2.setRival(rivalId); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }, rivalId);
  await sleep(700);
}

async function driveRace(page, capFn) {
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now(); let lastShift = 0;
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? { phase: st.phase, pMph: st.pMph, bc: document.body.className } : null;
    }).catch(() => null);
    if (!s) break;
    if (capFn) await capFn(s);
    if (s.phase === 'racing' && Date.now() - lastShift > 1400) {
      lastShift = Date.now();
      await page.evaluate(() => { const b = document.getElementById('shift-btn'); if (b) b.click(); }).catch(() => {});
      await page.keyboard.press('Shift').catch(() => {});
    }
    if (/race-result/.test(s.bc)) { await sleep(300); return s; }
    await sleep(30);
  }
  return null;
}

(async () => {
  await new Promise(r => server.listen(9896, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9896/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  }, OWNED);
  await page.goto('http://127.0.0.1:9896/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);

  /* race 1: p996 -> result -> skip ceremony -> CONTINUE state */
  await setPick(page, 'p996', 'vector');
  await driveRace(page, null);
  await page.evaluate(() => { const sk = document.getElementById('arc-skip'); if (sk) sk.click(); });
  await sleep(1500);
  const cont = await page.evaluate(() => {
    const c = document.getElementById('arcade-continue');
    if (!c) return { missing: true };
    const r = c.getBoundingClientRect(); const cs = getComputedStyle(c);
    return { hidden: c.hidden, text: c.textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
             bg: cs.backgroundColor, bc: document.body.className };
  });
  console.log('CONTINUE:', JSON.stringify(cont));
  await page.screenshot({ path: path.join(OUT, 'result-continue-2.png') });
  // let the countdown lapse back to staging
  await sleep(9000);

  /* suspect cars at speed */
  for (const cid of ['apexformula', 'machneedle', 'snowkart']) {
    await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
    await sleep(500);
    await setPick(page, cid, 'vector');
    let shot = false;
    await driveRace(page, async (s) => {
      if (!shot && s.phase === 'racing' && s.pMph > 50 && s.pMph < 85) {
        shot = true;
        await page.screenshot({ path: path.join(OUT, `suspect-${cid}.png`) });
        console.log('captured', cid, 'at', Math.round(s.pMph), 'mph');
      }
    });
    await page.evaluate(() => { const sk = document.getElementById('arc-skip'); if (sk) sk.click(); });
    await sleep(9000);
  }
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
