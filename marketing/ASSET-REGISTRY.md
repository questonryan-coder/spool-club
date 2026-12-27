# SPOOL CLUB — ASSET REGISTRY (definitive)

**Built Dec 26, 2026 (MST)** by tracing the live code outward at v9982 (branch `v9845-characters`). Machine-readable twin: `marketing/asset-registry.json`.

**Method.** A file is a **GAME ITEM** if and only if the live game references it — a string literal in the runtime code, a field in a data table (`cars.js`, `wheels.js`, `drivers.js`, `liveries.js`), or a code composition pattern resolved against the roster (venue layer keys in `index.html`/`striplive.js`, announcer clip keys in `voice.js`, crew-crowd patterns in `attract.js`). Sitting in a folder earns nothing. Everything that is not a game item is classified **KEEP**, **QUARANTINE-CANDIDATE**, or **UNSURE** — see the Scratch Accounting.

**Nothing was deleted or moved by this pass.** Deletion sequence, when the owner approves the candidate list: (1) owner approves the list in the JSON; (2) candidates move to a quarantine folder outside the repo; (3) the game is re-verified — PIT WALL + live byte parity on www.spoolclubcars.com; (4) only then is the quarantine emptied. UNSURE files never enter the candidate set.

---

## FINDINGS (read first)

**F1 — Zero missing references.** Every file the live code names exists on disk. All 96 roster cars have their plate file, their card art, and a `wheels.js` DATA record. No car is pointing at art that isn't there.

**F2 — The ratio.** The repo holds **8,474 files (6120.3 MB)**, of which 6,083 are images. The game itself is **405 files**. Roughly 1 file in 21 is the game; the rest is the workshop around it.

**F3 — The Keeper question is open, on purpose.** Owner correction (Dec 26, 22:26 MST): *"No the prize counter has the right character."* The Prize Counter keeper (`art/crew/keeper-counter-4k.webp`) is a game item — not a candidate, and no Keeper-swap build step is owed. The hooded model stands as its own character item (see Characters). The 22:22 ruling's removal candidate — a **standalone** keeper version outside the Prize Counter — **cannot be identified with confidence** from the tree, so it sits in UNSURE with the question stated (see the Keeper Question section), never on the candidate list. Two families could be it: the 4K-native standalone Keeper art, or the full-body Keeper versions banked Dec 23. One caution is recorded against guessing: the 4K-native `keeper-femto.webp` is the recorded source the correct counter keeper was cut from.

**F4 — The confident scratch is small; the unsure pile is the story.** Quarantine candidates: **318 files / 228.9 MB** — mostly `diag/` temp captures (192 files) and exact byte-duplicates of live game items (96 files). UNSURE is **6,076 files / 4848.9 MB**, dominated by marketing working files and the Dec 22 held build archives (~1.34 GB of zips from the real-names removal, which carry a legal-hold character and were not candidated). 'Mostly scratch' is true of the *count*; by *confidence*, most of the pile is unjudged, not condemned.

---

## GAME ITEMS — THE LIST

| Group | Items |
|---|---|
| Logo | 1 primary + code-drawn canonical (logo.js) + 4K master |
| Vehicles (live roster) | 96 cars — plate + card art + wheel record each |
| Vehicles (banked slate #97–168) | 72 produced, not live — see Slate |
| Characters / drivers | 41 files, 5 driver figures, 14 seat records |
| Backgrounds | 20 layers across 3 venues, each with a 16K master |
| Icons | 13 |
| Videos | 5 |
| Audio | 19 (announcer 16 + beds 2 + music 1; the engine itself is procedural code) |
| UI surfaces | 20 |
| Liveries | 6 house brands fitted to 18 cars (rendered from the car's own plate — no separate art files) |
| **Game-item files total** | **405** |

### LOGO

- Primary: `art/logo-primary-alpha.webp` (the one canonical logo, loaded by the shell)
- Canonical master: `marketing/branding/logo-femto-4k.png` (2944×1520) — KEEP bank
- `logo.js` — the logo as code (drawn/registered in the shell)
- `art/spool-core-mark.webp` — SPOOL CORE tech mark (UI surface, below)

### VEHICLES — live roster (96)

State key: **Restored** = megapass Lane 1 byte-exact restore of the pre-rollout photoreal plate (Dec 26). **Q1** = re-livery queue (photoreal but muted vs the neon scheme). **Q2** = cropped-wheel queue (FLAG-AMP — the art crops the wheels; re-export owed). States derive from the Dec 26 wheel-regression audit + the megapass finish report; per-car hashes live in `marketing/wheel-regression-audit-2026-12-26/wheel-metrics.json`.

| # | Car | id | Plate | Wheels | State |
|---|---|---|---|---|---|
| 1 | Twinheart | `biturbo` | `art/side/biturbo.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.282 — art re-export owed) |
| 2 | Ohio Maul | `callaway` | `art/side/callaway.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.033 — art re-export owed) |
| 3 | Absolution | `xj220` | `art/side/xj220.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.03 — art re-export owed) |
| 4 | Allrad | `p959` | `art/side/p959.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.059 — art re-export owed) |
| 5 | Gruppo | `gto288` | `art/side/gto288.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q2 cropped-wheel queue (FLAG-AMP 1.108 — art re-export owed) |
| 6 | Addio | `f40` | `art/side/f40.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q2 cropped-wheel queue (FLAG-AMP 1.03 — art re-export owed) |
| 7 | Showcase | `gto3000` | `art/side/gto3000.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 8 | Mainframe | `z32` | `art/side/z32.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 9 | Twinrotor | `rx7` | `art/side/rx7.webp` | 2 | Repainted, NOT restored — Tier-2 wheel lock (megapass exclusion) |
| 10 | Ringrunner | `r33` | `art/side/r33.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 11 | Kaiju | `r32` | `art/side/r32.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 12 | Ironblock | `supra` | `art/side/supra.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 13 | Screenstar | `r34` | `art/side/r34.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q2 cropped-wheel queue (FLAG-AMP 1.197 — art re-export owed) |
| 14 | Clover | `giulia` | `art/side/giulia.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 15 | Fried Egg | `p996` | `art/side/p996.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.03 — art re-export owed) |
| 16 | Silk Hammer | `sl65` | `art/side/sl65.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.169 — art re-export owed) |
| 17 | Big Grille | `m4` | `art/side/m4.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 18 | Boardroom | `s8` | `art/side/s8.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q2 cropped-wheel queue (FLAG-AMP 1.061 — art re-export owed) |
| 19 | Longhood | `amggt` | `art/side/amggt.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q2 cropped-wheel queue (FLAG-AMP 1.201 — art re-export owed) |
| 20 | Storm Wagon | `rs6` | `art/side/rs6.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 21 | Strip Bully | `p997` | `art/side/p997.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 22 | Clubroom | `bentley` | `art/side/bentley.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 23 | Comeback | `mc20` | `art/side/mc20.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.032 — art re-export owed) |
| 24 | Impolite | `dbs` | `art/side/dbs.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 25 | Aircooled | `p993` | `art/side/p993.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 26 | Zero Lag | `f488` | `art/side/f488.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 27 | Encore | `f8` | `art/side/f8.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 28 | Love Letter | `nissanz` | `art/side/nissanz.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 29 | Grandkid | `skyline2027` | `art/side/skyline2027.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 30 | School Run | `wagoneer` | `art/side/wagoneer.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.051 — art re-export owed) |
| 31 | Trophy Truck | `raptor` | `art/side/raptor.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 32 | Heavyweight | `m5g90` | `art/side/m5g90.webp` | 2 | Repainted, NOT restored — Tier-2 wheel lock (megapass exclusion) |
| 33 | Takumi | `r35` | `art/side/r35.webp` | 2 | Repainted, NOT restored — Tier-2 wheel lock (megapass exclusion) · Q2 cropped-wheel queue (FLAG-AMP 1.047 — art re-export owed) |
| 34 | Polite Violence | `m720` | `art/side/m720.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 35 | Kilohorse | `zr1` | `art/side/zr1.webp` | 2 | Repainted, NOT restored — Tier-2 wheel lock (megapass exclusion) |
| 36 | Daily Rocket | `turbos992` | `art/side/turbos992.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 37 | Tri-Motor | `sf90` | `art/side/sf90.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q2 cropped-wheel queue (FLAG-AMP 1.042 — art re-export owed) |
| 38 | Centurion | `saleens7tt` | `art/side/saleens7tt.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 39 | The Grudge | `fordgt` | `art/side/fordgt.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 40 | Torquefill | `p1` | `art/side/p1.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 41 | Twister | `venomf5` | `art/side/venomf5.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q2 cropped-wheel queue (FLAG-AMP 1.238 — art re-export owed) |
| 42 | Gearjumper | `jesko` | `art/side/jesko.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.205 — art re-export owed) |
| 43 | Accountant | `sho` | `art/side/sho.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 44 | Off Radar | `soarer` | `art/side/soarer.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 45 | Valley | `legacyb4` | `art/side/legacyb4.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 46 | Cardigan | `stagea` | `art/side/stagea.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.072 — art re-export owed) |
| 47 | Moonshot | `cosmo` | `art/side/cosmo.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 48 | Boost Dial | `alpina` | `art/side/alpina.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 49 | One-Off | `ct6v` | `art/side/ct6v.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.05 — art re-export owed) |
| 50 | Cockpit | `vector` | `art/side/vector.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 51 | Orbital Roadster | `roadster2` | `art/side/roadster2.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) · Q2 cropped-wheel queue (FLAG-AMP 1.084 — art re-export owed) |
| 52 | Stool Racer Bar Stool Monster | `stoolracer` | `art/side/stoolracer.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 53 | 1961 Outboard-Kart Twin-Turbo Monster | `blendzall` | `art/side/blendzall.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 54 | Mow Monster Lawnmower | `mowmonster` | `art/side/mowmonster.webp` | 2 | v9981 platform build (photoreal plate, ground line Δ 0); S2 cockpit redesign in build — supersedes on ship |
| 55 | Carbon Drag | `crxdrag` | `art/side/crxdrag.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 56 | 250cc Superkart Twin-Turbo Monster | `superkart` | `art/side/superkart.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 57 | Volt Kart Twin-Turbo Monster | `voltkart` | `art/side/voltkart.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 58 | Snow Monster Snowmobile | `snowkart` | `art/side/snowkart.webp` | 0 | v9967 visibility re-cut — never a rollout car; megapass false-restore reverted |
| 59 | Hazard | `hazardcrx` | `art/side/hazardcrx.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) · Q2 cropped-wheel queue (FLAG-AMP 1.057 — art re-export owed) |
| 60 | Twin-Turbo 1216 Naked-Bike Monster | `bandit1216` | `art/side/bandit1216.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 61 | Jet Kart Twin-Turbo Monster | `jetkart` | `art/side/jetkart.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 62 | Inline-Six Twin-Turbo Monster | `salvanoscbx` | `art/side/salvanoscbx.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 63 | Crush King Monster Truck | `crushking` | `art/side/crushking.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 64 | Night Wedge Boost Legend | `nightscanner` | `art/side/nightscanner.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 65 | Mud King Monster Truck | `mudking` | `art/side/mudking.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 66 | Indy Apex Twin-Turbo Monster | `indyapex` | `art/side/indyapex.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 67 | Phantom Strike | `phantom` | `art/side/phantom.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 68 | Carbon Wraith Concept | `carbonwraith` | `art/side/carbonwraith.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 69 | Podroller V4-E | `podroller` | `art/side/podroller.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 70 | Stackrig Wasteland Rig | `stackrig` | `art/side/stackrig.webp` | 3 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 71 | Dawn Wedge Boost Legend | `dawnscanner` | `art/side/dawnscanner.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 72 | Apex Formula Twin-Turbo Monster | `apexformula` | `art/side/apexformula.webp` | 2 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 73 | Floatfang Hover Monster | `floatfang` | `art/side/floatfang.webp` | 0 | Untouched by rollout — lock list (never repainted, never restored) · Parked since Dec 18 — unownable (circulation call open) |
| 74 | Stormarc Concept | `stormarc` | `art/side/stormarc.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) · Q2 cropped-wheel queue (FLAG-AMP 1.051 — art re-export owed) |
| 75 | Chromerig Wasteland Rig | `chromerig` | `art/side/chromerig.webp` | 3 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal |
| 76 | Driftfang Hover Monster | `driftfang` | `art/side/driftfang.webp` | 0 | Untouched by rollout — lock list (never repainted, never restored) · Parked since Dec 18 — unownable (circulation call open) |
| 77 | Rail Needle Train Monster | `railneedle` | `art/side/railneedle.webp` | 6 | Untouched by rollout — lock list (never repainted, never restored) · Parked since Dec 18 — unownable (circulation call open) |
| 78 | Compound Twin-Turbo Standing-Mile Monster | `hassserafini` | `art/side/hassserafini.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 79 | Dune Reins Twin-Jet Chariot | `dunereins` | `art/side/dunereins.webp` | 1 | Untouched by rollout — lock list (never repainted, never restored) |
| 80 | Hydrofang Fastest Boat Monster | `hydrofang` | `art/side/hydrofang.webp` | 0 | Untouched by rollout — lock list (never repainted, never restored) · Parked since Dec 18 — unownable (circulation call open) |
| 81 | Nightforge Concept | `nightforge` | `art/side/nightforge.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) · Q2 cropped-wheel queue (FLAG-AMP 1.063 — art re-export owed) · Concept flag: rear wheel reads as glowing turbine disc (audit §6) |
| 82 | Crimson Capsule V4-E | `crimsoncapsule` | `art/side/crimsoncapsule.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 83 | Salt Reins Twin-Jet Chariot | `saltreins` | `art/side/saltreins.webp` | 1 | Untouched by rollout — lock list (never repainted, never restored) |
| 84 | Orbfang | `wavefang` | `art/side/wavefang.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) · Q2 cropped-wheel queue (FLAG-AMP 1.198 — art re-export owed) · Concept flag: wheels are literal spheres in the art (audit §6) — owner ruling open |
| 85 | Nitro Monster Top Fuel Dragster | `nitromonster` | `art/side/nitromonster.webp` | 3 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 86 | Lumen Trail V4-E | `lumentrail` | `art/side/lumentrail.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 87 | Twin-Engine Streamliner ’78 | `lightningbolt` | `art/side/lightningbolt.webp` | 0 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q1 re-livery queue (photoreal but muted vs neon scheme) |
| 88 | Nitro Queen Top Fuel Dragster | `nitroqueen` | `art/side/nitroqueen.webp` | 3 | Restored byte-exact (megapass Lane 1, 65-car restore set) — pre-rollout photoreal · Q2 cropped-wheel queue (FLAG-AMP 1.05 — art re-export owed) |
| 89 | TwinFang V4-E | `twinfang` | `art/side/twinfang.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 90 | Sonic Needle Rocket Car | `sonicneedle` | `art/side/sonicneedle.webp` | 6 | Untouched by rollout — lock list (never repainted, never restored) |
| 91 | Mach Needle Rocket Car | `machneedle` | `art/side/machneedle.webp` | 6 | Untouched by rollout — lock list (never repainted, never restored) |
| 92 | Sonic Pursuit V4-E | `sonicpursuit` | `art/side/sonicpursuit.webp` | 2 | Untouched by rollout — lock list (never repainted, never restored) |
| 93 | Twin-Engine Streamliner 2010 | `ackattack` | `art/side/ackattack.webp` | 1 | Untouched by rollout — lock list (never repainted, never restored) |
| 94 | Goldchaser V4-E | `jeskov4e` | `art/side/jeskov4e.webp` | 2 | Restored byte-exact (megapass Lane 1) — rollout wheel damage cured, hash-verified vs pre-rollout |
| 95 | Kingvolt V4-E | `zr1xv4e` | `art/side/zr1xv4e.webp` | 2 | Plate standard — the fleet's one plate-standard car (audit §8); lock list Tier 1 |
| 96 | Maglev Needle Train Monster | `maglevneedle` | `art/side/maglevneedle.webp` | 0 | Untouched by rollout — lock list (never repainted, never restored) |

Card art for every car is its `art/<id>.jpg` (or the `art/bikes/` card for the bike entries) — all 96 verified on disk; full per-car file pairs are in the JSON.

### SLATE — banked, not live (72 cars, #97–168)

Produced Dec 26 under the master-first plate standard and banked in `marketing/future-releases/` (KEEP — production record + future game items). Per `PRODUCTION-STATE.md`: 59 PASS + **3 UNRESOLVED** — #110 Ladderback, #133 Graveyard Shift, #142 Ice Resurfacer (best candidates banked and flagged in their manifests, none called finished). #97–106 were produced before the closing run. Full per-car detail: `marketing/future-releases/prep-2027-*/MANIFEST.md`.

### CHARACTERS / DRIVERS

Driver figures (`drivers.js` FIGURES — one pilot, five forms):

- `reclined` — `art/driver/driver-pilot-reclined.png`
- `seated` — `art/driver/driver-pilot-seated.png`
- `helmet` — `art/driver/driver-helmet.png`
- `standing` — `art/driver/driver-standing.png`
- `v1` — `art/driver/driver-pilot-v1.png`

Seat records: 14 cars carry a fitted seat/figure record in `drivers.js` SEATS (incl. `mowmonster` — the standing platform rider, FIGURES.standing). The formula pair (apexformula, indyapex) wear the helmet-only figure per the Dec 26 seating rulings.

Character files traced from code (crew cards + portraits in `art/crew/`, full-body crowd poses in `art/crew-crowd/`, attract heroes in `art/heroes/`):

- `art/crew-crowd/dex-full.webp`
- `art/crew-crowd/k-full.webp`
- `art/crew-crowd/k-pose-flourish.webp`
- `art/crew-crowd/k-pose-green.webp`
- `art/crew-crowd/k-pose-idle.webp`
- `art/crew-crowd/k-pose-ready.webp`
- `art/crew-crowd/k-pose-stare.webp`
- `art/crew-crowd/k-pose-thumb.webp`
- `art/crew-crowd/k-pose-wave.webp`
- `art/crew-crowd/keeper-counter.webp`
- `art/crew-crowd/kong-torso.webp`
- `art/crew-crowd/mia-full.webp`
- `art/crew-crowd/nealon-full.webp`
- `art/crew-crowd/queston-full.webp`
- `art/crew-crowd/ricky-full.webp`
- `art/crew-crowd/zeke-full.webp`
- `art/crew/dex-card.webp`
- `art/crew/dex.webp`
- `art/crew/keeper-counter-4k.webp`
- `art/crew/mia-card.webp`
- `art/crew/mia.webp`
- `art/crew/nealon-card.webp`
- `art/crew/nealon.webp`
- `art/crew/orbital-pilot.webp`
- `art/crew/queston-card.webp`
- `art/crew/queston.webp`
- `art/crew/ricky-card.webp`
- `art/crew/ricky.webp`
- `art/crew/rider.webp`
- `art/crew/zeke.webp`
- `art/driver/driver-helmet.png`
- `art/driver/driver-pilot-reclined.png`
- `art/driver/driver-pilot-seated.png`
- `art/driver/driver-pilot-v1.png`
- `art/driver/driver-standing.png`
- `art/heroes/hero-c8-awd.webp`
- `art/heroes/hero-c8-rwd.webp`
- `art/heroes/hero-fwd-hatch-cut.webp`
- `art/heroes/hero-rwd-muscle.webp`
- `art/heroes/hero-topfuel.webp`
- `marketing/brand-prep/character-hooded-figure-2026-12-26.webp` — **THE KEEPER (Keeper of record)** (owner ruling Dec 26, 22:22 MST; source art: `marketing/brand-prep/cast-canonical-reference-2026-12-26.jpg`, `marketing/brand-prep/cast-fullbody-reference-2026-12-26.png`)

**The Keeper.** The Prize Counter keeper is `art/crew/keeper-counter-4k.webp` (live in `prizecounter.js`) — owner-ruled CORRECT Dec 26, 22:26 MST. A second keeper file, `art/crew-crowd/keeper-counter.webp`, is live on `join.html`; it is a game item and is named in the Keeper Question only so its live use is in view.

### THE KEEPER QUESTION (UNSURE — stated plainly)

Owner, Dec 26 22:26 MST (correction of the 22:22 note): 'No the prize counter has the right character.' The Prize Counter keeper (art/crew/keeper-counter-4k.webp, live in prizecounter.js) is CORRECT — a game item, not a candidate, and no Keeper-swap build step is owed. The hooded model (marketing/brand-prep/character-hooded-figure-2026-12-26.webp) stands as its own character item. The 22:22 ruling's removal candidate is a STANDALONE keeper version outside the Prize Counter ('can probably be removed, we have the hooded model').

**Which files are 'the standalone keeper version'? It cannot be identified with confidence from the tree. The possibilities are listed here and held in UNSURE — none was placed on the quarantine-candidate list on a guess.**

- **The 4K-native standalone Keeper art (marketing/4k-native/)** — `marketing/4k-native/keeper-femto.webp`, `marketing/4k-native/cutouts/keeper.png`, `marketing/4k-native/k-style/keeper-kstyle.webp`, `marketing/4k-native/k-style/keeper-kstyle-cut.png`. A standalone full Keeper piece and its treatments, outside the Prize Counter. Against candidating on sight: keeper-femto.webp is the recorded source of the correct counter keeper.
- **The banked full-body Keeper versions (marketing/cleanup-bank-2026-12-23/)** — `marketing/cleanup-bank-2026-12-23/art/crew-crowd/keeper-bust.webp`, `marketing/cleanup-bank-2026-12-23/art/crew-crowd/keeper-full.webp`, `marketing/cleanup-bank-2026-12-23/art/crew-fullbody/keeper-fullbody.png`, `marketing/cleanup-bank-2026-12-23/art/crew-fullbody/raw/keeper-fullbody-raw.webp`. Standalone full-body/bust Keeper versions banked in the Dec 23 cleanup — outside the Prize Counter by construction.
- **art/crew-crowd/keeper-counter.webp** — `art/crew-crowd/keeper-counter.webp`. NOT in UNSURE and NOT a candidate: it is a LIVE game item (join.html renders it as the Keeper behind a counter on the join page). Named here only so the owner can rule it in or out with its live use in view.

### BACKGROUNDS (3 venues × layers, 16K masters)

Loaded by key composition in `index.html` (BG3D) and `striplive.js`. Masters live in `marketing/masters3d/` (KEEP bank).

| Layer file | 16K master |
|---|---|
| `bg4k/asphalt.webp` | `marketing/masters3d/asphalt-16k.png` |
| `bg4k/crowd-band.webp` | `marketing/masters3d/crowd-band-16k.png` |
| `bg4k/crowd-photo.webp` | `marketing/masters3d/crowd-photo-16k.png` |
| `bg4k/desert-far.webp` | `marketing/masters3d/desert-far-16k.png` |
| `bg4k/desert-near.webp` | `marketing/masters3d/desert-near-16k.png` |
| `bg4k/desert-sky.webp` | `marketing/masters3d/desert-sky-16k.png` |
| `bg4k/fair-far.webp` | `marketing/masters3d/fair-far-16k.png` |
| `bg4k/fair-gondola.webp` | `marketing/masters3d/fair-gondola-16k.png` |
| `bg4k/fair-legs.webp` | `marketing/masters3d/fair-legs-16k.png` |
| `bg4k/fair-near.webp` | `marketing/masters3d/fair-near-16k.png` |
| `bg4k/fair-sky.webp` | `marketing/masters3d/fair-sky-16k.png` |
| `bg4k/fair-wheel.webp` | `marketing/masters3d/fair-wheel-16k.png` |
| `bg4k/far.webp` | `marketing/masters3d/far-16k.png` |
| `bg4k/mast.webp` | `marketing/masters3d/mast-16k.png` |
| `bg4k/moon.webp` | `marketing/masters3d/moon-16k.png` |
| `bg4k/near.webp` | `marketing/masters3d/near-16k.png` |
| `bg4k/sign.webp` | `marketing/masters3d/sign-16k.png` |
| `bg4k/sky.webp` | `marketing/masters3d/sky-16k.png` |
| `bg4k/stand.webp` | `marketing/masters3d/stand-16k.png` |
| `bg4k/wall.webp` | `marketing/masters3d/wall-16k.png` |

Plus `bg4k/crowd-band.webp` and `bg4k/crowd-photo.webp` (crowd plates, direct references). The strip's own furniture (stand, wall, asphalt, sign, masts) travels to every venue; the Dec 23 background registry (`marketing/ASSET-REGISTRY` history) records each layer's sound/FX/animation treatment.

### ICONS

- `icons/apple-touch-icon.png`
- `icons/icon-128.png`
- `icons/icon-144.png`
- `icons/icon-152.png`
- `icons/icon-192.png`
- `icons/icon-256.png`
- `icons/icon-384.png`
- `icons/icon-48.png`
- `icons/icon-512.png`
- `icons/icon-72.png`
- `icons/icon-96.png`
- `icons/maskable-192.png`
- `icons/maskable-512.png`

(The `icons/` folder also holds store-tile sizes not loaded by the game shell — they are store-listing source, classified KEEP in the JSON.)

### VIDEOS

- `intro.mp4`
- `attract.mp4`
- `sting.mp4`
- `art/kong-victory-dance.mp4`
- `art/kong-victory-dance.webm`

### AUDIO

- `audio/announcer-kong/bracketfinal.mp3`
- `audio/announcer-kong/bracketset.mp3`
- `audio/announcer-kong/challenger.mp3`
- `audio/announcer-kong/champion.mp3`
- `audio/announcer-kong/continueq.mp3`
- `audio/announcer-kong/green.mp3`
- `audio/announcer-kong/outrun.mp3`
- `audio/announcer-kong/perfect.mp3`
- `audio/announcer-kong/ready.mp3`
- `audio/announcer-kong/record.mp3`
- `audio/announcer-kong/recordbooks.mp3`
- `audio/announcer-kong/roundwon.mp3`
- `audio/announcer-kong/semifinal.mp3`
- `audio/announcer-kong/staged.mp3`
- `audio/announcer-kong/standard.mp3`
- `audio/announcer-kong/youwin.mp3`
- `audio/beds/crowd-loop.mp3`
- `audio/beds/pits-loop.mp3`
- `audio/music/kings-victory-groove.mp3`

### UI SURFACES

- `art/cast-poster.webp`
- `art/hero.jpg`
- `art/kong-canonical.webp`
- `art/kong-victory-dance.mp4`
- `art/kong-victory-dance.webm`
- `art/livery/fm-seal.webp`
- `art/logo-primary-alpha.webp`
- `art/monster-jesko-detail.jpg`
- `art/monster-zr1x-detail.jpg`
- `art/nightmeet-backdrop-land.webp`
- `art/nightmeet-backdrop-port.webp`
- `art/qr-spoolclub.png`
- `art/spool-core-mark.webp`
- `art/storyboard/beat2-burnout-launch.webp`
- `art/uploaded/cabinet-scene.webp`
- `art/uploaded/crew-trio.webp`
- `art/uploaded/portrait-attract-a-scene.webp`
- `art/uploaded/portrait-attract-b-scene.webp`
- `art/uploaded/storyboard-scene.webp`
- `art/uploaded/white-roadster-rear.webp`

### LIVERIES

House Livery Set 1 — brands: auraflow, banana, boost, fm, walknsit, zilla. Fitted cars (18): f40, jesko, f488, amggt, bentley, alpina, raptor, wagoneer, rs6, biturbo, turbos992, supra, superkart, jetkart, stoolracer, carbonwraith, nightforge, dbs. Earnable, never sold; rendered as a process of each car's own plate, so a livery adds no files to this registry.

---

## SCRATCH ACCOUNTING — everything that is not the game

| Tier | Files | Size | Meaning |
|---|---|---|---|
| GAME ITEMS | 405 | — | Referenced by the live game (above) |
| KEEP | 1,675 | 948.1 MB | Masters, active sources, evidence/audit records, house docs, runtime code — the house's memory |
| QUARANTINE-CANDIDATE | 318 | 228.9 MB | Confident scratch: the deletion candidate set (full paths in the JSON) |
| UNSURE | 6,076 | 4848.9 MB | Not confidently classifiable — never candidated |
| **Repo total** | **8,474** | **6120.3 MB** | |

### Quarantine candidates — by reason

| Reason | Files | Size |
|---|---|---|
| Temp capture/render in diag/ | 192 | 168.4 MB |
| Exact byte-duplicate of a live game item | 96 | 53.9 MB |
| Stale screenshot | 6 | 3.5 MB |
| Superseded iteration | 5 | 3.0 MB |
| Runtime/temp artifact | 17 | 0.1 MB |
| Superseded working version | 2 | 0.0 MB |

Largest candidates:

- `marketing/attract-cine/attract-cine-16s.mp4` — 6.7 MB — Exact byte-duplicate of a live game item
- `marketing/storyboard-pack/cabinet-attract-16s.mp4` — 6.7 MB — Exact byte-duplicate of a live game item
- `diag/wfit-v9897/dunereins.png` — 4.1 MB — Temp capture/render in diag/ (diagnostics scratch)
- `marketing/cleanup-bank-2026-12-23/brand/spool-club-logo-primary.webp` — 4.0 MB — Exact byte-duplicate of a live game item
- `diag/wfit-v9897/stackrig.png` — 3.7 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/saltreins.png` — 3.1 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/crxdrag.png` — 2.8 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/snowkart.png` — 2.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/zr1xv4e.png` — 2.3 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/nightforge.png` — 2.2 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/stormarc.png` — 2.0 MB — Temp capture/render in diag/ (diagnostics scratch)
- `marketing/proof-4k-env/env-staging/nightmeet-backdrop-land.webp` — 1.9 MB — Exact byte-duplicate of a live game item
- `diag/wfit-v9897/jeskov4e.png` — 1.9 MB — Temp capture/render in diag/ (diagnostics scratch)
- `marketing/proof-4k-env/env-staging/nightmeet-backdrop-port.webp` — 1.8 MB — Exact byte-duplicate of a live game item
- `diag/wfit-v9897/dbs.png` — 1.8 MB — Temp capture/render in diag/ (diagnostics scratch)
- `marketing/proof-4k-env/env-staging/cast-poster.webp` — 1.7 MB — Exact byte-duplicate of a live game item
- `diag/wfit-v9897/p997.png` — 1.7 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/carbonwraith.png` — 1.7 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/legacyb4.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/hazardcrx.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/sonicneedle.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/r35.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/turbos992.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/stagea.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)
- `diag/wfit-v9897/indyapex.png` — 1.6 MB — Temp capture/render in diag/ (diagnostics scratch)

(All 318 candidate paths with sizes and reasons are listed in `marketing/asset-registry.json` under `quarantine_candidates`.)

### UNSURE — by reason

| Reason | Files | Size |
|---|---|---|
| Marketing file, unreferenced by code, not a duplicate or superseded version | 4095 | 3134.0 MB |
| Zip archive | 24 | 1335.1 MB |
| Cleanup bank | 661 | 282.2 MB |
| Raw generation output | 462 | 77.1 MB |
| POSSIBLE standalone keeper version | 8 | 9.9 MB |
| Art-tree file not traced to a code reference | 42 | 7.3 MB |
| Diagnostics tooling | 772 | 2.8 MB |
| Not traced to a code reference and not confidently classifiable | 9 | 0.4 MB |
| Held build archives from the Dec 22 real-names removal | 3 | 0.2 MB |

### KEEP — by reason

| Reason | Files | Size |
|---|---|---|
| Source / production record in active use | 745 | 375.6 MB |
| Evidence/audit record | 596 | 321.9 MB |
| Master / active source file | 94 | 245.2 MB |
| Runtime code / shell file | 46 | 3.1 MB |
| House record | 194 | 2.3 MB |

---

*Registry ends. Built by code trace, not by folder. If the game starts or stops loading a file, this registry is stale — rebuild it the same way.*
