// probe-v9897c: CORRECTED wheel captures. The main probe's localStorage
// 'spoolclub_pick' seed is not a key the game reads — every race ran the
// default car (f488 "Zero Lag"). The real selection is the #drag-car
// <select> (probe-v9896's T2/T3 method). This pass selects snowkart,
// lightningbolt and f40 through the select, VERIFYING __spoolP2.state()
// .pick before racing, and captures the frame ring per car.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9897');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const EV = [];
function log(tag, obj) { EV.push({ tag, ...obj }); console.log(tag, JSON.stringify(obj)); }

async function setupPage(browser) {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const base = 'http://127.0.0.1:9919/';
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 99999 }));
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_tutorial_done', '1');
    const owned = ['p996', 'vector', 'f488', 'snowkart', 'lightningbolt', 'f40'];
    localStorage.setItem('spoolclub_owned', JSON.stringify(owned));
    localStorage.setItem('spoolclub_garage', JSON.stringify(owned.map(id => ({ id, day: 1, founding: false }))));
  });
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); const ok = document.getElementById('ws-ok'); if (ok) ok.click(); });
  await sleep(1200);
  return page;
}
const tick = page => page.evaluate(() => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  const cb = window.__spoolCombo ? window.__spoolCombo.state() : null;
  const nd = (() => { const n = document.getElementById('tach-needle'); if (!n) return null; const m = /rotate\((-?[\d.]+)/.exec(n.getAttribute('transform') || ''); return m ? Math.round((parseFloat(m[1]) + 120) / 2.4) : null; })();
  return { phase: st ? st.phase : null, pick: st ? st.pick : null, combo: cb, needle: nd };
}).catch(() => null);
const clickDrag = page => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});

async function selectCar(page, cid) {
  const r = await page.evaluate(cid => {
    const sel = document.getElementById('drag-car');
    if (!sel) return { err: 'no #drag-car select' };
    const has = [...sel.options].some(o => o.value === cid);
    if (!has) return { err: 'car not in select', opts: [...sel.options].map(o => o.value).slice(0, 20) };
    sel.value = cid;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    const st = window.__spoolP2.state();
    return { pick: st.pick, pickName: st.pickName };
  }, cid).catch(e => ({ err: String(e) }));
  await sleep(800);
  return r;
}

async function race(page, prefix) {
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {});
  await sleep(500);
  await clickDrag(page);
  let staged = false, lastShift = 0, idx = 0, lastFrameAt = 0, endPhase = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await tick(page);
    if (!s || !s.phase) { await sleep(30); continue; }
    if (s.phase === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if (s.phase === 'done' || s.phase === 'foul') { endPhase = s.phase; break; }
    if (s.phase === 'greenwait' && s.needle !== null && s.needle >= 74 && s.needle <= 89) await clickDrag(page);
    if (s.phase === 'racing') {
      if (Date.now() - lastFrameAt > 450) { lastFrameAt = Date.now(); const n = String(idx++).padStart(2, '0'); await page.screenshot({ path: path.join(OUT, prefix + '-race-' + n + '.png') }).catch(() => {}); }
      const c = s.combo;
      if (c && c.zone && c.gear < c.shifts && !c.dec) { const now = Date.now(); if (c.pct >= c.zone[0] + 2 && c.pct <= c.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(page); } }
    }
    await sleep(16);
  }
  return { endPhase, frames: idx };
}

async function main() {
  await new Promise(r => server.listen(9919, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  for (const car of ['snowkart', 'lightningbolt', 'f40']) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const page = await setupPage(browser);
      const sel = await selectCar(page, car);
      log('C-select-' + car + '-a' + attempt, sel);
      if (!sel || sel.pick !== car) { await page.close(); continue; }
      const r = await race(page, 'wheels-' + car);
      log('C-race-' + car + '-a' + attempt, r);
      await page.close();
      if (r.endPhase === 'done' && r.frames > 3) break;
    }
  }
  fs.writeFileSync(path.join(OUT, 'evidence-corrected.json'), JSON.stringify(EV, null, 1));
  await browser.close(); server.close();
  console.log('PROBE-V9897C done');
}
main().catch(e => { console.error(e); process.exit(1); });
