// probe-v9895: PHONE-AUDIT FIX PASS evidence — items 1-12.
// Run BEFORE and AFTER the fix with PROBE_OUT=<dir>. Same captures both
// runs so the report can pair them. Cars: p996 "Fried Egg" vs vector
// "Cockpit" (the owner's exact matchup from his screenshots).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.PROBE_OUT ? path.resolve(process.env.PROBE_OUT) : path.resolve(__dirname, '../proof-v9895');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const LOG = [];
function log(tag, obj) { const line = { tag, ...(typeof obj === 'object' ? obj : { msg: obj }) }; LOG.push(line); console.log(tag, JSON.stringify(obj)); }

async function setup(browser, vp, opts = {}) {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.setViewport(Object.assign({ deviceScaleFactor: 2, isMobile: true, hasTouch: true }, vp));
  await page.goto('http://127.0.0.1:9915/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate((o) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
    if (o.freshTut) { localStorage.removeItem('spoolclub_tutorial_done'); } else { localStorage.setItem('spoolclub_tutorial_done', '1'); }
  }, opts);
  await page.goto('http://127.0.0.1:9915/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  if (!opts.freshTut) {
    await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
    await sleep(500);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {});
  await sleep(600);
  return page;
}
const phaseOf = page => page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
const clickDrag = page => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
async function toGreen(page) {
  await clickDrag(page);
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const ph = await phaseOf(page);
    if (ph === 'greenwait' || ph === 'tree1' || ph === 'tree2' || ph === 'tree3') return true;
    if (ph === 'staging' && !staged) { staged = true; await clickDrag(page); }
    if (ph === 'racing') return false;
    await sleep(50);
  }
  return false;
}
async function launchIn(page) {
  const t0 = Date.now(); let grnAt = 0;
  while (Date.now() - t0 < 30000) {
    const s = await page.evaluate(() => {
      const nd = document.getElementById('tach-needle');
      let pct = null;
      if (nd) { const m = /rotate\((-?[\d.]+)/.exec(nd.getAttribute('transform') || ''); if (m) pct = Math.round((parseFloat(m[1]) + 120) / 2.4); }
      const tg = window.__treeGeom;
      return { needle: pct, grn: !!(tg && tg.bulbs && tg.bulbs.grn) };
    }).catch(() => null);
    if (s && s.grn) {
      if (!grnAt) grnAt = Date.now();
      const n = s.needle;
      if (n !== null && n >= 74 && n <= 89) { await clickDrag(page); break; }
      if (Date.now() - grnAt > 5000) { await clickDrag(page); break; }
    }
    await sleep(8);
  }
  const t1 = Date.now();
  while (Date.now() - t1 < 8000) { const ph = await phaseOf(page); if (ph === 'racing' || ph === 'foul') break; await sleep(40); }
}
async function driveToDone(page, sample) {
  const t0 = Date.now(); let lastShift = 0;
  while (Date.now() - t0 < 90000) {
    const s = await page.evaluate(() => window.__spoolCombo ? window.__spoolCombo.state() : null).catch(() => null);
    if (!s) break;
    if (s.phase === 'done' || s.phase === 'foul') break;
    if (s.phase === 'racing') {
      if (sample) await sample(page, s);
      if (s.zone && s.gear < s.shifts) {
        const now = Date.now();
        if (s.pct >= s.zone[0] + 2 && s.pct <= s.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(page); }
      }
    }
    await sleep(14);
  }
}
async function waitResult(page) {
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const done = await page.evaluate(() => document.body.className.includes('race-result')).catch(() => false);
    if (done) break;
    await sleep(150);
  }
  await sleep(600);
  await page.evaluate(() => { if (document.body.classList.contains('initials-open')) { const bs = [...document.querySelectorAll('button')]; const sk = bs.find(b => /^skip$/i.test((b.textContent || '').trim())); if (sk) sk.click(); } }).catch(() => {});
  await sleep(300);
}
const rectOf = (page, sel) => page.evaluate((s) => {
  const e = document.querySelector(s); if (!e) return null;
  const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), display: cs.display, opacity: cs.opacity, text: (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
}, sel).catch(() => null);

/* ============ SECTION 1: staging — items 1, 2, 3, 7, 8(fresh) ============ */
async function stagingSection(browser, vp, tag) {
  const page = await setup(browser, vp);
  const idle = await page.evaluate(() => window.__treeGeom ? { bulbs: window.__treeGeom.bulbs, phase: window.__treeGeom.phase } : null).catch(() => null);
  log('staging-idle-' + tag, idle || {});
  await page.screenshot({ path: path.join(OUT, 'staging-idle-' + tag + '.png') });
  // start the run; poll fast for shift-cue + staging pops through the tree
  const poll = page.evaluate(async () => {
    const sleep2 = ms => new Promise(r => setTimeout(r, ms));
    const out = { shiftCueAtStaging: [], pops: [], phases: [] };
    let lastPhase = '';
    const t0 = Date.now();
    while (Date.now() - t0 < 26000) {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      const ph = st ? st.phase : null;
      if (ph !== lastPhase) { out.phases.push(ph); lastPhase = ph; }
      const cue = document.getElementById('shift-cue');
      if (cue && ph && ph !== 'racing' && ph !== 'done') {
        const cs = getComputedStyle(cue);
        const op = parseFloat(cs.opacity || '0');
        if (op > 0.05 && /SHIFT/.test(cue.textContent || '')) out.shiftCueAtStaging.push({ phase: ph, opacity: op, text: cue.textContent });
      }
      const pop = document.querySelector('.dragpop');
      if (pop && /COLD|WARM|HOT|SMOKE/.test(pop.textContent || '')) {
        const r = pop.getBoundingClientRect();
        const dup = out.pops.length && Math.abs(out.pops[out.pops.length - 1].w - Math.round(r.width)) < 4;
        if (!dup) out.pops.push({ phase: ph, text: (pop.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vw: window.innerWidth });
      }
      if (ph === 'greenwait') break;
      await sleep2(25);
    }
    return out;
  }).catch(e => ({ err: String(e) }));
  await clickDrag(page);
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 20000) { const ph = await phaseOf(page); if (ph === 'staging' && !staged) { staged = true; await clickDrag(page); } if (ph === 'burnout' || ph === 'tree1') break; await sleep(60); }
  const pollRes = await poll;
  log('staging-poll-' + tag, pollRes);
  // capture the staging frame (tree sequence running / K at post)
  await page.screenshot({ path: path.join(OUT, 'staging-tree-' + tag + '.png') });
  return page;
}

/* ============ SECTION 2: race — items 4, 5, 6 ============ */
async function raceSamples(page) {
  const acc = { minRivRearX: 1e9, minAt: null, midShot: false, W: null };
  const sampler = async (pg, s) => {
    const g = await pg.evaluate(() => {
      const k = window.__kGeom, o = window.__objGeom;
      return k ? { rivRearX: k.rivRearX, rivFrontX: k.rivFrontX, youRearX: k.youRearX, W: o ? o.W : null, mph: Math.round((window.__spoolP2.state() || {}).pMph || 0) } : null;
    }).catch(() => null);
    if (g) {
      acc.W = g.W;
      if (typeof g.rivRearX === 'number' && g.rivRearX < acc.minRivRearX) { acc.minRivRearX = g.rivRearX; acc.minAt = g; }
      if (!acc.midShot && g.mph >= 105 && g.mph <= 150) { acc.midShot = true; await pg.screenshot({ path: path.join(OUT, 'race-mid-' + raceSamples.tag + '.png') }); log('race-mid-shot', g); }
    }
  };
  await driveToDone(page, sampler);
  log('race-rival-edge-' + raceSamples.tag, { minRivRearX: Math.round(acc.minRivRearX * 10) / 10, W: acc.W, at: acc.minAt });
  return acc;
}

(async () => {
  await new Promise(r => server.listen(9915, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const PORTRAIT = { width: 412, height: 915 }, LAND = { width: 915, height: 412 };

  /* ---- landscape: staging + race + result + idle-after-race ---- */
  raceSamples.tag = 'landscape';
  {
    const page = await stagingSection(browser, LAND, 'landscape');
    await launchIn(page);
    await raceSamples(page);
    await waitResult(page);
    log('result-landscape', { msg: await rectOf(page, '#drag-msg'), slip: await rectOf(page, '.timeslip'), cont: await rectOf(page, '#arcade-continue'), p2: await rectOf(page, '#p2join-card') });
    await page.screenshot({ path: path.join(OUT, 'result-landscape.png') });
    // back to the deck: exit result, scroll to the strip, read the tree at idle
    await page.evaluate(() => { const x = document.getElementById('result-exit'); if (x) x.click(); const bs = [...document.querySelectorAll('#drag-msg button')]; const mb = bs.find(b => /MENU/.test(b.textContent || '')); if (mb) mb.click(); }).catch(() => {});
    await sleep(1200);
    await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }).catch(() => {});
    await sleep(800);
    const idle2 = await page.evaluate(() => window.__treeGeom ? { bulbs: window.__treeGeom.bulbs, phase: window.__treeGeom.phase } : null).catch(() => null);
    log('idle-after-race-landscape', idle2 || {});
    await page.screenshot({ path: path.join(OUT, 'staging-after-race-landscape.png') });
    await page.close();
  }

  /* ---- portrait: staging + race + result (items 9, 10 focus) ---- */
  raceSamples.tag = 'portrait';
  {
    const page = await stagingSection(browser, PORTRAIT, 'portrait');
    await launchIn(page);
    await raceSamples(page);
    await waitResult(page);
    const logo = await page.evaluate(() => {
      const img = document.querySelector('.timeslip .spool-logo-img') || document.querySelector('.timeslip img');
      if (!img) return null;
      const r = img.getBoundingClientRect(); const cs = getComputedStyle(img);
      return { w: Math.round(r.width), h: Math.round(r.height), naturalW: img.naturalWidth, naturalH: img.naturalHeight, opacity: cs.opacity, filter: cs.filter };
    }).catch(() => null);
    const msgInfo = await page.evaluate(() => { const m = document.getElementById('drag-msg'); return m ? { scrollH: m.scrollHeight, clientH: m.clientHeight, csBg: getComputedStyle(m).backgroundColor } : null; }).catch(() => null);
    log('result-portrait', { logo, msg: await rectOf(page, '#drag-msg'), msgInfo, slip: await rectOf(page, '.timeslip'), cont: await rectOf(page, '#arcade-continue'), p2: await rectOf(page, '#p2join-card') });
    await page.screenshot({ path: path.join(OUT, 'result-portrait-top.png') });
    await page.evaluate(() => { const m = document.getElementById('drag-msg'); if (m) m.scrollTop = m.scrollHeight; });
    await sleep(500);
    const afterScroll = await page.evaluate(() => {
      const slip = document.querySelector('.timeslip'); const cont = document.getElementById('arcade-continue'); const p2 = document.getElementById('p2join-card');
      const rows = slip ? [...slip.querySelectorAll('tr')] : [];
      const last = rows.length ? rows[rows.length - 1].getBoundingClientRect() : null;
      const cr = cont ? cont.getBoundingClientRect() : null; const pr = p2 ? pr.getBoundingClientRect() : null;
      const cs2 = p2 ? getComputedStyle(p2) : null;
      return { lastRowBottom: last ? Math.round(last.bottom) : null, lastRowText: last ? (last.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) : null,
               contTop: cr ? Math.round(cr.top) : null, contOn: cont ? cont.classList.contains('on') : null,
               p2Top: pr ? Math.round(pr.top) : null, p2Display: cs2 ? cs2.display : null, vh: window.innerHeight };
    }).catch(() => null);
    log('result-portrait-scrolled', afterScroll || {});
    await page.screenshot({ path: path.join(OUT, 'result-portrait-scrolled.png') });
    await page.close();
  }

  /* ---- hub: items 11, 12 ---- */
  {
    const page = await setup(browser, PORTRAIT, { freshTut: true });
    let tut = null;
    for (let i = 0; i < 14 && !tut; i++) { tut = await rectOf(page, '#spool-tut'); if (!tut || tut.display === 'none') { tut = null; await sleep(700); } }
    const tutInner = await page.evaluate(() => {
      const t = document.getElementById('spool-tut'); if (!t) return null;
      const d = t.firstElementChild; const r = t.getBoundingClientRect();
      return { cardW: Math.round(r.width), cardX: Math.round(r.x), vw: window.innerWidth, docScrollW: document.documentElement.scrollWidth,
               innerScrollW: d ? d.scrollWidth : null, innerClientW: d ? d.clientWidth : null, cardScrollW: t.scrollWidth, cardClientW: t.clientWidth };
    }).catch(() => null);
    log('hub-tutorial', { tut, tutInner });
    await page.screenshot({ path: path.join(OUT, 'hub-tutorial-portrait.png') });
    await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]'); if (sk) sk.click(); } });
    await sleep(700);
    const bar = await page.evaluate(() => {
      const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) }; };
      const xb = document.getElementById('xb-bar');
      const btns = xb ? [...xb.querySelectorAll('button')].map(b => ({ id: b.id, ...R(b) })) : [];
      const pager = [...document.querySelectorAll('body *')].find(e => /^\s*1\s*\/\s*6\s*$/.test(e.textContent || '') && e.children.length === 0);
      return { xbBar: R(xb), btns, pagerText: R(pager) };
    }).catch(() => null);
    log('hub-xbbar', bar || {});
    await page.screenshot({ path: path.join(OUT, 'hub-bar-portrait.png') });
    const q = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button')];
      const b = btns.find(x => /STANDARD RUN/.test(x.textContent || ''));
      if (b) b.scrollIntoView({ block: 'center' });
      return !!b;
    }).catch(() => false);
    await sleep(900);
    const over = await page.evaluate(() => {
      const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) }; };
      const btns = [...document.querySelectorAll('button')];
      const b = btns.find(x => /STANDARD RUN/.test(x.textContent || ''));
      const pill = document.getElementById('p2join-card');
      const br = R(b), pr = R(pill);
      let overlap = null;
      if (br && pr) { const ox = Math.max(0, Math.min(br.right, pr.right) - Math.max(br.x, pr.x)); const oy = Math.max(0, Math.min(br.bottom, pr.bottom) - Math.max(br.y, pr.y)); overlap = { ox, oy, area: ox * oy }; }
      return { found: !!b, btn: br, pill: pr, overlap };
    }).catch(() => null);
    log('hub-queston-pill', { scrolled: q, ...(over || {}) });
    await page.screenshot({ path: path.join(OUT, 'hub-queston-pill-portrait.png') });
    await page.close();
  }

  fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify(LOG, null, 1));
  await browser.close(); server.close();
  console.log('PROBE DONE');
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
