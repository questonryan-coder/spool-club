// make-perfect-descent-proof.js — v9851 announcer CLIMB proof montage (owner final word Dec 19, 00:12: rate-down was a slow-motion effect — rejected; the call speeds UP per perfect shift).
// Renders the REAL perfect.mp3 announcer clip through OfflineAudioContext
// at the new descending-law playbackRates for streak 1 / 3 / 5
// (0.955 / 0.865 / 0.78 floor), back to back with 0.35s gaps, gain 0.92
// (the call site's gain), exported as a WAV next to the proof captures.
// Playback-rate only — the clip file and PA/mastering chain are untouched.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9851', 'perfect-climb-proof.wav');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9877;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    const p = await browser.newPage();
    await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    const b64 = await p.evaluate(async () => {
      const resp = await fetch('audio/announcer-kong/perfect.mp3');
      const arr = await resp.arrayBuffer();
      const sr = 44100;
      const dec = new OfflineAudioContext(1, sr, sr);
      const buf = await dec.decodeAudioData(arr.slice(0));
      const rates = [1, 3, 5].map(s => Math.min(1.22, 1.0 + (s - 1) * 0.045)); // streaks 1/3/5 -> 1.00 / 1.09 / 1.18
      const gap = 0.35;
      const total = rates.reduce((a, r) => a + buf.duration / r, 0) + gap * (rates.length - 1) + 0.1;
      const off = new OfflineAudioContext(2, Math.ceil(total * sr), sr);
      let t = 0.05;
      const starts = [];
      for (const r of rates) {
        const src = off.createBufferSource(); src.buffer = buf; src.playbackRate.value = r;
        const g = off.createGain(); g.gain.value = 0.92;
        src.connect(g); g.connect(off.destination);
        src.start(t); starts.push([r, t]);
        t += buf.duration / r + gap;
      }
      const rendered = await off.startRendering();
      // encode WAV (16-bit PCM, interleaved)
      const nCh = rendered.numberOfChannels, n = rendered.length;
      const chans = []; for (let c = 0; c < nCh; c++) chans.push(rendered.getChannelData(c));
      const data = new Int16Array(n * nCh);
      for (let i = 0; i < n; i++) for (let c = 0; c < nCh; c++) { const v = Math.max(-1, Math.min(1, chans[c][i])); data[i * nCh + c] = v < 0 ? v * 0x8000 : v * 0x7FFF; }
      const bytes = new Uint8Array(44 + data.length * 2);
      const dv = new DataView(bytes.buffer);
      const wstr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      wstr(0, 'RIFF'); dv.setUint32(4, 36 + data.length * 2, true); wstr(8, 'WAVEfmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, nCh, true);
      dv.setUint32(24, sr, true); dv.setUint32(28, sr * nCh * 2, true); dv.setUint16(32, nCh * 2, true); dv.setUint16(34, 16, true);
      wstr(36, 'data'); dv.setUint32(40, data.length * 2, true);
      for (let i = 0; i < data.length; i++) dv.setInt16(44 + i * 2, data[i], true);
      let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      return { b64: btoa(bin), starts, clipDur: buf.duration, total };
    });
    fs.writeFileSync(OUT, Buffer.from(b64.b64, 'base64'));
    console.log('clip duration', b64.clipDur.toFixed(3) + 's', '| segments (rate @ start):', b64.starts.map(s => s[0].toFixed(3) + ' @ ' + s[1].toFixed(2) + 's').join(', '), '| total', b64.total.toFixed(2) + 's');
    console.log('wrote', OUT, fs.statSync(OUT).size, 'bytes');
  } finally { await browser.close(); server.close(); }
  console.log('PROOF DONE');
})().catch(e => { console.error('PROOF FAIL', e.message); process.exit(1); });
