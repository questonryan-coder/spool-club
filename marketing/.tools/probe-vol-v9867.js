// probe-vol-v9867: measure the game's real program level (all audio
// contexts power-summed) in the hub and in a driven race, so the
// rider-(a) volume audit is numbers, not impressions. A tee on every
// connect() into an AudioDestinationNode feeds a per-context
// AnalyserNode; a page-side accumulator integrates mean-square +
// peak per phase. Headless WebAudio renders in real time here; the
// numbers are the mix's own dBFS, independent of any output device.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9874;
function serve() {
  const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
  return new Promise(r => server.listen(PORT, () => r(server)));
}
const TAP = () => {
  window.__volTaps = [];
  window.__volAcc = { ms: 0, n: 0, peak: 0 };
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest) {
    const out = orig.apply(this, arguments);
    try {
      if (dest && dest instanceof AudioDestinationNode) {
        const ctx = this.context;
        if (!ctx.__volTap) {
          const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0;
          orig.call(this, an);
          ctx.__volTap = an; window.__volTaps.push(an);
        }
      }
    } catch (e) {}
    return out;
  };
  setInterval(() => {
    let ms = 0; const buf = new Float32Array(2048);
    for (const an of window.__volTaps) {
      an.getFloatTimeDomainData(buf);
      let s = 0, pk = 0;
      for (let i = 0; i < buf.length; i++) { const v = buf[i]; s += v * v; if (Math.abs(v) > pk) pk = Math.abs(v); }
      ms += s / buf.length;
      if (pk > window.__volAcc.peak) window.__volAcc.peak = pk;
    }
    window.__volAcc.ms += ms; window.__volAcc.n++;
  }, 100);
};
(async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000);
  await page.evaluateOnNewDocument(TAP);
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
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
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
  const read = () => page.evaluate(() => ({ acc: window.__volAcc, taps: window.__volTaps.length })).catch(() => null);
  const reset = () => page.evaluate(() => { window.__volAcc = { ms: 0, n: 0, peak: 0 }; });
  const db = a => a && a.n ? { rmsDb: +(10 * Math.log10(Math.max(1e-12, a.ms / a.n))).toFixed(1), peakDb: +(20 * Math.log10(Math.max(1e-6, a.peak))).toFixed(1), ticks: a.n } : null;
  // HUB phase: music beds + crowd at idle
  await reset(); await sleep(6000);
  const hub = await read(); console.log('HUB', JSON.stringify(db(hub.acc)), 'taps=', hub.taps);
  // pick supra, scroll to the drag strip, start a race
  await page.evaluate(() => {
    const sel = document.getElementById('drag-car');
    if (sel) { sel.value = 'supra'; sel.dispatchEvent(new Event('change')); }
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(800);
  await reset();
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
  const race = await read(); console.log('RACE', JSON.stringify(db(race.acc)), 'taps=', race.taps);
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
