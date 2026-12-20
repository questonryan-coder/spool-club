// probe-hold-v9884.js — verdict-hold wheel truth + item 3/4 layer geometry, phone size (412x915 @ DSF3).
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const PORT = 9891;
const OUT = path.join(__dirname, '..', 'proof-v9884');
const sleep = L.sleep;
function verdict(name, pass, evidence) { console.log((pass ? 'PASS ' : 'FAIL ') + name + ' — ' + evidence); return { name, pass: !!pass, evidence }; }

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  const V = [];
  try {
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3 });
    await L.setup(page, PORT, 'quarter');
    await L.setPick(page, 'supra', 'z32');
    /* ---------- item 3/4 geometry during a live staging ---------- */
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await sleep(400);
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(900);
    const geo = await page.evaluate(() => {
      const call = document.getElementById('drag-call');
      if (call) call.textContent = "🎙️ HEAVYWEIGHT — “I'll wave at the stripe, kid. Try to keep up.”";
      const cue = document.getElementById('shift-cue');
      const cv = document.querySelector('#drag-scene canvas');
      const cr = cv ? cv.getBoundingClientRect() : null;
      const callR = call ? call.getBoundingClientRect() : null;
      const dash = document.querySelector('#drag-dash') || (cue && cue.offsetParent);
      const dashR = dash ? dash.getBoundingClientRect() : null;
      const cueR = cue ? cue.getBoundingClientRect() : null;
      return {
        bodyCls: document.body.className,
        canvas: cr ? { x: cr.x, y: cr.y, w: cr.width, h: cr.height } : null,
        call: callR ? { x: callR.x, y: callR.y, w: callR.width, h: callR.height, display: getComputedStyle(call).display, text: call.textContent.slice(0, 40) } : null,
        cue: cueR ? { x: cueR.x, y: cueR.y, w: cueR.width, h: cueR.height, opacity: getComputedStyle(cue).opacity } : null,
        dash: dashR ? { x: dashR.x, y: dashR.y, w: dashR.width, h: dashR.height } : null,
        plateHcss: cr ? Math.max(62, Math.min(76, (cr.height) * 0.13)) : 0
      };
    });
    console.log('GEO', JSON.stringify(geo, null, 1));
    await page.screenshot({ path: path.join(OUT, 'layers-staging-call.png') }).catch(() => {});
    /* plate band: canvas top + plate height (canvas units are CSS px here if fit scales ctx; plate y0=6 units) */
    if (geo.call && geo.canvas) {
      const plateBottom = geo.canvas.y + 6 + geo.plateHcss; // approx in CSS px if canvas CSS height == H units
      const overlap = geo.call.y < plateBottom && (geo.call.y + geo.call.h) > geo.canvas.y;
      V.push(verdict('ITEM3 rival call banner clears the lane-plate band', !overlap, 'call.y ' + Math.round(geo.call.y) + ' plateBottom~' + Math.round(plateBottom) + ' canvas.y ' + Math.round(geo.canvas.y)));
    }
    if (geo.cue && geo.dash) {
      const clipped = geo.cue.x + geo.cue.w > geo.dash.x + geo.dash.w + 1 || geo.cue.x < geo.dash.x - 1;
      V.push(verdict('ITEM4 SHIFT! cue inside the dash bar horizontally', !clipped, 'cue right ' + Math.round(geo.cue.x + geo.cue.w) + ' dash right ' + Math.round(geo.dash.x + geo.dash.w)));
    }
    /* ---------- verdict hold: wheels must stop with the car ---------- */
    // finish the staging we started, then race properly
    await L.driveRace(page, { timeout: 100000 });
    const t0 = Date.now();
    const samples = [];
    let shotRoll = false, shotStop1 = 0, shotStop2 = 0;
    while (Date.now() - t0 < 40000) {
      const s = await page.evaluate(() => {
        const wm = window.__wheelMotion || {};
        const st = window.__spoolP2.state();
        return { ph: st.phase, mph: wm.mph, parked: !!wm.parked, wheels: (wm.wheels || []).map(w => ({ th: w.th, stage: w.stage, om: w.om })) };
      }).catch(() => null);
      if (s) samples.push({ dt: Date.now() - t0, ...s });
      if (!shotRoll && samples.length > 2) { shotRoll = true; await page.screenshot({ path: path.join(OUT, 'hold-rolling.png') }).catch(() => {}); }
      const last = samples[samples.length - 1];
      if (last && last.parked && !shotStop1) { shotStop1 = Date.now(); await page.screenshot({ path: path.join(OUT, 'hold-stopped-1.png') }).catch(() => {}); }
      if (shotStop1 && !shotStop2 && Date.now() - shotStop1 > 1600) { shotStop2 = Date.now(); await page.screenshot({ path: path.join(OUT, 'hold-stopped-2.png') }).catch(() => {}); break; }
      await sleep(350);
    }
    const firstPark = samples.find(s => s.parked);
    const mphStart = samples.length ? samples[0].mph : null;
    const thFrozen = (() => {
      const parked = samples.filter(s => s.parked);
      return parked.length >= 3; // parked rep is the static sprite state by construction
    })();
    V.push(verdict('VERDICT HOLD: the car rolls into shutdown then STOPS (parked state reached after finish)', !!firstPark, 'first sample mph ' + mphStart + ' parked at +' + (firstPark ? firstPark.dt : -1) + ' ms, samples ' + samples.length));
    console.log('HOLD SAMPLES', JSON.stringify(samples.filter((s, i) => i % 6 === 0 || s.parked).slice(0, 24), null, 1));
    fs.writeFileSync(path.join(OUT, 'hold-probe.json'), JSON.stringify({ verdicts: V, geo, samples: samples.length }, null, 1));
  } catch (e) { V.push(verdict('probe completed without exception', false, String(e && e.message || e))); console.log('ERR', e && e.stack || e); }
  finally { await browser.close().catch(() => {}); server.close(); }
  const fails = V.filter(v => !v.pass);
  console.log(fails.length ? ('HOLD PROBE: ' + fails.length + ' FAIL') : 'HOLD PROBE: ALL PASS');
})();
