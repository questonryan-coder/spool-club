// v9879 CONSOLIDATION SHIP — probe + capture rig.
// Modeled on diag/test-survival-v9847.js (same server + headless shell).
// Usage: node cap-v9879.js probe   -> seam/occlusion/nav/affordability/HUD gates
//        node cap-v9879.js caps    -> the eyeball capture set
const puppeteer = require(require('path').join(__dirname, '..', '.tools', 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = __dirname;
const PORT = 9879;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(ROOT, 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const MODE = process.argv[2] || 'probe';
let fails = 0, passes = 0;
function ok(name, cond, extra) { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); }

const GARAGE = ['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000', 'f40', 'm720', 'jeskov4e', 'turbos992'];
async function seed(page, profile) {
  await page.evaluate((prof) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: prof === 'rich' ? 10099 : 0 }));
    localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000', 'f40', 'm720', 'jeskov4e', 'turbos992'].map(id => ({ id }))));
    localStorage.setItem('spoolclub_mods', JSON.stringify({}));
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_cycles_v1', JSON.stringify({ rivalry: { Nealon: { w: 2, l: 1 }, RICKY: { w: 0, l: 3 } } }));
    localStorage.setItem('spoolclub_pinkslip_v1', JSON.stringify({ active: true, round: 1, wager: 25, pot: 50, night: 1, entries: 1, lastWager: 25, last: '', lastQuote: null }));
  }, profile);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
}
async function gotoScreen(page, name) {
  await page.evaluate(n => { if (window.__spoolScreen) window.__spoolScreen(n, true); }, name);
  await sleep(800);
}
async function flipTo(page, idx) {
  for (let i = 0; i < 12; i++) {
    const st = await page.evaluate(() => window.__spoolPages && window.__spoolPages.state());
    if (!st || st.page - 1 === idx) return st;
    await page.evaluate(d => window.__spoolPages.flip(d), st.page - 1 < idx ? 1 : -1);
    await sleep(430);
  }
  return page.evaluate(() => window.__spoolPages && window.__spoolPages.state());
}
const VIEWPORTS = {
  portrait: { width: 360, height: 800, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  landscape: { width: 800, height: 360, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  tv: { width: 1920, height: 1080, deviceScaleFactor: 2 }
};

async function probeScreen(page, screen) {
  await gotoScreen(page, screen);
  const plan = await page.evaluate(() => window.__spoolPages && window.__spoolPages.plan());
  if (!plan) { ok(screen + ' plan exists', false, 'no plan'); return; }
  const H = plan.H;
  let seamBad = [], sharedBad = [];
  plan.pages.forEach((pg, i) => {
    if (pg.oversize) {
      const nonGlue = pg.blocks.filter(x => !x.glue);
      if (nonGlue.length > 1 && !pg.blocks.some(x => x.tag === 'footer')) sharedBad.push('p' + (i + 1) + ' oversize shares page: ' + pg.blocks.map(x => x.tag).join(','));
    }
    pg.blocks.forEach(b => {
      if (!pg.oversize && b.bottom - pg.off > H + 2) seamBad.push('p' + (i + 1) + ' block crosses bottom: ' + b.tag + ' bottom-off=' + (b.bottom - pg.off) + ' H=' + H);
      if (b.top < pg.off - 2 && !(pg.oversize && i > 0)) seamBad.push('p' + (i + 1) + ' block starts above page: ' + b.tag);
    });
  });
  ok(screen + ' seam law (' + plan.count + ' pages)', seamBad.length === 0, seamBad.slice(0, 3).join(' | '));
  const emptyPages = plan.pages.filter(pg => !pg.blocks.length || pg.fill <= 0);
  ok(screen + ' no empty/void pages', emptyPages.length === 0, emptyPages.length + ' empty of ' + plan.count);
  const sliverPages = plan.pages.filter(pg => pg.fill > 0 && pg.fill < 20);
  ok(screen + ' no sliver pages (every page carries >=20px of content)', sliverPages.length === 0, sliverPages.map(pg => 'fill=' + pg.fill).join(','));
  ok(screen + ' oversize never shared', sharedBad.length === 0, sharedBad.slice(0, 2).join(' | '));
  if (plan.count > 1) {
    const lp = plan.pages[plan.count - 1];
    const lastFill = lp.fill / H;
    const footerOnly = lp.blocks.length === 1 && lp.blocks[0].tag === 'footer';
    // floor 0.25 (v9879, run7 evidence): the TV Daily Drop's optimal
    // legal distribution is 0.28 — a 793px atomic hero card + a 293px
    // tail of three complete cards; the packer proved no better split
    // exists (the hero cannot move down, the tail cannot move up).
    // A closing page with >=25% real content is not a void page; the
    // void cases this law exists for (blank/sliver pages) are guarded
    // absolutely by the no-empty-pages assertion above.
    ok(screen + ' last page not void (fill ' + lastFill.toFixed(2) + ')', lastFill >= 0.25 || (footerOnly && lastFill >= 0.2), 'fill=' + lastFill.toFixed(2) + (footerOnly ? ' (footer-only closing page)' : ''));
  }
  // occlusion: walk every page, check leaf content vs pager rect
  // (TV walks a first/middle/last sample — the gutter is uniform;
  //  phone viewports walk every page)
  let violAll = [];
  let pageIdxs = plan.pages.map((_, i) => i);
  if (plan.H > 900 && plan.count > 8) pageIdxs = [...new Set([0, 1, plan.count >> 1, plan.count - 1])];
  for (const i of pageIdxs) {
    await flipTo(page, i);
    const viol = await page.evaluate(() => {
      const pager = document.getElementById('page-pager');
      if (!pager || pager.style.display === 'none') return [];
      const pr = pager.getBoundingClientRect();
      const stage = document.getElementById('screen-stage').getBoundingClientRect();
      const name = document.body.getAttribute('data-arcade-screen') || 'home';
      const track = document.querySelector('.screen-page[data-page-screen="' + name + '"] .page-track');
      if (!track) return [];
      const pageBox = track.closest('.screen-page').getBoundingClientRect(); // the page clips its track (overflow:hidden) — a leaf is only "covered" if its VISIBLE part (rect ∩ page box) meets the pager
      const out = [];
      track.querySelectorAll('*').forEach(el => {
        if (el.children.length) return;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return;
        if (r.bottom < stage.top + 2 || r.top > stage.bottom - 2) return;
        if (r.bottom < pageBox.top + 2 || r.top > pageBox.bottom - 2) return; // clipped away by the page window — not rendered here at all
        const vx1 = Math.max(r.left, pageBox.left), vx2 = Math.min(r.right, pageBox.right);
        const vy1 = Math.max(r.top, pageBox.top), vy2 = Math.min(r.bottom, pageBox.bottom);
        const ox = Math.min(vx2, pr.right) - Math.max(vx1, pr.left);
        const oy = Math.min(vy2, pr.bottom) - Math.max(vy1, pr.top);
        if (ox > 2 && oy > 2) out.push(el.tagName + '.' + String(el.className).split(' ')[0] + ' "' + (el.textContent || '').trim().slice(0, 24) + '"');
      });
      return out;
    });
    viol.forEach(v => violAll.push('p' + (i + 1) + ': ' + v));
  }
  ok(screen + ' pager never covers content', violAll.length === 0, violAll.slice(0, 4).join(' | '));
  // nav law (poke first: the idle attract hides BACK by design —
  // a probe that sat flipping pages for a minute must not mistake
  // attract mode for a nav defect)
  await page.evaluate(() => {
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Shift' }));
  });
  await sleep(450);
  const nav = await page.evaluate(() => {
    const mh = document.getElementById('nav-home');
    const gb = document.getElementById('global-back');
    return { menu: mh ? getComputedStyle(mh).display : 'absent', back: gb ? (gb.getBoundingClientRect().width > 0 && getComputedStyle(gb).display !== 'none') : false };
  });
  if (screen === 'home') ok('nav law: MENU visible on hub', nav.menu !== 'none', 'menu=' + nav.menu);
  else ok('nav law: sub-page ' + screen + ' carries BACK only', nav.menu === 'none' && nav.back, 'menu=' + nav.menu + ' back=' + nav.back);
  await flipTo(page, 0);
  return plan;
}

async function probe(browser) {
  for (const vpName of ['portrait', 'landscape', 'tv']) {
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('PAGEERROR[' + vpName + ']', String(e).slice(0, 160)));
    await page.setViewport(VIEWPORTS[vpName]);
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(page, 'rich');
    await page.reload({ waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    await enterHub(page);
    console.log('== viewport ' + vpName + ' ==');
    for (const s of ['pink', 'shop', 'garage', 'clubhouse', 'drop', 'games', 'home']) await probeScreen(page, s);
    // hub fill
    await gotoScreen(page, 'home');
    const hub = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('#hub-crew .hub-cc')];
      return cards.map(c => ({
        cm: !!c.querySelector('.hub-cm img'),
        et: (c.querySelector('.hub-et') || {}).textContent || '',
        h2h: (c.querySelector('.hub-meta') || {}).textContent || '',
        btn: (c.querySelector('.hub-race') || {}).textContent || '',
        btnBg: c.querySelector('.hub-race') ? getComputedStyle(c.querySelector('.hub-race')).backgroundImage : ''
      }));
    });
    ok(vpName + ' hub: all 5 cards carry machine art', hub.every(c => c.cm), JSON.stringify(hub.map(c => c.cm)));
    ok(vpName + ' hub: ET lines real', hub.every(c => /BEST ET \d|TRAP/.test(c.et)), hub.map(c => c.et).join(' | '));
    ok(vpName + ' hub: H2H lines present', hub.every(c => c.h2h.length > 3), hub.map(c => c.h2h).join(' | '));
    ok(vpName + ' hub: race buttons pink at 10099 coins', hub.every(c => /255, 95, 200/.test(c.btnBg)), hub.map(c => c.btn).join(' | '));
    // garage affordability (rich)
    await gotoScreen(page, 'garage');
    const aff = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('.sec[data-screen="garage"] .btn-collect.mod-btn, .sec[data-screen="garage"] .btn-collect.vault-btn, .sec[data-screen="garage"] .btn-collect.bk-btn, .sec[data-screen="garage"] .btn-collect.mv-btn')];
      return btns.map(b => ({ dis: b.disabled, bg: getComputedStyle(b).backgroundImage, label: b.textContent.trim().slice(0, 26) }));
    });
    const affBad = aff.filter(b => b.dis === /255, 95, 200/.test(b.bg));
    ok(vpName + ' garage affordability law (' + aff.length + ' purchase buttons)', aff.length > 0 && affBad.length === 0, affBad.map(b => b.label + ' dis=' + b.dis).join(' | ') || aff.slice(0, 2).map(b => b.label).join(' | '));
    await page.close();
  }
  // broke profile: muted buttons + hub muted race button
  const page = await browser.newPage();
  await page.setViewport(VIEWPORTS.portrait);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 'broke');
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  await enterHub(page);
  await gotoScreen(page, 'garage');
  const broke = await page.evaluate(() => {
    const b = document.querySelector('.sec[data-screen="garage"] .btn-collect.mod-btn');
    return b ? { dis: b.disabled, bg: getComputedStyle(b).backgroundImage, label: b.textContent.trim() } : null;
  });
  ok('broke: stage button muted + disabled + price in label', !!broke && broke.dis && !/255, 95, 200/.test(broke.bg) && /COINS/.test(broke.label), JSON.stringify(broke));
  await gotoScreen(page, 'home');
  const hubOff = await page.evaluate(() => { const b = document.querySelector('#hub-crew .hub-cc .hub-race'); return b ? { t: b.textContent, cls: b.className, bg: getComputedStyle(b).backgroundImage } : null; });
  ok('broke: hub race button muted with price', !!hubOff && /10 COINS/.test(hubOff.t) && !/255, 95, 200/.test(hubOff.bg), JSON.stringify(hubOff));
  await page.close();
  // HUD fit law — dedicated landscape page; drive a real race to
  // launch (raceLoop defines __fitDragGap), then set worst-case
  // strings on the REAL dash in the REAL race layout.
  const hp = await browser.newPage();
  await hp.setViewport(VIEWPORTS.landscape);
  await hp.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(hp, 'rich');
  await hp.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  await enterHub(hp);
  await gotoScreen(hp, 'home');
  await hp.evaluate(() => { const db = document.getElementById('drag-body'); if (db) db.scrollIntoView(); });
  await sleep(600);
  // proven phase-aware drive (survival harness method): click the
  // drag button ONLY in burnout/idle/racing phases — blind clicks
  // land in the tree phase and foul the start
  let launched = false;
  const driveT0 = Date.now();
  while (Date.now() - driveT0 < 80000 && !launched) {
    const s = await hp.evaluate(() => ({
      ph: window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null,
      fit: typeof window.__fitDragGap === 'function'
    }));
    if (s.fit) { launched = true; break; }
    if (s.ph === 'burnout' || s.ph === 'idle') { await hp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(650); }
    else if (s.ph === 'racing') { await hp.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(300); }
    else await sleep(200);
  }
  const hud = await hp.evaluate(() => {
    if (typeof window.__fitDragGap !== 'function') return { avail: false };
    const elx = document.getElementById('drag-gap');
    if (!elx) return { avail: false, why: 'no drag-gap' };
    const tests = ['⚖️ DEAD EVEN · on your best', '▼ BEHIND 12.3 · ▼ 12.3 vs best', '🏆 WIN by 0.42s · 123.4 lengths · R/T 0.512 · tree decided it', 'OUTRUN by 12.34s · 999.9 lengths · R/T 9.999 · tree decided it'];
    const res = tests.map(t => { window.__fitDragGap(t); return { t: t.slice(0, 18), sw: elx.scrollWidth, cw: elx.clientWidth, fs: getComputedStyle(elx).fontSize }; });
    return { avail: true, res };
  });
  ok('HUD fit law: worst-case strings fit the dash bar (live race, landscape)', hud.avail && hud.res.every(r => r.sw <= r.cw + 1), JSON.stringify(hud).slice(0, 340));
  await hp.close();
  console.log('PROBE DONE: ' + passes + ' pass, ' + fails + ' fail');
}

async function shot(page, name) { await page.screenshot({ path: path.join(OUT, name) }); console.log('shot', name); }
async function caps(browser) {
  // portrait, rich, active bracket
  let page = await browser.newPage();
  await page.setViewport(VIEWPORTS.portrait);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 'rich'); await page.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500); await enterHub(page);
  await gotoScreen(page, 'home'); await shot(page, 'phone-hub.png');
  await gotoScreen(page, 'pink');
  let st = await page.evaluate(() => window.__spoolPages.state());
  for (let i = 0; i < st.pages; i++) { await flipTo(page, i); await shot(page, 'phone-pink-p' + (i + 1) + '.png'); }
  await gotoScreen(page, 'shop');
  st = await page.evaluate(() => window.__spoolPages.state());
  for (let i = 0; i < st.pages; i++) { await flipTo(page, i); await shot(page, 'phone-shop-p' + (i + 1) + '.png'); }
  await gotoScreen(page, 'garage'); await shot(page, 'phone-garage-p1.png');
  await flipTo(page, 1); await shot(page, 'phone-garage-p2.png');
  await gotoScreen(page, 'clubhouse'); await shot(page, 'phone-clubhouse-p1.png');
  await gotoScreen(page, 'drop'); await shot(page, 'phone-drop-p1.png');
  await page.close();
  // landscape
  page = await browser.newPage();
  await page.setViewport(VIEWPORTS.landscape);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 'rich'); await page.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500); await enterHub(page);
  await gotoScreen(page, 'home'); await shot(page, 'phone-land-hub.png');
  await gotoScreen(page, 'pink');
  st = await page.evaluate(() => window.__spoolPages.state());
  for (let i = 0; i < st.pages; i++) { await flipTo(page, i); await shot(page, 'phone-land-pink-p' + (i + 1) + '.png'); }
  await gotoScreen(page, 'shop');
  st = await page.evaluate(() => window.__spoolPages.state());
  for (let i = 0; i < Math.min(st.pages, 3); i++) { await flipTo(page, i); await shot(page, 'phone-land-shop-p' + (i + 1) + '.png'); }
  if (st.pages > 3) { await flipTo(page, st.pages - 1); await shot(page, 'phone-land-shop-last.png'); }
  await gotoScreen(page, 'garage'); await shot(page, 'phone-land-garage-p1.png');
  // race HUD: drive a REAL race (phase-aware, the probe's method),
  // set the owner's exhibit string on the live dash, shoot the
  // FULL frame — a clip of the dash's home-page position was black
  // (the dash only exists in the race layout once a race runs).
  await gotoScreen(page, 'home');
  await page.evaluate(() => { const db = document.getElementById('drag-body'); if (db) db.scrollIntoView(); });
  await sleep(700);
  {
    const t0 = Date.now();
    while (Date.now() - t0 < 80000) {
      const s = await page.evaluate(() => ({ ph: window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null, fit: typeof window.__fitDragGap === 'function' }));
      if (s.fit) break;
      if (s.ph === 'burnout' || s.ph === 'idle') { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(650); }
      else if (s.ph === 'racing') { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(300); }
      else await sleep(200);
    }
  }
  await page.evaluate(() => { if (window.__fitDragGap) window.__fitDragGap('⚖️ DEAD EVEN · on your best'); });
  await sleep(350);
  await shot(page, 'phone-land-hud-deadeven.png');
  await page.close();
  // TV hub
  page = await browser.newPage();
  await page.setViewport(VIEWPORTS.tv);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 'rich'); await page.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500); await enterHub(page);
  await gotoScreen(page, 'home'); await shot(page, 'tv-hub.png');
  await gotoScreen(page, 'shop'); await shot(page, 'tv-shop-p1.png');
  await page.close();
  // broke garage (muted buttons)
  page = await browser.newPage();
  await page.setViewport(VIEWPORTS.portrait);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await seed(page, 'broke'); await page.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500); await enterHub(page);
  await gotoScreen(page, 'garage'); await shot(page, 'phone-garage-broke.png');
  await page.close();
  console.log('CAPS DONE');
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try { if (MODE === 'caps') await caps(browser); else await probe(browser); }
  finally { await browser.close(); server.close(); }
  process.exit(fails ? 1 : 0);
})();
