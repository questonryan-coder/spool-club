// capture-store-media-v9847.js — NON-RACE store captures from the live-identical
// v9847 build (repo bytes sha256-verified == spoolclubcars.com).
// Race surfaces are EXCLUDED: the lane-plate MPH/name overlap persists in
// v9847 (evidence in store-media/DEFECT-lane-plate-overlap.md).
// Captures: S1 menu, S4 showroom, S5 bracket, S6 credits parade, S8 daily drop,
// P1 portrait menu (720x1280), P4 landscape menu (1280x720).
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const root = path.resolve(__dirname, '../..');
const wait = ms => new Promise(r => setTimeout(r, ms));
const outDir = path.join(root, 'marketing', 'store-media');
fs.mkdirSync(outDir, { recursive: true });
const burstDir = '/tmp/credits-burst';
fs.mkdirSync(burstDir, { recursive: true });
const PORT = 9854;
const SITE = 'http://127.0.0.1:' + PORT + '/';
const log = [];

async function enterClub(p) {
  await p.goto(SITE, { waitUntil: 'domcontentloaded' });
  await wait(3500);
  await p.evaluate(() => { const eb = document.getElementById('enter-btn'); if (eb) eb.click(); });
  await wait(2800);
  for (let i = 0; i < 8; i++) {
    const c = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const skip = btns.find(x => /^skip$/i.test((x.innerText || '').trim()));
      if (skip) { skip.click(); return 1; }
      const next = btns.find(x => /^next$/i.test((x.innerText || '').trim()));
      if (next) { next.click(); return 1; }
      return 0;
    });
    if (!c) break;
    await wait(500);
  }
  await wait(800);
}

async function door(p, name) {
  await p.evaluate(n => { const d = document.querySelector('[data-door="' + n + '"]'); if (d) d.click(); }, name);
  await wait(1800);
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(1200);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    // ---------- DESKTOP 1920x1080 ----------
    const p = await b.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await enterClub(p);
    await p.screenshot({ path: path.join(outDir, 'S1-menu-desktop-1920x1080.png') });
    log.push('S1 menu captured');
    // garage / showroom
    await door(p, 'garage');
    await p.screenshot({ path: path.join(outDir, 'S4-garage-a-1920x1080.png') });
    const gstate = await p.evaluate(() => {
      const out = [];
      document.querySelectorAll('button').forEach(el => {
        const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        if (r.height > 0 && cs.display !== 'none') out.push((el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40));
      });
      return out.slice(0, 30);
    });
    console.log('GARAGE buttons:', JSON.stringify(gstate));
    // bracket
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await wait(1200);
    await door(p, 'pink');
    await p.screenshot({ path: path.join(outDir, 'S5-bracket-1920x1080.png') });
    log.push('S5 bracket captured');
    // daily drop
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await wait(1200);
    await door(p, 'drop');
    await p.screenshot({ path: path.join(outDir, 'S8-daily-drop-1920x1080.png') });
    log.push('S8 daily drop captured');
    // credits: back to hub, click CREDITS, burst-capture the roll
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await wait(1200);
    await p.evaluate(() => { const c = document.getElementById('hub-credits'); if (c) c.click(); });
    await wait(1500);
    for (let i = 0; i < 22; i++) {
      await p.screenshot({ path: path.join(burstDir, 'c' + String(i).padStart(2, '0') + '.png') });
      await wait(2000);
    }
    log.push('credits burst captured (22 frames / ~44s)');
    console.log('desktop pageerrors:', errs.join(' | ') || 'none');
    await p.close();
    // ---------- PORTRAIT 720x1280 ----------
    const pp = await b.newPage();
    await pp.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await enterClub(pp);
    await pp.screenshot({ path: path.join(outDir, 'P1-menu-portrait-720x1280.png') });
    log.push('P1 portrait menu captured');
    await pp.close();
    // ---------- LANDSCAPE 1280x720 ----------
    const pl = await b.newPage();
    await pl.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await enterClub(pl);
    await pl.screenshot({ path: path.join(outDir, 'P4-menu-landscape-1280x720.png') });
    log.push('P4 landscape menu captured');
    await pl.close();
  } finally { await b.close(); s.kill(); }
  console.log(log.join('\n'));
  console.log('CAPTURE DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
