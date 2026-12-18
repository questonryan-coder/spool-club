// journey-v9837.js — full player journey + announcer offline ear-check.
// hub -> every door -> back -> bracket enter -> boss final -> race ->
// champion ending -> credits + bed + roaring parade -> FINALE scene
// (Mia bubble) -> ENCORE dance -> back to finale -> hub.
// Voice: renders every callout offline and level/spectrum-checks it.
const puppeteer = require('puppeteer-core'); const path = require('path'); const fs = require('fs'); const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const outDir = path.join(root, 'marketing', 'fit-v9837');
const log = [];
function note(name, val) { log.push({ name, val }); console.log('JOURNEY', name, '=>', typeof val === 'object' ? JSON.stringify(val) : val); }
function wavWrite(file, samples, sr) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, samples[i])); buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2); }
  fs.writeFileSync(file, buf);
}
(async () => {
  const s = spawn('python3', ['-m', 'http.server', '9851', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(800);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  await p.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:9851/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);

  note('hooks', await p.evaluate(() => ({
    fit: !!window.__spoolFit, voice: !!window.__spoolVoice, pack: !!window.__spoolPack,
    lines: window.__spoolVoice ? window.__spoolVoice.lines : [],
    sfxHooked: !!(window.__spoolSfx && window.__spoolSfx.__voiceHooked),
    finishHooked: !!(window.__spoolArcade && window.__spoolArcade.__voiceHooked)
  })));

  // ---- voice offline ear-check ----
  const voice = await p.evaluate(async () => {
    const out = {};
    for (const key of window.__spoolVoice.lines) {
      const buf = await window.__spoolVoice.render(key);
      const d = buf.getChannelData(0);
      let peak = 0, sum = 0;
      for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i] * d[i]; }
      // crude spectral check: zero-crossing rate of the loudest 0.4s window
      let bestStart = 0, bestE = 0;
      const W = Math.floor(buf.sampleRate * 0.4);
      for (let st = 0; st + W < d.length; st += 2205) { let e = 0; for (let i = st; i < st + W; i += 4) e += d[i] * d[i]; if (e > bestE) { bestE = e; bestStart = st; } }
      let zc = 0; for (let i = bestStart + 1; i < bestStart + W; i++) if ((d[i] >= 0) !== (d[i - 1] >= 0)) zc++;
      out[key] = { dur: +buf.duration.toFixed(2), peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(3), zcHz: Math.round(zc / 2 / 0.4) };
      if (key === 'staged' || key === 'perfect') { out[key].samples = Array.from(d); out[key].sr = buf.sampleRate; }
    }
    return out;
  });
  for (const k of Object.keys(voice)) {
    const v = voice[k];
    if (v.samples) { wavWrite(path.join(outDir, 'voice-' + k + '.wav'), v.samples, v.sr); delete v.samples; delete v.sr; }
    note('voice:' + k, v);
  }

  // ---- doors journey ----
  const door = async (gotoSel, name, shot) => {
    await p.evaluate(sel => { const a = document.querySelector(sel); if (a) a.click(); }, gotoSel);
    await wait(1000);
    const scr = await p.evaluate(() => document.body.getAttribute('data-arcade-screen'));
    note('door:' + name, scr);
    if (shot) await p.screenshot({ path: path.join(outDir, 'journey-' + shot + '.png') });
    await p.evaluate(() => { const m = document.querySelector('.screen-back'); if (m) m.click(); });
    await wait(800);
    note('back-from:' + name, await p.evaluate(() => document.body.getAttribute('data-arcade-screen')));
  };
  await door('#jumpbar a[data-goto="garage"]', 'garage');
  await door('#jumpbar a[data-goto="drop"]', 'drop');
  await door('#jumpbar a[data-goto="clubhouse"]', 'clubhouse');
  await door('#jumpbar a[data-goto="shop"]', 'shop');

  // ---- how to play from the hub ----
  await p.evaluate(() => { const h = document.getElementById('hub-howto'); if (h) h.click(); });
  await wait(700);
  note('howto-open', await p.evaluate(() => window.__spoolPack.open()));
  await p.screenshot({ path: path.join(outDir, 'journey-howto-portrait.png') });
  await p.evaluate(() => { const c = document.getElementById('howto-close'); if (c) c.click(); });
  await wait(500);

  // ---- bracket: enter, then boss final ----
  await p.evaluate(() => { if (window.__spoolCoins) window.__spoolCoins.add(500); });
  await door('#jumpbar a[data-goto="pink"]', 'pink');
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('pink', true); });
  await wait(700);
  await p.evaluate(() => { const w = document.querySelector('#ps-card [data-w="10"]'); if (w) w.click(); });
  await wait(700);
  note('bracket-active', await p.evaluate(() => { const st = window.__spoolPinkSlip.state(); return { active: st.active, round: st.round, wager: st.wager }; }));
  await p.screenshot({ path: path.join(outDir, 'journey-bracket-active-portrait.png') });
  // force the final: persist round 2 and reload
  await p.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('spoolclub_pinkslip_v1') || '{}');
    raw.active = true; raw.round = 2; raw.pot = raw.pot || 60; raw.wager = raw.wager || 10;
    localStorage.setItem('spoolclub_pinkslip_v1', JSON.stringify(raw));
  });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(700);
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('pink', true); });
  await wait(1000);
  note('boss-final', await p.evaluate(() => {
    const card = document.getElementById('ps-card');
    let bossId = null, best = 1e9;
    const P = window.__spoolPhys;
    for (const c of CARS) { if (c.monster) continue; const m = P.machine(c.zero, c.top, c); if (m && m.et < best) { best = m.et; bossId = c.id; } }
    return { banner: card ? /FINAL BOSS/.test(card.textContent) : false, rival: window.__spoolP2 ? window.__spoolP2.state().rival : null, expectedBoss: bossId };
  }));
  await p.screenshot({ path: path.join(outDir, 'journey-boss-portrait.png') });

  // ---- champion finish -> ending -> credits+bed+parade -> FINALE -> encore dance -> finale -> hub ----
  await p.evaluate(() => { window.__spoolArcade.finish({ win: true, counts: true, et: 8.42, trap: 171, car: 'zr1', mph: 171, gear: 5 }); });
  await wait(2400);
  note('ending-open', await p.evaluate(() => window.__spoolPack.open()));
  await p.screenshot({ path: path.join(outDir, 'journey-ending-portrait.png') });
  await p.evaluate(() => { const c = document.getElementById('ending-credits'); if (c) c.click(); });
  await wait(2600);
  note('credits+parade+bed', await p.evaluate(() => ({ open: window.__spoolPack.open(), parade: window.__spoolPack.parade(), bed: window.__spoolPack.bed(), laneImgs: document.querySelectorAll('#parade-lane img').length })));
  await p.screenshot({ path: path.join(outDir, 'journey-credits-portrait.png') });
  await p.evaluate(() => { window.__spoolPack.finishCredits(); });
  await wait(1600);
  note('finale-open', await p.evaluate(() => ({ open: window.__spoolPack.open(), parade: window.__spoolPack.parade(), finale: window.__spoolPack.finale(), bed: window.__spoolPack.bed(), laneImgs: document.querySelectorAll('#finale-lane img').length, roar: window.__spoolPack.roar() })));
  await p.screenshot({ path: path.join(outDir, 'journey-finale-portrait.png') });
  await wait(1400);
  note('finale-bubble-faded', await p.evaluate(() => ({ open: window.__spoolPack.open(), finale: window.__spoolPack.finale() })));
  // ---- encore: the dance opens ONLY from the tag, exits back to the finale ----
  await p.evaluate(() => { const t = document.getElementById('fin-encore'); if (t) t.click(); });
  await wait(1400);
  note('encore-dance', await p.evaluate(() => ({ open: window.__spoolPack.open(), dancing: !!document.querySelector('#spool-dance .dance-fig'), track: window.__spoolPack.track(), bed: window.__spoolPack.bed() })));
  await p.screenshot({ path: path.join(outDir, 'journey-dance-portrait.png') });
  await p.evaluate(() => { const x = document.getElementById('dance-exit'); if (x) x.click(); });
  await wait(900);
  note('back-to-finale', await p.evaluate(() => ({ open: window.__spoolPack.open(), parade: window.__spoolPack.parade(), bed: window.__spoolPack.bed(), track: window.__spoolPack.track() })));
  await p.evaluate(() => { const h = document.getElementById('fin-home'); if (h) h.click(); });
  await wait(700);
  note('after-finale', await p.evaluate(() => ({ open: window.__spoolPack.open(), screen: document.body.getAttribute('data-arcade-screen'), bed: window.__spoolPack.bed() })));

  // ---- a real race via the four buttons ----
  await p.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('home', true); });
  await wait(600);
  const clickBtn = sel => p.evaluate(s => { const b = document.querySelector(s); if (b) { b.click(); return true; } return false; }, sel);
  await clickBtn('.cab-btn[aria-label*="SELECT"]');
  await wait(1000);
  note('race-phase-after-select', await p.evaluate(() => { try { return window.__spoolP2.state().phase; } catch (e) { return 'n/a'; } }));
  await p.screenshot({ path: path.join(outDir, 'journey-staging-portrait.png') });
  const t0 = Date.now();
  let nosHeld = false, runSince = 0;
  while (Date.now() - t0 < 50000) {
    const st = await p.evaluate(() => { try { return { phase: window.__spoolP2.state().phase }; } catch (e) { return { phase: 'n/a' }; } });
    if (st.phase === 'done') break;
    if (st.phase === 'burnout') { await clickBtn('.cab-btn[aria-label*="SHIFT"]'); await wait(500); }
    else if (st.phase === 'tree') { await wait(160); await clickBtn('.cab-btn[aria-label*="SHIFT"]'); await wait(300); }
    else if (st.phase === 'racing') {
      if (!runSince) runSince = Date.now();
      await clickBtn('.cab-btn[aria-label*="SHIFT"]');
      if (!nosHeld && Date.now() - runSince > 5000) { nosHeld = true; await clickBtn('.cab-btn[aria-label*="NITROUS"]'); }
      await wait(620);
    } else await wait(400);
  }
  await wait(1200);
  note('race-final', await p.evaluate(() => {
    let pb = null; try { pb = JSON.parse(localStorage.getItem('spoolclub_voice_pb') || 'null'); } catch (e) {}
    return { phase: window.__spoolP2.state().phase, pbKeys: pb ? Object.keys(pb) : [] };
  }));
  await p.screenshot({ path: path.join(outDir, 'journey-result-portrait.png') });

  note('pageerrors', errs);
  fs.writeFileSync(path.join(outDir, 'journey-log.json'), JSON.stringify(log, null, 1));
  await b.close(); s.kill();
  console.log('JOURNEY DONE');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
