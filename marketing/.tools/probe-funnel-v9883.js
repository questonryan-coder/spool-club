// probe-funnel-v9883.js — AAA Cycle 2 ANALYZE instrument.
// Walks the cold-visitor path on a fresh profile, twice:
//   A) STRANGER — presses PRESS START, never clicks again until the hub
//      appears on its own (video + poster beat run their full course).
//   B) KNOWING  — presses PRESS START, then clicks the gate once during
//      playback (the dismiss path the code already supports).
// Then, on the stranger path, continues: tutorial state, RACE door,
// STAGE IT, and stamps the moment the first race control is live
// (body.race-live + drag-btn). Records a JSON verdict file + captures.
// Usage: node probe-funnel-v9883.js <outdir>
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '../proof-v9883');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const R = { built: 'v9882', paths: {} };

async function freshPage(browser, vp) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.setViewport(vp);
  return { ctx, page };
}
const introState = () => {
  const el = document.getElementById('intro');
  const vid = document.getElementById('intro-video');
  const poster = document.getElementById('intro-poster');
  // any visible text inside the gate that tells the visitor they can skip?
  let skipText = null;
  if (el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) { if (/skip|tap to (skip|continue|enter)/i.test(n.textContent) && n.parentElement && n.parentElement.offsetParent !== null) { skipText = n.textContent.trim().slice(0, 60); break; } }
  }
  return {
    gone: !el || el.classList.contains('gone') || el.style.display === 'none',
    playing: !!(el && el.classList.contains('playing')),
    posterOn: !!(poster && poster.classList.contains('on')),
    vidT: vid ? +vid.currentTime.toFixed(2) : null,
    vidDur: vid && vid.duration ? +vid.duration.toFixed(2) : null,
    vidReady: vid ? vid.readyState : null,
    vidPaused: vid ? vid.paused : null,
    skipText
  };
};

(async () => {
  await new Promise(r => server.listen(9883, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const PHONE = { width: 390, height: 844, deviceScaleFactor: 2 };

  // ---------- PATH A: STRANGER ----------
  {
    const { ctx, page } = await freshPage(browser, PHONE);
    const t0 = Date.now();
    await page.goto('http://127.0.0.1:9883/', { waitUntil: 'load' });
    await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
    const tIntro = Date.now() - t0;
    await sleep(600);
    await page.screenshot({ path: path.join(OUT, 'before-intro-portrait.png') });
    const pre = await page.evaluate(introState);
    await page.click('#enter-btn');
    const tEnter = Date.now() - t0;
    await sleep(1500);
    const mid = await page.evaluate(introState);
    await page.screenshot({ path: path.join(OUT, 'before-video-playing-portrait.png') });
    // wait for the gate to dismiss itself (video end -> poster beat -> hub)
    let tPoster = null, tHub = null;
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
      const s = await page.evaluate(introState);
      if (s.posterOn && tPoster === null) { tPoster = Date.now() - t0; await page.screenshot({ path: path.join(OUT, 'before-poster-portrait.png') }); }
      if (s.gone) { tHub = Date.now() - t0; break; }
      await sleep(200);
    }
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, 'before-hub-portrait.png') });
    const census = await page.evaluate(() => {
      const hub = document.getElementById('hub-sec');
      const vis = el => !!el && el.offsetParent !== null;
      const doors = [...document.querySelectorAll('.hub-door')].filter(vis).map(d => d.getAttribute('data-door'));
      const stripe = [...hub.querySelectorAll('a[href*="buy.stripe.com"]')].filter(vis).length;
      const dollar = [...hub.querySelectorAll('*')].filter(el => vis(el) && el.children.length === 0 && /\$\s?\d/.test(el.textContent)).map(el => el.textContent.trim().slice(0, 40)).slice(0, 6);
      const stats = (document.getElementById('hub-stats') || {}).textContent || '';
      const hint = (document.querySelector('.hub-hint') || {}).textContent || '';
      const tut = document.getElementById('spool-tut');
      return { doors, stripeLinksOnHub: stripe, dollarTextsOnHub: dollar, hubStats: stats.replace(/\s+/g, ' ').trim().slice(0, 120), hubHint: hint.trim(), tutorialPresent: !!tut, tutorialText: tut ? tut.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : null };
    });
    // continue to first control: dismiss tutorial if present, RACE door, STAGE IT
    let taps = 1; // PRESS START
    if (census.tutorialPresent) { await page.evaluate(() => { const t = document.getElementById('spool-tut'); const sk = t && t.querySelector('[data-skip]'); if (sk) sk.click(); }); taps++; await sleep(300); }
    await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); });
    taps++;
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, 'before-deck-portrait.png') });
    await page.waitForSelector('#drag-btn', { visible: true, timeout: 10000 });
    await page.click('#drag-btn');
    taps++;
    await page.waitForFunction(() => document.body.classList.contains('race-live'), { timeout: 15000 });
    const tControl = Date.now() - t0;
    await sleep(700);
    await page.screenshot({ path: path.join(OUT, 'before-staging-portrait.png') });
    R.paths.stranger = { tIntroMs: tIntro, tEnterMs: tEnter, vidMid: mid, tPosterMs: tPoster, tHubMs: tHub, census, tapsToFirstControl: taps, tFirstControlMs: tControl };
    await ctx.close();
  }

  // ---------- PATH B: KNOWING (click-dismiss during playback) ----------
  {
    const { ctx, page } = await freshPage(browser, PHONE);
    const t0 = Date.now();
    await page.goto('http://127.0.0.1:9883/', { waitUntil: 'load' });
    await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
    await page.click('#enter-btn');
    await sleep(800);
    const mid = await page.evaluate(introState);
    await page.evaluate(() => { document.getElementById('intro').click(); });
    await sleep(900);
    const after = await page.evaluate(introState);
    R.paths.knowing = { vidMid: mid, tHubMs: after.gone ? (Date.now() - t0) : null, goneAfterOneClick: after.gone };
    await ctx.close();
  }

  await browser.close();
  server.close();
  fs.writeFileSync(path.join(OUT, 'funnel-probe-before.json'), JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 2));
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
