// probe-perf-v9867: rider (b) freeze hunt. CPU-throttled (5x, CDP
// Emulation — a labelled PROXY for the Xbox Edge report, never an
// Xbox measurement) headless profile of three scenes: attract (the
// TV idle screen), hub, and a driven race. Two instruments: a CDP
// sampling profile aggregated to self-time by function, and a page
// side rAF delta histogram (frame-time percentiles per scene).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9875;
function serve() {
  const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
  return new Promise(r => server.listen(PORT, () => r(server)));
}
const FRAME_TAP = () => {
  window.__frames = { attract: [], hub: [], race: [] };
  window.__scene = 'attract';
  let last = performance.now();
  const loop = t => {
    const d = t - last; last = t;
    const a = window.__frames[window.__scene];
    if (a && d > 0 && d < 1000) a.push(+d.toFixed(2));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
function pct(a, p) { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }
function summarize(label, a) {
  console.log(label, 'frames=' + a.length, 'p50=' + pct(a, .5), 'p95=' + pct(a, .95), 'p99=' + pct(a, .99), 'max=' + (a.length ? Math.max.apply(null, a) : 0), 'over25ms=' + a.filter(x => x > 25).length, 'over50ms=' + a.filter(x => x > 50).length);
}
function aggregate(profile) {
  const nodes = {}; profile.nodes.forEach(n => nodes[n.id] = n);
  const self = {};
  (profile.samples || []).forEach((id, i) => {
    const n = nodes[id]; if (!n) return;
    const cf = n.callFrame;
    const key = (cf.functionName || '(anon)') + ' @' + (cf.url || '').split('/').pop() + ':' + (cf.lineNumber + 1);
    self[key] = (self[key] || 0) + (profile.timeDeltas[i] || 1000);
  });
  return Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14)
    .map(([k, us]) => '  ' + (us / 1000).toFixed(0).padStart(6) + ' ms  ' + k).join('\n');
}
(async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000);
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.evaluateOnNewDocument(FRAME_TAP);
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  const cdp = await page.target().createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 5 });
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['supra', 'z32', 'nissanz', 'r34']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['supra', 'z32', 'nissanz', 'r34'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_drag', JSON.stringify({ __dist: '4' }));
  });
  // ATTRACT scene: the intro/attract runs before entering (throttled)
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Profiler.start');
  await sleep(9000);
  const profA = (await cdp.send('Profiler.stop')).profile;
  console.log('== ATTRACT profile (5x throttle) =='); console.log(aggregate(profA));
  await page.evaluate(() => { window.__scene = 'hub'; const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(4000);
  // RACE scene
  await page.evaluate(() => { window.__scene = 'race'; const sel = document.getElementById('drag-car'); if (sel) { sel.value = 'supra'; sel.dispatchEvent(new Event('change')); } const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  await cdp.send('Profiler.start');
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  let launched = false, taps = 0, lastShift = 0; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? { phase: st.phase, greenAt: st.greenAt } : null; }).catch(() => null);
    if (!s) break;
    if (s.phase === 'done') break;
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await sleep(6); }
    }
    if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
    await sleep(35);
  }
  await sleep(1200);
  const profR = (await cdp.send('Profiler.stop')).profile;
  console.log('== HUB+RACE profile (5x throttle) =='); console.log(aggregate(profR));
  const frames = await page.evaluate(() => window.__frames);
  summarize('ATTRACT', frames.attract); summarize('HUB', frames.hub); summarize('RACE', frames.race);
  console.log('PAGEERRORS', errs.length, errs.slice(0, 4).join(' | '));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
