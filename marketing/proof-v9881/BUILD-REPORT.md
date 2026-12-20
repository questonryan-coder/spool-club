# v9881 — THE EVERY-OBJECT PASS — Build Report

Base: live v9880 (cf5cace9) · Branch: v9845-characters, pushed to origin/v9845-characters AND origin/master.
Program: marketing/object-truth/PROGRAM.md (owner directive Dec 20 06:48 — every object individually scaled, 4K femto native, real accuracy to a drag strip).
Live byte-verify: **PASS** — see Gates (sw CACHE reads `spoolclub-v9881`; index.html / physics.js / sw.js md5-identical on www.spoolclubcars.com).

## Headline: a whole scenery class was dead — and is alive again

**Found-and-fixed: the sand trap and both catch nets have never rendered.** The v9867 shutdown code read `SCALE_BIBLE.world.shutdownLen` — a key the bible never had (the entry is `shutdown: 619`). `undefined − 73.15` made the trap mouth, trap end, and both net positions NaN; every draw comparison went false, so the sand gradient, mouth lip, end wall, and nets were dead code from the day they shipped. Only the grey shutdown wash (drawn outside the block) ever showed. The bible was always right; the reader was wrong. Fixed at the reader (2 lines), and the audit instrument below now recomputes the trap from the bible every frame, so a dead key can never again pass silently — the probe asserts `shutdownLen === undefined && shutdown === 619` as a standing root-cause guard.

**The audit instrument is permanent:** `window.__objGeom` (index.html, in drawScene) extends the __kGeom pattern to every bible object — drawn pixels recorded beside the plane's own px-per-metre each frame. The probe (marketing/.tools/probe-obj-v9881.js, record: obj-probe.json — **18 verdicts, 0 fails**) divides one by the other on three form factors; diag asserts the record (554 total).

## Per-object audit (bible value / source / measured render / verdict)

| Object | Bible (source) | Measured in the live render | Verdict |
|---|---|---|---|
| Wall band (concrete + board zone) | 0.76 + 0.25 = 1.01 m (NHRA rulebook + v9861 board zone) | **1.010 m** portrait, landscape, TV | PASS |
| Floodlight mast | crossarm 24.4 m, fixture top 25.08 m, base 0.55 → top 0.30, crossarm 1.80, luminaires 0.45×0.55 (Musco class) | crossarm **24.400 m**, fixture top **25.075 m** (Δ0.005 = recorder rounding) on all three | PASS + treatment (below) |
| Strip cone | 0.71 m / base 0.36 (MUTCD + maker spec) | **0.709–0.710 m** on all three; the 10 px safety floor never binds (smallest measured cone 29 px) | PASS |
| Christmas tree | 1.83 × 0.46 m (PortaTree) | carried from v9880 certification (1.830 / 0.460, all three) — not redone, per brief | PASS (v9880) |
| K / starter post | K 1.52 m at −0.91 m | carried from v9880 certification — untouched by this pass | PASS (v9880) |
| Waterbox | 4.6 m long (15 ft), wx −5.6…−1.0 | 4.6 m span by the world mapping; visible in the staging captures | PASS |
| Distance marker boards (330/660/1000) | 0.9 × 0.6 m | **0.899 × 0.600 m** | PASS |
| Dial-in boards | 0.9 × 0.62 m | **0.899 × 0.619 m**, top at 1.12 m | PASS + sheen treatment |
| Top-end scoreboards | 3.7 × 2.4 m on 1.0 m post | **3.700 × 2.400 m**, post 1.0 m | PASS + LED treatment |
| Spectator fence | 1.1 m mesh, posts 2.7 m — **UNSOURCED** (new bible entry) | drawn from the bible since this ship (was literals) | PASS, source owed |
| Dial-board post | 0.50 m — **UNSOURCED** (new bible entry) | board top now computed as dialPost + board height from the bible | PASS, source owed |
| Catch-net frame depth | 1.35 m — **UNSOURCED** (new bible entry, netW) | net draw reads the bible since this ship | PASS, source owed |
| Sand trap | 73.15 m long (240 ft, Indy top-end), depth 0.45, mouth at DIST + 545.85 | **WAS DEAD (NaN) — FIXED.** Mouth/end recomputed live: 747.02 / 820.17 m at the 1/8-mile DIST; sand photographed in a real finish frame (below) | FIXED |
| Catch nets | at 57.91 / 65.53 m into the trap (190/215 ft), height 2.4 m | **WAS DEAD (NaN) — FIXED.** Live positions computed every frame (netXPx finite); past the reachable frame at real placement (see Residuals) | FIXED |
| Lane width / strip width | 9.14 / 18.29 m (NHRA) | not a side-view measurable — encoded in the sim corridor (wall contact at \|lat\| 3.42 = laneW/2 − car half-width) | PASS (physics-level) |
| Grandstand risers | riser 0.30 m / tread 0.80 m (maker ranges) | tier rise measures **0.903 m** in the stand plane, tread not visible in front elevation | **DEVIATION — named below** |
| Wall top-end height | wallTop 1.07 m past 1000 ft (NHRA) | the render draws one 1.01 m band the full length | **DEVIATION — named below** |
| Prize Counter ticket | 2″ × 1″ (0.0508 × 0.0254) | ticketSVG viewBox 76×38 = exactly 2:1 | PASS (code audit) |
| Finish gantry sign | — | 130×34 screen px at every viewport (0.44–0.83 far-plane m depending on viewport) | **EXCEPTION — named below** |
| Neon sign, skyline, string lights | — | screen-space decorative backdrop | EXCEPTION (decorative) |
| juice.js foreground strip | — | guardrail posts + cone at a fixed 40 px strip law, documented in code since v9856 | EXCEPTION (documented) |
| Split ticks/labels | — | timing-line marks (HUD class), not physical boards — the physical boards are the marker boards above | Named, not objects |

## Treatment (4K femto native / light carries)

- **Floodlight fall lands.** Each mast's beam now lands in a stepped warm pool on the asphalt under the mast's own x, on the masts' own parallax rhythm, drawn after the asphalt bake. Alpha rides the same `_beamA` factor as the beams (scene darkness × airborne particulate × speed) — pools thicken in tire smoke and thin on a clean night with the beams. Visible as the soft ovals on the asphalt in finish-portrait.png.
- **Scoreboards are LEDs now.** A warm spill glows inside the housing and every digit pass gets a low-alpha bloom underlay under its core — the board reads lit at phone size (see the LANE 1 board in finish-portrait.png and trap-tv.png). The face stays exactly 3.7 × 2.4 m: brightness carries it, size never grows.
- **Dial boards catch the light.** A reflective board's treatment is the floodlight sheen it catches — a diagonal lit-glass wash over the white face.
- Procedural detail at native resolution is resolution-independent by construction; no image assets needed regeneration in this pass (the objects are all canvas-drawn), and no asset was upscaled or redrawn.

## The trap capture — rig disclosure

The sim halts AT the stripe (stepRacer returns once a racer's doneAbs is set), so at the bible's real placement (mouth 546 m past the stripe) no gameplay frame can ever reach the trap — v9867's own standing note. The trap section of the probe therefore shortens ONLY the shutdown placement value in its own page (619 → 95 m); trapLen, trapDepth, netAt, netH — the geometry under audit — stay the bible's own, and the shipped bible is untouched. Result (trap-tv.png): a real finish frame — live scoreboards posting 8.762 @ 90.5, the gantry, shutdown cones, and the sand band warming the track surface from the mouth (pixel-audited: 48.9% sand-warm pixels in the trap band vs the neutral asphalt/wash). Nets and end wall sit past even the rig frame and are proven by their live computed positions (netXPx 819.4 / 878.5, finite, off the bible addresses).

## Gates

- **Diag: 554/554** (v9880 baseline 525; +29 v9881 assertions incl. 18 probe-verdict reads; one v9861 fence assertion updated to the bible-read form — same 1.1 m / 2.7 m figures, single-sourced and value-asserted in the v9881 block).
- **Object probe: 18/18 verdicts PASS** (obj-probe.json).
- **Survival: 20/26 ALIVE** — baseline-controlled this session: the pristine-v9880 baseline run and the final run return the IDENTICAL 6 LOADED-BUT-DEAD, the known flake/environment family (P2 end-to-end handshake — sandbox proxy refuses the Supabase wss tunnel; Announcer single-voice REAL clock; xbox.js achievements layer; Standard Run founder door; Cast poster attract beat; Scale law rig order). None touch this ship's surfaces.
- **Live byte-verify: PASS** — after push, www.spoolclubcars.com serves sw.js with CACHE `spoolclub-v9881`, and index.html / physics.js / sw.js are md5-identical to the shipped files.

## Honest player-eye score: 8/10

The strip's furniture is now measured, single-sourced, and lit like it means it — and a scenery class that had been silently dead since v9867 is alive, with a permanent instrument watching it. What keeps it from 9+: the grandstand riser deviation stands (design-locked plane, below), the gantry sign is still screen-space, three values are UNSOURCED until the owner rules, and the nets — though live — can never be seen in a gameplay frame under the current camera law.

## Residuals (named)

- **Grandstand riser deviation:** bible riser 0.30 m vs measured 0.903 m tier rise in the stand plane. The stand is a band-capped backdrop plane (front figures capped at 0.62 × the band; tiers are composition fractions from the v9852/v9862 cast design, with true stature ratios inside the plane). A literal 0.30 m riser stack would need ~4× the band height and would break the cast composition the owner approved. Tread depth (0.80 m) is not visible in a front elevation at all. Named for the owner's call — not silently passed.
- **Top-end wall height:** bible wallTop 1.07 m past 1000 ft vs the render's single 1.01 m band. The band height is structural (it sets _trackY and the baked wall tile), so the step-up is a wall-system change, not a constant — queued as its own small ship if the owner wants it.
- **UNSOURCED three:** fenceH 1.1 / fencePost 2.7, dialPost 0.50, netW 1.35 are the as-drawn values, now bible entries flagged UNSOURCED in physics.js — no rulebook/manufacturer figure is on record for them. Sourcing them (or the owner's call to keep as-drawn) is owed; nothing was invented.
- **Nets/end wall visibility:** live and correctly placed, but unreachable by any gameplay camera (the sim halts at the stripe; visible span past the anchor is ~48 m at TV scale, the first net stands 58 m into the trap). Seeing them needs a roll-out camera or a shutdown drive the game doesn't have — a design call, not a defect this pass can close.
- **Gantry sign** stays screen-space (130×34 px) — real gantry signs are venue signage, not NHRA-specced equipment; flagged as an exception for the owner's call rather than given an invented size.
