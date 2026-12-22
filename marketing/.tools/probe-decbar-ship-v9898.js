"use strict";
/* probe-decbar-ship-v9898.js — store crew's owed frame, taken during
   the v9898 ship pass: the Streak Ladder BANK IT / RUN IT bar painted
   in the race-fs popout, 1920x1080, saved as the store pack's
   04-streak-decision.png. Serves THIS worktree (v9898 shipped tree;
   its index.html + sw.js are md5-identical to the live origin —
   the rig's headless Chrome cannot traverse the egress proxy to the
   live origin: ERR_TUNNEL_CONNECTION_FAILED, while curl verifies the
   bytes). Real player path, real timers. Adapted from
   probe-decbar-v9897.js with only the output paths changed. */
const fs = require("fs"), path = require("path"), http = require("http");
const TOOLS = __dirname;
const puppeteer = require(path.join(TOOLS, "node_modules", "puppeteer-core"));
const EXE = path.join(TOOLS, "chrome-headless-shell", "linux-161.0.8218.0", "chrome-headless-shell-linux64", "chrome-headless-shell");
const ROOT = path.join(TOOLS, "..", "..");
const OUTDIR = path.join(ROOT, "marketing", "store-update-2026-12-22", "shots");
fs.mkdirSync(OUTDIR, { recursive: true });
const SC = process.argv[2] || "A";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".json": "application/json", ".webmanifest": "application/manifest", ".svg": "image/svg+xml" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html"; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); res.end(d); }); });
const CONF = {
  A: { vp: { width: 1920, height: 1080 }, mobile: false },
  B: { vp: { width: 1280, height: 720 }, mobile: false },
  C: { vp: { width: 915, height: 412 }, mobile: true }
}[SC];
const R = { scenario: SC, startedAt: new Date().toISOString(), errors: [] };
function save() { try { fs.writeFileSync(path.join(OUTDIR, "04-streak-decision.probe.json"), JSON.stringify(R, null, 1)); } catch (e) {} }

async function main() {
  await new Promise(r => server.listen(0, r));
  const BASE = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await puppeteer.launch({ executablePath: EXE, args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage();
  page.on("pageerror", e => { R.errors.push(String(e).slice(0, 160)); save(); });
  if (CONF.mobile) {
    await page.emulate({ viewport: { width: CONF.vp.width, height: CONF.vp.height, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36" });
  } else {
    await page.setViewport({ width: CONF.vp.width, height: CONF.vp.height, deviceScaleFactor: 1 });
  }
  async function gotoGame() {
    for (let i = 0; i < 3; i++) {
      try { await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 120000 }); await page.waitForFunction(() => !!window.__spoolP2, { timeout: 90000 }); await sleep(2000); return; }
      catch (e) { await sleep(2500); }
    }
    throw new Error("gotoGame failed");
  }
  await gotoGame();
  await page.evaluate(() => {
    localStorage.setItem("spoolclub_coins", JSON.stringify({ bal: 9999 }));
    localStorage.setItem("spoolclub_welcomed", "true");
    localStorage.setItem("spoolclub_tutorial_done", "1");
    localStorage.setItem("spoolclub_owned", JSON.stringify(["p996", "vector"]));
    localStorage.setItem("spoolclub_garage", JSON.stringify(["p996", "vector"].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem("spoolclub_pick", "p996");
  });
  await gotoGame();
  await page.evaluate(() => { const eb = document.getElementById("enter-btn"); const it = document.getElementById("intro"); if (eb && it && !it.hidden) eb.click(); const ok = document.getElementById("ws-ok"); if (ok) ok.click(); });
  await sleep(1200);

  const tick = () => page.evaluate(() => {
    const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
    const cb = window.__spoolCombo ? window.__spoolCombo.state() : null;
    const bar = document.querySelectorAll("#dec-bar")[0] || null;
    let barInfo = null;
    if (bar) {
      const cs = getComputedStyle(bar);
      const r = bar.getBoundingClientRect();
      barInfo = { inline: bar.style.display || "", inlinePrio: bar.style.getPropertyPriority("display"), computed: cs.display, h: Math.round(r.height), w: Math.round(r.width), x: Math.round(r.x), y: Math.round(r.y), bankTxt: (document.getElementById("dec-bank") || {}).textContent || "" };
    }
    const nd = (() => { const n = document.getElementById("tach-needle"); if (!n) return null; const m = /rotate\((-?[\d.]+)/.exec(n.getAttribute("transform") || ""); return m ? Math.round((parseFloat(m[1]) + 120) / 2.4) : null; })();
    return { phase: st ? st.phase : null, combo: cb, bar: barInfo, needle: nd, fs: document.body.classList.contains("race-fs") };
  }).catch(() => null);
  const clickDrag = () => page.evaluate(() => { const b = document.getElementById("drag-btn"); if (b) b.click(); }).catch(() => {});

  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival("vector"); const d = document.getElementById("drag-body"); if (d) d.scrollIntoView({ block: "start" }); }).catch(() => {});
  await sleep(500);
  await clickDrag();
  let staged = false, lastShift = 0, decSeen = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await tick();
    if (!s || !s.phase) { await sleep(30); continue; }
    if (s.phase === "staging" && !staged) { staged = true; await clickDrag(); }
    if (s.phase === "done" || s.phase === "foul") { R.endPhase = s.phase; break; }
    if (s.phase === "greenwait" && s.needle !== null && s.needle >= 74 && s.needle <= 89) await clickDrag();
    if (s.phase === "racing" && s.combo) {
      const c = s.combo;
      if (c.dec) {
        if (!decSeen) {
          decSeen = true;
          R.decision = { combo: c, bar: s.bar, fs: s.fs };
          await page.screenshot({ path: path.join(OUTDIR, "04-streak-decision.png") }).catch(() => {});
          // mouse-only player: click the BANK IT button itself
          const clicked = await page.evaluate(() => { const b = document.getElementById("dec-bank"); if (!b) return false; b.click(); return true; }).catch(() => false);
          await sleep(450);
          const after = await tick();
          R.afterBankClick = { clicked, combo: after ? after.combo : null, bar: after ? after.bar : null };
          R.verdict = (s.bar && s.bar.computed === "flex" && s.bar.h > 0 && after && after.combo && !after.combo.dec && after.combo.bank > 0)
            ? "PASS: bar painted (computed flex, real rect) in popout and BANK IT click banked the pot"
            : "CHECK: see decision/afterBankClick records";
          break;
        }
      }
      if (c.zone && c.gear < c.shifts && !c.dec) {
        const now = Date.now();
        if (c.pct >= c.zone[0] + 2 && c.pct <= c.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(); }
      }
    }
    await sleep(16);
  }
  if (!decSeen) R.verdict = "decision never went live in this race";
  R.finishedAt = new Date().toISOString(); save();
  console.log(JSON.stringify(R, null, 1));
  await browser.close(); server.close();
}
main().catch(e => { R.fatal = String(e && e.message || e); save(); console.log(JSON.stringify(R, null, 1)); process.exit(1); });
