// probe-adjudicate-v9847: second-instance adjudication for the six
// survival-audit flags — separates real deaths from probe artifacts.
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9862;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const IDS = ['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'];

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const out = {};

  // ---- A: xbox achievements, garage seeded BEFORE first load ----
  {
    const p = await browser.newPage();
    await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2 });
    await p.evaluateOnNewDocument((ids) => {
      try {
        localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id }))));
        localStorage.setItem('spoolclub_welcomed', 'true');
      } catch (e) {}
    }, IDS);
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await sleep(6500);
    out.xboxAch = await p.evaluate(() => { const X = window.__spoolXbox; return X ? { unlocked: Object.keys(X.unlocked()), snap: X.snapshot() } : null; });
    await p.close();
  }

  // ---- B + F: Standard Run via textContent; CARS/scaleOf ----
  {
    const p = await browser.newPage();
    p.on('pageerror', e => console.log('B PAGEERROR', String(e).slice(0, 120)));
    await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await p.evaluate((ids) => {
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(ids));
      localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id }))));
      localStorage.setItem('spoolclub_pick', 'z32'); localStorage.setItem('spoolclub_muted', 'false'); localStorage.setItem('spoolclub_welcomed', 'true');
    }, IDS);
    await p.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(3000);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(1000);
    await p.evaluate(() => document.getElementById('hub-founder').click());
    await sleep(1500);
    out.standard = await p.evaluate(() => {
      const msg = document.getElementById('drag-msg');
      return { hasFn: typeof window.__spoolStandard === 'function', msgText: msg ? msg.textContent.slice(0, 110) : null, std: msg ? /THE STANDARD/.test(msg.textContent) && /10\.55/.test(msg.textContent) : false };
    });
    out.scale = await p.evaluate(() => {
      const t = typeof CARS;
      const P = window.__spoolPhys;
      if (!P || t === 'undefined') return { typeofCARS: t, phys: !!P };
      const byId = id => CARS.find(c => c.id === id);
      const rig = P.scaleOf(byId('chromerig')), kart = P.scaleOf(byId('superkart')), fuel = P.scaleOf(byId('nitromonster'));
      return { typeofCARS: t, n: CARS.length, rig: rig.disp, kart: kart.disp, fuel: fuel.disp, rigTall: rig.tall };
    });
    await p.close();
  }

  // ---- C: attract poster with full beat time ----
  {
    const p = await browser.newPage();
    await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2 });
    await p.goto(`http://127.0.0.1:${PORT}/?attract=1`, { waitUntil: 'load', timeout: 60000 });
    await sleep(26000);
    out.attract = await p.evaluate(() => {
      const a = document.getElementById('attract');
      const imgs = a ? [...a.querySelectorAll('img')] : [];
      return { beat: a ? a.getAttribute('data-beat') : null, imgs: imgs.length, loaded: imgs.filter(i => i.naturalWidth > 0).length, srcs: imgs.map(i => (i.getAttribute('src') || '').split('/').pop()).slice(0, 8) };
    });
    await p.close();
  }

  // ---- D: announcer, clips tagged by fetch URL, per-source ids ----
  {
    const p = await browser.newPage();
    p.on('pageerror', e => console.log('D PAGEERROR', String(e).slice(0, 120)));
    await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => {
      window.__vl = []; window.__pendingUrl = null; window.__srcId = 0;
      const of = window.fetch;
      window.fetch = function (u) { const url = String(u && u.url ? u.url : u); if (/announcer-kong\/(\w+)\.mp3/.test(url)) window.__pendingUrl = url.match(/announcer-kong\/(\w+)\.mp3/)[1]; return of.apply(this, arguments); };
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const dec = AC.prototype.decodeAudioData;
      AC.prototype.decodeAudioData = function (buf, ok, err) { const tag = window.__pendingUrl; window.__pendingUrl = null; return dec.call(this, buf, (ab) => { ab.__tag = tag; ok && ok(ab); }, err); };
      const st = AudioBufferSourceNode.prototype.start;
      const sp = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function () { this.__sid = ++window.__srcId; this.__tag = this.buffer && this.buffer.__tag; this.__t0 = this.context.currentTime; this.__dur = this.buffer ? this.buffer.duration : 0; if (this.__tag) window.__vl.push({ ev: 'start', sid: this.__sid, tag: this.__tag, t: +this.__t0.toFixed(2), dur: +this.__dur.toFixed(2) }); return st.apply(this, arguments); };
      AudioBufferSourceNode.prototype.stop = function () { if (this.__tag) window.__vl.push({ ev: 'stop', sid: this.__sid, tag: this.__tag, t: +this.context.currentTime.toFixed(2) }); return sp.apply(this, arguments); };
    });
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await p.evaluate((ids) => {
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(ids));
      localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id }))));
      localStorage.setItem('spoolclub_pick', 'z32'); localStorage.setItem('spoolclub_muted', 'false'); localStorage.setItem('spoolclub_welcomed', 'true');
    }, IDS);
    await p.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(3000);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(1000);
    await p.evaluate(() => {
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    const drive = setInterval(async () => { try { await p.keyboard.press('Space'); } catch (e) {} }, 1300);
    let done = false;
    for (let i = 0; i < 40 && !done; i++) { await sleep(1000); done = await p.evaluate(() => document.body.classList.contains('race-result')); }
    clearInterval(drive);
    await sleep(5000);
    const vl = await p.evaluate(() => window.__vl);
    const spans = {};
    vl.forEach(e => { if (e.ev === 'start') spans[e.sid] = { tag: e.tag, t: e.t, end: e.t + e.dur }; if (e.ev === 'stop' && spans[e.sid]) spans[e.sid].end = Math.min(spans[e.sid].end, e.t); });
    const list = Object.values(spans).sort((a, b) => a.t - b.t);
    const overlaps = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const o = Math.min(list[i].end, list[j].end) - Math.max(list[i].t, list[j].t); if (o > 0.05) overlaps.push(`${list[i].tag}x${list[j].tag} ${o.toFixed(2)}s`); }
    out.voice = { raceDone: done, lines: list.map(l => `${l.tag}@${l.t}-${l.end.toFixed(2)}`), overlaps };
    await p.close();
  }

  // ---- E: P2 websocket — localhost origin vs live origin ----
  for (const [name, url] of [['localhost', `http://127.0.0.1:${PORT}/`], ['live', 'https://spoolclubcars.com/']]) {
    try {
      const p = await browser.newPage();
      await p.goto(url, { waitUntil: 'load', timeout: 60000 });
      await sleep(9000);
      out['ws_' + name] = await p.evaluate(() => ({ link: (document.getElementById('p2join-link') || {}).textContent || null, code: window.__spoolP2Join ? window.__spoolP2Join.code : null }));
      await p.close();
    } catch (e) { out['ws_' + name] = { error: String(e).slice(0, 100) }; }
  }

  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
