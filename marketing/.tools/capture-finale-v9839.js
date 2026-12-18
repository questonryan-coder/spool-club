// capture-finale-v9839.js — credits FINALE one-screen verification:
// for BOTH viewports (412x915 portrait, 915x412 landscape): credits ->
// finishCredits -> finale; assert the page cannot scroll, every
// finale element sits inside the viewport, Mia's bubble is on, the
// parade is rolling in the finale lane, and the bed is running.
// Screenshots land in marketing/ as credits-finale-v9839-<label>.png.
// Usage: node capture-finale-v9839.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));

async function runViewport(b, vp, label) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:9843/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
  await p.evaluate(() => { window.__spoolPack.showCredits(); });
  await wait(1500);
  await p.evaluate(() => { window.__spoolPack.finishCredits(); });
  await wait(2300); // bubble on at +0.9s, parade spawns running
  await p.evaluate(() => window.scrollTo(0, 500)); // prove the page cannot actually scroll
  await wait(300);
  const m = await p.evaluate(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const box = sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), inside: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1 }; };
    return {
      open: window.__spoolPack.open(),
      docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight,
      scrollY: window.scrollY, innerH: H,
      finale: box('#spool-finale'), text: box('.fin-text'), bubble: box('#fin-bubble'),
      encore: box('#fin-encore'), controls: box('.fin-controls'), lane: box('#finale-lane'),
      bubbleOn: document.getElementById('fin-bubble').classList.contains('on'),
      finState: window.__spoolPack.finale(), parade: window.__spoolPack.parade(),
      bed: window.__spoolPack.bed(), laneImgs: document.querySelectorAll('#finale-lane img').length
    };
  });
  const shot = path.join(root, 'marketing', 'credits-finale-v9839-' + label + '.png');
  await p.screenshot({ path: shot });
  console.log('FINALE', label, JSON.stringify(m), 'errors:', JSON.stringify(errs), 'shot:', shot);
  await p.close();
  return { m, errs };
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', '9843', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(800);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const a = await runViewport(b, [412, 915], 'portrait');
  const c = await runViewport(b, [915, 412], 'landscape');
  await b.close(); s.kill();
  const bad = [];
  for (const [label, r] of [['portrait', a], ['landscape', c]]) {
    if (r.m.open !== 'spool-finale') bad.push(label + ': finale not open');
    if (r.m.docScrollH > r.m.docClientH || r.m.scrollY !== 0) bad.push(label + ': page scrolls');
    for (const k of ['text', 'bubble', 'encore', 'controls', 'lane']) if (!r.m[k] || !r.m[k].inside) bad.push(label + ': ' + k + ' outside viewport ' + JSON.stringify(r.m[k]));
    if (!r.m.bubbleOn) bad.push(label + ': bubble not on');
    if (!r.m.parade.running) bad.push(label + ': parade not running');
    if (!r.m.bed.on) bad.push(label + ': bed not running');
    if (r.errs.length) bad.push(label + ': pageerrors ' + r.errs.join(';'));
  }
  if (bad.length) { console.error('FINALE FIT FAILURES:\n' + bad.join('\n')); process.exit(1); }
  console.log('FINALE FIT: ALL CLEAN both orientations');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
