# Mower Platform + Rider — v9981 (Dec 26, 2026)

Owner rulings: 18:38 MST "I think it needs a platform for the driver." · 18:39 MST "Throttle and brake."

## Part 1 — Platform + controls INTO the main art piece

Method: careful edit of the shipped v9980 plate (3 edit candidates generated from the flattened/upscaled sprite; candidate 3 won — the only one whose platform survived background removal intact, and the best control cluster). The winner's platform caster floated 28 px above the ground line in cutout space; repaired by a rigid pixel shift of the caster assembly plus a painted textured steel riser block, then a +3 px micro-shift of the front caster.

The new plate (1400×836, `raw/composed-1400.png` → `art/side/mowmonster.webp` q92):

- Stand-on platform at the rear under the push handle: diamond-plate deck, visible strut/brackets, small trailing caster wheel (real tire + hub, never a sphere).
- Controls at the handle: right-hand throttle (grip + thumb lever at the perch) and left brake (perch + squeeze blade), cables routed down the handle tube into the machine. They read as hardware at inspect zoom (see `raw/grip-crop.png` from the working pass and the live inspect zoom).
- Machine identity intact: lime deck, blown chrome V8, tall scoop, 4 zoomies, big knobby rear tire, front caster, push handle. True full side elevation preserved (orientation-audit method: wheel ellipses, contact rows, enlarged-crop eyeball).

**Ground-line law, measured on the shipped art (alpha bottom rows): rear contact 829, front contact 829, platform caster 829 — Δ 0.** (v9980 piece measured rear 829 / front 830.) Deck underside level; nothing hangs below the line.

wheels.js re-measured from the new art (circle fits on the plate; spoke ratios preserved 0.6 / 0.74):

- rear: center (305, 656) r 175 → [0.217857, 0.784689, 0.125, 0.209330, 0.6]
- front: center (1295, 746) r 82.7 → [0.925, 0.892344, 0.059071, 0.098923, 0.74]
- EXH [0.30, 0.44] verified still at the header tips; unchanged.

## Part 2 — Standing rider as a separate overlay figure

The plate stays clean beneath the figure (One Main Art Piece law). New asset `art/driver/driver-standing.png`, registered as `FIGURES.standing` — every surface that draws the Mower resolves this same record through `SpoolDrivers.draw` / showroom `drvLayout` (render-path parity by construction; the v9979 lesson).

Figure: photoreal standing rider in the pilot's livery (white/yellow helmet, black suit with yellow stripes — character continuity with the fleet pilot), braced riding stance, soft contact shadow baked under the boots.

Adjudication: 9 candidates across 3 generation rounds. Winners/losers were decided by MEASURED hand geometry, not vibes: the machine's geometry demands gloves ≈ +0.06H forward and ≈ 0.433H above the boot pivot at true scale. Round 1 hung the hands at knee height (0.325H — too low); round 3 fixed the forward reach (+0.071–0.082H) but dropped the height (0.365–0.383H — would need a 2.1 m rider); round 2's rider 4 (bd04478f) hit both numbers (+0.062H / 0.433H) with clean curled gloves and no prop in the fists (rider 5 matched the geometry but gripped a stray bar stub; riders 3/6 separated the hands; rider 2 held a prop bar).

Fit (`SEATS.mowmonster`): pin = the deck standing point (sprite px (77, 675) = deck top surface), seatX 0.055 / seatY 0.807, driverScale 1.215 → a 1016 px rider on the 836 px sprite = 1.78 m at the sprite's 561 px/m — true scale. Gloves land at sprite (140, 235): near glove wraps the grip's right end + thumb lever, far glove at the brake perch with fingers over the blade root. Boots span sprite x 43–111, fully on the deck; the cabinClip's right boundary follows the rear tire's arc so the toes occlude behind the tire exactly as the deck does. The pin sits aft of the rear axle by design (the rider stands behind the machine), recorded as a VAL-11 `seatException` approved by the owner's 18:38 ruling. Crown rides 0.41 sprite-heights above the frame; the stage absorbs it like the kart rows.

Pre-wiring harness proof (true alpha compositing replicating the canvas clip path): `raw/harness2-full.png`, `raw/harness2-zoom.png` — hands on the control cluster, feet flat on the deck, braced lean into the machine. The riding read holds; the figure ships.

Style note (flagged honestly): the brief ordered photoreal for this rider to match the photoreal plate; the fleet's seated pilot figure is illustrated/cel-shaded. The standing rider keeps the pilot's livery colors for continuity but is photoreal per the brief — the two figure families differ in rendering style, visible if compared side by side.

## Gates

- drivers.js `validateAll`: 14 rows, 0 errors.
- Showroom bake: exactly 1 line changed (mowmonster's box); SR-5 full-frame watch drops 37 → 36 (the new plate carries honest margins on all sides).
- PIT WALL: **935/954, FAIL set = the canonical 19, byte-identical**; new v9981 MOWER PLATFORM + RIDER assertion passes. (The five historical driver assertions' "13 SEATS rows" count premise was advanced to 14 in step — amendment note recorded in diag/test-v9837.js; their substantive checks untouched.)
- Round 6 walk: completed 3× on this tree (37/39, 37/39, 36/39) — every failure is the real-double-tap inspect convergence probe family (superkart enter / superkart toggle-out / FM-livery), the recorded load-flake class. Discriminator: the pristine pre-change tree (b399cc82, before even v9980) run in the same environment scored 36/39 failing the IDENTICAL three probes. Environmental, not caused by this change; a clean 39/39 is still owed when the machine is uncontended (load avg 6–14 during this pass; megapass + slate agents' rigs running concurrently; the VM also rebooted mid-pass).
- Round 7 garage: attempted 3×, never completed in this environment — SIGTERM'd by the VM reboot, then navigation timeouts (the rigs' page loads stall for minutes under the contention; one adapted run — port shifted, domcontentloaded, longer timeouts, checks untouched — died at a mid-rig reload navigation after 24 min). OWED, with the Round 6 clean re-run, for the next uncontended window. Nothing in this change touches the garage paths R7 exercises beyond the shared drivers.js register (validateAll clean) and the mowmonster row itself.

## Pins advanced in step

CACHE spoolclub-v9981; cars.js / wheels.js / drivers.js / showroom-boxes.js at ?v=9981 in index + shell; join.html cars pin follows. cars.js sideArt mowmonster ?v=9981.

## Honest gaps

- The plate master is 1400 wide (the v9980 master's width) — softer at max inspect zoom than the 2800-wide January plates; unchanged from v9980.
- A far-side rear-tire sliver shows behind the frame rails — occlusion-correct for a dead-side photo, carried over from v9980, not a turn.
- The rider extends past the sprite's left edge and above its top (he stands behind/above the machine's frame). Canvas surfaces draw him fully; on the showroom card he renders complete inside the card (see the capture below).
- Live verification: www serves CACHE spoolclub-v9981; all 9 changed files md5-verified byte-identical worktree = www (sprite, figure, cars/drivers/wheels/index/sw/join/showroom-boxes). Captures were taken with the local rig against the local worktree — headless chrome on this VM cannot traverse the egress proxy to www (ERR_TUNNEL_CONNECTION_FAILED with and without proxy auth), and the captured files are the md5-verified live bytes. `live-showroom-card.png` (settled frame, two independent captures agree): the rider stands on the platform at the handle, true scale, helmet in frame, machine level on the turntable line. One early frame caught a load-lag transient (figure painted a beat before the cold-cache ?v=9981 sprite) — a first-load ordering artifact, not the settled state. Inspect zoom was verified by state reads (double-tap and zoomTo both reach z=2.2, cap 7.78; a centre-tap zoom frames the engine with the rider at the frame edge — zoom-to-point behaviour, pan/zoom on the rider frames him), but a clean rider-centred zoom FRAME and a strip-staged frame are still owed: repeated capture attempts kept losing the page to the idle attract under machine contention. The strip draws the figure through the identical `SpoolDrivers.draw` call inside wheels.js `drawCar` — parity by construction.
