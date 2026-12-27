# FUTURE-CAR PREP — AUGUST 2027 BATCH (roster #139–144) — STAGING MANIFEST

Produced under production/PLAYBOOK.md ("Finish all cars" run), banked only — NOT live, no game files touched.
Standard: ONE photoreal side-profile studio plate per car, nose RIGHT native, ground-line law, no readable badges/lettering, no drivers.


## #139 — Left Luggage · car · id `leftluggage` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (slate.json n=43):** "An estate coupe nobody claimed — roof box welded shut, turbos where the spare wheel lived." (car · 4.81 m · Deep Cuts)
- **Method:** generation 1 processed unchanged — roof box welded on per the brief.
- **Side sprite:** `art/side/leftluggage.webp` — 2800×788 canvas, content 2746×736 (alpha bbox 27,40–2773,776), 170,730 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/leftluggage-master.png` — 2518×675 native, 1,066,489 B (rembg isnet cutout, alpha solidified; raw `scratch/raw/gen-leftluggage-side.webp`, 2848×712 generation).
- **Design truth (eye test):** silver estate coupe with a large body-colour roof box fixed shut on the roof, black multi-spoke wheels circular and real at 1:1, no visible turbo hardware (the brief's turbos live where the spare wheel lived — inside), no badges or readable lettering. Clean studio photoreal (style ruling, Dec 26 18:49).
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/leftluggage-evidence.png`):** sill row 726; contact blobs rear x 437–773 and front x 2205–2473; **contact rows 770 / 772 — spread 2 px**, front at content bottom 772. White + mid-grey composites clean along the ground line.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched. Separate wheel assets + slots, DIMS/SPEC drafting and in-game wiring ride the normal release path.

## #140 — Six-Door · car · id `sixdoor` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (slate.json n=44):** "A six-door airport limo converted by the club — three rows, two turbos, one very long driveshaft." (car · 5.80 m · Deep Cuts)
- **Method:** generation 1 banked as REJECT (only two doors along the side — design-truth fail; `scratch/raw/rejected/SIXDOOR-REJECTS.md`). Generation 2 with the three-doors-per-side clause explicit processed unchanged.
- **Side sprite:** `art/side/sixdoor.webp` — 2800×645 canvas, content 2746×593 (alpha bbox 27,40–2773,633), 142,698 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/sixdoor-master.png` — 2693×582 native, 940,221 B (rembg isnet cutout, alpha solidified; raw `scratch/raw/gen-sixdoor-side.webp`, 2848×712 generation).
- **Design truth (eye test):** very long black limousine with THREE doors per side, each with its own handle and window, three seat rows visible through the glass; despite the black body the cutout is intact (no holes, no shadow merge). Wheels circular and real at 1:1; no badges or readable lettering. Clean studio photoreal.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/sixdoor-evidence.png`):** sill row 565; contact blobs rear x 340–612 and front x 2274–2606; **contact rows 627 / 629 — spread 2 px**, front at content bottom 629. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched. Separate wheel assets + slots, DIMS/SPEC drafting and in-game wiring ride the normal release path.

## #141 — Apex Seal · car · id `apexseal` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (slate.json n=45):** "A rotary coupe that carries spare apex seals in the glovebox and optimism in the tank." (car · 4.29 m · Deep Cuts)
- **Method:** generation 1 processed unchanged.
- **Side sprite:** `art/side/apexseal.webp` — 2800×817 canvas, content 2746×765 (alpha bbox 27,40–2773,805), 194,352 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/apexseal-master.png` — 2492×694 native, 1,238,767 B (rembg isnet cutout, alpha solidified; raw `scratch/raw/gen-apexseal-side.webp`, 2848×712 generation).
- **Design truth (eye test):** red rounded rotary-style coupe, smooth fastback, five-spoke wheels circular and real at 1:1, no badges or readable lettering (hub-centre embossing illegible micro-texture, accepted precedent class). Clean studio photoreal.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/apexseal-evidence.png`):** sill row 707; contact blobs rear x 418–833 and front x 2074–2457; **contact rows 792 / 798 — spread 6 px (at the gate limit, inside it)**, front at content bottom 798. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched. Separate wheel assets + slots, DIMS/SPEC drafting and in-game wiring ride the normal release path.

## #142 — Ice Resurfacer · absurd · id `iceresurfacer` — UNRESOLVED (best candidate banked, flagged — NOT finished)

- **Design source (slate.json n=46):** "An ice-resurfacing machine with a turbo — the coldest entrance in the club, and nearly the slowest." (absurd · 3.05 m · Deep Cuts)
- **Method:** 4 genuine candidates, all fought the generator's truck prior. v1 REJECT (full-size three-axle sweeper truck with exposed engine). v2 REJECT (two-axle cab-over truck, cab door standing open). v3 REJECT (three-axle street sweeper with rear brush). v4 banked as best: boxy snow-tank body, two axles, rear conditioner blade bar on the ground line, turbo on top behind the cab — BUT the cab door is again open, showing the full interior, and the proportions still read truck-adjacent rather than the compact rink machine. Rejects + reasons: `scratch/raw/rejected/ICERESURFACER-REJECTS.md`.
- **Banked best (v4):** `art/side/iceresurfacer.webp` — 2800×1085 canvas, content 2746×1033 (alpha bbox 27,40–2773,1073), 189,270 B, transparent WebP q92 m6. Nose-RIGHT (cab right) native, never flipped. Master `art/master/iceresurfacer-master.png` — 1795×675 native, 694,092 B, cutout of `scratch/raw/gen-iceresurfacer-side.webp` (2848×712 generation).
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/iceresurfacer-evidence.png`):** rear blade + rear wheel blob contact row 1070 = content bottom; front wheel contact row 1066 — the two true contacts agree within 4 px. (The script's headline spread of 122 px is an artefact: a low fuel tank/step blob at row 948 hangs well above the ground and is not a contact, confirmed by eye.) **The car is UNRESOLVED on design truth, not on the ground line:** the open cab door must be closed and the form pulled to the compact rink machine before this plate can be called finished. Never call this car finished.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched.

## #143 — Forklift · absurd · id `forklift` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run) — WHEELS + FORK TIPS JUDGED AGAINST THE GROUND LINE

- **Design source (slate.json n=47):** "A warehouse forklift with a turbo and a cage — lifts pallets at 40 mph and egos at any speed." (absurd · 2.18 m · Deep Cuts)
- **Method:** generation 1 processed unchanged — forks lowered flat per the brief, overhead cage fitted, turbo + stack visible at the mast base.
- **Side sprite:** `art/side/forklift.webp` — 2800×1120 canvas, content 2746×1068 (alpha bbox 27,40–2773,1108), 236,898 B, transparent WebP q92 m6. Mast/forks RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/forklift-master.png` — 1831×712 native, 826,968 B (rembg isnet cutout, alpha solidified; raw `scratch/raw/gen-forklift-side.webp`, 2848×712 generation).
- **Design truth (eye test):** yellow warehouse forklift, tall overhead safety cage (empty — no driver), vertical mast, both forks lowered completely flat and pointing forward, small turbocharger at the mast base with a tall exhaust stack. No badges or readable lettering. Clean studio photoreal.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/forklift-evidence.png`):** the script separates no contact blobs on this machine (sill row = content bottom 1107, because the mast, body and flat forks all reach the line) — judged by eye per the brief: **both wheels and both fork tips sit on the one ground line at the content bottom**; the flat fork blades run level with the tyre contact patches along their full length on the white + mid-grey composites. Wheels circular and real at 1:1. Minor note: faint wisp remnants at the very top of the exhaust stack/cage on the white composite — off the ground line, invisible at race size.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched. DIMS/SPEC drafting and in-game wiring ride the normal release path.

## #144 — Shopping Kart · kart · id `shoppingkart` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (slate.json n=48):** "A kart built around a supermarket trolley's silhouette — wire basket up front, turbo out back." (kart · 1.84 m · Deep Cuts)
- **Method:** generation 1 processed unchanged — wire basket up front, turbo out back, per the brief.
- **Side sprite:** `art/side/shoppingkart.webp` — 2800×878 canvas, content 2746×826 (alpha bbox 27,40–2773,866), 413,684 B, transparent WebP q92 m6. Nose-RIGHT (basket front, right) native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/shoppingkart-master.png` — 2161×650 native, 1,363,662 B (rembg isnet cutout, alpha solidified; raw `scratch/raw/gen-shoppingkart-side.webp`, 2848×712 generation).
- **Design truth (eye test):** low racing kart with a full supermarket-trolley wire basket mounted at the front, bucket seat (empty — no driver), big turbocharger and exhaust at the rear, chain drive visible. Wheels circular and real at 1:1; the turbo housing's cast micro-marks are illegible texture (accepted precedent class) — no readable badges or lettering anywhere. Clean studio photoreal.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/shoppingkart-evidence.png`):** sill row 785; contact blobs rear x 114–493 and front x 1837–2151; **both contact rows = 863 = content bottom — spread 0 px.** White + mid-grey composites clean — no shadow smudge; the wire basket cut clean with no background webbing.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched. Separate wheel assets + slots, DIMS/SPEC drafting and in-game wiring ride the normal release path.

## AUGUST 2027 status
#139 PASS · #140 PASS · #141 PASS · #142 UNRESOLVED (flagged, see entry) · #143 PASS · #144 PASS — 5 PASS + 1 UNRESOLVED of 6.
