# SPOOL CLUB — v9903 SOUND PASS REPORT

**Date:** Dec 22, 2026 (evening MST) · **Order:** owner, ~18:07 MST —
"Handle all sounds asap" (full Sound Studio scope, one megapass).
**State: STAGED IN THE WORKTREE ONLY. Nothing published, no version
bump, no push to live. The live game stays at v9902 (CACHE
spoolclub-v9902); this pass joins the staged delta.**
Governing docs: `marketing/studios/SOUND-STUDIO.md` (§D finish list,
Part 3 registry) and the QA crew's staged front-door fixes, which
were not disturbed (one shared file — index.html — see the delta).

**Honest audio re-score: 6.5 → 7.6 / 10** (reasoning in §E of
SOUND-STUDIO.md and at the end of this report).

---

## Item 1 — Bank standard.mp3 (§D.1 / GAP-07) — DONE

Byte copy `audio/announcer-kong/standard.mp3` →
`~/workspace/announcer-final/standard.mp3`; md5 verified identical
both sides: **54dd00fd7f62cda58ff005225fe38e2f** (66,081 B, 4.06 s).
INTEGRATION.md gained the standard.mp3 row. The announcer bank is
now complete — no bank gaps remain.

## Item 2 — King's Victory Groove: WIRED (§D.2 / MUS-01) — DONE

Owner's "handle all" = the asset gets used (Asset Law), not deleted.

- Stereo master rendered from `art/kings-victory-groove.wav` by
  iterated loudnorm (the source is uniformly quiet, RMS −27.1;
  single-pass loudnorm undershot repeatedly — method logged in the
  registry): `marketing/sound-bank-2026-12-22/kings-victory-groove-stereo.wav`
  — PCM 44.1 kHz stereo, **−14.71 LUFS-I / TP −1.74**, md5
  f5abd58b45460e843b519c389c602e53.
- Game file `audio/music/kings-victory-groove.mp3` — 128k stereo,
  **−14.59 / −1.47**, md5 374e2977891c66a195ce3e7e35d782ee.
- Original `art/kings-victory-groove.wav` **untouched** (md5
  fa8e77b7257131244e5448cdc7c4fe8b).
- Wire: sfx.js `grooveLoad()` (OfflineAudioContext decode, cached)
  + `kingsGroove()` (plays through the sfx master at gain 0.9; cold
  cache = honest miss, returns false), preloaded by `unlock()`;
  index.html's Drag King crowned branch (after renderGarageRoadster())
  calls it in try/catch.
- **In-page proof** (rig probe, this report's evidence dir):
  after unlock, `kingsGroove()` returned **true** — the file
  decodes and plays in the real page. The full King-crowning
  playthrough was not reached by the persona rig (no King persona
  path); the call site is code-verified in the crowned branch.

## Item 3 — Intro audio conform (§D.3 / VID-01) — DONE

From the v9900 master (`marketing/intro-upgrade-2026-12-22/
spool-intro-ship-v9900-1080.mp4`, preserved byte-identical):

- Video stream copied **bit-exact** — stream MD5
  **c608d03f583b3717c7011148487585fc before AND after**.
- Audio re-encoded AAC **stereo 48 kHz**, two-pass loudnorm
  (measured source −12.55/−0.33 → target I=−14/TP=−1.0) landing
  **−14.01 LUFS-I / TP −4.81**.
- Installed as worktree `intro.mp4`, new md5
  **6d43907dea26912183d8c82e9aebfb7b** (3,115,817 B).
- Registry: VID-01 keeps its original audit row; a **dated
  successor note** documents the chain change (never silently
  rewritten). Consequence, reported plainly: the diag check
  `v9900 INTRO … (3,015,492 B …)` pins the old file size and now
  fails — see Item 10. The pin should be updated to 3,115,817 B
  with a dated comment when v9903 is published; this pass did not
  edit the diag to make its own item pass.

## Item 4 — WET-surface tire voice (§D.4 / GAP-01) — DONE

sfx.js: `trackSurface()` reads the TRACK_TXT surface state;
`wetBurnout(heat)` (spray-sheet bandpass 500+h·6→850+h·8, sizzle
highpass 3800→5200, drowned saw at ~⅓ dry gain, 3 droplet-patter
ticks) and `wetSpin()`; `burnout()`/`wheelspin()` branch to the wet
variants **only** on WET. Dry/PREPPED paths byte-unchanged.

- Harness (mocked WebAudio): WET gating verified — PREPPED renders
  dry, WET renders wet, bogus state falls back to DRY.
- **Rig finding + fix:** the first in-page probe showed
  `window.trackToday` was **undefined** — index.html's `trackToday`
  is script-scoped, so `trackSurface()` would have fallen back to
  DRY forever and the wet voice would never have fired in the real
  game. Fixed with a one-line exposure in index.html
  (`window.trackToday=trackToday;` immediately after the surface
  is decided, incl. the FIRST_RACE override). Re-probe: at boot
  `trackSurface()` returns the game's own daily pick; assigning
  WET → "WET" and the wet calls run clean; back to DRY → dry.
  One state, one truth — the same variable that rules grip and
  the launch zone now rules the tire voice (Effects Law).

## Item 5 — Per-machine timbre seeds (§D.6 / GAP-06) — DONE

sfx.js `seedOf(key)`: FNV-1a hash of the car id → detune
0.970–1.030, partial 0.85–1.15, band 0.88–1.12. Applied inside
`machineSig()` (det/base, part/square-partial, band/noise sweep)
and in `familyLayer()` — the live path (machineSig previously had
zero live call sites; it is exported API only). Call sites pass
`pick.id` at nitro, burnout idle, and launch. Family voices remain
the base; the seed perturbs timbre only, never the state inputs
(Mechanical Truth preserved).

**Proof** (harness, `harness.js` + `harness-output.txt`, ALL PASS):
three same-family/same-hp sibling pairs — r32/r33 (i6, 276 hp),
m720/f8 (v8, 710 hp), zr1xv4e/hazardcrx (monster, 2000 hp).
Under v9902 code their signature distance was **0** (identical);
seeded, the distance is **0.068–0.411**. Unseeded output is
byte-identical to v9902; seeds are deterministic.

## Item 6 — Announcer expansion (§D.5 / GAP-02/03) — DONE (gate passed)

Script source: `marketing/announcer-phrases-100-sf-benchmark.md`
(bracket section + record-books line). Production route found in
the old repo's `~/workspace/announcer-final/INTEGRATION.md`: the
house voice is **avocado_v2:magnus at speed 118** via
`/opt/hatch/bin/tts`, through the locked PA treatment (band-pass
320 Hz–6.8 kHz, +5 dB drive, compressor −18 dB/6:1, tanh
saturation, slap echo 110|230|390 ms, wall echo 130|260|395|
540|700|880 ms + 47|83 ms early reflections, loudnorm to −11).

**Calibration before production (the hard gate):** a take of the
locked line "CHAMPION OF THE STRIP!" was synthesized and treated
with the reconstructed chain, then measured against the locked
champion.mp3: band-energy profile within **0.5 dB per band**
(565/1580/3350/5650 Hz), duration 2.91 s vs 3.10 s. The treatment
reproduces; the gate passed and production proceeded.

Five lines produced, banked in `~/workspace/announcer-final/`,
copied to `audio/announcer-kong/` (md5 pairs identical), wired in
voice.js (LINES + PRIO: recordbooks 45, bracketfinal 28,
semifinal 24, roundwon 22, bracketset 18 — all below finish-class
priorities; the never-talk-over-himself queue untouched).
Triggers: pinkslip.js dispatches `spool:bracket` at bracket start
and round advance (the established spool:* event pattern);
voice.js observes the initials ceremony opening.

| Key | Line (benchmark #) | LUFS-I / TP | Dur. |
|---|---|---|---|
| bracketset | "THE BRACKET IS SET! WAR IS COMING!" (#84) | −11.88 / −2.19 | 4.03 s |
| roundwon | "THAT'S THE ROUND! ON TO THE NEXT!" (#50) | −11.86 / −1.88 | 3.59 s |
| semifinal | "SEMIFINAL! TWO WINS FROM GLORY!" (#85) | −11.63 / −2.34 | 3.90 s |
| bracketfinal | "THE CHAMP WAITS AT THE TOP!" (#87) | −11.28 / −1.88 | 3.45 s |
| recordbooks | "INTO THE RECORD BOOKS FOREVER!" (#80) | −10.95 / −1.89 | 3.39 s |

Shipped lines sit within ~1.9 dB worst-band of the locked profile
(3350 Hz band, phoneme mix) and inside the locked set's own
loudness spread. **In-page proof:** dispatching `spool:bracket`
in the rig page left `__spoolVoice.nowPlaying() === "bracketset"`
— the line queued and played; the ceremony observer ran clean.
Process log: `announcer-expansion-process.txt`.

## Item 7 — Credits piece (§D.7 / GAP-04) — DONE

Composed in-house in music.js: `PIECE_LEAD` — 22 events, 8 bars
over the house progression Am–F–C–G ×2 (climbs to A5 in bar 5,
cadences to A4 in bar 8; chord-tone construction also sits on the
B-side progression). Plays **only** on the credits surface
(triangle lead + sine sub-octave over the credits bed's own
voicing; scheduler cycle extends 64→128 steps on credits);
`__spoolMusic.piece` exposes it (verified in-page).

Banked master: `render-credits.js` parses PIECE_LEAD/CHORDS/
BASS_PAT/ARP_PATS and the credits bed row out of music.js and
renders the arrangement (100 BPM, semi −5, ×2 passes + fade):
- `credits-piece-master.wav` — PCM 44.1 kHz stereo, 39.00 s,
  **−14.14 LUFS-I / TP −1.97**, md5 36b4f50a5d89c7ddf5aadee9c9c3a484
- `credits-piece.mp3` — 128k, **−14.60 / −1.80**, md5
  318ae1929120bfa2494ea4228c96e8ea

## Item 8 — Form 14 starter set (§D.7→8 / GAP-05) — DONE

Bank: `marketing/sound-bank-2026-12-22/social/`; every export
ffprobe-verified against its source (`form14-log.txt`):

| ID | File | Result |
|---|---|---|
| SOC-01 | intro-sting.mp3 (from sting.mp4) | stereo 48 kHz 192k, 4.61 s, **−14.27 / TP −2.29** (source was 24 kHz mono, −15.51 / TP −0.51) |
| SOC-02 | attract-cut.mp3 (from attract.mp4) | stereo 48 kHz 192k, 16.00 s, **−14.25 / TP −1.36** (source 48 kHz mono, −19.03 / −2.18) |
| SOC-03 | announcer-montage.mp3 | byte copy of the bank proof montage — md5 f9aaac402dcadd2544e0df77759be00d, **identical to source** |
| SOC-04 | intro-audio.m4a | stream copy of the conformed intro audio — stream MD5 1b5c50a6516acef6651e21d9684b86b8, **identical to the shipped intro's audio** |

(Loudnorm-only passes plateaued ~1 dB under target on SOC-01/02;
a final level trim inside TP headroom landed both inside the
house standard — method in the log.)

## Item 9 — Announcer re-measure (§D.8) — DONE (measurement only)

Full BS.1770 loudnorm pass on all 11 locked calls; **locked files
untouched**. Raw data: `announcer-remeasure-raw.txt`.

| staged | ready | green | perfect | youwin | outrun | record | challenger | continueq | champion | standard |
|---|---|---|---|---|---|---|---|---|---|---|
| −14.18 | −13.00 | −12.89 | −13.05 | −13.05 | −17.23 | −11.91 | −11.08 | −14.56 | −10.42 | −12.75 |

(TP −0.77…−1.29 across the set.) **Verdict: VOX-01's −14.18
single-pass reading was accurate, not an artifact.** The set does
not sit at the documented −11 target — it spreads −10.42…−17.23
around a ≈−12.9 center; outrun is the quiet outlier, champion the
hot one. −11 is the treatment's loudnorm target, not a
description of the locked set. Any re-master of locked calls is
an owner decision; none was made or implied.

## Item 10 — Registry + verification — DONE, with two honest flags

Registry: SOUND-STUDIO.md Part 3 updated throughout (VOX-11
banked; VOX-13…17 added; MUS-01 resolved + MUS-03…06; SOC-01…04;
VID-01 dated successor note; VID-02/03 measured; SYN-01/02/03
v9903 notes; GAP-01…07 all CLOSED; §A finding 3 resolved; §D
items 1–8 struck DONE; §E re-score).

**Diag (QA Form 1 — `diag/test-v9837.js`, run 3×, fail sets
byte-identical across runs): 761/785.** The 14 baseline fails are
all present and unchanged. 10 fails are new **relative to the
v9902 baseline**, attributed by file evidence:
- **9 belong to the QA crew's staged delta** (staged before this
  pass; not touched): v9846 showroom turntable, v9865 naming law
  (reads showroom.js), v9871 TRUE STOPS / CONTROLS / BUSTS,
  v9873 BUSTS, v9876 BUSTS, v9877 BUSTS, v9878 RENAME — every one
  reads showroom.js / cars.js / sw.js / version stamps, the D17
  showroom rework's surface. No sound file is read by any of them.
- **1 belongs to this pass, by assigned design:** `v9900 INTRO`
  size pin (Item 3). Not edited away — see Item 3.
No sound-scope check regressed: every sfx/music/voice/pinkslip
assertion in the suite passes.

**Rig:** persona battery against the refreshed rig copy (staging
+ races + results): **zero page errors** across all recorded
races (`pageErrors: []` in results.json). The run's recorded
errors are the rig's own virtual-time pump timeouts — the rig's
documented artifact class, recorded as rig errors, never results
(QA Form 2). The dedicated sound probe (headless page, this
dir's `rig-probe.json`) additionally verified: all new sfx/voice/
music APIs live, groove decode+play, WET gating end-to-end,
bracket + ceremony triggers, **zero uncaught page errors** (the
only console errors are the sandbox proxy refusing the Supabase
Realtime WebSocket — pre-existing, environmental, the D19
transport's known sandbox behavior; not game code and not sound).

**Not verified, said plainly:** no owner ear-check yet — the new
lines, the WET voice, and the Groove have measurement and rig
proof, not the owner's phone. The King-crowning playthrough was
not rig-reached (groove verified at API level + call-site review).

## Score — AUDIO 6.5 → 7.6 / 10

Moved: every §B gap is closed — per-machine identity exists,
format discipline is uniform, the orphan is wired, the Dec 16
gap plan is fully executed, the announcer bank is complete and
re-measured. Still short of higher: seeds are timbre
perturbation, not per-car sampled identity; new announcer lines
are measurement-proven, not yet ear-proven on the owner's phone;
the two beds are unchanged. Next honest step is the owner's ears
at publish.

## Staged file delta (this pass; local commit, no publish)

- `sfx.js` — WET voice, timbre seeds, groove player, catalog counts
- `music.js` — PIECE_LEAD credits composition + scheduler cycle
- `voice.js` — 5 expansion lines, PRIO entries, bracket + ceremony triggers
- `pinkslip.js` — 2 `spool:bracket` dispatch lines (sound wiring only)
- `index.html` — SHARED with the QA staged delta: + Groove call in
  the Drag King crowned branch, + `window.trackToday` exposure
- `intro.mp4` — conformed audio (video bit-exact)
- `audio/music/kings-victory-groove.mp3` — NEW
- `audio/announcer-kong/{bracketset,roundwon,semifinal,bracketfinal,recordbooks}.mp3` — NEW
- `marketing/sound-bank-2026-12-22/` — NEW (groove stereo master,
  credits master + MP3, render-credits.js, social/ ×4)
- `marketing/proof-sound-pass-2026-12-22/` — NEW (this report +
  harness, probe, diag runs, process + Form 14 logs, re-measure raw)
- `marketing/studios/SOUND-STUDIO.md` — registry + §D/§E updates
- Outside the worktree: `~/workspace/announcer-final/` —
  standard.mp3 + 5 expansion masters banked, INTEGRATION.md updated
