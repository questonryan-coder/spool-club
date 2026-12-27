# REEL AUTOPSY — Goldchaser vs Kingvolt cut, Dec 26, 2026

**Subject:** `spool-reel-2026-12-26-goldchaser-vs-kingvolt-fb.mp4` (720×1280, 30 fps, 472 frames, 15.73 s) and its master `spool-reel-2026-12-26-goldchaser-vs-kingvolt.mp4` (1080×1920, same edit, same 472 frames — every defect below is in both; the master's higher bitrate fixes none of them).

**Owner's verdict:** "No good, soo many problems!" — **confirmed, and understated.** The owner was told the cut was "staging + verdict + results of a real race." The frame evidence shows it is weaker than that: it opens on a *menu*, spends 46% of its runtime frozen or empty, and contains **zero frames of a car moving under power**. The race — the entire product being advertised — never appears.

**Method:** frames extracted every 0.5 s across the full runtime (31 frames, cited as f01–f31) plus full-resolution key frames at 0.0 / 2.6 / 5.6 / 7.4 s; ffmpeg `freezedetect` at two thresholds; scene-cut detection; per-0.5 s inter-frame difference measurement; audio measured via ebur128, astats, silencedetect, spectrogram, and envelope-modulation analysis (1 ms / 5 ms RMS envelopes, modulation spectra, per-segment spectral character). No listening was simulated — every audio claim below is a measurement.

---

## 1. What the cut actually is — segment map

Only five visual states exist in the whole reel (scene-cut detection at threshold 0.12 finds cuts only at 2.43, 3.33, 5.43, 7.23 s):

| # | Time | Dur. | Content | Motion |
|---|------|------|---------|--------|
| 1 | 0.00–2.43 s | 2.43 s (15%) | The duel-select **menu page** ("HERITAGE DUEL — 2027 vs THE LEGEND", spec cards for both cars) | Frozen (inter-frame diff 0.00–3.08 / 255; freezedetect chain 0.27–2.43 s) |
| 2 | 2.43–3.33 s | 0.90 s (6%) | **Empty dark-navy void** — the game's content area blank during page navigation; only the touch-control bar at the bottom | Frozen (diff 0.00; mean RGB 25/33/54 — a blank page, not a scene) |
| 3 | 3.33–5.43 s | 2.10 s (13%) | Staging: both cars at the tree, HUD reads **ET 0.000, 0 MPH** | Frozen (diff 0.03–1.05; freezedetect 4.53–5.43 s) — the tree never counts down, the cars never launch |
| 4 | 5.43–7.23 s | 1.80 s (11%) | A pink **"OUTRUN" starburst badge alone on a black screen** | Near-frozen (diff 0.32–1.86; the badge drifts slightly, the game world is gone) |
| 5 | 7.23–15.73 s | 8.50 s (54%) | Results boards over the parked shutdown scene | One continuous slow push-in (steady diff ~10–13) over a **static** screen — a Ken Burns drift, not action |

**Race action — launch, down-track run, finish-line crossing: 0.00 s (0% of the reel).**

---

## 2. VISUAL defects

- **V1 — The reel opens on a menu, not the product.** Frames f01–f05 (0.0–2.4 s) are the duel-select page: two spec cards, rules text ("Win daily +20 coins · 6MT perfect shifts +2 each"), driver bios. A stranger's first two seconds are a wall of tiny text under a blue haze. *(Edit defect — this window was chosen as the opening.)*
- **V2 — 0.9 seconds of literal blank page.** f06–f07 (2.43–3.33 s): the frame is an empty dark-navy rectangle (~85% of the frame is nothing) with the control bar at the bottom. This is a page-transition void captured raw and left in the cut. *(Capture-surface limit produced it; edit defect kept it.)*
- **V3 — 1.8 seconds of badge-on-black.** f12–f14 (5.43–7.23 s): the game's verdict moment renders as a pink "OUTRUN" starburst floating in a black void — the world, cars, and track vanish. On a phone this reads as a broken render or a loading error, not a verdict. *(Game/capture defect — the verdict burst was captured without its scene; edit defect kept 1.8 s of it.)*
- **V4 — The results numbers are shown twice, stacked.** Full-res frame at 7.4 s: the top HUD chips (LANE 1 ET 8.122 / MPH 180.7 · LANE 2 ET 7.629 / MPH 194.2) sit directly above big boards repeating the same figures (8.12/181 · 7.63/194). Redundant, cluttered, and the stack eats the top third of the frame. *(Game UI composition, captured raw.)*
- **V5 — Clipped and colliding UI text throughout.** In the results scene: the "REACTION 1.302" tag is half cut off at the top edge of its board; the scene's bottom caption line ("…LOSS – by 1.045 [16.3] car lengths") is clipped mid-sentence by the frame edge; the "SHUTDOWN" signage is cut to "SHUTDOW" at the right edge. In the menu: the Goldchaser card title is truncated ("Spool Club Goldchaser V4–"), card text runs underneath a pink vertical "CHALLENGER? QCRF" ribbon, and a dark pill overlay covers the track-conditions line. *(Game defect — UI overlaps in the source; made worse by the portrait crop.)*
- **V6 — The parachute renders as an orange blob.** Full-res 7.4 s frame: the deployed chute behind the purple car is a solid orange amorphous mass with two thin cords — it reads as an umbrella or a jellyfish, not a parachute, and it floats visually detached from the car's rear. The winner's speech bubble overlaps it. *(Game defect.)*
- **V7 — Speed streaks cross through parked cars.** Horizontal cyan/pink streak lines run at car height *through* both stationary cars in the shutdown scene (visible in every results frame, f15–f31). The cars are parked; the "speed" effect ignores that — the driven-effects violation the owner flagged on Dec 26 at 17:57, present in this cut. *(Game defect.)*
- **V8 — Test-account fingerprints on screen.** The menu HUD shows a coin balance of **9999** — a debug/test state no real player has. Combined with the raw page chrome (BACK / MENU buttons, the UP/DOWN pager), the capture advertises "developer recording," not "game." *(Capture defect — wrong account state and raw UI captured.)*
- **V9 — Compression stress in the FB encode.** The post copy runs 267 kbps video at 720×1280 (the sub-1 MB discipline). The dark segments (void, badge-on-black) are exactly the content that bands and blocks at this rate. A contributing quality factor, not the core failure. *(Edit/encode defect.)*
- **V10 — No branding, no end card.** The reel ends at 15.73 s mid-zoom on the same results board. No Spool Club logo, no wordmark outro, no call to action anywhere in the 15.7 s — the only brand presence is small in-game UI text. *(Edit defect.)*

## 3. MOTION defects

- **M1 — The product's core motion is absent.** A drag-racing game's reel contains no launch, no acceleration, no down-track run, no finish. The strip canvas stayed frozen on its staging frame during the run (builder-measured diff 0.00 on this VM's headless capture), and the edit was assembled around that hole. *(Capture-surface limit — the single root cause of the reel's failure.)*
- **M2 — 46% of runtime is frozen or empty.** Segments 1–4 (0.0–7.23 s) measure at inter-frame differences of 0.00–3.08 on a 255 scale — for a viewer, a slideshow of stills, two of them blank/black.
- **M3 — The back 54% is one slow zoom on a still.** Segments f15–f31 differ by a near-constant ~10–13 per half-second: a slow push-in over the results screen for 8.5 unbroken seconds. It is motion the way a screensaver is motion.
- **M4 — The tree never fires.** In the staging window the Christmas tree shows no countdown sequence and the HUD never leaves ET 0.000 / 0 MPH — the cut doesn't even contain the *start* of the race it claims to show. The verdict badge arrives with no on-screen cause. *(Capture-surface limit + edit defect.)*

## 4. AUDIO defects (all measured)

- **A1 — The chatter is in this cut, at the worst moment.** During the staging window (3.5–4.5 s measured), the audio's fine envelope is dominated by a periodic amplitude modulation at **18–20 Hz** — ~19 pulses per second — with 293 of 999 one-millisecond windows spiking above 1.6× the median level. That is the owner's standing complaint made measurable: rapid, identical pulsing instead of a smooth tone. *(Audio-engine defect.)*
- **A2 — The level collapses exactly where the race should build.** Per-0.5 s RMS: menu/void sit at 0.28–0.33; at staging (4.0–5.0 s) RMS falls to **0.075–0.109** — a ~10 dB hole under the frozen staging frames — then jumps back to ~0.25–0.30 for the badge and results. The sound mix describes the opposite of a race: loud menus, quiet start line, busy parked cars. *(Audio-engine defect in the source taps; edit defect for shipping it unshaped.)*
- **A3 — Loud sound over a blank screen.** During the 0.9 s visual void (2.4–3.3 s) the audio runs at full level (RMS 0.33, among the loudest in the cut). Sound with no picture reads as a glitch. *(Edit defect.)*
- **A4 — Flat, hot, headroom-free master.** Integrated loudness **−11.1 LUFS** with a loudness range of only **3.7 LU** — a compressed wall with no build or release anywhere in 15.7 s. Decoded peak measures **+0.3 dBFS** — the 64 kbps encode is driven into the ceiling. No silence ≥0.25 s exists anywhere (silencedetect, −45 dB): the track never breathes. *(Edit/encode defect on top of the source.)*
- **A5 — Busy audio over parked cars.** The results segment (7.2–15.7 s) carries a continuous broadband wash (spectral centroid ~1.7 kHz, fine-AM peaks at ~21 Hz and ~50 Hz, vertical transient striping across the spectrogram) while the picture shows two stationary cars. Sound and picture tell different stories for over half the reel. *(Audio-engine defect — effects/taps not driven by vehicle state.)*
- **A6 — The beat is a menu number.** The dominant coarse modulation is 2.2–2.9 Hz — the ~140 BPM pulse visible in the game's own menu text ("140 BPM · cyan scanlines · antenna strobes"). The reel's audio heartbeat is the *menu music's* tempo, carried across scenes that are not the menu. *(Audio-engine defect.)*

## 5. CRAFT defects

- **C1 — No hook.** The first 2 seconds are a frozen text page (V1). On any feed, this is swiped past before the staging frame even arrives at 3.3 s.
- **C2 — A stranger cannot follow the story.** Menu → blank → two parked cars → a word on black → numbers. Without the caption, nothing on screen explains that a race happened, who won, or why it matters. The one piece of information the reel exists to deliver (Goldchaser 7.629 beats Kingvolt 8.122) is only legible in the final static boards — and it is delivered twice (V4) after 7 seconds of nothing.
- **C3 — Pacing is inverted.** 15% menu, 6% blank, 13% frozen staging, 11% badge-on-black, 54% one static results screen. Every segment is held past its information content; the results hold (8.5 s) is roughly four times what the numbers need.
- **C4 — Vertical framing waste.** The capture is the full portrait phone UI: the touch-control bar (SELECT / UP-DOWN / SHIFT / NITROUS) occupies the bottom ~13% of **every** frame; in the results scene the actual content (two small cars on a landscape strip) occupies a thin middle band of a 9:16 frame. The cars — the product — are at their smallest exactly where they should be heroes.
- **C5 — It advertises the wrong game.** What a viewer actually sees is: menus, loading voids, and scoreboards. The fantasy being sold (two V4-Es racing at night) is nowhere in the footage. As an ad for Spool Club this cut argues the game is a spreadsheet with a pink badge.

## 6. Root-cause ledger

| Class | Defects | Fixable by |
|---|---|---|
| **Capture-surface limit** | M1, M4, V2 (origin), V8 | A capture surface with a working GPU path (owner's phone or a full desktop browser). **No edit can fix these — the moving race was never recorded.** |
| **Game defect** | V3 (origin), V4, V5, V6, V7 | Game fixes: verdict burst composited over its scene, chute art, streaks driven by vehicle state, UI overlap/clipping |
| **Audio-engine defect** | A1, A2 (origin), A5, A6 | Engine audio work: smooth RPM tone instead of the ~19 Hz pulse train; levels and effects driven by race state |
| **Edit defect** | V1, V2 (kept), V3 (kept), V9, V10, A2 (shipped), A3, A4, C1–C5 | A better edit of *this* material could cut the menu and void, hold results ~2 s, add an end card, and re-level audio — and would still be a reel with no race in it |

## 7. Verdict — what a good Spool reel actually requires

A good Spool reel is a race, filmed: it requires a **capture surface that can render the moving strip** (a real GPU path — the owner's phone or a full desktop browser; this VM's headless browser provably cannot, and no editing skill compensates for footage that was never captured), **motion in every second** (staging that counts down, a launch, a down-track run shot so the cars are heroes in the frame, a finish — with menus, loading voids, and verdict-on-black cut without mercy and results held only as long as the numbers take to read), and **audio that behaves like engines** (a smooth RPM tone that rises with the cars, levels that build at the start line instead of collapsing there, silence and headroom used as tools — not a ~19 Hz pulse train under a loudness-flattened wall). Until the capture surface and the engine audio meet that bar, the correct number of Spool reels to produce from this machine is zero — which is why this cut stays on disk as evidence and goes nowhere near the Page.

---
*Evidence retained: both MP4s in this folder (not deleted, not posted). Frame set: 31 frames at 0.5 s spacing + full-res key frames at 0.0 / 2.6 / 5.6 / 7.4 s, extracted Dec 26, 2026.*
