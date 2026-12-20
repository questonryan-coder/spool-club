// capture-v9840.js — comic bubble system verification:
// menu (one-screen), crew bracket (cyan quote bubble + ribbon), a driven
// race (standard callout at staging, juice burst mid-race, finish burst
// in the finish-hold), and attract mode callouts — portrait + landscape.
// Usage: node capture-v9840.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const outDir = path.join(root, 'marketing', 'bubbles-v9840');
fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9846;

async function enterGame(p) {
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
}

async function runViewport(b, vp, label, fails) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await enterGame(p);

  // ---- MENU (one-screen law) ----
  const menu = await p.evaluate(() => ({
    docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight,
    scrollY: window.scrollY, screen: document.body.getAttribute('data-arcade-screen')
  }));
  await p.evaluate(() => window.scrollTo(0, 500));
  await wait(250);
  const menuScrollY = await p.evaluate(() => window.scrollY);
  await p.screenshot({ path: path.join(outDir, 'menu-' + label + '.png') });
  console.log('MENU', label, JSON.stringify(menu), 'scrollYAfter:', menuScrollY);
  if (menu.docScrollH > menu.docClientH + 1 || menuScrollY !== 0) fails.push(label + ' menu: page scrolls');

  // ---- CREW BRACKET (cyan quote bubble + ribbon) ----
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('pink', true); });
  await wait(1600);
  const ps = await p.evaluate(() => {
    const bEl = document.querySelector('#ps-card .ps-bubble');
    if (!bEl) return null;
    const cs = getComputedStyle(bEl), r = bEl.getBoundingClientRect();
    const rib = bEl.querySelector('.ps-ribbon');
    return {
      bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth, shadow: cs.boxShadow,
      color: cs.color, ribbon: rib ? rib.textContent : null,
      box: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) },
      inside: r.left >= -1 && r.right <= window.innerWidth + 1
    };
  });
  await p.screenshot({ path: path.join(outDir, 'bracket-' + label + '.png') });
  console.log('PS-BUBBLE', label, JSON.stringify(ps));
  if (!ps) fails.push(label + ' bracket: no .ps-bubble found');
  else {
    if (ps.bg !== 'rgb(16, 21, 39)') fails.push(label + ' bracket: bubble bg not #101527 (' + ps.bg + ')');
    if (!/rgb\(0, 240, 255\)/.test(ps.border)) fails.push(label + ' bracket: bubble border not cyan (' + ps.border + ')');
    if (!ps.ribbon) fails.push(label + ' bracket: speaker ribbon missing');
    if (!ps.inside) fails.push(label + ' bracket: bubble outside viewport');
  }
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('home', true); });
  await wait(900);

  // ---- RACE ----
  await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
  await wait(900);
  const phase = () => p.evaluate(() => window.__spoolP2.state().phase);
  const btn = id => p.evaluate(i => { var el = document.getElementById(i); if (el) el.click(); }, id);
  const popInfo = () => p.evaluate(() => {
    const w = document.getElementById('drag-popwrap');
    const d = w && w.firstElementChild;
    if (!d) return null;
    const cs = getComputedStyle(d), r = d.getBoundingClientRect();
    const wrapCs = getComputedStyle(w);
    return {
      cls: d.className, txt: (d.textContent || '').replace(/\s+/g, ' ').slice(0, 60),
      wrapDisplay: wrapCs.display, display: cs.display, opacity: cs.opacity,
      bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth, shadow: cs.boxShadow,
      font: cs.fontSize, scrollH: d.scrollHeight, clientH: d.clientHeight, scrollW: d.scrollWidth, clientW: d.clientWidth,
      lines: d.querySelector('svg') ? null : (d.clientHeight - 20) / (parseFloat(cs.fontSize) * 1.1),
      box: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) },
      svg: !!d.querySelector('svg')
    };
  });
  await btn('drag-btn');
  let caughtStaging = null, stagingFirst = null, caughtRace = 0, finishShots = 0, lastPhase = '', caughtBurst = null;
  const t0 = Date.now(); let nosAt = 0;
  while (Date.now() - t0 < 80000) {
    const ph = await phase();
    if (ph !== lastPhase) { console.log('PHASE', label, ph, ((Date.now() - t0) / 1000).toFixed(1) + 's'); lastPhase = ph; }
    if (ph === 'done') break;
    // finish burst fires while phase is still 'racing' (finish-hold) — grab it live
    if (!caughtBurst && (ph === 'racing' || ph === 'done')) {
      const pi = await popInfo();
      if (pi && pi.svg && pi.wrapDisplay !== 'none') {
        caughtBurst = pi;
        await p.screenshot({ path: path.join(outDir, 'race-finish-burst-' + label + '.png') });
        console.log('FINISH-BURST-LIVE', label, JSON.stringify(pi));
      }
    }
    if (ph === 'burnout') {
      // poll fast for the staging standard-bubble pop; measure the SETTLED
      // pop (the race screen is still sliding in on first catch)
      for (let i = 0; i < 10 && !caughtStaging; i++) {
        const pi = await popInfo();
        if (pi && pi.wrapDisplay !== 'none' && pi.txt) {
          stagingFirst = pi;
          await wait(450);
          caughtStaging = await popInfo() || pi;
          await p.screenshot({ path: path.join(outDir, 'race-staging-pop-' + label + '.png') });
        }
        await wait(140);
      }
      await btn('drag-btn'); await wait(650);
    } else if (ph === 'tree' || ph.indexOf('tree') === 0 || ph === 'greenwait') {
      const pi = await popInfo();
      if (!caughtStaging && pi && pi.wrapDisplay !== 'none' && pi.txt) {
        stagingFirst = pi;
        await wait(450);
        caughtStaging = await popInfo() || pi;
        await p.screenshot({ path: path.join(outDir, 'race-staging-pop-' + label + '.png') });
      }
      await wait(80);
    } else if (ph === 'racing') {
      if (caughtRace < 14) {
        await p.screenshot({ path: path.join(outDir, 'race-mid-' + label + '-' + caughtRace + '.png') });
        caughtRace++;
      }
      await btn('drag-btn');
      if (!nosAt && Date.now() - t0 > 9000) { nosAt = Date.now(); await btn('nos-btn'); }
      await wait(300);
    } else if (ph === 'idle') { await btn('drag-btn'); await wait(600); }
    else await wait(250);
  }
  // finish-hold: burst fires at finish(); catch it in the hold window
  for (let i = 0; i < 4; i++) {
    const pi = await popInfo();
    console.log('FINISH-POP', label, i, JSON.stringify(pi));
    if (pi && (pi.svg || pi.txt)) {
      await p.screenshot({ path: path.join(outDir, 'race-finish-pop-' + label + '-' + i + '.png') });
      finishShots++;
      if (pi.svg) {
        if (!caughtBurst) caughtBurst = pi;
        if (pi.wrapDisplay === 'none') fails.push(label + ' finish: burst present but popwrap hidden');
        break;
      }
    }
    await wait(420);
  }
  await wait(2600);
  await p.screenshot({ path: path.join(outDir, 'race-result-' + label + '.png') });
  console.log('STAGING-POP', label, JSON.stringify(caughtStaging));
  if (caughtStaging) {
    if (caughtStaging.bg !== 'rgb(11, 14, 23)') fails.push(label + ' staging pop: bg not navy (' + caughtStaging.bg + ')');
    // NOTE: pop opacity over time is asserted by probe-bubble-lifecycle.js
    // (the deterministic instrument for pop/hold/fade). Polling a 1.25s
    // transient from this loop is timing luck, so no opacity check here.
    console.log('STAGING-OPACITY', label, 'first:', stagingFirst && stagingFirst.opacity, 'settled:', caughtStaging.opacity);
    if (caughtStaging.lines !== null && caughtStaging.lines > 2.75) fails.push(label + ' staging pop: text wraps past 2 lines (est ' + caughtStaging.lines.toFixed(2) + ')');
    if (caughtStaging.scrollW > caughtStaging.clientW + 3) fails.push(label + ' staging pop: text spills horizontally');
    if (caughtStaging.box.t < -2) fails.push(label + ' staging pop: clipped at top (t=' + caughtStaging.box.t + ')');
  }
  if (!caughtBurst) console.log('FINISH-BURST', label, 'not caught live this run (transient timing) — burst rendering is asserted deterministically by the fit tests below + the finish-hold probe');
  else {
    if (caughtBurst.box.t < -2) fails.push(label + ' finish burst: clipped at top (t=' + caughtBurst.box.t + ')');
    if (caughtBurst.box.b > vp[1] + 2) fails.push(label + ' finish burst: clipped at bottom (b=' + caughtBurst.box.b + ')');
  }

  // ---- FIT-LAW TESTS (real dragPop calls on the live race surface) ----
  const fitTest = async (name, expr) => {
    const res = await p.evaluate(e => { eval(e); return true; }, expr).then(() => p.evaluate(() => {
      const w = document.getElementById('drag-popwrap'); const d = w && w.firstElementChild;
      if (!d) return null;
      const r = d.getBoundingClientRect(); const cs = getComputedStyle(d);
      let texts = null;
      if (d.querySelector('svg')) {
        texts = [...d.querySelectorAll('text.bt')].map(t => { const b = t.getBBox(); return { s: t.textContent, x0: Math.round(b.x), x1: Math.round(b.x + b.width), y0: Math.round(b.y), y1: Math.round(b.y + b.height), fs: t.getAttribute('font-size') }; });
      }
      return {
        cls: d.className, confetti: w.querySelectorAll('.cfetti').length,
        lines: d.querySelector('svg') ? null : (d.clientHeight - 20) / (parseFloat(cs.fontSize) * 1.1),
        scrollW: d.scrollWidth, clientW: d.clientWidth,
        box: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }, texts
      };
    })).catch(e => ({ err: String(e).slice(0, 120) }));
    await wait(120);
    await p.screenshot({ path: path.join(outDir, 'fit-' + name + '-' + label + '.png') });
    console.log('FIT', label, name, JSON.stringify(res));
    return res;
  };
  const ft1 = await fitTest('challenger', "window.__spoolDragPop('A NEW CHALLENGER ROLLS UP TO THE LINE!','#ffd94d','burst-gold')");
  if (!ft1 || !ft1.texts) fails.push(label + ' fit challenger: no burst texts (' + JSON.stringify(ft1) + ')');
  else ft1.texts.forEach(t => { if (t.x0 < -4 || t.x1 > 404 || t.y0 < -2 || t.y1 > 184) fails.push(label + ' fit challenger: text "' + t.s + '" outside burst (' + JSON.stringify(t) + ')'); });
  if (ft1 && ft1.box && ft1.box.t < -2) fails.push(label + ' fit challenger: burst clipped at top (t=' + ft1.box.t + ')');
  if (ft1 && ft1.box && ft1.box.b > vp[1] + 2) fails.push(label + ' fit challenger: burst clipped at bottom (b=' + ft1.box.b + ' > ' + vp[1] + ')');
  const ft2 = await fitTest('photofinish', "window.__spoolDragPop('PHOTO FINISH!','#ff5d5d','burst-magenta')");
  if (!ft2 || !ft2.texts) fails.push(label + ' fit photofinish: no burst texts');
  const ft3 = await fitTest('winner', "window.__spoolDragPop('WINNER!','#ffd94d','burst-gold')");
  if (!ft3 || ft3.confetti < 5) fails.push(label + ' fit winner: celebration confetti missing (' + (ft3 && ft3.confetti) + ')');
  const ft4 = await fitTest('longstandard', "window.__spoolDragPop('THE TREE IS LIT — SEND IT DOWN THE STRIPE!','#37d67a')");
  if (ft4 && ft4.lines !== null && ft4.lines !== undefined && ft4.lines > 2.75) fails.push(label + ' fit longstandard: wraps past 2 lines (est ' + ft4.lines.toFixed(2) + ')');
  if (ft4 && ft4.scrollW > ft4.clientW + 3) fails.push(label + ' fit longstandard: spills horizontally');
  if (errs.length) fails.push(label + ' pageerrors: ' + errs.join(';'));
  await p.close();
}

async function runAttract(b, vp, label, fails) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://127.0.0.1:' + PORT + '/?attract=1', { waitUntil: 'domcontentloaded' });
  const dir = path.join(outDir, 'attract-' + label);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 56; i++) {
    await p.screenshot({ path: path.join(dir, 'f' + String(i).padStart(2, '0') + '.png') });
    await wait(620);
  }
  console.log('ATTRACT', label, 'frames captured, errors:', JSON.stringify(errs));
  if (errs.length) fails.push(label + ' attract pageerrors: ' + errs.join(';'));
  await p.close();
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(900);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const fails = [];
  await runViewport(b, [412, 915], 'portrait', fails);
  await runViewport(b, [915, 412], 'landscape', fails);
  await runAttract(b, [412, 915], 'portrait', fails);
  await runAttract(b, [915, 412], 'landscape', fails);
  await b.close(); s.kill();
  if (fails.length) { console.error('V9840 CAPTURE FAILURES:\n' + fails.join('\n')); process.exit(1); }
  console.log('V9840 CAPTURE: ALL CLEAN');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
