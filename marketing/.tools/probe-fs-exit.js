// probe-fs-exit.js — after staging, exit the fullscreen race view and check
// the embedded race view's lane plates for the MPH/name overlap.
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const root = path.resolve(__dirname, '../..');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = '/tmp/fs-probe';
fs.mkdirSync(out, { recursive: true });
const PORT = 9853;
const SITE = 'http://127.0.0.1:' + PORT + '/';

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(1200);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await p.goto(SITE, { waitUntil: 'domcontentloaded' });
    await wait(3500);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); if (eb) eb.click(); });
    await wait(2500);
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const skip = btns.find(x => /^skip$/i.test((x.innerText || '').trim()));
      if (skip) skip.click();
    });
    await wait(600);
    await p.evaluate(() => { const d = document.querySelector('[data-door="race"]'); if (d) d.click(); });
    await wait(1500);
    await p.evaluate(() => { const d = document.getElementById('drag-btn'); if (d) d.click(); });
    await wait(1500);
    const fsState = await p.evaluate(() => ({
      fsExit: !!document.getElementById('fs-exit'),
      bodyCls: document.body.className.slice(0, 120),
    }));
    console.log('after stage:', JSON.stringify(fsState));
    await p.screenshot({ path: out + '/a-fs-staged.png' });
    // exit fullscreen race view
    await p.evaluate(() => { const x = document.getElementById('fs-exit'); if (x) x.click(); });
    await wait(1200);
    await p.screenshot({ path: out + '/b-embedded-staged.png' });
    const st2 = await p.evaluate(() => ({ scrollY: Math.round(window.scrollY), docH: document.documentElement.scrollHeight, vh: window.innerHeight }));
    console.log('embedded state:', JSON.stringify(st2));
  } finally { await b.close(); s.kill(); }
  console.log('FS PROBE DONE');
})().catch(e => { console.error('FS PROBE FAIL', e.message); process.exit(1); });
