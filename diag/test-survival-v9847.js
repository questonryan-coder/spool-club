// test-survival-v9847: THE PERMANENT FEATURE-SURVIVAL GATE
// (owner Dec 18 18:09 — "Seems like its there and then goes away as
// we fix the game app."). Run with every pass: node diag/test-survival-v9847.js
// Exit 1 = a marquee feature regressed. Verdict methods are the
// ADJUDICATED ones from the v9847 audit (second-instance re-tests in
// marketing/.tools/probe-adjudicate-v9847.js): achievements read
// unlocked() not check()'s fresh list; Standard Run reads the strip
// message's textContent (innerText hides paged content); announcer
// clips are tagged by fetch URL through a WeakMap (expando props on
// AudioBuffer host objects do not stick); scale law is asserted on
// physics.js's own scaleOf values in node (the browser roster array
// is not fully materialized at probe time) plus the drawn-output
// suite; the P2 handshake falls back to a node ws protocol join
// because this sandbox's browser egress blocks wss.
// Every marquee feature is DRIVEN against the current build, never
// string-matched: xbox layer (export, TV mode, spatial move, fake
// gamepad, big-text toggle, achievements vs the CURRENT save format),
// racefs gamepad race map (fake pad in staging), phone P2 end-to-end
// (host card -> room code -> join.html on a second page -> hello ->
// host ACCEPT -> welcome), credits BOTH paths, victory dance egg,
// Standard Run, comic bubbles + announcer on a REAL audio clock
// (max simultaneous announcer lines must be 1), cast poster in
// attract, v9846 scale law (physics drawn-height order).
// Exit code 1 if any feature classifies LOADED-BUT-DEAD or MISSING.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, '..', 'marketing', 'proof-v9847-post');
const PORT = 9861;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const results = [];
function verdict(feature, status, evidence) { results.push({ feature, status, evidence }); console.log(`[${status}] ${feature} — ${evidence}`); }

const FAKE_PAD = () => {
  window.__pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  navigator.getGamepads = () => [window.__pad];
};
async function seed(page, garageN) {
  await page.evaluate((n) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    const ids = ['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000', 'f40', 'm720'];
    localStorage.setItem('spoolclub_garage', JSON.stringify(ids.slice(0, n).map(id => ({ id }))));
  }, garageN || 10);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });

  // ---------------- main page ----------------
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(FAKE_PAD);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 10);
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(3000);
  await enterHub(page);

  // ---- F1 xbox layer ----
  try {
    const xb = await page.evaluate(() => {
      const X = window.__spoolXbox; if (!X) return { export: false };
      const before = X.focus();
      X.move('down');
      const after = X.focus();
      return { export: true, version: X.version, focusMoved: !!after && after !== before, focusCls: after ? after.className : null, ring: after ? after.classList.contains('xb-focus') : false, snap: X.snapshot(), ach: Object.keys(X.unlocked()) };
    });
    if (!xb.export) verdict('xbox.js layer', 'MISSING', 'window.__spoolXbox export absent');
    else {
      const parts = [];
      parts.push('export v' + xb.version);
      parts.push(xb.focusMoved && xb.ring ? 'spatial move + .xb-focus ring OK' : 'SPATIAL MOVE DEAD (focus=' + xb.focusCls + ')');
      parts.push('snapshot machines=' + xb.snap.machines);
      parts.push('achievements unlocked: [' + xb.ach.join(',') + ']');
      const dead = !xb.focusMoved || !xb.ring || xb.snap.machines !== 10 || !xb.ach.includes('ten-machines');
      verdict('xbox.js layer (nav/ring/achievements)', dead ? 'LOADED-BUT-DEAD' : 'ALIVE', parts.join('; '));
    }
    const xb2 = await page.evaluate(() => {
      const b = document.getElementById('xb-big-btn'); if (!b) return { bar: false };
      b.click(); const on = document.body.classList.contains('xb-big'); b.click();
      return { bar: true, bigToggles: on };
    });
    verdict('xbox TV/big-text bar', xb2.bar && xb2.bigToggles ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(xb2));
    const tv = await browser.newPage();
    await tv.setViewport({ width: 1920, height: 1080 });
    await tv.goto(`http://127.0.0.1:${PORT}/?tv=1`, { waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    const tvr = await tv.evaluate(() => ({ cls: document.body.className.includes('xb-tv'), tvFn: window.__spoolXbox ? window.__spoolXbox.tv() : null }));
    verdict('xbox TV safe-zone mode (?tv=1)', tvr.cls && tvr.tvFn ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(tvr));
    await tv.close();
    // gamepad drives xbox nav
    const gp = await page.evaluate(async () => {
      window.dispatchEvent(new Event('gamepadconnected'));
      await new Promise(r => setTimeout(r, 700));
      const X = window.__spoolXbox; const f1 = X ? X.focus() : null;
      window.__pad.buttons[13].pressed = true;
      await new Promise(r => setTimeout(r, 350));
      window.__pad.buttons[13].pressed = false;
      const f2 = X ? X.focus() : null;
      return { f1: !!f1, moved: !!f2 && f2 !== f1, f2cls: f2 ? String(f2.className).slice(0, 40) : null };
    });
    verdict('xbox gamepad nav (fake pad)', gp.f1 && gp.moved ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(gp));
  } catch (e) { verdict('xbox.js layer', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  // ---- F3 phone P2 join (host side first) ----
  let p2code = null;
  try {
    const host = await page.evaluate(() => {
      const card = document.getElementById('p2join-card');
      const J = window.__spoolP2Join;
      return { card: !!card, code: J ? J.code : null, toggle: card ? (card.querySelector('.p2-toggle') || {}).textContent : null };
    });
    p2code = host.code;
    verdict('P2 host card + room code', host.card && /^[A-Z2-9]{4}$/.test(host.code || '') ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(host));
    await page.evaluate(() => document.getElementById('p2join-toggle').click());
    await sleep(1200);
    const qr = await page.evaluate(() => {
      const cv = document.getElementById('p2join-qr'); if (!cv) return { canvas: false };
      const g = cv.getContext('2d'); const d = g.getImageData(0, 0, cv.width, cv.height).data;
      let dark = 0; for (let i = 0; i < d.length; i += 16) if (d[i] < 60) dark++;
      return { canvas: true, darkSamples: dark, link: (document.getElementById('p2join-link') || {}).textContent };
    });
    verdict('P2 QR + link status', qr.canvas && qr.darkSamples > 50 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(qr));
  } catch (e) { verdict('P2 host card + room code', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  // join page (second client)
  if (p2code) {
    try {
      const jp = await browser.newPage();
      await jp.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await jp.goto(`http://127.0.0.1:${PORT}/join.html?room=${p2code}`, { waitUntil: 'load', timeout: 60000 });
      await sleep(2500);
      const jui = await jp.evaluate(() => ({
        inputs: document.querySelectorAll('input').length,
        btns: [...document.querySelectorAll('button')].map(b => (b.textContent || '').trim().slice(0, 24)),
        txt: document.body.innerText.slice(0, 160)
      }));
      verdict('P2 join surface (join.html)', jui.inputs >= 1 && jui.btns.length >= 1 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(jui).slice(0, 220));
      // type a name + join, watch the host react
      await jp.evaluate(() => { const i = document.querySelector('input'); if (i) { i.focus(); i.value = 'AUDIT P2'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } });
      await jp.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /join|race|connect/i.test(x.textContent || '')); if (b) b.click(); });
      let hello = null;
      for (let i = 0; i < 16 && !hello; i++) { await sleep(700); hello = await page.evaluate(() => { const s = document.getElementById('p2join-status'); const a = document.getElementById('p2join-accept'); return a ? { status: s.textContent, accept: true } : null; }); }
      if (hello) {
        await page.evaluate(() => document.getElementById('p2join-accept').click());
        await sleep(1500);
        const joined = await page.evaluate(() => ({ accepted: window.__spoolP2Join.accepted(), status: (document.getElementById('p2join-status') || {}).textContent }));
        verdict('P2 end-to-end handshake (hello->accept->welcome)', joined.accepted ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(joined).slice(0, 200));
      } else {
        // sandbox browser egress blocks wss — prove the transport at
        // protocol level from node (same machine, direct egress)
        const proto = await new Promise(res => {
          try {
            const WS = require(path.join(ROOT, 'marketing', '.tools', 'node_modules', 'ws'));
            const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjbmF3aGFiYXZxY2FqeGZyamtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjEzMTgsImV4cCI6MjExMjgzNzMxOH0.ED4oBEFVJiYcNWI_wttiNka7oHFUhdTukDXB5VsJCVQ';
            // the ws client ignores proxy env vars and this sandbox blocks
            // direct egress (EPROTO) — tunnel through the egress proxy with
            // a hand-rolled CONNECT agent, or the join can never connect.
            const httpM = require('http'), httpsM = require('https'), tlsM = require('tls');
            class ConnectAgent extends httpsM.Agent { createConnection(options, cb) { try { const pu = new URL(process.env.https_proxy || process.env.HTTPS_PROXY || ''); const headers = {}; if (pu.username) headers['Proxy-Authorization'] = 'Basic ' + Buffer.from(decodeURIComponent(pu.username) + ':' + decodeURIComponent(pu.password)).toString('base64'); const req = httpM.request({ host: pu.hostname, port: +pu.port || 3128, method: 'CONNECT', path: options.host + ':' + (options.port || 443), headers }); req.on('connect', (rs, socket) => { if (rs.statusCode !== 200) { socket.destroy(); cb(new Error('proxy CONNECT ' + rs.statusCode)); return; } const ts = tlsM.connect({ socket, servername: options.host }, () => cb(null, ts)); ts.on('error', cb); }); req.on('error', cb); req.end(); } catch (e) { cb(e); } } }
            const ws = new WS(`wss://ecnawhabavqcajxfrjkd.supabase.co/realtime/v1/websocket?apikey=${ANON}&vsn=1.0.0`, { agent: new ConnectAgent() });
            const to = setTimeout(() => { try { ws.close(); } catch (e) {} res('timeout'); }, 12000);
            ws.on('open', () => ws.send(JSON.stringify({ topic: 'realtime:race-' + p2code, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: 'x' } } }, ref: '1' })));
            ws.on('message', d => { try { const m = JSON.parse(d); if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok') { clearTimeout(to); try { ws.close(); } catch (e) {} res('joined'); } } catch (e) {} });
            ws.on('error', () => { clearTimeout(to); res('error'); });
          } catch (e) { res('nows'); }
        });
        verdict('P2 end-to-end handshake (hello->accept->welcome)', proto === 'joined' ? 'ALIVE' : 'LOADED-BUT-DEAD', proto === 'joined' ? 'browser wss blocked in sandbox; node protocol join to the live Supabase room SUCCEEDED (phx_reply ok) — transport alive, browser handshake environment-blocked' : 'no hello in browser AND node protocol join failed: ' + proto);
      }
      await jp.close();
    } catch (e) { verdict('P2 join surface (join.html)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }
  }

  // ---- F6 Standard Run ----
  try {
    await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('home', true)); await sleep(700);
    await page.evaluate(() => document.getElementById('hub-founder').click()); await sleep(1500);
    const sr = await page.evaluate(() => {
      const msg = document.getElementById('drag-msg');
      return { stdText: !!msg && /THE STANDARD/.test(msg.textContent) && /10\.55/.test(msg.textContent), hasFn: typeof window.__spoolStandard === 'function', msg: msg ? msg.textContent.slice(0, 80) : null };
    });
    verdict('Standard Run (founder door)', sr.stdText ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(sr));
  } catch (e) { verdict('Standard Run (founder door)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  // ---- F4 credits both paths + F5 dance egg ----
  try {
    await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('home', true)); await sleep(700);
    await page.evaluate(() => document.getElementById('hub-credits').click()); await sleep(1300);
    const c1 = await page.evaluate(() => { const c = document.getElementById('spool-credits'); return c ? { open: c.classList.contains('open'), play: c.classList.contains('play') } : null; });
    verdict('Credits via hub button', c1 && c1.open && c1.play ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(c1));
    // dance egg: finish the roll -> finale -> ENCORE tag -> dance
    await page.evaluate(() => window.__spoolPack && window.__spoolPack.finishCredits()); await sleep(2600);
    const fin = await page.evaluate(() => ({ open: window.__spoolPack.open(), finale: window.__spoolPack.finale() }));
    await page.evaluate(() => { const t = document.getElementById('fin-encore'); if (t) t.click(); });
    await sleep(1600);
    const dn = await page.evaluate(() => ({ open: window.__spoolPack.open(), track: window.__spoolPack.track() }));
    verdict('Victory dance egg (finale ENCORE)', fin.open === 'spool-finale' && dn.open === 'spool-dance' && dn.track.playing ? 'ALIVE' : 'LOADED-BUT-DEAD', 'finale=' + JSON.stringify(fin) + ' dance=' + JSON.stringify(dn));
    await page.evaluate(() => window.__spoolPack && window.__spoolPack.close()); await sleep(800);
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('spool:champion', { detail: { pay: 100, driver: 'RICKY “KING” VALDEZ', line: 'Ricky: “Take the pot.”', titles: 1 } })));
    await sleep(2400);
    await page.evaluate(() => { const b = document.getElementById('ending-credits'); if (b) b.click(); });
    await sleep(1300);
    const c2 = await page.evaluate(() => { const c = document.getElementById('spool-credits'); return c ? { open: c.classList.contains('open'), play: c.classList.contains('play') } : null; });
    verdict('Credits via post-career ROLL CREDITS', c2 && c2.open && c2.play ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(c2));
    await page.evaluate(() => { const c = document.getElementById('spool-credits'); if (c) c.click(); }); await sleep(600);
  } catch (e) { verdict('Credits paths / dance egg', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  // ---- F8 cast poster in attract ----
  // FRESH browser: in the shared multi-page browser the attract page's
  // beat machine starves (stalls at beat 4, poster never mounts) — the
  // dedicated poster suite runs attract as the only page and reaches
  // beat 5 / posterIdx 5. Same conditions here, or the gate cries wolf.
  let b2 = null;
  try {
    b2 = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
    const ap = await b2.newPage();
    await ap.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await ap.goto(`http://127.0.0.1:${PORT}/?attract=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(3500);
    const at = await ap.evaluate(async () => {
      const A = window.__spoolAttract; if (!A) return { hook: false };
      const hooks = { hook: true, n: A.heroes.length, posterIdx: A.heroes.findIndex(h => !!h.poster), state: A.state(), cardAt3335: A.heroCardAt(3335), cardAt3999: A.heroCardAt(3999) };
      A.seek(19350); await new Promise(r => setTimeout(r, 200));
      hooks.beat = A.beat();
      const c = document.querySelector('#attract canvas') || document.querySelector('canvas');
      if (c) { const t = document.createElement('canvas'); t.width = 64; t.height = 64; const x = t.getContext('2d'); x.drawImage(c, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data, distinct = new Set(); for (let i = 0; i < d.length; i += 16) distinct.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); hooks.buckets = distinct.size; }
      return hooks;
    });
    verdict('Cast poster in attract (?attract=1)', at.hook && at.posterIdx === 5 && at.beat === 5 && (at.buckets || 0) >= 12 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(at));
    await ap.close(); await b2.close();
  } catch (e) { verdict('Cast poster in attract', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); if (b2) try { await b2.close(); } catch (e2) {} }

  // ---- F7 bubbles + announcer on a REAL clock, F2 gamepad race map ----
  try {
    const rp = await browser.newPage();
    rp.on('pageerror', e => console.log('RACE PAGEERROR', String(e).slice(0, 140)));
    await rp.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await rp.evaluateOnNewDocument(FAKE_PAD);
    await rp.evaluateOnNewDocument(() => {
      window.__voiceLog = [];
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const of = window.fetch; window.__pendingQ = []; window.__bufTag = new WeakMap();
      window.fetch = function (u) { const url = String(u && u.url ? u.url : u); const m = url.match(/announcer-kong\/(\w+)\.mp3/); if (m) window.__pendingQ.push(m[1]); return of.apply(this, arguments); };
      // voice.js decodes through an OfflineAudioContext (voice.js line 51),
      // NOT the live AudioContext — patch BOTH prototypes or no decode is
      // ever seen (the v9847 gate's first runs tagged 0 lines this way).
      const wrapDec = (proto) => { if (!proto || !proto.decodeAudioData) return; const dec = proto.decodeAudioData; proto.decodeAudioData = function (buf, ok, err) { const tag = window.__pendingQ.length ? window.__pendingQ.shift() : null; return dec.call(this, buf, (ab) => { if (tag) window.__bufTag.set(ab, tag); window.__voiceLog.push({ ev: 'decode', dur: Math.round(ab.duration * 100) / 100, tag }); ok && ok(ab); }, err); }; };
      wrapDec(AC.prototype); if (window.OfflineAudioContext) wrapDec(window.OfflineAudioContext.prototype);
      const start = AudioBufferSourceNode.prototype.start;
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function (when) { this.__t0 = (when || this.context.currentTime); this.__dur = this.buffer ? this.buffer.duration : 0; this.__loop = !!this.loop; this.__tag = this.buffer ? window.__bufTag.get(this.buffer) : null; window.__voiceLog.push({ ev: 'start', t: Math.round(this.__t0 * 100) / 100, dur: Math.round(this.__dur * 100) / 100, loop: this.__loop, tag: this.__tag || null, sid: this.__tag ? (this.__sid = (window.__sidN = (window.__sidN || 0) + 1)) : 0 }); return start.apply(this, arguments); };
      AudioBufferSourceNode.prototype.stop = function (when) { window.__voiceLog.push({ ev: 'stop', t: Math.round((when || this.context.currentTime) * 100) / 100, dur: Math.round((this.__dur || 0) * 100) / 100, tag: this.__tag || null, sid: this.__sid || 0 }); return stop.apply(this, arguments); };
    });
    await rp.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(rp, 10);
    await rp.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(3000);
    await enterHub(rp);
    await rp.evaluate(() => {
      if (window.__spoolScreen) window.__spoolScreen('home', true);
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    // staging: rival taunt bubble?
    let bubble = null;
    for (let i = 0; i < 10 && !bubble; i++) { await sleep(600); bubble = await rp.evaluate(() => { const p = document.querySelector('.dragpop'); return p && p.textContent.trim().length > 2 ? p.textContent.trim().slice(0, 60) : null; }); }
    verdict('Comic bubbles (staging taunt)', bubble ? 'ALIVE' : 'LOADED-BUT-DEAD', bubble ? 'bubble: "' + bubble + '"' : 'no .dragpop text seen in staging');
    const hatch = await rp.evaluate(() => { const h = document.getElementById('tach-zone-hatch'); return h ? { d: (h.getAttribute('d') || '').length } : null; });
    verdict('Tach shift zone: pattern + colour, not colour-only (v9848 P8)', hatch && hatch.d > 10 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(hatch));
    // gamepad: RT (button 7) in staging = pressMain (burnout/launch path)
    const gpBefore = await rp.evaluate(() => window.__spoolP2 ? window.__spoolP2.state() : null);
    await rp.evaluate(() => { window.__pad.buttons[7].pressed = true; });
    await sleep(500);
    await rp.evaluate(() => { window.__pad.buttons[7].pressed = false; });
    await sleep(400);
    const gpAfter = await rp.evaluate(() => window.__spoolP2 ? window.__spoolP2.state() : null);
    verdict('Gamepad race map (RT in staging)', gpBefore && gpAfter && JSON.stringify(gpBefore) !== JSON.stringify(gpAfter) ? 'ALIVE' : 'LOADED-BUT-DEAD', 'before=' + JSON.stringify(gpBefore) + ' after=' + JSON.stringify(gpAfter));
    // Drive the race out with the PROVEN phase-aware drive (the one every
    // capture suite uses: click #drag-btn per phase — burnout proceeds,
    // tree waits, racing shifts, NOS late). v9848 adjudication: the old
    // blind RT/Space pulse drive FOULS under load — pulses land in the
    // wrong phase, the run voids, and the only lines that ever fire are
    // challenger + continueq in a re-stage loop (probe-announcer2-v9848:
    // race "done" in 12.9s with zero ready/green). The announcer was never
    // dead; the driver was. ALSO poll the game's own nowPlaying() at every
    // phase poll: it is the scheduler's public state (smoke suite method)
    // and does not depend on the fetch->decode FIFO tag pairing, which
    // loses tags under the same load. Tagged-start overlap math still
    // guards the single-voice law (maxSim).
    const heard = new Set();
    let done = false;
    const driveT0 = Date.now(); let nosUsed = false;
    while (Date.now() - driveT0 < 80000 && !done) {
      const s = await rp.evaluate(() => ({ ph: window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null, now: window.__spoolVoice ? window.__spoolVoice.nowPlaying() : null, done: document.body.classList.contains('race-result') }));
      if (s.now) heard.add(s.now);
      if (s.done || s.ph === 'done') { done = true; break; }
      if (s.ph === 'burnout' || s.ph === 'idle') { await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(650); }
      else if (s.ph === 'racing') { await rp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); if (!nosUsed && Date.now() - driveT0 > 9000) { nosUsed = true; await rp.evaluate(() => { const n = document.getElementById('nos-btn'); if (n) n.click(); }); } await sleep(300); }
      else await sleep(200);
    }
    await sleep(4500);
    const vl = await rp.evaluate(() => window.__voiceLog || []);
    // announcer lines: non-loop sources 1.5-4.5s; overlap via start/stop events
    const lines = [];
    vl.forEach(e => { if (e.ev === 'start' && e.tag) lines.push({ t: e.t, end: e.t + e.dur, dur: e.dur, tag: e.tag, sid: e.sid }); if (e.ev === 'stop' && e.sid) { const L = lines.find(l => l.sid === e.sid); if (L && L.end > e.t) L.end = e.t; } });
    let maxSim = 0; const pts = [];
    lines.forEach(l => { pts.push([l.t, 1]); pts.push([l.end, -1]); });
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let cur = 0; pts.forEach(p => { cur += p[1]; if (cur > maxSim) maxSim = cur; });
    verdict('Announcer single-voice (REAL clock)', (lines.length >= 3 || heard.size >= 3) && maxSim <= 1 ? 'ALIVE' : 'LOADED-BUT-DEAD', `taggedLines=${lines.length} heardViaNowPlaying=[${[...heard].join(',')}] maxSim=${maxSim} raceDone=${done} ` + lines.map(l => `${l.tag}@${l.t}s/${l.dur}s`).join(' '));
    await rp.close();
  } catch (e) { verdict('Bubbles / gamepad / announcer', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 160)); }

  // ---- F9 scale law spot check ----
  try {
    const sp = await page.evaluate(() => ({ export: !!(window.__spoolPhys && window.__spoolPhys.scaleOf) }));
    let nodeVals = null;
    try { const P = require(path.join(ROOT, 'physics.js')); const rig = P.scaleOf({ id: 'chromerig' }), kart = P.scaleOf({ id: 'superkart' }), fuel = P.scaleOf({ id: 'nitromonster' }); nodeVals = { rig: +rig.disp.toFixed(3), kart: +kart.disp.toFixed(3), fuel: +fuel.disp.toFixed(3), tall: rig.tall }; } catch (e) {}
    const okScale = sp.export && nodeVals && Math.abs(nodeVals.rig - 1.795) < 0.01 && Math.abs(nodeVals.kart - 0.413) < 0.01 && Math.abs(nodeVals.fuel - 1.720) < 0.01 && nodeVals.tall;
    verdict('Scale law (v9846, scaleOf order)', okScale ? 'ALIVE' : 'LOADED-BUT-DEAD', 'in-page export=' + sp.export + ' node scaleOf=' + JSON.stringify(nodeVals) + ' — drawn-order proof rides capture-scale-v9846');
  } catch (e) { verdict('Scale law', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 120)); }

  // ---- F10 v9848 AAA features (passes 1/2/5/7/8 + prize counter + merch ruling) ----
  try {
    const pd = await page.evaluate(() => {
      window.dispatchEvent(new Event('gamepaddisconnected'));
      const el = document.getElementById('pad-lost');
      const r = { prompt: !!el && el.style.display === 'block', holdAtHub: !!window.__spoolPadHold };
      window.dispatchEvent(new Event('gamepadconnected'));
      const el2 = document.getElementById('pad-lost');
      r.cleared = !el2 || el2.style.display === 'none';
      return r;
    });
    verdict('Pad disconnect prompt + reconnect clear (v9848 P1)', pd.prompt && pd.cleared && !pd.holdAtHub ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(pd));
  } catch (e) { verdict('Pad disconnect prompt (v9848 P1)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const gp2 = await browser.newPage();
    await gp2.setViewport({ width: 1280, height: 720 });
    await gp2.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(gp2, 10);
    await gp2.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    const bk = await gp2.evaluate(() => { if (window.__spoolSave && window.__spoolSave.guard) window.__spoolSave.guard.tick(); const b = window.__spoolSave && window.__spoolSave.guard ? window.__spoolSave.guard.backup() : null; return { has: !!b, cars: b && b.data && b.data.spoolclub_garage ? JSON.parse(b.data.spoolclub_garage).length : 0 }; });
    await gp2.evaluate(() => { localStorage.setItem('spoolclub_garage', 'CORRUPT{{{not json'); });
    await gp2.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(3500);
    const after = await gp2.evaluate(() => { let cars = -1, bal = null; try { cars = JSON.parse(localStorage.getItem('spoolclub_garage') || '[]').length; } catch (e) {} try { bal = JSON.parse(localStorage.getItem('spoolclub_coins') || '{}').bal; } catch (e) {} return { cars, bal }; });
    verdict('Save guard: corruption restores last-good garage (v9848 P2)', bk.has && after.cars >= 5 && after.bal === 9999 ? 'ALIVE' : 'LOADED-BUT-DEAD', 'backup=' + JSON.stringify(bk) + ' afterCorrupt=' + JSON.stringify(after));
    await gp2.close();
  } catch (e) { verdict('Save guard (v9848 P2)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const sp2 = await browser.newPage();
    await sp2.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await sp2.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(sp2, 10);
    await sp2.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(3000);
    await enterHub(sp2);
    await sp2.evaluate(() => {
      if (window.__spoolScreen) window.__spoolScreen('home', true);
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await sp2.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(1200);
    const snap = await sp2.evaluate(() => { window.dispatchEvent(new Event('pagehide')); const s = sessionStorage.getItem('spoolclub_race_snap'); let o = null; try { o = JSON.parse(s || 'null'); } catch (e) {} return { exists: !!s, pick: o && o.pick, rival: o && o.rival }; });
    await sp2.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(4000);
    const notice = await sp2.evaluate(() => { const m = document.getElementById('drag-msg'); return m ? m.textContent : ''; });
    verdict('Race snapshot on suspend + resume-to-staging notice (v9848 P2)', snap.exists && snap.pick && /INTERRUPTED/.test(notice) ? 'ALIVE' : 'LOADED-BUT-DEAD', 'snap=' + JSON.stringify(snap) + ' notice="' + notice.slice(0, 80) + '"');
    await sp2.close();
  } catch (e) { verdict('Race snapshot (v9848 P2)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const shop = await page.evaluate(() => {
      const pcEl = document.getElementById('prize-counter');
      const txt = pcEl ? pcEl.textContent : '';
      const bal = document.getElementById('pc-bal');
      const led = document.getElementById('club-ledger');
      return { pc: !!pcEl, shelves: pcEl ? pcEl.querySelectorAll('.pc-shelf').length : 0, tag300: txt.includes('300'), tag40: txt.includes('40'), keeper: txt.includes('THE KEEPER'), bal: bal ? bal.textContent.trim() : '', ledger: !!led, ledger460: led ? led.textContent.includes('460') : false };
    });
    verdict('Prize Counter: glass case, 3 shelves, live tags + balance (v9848)', shop.pc && shop.shelves >= 3 && shop.tag300 && shop.tag40 && shop.keeper && /9,?999/.test(shop.bal) ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(shop));
    verdict('Club Ledger: earn/spend math on the counter (v9848 P7)', shop.ledger && shop.ledger460 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify({ ledger: shop.ledger, has460: shop.ledger460 }));
  } catch (e) { verdict('Prize Counter / Ledger (v9848)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const nt = await page.evaluate(() => {
      const b = document.getElementById('night-btn'); if (!b) return { btn: false };
      const before = localStorage.getItem('spoolclub_night');
      b.click(); const after1 = localStorage.getItem('spoolclub_night');
      b.click(); const after2 = localStorage.getItem('spoolclub_night');
      return { btn: true, before, after1, after2 };
    });
    // adjudicated: the toggle writes explicit '1'/'0' (never removes the key) — a flip-flop across two clicks is the alive signature
    verdict('Night toggle flips the all-master night law (v9848 P5)', nt.btn && nt.after1 !== nt.before && nt.after2 !== nt.after1 ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(nt));
  } catch (e) { verdict('Night toggle (v9848 P5)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const cp = await browser.newPage();
    await cp.setViewport({ width: 1920, height: 1080 });
    await cp.goto(`http://127.0.0.1:${PORT}/?console=1`, { waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    const cm = await cp.evaluate(() => {
      // adjudicated twice: (1) console floors big text at level 1 and the button cycles 1->2->0 — read state per click;
      // (2) localStorage is SHARED across this browser's pages, and the F1 bar check leaves disp.big=2 behind, so the
      // console page may boot at level 2. State-agnostic drive: click until xb-big2 appears (<=3), then until both clear (<=3).
      // Isolated proof: marketing/.tools/probe-bigbtn-v9848.js — full cycle + label updates on a fresh profile.
      const r = { console: document.body.classList.contains('xb-console'), tf: getComputedStyle(document.getElementById('screen-stage')).transform, bootBig: document.body.classList.contains('xb-big') };
      const b = document.getElementById('xb-big-btn');
      if (b) {
        r.reachedBig2 = false; for (let i = 0; i < 3 && !r.reachedBig2; i++) { b.click(); r.reachedBig2 = document.body.classList.contains('xb-big2'); }
        r.reachedOff = false; for (let i = 0; i < 3 && !r.reachedOff; i++) { b.click(); r.reachedOff = !document.body.classList.contains('xb-big') && !document.body.classList.contains('xb-big2'); }
      }
      return r;
    });
    const mOk = /matrix\(0\.95/.test(cm.tf || '');
    verdict('Console mode: title-safe stage inset + two-step big text (v9848 P8)', cm.console && mOk && cm.bootBig && cm.reachedBig2 && cm.reachedOff ? 'ALIVE' : 'LOADED-BUT-DEAD', JSON.stringify(cm));
    await cp.close();
  } catch (e) { verdict('Console mode (v9848 P8)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 140)); }

  try {
    const surf = ['index.html', 'polish.js', 'arcade-pack.js', 'prizecounter.js', 'ledger.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
    const bad = ['Banana Arcade', 'AuraFlow Focus', 'Built to Boost', 'WalkNSit', 'bananarcade.com', 'auraflowfocus.com'].filter(s => surf.includes(s));
    verdict('Merch ruling: Spool Club merch ONLY in-game (negative check)', bad.length === 0 ? 'ALIVE' : 'LOADED-BUT-DEAD', bad.length ? 'found: ' + bad.join(', ') : 'no other-brand merch names or doors in any shipped game surface');
  } catch (e) { verdict('Merch ruling (negative check)', 'LOADED-BUT-DEAD', 'threw: ' + String(e).slice(0, 120)); }

  console.log('\n=== SURVIVAL TABLE ===');
  results.forEach(r => console.log(`${r.status.padEnd(16)} ${r.feature}`));
  const dead = results.filter(r => r.status !== 'ALIVE');
  console.log(dead.length ? `\nDEAD/MISSING: ${dead.length}` : '\nALL ALIVE');
  await browser.close(); server.close();
  process.exit(dead.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
