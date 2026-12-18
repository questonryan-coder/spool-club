// capture-dance-video.js — KONG VICTORY DANCE (video encore)
// verification: portrait viewport; credits -> finale -> ENCORE tag
// path (showDance) -> the dance VIDEO is present, decoded, playing;
// screenshots seek the actual clip to four dance moments (rise /
// stomp groove / celebration punches / the held victory stance).
// Shots land in marketing/ as dance-encore-v3-portrait-*.png.
// Usage: node capture-dance-video.js
const puppeteer = require('/home/hatch/workspace/spool-club/marketing/.tools/node_modules/puppeteer-core');
const path = require('path');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = '/home/hatch/workspace/spool-club/marketing/.tools/chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell';
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = spawn('python3', ['-m', 'http.server', '9844', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(800);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  await p.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:9844/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
  await p.evaluate(() => { window.__spoolPack.showCredits(); });
  await wait(1200);
  await p.evaluate(() => { window.__spoolPack.finishCredits(); });
  await wait(1500);
  await p.evaluate(() => { window.__spoolPack.showDance(); });
  await wait(1200);
  const ready = await p.evaluate(() => {
    const v = document.getElementById('dance-vid');
    return v ? { readyState: v.readyState, src: v.currentSrc, dur: v.duration, paused: v.paused, novid: document.getElementById('dance-screen').classList.contains('novid') } : null;
  });
  console.log('VIDEO STATE', JSON.stringify(ready));
  // Timed captures during REAL playback: poll the clip's own
  // currentTime and shoot the moment it crosses each target, so
  // every frame is a genuinely presented dance moment (headless
  // seek-and-pause does not repaint reliably in the shell).
  const shots = [[1.2, 'rise'], [4.2, 'stomp'], [6.8, 'punches'], [8.3, 'pose']];
  for (const [t, label] of shots) {
    const hit = await p.evaluate((tt) => {
      const v = document.getElementById('dance-vid');
      return new Promise(res => {
        if (!v) return res(-1);
        const iv = setInterval(() => {
          if (v.currentTime >= tt) {
            clearInterval(iv);
            // the pose target sits in the clip's frozen hold, so
            // pausing there presents the identical held frame and
            // keeps the screenshot from slipping past the loop point
            if (tt > 8) v.pause();
            res(Math.round(v.currentTime * 100) / 100);
          }
        }, 30);
        setTimeout(() => { clearInterval(iv); res(-1); }, 12000);
      });
    }, t);
    if (label === 'pose') await wait(200);
    const shot = path.join(root, 'marketing', 'dance-encore-v3-portrait-' + label + '.png');
    await p.screenshot({ path: shot });
    console.log('SHOT', label, 'target=' + t, 'actual=' + hit, shot);
  }
  const m = await p.evaluate(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const e = document.querySelector('.dance-screen'); const r = e.getBoundingClientRect();
    const v = document.getElementById('dance-vid');
    return {
      open: window.__spoolPack.open(), scrollY: window.scrollY,
      docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight,
      screen: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), inside: r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1 },
      vid: { w: v.videoWidth, h: v.videoHeight, ct: Math.round(v.currentTime * 10) / 10, novid: document.getElementById('dance-screen').classList.contains('novid') },
      track: window.__spoolPack.track()
    };
  });
  console.log('DANCE', JSON.stringify(m), 'errors:', JSON.stringify(errs));
  await b.close();
  s.kill();
})().catch(e => { console.error('CAPTURE FAILED', e); process.exit(1); });
