// cap-wheels-audit.js — RELENTLESS WHEELS CAMPAIGN unit audit (Dec 26, 2026)
// Renders every roster car through SpoolWheels.drawCar exactly as the strip
// does — parked reference vs 130 MPH settled — at phone scale (car w=380)
// and measures per wheel: spoke-harmonic retention, tire-annulus luminance,
// alpha coverage, disc centre offset + stage (telemetry), and DATA fit error
// measured on the parked sprite. Output: JSON + crops for a shortlist.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26');
fs.mkdirSync(path.join(OUT, 'crops'), { recursive: true });
const SHORTLIST = (process.argv[2] || 'f488,bentley').split(',');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9937, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 160)));
  await page.setViewport({ width: 500, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:9937/', { waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  const result = await page.evaluate(async (SHORTLIST) => {
    const SW = window.SpoolWheels, DATA = SW.DATA;
    const ids = Object.keys(DATA);
    const out = { cars: {}, errors: [] };
    const crops = {};
    function prof(cv, ccx, ccy, R) {
      const g = cv.getContext('2d');
      const S = Math.round(3.2 * R), x0 = Math.round(ccx - S / 2), y0 = Math.round(ccy - S / 2);
      const dd = g.getImageData(Math.max(0, x0), Math.max(0, y0), S, S).data, fcx = ccx - x0, fcy = ccy - y0;
      const bins = new Array(360).fill(0), cnt = new Array(360).fill(0);
      let tireLum = 0, tireN = 0, alphaIn = 0, alphaTot = 0;
      for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
        const dx = px - fcx, dy = py - fcy, d = Math.hypot(dx, dy), o = (py * S + px) * 4;
        const lum = (dd[o] * 299 + dd[o + 1] * 587 + dd[o + 2] * 114) / 1000, al = dd[o + 3];
        if (d <= R * 0.97) { alphaTot++; if (al >= 160) alphaIn++; }
        if (d >= R * 0.88 && d <= R * 0.99) { tireLum += lum; tireN++; }
        if (d < R * 0.45 || d > R * 0.80) continue;
        const b = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 360) % 360;
        bins[b] += lum; cnt[b]++;
      }
      for (let i = 0; i < 360; i++) bins[i] = cnt[i] ? bins[i] / cnt[i] : 0;
      return { bins, tireLum: tireN ? tireLum / tireN : -1, alphaCov: alphaTot ? alphaIn / alphaTot : 0 };
    }
    function harmAmp(bins, k) { let re = 0, im = 0; for (let i = 0; i < 360; i++) { const a = -2 * Math.PI * k * i / 360; re += bins[i] * Math.cos(a); im += bins[i] * Math.sin(a); } return Math.hypot(re, im) / 360; }
    function domHarm(bins) { let bk = 0, ba = 0; for (let k = 2; k <= 16; k++) { const a = harmAmp(bins, k); if (a > ba) { ba = a; bk = k; } } return { k: bk, amp: ba }; }
    for (const id of ids) {
      const e = DATA[id];
      if (!e.w || !e.w.length) { out.cars[id] = { wheels: [], note: 'no fitted wheels' }; continue; }
      const img = new Image();
      const ok = await new Promise(r => { img.onload = () => r(true); img.onerror = () => r(false); img.src = 'art/side/' + id + '.webp'; });
      if (!ok) { out.errors.push(id + ': sprite load failed'); continue; }
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const w = 380, h = Math.round(w * ih / iw), CW = 460, CH = 330, TX = 230, TY = 285;
      // parked reference: sprite alone, same geometry drawCar's parked path uses
      const pc = document.createElement('canvas'); pc.width = CW; pc.height = CH;
      const pg = pc.getContext('2d'); pg.fillStyle = '#232733'; pg.fillRect(0, 0, CW, CH);
      pg.save(); pg.translate(TX, TY); pg.drawImage(img, -w / 2, -h, w, h); pg.restore();
      // speed render: settle 50 frames ramping to 130, then final frame
      const sc = document.createElement('canvas'); sc.width = CW; sc.height = CH;
      const sg = sc.getContext('2d');
      let tele = null;
      for (let f = 0; f < 50; f++) {
        sg.clearRect(0, 0, CW, CH); sg.fillStyle = '#232733'; sg.fillRect(0, 0, CW, CH);
        sg.save(); sg.translate(TX, TY);
        SW.drawCar(sg, { id }, w, h, [0, 0, 1, 1], { mph: 130 * Math.min(1, (f + 1) / 25), dt: 1 / 60, lane: 'audit', slip: 0, tire: { slip: 0.03, transfer: 0.10 }, cls: 'car' }, iw, ih, img);
        sg.restore();
        if (f === 49) tele = window.__wheelMotion;
      }
      const car = { wheels: [] };
      e.w.forEach((wh, idx) => {
        const cx = -w / 2 + wh[0] * w + TX, rx = wh[2] * w, ry0 = wh[3] * h;
        const cy = -h + wh[1] * h + ry0 - rx + TY;
        const tw = tele && tele.wheels ? tele.wheels.find(x => x.i === idx) : null;
        const dx = tw ? tw.dx : 0, dy = tw ? tw.dy : 0;
        const P = prof(pc, cx, cy, rx), S = prof(sc, cx + dx, cy + dy, rx);
        const dh = domHarm(P.bins);
        const ret = dh.amp > 0.5 ? harmAmp(S.bins, dh.k) / dh.amp : null;
        // fit error on parked sprite: ray-cast alpha edge from DATA centre
        const pgx = pc.getContext('2d'), edges = [];
        const full = pgx.getImageData(0, 0, CW, CH).data;
        for (let a = 0; a < 72; a++) {
          const th = a / 72 * 2 * Math.PI, ux = Math.cos(th), uy = Math.sin(th);
          let last = 0;
          for (let r = 2; r < rx * 1.45; r += 1) {
            const px = Math.round(cx + ux * r), py = Math.round(cy + uy * r);
            if (px < 0 || py < 0 || px >= CW || py >= CH) break;
            if (full[(py * CW + px) * 4 + 3] >= 160) last = r;
          }
          edges.push(last);
        }
        const es = [...edges].sort((a, b) => a - b), med = es[Math.floor(es.length / 2)];
        car.wheels.push({
          idx, stage: tw ? tw.stage : -1, om: tw ? tw.om : 0,
          dxR: rx ? +(dx / rx).toFixed(3) : 0, dyR: rx ? +(dy / rx).toFixed(3) : 0,
          retention: ret === null ? null : +ret.toFixed(3), domK: dh.k, parkedAmp: +dh.amp.toFixed(2),
          tireLumParked: +P.tireLum.toFixed(1), tireLumSpeed: +S.tireLum.toFixed(1),
          alphaParked: +P.alphaCov.toFixed(3), alphaSpeed: +S.alphaCov.toFixed(3),
          fitMedR: rx ? +(med / rx).toFixed(3) : 0
        });
      });
      out.cars[id] = car;
      if (SHORTLIST.includes(id)) {
        crops[id + '-parked'] = pc.toDataURL('image/png');
        crops[id + '-speed'] = sc.toDataURL('image/png');
      }
    }
    return { out, crops };
  }, SHORTLIST);
  fs.writeFileSync(path.join(OUT, 'audit-unit.json'), JSON.stringify(result.out, null, 1));
  for (const [k, v] of Object.entries(result.crops)) fs.writeFileSync(path.join(OUT, 'crops', k + '.png'), Buffer.from(v.split(',')[1], 'base64'));
  console.log('errors:', result.out.errors);
  // summary: worst retention, worst alpha drop, biggest offsets
  const rows = [];
  for (const [id, c] of Object.entries(result.out.cars)) c.wheels.forEach(wh => rows.push({ id, ...wh }));
  const byRet = rows.filter(r => r.retention !== null).sort((a, b) => a.retention - b.retention).slice(0, 15);
  console.log('WORST RETENTION:', JSON.stringify(byRet.map(r => `${r.id}#${r.idx} ret=${r.retention} stage=${r.stage} k=${r.domK}`), null, 1));
  const byOff = rows.sort((a, b) => Math.hypot(b.dxR, b.dyR) - Math.hypot(a.dxR, a.dyR)).slice(0, 10);
  console.log('BIGGEST DISC OFFSETS:', JSON.stringify(byOff.map(r => `${r.id}#${r.idx} dx=${r.dxR} dy=${r.dyR}`)));
  const byFit = rows.sort((a, b) => Math.abs(1 - a.fitMedR) - Math.abs(1 - b.fitMedR)).reverse().slice(0, 10);
  console.log('WORST FIT (median edge / R):', JSON.stringify(byFit.map(r => `${r.id}#${r.idx} fit=${r.fitMedR}`)));
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
