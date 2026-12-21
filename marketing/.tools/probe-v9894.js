// probe-v9894 (v2): AAA RUN-ORDER ITEM 1 evidence — the SHIFT COMBO,
// the BANK IT / RUN IT decision (with on-screen visibility measured),
// the STREAK LADDER (win -> RUN IT + fork -> ride -> win -> BANK), the
// REV/GREEN ALIGNMENT (needle timed to the tree's own green bulb via
// __treeGeom, zone read off the game's launchPerfect verdict), and the
// lost-streak outcome. Cars: p996 "Fried Egg" vs vector "Cockpit".
// Output: ../proof-v9894 (+ evidence.json).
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
  await page.goto('http://127.0.0.1:9908/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9908/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  const who = await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); const st = window.__spoolP2.state(); return { pick: st.pick, pickName: st.pickName, rival: st.rival, rivalName: st.rivalName }; }).catch(() => null);
  log('setup', who || {});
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
    if (ph === 'greenwait' || ph === 'tree1' || ph === 'tree2' || ph === 'tree3') return true;
    if (ph === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if (ph === 'racing') return false;
    await sleep(50);
  }
  return false;
}
// Launch timed to the tree's own green bulb; needle read off the tach.
// 'in': click while the needle is inside the launch band [71,92] for the
// Fried Egg (measured off #drag-zone: left 71, width 21) — target the
// middle with latency margin. 'out': click low (bogged, soft launch).
async function launch(page, mode) {
  const t0 = Date.now(); let grnAt = 0;
  while (Date.now() - t0 < 30000) {
    const s = await page.evaluate(() => {
      const nd = document.getElementById('tach-needle');
      let pct = null;
      if (nd) { const m = /rotate\((-?[\d.]+)/.exec(nd.getAttribute('transform') || ''); if (m) pct = Math.round((parseFloat(m[1]) + 120) / 2.4); }
      const tg = window.__treeGeom;
      return { needle: pct, grn: !!(tg && tg.bulbs && tg.bulbs.grn) };
    }).catch(() => null);
    if (s && s.grn) {
      if (!grnAt) grnAt = Date.now();
      const n = s.needle;
      if (n !== null && ((mode === 'in' && n >= 74 && n <= 89) || (mode === 'out' && n >= 20 && n <= 42))) { await clickDrag(page); break; }
      if (Date.now() - grnAt > 5000) { await clickDrag(page); break; }
    }
    await sleep(8);
  }
  const t1 = Date.now();
  while (Date.now() - t1 < 8000) { const ph = await phaseOf(page); if (ph === 'racing' || ph === 'foul') break; await sleep(40); }
  return comboOf(page);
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
        if (sh.measure) {
          const meas = await page.evaluate(() => {
            const R = id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), display: cs.display, visibility: cs.visibility, text: (e.textContent || '').slice(0, 90) }; };
            return { vh: window.innerHeight, decBar: R('dec-bar'), meter: R('drag-meter'), msg: R('drag-msg'), bank: R('dec-bank'), run: R('dec-run') };
          }).catch(() => null);
          log('visibility', meas || {});
        }
        await page.screenshot({ path: path.join(OUT, sh.file) });
        log('shot', { file: sh.file, state: { gear: s.gear, streak: s.streak, pot: s.pot, bank: s.bank, prem: s.prem, dec: s.dec, aligned: s.aligned } });
      }
    }
    if (opts.decide && decided === null && s.dec) {
      decided = opts.decide;
      const ok = await page.evaluate(d => window.__spoolCombo.decision(d), opts.decide);
      const after = await comboOf(page);
      log('decision', { dir: opts.decide, ok, after: { pot: after.pot, bank: after.bank, prem: after.prem, dec: after.dec } });
      continue;
    }
    if (opts.missAfterDecision && decided && !missed) {
      if (s.lost > 0) { missed = true; log('miss-landed', { lost: s.lost, pot: s.pot, gear: s.gear }); }
      await sleep(25); continue;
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
    if (!open) return true;
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => /^skip$/i.test((b.textContent || '').trim())); if (sk) sk.click(); }).catch(() => {});
    await sleep(400);
  }
  return false;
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

(async () => {
  await new Promise(r => server.listen(9908, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const PORTRAIT = { width: 412, height: 915 }, LAND = { width: 915, height: 412 };

  // ---- S1: aligned launch starts the streak (pot seeded at 1); streak builds
  for (let att = 1; att <= 3; att++) {
    const page = await setup(browser, PORTRAIT);
    await toGreen(page);
    const at = await launch(page, 'in');
    log('S1-launch', { att, aligned: at.aligned, pot: at.pot, phase: at.phase });
    if (at.aligned && at.phase === 'racing') {
      await drive(page, { shots: [{ file: 'streak-building-portrait.png', when: s => s.streak >= 2 && s.gear >= 2 }] });
      const slip = await waitSlip(page);
      log('S1-slip', { hasComboLine: /SHIFT COMBO/.test(slip), hasLaunchLink: /LAUNCH PERFECT/.test(slip), slip: slip.slice(0, 600) });
      await page.screenshot({ path: path.join(OUT, 'slip-aligned-chain-portrait.png'), fullPage: true });
      await page.close();
      break;
    }
    await page.close();
    if (att === 3) log('S1', 'aligned launch not landed in 3 attempts');
  }
  // ---- S2: decision moment (visibility measured) + BANK IT — portrait, landscape
  for (const [vp, tag] of [[PORTRAIT, 'portrait'], [LAND, 'landscape']]) {
    const page = await setup(browser, vp);
    await toGreen(page);
    const at = await launch(page, 'in');
    log('S2-launch-' + tag, { aligned: at.aligned, pot: at.pot, phase: at.phase });
    const r = await drive(page, { decide: 'up', shots: [{ file: 'decision-moment-' + tag + '.png', measure: true, when: s => s.dec }] });
    const slip = await waitSlip(page);
    await page.screenshot({ path: path.join(OUT, 'slip-banked-' + tag + '.png'), fullPage: true });
    log('S2-slip-' + tag, { decided: r.decided, comboLine: (slip.match(/SHIFT COMBO[^·]*/) || [''])[0].slice(0, 160), slip: slip.slice(0, 500) });
    await page.close();
  }
  // ---- S3: RUN IT premium, then the pot dies on a redline miss
  {
    const page = await setup(browser, PORTRAIT);
    await toGreen(page);
    const at = await launch(page, 'in');
    log('S3-launch', { aligned: at.aligned, pot: at.pot, phase: at.phase });
    const r = await drive(page, { decide: 'down', missAfterDecision: true });
    const slip = await waitSlip(page);
    await page.screenshot({ path: path.join(OUT, 'slip-lost-streak-portrait.png'), fullPage: true });
    log('S3-slip', { decided: r.decided, missed: r.missed, potDied: /pot died on a miss/.test(slip), slip: slip.slice(0, 500) });
    await page.close();
  }
  // ---- S4: soft launch — revs out of zone at green, no streak, clean race
  {
    const page = await setup(browser, PORTRAIT);
    await toGreen(page);
    const at = await launch(page, 'out');
    log('S4-launch', { aligned: at.aligned, pot: at.pot, phase: at.phase });
    await drive(page, {});
    const slip = await waitSlip(page);
    await page.screenshot({ path: path.join(OUT, 'slip-soft-launch-portrait.png'), fullPage: true });
    log('S4-slip', { launchLinkAbsent: !/LAUNCH PERFECT/.test(slip), slip: slip.slice(0, 500) });
    await page.close();
  }
  // ---- S5: the ladder — win, RUN IT + fork, ride the next race, win, BANK
  {
    const page = await setup(browser, PORTRAIT);
    let banked = false, burned = false;
    for (let attempt = 1; attempt <= 2 && !banked; attempt++) {
      let offered = false;
      for (let race = 1; race <= 4 && !offered; race++) {
        if (race > 1) { await page.evaluate(() => { const bs = [...document.querySelectorAll('#drag-msg button')]; const rm = bs.find(b => /REMATCH/.test(b.textContent)); if (rm) rm.click(); }); await sleep(800); }
        await toGreen(page);
        const at = await launch(page, 'in');
        await drive(page, {});
        await waitSlip(page);
        offered = await page.evaluate(() => !!document.getElementById('runit-panel')).catch(() => false);
        log('S5-race1', { attempt, race, aligned: at.aligned, offered });
      }
      if (!offered) { log('S5', 'no ladder offer after 4 races'); break; }
      await page.screenshot({ path: path.join(OUT, 'slip-ladder-offer.png'), fullPage: true });
      const before = await coinsOf(page);
      await page.evaluate(() => { const b = document.getElementById('runit-run'); if (b) b.click(); });
      await sleep(300);
      await page.evaluate(() => { const f = document.querySelector('#runit-fork [data-fd="4"]'); if (f) f.click(); });
      await sleep(800);
      await toGreen(page);
      const at2 = await launch(page, 'in');
      log('S5-race2-launch', { aligned: at2.aligned, riding: at2.runit.riding, pot: at2.runit.pot, streak: at2.runit.streak });
      await drive(page, {});
      const slip2 = await waitSlip(page);
      const hasPanel = await page.evaluate(() => { const b = document.getElementById('runit-bank'); return b ? { disabled: b.disabled, text: b.textContent } : null; }).catch(() => null);
      log('S5-race2-slip', { ladderLine: (slip2.match(/STREAK LADDER[^·]*/) || [''])[0].slice(0, 160), bankBtn: hasPanel });
      if (hasPanel && !hasPanel.disabled) {
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-grown.png'), fullPage: true });
        await page.evaluate(() => { const b = document.getElementById('runit-bank'); if (b) b.click(); });
        await sleep(400);
        const after = await coinsOf(page);
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-banked.png'), fullPage: true });
        log('S5-banked', { coinsBefore: before, coinsAfter: after });
        banked = true;
      } else {
        burned = /BURNED/.test(slip2);
        await page.screenshot({ path: path.join(OUT, 'slip-ladder-burned.png'), fullPage: true });
        log('S5-race2-not-won', { burned });
      }
    }
    log('S5-result', { banked, burned });
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify(LOG, null, 1));
  await browser.close(); server.close();
  console.log('PROBE DONE');
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
