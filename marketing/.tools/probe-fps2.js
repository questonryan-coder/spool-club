// probe-fps2.js — frame-time probe that PROVES it sampled a live
// race: it records the P2 state (phase + player distance) at sample
// start and end; a sample only counts if the race was live and the
// distance advanced. Usage: node probe-fps2.js <root> <port>
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(process.argv[2]), PORT = +process.argv[3];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'networkidle2' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
  await page.reload({ waitUntil: 'networkidle2' });
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
  for (let i = 0; i < 12; i++) {
    const okPick = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'crushking') && sel.value !== 'crushking') { sel.value = 'crushking'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'crushking' : false;
    }).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const state = () => page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? { ph: st.phase, pX: st.pX, rX: st.rX } : null; }).catch(() => null);
  // drive to racing; log the phase trail so a stuck flow is visible
  const trail = [];
  const t0 = Date.now();
  let racing = false;
  while (Date.now() - t0 < 75000) {
    const s = await state();
    if (s) { if (!trail.length || trail[trail.length - 1] !== s.ph) trail.push(s.ph); if (s.ph === 'racing') { racing = true; break; }
      if (s.ph === 'burnout' || s.ph === 'idle') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
    await sleep(200);
  }
  console.log('TRAIL', JSON.stringify(trail), 'RACING', racing);
  if (!racing) { console.log('RESULT NO-LIVE-RACE'); await browser.close(); server.close(); return; }
  const s0 = await state();
  const res = await page.evaluate(() => new Promise(done => {
    const ts = []; let last = performance.now();
    function fr(t) { ts.push(t - last); last = t; if (ts.length < 240) requestAnimationFrame(fr); else {
      const d = ts.slice(5).sort((a, b) => a - b);
      const avg = d.reduce((s, v) => s + v, 0) / d.length;
      done({ frames: d.length, avgMs: +avg.toFixed(2), p50Ms: +d[Math.floor(d.length * 0.5)].toFixed(2), p95Ms: +d[Math.floor(d.length * 0.95)].toFixed(2) });
    } }
    requestAnimationFrame(fr);
  }));
  const s1 = await state();
  console.log('SAMPLE', process.argv[2], JSON.stringify(res), 'STATE0', JSON.stringify(s0), 'STATE1', JSON.stringify(s1), 'ERRS', JSON.stringify(errs.slice(0, 3)));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
