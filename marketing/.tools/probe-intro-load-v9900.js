"use strict";
/* probe-intro-load-v9900.js — the owed phone load check for the intro
   wiring ship (v9900). Serves THIS worktree locally (the rig's headless
   Chrome cannot traverse the egress proxy to the live origin; curl
   verifies the bytes separately). Measures the real player path:
   cold load -> PRESS START tap -> intro video first frame / playing /
   stalls / ended-or-dismissed, under CDP network throttling at a
   phone viewport. Fresh incognito context per run (cold caches, SW
   registers fresh exactly like a first open on a real phone).

   Usage: node probe-intro-load-v9900.js <label> <profile> [runs]
     profile: slow4g = 1.6 Mbps down / 750 kbps up / 150 ms RTT
              fast4g = 10 Mbps down / 5 Mbps up / 50 ms RTT
              local  = no throttling (sanity)
   Prints one JSON object per run to stdout. */
const fs = require("fs"), path = require("path"), http = require("http");
const TOOLS = __dirname;
const puppeteer = require(path.join(TOOLS, "node_modules", "puppeteer-core"));
const EXE = path.join(TOOLS, "chrome-headless-shell", "linux-161.0.8218.0", "chrome-headless-shell-linux64", "chrome-headless-shell");
const ROOT = path.join(TOOLS, "..", "..");
const LABEL = process.argv[2] || "run";
const PROFILE = process.argv[3] || "slow4g";
const RUNS = parseInt(process.argv[4] || "2", 10);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".json": "application/json", ".webmanifest": "application/manifest", ".svg": "image/svg+xml" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html"; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream", "Content-Length": d.length }); res.end(d); }); });
const PROFILES = {
  slow4g: { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 },
  fast4g: { offline: false, latency: 50, downloadThroughput: 10 * 1024 * 1024 / 8, uploadThroughput: 5 * 1024 * 1024 / 8 },
  local: null
};

async function oneRun(browser, base, runIdx) {
  const ctx = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
  const page = await ctx.newPage();
  const R = { label: LABEL, profile: PROFILE, run: runIdx, errors: [] };
  page.on("pageerror", e => R.errors.push(String(e).slice(0, 140)));
  await page.emulate({ viewport: { width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36" });
  const cdp = await page.target().createCDPSession();
  if (PROFILES[PROFILE]) await cdp.send("Network.emulateNetworkConditions", PROFILES[PROFILE]);
  const t0 = Date.now();
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(e => R.errors.push("goto:" + String(e).slice(0, 100)));
  R.tDomMs = Date.now() - t0;
  // instrument the video element before the tap
  await page.evaluate(() => {
    const v = document.getElementById("intro-video");
    window.__iv = { ev: [], stalls: 0, stallMs: 0, lastWait: 0 };
    const log = n => window.__iv.ev.push([n, Math.round(performance.now())]);
    ["loadstart", "loadedmetadata", "loadeddata", "canplay", "canplaythrough", "playing", "waiting", "ended", "error", "stalled"].forEach(n => v.addEventListener(n, () => {
      log(n);
      if (n === "waiting") { window.__iv.stalls++; window.__iv.lastWait = performance.now(); }
      if (n === "playing" && window.__iv.lastWait) { window.__iv.stallMs += performance.now() - window.__iv.lastWait; window.__iv.lastWait = 0; }
    }));
    if (v.requestVideoFrameCallback) { const cb = () => { if (!window.__iv.firstFrame) window.__iv.firstFrame = Math.round(performance.now()); }; v.requestVideoFrameCallback(cb); }
    window.__iv.meta = { vw: v.videoWidth, vh: v.videoHeight, dur: v.duration, err: v.error && v.error.code };
  });
  await page.waitForSelector("#enter-btn", { visible: true, timeout: 30000 }).catch(() => R.errors.push("no enter-btn"));
  R.clickAbs = await page.evaluate(() => Math.round(performance.now())).catch(() => null);
  const tClick = Date.now();
  await page.tap("#enter-btn").catch(async () => { await page.click("#enter-btn").catch(e => R.errors.push("tap:" + String(e).slice(0, 80))); });
  // poll up to 16 s for end state: video ended, or intro dismissed (gone/display none)
  let endState = "timeout";
  for (let i = 0; i < 160; i++) {
    await sleep(100);
    const s = await page.evaluate(() => {
      const el = document.getElementById("intro"), v = document.getElementById("intro-video");
      return { gone: el.classList.contains("gone") || el.style.display === "none", ended: v.ended, ct: Math.round(v.currentTime * 100) / 100, rs: v.readyState };
    }).catch(() => ({ gone: true }));
    R.lastCt = s.ct; R.lastRs = s.rs;
    if (s.ended) { endState = "ended"; break; }
    if (s.gone) { endState = "dismissed"; break; }
  }
  R.endState = endState;
  R.tTotalMs = Date.now() - tClick;
  const iv = await page.evaluate(() => window.__iv).catch(() => null);
  if (iv) {
    const at = n => { const e = iv.ev.find(x => x[0] === n); return e ? e[1] : null; };
    R.ev = iv.ev;
    R.firstFrameAbs = iv.firstFrame || null;
    R.stalls = iv.stalls; R.stallMs = Math.round(iv.stallMs);
    R.meta = iv.meta;
    // event times relative to the tap: the tap happened after instrumentation;
    // report raw performance.now stamps plus page-load-relative deltas in analysis.
    R.tPlayingAbs = at("playing"); R.tCanplayAbs = at("canplay"); R.tLoadeddataAbs = at("loadeddata");
    if (R.clickAbs != null) {
      const rel = a => (a == null ? null : a - R.clickAbs);
      R.msClickToPlaying = rel(R.tPlayingAbs);
      R.msClickToCanplay = rel(R.tCanplayAbs);
      R.msClickToLoadeddata = rel(R.tLoadeddataAbs);
      R.msClickToFirstFrame = rel(R.firstFrameAbs);
    }
  }
  await ctx.close().catch(() => {});
  return R;
}

async function main() {
  await new Promise(r => server.listen(0, r));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await puppeteer.launch({ executablePath: EXE, args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"] });
  for (let i = 1; i <= RUNS; i++) {
    const R = await oneRun(browser, base, i);
    console.log(JSON.stringify(R));
  }
  await browser.close();
  server.close();
}
main().catch(e => { console.error("FATAL", e); process.exit(1); });
