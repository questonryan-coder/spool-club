// v9892 LIVE verify — real captures from www.spoolclubcars.com (the shipped surface)
const puppeteer = require('/home/hatch/workspace/spool-club-v9845/marketing/.tools/node_modules/puppeteer-core');
const OUT = '/tmp/live-v9892';
require('fs').mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/home/hatch/workspace/spool-club-v9845/marketing/.tools/chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await page.goto('https://www.spoolclubcars.com/', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'p996', day: 1, founding: false }, { id: 'vector', day: 1, founding: false }]));
  });
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);
  await page.screenshot({ path: OUT + '/live-hub.png' });
  const swv = await page.evaluate(async () => { const r = await fetch('sw.js'); const t = await r.text(); const m = t.match(/spoolclub-v\d+/); return m && m[0]; });
  console.log('LIVE SW:', swv);
  await page.evaluate(() => { const s = document.querySelector('#drag-car'); if (s) { s.value = 'p996'; s.dispatchEvent(new Event('change', { bubbles: true })); } });
  await sleep(600);
  await page.click('#drag-btn');
  await sleep(3500);
  await page.screenshot({ path: OUT + '/live-staging.png' });
  const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const st = await page.evaluate(() => window.__spoolP2 ? window.__spoolP2.state() : null).catch(() => null);
    if (st && st.phase === 'racing') { await page.click('#shift-btn').catch(() => {}); await sleep(1400); }
    else if (st && (st.phase === 'finished' || st.phase === 'done')) break;
    else await sleep(700);
  }
  await sleep(1200);
  await page.screenshot({ path: OUT + '/live-finish.png' });
  console.log('pageerrors:', errs.length, errs.slice(0, 3).join(' | '));
  await browser.close();
})().catch(e => { console.error('PROBE FAIL', e.message); process.exit(1); });
