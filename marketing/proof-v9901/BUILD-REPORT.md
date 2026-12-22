# v9901 — BUILD REPORT (Dec 22, 2026)

**Purpose:** copyright sweep (owner order, Dec 22: "delete any copyrighted material"). Remove the last player-visible real car name from the shipped build and prove no other visible real name remains.

## The fix
- `xbox.js` — achievement "King's Keys": desc changed `"Own the Jesko Absolut V4-E"` → `"Own the Goldchaser V4-E"` (Spool Club roster name for id `jeskov4e`, verified in cars.js).
- `index.html` + `sw.js` — `xbox.js?v=9848` → `xbox.js?v=9901`; `sw.js` CACHE → `spoolclub-v9901`.
- `diag/test-v9837.js` — all 49 version pins rolled to `spoolclub-v9901`; the v9848 block's xbox pin advanced to `?v=9901`; new v9901 block (3 checks) appended.

## Sweep evidence (Part 1)
All 41 shipped root-level `*.js` / `*.html` files (diag/, art-gen/, marketing/ excluded) grepped for the full brand set (Ferrari, Porsche, Nissan, Skyline, GT-R, Toyota, Supra, Mazda, RX-7, Mitsubishi, 3000GT, Jaguar, XJ220, Maserati, Biturbo, McLaren, Koenigsegg, Jesko, Lamborghini, Bugatti, Corvette, Chevrolet, Bentley, Callaway, Honda). 69 hit lines, every one classified:
- **Player-visible violation: exactly 1** — the xbox.js achievement above. Fixed.
- Everything else: internal ids (`supra`, `jesko`, `skyline2027`, `nissanz`, `jeskov4e`, …), art filenames (rendered alt/name text is built from `spoolFullName()` = Spool names), code comments, or "skyline" = the city skyline (attract.js, index.html `_skylineTile`).
- Display-name mapping in cars.js verified all-original (Gruppo, Allrad, Addio, Kaiju, Ringrunner, Screenstar, Ironblock, Twinrotor, Mainframe, Aircooled, Fried Egg, Longhood, Storm Wagon, Big Grille, Takumi, Daily Rocket, Kilohorse, Tri-Motor, Moonshot, Boost Dial, Cockpit, Silk Hammer, Encore, Comeback, Twister, Centurion, Twinheart, Ohio Maul, Absolution, Clubroom, Love Letter, Gearjumper, Grandkid, Goldchaser V4-E).
- Internal ids / art filenames NOT renamed by design — saves and wiring depend on them; ids are not player-visible.

## Diag
- Run 1: 760/774. Run 2: 760/774.
- Fail set byte-identical to the v9900 baseline (14 known fails: probe-wobble class + the pre-existing PARKED staging fail). Fail lists: `diag-fails-v9901-run1.txt`, `diag-fails-v9901-run2.txt` in this folder.
- All 3 new v9901 checks pass (757 baseline passes + 3 = 760).

## Ship
- Commits: `0a436fe6` (build: xbox.js + index.html), `2bbde4a5` (busts: sw.js + diag). Pushed to both `origin/v9845-characters` and `origin/master`.
- Live verify (www.spoolclubcars.com — apex 301-redirects to www; fetch with redirect followed): md5 MATCH on xbox.js (`53cca53fdc86b73e181ab3891012c514`), index.html (`b266dfbaab969dc16edab5a51dd286f7`), sw.js (`a343d6e2bd0bd5c26878a9276f0bec68`), cars.js (`62be76b1ae86c48351049f3b4bf09823`). Live CACHE = `spoolclub-v9901`. Live xbox.js contains "Own the Goldchaser V4-E"; "Jesko Absolut" count live = 0.

## Honest score
Not scored as a player build — a one-string legal fix, no gameplay change. The sweep result is the deliverable: zero player-visible real make/model names remain in the shipped game files.
