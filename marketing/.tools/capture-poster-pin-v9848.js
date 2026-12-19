// capture-poster-pin-v9848: pin the attract loop inside the poster slot
// (re-seek on an interval beats screenshot latency) and capture the
// poster card + the mid-fade caption frame.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9848');
const PORT = 9869;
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
  async function pinnedShot(lt, file) {
    await ap.evaluate((t) => { const A = window.__spoolAttract; if (!A) return; A.seek(t); window.__pinT = setInterval(() => { try { A.seek(t); } catch (e) {} }, 80); }, lt);
    await sleep(450);
    const info = await ap.evaluate(() => { const A = window.__spoolAttract; return A ? { beat: A.beat(), idx: A.heroCardAt ? A.heroCardAt(3600) : null } : null; });
    await ap.screenshot({ path: path.join(OUT, file) });
    await ap.evaluate(() => { if (window.__pinT) clearInterval(window.__pinT); });
    console.log(file, JSON.stringify(info));
  }
  await pinnedShot(19650, 'attract-poster-1080p.png');
  await pinnedShot(19275, 'attract-caption-fade-1080p.png');
  await ap.close();
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
