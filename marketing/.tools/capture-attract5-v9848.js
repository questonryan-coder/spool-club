// capture-attract5-v9848: beat-5 poster frame, mid-fade caption, deck
// bounds AT BEAT 5, and the Mystery Drop unrevealed state (fresh profile).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9848');
const PORT = 9868;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const ap = await browser.newPage();
  await ap.setViewport({ width: 1920, height: 1080 });
  await ap.goto(`http://127.0.0.1:${PORT}/?attract=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(3500);
  // poster card mid-dwell: beat5 starts ~16015, poster slot 19350..20017
  await ap.evaluate(() => { const A = window.__spoolAttract; if (A) A.seek(19650); });
  await sleep(250);
  const st1 = await ap.evaluate(() => { const A = window.__spoolAttract; return A ? { beat: A.beat(), state: A.state() } : null; });
  await ap.screenshot({ path: path.join(OUT, 'attract-poster-1080p.png') });
  const m = await ap.evaluate(() => {
    const f = document.getElementById('attract-foot'), d = document.getElementById('attract-deck');
    const fr = f ? f.getBoundingClientRect() : null, dr = d ? d.getBoundingClientRect() : null;
    return { iw: window.innerWidth, beat: document.querySelector('#attract') ? document.querySelector('#attract').dataset.beat : null, footR: fr ? Math.round(fr.right) : null, deckR: dr ? Math.round(dr.right) : null, deckL: dr ? Math.round(dr.left) : null };
  });
  console.log('poster state', JSON.stringify(st1), 'deck@beat5', JSON.stringify(m));
  // mid-fade into the poster card (~19275)
  await ap.evaluate(() => { const A = window.__spoolAttract; if (A) A.seek(19280); });
  await sleep(120);
  await ap.screenshot({ path: path.join(OUT, 'attract-caption-fade-1080p.png') });
  await ap.close();
  // mystery drop: fresh profile, no seed — drop unrevealed
  const fp = await browser.newPage();
  await fp.setViewport({ width: 1920, height: 1080 });
  await fp.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  await fp.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await fp.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
  await fp.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('drop', true); });
  await sleep(1200);
  const myst = await fp.evaluate(() => { const elx = document.querySelector('.myst-art'); return elx ? { found: true, text: elx.textContent.replace(/\s+/g, ' ').slice(0, 80) } : { found: false }; });
  console.log('mystery', JSON.stringify(myst));
  await fp.screenshot({ path: path.join(OUT, 'drop-mystery-1080p.png') });
  await fp.close();
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
