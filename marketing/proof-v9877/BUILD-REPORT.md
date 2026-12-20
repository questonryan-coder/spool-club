# v9877 — 4K VEHICLE BATCH 2, WAVE 2 (rear views + attract heroes) — BATCH 2 COMPLETE 220/220

**Base:** live v9876 (sw spoolclub-v9876) · **Ships as:** sw `spoolclub-v9877`
**Scope source:** `marketing/proof-4k-vehicles/batch2-staging/MANIFEST.md` integration steps 1–6 +
`marketing/proof-v9876/BUILD-REPORT.md` wave-2 inventory. Wave 2 = **all 67 REAR views + all 5
attract HEROES** — the final wave. With wave 1's 148, **batch 2 is complete: 220/220 assets live**
(215 vehicle views at exactly 2× + 5 heroes at 2200×1046).

## What shipped
- **72 files placed byte-identically** from `batch2-staging/art/` → `art/`: **67 rear + 5 heroes**,
  every rear at exactly 2× its pre-batch pixel dimensions (verified per file against the tree
  original before overwrite), heroes 1100×523 → 2200×1046. Per-file md5 (staged == placed) for
  all 72: `md5-wave2.txt` in this folder — 72 OK, 0 mismatches, 0 missing tree counterparts.
  Exact placed sizes: `wave2-sizes.json`.
  - Inventory note: wave 1's prose list dropped two names in transcription (apexformula,
    snowkart). The manifest rows (n=210, n=214) and the staging disk both carry them; both are
    placed and md5-verified here. The count was always 67.
- **Heroes ceiling (named, not hidden):** the 5 hero cards sit at **0.63× of their single largest
  display size (3494×1661)**. They are full-bleed scenes composed as an exact 2× (2200×1046);
  the generator's maximum output is the binding constraint — the same ceiling batch 1 hit.
  Closing it needs a bigger-source generation route, not another pass of this method. Every
  other display size in the game is covered with headroom by the placed files.
- **Busts (manifest step 2):** attract.js hero stamps `?v=9789` → `?v=9877` (all 5; the ROLL
  frames keep `?v=9789` — their bytes did not change); attract.js rear-chase stamp `?v=9871` →
  `?v=9877`; showroom.js REAR frame stamp `?v=9876` → `?v=9877` (front/side frames stay 9876 —
  their bytes are wave-1's; this retires wave 1's cosmetic note: the rear stamp now advances
  with the rear bytes instead of merely being resolved by them); index.html race rear source
  (`cvRearSrc`) `?v=9874` → `?v=9877`; attract.js/showroom.js → `?v=9877` in index.html + sw.js
  SHELL; sw CACHE → `spoolclub-v9877`. cars.js is untouched (it carries no rear stamps).
- **Nothing else changed:** no physics, no staging geometry, no mix (voice.js untouched),
  no logo, no economy.

## Diag amendments (all recorded in-place in diag/test-v9837.js)
- Cache pins advanced `spoolclub-v9876` → `spoolclub-v9877` (33 refs, house pattern);
  attract.js pins 9871 → 9877 (13 refs); showroom.js pins 9876 → 9877 (10 refs); the three
  historical blocks pinning the showroom REAR frame at 9876 now pin it at 9877 (front stays 9876).
- Hero-card assertion updated to the batch-2 truth: `2200x1046, <500KB` (staged bytes
  300,160–429,290) with the 0.63× ceiling recorded in the assertion label; the old
  `1100x523, <120KB` pin retired.
- **Roadster2 wheel-probe re-baseline (wave 1's flagged dependency, closed):** the "roll wheels
  buried" probe no longer calibrates against the live `art/side/roadster2.webp` — a file this
  program itself upgrades. It now reads a **frozen reference copy**,
  `diag/roll-reference-roadster2-side.webp` (md5 `a030dcdb027cf6ae987d409a1fb152dd`, byte-identical
  to the wave-1 2× side sprite, 2910×720), and the v9877 block pins the measured reference
  sharpness at the wave-1 values **[7.89, 6.62]**. Gate verdict unchanged (roll worst < 45% of
  the reference min). Wave 2's rear placements do not touch the probe's inputs; the re-baseline
  removes the self-referential calibration wave 1 flagged, permanently.
- New v9877 block (6 assertions): exact px for all 72 placed files; attract hero/rear busts
  (incl. no hero left at 9789, roll still at 9789); showroom rear-frame bust; index/shell/cvRearSrc
  busts + cache; probe pin. **Diag: 478/478** (472 v9876 baseline + 6). Log: `diag.txt`.

## Survival — three runs, baseline-controlled
- **Run 3 (quiet VM): ALL ALIVE 26/26** — matches the v9875/v9876 26/26 baseline exactly.
- Runs 1 and 2: 25/26, the single miss both times being **Announcer single-voice (REAL clock)** —
  the documented rotating real-clock flake (it flaked in v9873's and v9876's runs too). Run 1:
  `heardViaNowPlaying=[]` with both lines tagged; run 2: only the first line observed inside the
  window. In both runs the invariant the check guards — **maxSim=1, never two voices at once —
  held**, and the race completed. This ship touches no audio or timing code (voice.js untouched;
  the only JS changes are cache-bust strings). Verdict: flake, not regression — proven by run 3.
  Logs: `survival-run1.txt`, `survival-run2.txt`, `survival-run3.txt`.

## Captures (this folder, all eyeballed)
- `phone-showroom-r34-180.png` — phone portrait, Screenstar REAR 3/4 stop: flat on its wheels,
  clean alpha, scrubbed fender badge/caps read as plain bodywork, no control over the car.
- `phone-showroom-f40-180.png` — phone portrait, Addio REAR 3/4: flat, clean alpha; the rear
  panel carries **no script lettering and no shield** — the batch's most serious scrub (readable
  "Ferrari" script + prancing-horse shield) reads as clean red bodywork at display size.
- `phone-land-showroom-r34-180.png` — phone landscape full frame: rear stop centred, transport
  row below the stage, nothing overlaying the machine.
- `tv-showroom-wagoneer-rear.png` — TV 3840×2160 showroom, School Run rear (2560×1164 source):
  flat on the disc, clean alpha at TV width, REAR 3/4 tab lit.
- `tv-attract-heroes.png` — TV attract, heroes beat (lt 16814): the new hero-rwd-muscle card
  (2200×1046) fills its frame edge-to-edge, caption + INSERT COIN foot fully lit. (The first TV
  pass crashed the capture page on a CDP navigation error after the showroom shot; the heroes
  beat was re-captured standalone with `cap-attract-v9877.js` — a rig hiccup, not a game defect.)

## Honest score: 8/10
The integration is exact (md5-clean 72/72, diag-pinned, survival-clean on the controlled run)
and batch 2 is now complete at 220/220. Held back from higher: the heroes' 0.63×-of-largest-
display ceiling ships unresolved by design (generator limit — it is named in the manifest, the
diag label, and this report, but it is still a real shortfall on the single biggest attract
surface); the survival gate needed three runs to produce its clean reading (flake discipline
held, but the gate's real-clock observation remains load-sensitive); and the attract rear-chase
surface itself was verified by stamp + bytes rather than a dedicated mid-chase capture.
