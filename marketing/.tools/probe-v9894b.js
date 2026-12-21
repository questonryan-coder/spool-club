// probe-v9894b: top-up evidence — (A) the decision prompt visible in
// the race-fs view (#drag-msg channel), (B) the streak ladder BANKED
// outcome. Launches are timed by an in-page rAF watcher clicking the
// game's own launch button when the needle is in the band at green —
// the reflexes a phone player has, which cross-process puppeteer
// polling cannot match in this VM. Output: ../proof-v9894.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.PROBE_OUT ? path.resolve(process.env.PROBE_OUT) : path.resolve(__dirname, '../proof-v9894');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const LOG = [];
function log(tag, obj) { const line = { tag, ...(typeof obj === 'object' ? obj : { msg: obj }) }; LOG.push(line); console.log(tag, JSON.stringify(obj)); }

async function setup(browser, vp) {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.setViewport(Object.assign({ deviceScaleFactor: 2, isMobile: true, hasTouch: true }, vp));
  await page.goto('http://127.0.0.1:9911/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9911/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  return page;
}
const phaseOf = page => page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
const comboOf = page => page.evaluate(() => window.__spoolCombo ? window.__spoolCombo.state() : null).catch(() => null);
const clickDrag = page => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});

async function toGreen(page) {
  await clickDrag(page);
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const ph = await phaseOf(page);
    if (ph === 'greenwait' || (ph && ph.startsWith('tree'))) return true;
    if (ph === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if (ph === 'racing') return false;
    await sleep(50);
  }
  return false;
}
async function installLaunch(page, mode) {
  await page.evaluate(m => {
    window.__pl = { mode: m, fired: null };
    const t0 = performance.now();
    const tick = () => {
      if (window.__pl.fired || performance.now() - t0 > 15000) return;
      const tg = window.__treeGeom, nd = document.getElementById('tach-needle');
      let n = null;
      if (nd) { const mm = /rotate\((-?[\d.]+)/.exec(nd.getAttribute('transform') || ''); if (mm) n = (parseFloat(mm[1]) + 120) / 2.4; }
      if (tg && tg.bulbs && tg.bulbs.grn && n !== null && ((m === 'in' && n >= 75 && n <= 90) || (m === 'out' && n >= 20 && n <= 42))) {
        window.__pl.fired = { needle: Math.round(n) };
        const b = document.getElementById('drag-btn'); if (b) b.click();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, mode);
}
async function launched(page) {
  const t1 = Date.now();
  while (Date.now() - t1 < 20000) { const ph = await phaseOf(page); if (ph === 'racing' || ph === 'foul') break; await sleep(40); }
  const pl = await page.evaluate(() => window.__pl).catch(() => null);
  const s = await comboOf(page);
  return { fired: pl ? pl.fired : null, aligned: s ? s.aligned : null, pot: s ? s.pot : null, phase: s ? s.phase : null, runit: s ? s.runit : null };
}
async function drive(page, opts = {}) {
  const shots = (opts.shots || []).map(s => ({ ...s, done: false }));
  let decided = null, missed = false, lastShift = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await comboOf(page);
    if (!s) break;
    if (s.phase !== 'racing') { if (s.phase === 'done' || s.phase === 'foul') break; await sleep(30); continue; }
    for (const sh of shots) {
      if (!sh.done && sh.when(s)) {
        sh.done = true;
        const msg = await page.evaluate(() => { const m = document.getElementById('drag-msg'); return m ? m.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : ''; }).catch(() => '');
        log('shotmsg', { file: sh.file, dragMsg: msg });
        await page.screenshot({ path: path.join(OUT, sh.file) });
        log('shot', { file: sh.file, state: { gear: s.gear, streak: s.streak, pot: s.pot, dec: s.dec, aligned: s.aligned } });
      }
    }
    if (opts.decide && decided === null && s.dec) {
      decided = opts.decide;
      const ok = await page.evaluate(d => window.__spoolCombo.decision(d), opts.decide);
      const after = await comboOf(page);
      log('decision', { dir: opts.decide, ok, after: { pot: after.pot, bank: after.bank, prem: after.prem } });
      continue;
    }
    if (s.zone && s.gear < s.shifts) {
      const now = Date.now();
      if (s.pct >= s.zone[0] + 2 && s.pct <= s.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(page); }
    }
    await sleep(12);
  }
  return { decided, missed };
}
async function dismissInitials(page) {
  for (let i = 0; i < 10; i++) {
    const open = await page.evaluate(() => document.body.classList.contains('initials-open')).catch(() => false);
    if (!open) return;
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => /^skip$/i.test((b.textContent || '').trim())); if (sk) sk.click(); }).catch(() => {});
    await sleep(400);
  }
}
async function waitSlip(page) {
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const done = await page.evaluate(() => document.body.className.includes('race-result')).catch(() => false);
    if (done) break;
    await sleep(150);
  }
  await sleep(500);
  await dismissInitials(page);
  await sleep(300);
  return page.evaluate(() => { const m = document.getElementById('drag-msg'); if (m) m.scrollIntoView({ block: 'start' }); return m ? m.textContent.replace(/\s+/g, ' ').trim() : ''; }).catch(() => '');
}
const coinsOf = page => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('spoolclub_coins')).bal; } catch (e) { return null; } }).catch(() => null);
async function raceOnce(page, opts = {}) {
  await toGreen(page);
  await installLaunch(page, 'in');
  const at = await launched(page);
  await drive(page, opts);
  const slip = await waitSlip(page);
  return { at, slip };
}

(async () => {
  await new Promise(r => server.listen(9911, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const PORTRAIT = { width: 412, height: 915 };

  // ---- A: decision prompt visible in the fs race view
  {
    const page = await setup(browser, PORTRAIT);
    const r = await raceOnce(page, { decide: 'up', shots: [{ file: 'decision-prompt-portrait.png', when: s => s.dec }] });
    log('A-launch', r.at);
    log('A-slip', { combo: (r.slip.match(/SHIFT COMBO[^·]*/) || [''])[0].slice(0, 140) });
    await page.close();
  }
  // ---- B: ladder banked outcome
  {
    const page = await setup(browser, PORTRAIT);
    let banked = false;
    for (let cycle = 1; cycle <= 5 && !banked; cycle++) {
      let offered = false;
      for (let race = 1; race <= 4 && !offered; race++) {
        if (race > 1) { await page.evaluate(() => { const bs = [...document.querySelectorAll('#drag-msg button')]; const rm = bs.find(b => /REMATCH/.test(b.textContent)); if (rm) rm.click(); }); await sleep(800); }
        const r = await raceOnce(page);
        offered = await page.evaluate(() => !!document.getElementById('runit-panel')).catch(() => false);
        log('B-earn', { cycle, race, aligned: r.at.aligned, fired: r.at.fired, offered });
      }
      if (!offered) { log('B', 'no offer this cycle'); continue; }
      if (cycle === 1) await page.screenshot({ path: path.join(OUT, 'slip-ladder-offer.png'), fullPage: true });
      const before = await coinsOf(page);
      await page.evaluate(() => { const b = document.getElementById('runit-run'); if (b) b.click(); });
      await sleep(300);
      await page.evaluate(() => { const f = document.querySelector('#runit-fork [data-fd="4"]'); if (f) f.click(); });
      await sleep(800);
      const r2 = await raceOnce(page);
      log('B-ride', { cycle, launch: r2.at, ladder: (r2.slip.match(/STREAK LADDER[^·]*/) || [''])[0].slice(0, 160) });
      const bankBtn = await page.evaluate(() => { const b = document.getElementById('runit-bank'); return b ? { disabled: b.disabled, text: b.textContent } : null; }).catch(() => null);
      if (bankBtn && !bankBtn.disabled) {
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-grown.png'), fullPage: true });
        await page.evaluate(() => { const b = document.getElementById('runit-bank'); if (b) b.click(); });
        await sleep(400);
        const after = await coinsOf(page);
        const panelText = await page.evaluate(() => { const p = document.getElementById('runit-panel'); return p ? p.textContent.replace(/\s+/g, ' ').trim() : ''; }).catch(() => '');
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-banked.png'), fullPage: true });
        log('B-banked', { cycle, coinsBefore: before, coinsAfter: after, panelText });
        banked = true;
      } else {
        log('B-burned-or-unpaid', { cycle, bankBtn });
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-burned.png'), fullPage: true });
      }
    }
    log('B-result', { banked });
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'evidence-b.json'), JSON.stringify(LOG, null, 1));
  await browser.close(); server.close();
  console.log('PROBE B DONE');
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
