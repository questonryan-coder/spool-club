// diag-r5-pan.js — diagnose Round 5 rig pan/drag delivery (harness only).
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9961;
const BASE = 'http://127.0.0.1:' + PORT;
const { CARS, MONSTERS } = new Function(fs.readFileSync(path.join(ROOT, 'cars.js'), 'utf8') + ';return {CARS:CARS,MONSTERS:MONSTERS};')();
const ALL = CARS.concat(MONSTERS);
const idxOf = id => ALL.findIndex(c => c.id === id);

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
  await sleep(600);

  for (const id of ['phantom', 'chromerig']) {
    const i = idxOf(id);
    console.log('==== ' + id + ' (index ' + i + ') ====');
    await page.evaluate(i => window.__spool360.setCar(i), i);
    // poll stage rect until stable
    let prev = '', stableAt = 0;
    for (let t = 0; t < 20; t++) {
      const r = await page.evaluate(i => { const cd = window.__spool360.cards()[i]; return cd.stage.x.toFixed(0) + ',' + cd.stage.y.toFixed(0); }, i);
      if (r === prev) { stableAt = t; break; }
      prev = r; await sleep(250);
    }
    console.log('stage stable after ~' + (stableAt * 250) + 'ms at', prev);
    await page.evaluate(i => window.__spool360.zoomTo(i, 999, 0.5, 0.5), i);
    await sleep(200);
    let dump = await page.evaluate(i => { const S = window.__spool360; const cd = S.cards()[i]; const zs = S.zoomState(i); const img = document.querySelectorAll('.sr-img')[i]; const cs = getComputedStyle(img); return { zs, bbox: cd.bbox, stage: cd.stage, transition: cs.transition, transform: cs.transform }; }, i);
    console.log('after zoomTo:', JSON.stringify(dump));
    // instrument pointer events on the stage
    await page.evaluate(i => {
      const st = document.querySelectorAll('.sr-stage')[i];
      window.__pm = { n: 0, lastX: null, lastY: null, downs: 0, type: null };
      st.addEventListener('pointermove', e => { window.__pm.n++; window.__pm.lastX = e.clientX; window.__pm.lastY = e.clientY; window.__pm.type = e.pointerType; }, true);
      st.addEventListener('pointerdown', e => { window.__pm.downs++; window.__pm.type = e.pointerType; }, true);
    }, i);
    const cx = dump.stage.x + dump.stage.w / 2, cy = dump.stage.y + dump.stage.h / 2;
    console.log('drag from', cx.toFixed(0), cy.toFixed(0), 'by -3000,0 in 40 steps');
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 3000, cy, { steps: 40 });
    await page.mouse.up();
    await sleep(200);
    dump = await page.evaluate(i => { const S = window.__spool360; const cd = S.cards()[i]; return { zs: S.zoomState(i), bbox: cd.bbox, stage: cd.stage, pm: window.__pm }; }, i);
    console.log('after drag-left:', JSON.stringify(dump));
    await page.evaluate(i => window.__spool360.resetZoom(i), i);
    await sleep(150);
  }
  await browser.close();
  server.close();
  process.exit(0);
})().catch(e => { console.error('DIAG FAILED', e); process.exit(1); });
