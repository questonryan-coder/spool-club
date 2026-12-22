// cap-v9899-orbfang: PROOF SET for the v9899 Orbfang integration ship.
// Direct captures of the running game served from the LOCAL worktree
// (the exact bytes that ship; live md5 re-verified at ship time).
// Cases: pick panel / staging (parked law) / launch / top end / stripe,
// landscape, wavefang (player) vs podroller; garage card clip.
// __wheelMotion telemetry logged per capture (disc count + centers).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9899');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const EV = [];
function log(tag, obj) { const line = { tag, ...(typeof obj === 'object' ? obj : { msg: obj }) }; EV.push(line); console.log(tag, JSON.stringify(obj)); }
const BASE = 'http://127.0.0.1:9932/';

async function setup(browser, vp, seed) {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport(vp);
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await sleep(2600);
  await page.evaluate((s) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_tutorial_done', '1');
    if (s.owned) localStorage.setItem('spoolclub_owned', JSON.stringify(s.owned));
    if (s.owned) localStorage.setItem('spoolclub_garage', JSON.stringify(s.owned.map(id => ({ id, day: 1, founding: false }))));
    if (s.pick) localStorage.setItem('spoolclub_pick', s.pick);
  }, seed || {});
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await sleep(2600);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(500);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } }).catch(() => {});
  await sleep(400);
  return page;
}
const phaseOf = page => page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
const stateOf = page => page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null).catch(() => null);
const comboOf = page => page.evaluate(() => window.__spoolCombo ? window.__spoolCombo.state() : null).catch(() => null);
const wmOf = page => page.evaluate(() => window.__wheelMotion || null).catch(() => null);
const clickDrag = page => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});

async function stageRace(page, rival) {
  await page.evaluate((r) => { if (window.__spoolP2) window.__spoolP2.setRival(r); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }, rival).catch(() => {});
  await sleep(600);
  await clickDrag(page);
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const ph = await phaseOf(page);
    if (ph === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if (ph === 'burnout' || ph === 'tree1' || ph === 'tree2' || ph === 'greenwait') return true;
    if (ph === 'racing') return false;
    await sleep(50);
  }
  return false;
}

async function runRace(page, tag, hooks) {
  await sleep(650);
  await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {});
  await sleep(250);
  if (hooks.staging) { await page.screenshot({ path: path.join(OUT, hooks.staging) }); log('shot-staging', { tag, wm: await wmOf(page) }); }
  const t0 = Date.now(); let lastShift = 0; const fired = {};
  while (Date.now() - t0 < 110000) {
    const s = await stateOf(page); const c = await comboOf(page);
    if (!s) break;
    if (s.phase === 'done' || s.phase === 'foul') { log('race-end', { tag, phase: s.phase, pDoneET: s.pDoneET, rDoneET: s.rDoneET, win: s.win }); break; }
    if (s.phase === 'greenwait' || s.phase === 'tree3') {
      const nd = await page.evaluate(() => { const n = document.getElementById('tach-needle'); if (!n) return null; const m = /rotate\((-?[\d.]+)/.exec(n.getAttribute('transform') || ''); return m ? Math.round((parseFloat(m[1]) + 120) / 2.4) : null; }).catch(() => null);
      if (s.phase === 'greenwait' && nd !== null && nd >= 74 && nd <= 89) await clickDrag(page);
    }
    if (s.phase === 'racing') {
      if (hooks.launch && !fired.launch && s.pMph > 4 && s.pMph < 45) {
        fired.launch = true; await page.screenshot({ path: path.join(OUT, hooks.launch) }); log('shot-launch', { tag, pMph: Math.round(s.pMph), wm: await wmOf(page) });
      }
      if (hooks.topend && !fired.topend && s.pMph >= 150) {
        fired.topend = true; await page.screenshot({ path: path.join(OUT, hooks.topend) }); log('shot-topend', { tag, pMph: Math.round(s.pMph), rMph: Math.round(s.rMph), wm: await wmOf(page) });
      }
      if (hooks.stripe && !fired.stripe) {
        const lead = Math.max(s.pX, s.rX);
        if (lead >= s.dist * 0.96) { fired.stripe = true; await page.screenshot({ path: path.join(OUT, hooks.stripe) }); log('shot-stripe', { tag, pMph: Math.round(s.pMph), wm: await wmOf(page) }); }
      }
      if (c && c.zone && c.gear < c.shifts) {
        const now = Date.now();
        if (c.pct >= c.zone[0] + 2 && c.pct <= c.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(page); }
      }
    }
    await sleep(16);
  }
  return fired;
}

(async () => {
  await new Promise(r => server.listen(9932, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const LAND = { width: 1920, height: 1080, deviceScaleFactor: 1 };

  // Race: Orbfang (player) vs Podroller — landscape.
  // The pick is chosen through the real #drag-car select (there is no
  // spoolclub_pick storage key — seeding one silently races the daily car).
  let page = await setup(browser, LAND, { owned: ['wavefang', 'podroller', 'nitroqueen'] });
  await page.evaluate((r) => { if (window.__spoolP2) window.__spoolP2.setRival(r); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }, 'podroller').catch(() => {});
  await sleep(700);
  await page.evaluate(() => { const s = document.getElementById('drag-car'); if (s) { s.value = 'wavefang'; s.dispatchEvent(new Event('change', { bubbles: true })); } });
  await sleep(500);
  const pk = await page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().pick : null).catch(() => null);
  log('pick-verify', { pick: pk });
  if (pk !== 'wavefang') { console.log('PICK FAILED — aborting race captures'); }
  await sleep(400);
  await page.screenshot({ path: path.join(OUT, 'pick-panel-orbfang.png') });
  log('shot-pick-panel', { tag: 'orbfang-land' });
  if (pk === 'wavefang') {
    await stageRace(page, 'podroller');
    await runRace(page, 'orbfang-land', { staging: 'staging-orbfang-landscape.png', launch: 'launch-orbfang-landscape.png', topend: 'topend-orbfang-landscape.png', stripe: 'finish-orbfang-landscape.png' });
  }
  await page.close();

  // Garage card: fresh page, open garage, clip the Orbfang mini card by data-cid
  page = await setup(browser, LAND, { owned: ['wavefang', 'podroller', 'nitroqueen'] });
  await page.evaluate(() => { const n = document.querySelector('[data-goto="garage"]'); if (n) n.click(); });
  await sleep(1200);
  // the attract/intro overlay can cover the page here — dismiss it (TAP TO SKIP)
  await page.evaluate(() => { const els = [...document.querySelectorAll('*')].filter(e => /TAP TO SKIP/i.test(e.textContent || '') && e.children.length === 0); if (els.length) els[0].click(); }).catch(() => {});
  await sleep(800);
  const card = await page.evaluateHandle(() => document.querySelector('.mini[data-cid="wavefang"]'));
  const el = card && card.asElement ? card.asElement() : null;
  if (el) {
    // element screenshot scrolls the card into view itself (a manual
    // scrollIntoView + clip raced the smooth scroll and clipped background)
    await el.screenshot({ path: path.join(OUT, 'garage-orbfang-card.png') });
    log('garage-card', await page.evaluate(() => { const c = document.querySelector('.mini[data-cid="wavefang"]'); return c ? c.textContent.trim().slice(0, 80) : null; }));
  } else log('garage-card', 'NOT FOUND');
  await page.close();

  fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify(EV, null, 1));
  await browser.close();
  server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
