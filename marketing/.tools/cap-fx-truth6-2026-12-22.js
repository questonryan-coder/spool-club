// cap-fx-truth6-2026-12-22.js — SPOOL EFFECTS TRUTH PASS captures.
// Lesson of truth4/truth5 vs probe2: compositor screenshots + repeated
// scrollIntoView during a race leave the canvas showing its staging
// vignette; probe2's undisturbed run rendered the true race scene.
// truth6 therefore never screenshots and never scrolls during a race:
// it grabs the canvas bitmap directly (canvas.toDataURL) at the target
// moments, driven by __spoolP2 state readbacks. HUD state at each grab
// is recorded in the diag (the frames are the pure race scene).
// Env: FX_ROOT FX_OUT FX_PICK FX_RIVAL FX_PORT FX_TAG FX_TOP FX_BUDGET(s)
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = process.env.FX_ROOT, OUT = process.env.FX_OUT;
const PICK = process.env.FX_PICK || 'supra', RIVAL = process.env.FX_RIVAL || 'nissanz';
const PORT = +(process.env.FX_PORT || 9927), TAG = process.env.FX_TAG || 'run';
const TOP = +(process.env.FX_TOP || 100), BUDGET = +(process.env.FX_BUDGET || 200);
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const readState = () => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  return st ? { phase: st.phase, mph: Math.round(st.pMph || 0), gear: st.pGear, pick: st.pick,
    exh: window.__comicCover ? window.__comicCover.fxExhaust : null } : null;
};
const grabCanvas = () => {
  const c = document.getElementById('drag-canvas');
  return c ? c.toDataURL('image/png') : null;
};
const diag = { tag: TAG, pick: PICK, rival: RIVAL, top: TOP, shots: {}, errors: [] };
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => diag.errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: +(process.env.FX_W || 1280), height: +(process.env.FX_H || 420), deviceScaleFactor: +(process.env.FX_DSF || 1) });
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log(TAG, 'goto warn', e.message));
  for (let i = 0; i < 40; i++) { const ok = await page.evaluate(() => !!window.__spoolP2).catch(() => false); if (ok) break; await sleep(1500); }
  await page.evaluate((PK, RV) => {
    const owned = [PK, RV, 'supra', 'nissanz', 'z32', 'r34', 'crushking', 'superkart', 'stackrig', 'chromerig', 'nitromonster', 'nitroqueen', 'crxdrag', 'roadster2', 'stoolracer'];
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 99999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(owned));
    localStorage.setItem('spoolclub_garage', JSON.stringify(owned.map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', PK);
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_tutorial_done', '1');
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, PICK, RIVAL).catch(() => {});
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log(TAG, 'reload warn', e.message));
  for (let i = 0; i < 40; i++) { const ok = await page.evaluate(() => !!window.__spoolP2).catch(() => false); if (ok) break; await sleep(1500); }
  await sleep(1500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); }).catch(() => {});
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } }).catch(() => {});
  await sleep(800);
  for (let i = 0; i < 16; i++) {
    const cur = await page.evaluate((PK, RV) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === PK) && sel.value !== PK) { sel.value = PK; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2 && window.__spoolP2.setRival) { try { window.__spoolP2.setRival(RV); } catch (e) {} }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick : null;
    }, PICK, RIVAL).catch(() => null);
    if (cur === PICK) break;
    await sleep(400);
  }
  // position the canvas once, before the race — never scroll again
  await page.evaluate(() => { const c = document.getElementById('drag-canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
  await sleep(800);
  const crypto = require('crypto');
  const hashOf = b64 => crypto.createHash('md5').update(b64 || '').digest('hex');
  let stagingHash = null;
  async function grab(name) {
    const s = await page.evaluate(readState).catch(() => null);
    let url = await page.evaluate(grabCanvas).catch(() => null);
    // wake-and-regrab: if a racing grab returns the staging bitmap, the
    // renderer is parked (seen intermittently in this rig) — scroll the
    // canvas into view once, settle, and grab again.
    if (url && stagingHash && hashOf(url.split(',')[1]) === stagingHash && s && s.phase === 'racing') {
      await page.evaluate(() => { const c = document.getElementById('drag-canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
      await sleep(800);
      const url2 = await page.evaluate(grabCanvas).catch(() => null);
      if (url2) { url = url2; diag['woke_' + name] = true; }
    }
    if (url) {
      let b64 = url.split(',')[1];
      if (Buffer.from(b64, 'base64').length < 8000) { // blank/never-painted bitmap — wait and grab again
        await sleep(700);
        const url3 = await page.evaluate(grabCanvas).catch(() => null);
        if (url3) b64 = url3.split(',')[1];
      }
      if (name === 'staging') stagingHash = hashOf(b64);
      fs.writeFileSync(path.join(OUT, TAG + '-' + name + '.png'), Buffer.from(b64, 'base64'));
    }
    diag.shots[name] = s;
    console.log(TAG, name, JSON.stringify(s && { phase: s.phase, mph: s.mph, gear: s.gear, exh: s.exh }));
  }
  const got = {};
  const t0 = Date.now();
  let nos = false, lastGear = 0, lastClick = 0;
  const CLICKALL = process.env.FX_CLICKALL === '1'; // older builds: the launch is a button click in the tree/green phases too
  while (Date.now() - t0 < BUDGET * 1000) {
    const s = await page.evaluate(readState).catch(() => null);
    if (!s) { await sleep(200); continue; }
    if (s.phase === 'done' && got.launch) break;
    if (!got.staging && (s.phase === 'burnout' || (s.phase && s.phase.indexOf('tree') === 0) || s.phase === 'greenwait')) { got.staging = true; await grab('staging'); }
    if (s.phase === 'burnout' || s.phase === 'idle') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    else if (CLICKALL && s.phase !== 'racing' && s.phase !== 'done' && Date.now() - lastClick > 250) {
      lastClick = Date.now();
      await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    }
    if (s.phase === 'racing') {
      if (!got.launch && s.mph >= 4 && s.mph <= 30) { got.launch = true; await grab('launch'); }
      if (s.gear > lastGear && lastGear >= 1 && !got.shift) { got.shift = true; await grab('shift'); }
      if (s.gear) lastGear = s.gear;
      if (!nos && s.mph > 55 && s.mph < 95) { nos = true; await page.evaluate(() => { const b = document.getElementById('nos-btn'); if (b) b.click(); }).catch(() => {}); }
      if (!got.check && s.mph >= 45) { got.check = true; await grab('check'); }
      if (!got.top && s.mph >= TOP) { got.top = true; await grab('topend'); }
      const lbl = await page.evaluate(() => { const b = document.getElementById('drag-btn'); return b ? b.textContent : ''; }).catch(() => '');
      if (/SHIFT/i.test(lbl || '')) await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    }
    await sleep(110);
  }
  diag.got = got;
  fs.writeFileSync(path.join(OUT, TAG + '-diag.json'), JSON.stringify(diag, null, 1));
  await browser.close(); server.close();
  console.log(TAG, 'DONE', JSON.stringify(got));
})().catch(e => { console.error('FAIL', e.message); try { fs.writeFileSync(path.join(OUT, TAG + '-diag.json'), JSON.stringify(diag, null, 1)); } catch (_) {} process.exit(1); });
