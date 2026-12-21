// probe-v9892-ui: credits roll safe zone + copyright block, finale
// card, CHALLENGER pill geometry vs the coin chip, CONTINUE card.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });

(async () => {
  await new Promise(r => server.listen(9894, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9894/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9894/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);

  /* ---- CHALLENGER pill geometry ---- */
  const pill = await page.evaluate(() => {
    const t = document.getElementById('p2join-toggle');
    if (!t) return { missing: true };
    const r = t.getBoundingClientRect();
    const cs = getComputedStyle(t);
    // find nearby top-right elements (coin chip etc.) that could collide
    const near = [];
    document.querySelectorAll('body *').forEach(el => {
      const b = el.getBoundingClientRect();
      if (b.width > 0 && b.top < 90 && b.right > innerWidth - 190 && el !== t && !t.contains(el)) {
        near.push({ tag: el.tagName, id: el.id || '', cls: (el.className || '').toString().slice(0, 30), txt: (el.textContent || '').trim().slice(0, 22), x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) });
      }
    });
    return { text: t.textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
             right: Math.round(innerWidth - r.right), scrollW: t.scrollWidth, clientW: t.clientWidth,
             font: cs.fontSize, whiteSpace: cs.whiteSpace, near: near.slice(0, 10) };
  });
  console.log('PILL:', JSON.stringify(pill, null, 1));
  await page.screenshot({ path: path.join(OUT, 'hub-pill.png') });

  /* ---- credits ---- */
  const opened = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button, a, [role=button]')];
    const b = btns.find(x => /^\s*CREDITS\s*$/i.test(x.textContent || ''));
    if (b) { b.click(); return true; }
    return false;
  });
  console.log('credits opened:', opened);
  await sleep(1200);
  const hasCredits = await page.evaluate(() => !!document.getElementById('spool-credits'));
  console.log('credits overlay present:', hasCredits);
  if (hasCredits) {
    await sleep(2500);
    await page.screenshot({ path: path.join(OUT, 'credits-early.png') });
    await page.evaluate(() => { const r = document.querySelector('#spool-credits .roll'); const a = r && r.getAnimations()[0]; if (a) a.currentTime = 30000; });
    await sleep(450);
    await page.screenshot({ path: path.join(OUT, 'credits-mid.png') });
    await page.evaluate(() => { const r = document.querySelector('#spool-credits .roll'); const a = r && r.getAnimations()[0]; if (a) a.currentTime = 54500; });
    await sleep(450);
    const copyPos = await page.evaluate(() => {
      const els = [...document.querySelectorAll('#spool-credits .r-copy')];
      return els.map(e => { const b = e.getBoundingClientRect(); return { txt: e.textContent.slice(0, 40), y: Math.round(b.y), h: Math.round(b.height), visible: b.bottom > 0 && b.top < innerHeight }; });
    });
    console.log('COPY LINES at 54.5s:', JSON.stringify(copyPos));
    await page.screenshot({ path: path.join(OUT, 'credits-copy.png') });
    await page.evaluate(() => { const r = document.querySelector('#spool-credits .roll'); const a = r && r.getAnimations()[0]; if (a) a.currentTime = 59900; });
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, 'credits-finale.png') });
  }
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
