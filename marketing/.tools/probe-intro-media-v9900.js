"use strict";
/* probe-intro-media-v9900.js — isolated media load instrument for the
   v9900 intro ship decision. The full-page probe conflates page weight
   (identical for every candidate) with file weight (the variable under
   test), and the house server lacks Range support; production
   (GitHub Pages) serves Range over HTTP/2. This probe serves ONE file
   at a time behind a minimal tap-to-play page, Range-capable, phone
   viewport, CDP throttling — the file is the only variable.

   Usage: node probe-intro-media-v9900.js <file.mp4> <profile> [runs]
     profile: slow4g = 1.6 Mbps / 750 kbps / 150 ms RTT
              fast4g = 10 Mbps / 5 Mbps / 50 ms RTT
              local  = unthrottled sanity
   Prints one JSON object per run. */
const fs = require("fs"), path = require("path"), http = require("http");
const TOOLS = __dirname;
const puppeteer = require(path.join(TOOLS, "node_modules", "puppeteer-core"));
const EXE = path.join(TOOLS, "chrome-headless-shell", "linux-161.0.8218.0", "chrome-headless-shell-linux64", "chrome-headless-shell");
const FILE = path.resolve(process.argv[2]);
const PROFILE = process.argv[3] || "slow4g";
const RUNS = parseInt(process.argv[4] || "2", 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROFILES = {
  slow4g: { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 },
  fast4g: { offline: false, latency: 50, downloadThroughput: 10 * 1024 * 1024 / 8, uploadThroughput: 5 * 1024 * 1024 / 8 },
  local: null
};
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#05070a}video{width:100vw;height:auto;display:block}button{width:90vw;height:64px;margin:12px 5vw;font-size:20px}</style>
<video id="v" src="/f.mp4" playsinline preload="metadata"></video>
<button id="b" type="button">PRESS START</button>
<script>
var v=document.getElementById("v");
window.__iv={ev:[],stalls:0,stallMs:0,lastWait:0,firstFrame:null};
["loadstart","loadedmetadata","loadeddata","canplay","canplaythrough","playing","waiting","ended","error","stalled"].forEach(function(n){v.addEventListener(n,function(){window.__iv.ev.push([n,Math.round(performance.now())]);if(n==="waiting"){window.__iv.stalls++;window.__iv.lastWait=performance.now();}if(n==="playing"&&window.__iv.lastWait){window.__iv.stallMs+=performance.now()-window.__iv.lastWait;window.__iv.lastWait=0;}});});
if(v.requestVideoFrameCallback){v.requestVideoFrameCallback(function(){if(!window.__iv.firstFrame)window.__iv.firstFrame=Math.round(performance.now());});}
document.getElementById("b").addEventListener("click",function(){window.__clickAt=Math.round(performance.now());var p=v.play();if(p&&p.catch)p.catch(function(e){window.__iv.ev.push(["playreject:"+e.name,Math.round(performance.now())]);});});
</script>`;
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/" || p === "/index.html") { res.writeHead(200, { "Content-Type": "text/html" }); res.end(PAGE); return; }
  if (p === "/f.mp4") {
    const size = fs.statSync(FILE).size;
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      let start = m[1] ? parseInt(m[1], 10) : 0;
      let end = m[2] ? parseInt(m[2], 10) : size - 1;
      if (end >= size) end = size - 1;
      res.writeHead(206, { "Content-Type": "video/mp4", "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
      fs.createReadStream(FILE, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": size });
      fs.createReadStream(FILE).pipe(res);
    }
    return;
  }
  res.writeHead(404); res.end();
});

async function oneRun(browser, base, idx) {
  const ctx = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
  const page = await ctx.newPage();
  const R = { file: path.basename(FILE), bytes: fs.statSync(FILE).size, profile: PROFILE, run: idx, errors: [] };
  page.on("pageerror", e => R.errors.push(String(e).slice(0, 120)));
  await page.emulate({ viewport: { width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36" });
  const cdp = await page.target().createCDPSession();
  if (PROFILES[PROFILE]) await cdp.send("Network.emulateNetworkConditions", PROFILES[PROFILE]);
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(e => R.errors.push("goto:" + String(e).slice(0, 80)));
  await page.waitForSelector("#b", { visible: true, timeout: 15000 }).catch(() => R.errors.push("no button"));
  await sleep(300);
  await page.tap("#b").catch(async () => { await page.click("#b").catch(e => R.errors.push("tap:" + String(e).slice(0, 80))); });
  let endState = "timeout";
  for (let i = 0; i < 200; i++) {
    await sleep(100);
    const s = await page.evaluate(() => { const v = document.getElementById("v"); return { ended: v.ended, ct: Math.round(v.currentTime * 100) / 100, rs: v.readyState, err: v.error && v.error.code }; }).catch(() => ({ ended: false }));
    R.lastCt = s.ct; R.lastRs = s.rs; if (s.err) R.mediaError = s.err;
    if (s.ended) { endState = "ended"; break; }
  }
  R.endState = endState;
  const iv = await page.evaluate(() => ({ iv: window.__iv, clickAt: window.__clickAt, vw: document.getElementById("v").videoWidth, vh: document.getElementById("v").videoHeight })).catch(() => null);
  if (iv) {
    const at = n => { const e = iv.iv.ev.find(x => x[0] === n); return e ? e[1] : null; };
    const rel = a => (a == null || iv.clickAt == null ? null : a - iv.clickAt);
    R.videoW = iv.vw; R.videoH = iv.vh;
    R.msClickToFirstFrame = rel(iv.iv.firstFrame);
    R.msClickToPlaying = rel(at("playing"));
    R.msClickToCanplay = rel(at("canplay"));
    R.msClickToLoadeddata = rel(at("loadeddata"));
    R.stalls = iv.iv.stalls; R.stallMs = Math.round(iv.iv.stallMs + (iv.iv.lastWait ? performance.now() - iv.iv.lastWait : 0));
    R.evNames = iv.iv.ev.map(x => x[0]);
  }
  await ctx.close().catch(() => {});
  return R;
}

async function main() {
  await new Promise(r => server.listen(0, r));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await puppeteer.launch({ executablePath: EXE, args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"] });
  for (let i = 1; i <= RUNS; i++) console.log(JSON.stringify(await oneRun(browser, base, i)));
  await browser.close();
  server.close();
}
main().catch(e => { console.error("FATAL", e); process.exit(1); });
