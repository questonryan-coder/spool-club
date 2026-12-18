// smoke-voice-v9845.js — KONG announcer checks for the character build:
// 11 line keys (10 LIVE5 + the new `standard` key), clip decode via
// render(), say() paths incl. the standard key, mute gate, beds under
// race, zero page errors. Adapted from smoke-voice-v9840.js.
const puppeteer = require('puppeteer-core');
const path = require('path');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9852;

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(900);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  await p.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const fails = [];
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  const api = await p.evaluate(() => {
    const v = window.__spoolVoice;
    if (!v) return null;
    return { version: v.version, lines: v.lines, sayT: typeof v.say, renderT: typeof v.render, mutedT: typeof v.muted, muted: v.muted() };
  });
  console.log('API', JSON.stringify(api));
  if (!api) fails.push('__spoolVoice missing');
  else {
    if (api.lines.length !== 11) fails.push('lines != 11: ' + api.lines.join(','));
    if (!api.lines.includes('standard')) fails.push('standard key missing from lines');
    if (api.sayT !== 'function' || api.renderT !== 'function' || api.mutedT !== 'function') fails.push('API surface incomplete');
  }
  const loaded = await p.evaluate(() => window.__spoolVoice.ready.then(n => n));
  console.log('PRELOAD loadedCount via ready:', loaded);
  if (loaded < 11) fails.push('only ' + loaded + '/11 clips decoded');
  const rends = await p.evaluate(async () => {
    const out = {};
    for (const k of ['staged', 'green', 'champion', 'standard']) {
      const buf = await window.__spoolVoice.render(k);
      out[k] = buf ? { dur: +buf.duration.toFixed(2), sr: buf.sampleRate, ch: buf.numberOfChannels } : null;
    }
    return out;
  });
  console.log('RENDER', JSON.stringify(rends));
  for (const k of ['staged', 'green', 'champion']) if (!rends[k] || rends[k].dur < 0.5) fails.push('render ' + k + ' bad: ' + JSON.stringify(rends[k]));
  if (!rends.standard) fails.push('render standard returned no buffer');
  else {
    if (rends.standard.dur < 3.2 || rends.standard.dur > 4.6) fails.push('standard clip duration out of family: ' + rends.standard.dur);
    if (rends.standard.sr !== 44100 || rends.standard.ch !== 2) fails.push('standard clip format off: ' + JSON.stringify(rends.standard));
  }
  const sayRes = await p.evaluate(() => {
    const r = {};
    r.sayStaged = window.__spoolVoice.say('staged', { force: true });
    r.sayStandard = window.__spoolVoice.say('standard', { force: true });
    r.sayBogus = window.__spoolVoice.say('bogus', { force: true });
    return r;
  });
  console.log('SAY', JSON.stringify(sayRes));
  if (sayRes.sayStaged !== true) fails.push('say(staged, force) did not start');
  if (sayRes.sayStandard !== true) fails.push('say(standard, force) did not start');
  if (sayRes.sayBogus !== false) fails.push('say(bogus) should be false');
  const muteRes = await p.evaluate(() => {
    localStorage.setItem('spoolclub_muted', 'true');
    const m = window.__spoolVoice.muted();
    const s = window.__spoolVoice.say('standard', {});
    localStorage.setItem('spoolclub_muted', 'false');
    return { muted: m, sayWhileMuted: s };
  });
  console.log('MUTE', JSON.stringify(muteRes));
  if (!muteRes.muted) fails.push('muted() did not read spoolclub_muted');
  if (muteRes.sayWhileMuted !== false) fails.push('say() ignored the mute gate');
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
  await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
  await wait(900);
  const phase = () => p.evaluate(() => window.__spoolP2.state().phase);
  const btn = id => p.evaluate(i => { var el = document.getElementById(i); if (el) el.click(); }, id);
  await btn('drag-btn');
  const t0 = Date.now(); let bedsSeen = null;
  while (Date.now() - t0 < 45000) {
    const ph = await phase();
    if (ph === 'done') break;
    if (ph === 'burnout') { await btn('drag-btn'); await wait(500); }
    else if (ph === 'racing') { await btn('drag-btn'); await wait(220); }
    else await wait(200);
    if (bedsSeen === null) bedsSeen = await p.evaluate(() => window.__spoolVoice.bedsActive());
  }
  const bedsEnd = await p.evaluate(() => window.__spoolVoice.bedsActive());
  console.log('BEDS during race:', bedsSeen, 'at done:', bedsEnd);
  if (bedsSeen !== true && bedsEnd !== true) fails.push('beds never activated under race');
  if (errs.length) fails.push('pageerrors: ' + errs.join(';'));
  await b.close(); s.kill();
  if (fails.length) { console.error('VOICE SMOKE V9845 FAILURES:\n' + fails.join('\n')); process.exit(1); }
  console.log('VOICE SMOKE V9845: ALL CLEAN');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
