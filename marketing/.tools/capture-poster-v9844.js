// capture-poster-v9844.js — v9844 cast poster verification:
//  A. INTRO BEAT landscape (1280x720): fresh entry; drive the welcome film
//     to its natural end -> poster beat must appear full-frame, contain-fit
//     (aspect 1408/1760 preserved, box inside viewport), hold ~3s, then
//     dismiss itself into the menu.
//  B. INTRO BEAT portrait (412x915): same; poster letterboxes, no crop.
//  C. ATTRACT CARD (1280x720): ?attract=1, seek the loop into beat 5's
//     poster slot (bt 3335..4000) -> screenshot; hook asserts 6 rotation
//     cards with the poster at index 5.
//  Note on A/B: a real PRESS START click both starts the film and (via the
//  gate's bubbling click-dismiss) can end the intro in the same event — the
//  shipped behavior. To exercise the film-end handoff deterministically we
//  click PRESS START; if the gate dismissed, we reset the session flag,
//  reload, and play/seek the film programmatically to its end so the real
//  'ended' -> showPosterBeat path runs.
//  0 page errors required everywhere. Usage: node capture-poster-v9844.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const outDir = path.join(root, 'marketing', 'proof-v9844');
fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9847;
const fails = [];
const NATIVE = 1408 / 1760; // 0.8

async function driveFilmToEnd(p) {
  await p.evaluate(() => {
    var v = document.getElementById('intro-video');
    v.muted = true;
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    if (window.__seekEnd) clearInterval(window.__seekEnd);
    window.__seekEnd = setInterval(() => {
      // one jump to just before the end, then let the last fraction play
      // out in real time so the 'ended' event fires naturally
      if (v.duration && !v.ended && v.currentTime < v.duration - 1.5) { try { v.currentTime = v.duration - 0.25; } catch (e) {} }
    }, 100);
  });
  await wait(2000);
  await p.evaluate(() => { if (window.__seekEnd) clearInterval(window.__seekEnd); });
}

async function introBeat(b, vp, label) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb) eb.click(); });
  await wait(400);
  const dismissed = await p.evaluate(() => {
    var i = document.getElementById('intro');
    return i.classList.contains('gone') || i.style.display === 'none';
  });
  console.log('INTRO', label, 'press-start dismissed instantly:', dismissed);
  if (dismissed) {
    await p.evaluate(() => { try { sessionStorage.removeItem('spoolclub_entered'); } catch (e) {} });
    await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
    await wait(2500);
  }
  // timestamp the beat precisely: observer records when the poster turns on
  // and when the gate dismisses, so the ~3s hold is measured, not guessed
  await p.evaluate(() => {
    window.__posterOnAt = 0; window.__posterOffAt = 0;
    var el = document.getElementById('intro-poster'), intro = document.getElementById('intro');
    new MutationObserver(() => {
      if (el.classList.contains('on') && !window.__posterOnAt) window.__posterOnAt = performance.now();
      if (intro.classList.contains('gone') && window.__posterOnAt && !window.__posterOffAt) window.__posterOffAt = performance.now();
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => {
      if (intro.classList.contains('gone') && window.__posterOnAt && !window.__posterOffAt) window.__posterOffAt = performance.now();
    }).observe(intro, { attributes: true, attributeFilter: ['class'] });
  });
  await driveFilmToEnd(p);
  const beat = await p.evaluate(() => {
    var el = document.getElementById('intro-poster');
    var img = document.getElementById('intro-poster-img');
    var r = img.getBoundingClientRect();
    return {
      on: el.classList.contains('on'), nw: img.naturalWidth, nh: img.naturalHeight,
      box: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) },
      vw: window.innerWidth, vh: window.innerHeight
    };
  });
  await p.screenshot({ path: path.join(outDir, 'intro-poster-' + label + '.png') });
  console.log('INTRO-BEAT', label, JSON.stringify(beat));
  if (!beat.on) fails.push(label + ' intro: poster beat never showed');
  if (!beat.nw) fails.push(label + ' intro: poster image not loaded');
  if (beat.box.l < -1 || beat.box.t < -1 || beat.box.r > beat.vw + 1 || beat.box.b > beat.vh + 1) fails.push(label + ' intro: poster box escapes viewport ' + JSON.stringify(beat.box));
  const asp = beat.box.w / Math.max(1, beat.box.h);
  if (Math.abs(asp - NATIVE) > 0.03) fails.push(label + ' intro: poster aspect distorted (' + asp.toFixed(3) + ' vs ' + NATIVE + ')');
  // hold check: measured on/off timestamps must bracket a ~3s hold
  await wait(2600);
  const gone = await p.evaluate(() => {
    var i = document.getElementById('intro');
    return i.classList.contains('gone') || i.style.display === 'none';
  });
  if (!gone) fails.push(label + ' intro: gate did not dismiss into menu after poster beat');
  const hold = await p.evaluate(() => ({ onAt: Math.round(window.__posterOnAt || 0), offAt: Math.round(window.__posterOffAt || 0) }));
  console.log('INTRO-HOLD', label, JSON.stringify(hold), 'holdMs:', hold.offAt - hold.onAt);
  if (beat.on && !(hold.onAt > 0 && hold.offAt - hold.onAt >= 2800 && hold.offAt - hold.onAt <= 3700)) fails.push(label + ' intro: poster hold out of spec (' + (hold.offAt - hold.onAt) + 'ms, want ~3000)');
  if (errs.length) fails.push(label + ' intro: page errors: ' + errs.join(' | '));
  await p.close();
}

async function attractCard(b) {
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 720, isMobile: false, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://127.0.0.1:' + PORT + '/?attract=1', { waitUntil: 'domcontentloaded' });
  await wait(3500);
  const hooks = await p.evaluate(() => {
    var A = window.__spoolAttract;
    if (!A) return null;
    return { n: A.heroes.length, posterIdx: A.heroes.findIndex(h => !!h.poster), state: A.state(), cardAt3335: A.heroCardAt(3335), cardAt3999: A.heroCardAt(3999) };
  });
  console.log('ATTRACT-HOOKS', JSON.stringify(hooks));
  if (!hooks) fails.push('attract: __spoolAttract hook missing');
  else {
    if (hooks.n !== 6) fails.push('attract: expected 6 rotation cards, got ' + hooks.n);
    if (hooks.posterIdx !== 5) fails.push('attract: poster not at rotation index 5 (got ' + hooks.posterIdx + ')');
    if (hooks.cardAt3335 !== 5 || hooks.cardAt3999 !== 5) fails.push('attract: poster slot does not map to bt 3335..3999');
  }
  // seek into beat 5 poster slot, mid-slot: aim bt ~3600 at screenshot time
  // (slot 3600-5*667=265, well before the 150ms crossfade tail at slot>517);
  // seek early to absorb evaluate/screenshot overhead (~250ms of drift)
  await p.evaluate(() => { window.__spoolAttract.seek(19350); });
  await wait(150);
  const beat = await p.evaluate(() => ({ beat: window.__spoolAttract.beat(), lt: Math.round(window.__spoolAttract.loopLt()) }));
  console.log('ATTRACT-BEAT', JSON.stringify(beat));
  if (beat.beat !== 5) fails.push('attract: seek did not land on beat 5 (got ' + beat.beat + ')');
  await p.screenshot({ path: path.join(outDir, 'attract-poster-landscape.png') });
  const pix = await p.evaluate(() => {
    var c = document.querySelector('#attract canvas') || document.querySelector('canvas');
    if (!c) return null;
    var t = document.createElement('canvas'); t.width = 64; t.height = 64;
    var x = t.getContext('2d'); x.drawImage(c, 0, 0, 64, 64);
    var d = x.getImageData(0, 0, 64, 64).data, distinct = new Set();
    for (var i = 0; i < d.length; i += 16) distinct.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
    return distinct.size;
  });
  console.log('ATTRACT-CANVAS distinct-color-buckets:', pix);
  if (!pix || pix < 12) fails.push('attract: canvas looks blank/flat in poster slot');
  if (errs.length) fails.push('attract: page errors: ' + errs.join(' | '));
  await p.close();
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(1200);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    await introBeat(b, [1280, 720], 'landscape');
    await introBeat(b, [412, 915], 'portrait');
    await attractCard(b);
  } finally {
    await b.close();
    s.kill();
  }
  if (fails.length) { console.log('POSTER CAPTURE FAILURES:\n' + fails.join('\n')); process.exit(1); }
  console.log('POSTER CAPTURE ALL CLEAN');
})();
