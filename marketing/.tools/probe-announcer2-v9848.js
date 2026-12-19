// probe-announcer-v9848: standalone F7 race with FULL voiceLog dump —
// distinguishes "lines played but untagged" from "lines never played".
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9866;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const FAKE_PAD = () => {
  window.__pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  navigator.getGamepads = () => [window.__pad];
};
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const rp = await browser.newPage();
  rp.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await rp.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await rp.evaluateOnNewDocument(FAKE_PAD);
  await rp.evaluateOnNewDocument(() => {
    window.__voiceLog = [];
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const of = window.fetch; window.__pendingQ = []; window.__bufTag = new WeakMap();
    window.fetch = function (u) { const url = String(u && u.url ? u.url : u); const m = url.match(/announcer-kong\/(\w+)\.mp3/); if (m) window.__pendingQ.push(m[1]); return of.apply(this, arguments); };
    const wrapDec = (proto) => { if (!proto || !proto.decodeAudioData) return; const dec = proto.decodeAudioData; proto.decodeAudioData = function (buf, ok, err) { const tag = window.__pendingQ.length ? window.__pendingQ.shift() : null; return dec.call(this, buf, (ab) => { if (tag) window.__bufTag.set(ab, tag); window.__voiceLog.push({ ev: 'decode', dur: Math.round(ab.duration * 100) / 100, tag }); ok && ok(ab); }, err); }; };
    wrapDec(AC.prototype); if (window.OfflineAudioContext) wrapDec(window.OfflineAudioContext.prototype);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when) { const tag = this.buffer ? window.__bufTag.get(this.buffer) : null; window.__voiceLog.push({ ev: 'start', t: Math.round(((when || this.context.currentTime)) * 100) / 100, dur: this.buffer ? Math.round(this.buffer.duration * 100) / 100 : 0, loop: !!this.loop, tag: tag || null }); return start.apply(this, arguments); };
  });
  await rp.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await rp.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'].map(id => ({ id }))));
  });
  await rp.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(3000);
  await rp.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await rp.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
  await rp.evaluate(() => {
    if (window.__spoolScreen) window.__spoolScreen('home', true);
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(900);
  const t0 = Date.now();
  await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1200);
  // gate F7 staging RT press (pressMain check)
  await rp.evaluate(() => { window.__pad.buttons[7].pressed = true; });
  await sleep(500);
  await rp.evaluate(() => { window.__pad.buttons[7].pressed = false; });
  await sleep(400);
  const drive = setInterval(async () => { try { await rp.evaluate(() => { window.__pad.buttons[7].pressed = true; setTimeout(() => { window.__pad.buttons[7].pressed = false; }, 120); }); await rp.keyboard.press('Space'); } catch (e) {} }, 1400);
  let done = false;
  for (let i = 0; i < 40 && !done; i++) { await sleep(1000); done = await rp.evaluate(() => document.body.classList.contains('race-result')); }
  clearInterval(drive);
  console.log('raceDone', done, 'after', Math.round((Date.now() - t0) / 100) / 10, 's');
  await sleep(4500);
  const vl = await rp.evaluate(() => window.__voiceLog || []);
  const starts = vl.filter(e => e.ev === 'start');
  console.log('starts total', starts.length, 'non-loop 1.2-5s:', starts.filter(s => !s.loop && s.dur >= 1.2 && s.dur <= 5).length);
  starts.forEach(s => console.log(' start', JSON.stringify(s)));
  console.log('decodes tagged:', vl.filter(e => e.ev === 'decode' && e.tag).map(e => e.tag).join(','));
  const np = await rp.evaluate(() => { const V = window.__spoolVoice; if (!V) return null; const o = { now: V.nowPlaying(), loaded: V.loadedCount() }; try { o.ctxState = V.ctx ? V.ctx.state : (V.context ? V.context.state : 'n/a'); } catch (e) { o.ctxState = 'err'; } return o; });
  console.log('voice state:', JSON.stringify(np));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
