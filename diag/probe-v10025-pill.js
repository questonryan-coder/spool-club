// probe-v10025-pill.js — PIT WALL runtime probe (added Dec 29, 2026 with
// the v10024 verification-sweep assertion): boots the showroom at 412px
// and 360px and measures the name plate on every card. A card is listed
// as wrapped when its name span's rendered height exceeds 1.5x its
// single-line height (font-size x the plate's pinned 1.15 line-height).
// Prints one JSON line: {wrapped412:[ids], wrapped360:[ids]}.
// Usage: node probe-v10025-pill.js <tree-root>
const puppeteer = require('/home/hatch/workspace/refining-campaign-2026-12-27/hidden_files/r2tools/node_modules/puppeteer-core');
const path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const EXE = '/opt/hatch/bin/hatch-chromium-sandbox';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL = 'file://' + path.join(ROOT, 'index.html');

async function boot(browser, w) {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
  await page.setViewport({ width: w, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000);
  await page.evaluate(() => {
    const ids = CARS.map(c => c.id).concat(typeof MONSTERS !== 'undefined' ? MONSTERS.map(c => c.id) : []);
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(ids));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_drag', JSON.stringify({ __dist: '1', __races: 5 }));
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000);
  for (let i = 0; i < 10; i++) {
    const gone = await page.evaluate(() => {
      const it = document.getElementById('intro');
      if (!it || it.hidden || it.offsetParent === null && it.style.display === 'none') return true;
      const eb = document.getElementById('enter-btn'); if (eb) eb.click();
      const sk = [...document.querySelectorAll('button,div')].find(e => /TAP TO SKIP/.test(e.textContent || '') && e.offsetParent !== null);
      if (sk) sk.click();
      const v = it.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} it.dispatchEvent(new Event('click')); }
      return !it || it.hidden;
    }).catch(() => false);
    if (gone) break; await sleep(700);
  }
  await page.evaluate(() => { if (window.__spool360) window.__spool360.open(); });
  await sleep(1200);
  return page;
}

const MEASURE = () => [...document.querySelectorAll('.sr-card')].filter(card => {
  const stage = card.querySelector('.sr-stage'); if (!stage) return false;
  const plate = [...stage.querySelectorAll('span')].find(s => s.style.position === 'absolute' && s.querySelectorAll('span').length === 2);
  if (!plate) return false;
  const nam = plate.querySelectorAll('span')[1];
  const lineH = parseFloat(getComputedStyle(nam).fontSize) * 1.15;
  return nam.getBoundingClientRect().height > lineH * 1.5;
}).map(card => card.getAttribute('data-car'));

(async () => {
  const browser = await puppeteer.launch({ executablePath: EXE, pipe: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  for (const W of [412, 360]) {
    const page = await boot(browser, W);
    out['wrapped' + W] = await page.evaluate(MEASURE);
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(out));
})().catch(e => { console.error('PROBEFAIL', String(e).slice(0, 200)); process.exit(2); });
