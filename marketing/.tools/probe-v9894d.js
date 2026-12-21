// probe-v9894d: decision-pop visual capture only — wait 400 ms after
// the decision opens (deferred pop + juice cascade settled), then shoot.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9894');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(9913, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9913/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9913/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  const phaseOf = () => page.evaluate(() => window.__spoolP2.state().phase).catch(() => null);
  const comboOf = () => page.evaluate(() => window.__spoolCombo ? window.__spoolCombo.state() : null).catch(() => null);
  const clickDrag = () => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
  await clickDrag();
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 45000) { const ph = await phaseOf(); if (ph === 'greenwait' || (ph && ph.startsWith('tree'))) break; if (ph === 'staging' && !staged) { staged = true; await clickDrag(); } if (ph === 'racing') break; await sleep(50); }
  await page.evaluate(() => { window.__pl = { fired: null, grnAt: 0 }; const tick = () => { if (window.__pl.fired) return; const tg = window.__treeGeom; const grn = !!(tg && tg.bulbs && tg.bulbs.grn); if (grn && !window.__pl.grnAt) window.__pl.grnAt = performance.now(); if (grn && window.__pl.grnAt && performance.now() - window.__pl.grnAt >= 120) { window.__pl.fired = true; const b = document.getElementById('drag-btn'); if (b) b.click(); return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const t1 = Date.now(); while (Date.now() - t1 < 20000) { if ((await phaseOf()) === 'racing') break; await sleep(40); }
  let lastShift = 0, shot = false;
  const t2 = Date.now();
  while (Date.now() - t2 < 90000 && !shot) {
    const s = await comboOf();
    if (!s) break;
    if (s.phase !== 'racing') { if (s.phase === 'done') break; await sleep(30); continue; }
    if (s.dec) { await sleep(230); await page.screenshot({ path: path.join(OUT, 'decision-pop-portrait.png') }); const pop = await page.evaluate(() => { const w = document.getElementById('drag-popwrap'); return w ? w.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : ''; }).catch(() => ''); console.log("poptext", JSON.stringify(pop)); shot = true; break; }
    if (s.zone && s.gear < s.shifts) { const now = Date.now(); if (s.pct >= s.zone[0] + 2 && s.pct <= s.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(); } }
    await sleep(12);
  }
  console.log('shot', shot);
  await browser.close(); server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
