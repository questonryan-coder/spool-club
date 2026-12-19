// probe-perf-v9848: AAA pass 6 frame-pacing telemetry + pass 9 boot-to-fun.
// Samples rAF deltas during a scripted race (normal + 4x CPU throttle),
// reports p50/p95/p99/max + jank counts. VM numbers: indicative, labelled.
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9865;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
function stats(d) {
  const s = [...d].sort((a, b) => a - b);
  const q = p => s[Math.min(s.length - 1, Math.floor(s.length * p))];
  return { frames: s.length, p50: +q(.5).toFixed(2), p95: +q(.95).toFixed(2), p99: +q(.99).toFixed(2), max: +s[s.length - 1].toFixed(2), over25: s.filter(x => x > 25).length, over50: s.filter(x => x > 50).length };
}
async function run(browser, throttle) {
  const page = await browser.newPage();
  await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (throttle) { const c = await page.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => { localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999, earned: {} })); localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz'])); localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'nissanz' }])); localStorage.setItem('spoolclub_pick', 'z32'); localStorage.setItem('spoolclub_muted', 'false'); localStorage.setItem('spoolclub_welcomed', 'true'); });
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  const tNav = Date.now() - t0;
  await page.evaluate(() => { window.__deltas = []; let last = performance.now(); const loop = t => { window.__deltas.push(t - last); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(800);
  const tHub = await page.evaluate(() => { const c = document.getElementById('hub-credits'); if (!c) return -1; const r = c.getBoundingClientRect(); return (r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1) ? performance.now() : -1; });
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(700);
  await page.evaluate(() => { window.__deltas = []; });
  await page.evaluate(() => {
    if (window.__spoolScreen) window.__spoolScreen('home', true);
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(800);
  const tStage0 = Date.now();
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  // drive: hold RT via fake pad is complex here; use keyboard Space taps (shift) + wait out the run
  let done = false;
  for (let i = 0; i < 45 && !done; i++) { await page.keyboard.press('Space'); await sleep(700); done = await page.evaluate(() => document.body.classList.contains('race-result')); }
  const deltas = await page.evaluate(() => window.__deltas);
  const out = { throttle: throttle || 1, navToLoadMs: tNav, hubCreditsVisibleAtMs: Math.round(tHub), raceReachedResult: done, raceWallMs: Date.now() - tStage0, frame: stats(deltas.slice(5)) };
  await page.close();
  return out;
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const normal = await run(browser, 0);
  console.log('NORMAL', JSON.stringify(normal));
  const slow = await run(browser, 4);
  console.log('THROTTLE4', JSON.stringify(slow));
  fs.writeFileSync(path.join(ROOT, 'marketing', 'perf-results-v9848.json'), JSON.stringify({ normal, slow }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
