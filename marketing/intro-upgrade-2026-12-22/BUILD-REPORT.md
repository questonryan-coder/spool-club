# SPOOL CLUB — INTRO VIDEO UPGRADE · BUILD REPORT (Dec 22, 2026)

Owner ask (Dec 22, 02:12 MST, re-confirmed 04:15): "the intro video needs a serious upgrade — give that the 16K 2.5D."
Status: **BUILT AND STAGED — not shipped.** Queue slot recorded in `marketing/aaa-program/PROGRAM.md` (next version after v9898 top-exit effects and the Orbfang rebuild). Live build untouched (v9896; v9897 in flight).

## Source confirmed
- The live build plays **`intro.mp4`** (index.html:1486, `<video id="intro-video" src="intro.mp4">`): 960×540, 24 fps, 10.03 s, H.264 @ 427 kbps + AAC @ 80 kbps, 642,048 bytes, md5 `b5c7d8c3f229d0ef3867b72f855f662c`. Last committed Dec 8, 2026 ("Intro hardening #2").
- Content (all 10 s eyeballed, 1 fps contact sheet): twin turbos spooling → boost gauge climb → red car rear, exhaust flames, wet night street → red car rolling into the neon garage. Pure cinematic VIDEO cars, as the law requires.

## Lineage vs the Dec 17 project (489496be) — NOT the same film
The Dec 17 project (`~/workspace/video-projects/489496be-0e6e-5ddd-a348-77bb728cf983/`) is a different, storyboard-driven 16 s film (logo meet / white Tesla side-launch / orbital speck / INSERT COIN finish). Its assembled final `spool-club-intro-16s.mp4` no longer exists — only the four 1280×720 source clips survive. **That film never shipped; the build has played the Dec 8 cinematic cut all along.** Per the brief, this upgrade treats THE SHIPPING intro, not the stray project.

## The Saleen swap — checked, does NOT apply
Dec 17's far-lane swap (a Saleen replacing the white car) belonged to the Dec 17 film's white-Tesla side-profile scene. The shipping cut contains **no white car, no side-profile two-lane scene, no far lane at all** (verified across the full contact sheet). Nothing was changed. If the owner ever revives the Dec 17 film, the swap ruling rides with that film, not this one.

## Tier honestly achieved — read this before quoting "16K"
- **Delivered: a treated 4K master (3840×2160) and a 4K shipping encode — a 4× linear upscale of a 960×540 source. This is NOT a 16K master, and it contains no AI-reconstructed detail.** A 15360×8640 video master from a 960×540 @ 427 kbps source would be pure interpolation at 16× the encode weight; no honest pipeline calls that 16K.
- The AI route was tested, not assumed away: the house Real-ESRGAN x4plus pipeline (ComfyUI venv + `RealESRGAN_x4plus.pth`, the same stack as the photo chain) was run on one frame (t=1). It did not finish one 960×540 frame in **10 minutes** on this box's CPU before the test was stopped — ≈40+ hours for 240 frames, on a shared cell that OOM-killed two lesser encodes the same morning. Not viable for this pass; it remains the documented optional step before the ship slot opens if the owner wants to spend the render hours.
- Treatment chain actually used (uniform across all 4 segments, scripts in this folder): `hqdn3d` light denoise → lanczos scale to 3840×2160 → `unsharp` → fine temporal grain (alls=2, anti-banding for the dark neon scenes) → x264. The visible win is real but modest, and the proof frames say so plainly: at matched display size the treated frame is visibly cleaner (blocking/mush gone from the darks, crisper turbo edges); at 1:1 pixel crop the master is smooth, **not** newly detailed. That is the truth of a treatment pass, and it's why the tier label above matters.

## Deliverables (this folder)
| File | Spec | Size | md5 |
|---|---|---|---|
| `spool-intro-master-4k.mp4` | 3840×2160, 24 fps, 240 frames, H.264 CRF 14 + AAC (source stream copy) | 62,537,968 B | `235a08c54095d34a085d93bcb61d67fb` |
| `spool-intro-ship-4k.mp4` | 3840×2160, 24 fps, 240 frames, H.264 CRF 21 / maxrate 12M + AAC (source stream copy), faststart | 17,442,086 B | `c0bac33b1b0e1bc0f5a5c91d539a1c34` |
| `proof/compare-t1.jpg`, `compare-t7.jpg` | before/after at matched 1920×1080 display size (left = source upscaled as a big screen shows it today; right = treated master) | — | — |
| `proof/pixel-t1.jpg`, `pixel-t7.jpg` | 1:1 pixel pair: source native frame vs the same-size window of the 4K master | — | — |
| `build-master.sh`, `build-ship.sh` | the exact segmented build (video-only segments; audio muxed at assembly) | — | — |

## Audio gate (Nov 26 law) — PROVEN
Both deliverables were assembled video-only per segment with the source audio muxed back at final assembly (`-map 0:v:0 -map 1:a:0 -c copy`). ffprobe + stream hash verification: the AAC stream extracted from the master and from the ship encode both hash to **MD5 `8b19550238dcedda2fce8ccdec0a1333` — byte-identical to the source intro's audio stream.** Frame counts verified: exactly 240 video frames in both files (10.00 s at 24 fps — edit and timing untouched). No silent-intro failure mode is present.

## Preservation checks
- Design / edit / timing: identical — same source frames, same order, same 240-frame count; treatment only, no generation used anywhere (the video-generation budget is exhausted until ~Dec 27–28 and was not needed).
- Video cars stay video cars: no gameplay sprites, no composites — the Dec 17 rejection class was not touched.
- Play gate: untouched. `sessionStorage.spoolclub_entered` (index.html:6943) still gates the intro to app-open only (Dec 8 ruling); the wiring step changes the file and the presentation CSS only, never the logic.

## Wiring step (when the queue slot opens — also in PROGRAM.md)
1. Replace `intro.mp4` with `spool-intro-ship-4k.mp4`. 2. Update the index.html intro presentation rule (~line 239–241: the "960×540 native, never stretch" framed cap may be lifted for the 4K file; keep the hero-poster backing). 3. SW cache bump. 4. Live md5 verify of `intro.mp4` against `c0bac33b1b0e1bc0f5a5c91d539a1c34`. Load note: the ship file is 17.4 MB vs the current 0.64 MB — it plays once on first app open behind the existing gate; the ship crew should confirm first-open load behavior on a real phone as part of that version's verification.

## Build notes (for the next crew)
Two encodes were OOM-killed by the shared 6 GB cell limit (one while the ESRGAN test held memory, one during a neighbor spike) and one run died on the 512 MB /tmp tmpfs (CRF 11 + heavy grain hit ~100 MB per 2.5 s segment). Final recipe: 4×2.5 s segments, workspace-local intermediates, preset fast / rc-lookahead 16 / ref 2 / 2 threads, CRF 14 master (the CRF 11 + alls=4 grain settings were also abandoned as bitrate-absurd for synthetic grain). All segments rebuilt at the final uniform settings — no mixed-treatment frames.

## Honest player score: 6.5 / 10
As a player-facing upgrade this is a cleanup, not a transformation: the intro on a big screen stops looking bitrate-starved — cleaner darks, steadier neon, no blocking — and it is now mastered at the game's 4K face standard with its sound provably intact. It does not gain real detail, because no honest treatment of a 540p source can invent it, and on a phone (where most players meet it, capped near 1180 px wide today) the difference is small. The score rises only with the ESRGAN reconstruction pass (≈40 CPU-hours) or a future re-render at native 4K — both are generation-class jobs, out of scope for this pass by the owner's own method limits.
