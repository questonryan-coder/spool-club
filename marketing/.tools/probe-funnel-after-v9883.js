// probe-funnel-after-v9883.js — AAA Cycle 2 UPDATE verification.
// Drives the shipped v9883 funnel fixes on a fresh profile:
//   1. gate chip visible while the film plays (TAP TO SKIP)
//   2. poster beat renames the chip (TAP TO CONTINUE) — the beat is
//      entered through the gate's own 'ended' handler (the rig's
//      headless shell cannot decode H.264, so the event is dispatched
//      to the shipped listener; everything downstream is real code)
//   3. RACE door lands with STAGE IT in view (zero DOWN flips)
//   4. tutorial's final "Race!" button lands on STAGE IT
//   5. guided path: 5 taps PRESS START -> first control (race-live)
// Captures the cold-entry path at portrait / landscape / TV.
// Writes funnel-probe-after.json with verdicts for the diag gate.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9883');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const verdicts = {};
function verdict(k, pass, ev) { verdicts[k] = { pass: !!pass, evidence: ev }; console.log((pass ? 'PASS ' : 'FAIL ') + k + ' — ' + ev); }

const chipState = () => { const c = document.getElementById('intro-skip'); if (!c) return null; const cs = getComputedStyle(c); return { text: c.textContent.trim(), opacity: +cs.opacity, display: cs.display }; };
const btnView = () => { const b = document.getElementById('drag-btn'); if (!b) return { inView: false, pager: null }; const r = b.getBoundingClientRect(); const st = window.__spoolPages && window.__spoolPages.state ? window.__spoolPages.state() : null; return { inView: r.top >= 0 && r.bottom <= innerHeight && r.height > 0, top: Math.round(r.top), pager: st }; };

async function fresh(browser, vp) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.setViewport(vp);
  await page.goto('http://127.0.0.1:9885/', { waitUntil: 'load' });
  await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
  return { ctx, page };
}
async function enterAndSkip(page) {
  await page.click('#enter-btn'); await sleep(500);
  await page.evaluate(() => { document.getElementById('intro').click(); });
  await sleep(1000);
}
async function skipTut(page) { await page.evaluate(() => { const t = document.getElementById('spool-tut'); const sk = t && t.querySelector('[data-skip]'); if (sk) sk.click(); }); await sleep(300); }

(async () => {
  await new Promise(r => server.listen(9885, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const PHONE = { width: 390, height: 844, deviceScaleFactor: 2 };
  const LAND = { width: 844, height: 390, deviceScaleFactor: 2 };
  const TV = { width: 1920, height: 1080, deviceScaleFactor: 2 };

  // 1: chip during play (portrait)
  {
    const { ctx, page } = await fresh(browser, PHONE);
    await page.click('#enter-btn');
    let chip = null;
    for (let i = 0; i < 8; i++) { chip = await page.evaluate(chipState); if (chip && chip.opacity >= 0.99) break; await sleep(250); }
    await page.screenshot({ path: path.join(OUT, 'after-gate-chip-portrait.png') });
    verdict('GATE CHIP: visible while the film plays, reads TAP TO SKIP', chip && chip.opacity >= 0.99 && /TAP TO SKIP/.test(chip.text), JSON.stringify(chip));
    await ctx.close();
  }

  // 2: poster beat renames the chip. The headless shell has no H.264
  // codec: the shipped film errors out and the gate's own failure chain
  // dismisses it instantly, so the beat is unreachable there. The probe
  // intercepts ONLY the film bytes — a 1.2 s VP8 WebM the shell can
  // decode stands in for intro.mp4 — so play(), the watchdog's progress
  // checks, the natural 'ended' event, showPosterBeat and the chip
  // rename all run as the shipped code. Nothing else is substituted.
  {
    const webm = fs.readFileSync('/tmp/intro-probe.webm');
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
    await page.setRequestInterception(true);
    page.on('request', req => {
      if (req.url().endsWith('/intro.mp4')) req.respond({ status: 200, contentType: 'video/webm', body: webm });
      else req.continue();
    });
    await page.setViewport(PHONE);
    await page.goto('http://127.0.0.1:9885/', { waitUntil: 'load' });
    await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
    await page.click('#enter-btn');
    let posterOn = false;
    for (let i = 0; i < 24; i++) { posterOn = await page.evaluate(() => document.getElementById('intro').classList.contains('poster-on')); if (posterOn) break; await sleep(250); }
    const chip2 = await page.evaluate(chipState);
    await page.screenshot({ path: path.join(OUT, 'after-poster-chip-portrait.png') });
    verdict('POSTER CHIP: beat renames the chip to TAP TO CONTINUE, still visible', posterOn && chip2 && chip2.opacity === 1 && /TAP TO CONTINUE/.test(chip2.text), JSON.stringify({ posterOn, chip: chip2 }));
    await ctx.close();
  }

  // 3: RACE door landing (portrait)
  {
    const { ctx, page } = await fresh(browser, PHONE);
    await enterAndSkip(page); await skipTut(page);
    await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); });
    await sleep(1100);
    const v = await page.evaluate(btnView);
    await page.screenshot({ path: path.join(OUT, 'after-stageit-portrait.png') });
    verdict('RACE DOOR: lands with STAGE IT in view, zero DOWN flips', v.inView, JSON.stringify(v));
    await ctx.close();
  }

  // 4: tutorial Race! landing
  {
    const { ctx, page } = await fresh(browser, PHONE);
    await enterAndSkip(page);
    await page.waitForSelector('#spool-tut', { timeout: 8000 });
    for (let i = 0; i < 2; i++) { await page.evaluate(() => { const t = document.getElementById('spool-tut'); const b = t && [...t.querySelectorAll('button')].find(x => !x.dataset.skip); if (b) b.click(); }); await sleep(350); }
    const label = await page.evaluate(() => { const t = document.getElementById('spool-tut'); const b = t && [...t.querySelectorAll('button')].find(x => !x.dataset.skip); return b ? b.textContent.trim() : null; });
    await page.evaluate(() => { const t = document.getElementById('spool-tut'); const b = t && [...t.querySelectorAll('button')].find(x => !x.dataset.skip); if (b) b.click(); });
    await sleep(1100);
    const v = await page.evaluate(btnView);
    verdict('TUTORIAL: final button reads Race! and lands on STAGE IT', label === 'Race!' && v.inView, JSON.stringify({ label, view: v }));
    await ctx.close();
  }

  // 5: guided path tap count to first control
  {
    const { ctx, page } = await fresh(browser, PHONE);
    let taps = 0;
    await page.click('#enter-btn'); taps++;
    await sleep(500);
    await page.evaluate(() => { document.getElementById('intro').click(); }); taps++;
    await sleep(1000);
    await skipTut(page); taps++; // the Skip tap a stranger owes the overlay
    await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); }); taps++;
    await sleep(1100);
    await page.click('#drag-btn'); taps++;
    await page.waitForFunction(() => document.body.classList.contains('race-live'), { timeout: 15000 });
    verdict('GUIDED PATH: 5 taps from PRESS START to first control (burnout live)', taps === 5, 'taps=' + taps);
    await sleep(600);
    await page.screenshot({ path: path.join(OUT, 'after-staging-portrait.png') });
    await ctx.close();
  }

  // landscape + TV: gate chip + RACE door landing
  for (const [name, vp] of [['landscape', LAND], ['tv', TV]]) {
    const { ctx, page } = await fresh(browser, vp);
    await page.click('#enter-btn'); await sleep(450);
    const chip = await page.evaluate(chipState);
    await page.screenshot({ path: path.join(OUT, 'after-gate-chip-' + name + '.png') });
    await page.evaluate(() => { document.getElementById('intro').click(); });
    await sleep(1000); await skipTut(page);
    await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); });
    await sleep(3000); // the v9883 settle re-assert loop runs up to ~2.7 s on slow art loads
    const v = await page.evaluate(btnView);
    await page.screenshot({ path: path.join(OUT, 'after-stageit-' + name + '.png') });
    verdict('COLD ENTRY ' + name.toUpperCase() + ': chip visible + RACE door lands on STAGE IT', chip && chip.opacity === 1 && v.inView, JSON.stringify({ chip, view: v }));
    await ctx.close();
  }

  await browser.close(); server.close();
  const rec = { built: 'v9883', verdicts };
  fs.writeFileSync(path.join(OUT, 'funnel-probe-after.json'), JSON.stringify(rec, null, 2));
  const fails = Object.entries(verdicts).filter(([, v]) => !v.pass);
  console.log(fails.length ? ('AFTER-PROBE: ' + fails.length + ' FAIL') : 'AFTER-PROBE: ALL PASS');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
