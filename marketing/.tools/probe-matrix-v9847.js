// probe-matrix-v9847.js — 10-PASS MATRIX PROBE (owner Dec 18, 2026 17:05 MST):
// "passes on different platforms and different devices, landscape mode and
// portrait, the screens are still not perfected, lots of halfway screen
// points... sounds overlap — 3 different sayings all at once."
// For each viewport class: hub + every menu screen (fit/clipping scan),
// race staging geometry (scene/dash/panel rects + overlaps), and on the
// full-drive viewports a driven race measuring (a) canvas draw-rect lane
// overlap between the two cars, (b) the live audio-source start log ->
// announcer-line overlap intervals, (c) result-screen fit.
// Usage: node probe-matrix-v9847.js [tag]
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const TAG = process.argv[2] || 'v9847';
const outDir = path.join(root, 'marketing', 'proof-' + TAG);
fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9853;
const GARAGE = ['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt'];

const VIEWPORTS = [
  { name: 'phone-land', w: 915, h: 412, dsf: 3, mobile: true, drive: true },
  { name: 'phone-port', w: 412, h: 915, dsf: 3, mobile: true, drive: true },
  { name: 'iphone-land', w: 844, h: 390, dsf: 3, mobile: true, drive: false },
  { name: 'iphone-port', w: 390, h: 844, dsf: 3, mobile: true, drive: false },
  { name: 'tab-land', w: 1180, h: 820, dsf: 2, mobile: true, drive: false },
  { name: 'tab-port', w: 820, h: 1180, dsf: 2, mobile: true, drive: false },
  { name: 'desk', w: 1440, h: 900, dsf: 1, mobile: false, drive: true },
  { name: 'itch', w: 1280, h: 720, dsf: 1, mobile: false, drive: true },
];
const SCREENS = ['home', 'pink', 'garage', 'drop', 'clubhouse', 'shop', 'games'];

async function inject(p) {
  await p.evaluateOnNewDocument((ids) => {
    try {
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id }))));
    } catch (e) {}
    window.__drawLog = [];
    const origDI = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img) {
      try {
        const src = (img && img.src) || '';
        const m = src.match(/side\/([a-z0-9]+)\.webp/);
        if (m && arguments.length >= 9) {
          window.__drawLog.push({ id: m[1], dx: arguments[5], dy: arguments[6], dw: Math.abs(arguments[7]), dh: Math.abs(arguments[8]), t: performance.now() });
          if (window.__drawLog.length > 9000) window.__drawLog.splice(0, 4000);
        }
      } catch (e) {}
      return origDI.apply(this, arguments);
    };
    // live audio log: every buffer-source start on any AudioContext
    window.__audioLog = [];
    const OrigAC = window.AudioContext || window.webkitAudioContext;
    if (OrigAC) {
      const origCS = OrigAC.prototype.createBufferSource;
      OrigAC.prototype.createBufferSource = function () {
        const src = origCS.call(this);
        const origStart = src.start.bind(src);
        src.start = function (when) {
          try {
            if (src.buffer) window.__audioLog.push({ t: performance.now() / 1000, at: (typeof when === 'number' ? when : this.context.currentTime), dur: src.buffer.duration, loop: !!src.loop, rate: src.playbackRate ? src.playbackRate.value : 1 });
          } catch (e) {}
          return origStart(when);
        };
        return src;
      };
    }
  }, GARAGE);
}

async function enterGame(p) {
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1500);
}

const PROBE_JS = () => {
  const R = id => { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), disp: cs.display, vis: cs.visibility }; };
  const inter = (a, b) => { if (!a || !b) return 0; const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)); const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)); return Math.round(ox * oy); };
  const scene = R('drag-scene'), dash = R('drag-dash'), panel = R('cab-panel'), msg = R('drag-msg'), prog = R('drag-progress'), call = R('drag-call');
  const rpmEl = document.querySelector('.rpmwrap'); const rpm = rpmEl ? (() => { const r = rpmEl.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) }; })() : null;
  const msgEl = document.getElementById('drag-msg');
  const clips = [];
  document.querySelectorAll('#drag-body *, #cab-panel *, header *, #arcade-nav *').forEach(el => {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return;
    if (el.children.length === 0 && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) && (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.overflowY === 'hidden' || cs.textOverflow === 'ellipsis')) {
      clips.push({ id: el.id || el.className.toString().slice(0, 30), txt: (el.textContent || '').trim().slice(0, 46), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight });
    }
  });
  return {
    vw: innerWidth, vh: innerHeight,
    bodyCls: document.body.className,
    scene, dash, panel, msg, prog, call, rpm,
    ovSceneDash: inter(scene, dash), ovScenePanel: inter(scene, panel), ovDashPanel: inter(dash, panel), ovMsgPanel: inter(msg, panel),
    msgClip: msgEl ? { sh: msgEl.scrollHeight, ch: msgEl.clientHeight, txt: (msgEl.textContent || '').trim().slice(0, 90) } : null,
    clips: clips.slice(0, 14),
  };
};

async function screenSweep(p, vp) {
  const out = [];
  for (const s of SCREENS) {
    const r = await p.evaluate((name) => {
      if (window.__spoolScreen) window.__spoolScreen(name, true);
      return new Promise(res => setTimeout(() => {
        const stage = document.getElementById('screen-stage');
        const cnt = document.getElementById('page-count');
        const page = document.querySelector('.screen-page:not([hidden])');
        let trackH = 0, stageH = stage ? stage.clientHeight : 0;
        if (page) { const tr = page.querySelector('.page-track'); if (tr) trackH = tr.scrollHeight; }
        // clipped text inside the visible page
        const clips = [];
        if (page) page.querySelectorAll('*').forEach(el => {
          const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
          const r2 = el.getBoundingClientRect(); if (r2.width === 0 || r2.height === 0) return;
          if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 2 && (cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis')) clips.push({ id: el.id || String(el.className).slice(0, 26), txt: (el.textContent || '').trim().slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth });
        });
        res({ screen: document.body.getAttribute('data-arcade-screen'), count: cnt ? cnt.textContent.trim() : '?', stageH, trackH, clips: clips.slice(0, 8) });
      }, 650));
    }, s);
    out.push({ want: s, ...r });
    if (s === 'home' || s === 'garage' || s === 'pink') await p.screenshot({ path: path.join(outDir, vp.name + '-screen-' + s + '.png') });
  }
  return out;
}

async function stageRace(p, vp) {
  await p.evaluate(() => {
    if (window.__spoolScreen) window.__spoolScreen('home', true);
    var sel = document.getElementById('drag-car');
    if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    var d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await wait(900);
  await p.evaluate(() => { var b = document.getElementById('drag-btn'); if (b) b.click(); });
  await wait(1600);
  const probe = await p.evaluate(PROBE_JS);
  await p.screenshot({ path: path.join(outDir, vp.name + '-race-staging.png') });
  return probe;
}

async function driveRace(p, vp) {
  const phase = () => p.evaluate(() => window.__spoolP2 ? window.__spoolP2.state().phase : '?');
  const btn = () => p.evaluate(() => { var b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now(); let shotMid = false, shotFast = false;
  await p.evaluate(() => { window.__drawLog.length = 0; window.__audioLog.length = 0; });
  while (Date.now() - t0 < 90000) {
    const ph = await phase();
    if (ph === 'done') break;
    if (ph === 'burnout') { await btn(); await wait(650); }
    else if (ph === 'racing') {
      await btn();
      const mph = await p.evaluate(() => window.__spoolP2.state().rMph || 0);
      if (!shotMid && mph > 30) { await p.screenshot({ path: path.join(outDir, vp.name + '-race-mid.png') }); shotMid = true; }
      if (!shotFast && mph > 85) { await p.screenshot({ path: path.join(outDir, vp.name + '-race-fast.png') }); shotFast = true; }
      await wait(280);
    }
    else if (ph === 'idle') { await btn(); await wait(500); }
    else await wait(220);
  }
  await wait(2200);
  const result = await p.evaluate(PROBE_JS);
  await p.screenshot({ path: path.join(outDir, vp.name + '-race-result.png') });
  const geo = await p.evaluate(() => {
    // group draw calls into ~90ms frames; per frame take the largest rect per car id
    const log = window.__drawLog.slice();
    const frames = {};
    for (const e of log) { const k = Math.round(e.t / 90); (frames[k] = frames[k] || {})[e.id] = e; }
    let maxOv = 0, ovFrames = 0, totFrames = 0, ratios = [];
    for (const k in frames) {
      const a = frames[k]['z32'], b = frames[k]['nissanz'];
      if (!a || !b) continue;
      totFrames++;
      const ov = Math.min(a.dy + a.dh, b.dy + b.dh) - Math.max(a.dy, b.dy);
      if (ov > 0) { ovFrames++; if (ov > maxOv) maxOv = ov; }
      ratios.push(b.dh / a.dh);
    }
    ratios.sort((x, y) => x - y);
    return { frames: totFrames, ovFrames, maxOvPx: Math.round(maxOv), ratioMed: ratios.length ? +ratios[Math.floor(ratios.length / 2)].toFixed(3) : null };
  });
  const audio = await p.evaluate(() => window.__audioLog.slice());
  return { result, geo, audio };
}

// announcer clips (durations in voice.js order) — match by duration fingerprint
const CLIP_DUR = { staged: 2.758, ready: 2.317, green: 2.995, perfect: 2.792, youwin: 2.589, outrun: 2.080, record: 3.843, challenger: 3.707, continueq: 1.978, champion: 3.097, standard: 4.065 };
function voiceOverlaps(audio) {
  const evs = [];
  for (const a of audio) {
    if (a.loop) continue;
    // voice-length, non-loop: match nearest clip duration (rate-adjusted)
    let best = null, bd = 1e9;
    for (const k in CLIP_DUR) { const d = Math.abs(a.dur / (a.rate || 1) - CLIP_DUR[k]); if (d < bd) { bd = d; best = k; } }
    if (bd < 0.35) evs.push({ key: best, start: a.at, end: a.at + a.dur / (a.rate || 1) });
  }
  evs.sort((x, y) => x.start - y.start);
  let maxSim = 0; const overs = [];
  for (let i = 0; i < evs.length; i++) {
    let sim = 1;
    for (let j = 0; j < evs.length; j++) { if (i !== j && evs[j].start < evs[i].end && evs[j].end > evs[i].start) sim++; }
    if (sim > maxSim) maxSim = sim;
    for (let j = i + 1; j < evs.length; j++) { if (evs[j].start < evs[i].end) overs.push(evs[i].key + ' × ' + evs[j].key + ' (' + (evs[i].end - evs[j].start).toFixed(2) + 's)'); }
  }
  return { lines: evs.map(e => e.key), maxSim, overs: overs.slice(0, 10) };
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(900);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const report = {};
  for (const vp of VIEWPORTS) {
    const p = await b.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
    await p.setViewport({ width: vp.w, height: vp.h, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: vp.dsf });
    await inject(p);
    await enterGame(p);
    await p.evaluate(() => { if (window.__spoolCoins) window.__spoolCoins.add(60); });
    const entry = { errs: errs.slice(0, 5) };
    entry.screens = await screenSweep(p, vp);
    entry.staging = await stageRace(p, vp);
    if (vp.drive) {
      const d = await driveRace(p, vp);
      entry.result = d.result; entry.geo = d.geo; entry.voice = voiceOverlaps(d.audio);
    }
    report[vp.name] = entry;
    console.log('=== ' + vp.name + ' done ===');
    await p.close();
  }
  fs.writeFileSync(path.join(outDir, 'matrix-report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1).slice(0, 12000));
  await b.close(); s.kill();
})().catch(e => { console.error('PROBE ERROR', e); process.exit(1); });
