// record-credits-v9839.js — records the FULL v9839 credits sequence
// end-to-end via CDP screencast: credits roll (60s, natural finish —
// skipping never reaches the finale) with the strip ENGINE BED under
// it from the first second and the ROARING fleet parade -> FINALE
// scene (composed backdrop, credits text left, parade still rolling
// along the bottom, Mia's bubble, bed eased down; held ~13s) ->
// BACK TO CLUB -> hub. The bed + roars live on the sfx AudioContext;
// the tap arms just before showCredits and records the FIRST
// context created after that (the sfx one) at its destination via
// a connect() patch installed before page scripts run, recorded
// with MediaRecorder in-page, and muxed in at its start offset.
// Usage: node record-credits-v9839.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn, execFileSync, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const frameDir = '/tmp/credits-rec';
const outMp4 = path.join(root, 'marketing', 'credits-full-sequence-v9839.mp4');

(async () => {
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });
  const s = spawn('python3', ['-m', 'http.server', '9841', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(800);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));

  // --- audio tap: subclass AudioContext; EVERY context gets a
  // MediaStreamDestination tap (via the connect() patch) and its own
  // MediaRecorder from construction. The sfx context is created early
  // (pointerdown unlock in setup), long before the credits — so we
  // record all candidates and pick the parade-roar one by level
  // analysis after the run, aligning by each recorder's start time.
  await p.evaluateOnNewDocument(() => {
    try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {}
    window.__tap = { recs: [] };
    try {
      const OrigAC = window.AudioContext || window.webkitAudioContext;
      if (OrigAC) {
        const tapped = new WeakSet();
        const origConnect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (dest) {
          const r = origConnect.apply(this, arguments);
          try {
            if (dest && dest instanceof AudioDestinationNode && dest.context && dest.context.__tapDest && !tapped.has(this)) {
              tapped.add(this);
              origConnect.call(this, dest.context.__tapDest);
            }
          } catch (e) {}
          return r;
        };
        window.AudioContext = class extends OrigAC {
          constructor() {
            super();
            try {
              this.__tapDest = this.createMediaStreamDestination();
              if (window.MediaRecorder) {
                const mr = new MediaRecorder(this.__tapDest.stream);
                const rec = { chunks: [], mime: mr.mimeType || 'audio/webm', startedAt: Date.now(), mr };
                mr.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
                mr.start(250);
                window.__tap.recs.push(rec);
              }
            } catch (e) {}
          }
        };
      }
    } catch (e) {}
  });

  const cdp = await p.createCDPSession();
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

  await p.goto('http://127.0.0.1:9841/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
  console.log('setup done, pack =', await p.evaluate(() => !!window.__spoolPack));

  // --- screencast ---
  const frames = [];
  let fi = 0;
  cdp.on('Page.screencastFrame', async ev => {
    const f = path.join(frameDir, 'f' + String(fi).padStart(5, '0') + '.jpg');
    fs.writeFileSync(f, Buffer.from(ev.data, 'base64'));
    frames.push({ f, t: ev.metadata.timestamp });
    fi++;
    try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (e) {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 78, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  const t0 = Date.now();
  let sawFinale = false, sawCredits = false, tFinale = 0, clickedHome = false;
  const tCredits = Date.now();
  await p.evaluate(() => { window.__spoolPack.showCredits(); });
  console.log('credits rolling…');
  while (Date.now() - t0 < 240000) {
    const open = await p.evaluate(() => window.__spoolPack.open()).catch(() => 'err');
    if (open === 'spool-credits') sawCredits = true;
    if (open === 'spool-finale' && !sawFinale) { sawFinale = true; tFinale = Date.now(); console.log('FINALE at +' + ((tFinale - t0) / 1000).toFixed(1) + 's'); }
    if (sawFinale && !clickedHome && Date.now() - tFinale > 13000) {
      clickedHome = true;
      await p.evaluate(() => { const h = document.getElementById('fin-home'); if (h) h.click(); });
      console.log('finale held 13s -> BACK TO CLUB');
    }
    if (sawFinale && open === null) { console.log('sequence complete at +' + ((Date.now() - t0) / 1000).toFixed(1) + 's'); break; }
    await wait(200);
  }
  console.log('timing: credits@' + ((tCredits - t0) / 1000).toFixed(2) + 's finale@' + ((tFinale - t0) / 1000).toFixed(2) + 's (video timeline)');
  const tapRecs = await p.evaluate(async () => {
    const out = [];
    try {
      for (const rec of window.__tap.recs) { try { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); } catch (e) {} }
      await new Promise(r => setTimeout(r, 500));
      for (const rec of window.__tap.recs) {
        if (!rec.chunks.length) { out.push({ startedAt: rec.startedAt, dataUrl: '' }); continue; }
        const blob = new Blob(rec.chunks, { type: rec.mime || 'audio/webm' });
        const dataUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
        out.push({ startedAt: rec.startedAt, dataUrl });
      }
    } catch (e) {}
    return out;
  }).catch(() => []);
  await wait(1200); // tail: hub settles
  await cdp.send('Page.stopScreencast').catch(() => {});
  console.log('frames:', frames.length, 'sawCredits:', sawCredits, 'sawFinale:', sawFinale, 'tapRecs:', tapRecs.length, 'pageerrors:', errs);

  // --- pull every tapped context recording out of the page ---
  const cands = [];
  tapRecs.forEach((rec, i) => {
    if (!rec.dataUrl) return;
    const f = '/tmp/credits-rec/cand' + i + '.webm';
    fs.writeFileSync(f, Buffer.from(String(rec.dataUrl).split(',')[1], 'base64'));
    if (fs.statSync(f).size > 4000) cands.push({ f, startedAt: rec.startedAt });
  });
  console.log('audio candidates:', cands.map(c => c.f + '@' + c.startedAt).join(' '));

  await b.close(); s.kill();
  if (!frames.length) { console.error('NO FRAMES'); process.exit(1); }

  // --- assemble video from screencast frames (real per-frame timing) ---
  const list = frames.map((fr, i) => {
    const next = frames[i + 1];
    const dur = next ? Math.max(0.01, Math.min(0.5, next.t - fr.t)) : 0.1;
    return "file '" + fr.f + "'\nduration " + dur.toFixed(3);
  }).join('\n') + "\nfile '" + frames[frames.length - 1].f + "'\n";
  fs.writeFileSync(path.join(frameDir, 'list.txt'), list);
  const silentMp4 = '/tmp/credits-rec/silent.mp4';
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(frameDir, 'list.txt'),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', silentMp4], { stdio: 'inherit' });

  // --- pick the sfx candidate: bed + roars loud across the 60s
  // roll AND still present (bed low + quiet roars) in the finale ---
  function meanVol(file, ss, t) {
    const r = spawnSync('ffmpeg', ['-ss', String(ss), '-t', String(t), '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
    const m = String((r && r.stderr) || '').match(/mean_volume:\s*(-?[\d.]+) dB/);
    return m ? parseFloat(m[1]) : -99;
  }
  let best = null;
  for (const c of cands) {
    const rollStart = Math.max(0, (tCredits - c.startedAt) / 1000);
    const finStart = Math.max(0, (tFinale - c.startedAt) / 1000);
    const roll = meanVol(c.f, rollStart + 2, 45);
    const fin = meanVol(c.f, finStart + 1, 9);
    const score = roll + fin;
    console.log('cand', c.f, 'roll', roll, 'dB finale', fin, 'dB score', score.toFixed(1));
    if (!best || score > best.score) best = { f: c.f, startedAt: c.startedAt, roll, fin, score, rollStart };
  }
  if (best && best.roll > -45 && best.fin > -55) {
    const trim = Math.max(0, best.rollStart - 0.05);
    console.log('muxing bed+roar from', best.f, 'atrim start', trim.toFixed(2) + 's');
    execFileSync('ffmpeg', ['-y', '-i', silentMp4, '-i', best.f,
      '-filter_complex', '[1:a]atrim=start=' + trim.toFixed(3) + ',asetpts=PTS-STARTPTS[a]',
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', outMp4], { stdio: 'inherit' });
  } else {
    fs.copyFileSync(silentMp4, outMp4);
    console.log('no bed+roar candidate passed the level test — shipping silent video');
  }
  const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-show_entries', 'stream=codec_type,codec_name,width,height', '-of', 'json', outMp4]).toString();
  console.log('OUT', outMp4); console.log(probe);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
