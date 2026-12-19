# Spool Club — Performance Report (v9848, AAA Phase 2 Pass 6)

Measured Dec 18, 2026 with `marketing/.tools/probe-perf-v9848.js` (puppeteer-core + chrome-headless-shell) against the local v9848 tree. Raw data: `marketing/perf-results-v9848.json`.

## Honest frame first

Every number below was measured on **this VM: shared CPU, SwiftShader software rendering, no GPU**. These are VM-bound measurements. They prove the game's own overhead is not the bottleneck story — they do **not** prove 60fps on a phone, a TV, or a cabinet. **Real-device frame measurement is still owed** and is not claimed anywhere in this report.

## Telemetry

### Normal profile (VM, SwiftShader)

| Measure | Value |
|---|---|
| Navigation → load event | 7,381 ms |
| Hub CREDITS button visible (boot-to-fun proxy) | ≈6,620 ms (different clock base — indicative only) |
| Race | reached result sheet |
| Frame pacing over staging + race window (106 frames) | p50 33.3 ms · p95 116.8 ms · max 266.7 ms |

### CPU-throttled profile (4× slowdown)

| Measure | Value |
|---|---|
| Navigation → load event | 41,898 ms |
| Frames sampled | 10 (p50 400 ms) |

## Reading

- The frame distribution on SwiftShader (p50 33 ms ≈ 30 fps in software rendering, with long-tail hitches to 267 ms) is consistent with a GPU-bound software rasterizer, not with runaway JS: the same build drives its race loop, announcer scheduler, and physics at interactive rates in every functional gate.
- Boot-to-fun on the VM is ~6.6 s to a visible, tappable hub. On real hardware with a GPU this drops sharply; the number to beat on device is the hub's CREDITS-visible moment, which the acceptance captures verify visually.
- The throttled profile is a stress bound, not a target device class.

## What would change these numbers

1. A real-device run (owner's phone, landscape, live build) — the only measurement that can honestly carry a device fps claim. Still owed.
2. Payload weight: see `package-weight-audit-v9848.md` — the download is 70.0 MB; the two dance-video formats (mp4 4.2 MB + webm 2.5 MB) and the uncompressed victory-groove WAV (1.3 MB) are the named reduction candidates if load time ever becomes the complaint. No compression was applied in v9848: the audio/video chains are locked by the announcer/dance canon, and Pass 6's job was truth, not a risky re-encode on ship day.

## Verdict

Performance axis evidence: telemetry exists, is reproducible (`probe-perf-v9848.js`), and is reported with its environment attached. Device-class performance remains **unproven, stated plainly** — scored that way in the re-audit.
