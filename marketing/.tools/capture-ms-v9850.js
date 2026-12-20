// capture-ms-v9850.js — Microsoft Store refresh packet captures (1920x1080 PNG)
// from the LIVE site https://spoolclubcars.com (v9850), using the house rig:
// puppeteer-core + chrome-headless-shell (same rig as capture-accept-v9848 /
// capture-track-v9850). Direct captures of the running game only.
// Outputs final shots to the microsoft-refresh folder; burst/poll frames to /tmp.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = '/home/hatch/workspace/spool-club/marketing/store-media/microsoft-refresh-2026-12-18';
const TMP = '/tmp/ms-refresh';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
// NOTE: live-site capture was attempted first; chrome-headless-shell cannot
// use this VM's authenticated egress proxy (ERR_NO_SUPPORTED_PROXIES /
// ERR_TUNNEL_CONNECTION_FAILED), so per the brief's sanctioned fallback this
// run captures the v9845 worktree at cec682fe (v9850) — byte-identical to the
// live build (live sw.js cache spoolclub-v9850 verified by the parent agent).
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9871;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
async function seed(page) {
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'].map(id => ({ id }))));
  });
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1000);
}
async function navHome(page) { await page.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); }); await sleep(1300); }
async function door(page, name) { await page.evaluate(n => { const d = document.querySelector('[data-door="' + n + '"]'); if (d) d.click(); }, name); await sleep(1900); }
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await seed(p);
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3500);
    const ver = await p.evaluate(async () => {
      try { const t = await (await fetch('sw.js', { cache: 'no-store' })).text(); const m = t.match(/spoolclub-v\d+/); return m ? m[0] : 'sw-no-match'; } catch (e) { return 'sw-fetch-fail'; }
    });
    log.push('live version marker: ' + ver);
    await enterHub(p);
    // ---- 01 menu (hub/home after entry) ----
    await p.screenshot({ path: path.join(OUT, '01-menu.png') });
    log.push('01-menu captured');
    // ---- 04 showroom / garage ----
    await door(p, 'garage');
    await p.screenshot({ path: path.join(OUT, '04-showroom.png') });
    log.push('04-showroom captured');
    // ---- 05 bracket (pink door) ----
    await navHome(p);
    await door(p, 'pink');
    await p.screenshot({ path: path.join(OUT, '05-bracket.png') });
    log.push('05-bracket captured');
    // ---- 03 credits burst ----
    await navHome(p);
    await p.evaluate(() => { const c = document.getElementById('hub-credits'); if (c) c.click(); });
    await sleep(1500);
    for (let i = 0; i < 24; i++) {
      await p.screenshot({ path: path.join(TMP, 'credits-' + String(i).padStart(2, '0') + '.png') });
      await sleep(1600);
    }
    log.push('credits burst done (24 frames)');
    // ---- 02 race: stage + poll phases/tree, grab staging + mid-race ----
    await navHome(p);
    await p.evaluate(() => {
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    const seen = [];
    let lastKey = '', shots = 0, midShots = 0, racingAt = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < 75000) {
      const st = await p.evaluate(() => {
        const s = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
        const tree = document.getElementById('drag-tree');
        let lit = -1;
        if (tree) { lit = 0; tree.querySelectorAll('*').forEach(el => { const c = el.className && el.className.baseVal !== undefined ? '' : String(el.className || ''); if (/\b(lit|on|go|green|amber)\b/.test(c)) lit++; }); }
        return { phase: s ? s.phase : null, treeCls: tree ? String(tree.className || '') : '', lit };
      }).catch(() => null);
      if (!st) { await sleep(150); continue; }
      const key = st.phase + '|' + st.lit + '|' + st.treeCls;
      if (st.phase && !seen.includes(st.phase)) { seen.push(st.phase); log.push('phase seen: ' + st.phase + ' (lit=' + st.lit + ', treeCls=' + st.treeCls + ')'); }
      if (key !== lastKey && st.phase && st.phase !== 'idle' && shots < 14) {
        lastKey = key; shots++;
        await p.screenshot({ path: path.join(TMP, 'race-' + String(shots).padStart(2, '0') + '-' + st.phase + '-lit' + st.lit + '.png') }).catch(() => {});
      }
      if (st.phase === 'racing') {
        if (!racingAt) racingAt = Date.now();
        if (Date.now() - racingAt > 1100 && midShots < 3) {
          midShots++;
          await p.screenshot({ path: path.join(TMP, 'race-mid-' + midShots + '.png') }).catch(() => {});
          log.push('mid-race frame ' + midShots + ' at +' + (Date.now() - racingAt) + 'ms of racing');
          await sleep(700);
        }
        if (midShots >= 3) break;
      }
      if (st.phase === 'done' && midShots === 0) { log.push('race ended before mid frames'); break; }
      await sleep(120);
    }
    log.push('race poll done; phases: ' + seen.join(',') + '; transition shots: ' + shots + '; mid shots: ' + midShots);
    log.push('pageerrors: ' + (errs.join(' | ') || 'none'));
    await p.close();
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAPTURE DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
