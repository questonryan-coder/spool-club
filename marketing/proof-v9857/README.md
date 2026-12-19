# v9857 THE EFFECTS AUDIT — proof set

Captures from a local server serving the byte-identical v9857 build
(house rig: puppeteer-core + chrome-headless-shell, worktree bytes).
**These are local captures of the shipped build, not live-site
screenshots.** Same car (Toyota Supra Mk4 Turbo) vs Nissan Z throughout.

| Frame | Moment | Factor readout (window.__effectsFX.you) |
|---|---|---|
| 01-idle-staging.png | Parked, pre-race (PARKED LAW) | fx null — no launched racer, zero FX on either car, as the law requires |
| 02-launch.png | Racing, 14 mph, ~0.4 s after launch | exhaust **0.781**, smoke 0.168, spark **0** (clean), beam 0.626 — big blue launch jet on the Supra, orange lick + tire smoke on the Z |
| 03-topend.png | Racing, 116 mph, TOP END gear, N₂O spent | exhaust **0.47**, topEnd 0.323, spark 0 — compact stream + speed lines; visibly a different animal from the launch jet |
| 04-missed-shift.png | Racing, 83 mph, ~1 s after the gear-3 REDLINE (missed) shift | see spark proof below |

Model-level ordering (diag, matched inputs): exhaust idle 0.23 <
cruise 0.44 < top-end 0.91 < launch 1.83; nitrous full bottle 1.92 vs
nearly-empty 0.86 at identical speed/RPM.

## Spark proof (spark-probe-run3.json)
An in-page rAF watcher recorded the whole redline run: 3 gear changes
(all auto REDLINE = missed shifts, severity 1) and **maxSpark 0.759** —
fx.spark exists in live play ONLY around those shifts; it read 0 at
every other sampled frame, and 0 through both clean runs. The spark
particles themselves live 0.12–0.18 s and are not distinctly visible in
the 04 still (the burst's last overwrite, ~1 s post-shift); the spark
claim rests on the watcher recording + the diag model assertions
(clean shift = 0, missed shift = 0.578 @ severity 0.8, window expiry =
0, bottoming = 0.9), not on this still.

Rig scripts: marketing/.tools/capture-effects-v9857.js,
capture-effects-v9857b.js (the /tmp probe iterations are not shipped).
