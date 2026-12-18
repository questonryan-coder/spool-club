// capture-tableau-v9837.js — credits finale tableau verification +
// deliverable captures. For each viewport (412x915 portrait, 915x412
// landscape): open credits from the hub, jump the roll to its natural
// finish (finishCredits), assert the tableau is on, the parade still
// runs, every tableau element sits inside the viewport and the page
// cannot scroll; screenshot the tableau. Then click the ENCORE tag
// and assert the dance opens (the encore path still works). Finally
// record a ~4s landscape screencast of the tableau (fireworks +
// parade in motion) for the owner clip.
// Usage: node capture-tableau-v9837.js
const puppeteer = require('puppeteer-core'); const path = require('path'); const fs = require('fs'); const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const outDir = path.join(root, 'marketing');
const frameDir = path.join(outDir, '.tableau-frames');
let fails = 0;
function ok(name, cond, extra) { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra ? ' ' + extra : '')); if (!cond) fails++; }

async function openTableau(b, vp, label) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:9841/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1500);
  await p.evaluate(() => { const h = document.getElementById('hub-credits'); if (h) h.click(); });
  await wait(1200);
  const mid = await p.evaluate(() => ({ open: window.__spoolPack.open(), tableau: window.__spoolPack.tableau(), parade: window.__spoolPack.parade() }));
  ok(label + ': credits open, tableau not yet on', mid.open === 'spool-credits' && mid.tableau === false && mid.parade.running, JSON.stringify(mid.parade));
  await p.evaluate(() => { window.__spoolPack.finishCredits(); });
  await wait(2100); // fireworks develop, parade rolls
  const st = await p.evaluate(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const out = { open: window.__spoolPack.open(), tableau: window.__spoolPack.tableau(), parade: window.__spoolPack.parade(),
      laneImgs: document.querySelectorAll('#parade-lane img').length,
      docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight,
      carSrc: (document.getElementById('tab-car-img') || {}).src || '', boxes: {} };
    for (const id of ['spool-tableau', 'tab-encore', 'tab-back', 'tab-skip2']) {
      const e = document.getElementById(id); if (!e) { out.boxes[id] = null; continue; }
      const r = e.getBoundingClientRect();
      out.boxes[id] = { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom),
        inside: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1 };
    }
    for (const cls of ['tab-kong', 'tab-mia', 'tab-car', 'tab-lines', 'tab-head']) {
      const e = document.querySelector('.' + cls); if (!e) { out.boxes[cls] = null; continue; }
      const r = e.getBoundingClientRect();
      out.boxes[cls] = { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom),
        inside: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1 };
    }
    return out;
  });
  ok(label + ': tableau on after natural finish', st.tableau === true);
  ok(label + ': parade still running under tableau', st.parade.running && st.laneImgs > 0, 'idx=' + st.parade.idx + ' imgs=' + st.laneImgs);
  ok(label + ': Mia car art set in tableau', /hazardcrx/.test(st.carSrc), st.carSrc.split('/').pop());
  ok(label + ': page cannot scroll', st.docScrollH <= st.docClientH, st.docScrollH + '/' + st.docClientH);
  for (const k of Object.keys(st.boxes)) ok(label + ': ' + k + ' inside viewport', !!(st.boxes[k] && st.boxes[k].inside), JSON.stringify(st.boxes[k]));
  await p.screenshot({ path: path.join(outDir, 'credits-tableau-v9837-' + label + '.png') });
  // encore path: tag -> dance
  await p.evaluate(() => { document.getElementById('tab-encore').click(); });
  await wait(900);
  const enc = await p.evaluate(() => ({ open: window.__spoolPack.open(), tableau: window.__spoolPack.tableau(), track: window.__spoolPack.track() }));
  ok(label + ': ENCORE tag opens the dance', enc.open === 'spool-dance' && enc.tableau === false, JSON.stringify(enc));
  ok(label + ': no page errors', errs.length === 0, errs.join(' | '));
  await p.close();
  return p;
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', '9841', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(800);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  await openTableau(b, [412, 915], 'portrait');
  await openTableau(b, [915, 412], 'landscape');

  // ---- short clip: landscape tableau in motion (CDP screencast) ----
  fs.rmSync(frameDir, { recursive: true, force: true }); fs.mkdirSync(frameDir, { recursive: true });
  const p = await b.newPage();
  await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:9841/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1500);
  await p.evaluate(() => { const h = document.getElementById('hub-credits'); if (h) h.click(); });
  await wait(1000);
  await p.evaluate(() => { window.__spoolPack.finishCredits(); });
  await wait(600);
  const client = await p.createCDPSession();
  let fi = 0;
  client.on('Page.screencastFrame', async ev => {
    fs.writeFileSync(path.join(frameDir, 'f' + String(fi++).padStart(4, '0') + '.jpg'), Buffer.from(ev.data, 'base64'));
    try { await client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (e) {}
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 915, maxHeight: 412, everyNthFrame: 2 });
  await wait(4200);
  await client.send('Page.stopScreencast');
  await wait(300);
  ok('clip: screencast frames captured', fi > 12, fi + ' frames');
  await p.close();
  await b.close(); s.kill();
  console.log(fails ? ('CAPTURE FAILURES: ' + fails) : 'CAPTURE ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
