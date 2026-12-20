// explore-v9847.js — map the v9847 flow for store-media captures.
// Serves the repo locally (house method); repo bytes sha256-verified == live spoolclubcars.com.
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const root = path.resolve(__dirname, '../..');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = '/tmp/explore';
fs.mkdirSync(out, { recursive: true });
const PORT = 9851;
const SITE = 'http://127.0.0.1:' + PORT + '/';

async function dump(p, label) {
  const info = await p.evaluate(() => {
    const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; };
    const items = [];
    document.querySelectorAll('button, [data-door], a, [role=button]').forEach(el => {
      if (!vis(el)) return;
      const t = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 55);
      items.push({ id: el.id || '', door: el.getAttribute('data-door') || '', text: t });
    });
    const screens = [];
    document.querySelectorAll('[data-screen]').forEach(el => { if (vis(el)) screens.push(el.getAttribute('data-screen') + '#' + (el.id || '')); });
    return { screens, items: items.slice(0, 42) };
  });
  console.log('=== ' + label + ' ===');
  console.log(JSON.stringify(info).slice(0, 2600));
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(1200);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p.goto(SITE, { waitUntil: 'domcontentloaded' });
    await wait(4000);
    await p.screenshot({ path: out + '/00-entry.png' });
    await dump(p, 'entry');
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); if (eb) eb.click(); });
    await wait(2500);
    await p.screenshot({ path: out + '/01-after-enter.png' });
    await dump(p, 'after-enter');
    await wait(5000);
    await p.screenshot({ path: out + '/02-hub.png' });
    await dump(p, 'hub');
    console.log('pageerrors:', errs.join(' | ') || 'none');
  } finally { await b.close(); s.kill(); }
})().catch(e => { console.error('EXPLORE FAIL', e.message); process.exit(1); });
