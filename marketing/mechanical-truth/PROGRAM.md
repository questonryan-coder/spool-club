# MECHANICAL TRUTH — PROGRAM (owner-adopted Dec 20, 2026, 06:20 MST)

Owner's question that opened it: "Is there more to do? Drivetrains, etc..." — yes. A car is THREE SPEEDS that must agree: engine RPM, wheel speed, road speed. Every effect lives in the gaps. One drivetrain state per car (gear, RPM, slip) drives everything; nothing is a constant loop (Effects Law).

## Phases
1. **WHEELS & TIRES** (was: the Wheel Motion pass — now this program's phase 1). Wheels as separate assets; rotation = distance/radius; RPM-earned blur stages (radial smear keeping rim/hub defined — the Crownfire proof's full-circle average rings too hard); slick wrinkle under launch torque; tire growth at speed; wheelie-bar contact sparks. **DONE — v9882 (Dec 20).**
2. **SUSPENSION & BODY** — launch squat, nose lift, true wheelies on strong cars, brake dive, post-stripe settle/bounce, idle shake proportional to engine. **DONE — v9884 (Dec 20)**: pure body model (`bodyFactors`/`bodyStep` in wheels.js) fed by the sim's realized accel, measured shift drop, and tireState transfer/slip; shutdown coast + done-phase coast loop shipped in the same build (owner's stopped-wheels gate). Record: `marketing/proof-v9884/BUILD-REPORT.md`.
2.5. **4K MOTION-FIDELITY PASS** (owner-approved Dec 20 13:24, ships as **v9885** immediately after v9884). Wheel blur rebuilt to a photographic standard: rotational smear derived from each wheel's OWN pixels, spoke trails stretching with true omega, hub and rim lip photographic at every stage; dark wheels keep their structure (owner screenshot defect #1 — black discs — is this pass's headline target). Blur containment: motion treatment never extends beyond the tire's own silhouette (defect #2 — ghost ring; root cause already measured: the stage disc is built at 1.14× tire radius with its fade ring outside the tire). Speed streaks/background motion computed from actual velocity, crisp at the car's focal plane. One identical treatment pipeline for player and rival, all 10 wheel families; Maglev untouched. Ceiling noted honestly: the race canvas backing cap stands; the target is perceived fidelity at phone/TV sizes, proven with phone-size frame sequences at crawl / mid-speed / top end for one light-wheel car and one dark-wheel car. Same ship gates as every phase.
3. **DRIVETRAIN STATE** — clutch slip at launch, shift lurch + RPM drop at the player's shift, bog on short-shift, limiter bounce when late, tire shake. The state machine the sim exposes; shifts already exist as input — this makes them mechanical. (Phase ② already lands the visible body consequence of the shift — the measured-drop lurch; phase ③ deepens the state itself.)
4. **POWERTRAIN SIGNATURES & CHUTES** — turbo spool/surge/flutter, supercharger, nitrous purge + hit pop, EV law (instant torque, no shifts, no exhaust), header flames on the fuel cars, parachutes past the stripe on fast passes.
5. **ENGINE SOUND FROM STATE** — RPM-driven note, shift cuts, limiter stutter, turbo flutter. (Announcer stays locked/untouched — separate system.)

## Exhibits
- `before-ghost-discs.jpg` — the BEFORE exhibit (owner's phone screenshot, Dec 20 06:21 MST): two cars at ~5 MPH wearing full ghost-disc wheel blur — wheel speed and road speed in open disagreement. This is the defect class phase 1 exists to kill; every phase-1 proof is judged against it.

## Rules
- Reference build: CROWNFIRE V4-E first, every phase (proof of phase 1 delivered + owner-approved Dec 20 06:16 — "Sick!"). Fleet spread by family after the reference proves.
- Every phase: diag + survival + captures, honest score, same ship discipline as everything else.
- Maglev: no wheels, no drivetrain theatre — levitation is its law.
- Sequencing: phases slot into the finish chain after the consolidation ship, interleaved with AAA cycles by leverage; the showroom strips inherit whatever phases are live when they build.
