// capture-decksmall-v9848: deck bounds at small effective widths
// (Chromebook scaling / zoom) with the beat-5 foot layout pinned.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9848');
const PORT = 9870;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of [[1024, 576], [800, 450], [1536, 864]]) {
    const ap = await browser.newPage();
    await ap.setViewport({ width: w, height: h });
    await ap.goto(`http://127.0.0.1:${PORT}/?attract=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(3000);
    await ap.evaluate(() => { const A = window.__spoolAttract; if (!A) return; A.seek(19650); window.__pinT = setInterval(() => { try { A.seek(19650); } catch (e) {} }, 80); });
    await sleep(600);
    const m = await ap.evaluate(() => {
      const d = document.getElementById('attract-deck'), f = document.getElementById('attract-foot');
      const dr = d ? d.getBoundingClientRect() : null, fr = f ? f.getBoundingClientRect() : null;
      const cells = d ? [...d.children].map(c => { const r = c.getBoundingClientRect(); return Math.round(r.right); }) : [];
      return { iw: window.innerWidth, deckR: dr ? Math.round(dr.right) : null, deckL: dr ? Math.round(dr.left) : null, footR: fr ? Math.round(fr.right) : null, cellRights: cells };
    });
    console.log(`deck ${w}x${h}:`, JSON.stringify(m), m.deckR <= m.iw ? 'FITS' : 'OVERFLOW');
    if (w === 1024) await ap.screenshot({ path: path.join(OUT, 'attract-deck-1024.png') });
    await ap.evaluate(() => { if (window.__pinT) clearInterval(window.__pinT); });
    await ap.close();
  }
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
