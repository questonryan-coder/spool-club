// capture-characters-v9845.js — CHARACTER INTEGRATION verification:
// hub founder card (Queston, set apart, tap routes to the Standard Run),
// a driven Standard Run end-to-end (unranked copy at the stripe), the
// Zeke tuner header on the tune surface, the Crew Bracket with Nealon
// as rung 0 (card + a driven bracket race), and the attract rival-split
// beat with all five crew panels — portrait + landscape, 0 page errors.
// Usage: node capture-characters-v9845.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const outDir = path.join(root, 'marketing', 'proof-v9845');
fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9851;

async function enterGame(p) {
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
}

async function driveRace(p, label, fails) {
  const phase = () => p.evaluate(() => window.__spoolP2.state().phase);
  const btn = id => p.evaluate(i => { var el = document.getElementById(i); if (el) el.click(); }, id);
  await btn('drag-btn');
  const t0 = Date.now(); let nosAt = 0, lastPhase = '';
  while (Date.now() - t0 < 80000) {
    const ph = await phase();
    if (ph !== lastPhase) { console.log('PHASE', label, ph, ((Date.now() - t0) / 1000).toFixed(1) + 's'); lastPhase = ph; }
    if (ph === 'done') break;
    if (ph === 'burnout') { await btn('drag-btn'); await wait(650); }
    else if (ph === 'racing') {
      await btn('drag-btn');
      if (!nosAt && Date.now() - t0 > 9000) { nosAt = Date.now(); await btn('nos-btn'); }
      await wait(300);
    }
    else if (ph === 'idle') { await btn('drag-btn'); await wait(600); }
    else await wait(250);
  }
  await wait(2400);
  return p.evaluate(() => { var m = document.getElementById('drag-msg'); return m ? m.textContent.replace(/\s+/g, ' ').slice(0, 400) : ''; });
}

async function runViewport(b, vp, label, fails, full) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await enterGame(p);
  // bankroll for the bracket entry later (the card paints its wager
  // buttons against the balance at paint time)
  await p.evaluate(() => { if (window.__spoolCoins) window.__spoolCoins.add(60); });

  // ---- HUB: one-screen law + founder card ----
  const menu = await p.evaluate(() => ({
    docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight,
    screen: document.body.getAttribute('data-arcade-screen')
  }));
  await p.evaluate(() => window.scrollTo(0, 500));
  await wait(250);
  const menuScrollY = await p.evaluate(() => window.scrollY);
  console.log('MENU', label, JSON.stringify(menu), 'scrollYAfter:', menuScrollY);
  if (menu.docScrollH > menu.docClientH + 1 || menuScrollY !== 0) fails.push(label + ' menu: page scrolls');
  const founder = await p.evaluate(() => {
    var f = document.getElementById('hub-founder');
    if (!f) return null;
    var img = f.querySelector('img'), tag = f.querySelector('.hub-founder-tag'), r = f.getBoundingClientRect();
    return {
      imgOk: !!(img && img.complete && img.naturalWidth > 0), tag: tag ? tag.textContent : null,
      name: f.textContent.replace(/\s+/g, ' ').trim().slice(0, 60),
      box: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) },
      inside: r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1
    };
  });
  await p.screenshot({ path: path.join(outDir, 'hub-' + label + '.png') });
  console.log('FOUNDER', label, JSON.stringify(founder));
  if (!founder) fails.push(label + ' hub: founder card missing');
  else {
    if (!founder.imgOk) fails.push(label + ' hub: founder portrait not loaded');
    if (founder.tag !== 'FOUNDER') fails.push(label + ' hub: FOUNDER tag wrong (' + founder.tag + ')');
    if (!/QUESTON/.test(founder.name) || !/THE STANDARD/.test(founder.name)) fails.push(label + ' hub: founder plate wrong (' + founder.name + ')');
    if (!founder.inside) fails.push(label + ' hub: founder card outside viewport ' + JSON.stringify(founder.box));
  }

  // ---- FOUNDER TAP -> STANDARD RUN ----
  await p.evaluate(() => { var f = document.getElementById('hub-founder'); if (f) f.click(); });
  await wait(1400);
  const afterTap = await p.evaluate(() => ({
    screen: document.body.getAttribute('data-arcade-screen'),
    msg: (document.getElementById('drag-msg') || {}).textContent || ''
  }));
  console.log('FOUNDER-TAP', label, JSON.stringify(afterTap).slice(0, 220));
  if (afterTap.screen !== 'home') fails.push(label + ' founder tap: did not land on race screen (' + afterTap.screen + ')');
  if (!/THE STANDARD/.test(afterTap.msg)) fails.push(label + ' founder tap: staging message lacks THE STANDARD');

  // ---- ZEKE TUNE HEADER ----
  await p.evaluate(() => { var im = document.querySelector('img[src*="zeke.webp"]'); if (im) im.scrollIntoView({ block: 'center' }); });
  await wait(900);
  const zeke = await p.evaluate(() => {
    var body = document.getElementById('drag-body');
    var img = body ? body.querySelector('img[src*="zeke.webp"]') : null;
    var txt = body ? body.textContent : '';
    return {
      imgOk: !!(img && img.complete && img.naturalWidth > 0),
      plate: /MARLOW — TUNER/.test(txt),
      line: ['Torqued twice', 'built half this grid', 'Small turns', 'Listen first', 'Every car talks', 'Set it honest'].some(s => txt.includes(s))
    };
  });
  await p.screenshot({ path: path.join(outDir, 'tune-zeke-' + label + '.png') });
  console.log('ZEKE', label, JSON.stringify(zeke));
  if (!zeke.imgOk) fails.push(label + ' tune: Zeke portrait not loaded');
  if (!zeke.plate) fails.push(label + ' tune: Zeke name plate missing');
  if (!zeke.line) fails.push(label + ' tune: no Zeke shop line rendered');

  if (full) {
    // ---- DRIVE THE STANDARD RUN ----
    const stdMsg = await driveRace(p, label + '-standard', fails);
    await p.screenshot({ path: path.join(outDir, 'standard-result-' + label + '.png') });
    console.log('STANDARD-RESULT', label, JSON.stringify(stdMsg).slice(0, 300));
    if (!/WITH the Standard|The Standard holds/.test(stdMsg)) fails.push(label + ' standard run: settlement copy missing (' + stdMsg.slice(0, 120) + ')');
    if (/CLUB CUP|\+10 pts/.test(stdMsg)) fails.push(label + ' standard run: club points leaked into an unranked run');

    // ---- P2 PANEL: STANDARD RUN disclosure ----
    // (the modes panel renders after the first race — the game's own
    // unlock rule for every mode, Standard Run included)
    await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
    await wait(700);
    const panel = await p.evaluate(() => {
      var body = document.getElementById('drag-body');
      var txt = body ? body.textContent : '';
      var modeBtn = body ? body.querySelector('[data-p2="standard"]') : null;
      if (modeBtn) modeBtn.scrollIntoView({ block: 'center' });
      return { hasBtn: !!modeBtn, hasMode: /STANDARD RUN/.test(txt), hasET: /10\.55/.test(txt), hasCar: /Ford GT/.test(txt), hasUnranked: /Unranked/.test(txt) };
    });
    await wait(400);
    await p.screenshot({ path: path.join(outDir, 'standard-panel-' + label + '.png') });
    console.log('PANEL', label, JSON.stringify(panel));
    if (!panel.hasBtn) fails.push(label + ' panel: STANDARD RUN mode button missing');
    if (!panel.hasET || !panel.hasCar) fails.push(label + ' panel: Standard line not disclosed (ET/car)');
    if (!panel.hasUnranked) fails.push(label + ' panel: unranked discipline not disclosed');
  }

  // ---- CREW BRACKET: Nealon rung 0 ----
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('pink', true); });
  await wait(1600);
  const bracket = await p.evaluate(() => {
    var rungs = Array.prototype.slice.call(document.querySelectorAll('.ps-rung'));
    var card = document.getElementById('ps-card');
    return {
      rungCount: rungs.length,
      firstRung: rungs.length ? rungs[0].textContent.replace(/\s+/g, ' ').trim().slice(0, 50) : '',
      cardHasNealon: card ? /NEALON/.test(card.textContent) : false,
      cardHasFirstPass: card ? /FIRST PASS/.test(card.textContent) : false,
      portraitOk: (() => { var im = card ? card.querySelector('.ps-portrait') : null; return !!(im && im.complete && im.naturalWidth > 0); })()
    };
  });
  await p.screenshot({ path: path.join(outDir, 'bracket-nealon-' + label + '.png') });
  console.log('BRACKET', label, JSON.stringify(bracket));
  if (bracket.rungCount !== 4) fails.push(label + ' bracket: ladder has ' + bracket.rungCount + ' rungs, want 4');
  if (!/FIRST PASS/.test(bracket.firstRung) || !/NEALON/.test(bracket.firstRung)) fails.push(label + ' bracket: first rung is not Nealon (' + bracket.firstRung + ')');
  if (!bracket.cardHasNealon || !bracket.cardHasFirstPass) fails.push(label + ' bracket: card does not present Nealon');
  if (!bracket.portraitOk) fails.push(label + ' bracket: Nealon portrait not loaded');

  if (full) {
    // ---- DRIVE NEALON'S BRACKET RACE ----
    await p.evaluate(() => { var b = document.getElementById('ps-enter-10'); if (b) b.click(); });
    await wait(800);
    const entered = await p.evaluate(() => window.__spoolPinkSlip ? window.__spoolPinkSlip.state() : null);
    console.log('BRACKET-ENTER', label, JSON.stringify(entered));
    if (!entered || !entered.active || entered.round !== 0) fails.push(label + ' bracket: could not enter at round 0');
    await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('home', true); });
    await wait(900);
    await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
    await wait(700);
    const staging = await p.evaluate(() => {
      var t = document.getElementById('ps-taunt');
      return t ? t.textContent.replace(/\s+/g, ' ').slice(0, 120) : '';
    });
    console.log('NEALON-TAUNT', label, JSON.stringify(staging));
    await driveRace(p, label + '-nealon', fails);
    await p.screenshot({ path: path.join(outDir, 'nealon-race-result-' + label + '.png') });
    const after = await p.evaluate(() => window.__spoolPinkSlip.state());
    console.log('BRACKET-AFTER', label, JSON.stringify(after));
    if (!(after.round === 1 || after.active === false)) fails.push(label + ' bracket: round 0 did not resolve (state ' + JSON.stringify(after) + ')');
  }

  if (errs.length) fails.push(label + ' pageerrors: ' + errs.join(';'));
  await p.close();
}

async function runAttract(b, vp, label, fails) {
  const p = await b.newPage();
  await p.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/?attract=1', { waitUntil: 'domcontentloaded' });
  await wait(2500);
  let crewShot = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 70000 && !crewShot) {
    const bn = await p.evaluate(() => window.__spoolAttract ? window.__spoolAttract.beatName() : '').catch(() => '');
    if (bn === 'rival-split') {
      await wait(1000);
      await p.screenshot({ path: path.join(outDir, 'attract-crew-' + label + '.png') });
      crewShot = true;
      console.log('ATTRACT', label, 'rival-split captured');
    } else await wait(450);
  }
  if (!crewShot) fails.push(label + ' attract: rival-split beat never appeared');
  if (errs.length) fails.push(label + ' attract pageerrors: ' + errs.join(';'));
  await p.close();
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(900);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const fails = [];
  await runViewport(b, [412, 915], 'portrait', fails, true);
  await runViewport(b, [915, 412], 'landscape', fails, false);
  await runAttract(b, [412, 915], 'portrait', fails);
  await b.close(); s.kill();
  if (fails.length) { console.error('V9845 CAPTURE FAILURES:\n' + fails.join('\n')); process.exit(1); }
  console.log('V9845 CAPTURE: ALL CLEAN');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
