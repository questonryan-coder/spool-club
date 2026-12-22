// probe-v9897: SHIP PROOFS for the v9897 pass —
//  D DEC-BAR: drive a real race (desktop 1920x1080, real player path) to a
//     live Streak Ladder decision in the race-fs popout; sample #dec-bar
//     computed display + capture the frame. PASS = computed flex, h>0.
//     (decprobe method from ~/workspace/spool-test-crew/, pointed at the
//     worktree's current code instead of the rig copy.)
//  W WHEELS: for f488 (owner's doubled-wheel class), snowkart and
//     lightningbolt (wheels off), f40 (spot-check class): stage a race and
//     capture staging / launch / top-end frames.
// Output: ../proof-v9897 (evidence.json + shots).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.PROBE_OUT ? path.resolve(process.env.PROBE_OUT) : path.resolve(__dirname, '../proof-v9897');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const LOG = [];
function log(tag, obj) { const line = { tag, ...(typeof obj === 'object' ? obj : { msg: obj }) }; LOG.push(line); console.log(tag, JSON.stringify(obj)); fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify(LOG, null, 1)); }

async function setupPage(browser, pick) {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const base = 'http://127.0.0.1:9917/';
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(pick => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 99999 }));
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_tutorial_done', '1');
    const owned = ['p996', 'vector', 'f488', 'snowkart', 'lightningbolt', 'f40'];
    localStorage.setItem('spoolclub_owned', JSON.stringify(owned));
    localStorage.setItem('spoolclub_garage', JSON.stringify(owned.map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', pick);
  }, pick);
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 });
  await sleep(1500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); const ok = document.getElementById('ws-ok'); if (ok) ok.click(); });
  await sleep(1200);
  return page;
}

const tick = page => page.evaluate(() => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  const cb = window.__spoolCombo ? window.__spoolCombo.state() : null;
  const bar = document.querySelector('#dec-bar');
  let barInfo = null;
  if (bar) { const cs = getComputedStyle(bar); const r = bar.getBoundingClientRect(); barInfo = { inline: bar.style.display || '', computed: cs.display, h: Math.round(r.height), w: Math.round(r.width), y: Math.round(r.y), bankTxt: (document.getElementById('dec-bank') || {}).textContent || '', runTxt: (document.getElementById('dec-run') || {}).textContent || '' }; }
  const nd = (() => { const n = document.getElementById('tach-needle'); if (!n) return null; const m = /rotate\((-?[\d.]+)/.exec(n.getAttribute('transform') || ''); return m ? Math.round((parseFloat(m[1]) + 120) / 2.4) : null; })();
  return { phase: st ? st.phase : null, combo: cb, bar: barInfo, needle: nd, fs: document.body.classList.contains('race-fs'), fsEl: !!document.fullscreenElement };
}).catch(() => null);
const clickDrag = page => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});

// Drive one race; hooks: onDecision(s) (returns true to stop), frameCb(name) for wheel frames.
async function runRace(page, opts) {
  const { onDecision, frames } = opts || {};
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {});
  await sleep(500);
  await clickDrag(page);
  let staged = false, lastShift = 0, greenAt = 0, frameIdx = 0, lastFrameAt = 0, stagingShot = false;
  const t0 = Date.now();
  const res = { decSeen: false, endPhase: null };
  while (Date.now() - t0 < 120000) {
    const s = await tick(page);
    if (!s || !s.phase) { await sleep(30); continue; }
    if (s.phase === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if ((s.phase === 'tree' || s.phase === 'staging') && staged && !stagingShot && frames) { stagingShot = true; await page.screenshot({ path: path.join(OUT, frames + '-staging.png') }).catch(() => {}); }
    if (s.phase === 'done' || s.phase === 'foul') { res.endPhase = s.phase; break; }
    if (s.phase === 'greenwait' && s.needle !== null && s.needle >= 74 && s.needle <= 89) await clickDrag(page);
    if (s.phase === 'racing') {
      if (!greenAt) greenAt = Date.now();
      if (frames && Date.now() - lastFrameAt > 450) { lastFrameAt = Date.now(); const n = String(frameIdx++).padStart(2, '0'); await page.screenshot({ path: path.join(OUT, frames + '-race-' + n + '.png') }).catch(() => {}); }
      const c = s.combo;
      if (c && c.dec) {
        res.decSeen = true; res.decSample = { combo: c, bar: s.bar, fs: s.fs, fsEl: s.fsEl };
        if (onDecision) { const stop = await onDecision(s, page); if (stop) break; }
      }
      if (c && c.zone && c.gear < c.shifts && !c.dec) {
        const now = Date.now();
        if (c.pct >= c.zone[0] + 2 && c.pct <= c.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(page); }
      }
    }
    await sleep(16);
  }
  res.frames = frameIdx;
  return res;
}

async function main() {
  await new Promise(r => server.listen(9917, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });

  // ---- D: dec-bar proof (p996, the decprobe's car) ----
  {
    const page = await setupPage(browser, 'p996');
    let shotTaken = false;
    const r = await runRace(page, { onDecision: async (s, pg) => {
      if (!shotTaken) { shotTaken = true; await sleep(120); await pg.screenshot({ path: path.join(OUT, 'dec-bar-popout-decision.png') }); return true; }
      return false;
    }});
    const b = r.decSample && r.decSample.bar;
    log('D-decbar', { decSeen: r.decSeen, endPhase: r.endPhase, sample: r.decSample || null, verdict: (b && b.computed === 'flex' && b.h > 0) ? 'PASS — bar paints in popout (computed flex, h>0)' : 'FAIL — bar not painted at decision' });
    await page.close();
  }

  // ---- W: wheel frames ----
  for (const car of ['f488', 'snowkart', 'lightningbolt', 'f40']) {
    const page = await setupPage(browser, car);
    const r = await runRace(page, { frames: 'wheels-' + car });
    log('W-' + car, { endPhase: r.endPhase, raceFrames: r.frames });
    await page.close();
  }

  await browser.close(); server.close();
  console.log('PROBE-V9897 done');
}
main().catch(e => { console.error(e); process.exit(1); });
