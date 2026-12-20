# v9876 — 4K VEHICLE BATCH 2, WAVE 1 (front + side views)

**Base:** live v9875 (sw spoolclub-v9875) · **Ships as:** sw `spoolclub-v9876`
**Scope source:** `marketing/proof-4k-vehicles/batch2-staging/MANIFEST.md` integration steps 1–6.
The manifest defines no waves; per the ship brief, Wave 1 = **all FRONT views + all SIDE views**.
Wave 2 (below) = rears + attract heroes.

## What shipped
- **148 files placed byte-identically** from `batch2-staging/art/` → `art/`: **73 front + 75 side**,
  every one at exactly 2× its pre-batch pixel dimensions (headroom 1.40×–1.97× vs largest display,
  per the manifest's per-asset table). Per-file md5 (staged == placed) for all 148:
  `md5-wave1.txt` in this folder — 148 OK, 0 mismatches, 0 missing tree counterparts.
  Exact placed sizes: `wave1-sizes.json`.
- **Busts:** all 75 wave-1 cars' `sideArt` stamps in cars.js → `?v=9876`; showroom.js frame URLs
  (front/side/rear) → `?v=9876` (the showroom carries one shared surface stamp — the rear stamp
  advanced with the surface per the v9874 precedent; rear bytes are unchanged and ship in wave 2);
  cars.js/showroom.js → `?v=9876` in index.html + sw.js SHELL; sw CACHE → `spoolclub-v9876`.
- **Nothing else changed:** no physics, no staging geometry, no mix (voice.js untouched),
  no logo, no economy.

## Diag amendments (all recorded in-place in diag/test-v9837.js)
- Cache pins advanced `spoolclub-v9875` → `spoolclub-v9876` (31 refs, house pattern) and
  cars/showroom stamp pins 9874 → 9876 (8 + 8 refs, incl. the v9871/v9873 BUSTS blocks).
- v9873 BUSTS: r34/m4 left the `?v=9873` repaired-side group — their batch-2 side views supersede
  the v9873 repairs, so their busts advanced to 9876 (p1/maglevneedle stay at 9873; they were not
  in the batch-2 queue). The v9876 block asserts all 75 wave-1 side stamps directly.
- "Roll wheels buried" probe: its crisp-sprite reference is `art/side/roadster2.webp`, now itself a
  2× wave-1 file (2910×720). The v9789 wheel regions are 1× coordinates; measured at stale coords
  the probe sampled bodywork (2.71) and false-failed. Regions now scale ×2 with the sprite —
  at true wheel coords the new sprite measures **7.89 / 6.62**, crisper than the old file, and the
  gate passes on its original intent (roll worst 2.3 < 45% of 6.62).
- New v9876 block (3 assertions): exact px for all 148 placed files; all 75 sideArt busts;
  cache + index/shell + showroom-frame busts. **Diag: 472/472** (469 v9875 baseline + 3). Log: `diag.txt`.

## Survival — three runs on the shipped tree state, baseline-controlled
- **Run 1 (before the capture passes): 26/26 ALL ALIVE** — matches the v9875 26/26 baseline exactly.
- Runs 2 and 3 (after two capture passes had the VM under load): 25/26 each, the single miss both
  times being **Announcer single-voice (REAL clock)** — the documented rotating real-clock flake
  (it flaked in v9873's baseline runs too). The invariant the check guards — maxSim=1, never two
  voices at once — **held in both flaked runs**; what failed was the now-playing observation on a
  loaded VM. This ship touches no audio code (voice.js untouched); verdict: flake, not regression.
  Logs: `survival-run2.txt`, `survival-run3.txt`.

## Captures (this folder)
- `phone-showroom-nightscanner-0.png` — phone portrait, FRONT 3/4 stop: the batch's worst-headroom
  file (front, 1.40×) flat on its wheels, clean alpha, no control over the car.
- `phone-showroom-r34-90.png` — phone portrait, SIDE stop: Screenstar (owner-flagged car in v9873),
  cap logos scrubbed per manifest, gravity true.
- `phone-land-race.png` — phone landscape staging: Screenstar (near lane) vs Ironblock (far lane),
  both wave-1 side views, K at her post, tree centred.
- `phone-garage.png` — phone portrait garage with wave-1 cars.
- `tv-showroom-saltreins-side.png` — TV 3840×2160 showroom, Salt Reins side (2800×1192 source),
  transport row below the stage, nothing overlaying the machine.
- `tv-garage.png` — TV garage.
Player-eye read: the cars sit flatter and read sharper at every size; the showroom stops are the
most improved surface (the 2× sides hold up at TV width where the old files went soft).

## Wave 2 — exact remaining inventory (72 files, all staged + scrubbed, untouched by this ship)
- **67 rears** (`batch2-staging/art/rear/`): ackattack, alpina, amggt, bentley, biturbo, callaway,
  carbonwraith, cosmo, crxdrag, ct6v, dawnscanner, dbs, f40, f488, f8, fordgt, giulia, gto288,
  gto3000, hazardcrx, hydrofang, jesko, legacyb4, lightningbolt, m4, m5g90, m720, machneedle,
  mc20, nightforge, nightscanner, nissanz, p993, p996, p997, phantom, p959, railneedle, raptor,
  r32, r33, r34, r35, roadster2, rs6, rx7, s8, saleens7tt, sf90, sho, skyline2027, sl65, soarer,
  sonicneedle, stagea, stormarc, supra, turbos992, venomf5, vector, wagoneer, wavefang, xj220,
  z32, zr1.
- **5 attract heroes** (`batch2-staging/art/heroes/`): hero-c8-awd, hero-c8-rwd, hero-fwd-hatch,
  hero-rwd-muscle, hero-topfuel — at 2200×1046, still 0.63× of their single largest display
  (3494×1661); the generator ceiling is the binding constraint (manifest heroes note). Wave 2
  ships them as-is unless a bigger-source route exists by then; attract.js hero stamps
  (`?v=9789`) and the rear stamp in attract.js (`?v=9871`) advance in that ship.
- Wave 2 also retires this report's one cosmetic note: the showroom rear frame stamp already
  reads 9876 while rear bytes are still the pre-batch files — harmless (same URL content the
  stamp replaces at wave 2), recorded here so nobody has to re-derive it.

## Honest score: 8/10
The integration is exact (md5-clean, diag-pinned, survival-clean) and the visual lift is real on
the captures. Held back from higher: the race capture is a staging frame, not mid-race motion
(the side views are the same files the race renders, but a rolling frame would prove more);
the heroes' known 0.63× ceiling carries into wave 2 unresolved; and the roadster2 probe
amendment, while verified honest at 2× coords, is a gate whose calibration now depends on a
file this program itself upgrades — flagged for wave 2 to re-baseline against a fixed reference.
