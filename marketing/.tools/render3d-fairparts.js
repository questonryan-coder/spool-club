// Ferris parts renders: node render3d-fairparts.js <plate|legs|wheel|gondola>
// Renders scene3d-fairparts.html far layer tx=0 with the parts flag, output
// masters3d/fair-far-tile0-<parts>.png — same puppeteer route as render3d-venues.js.
// v9924: plate = wheel-free far plate; legs = legs+hub+hub bulb only.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const EXE = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OUT = '/home/hatch/workspace/spool-club-v9845/marketing/masters3d';
const parts = process.argv[2];
if (!['plate', 'legs', 'wheel', 'gondola'].includes(parts)) { console.error('usage: node render3d-fairparts.js <plate|legs|wheel|gondola>'); process.exit(1); }
(async () => {
  const browser = await puppeteer.launch({ executablePath: EXE, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 800, height: 600 });
  await page.goto('file://' + path.join(__dirname, 'scene3d-fairparts.html') + '#layer=far&tx=0&parts=' + parts, { waitUntil: 'load', timeout: 120000 });
  try { await page.waitForFunction('window.__renderDone === true', { timeout: 900000 }); }
  catch (e) { console.log('fairparts', parts, 'TIMEOUT errs=' + JSON.stringify(errs)); await browser.close(); process.exit(1); }
  await new Promise(r => setTimeout(r, 400));
  const el = await page.$('canvas');
  const box = await el.boundingBox();
  await page.setViewport({ width: Math.ceil(box.width), height: Math.ceil(box.height) });
  await new Promise(r => setTimeout(r, 300));
  const out = path.join(OUT, 'fair-far-tile0-' + parts + '.png');
  await el.screenshot({ path: out, omitBackground: true });
  console.log('fairparts', parts, 'shot', Math.ceil(box.width) + 'x' + Math.ceil(box.height), 'errs=' + JSON.stringify(errs));
  await browser.close();
})().catch(e => { console.error('DRIVER FAIL ' + e.message); process.exit(1); });
