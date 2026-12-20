// probe-race-v9847.js — learn the v9847 race flow: stage a race, drive with a
// key pattern, burst-capture frames + state logs to /tmp/race-probe/.
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const root = path.resolve(__dirname, '../..');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = '/tmp/race-probe';
fs.mkdirSync(out, { recursive: true });
const PORT = 9852;
const SITE = 'http://127.0.0.1:' + PORT + '/';

async function state(p, label) {
  const s = await p.evaluate(() => {
    const txt = [];
    document.querySelectorAll('[data-screen]').forEach(el => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      if (r.height > 0 && cs.display !== 'none') txt.push(el.getAttribute('data-screen') + '#' + (el.id || ''));
    });
    const deck = [];
    document.querySelectorAll('button').forEach(el => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      if (r.height > 0 && cs.display !== 'none' && r.top > window.innerHeight * 0.55) deck.push((el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 30));
    });
    return { screens: txt, deckLow: deck.slice(0, 12), scrollY: Math.round(window.scrollY), vh: window.innerHeight };
  }).catch(() => null);
  console.log(label, JSON.stringify(s));
  return s;
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(1200);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 120)));
    await p.goto(SITE, { waitUntil: 'domcontentloaded' });
    await wait(3500);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); if (eb) eb.click(); });
    await wait(3000);
    // dismiss coach marks: click Skip if present, else Next through
    for (let i = 0; i < 6; i++) {
      const clicked = await p.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const skip = btns.find(x => /^skip$/i.test((x.innerText || '').trim()));
        if (skip) { skip.click(); return 'skip'; }
        const next = btns.find(x => /^next$/i.test((x.innerText || '').trim()));
        if (next) { next.click(); return 'next'; }
        return null;
      });
      if (!clicked) break;
      await wait(600);
    }
    await state(p, 'hub');
    // RACE door
    await p.evaluate(() => { const d = document.querySelector('[data-door="race"]'); if (d) d.click(); });
    await wait(1800);
    await state(p, 'race-screen');
    await p.screenshot({ path: out + '/r0-select.png' });
    // STAGE IT
    await p.evaluate(() => { const d = document.getElementById('drag-btn'); if (d) d.click(); });
    await wait(1200);
    await state(p, 'staged');
    await p.screenshot({ path: out + '/r1-staged.png' });
    // drive: burst frames; hold ArrowUp (throttle), Shift taps for gears, Space for nitrous
    const t0 = Date.now();
    let shiftAt = [2600, 3900, 5100, 6200, 7300, 8400];
    let nitroDone = false;
    await p.keyboard.down('ArrowUp');
    let frame = 0;
    while (Date.now() - t0 < 16000) {
      const el = Date.now() - t0;
      if (shiftAt.length && el >= shiftAt[0]) { shiftAt.shift(); await p.keyboard.press('Shift'); }
      if (!nitroDone && el > 4500) { nitroDone = true; await p.keyboard.press(' '); }
      if (frame % 2 === 0) await p.screenshot({ path: out + '/f' + String(frame).padStart(2, '0') + '-' + el + 'ms.png' });
      frame++;
      await wait(350);
    }
    await p.keyboard.up('ArrowUp');
    await state(p, 'after-race');
    await p.screenshot({ path: out + '/r9-result.png' });
    await wait(3000);
    await p.screenshot({ path: out + '/r10-result-late.png' });
    await state(p, 'final');
  } finally { await b.close(); s.kill(); }
  console.log('PROBE DONE');
})().catch(e => { console.error('PROBE FAIL', e.message); process.exit(1); });
