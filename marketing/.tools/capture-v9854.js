// capture-v9854.js — v9854 FULL P2 CLIENT proof.
// Serves the worktree locally (byte-identical build) and drives the REAL
// join.html client code through a SIMULATED host transport installed at
// the window.SpoolJoinTransport seam after page load (join() reads the
// factory at call time): welcome -> state snapshots -> result all flow
// through the client's own handlers, profile save, garage, canvas race
// view and standings. This is a simulation at the transport seam — it
// is NOT a real two-device test (that remains the owner's).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.OUT || '/tmp/v9854-cap';
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9875;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const log = [];
  try {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(String(e).slice(0, 140)));
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(`http://127.0.0.1:${PORT}/join.html`, { waitUntil: 'load', timeout: 60000 });
    await sleep(1200);
    await page.evaluate(() => {
      window.__fakeInputs = [];
      window.SpoolJoinTransport = function (code, onMsg, onStatus) {
        let t0 = 0, timer = null, resultSent = false;
        setTimeout(() => onStatus('joined'), 60);
        function state() {
          const t = (Date.now() - t0) / 1000;
          const racing = t >= 2, rt = Math.max(0, t - 2);
          const pX = racing ? Math.min(402.34, rt * 41) : 0, rX = racing ? Math.min(402.34, rt * 44) : 0;
          const done = pX >= 402.34 && rX >= 402.34;
          onMsg('state', { phase: done ? 'done' : (t < 1 ? 'burnout' : (t < 2 ? 'greenwait' : 'racing')), simT: rt, room: code, pick: 'supra', pickName: 'Toyota Supra', rival: 'r34', rivalName: 'Nissan Skyline GT-R', dist: 402.34, distLab: '1/4 MILE', pX, pV: racing ? 41 : 0, pMph: Math.round(racing ? 92 + rt * 4 : 0), pGear: racing ? 2 : 0, pLaunched: racing, pDoneET: done ? 10.92 : -1, rX, rV: racing ? 44 : 0, rMph: Math.round(racing ? 98 + rt * 4 : 0), rGear: racing ? 2 : 0, rLaunched: racing, rDoneET: done ? 10.61 : -1, win: done ? false : null, free: true });
          if (done && !resultSent) { resultSent = true; setTimeout(() => onMsg('result', { resultId: code + '-1-sim', room: code, at: Date.now(), p2Won: true, hostCar: 'supra', hostCarName: 'Toyota Supra', p2Car: 'r34', p2CarName: 'Nissan Skyline GT-R', pET: 10.92, rET: 10.61, pMph: 124, rMph: 127 }), 250); }
        }
        return { broadcast: function (ev, p) { window.__fakeInputs.push({ ev, kind: p && p.kind, car: p && p.car }); if (ev === 'hello') setTimeout(() => { onMsg('welcome', { free: true, token: 'SIMTOK01' }); t0 = Date.now(); timer = setInterval(state, 200); }, 120); }, close: function () { if (timer) clearInterval(timer); } };
      };
      document.getElementById('room').value = 'TEST';
      document.getElementById('name').value = 'PLAYER 2';
      document.getElementById('joinbtn').click();
    });
    await sleep(1000);
    await page.screenshot({ path: path.join(OUT, 'local-p2-club.png') });
    log.push('club captured; app hidden=' + await page.evaluate(() => document.getElementById('app').hidden));
    await page.evaluate(() => document.querySelector('[data-tab="garage"]').click());
    await sleep(1800);
    await page.screenshot({ path: path.join(OUT, 'local-p2-garage.png') });
    log.push('garage cards=' + await page.evaluate(() => document.querySelectorAll('.car-card').length));
    await page.evaluate(() => { const b = document.querySelector('[data-pick="gto3000"]'); if (b) b.click(); });
    await sleep(400);
    await page.evaluate(() => document.querySelector('[data-tab="race"]').click());
    await sleep(3600);
    await page.screenshot({ path: path.join(OUT, 'local-p2-race-live.png') });
    log.push('race phase=' + await page.evaluate(() => document.getElementById('race-phase').textContent));
    await sleep(6500);
    await page.evaluate(() => document.querySelector('[data-tab="records"]').click());
    await sleep(500);
    await page.screenshot({ path: path.join(OUT, 'local-p2-records.png') });
    const fin = await page.evaluate(() => ({ inputs: window.__fakeInputs, profile: document.getElementById('profile-pill').textContent, historyRows: document.querySelectorAll('#history tbody tr').length }));
    log.push('sim inputs: ' + JSON.stringify(fin.inputs));
    log.push('profile after sim result: ' + fin.profile + '; history rows=' + fin.historyRows);
    log.push('pageerrors: ' + (errs.slice(0, 4).join(' | ') || 'none'));
    await page.close();
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAP9854 DONE');
})().catch(e => { console.error('CAP9854 FAIL', e.message); process.exit(1); });
