# Spool Club 3D Model Quality Spec — v9813

The standard every roster model is built and judged against. Proven on
the six hero cars built Dec 17, 2026 (roadster2, zr1, hazardcrx,
zr1xv4e, rx7, r33). No roster-wide model production happens off-spec.

## Proven hero numbers (the bar)

| car | meshes | triangles | GLB size |
|---|---|---|---|
| roadster2 | 20 | 2,012 | 78 KB |
| zr1 | 15 | 1,964 | 66 KB |
| hazardcrx | 10 | 2,296 | 59 KB |
| zr1xv4e | 15 | 2,356 | 67 KB |
| rx7 | 10 | 1,764 | 55 KB |
| r33 | 10 | 2,296 | 59 KB |

## Budgets (hard)

- **Triangles:** ≤ 2,600 per car (body loft + canopy + 4 wheels + extras).
- **Meshes:** ≤ 24 draw units per car.
- **File size:** ≤ 100 KB GLB per car.
- **Geometry source:** the car's OWN Spool art only — profile loft from
  its side sprite (33 stations × 14-point superellipse sections, profile
  smoothing window 5), glasshouse from its art's glass run, body color =
  median of the art's dominant saturated color cluster. Never traced or
  ripped from licensed models/games.

## Per-car shape profile (distinctness law)

Owner ruling Dec 17, 2026 16:08 MST: a shared loft recolored per car is
ONE model, not five. Every car carries a SHAPE profile in
diag/model-build.py, sculpted from its own art:

- **width curve** — half-width factors at [tail, rear wheel, cabin,
  front wheel, nose] control points (C8: pinched nose 0.62, haunches
  1.00; R33: slab 0.88–1.00; RX-7: even 0.78–1.00).
- **section exponent** — superellipse power per car (RX-7 2.0 round
  fastback; R33 3.4 slab-sided; C8 2.7 creased wedge).
- **greenhouse style** — buttress (C8: narrow canopy + flying-buttress
  fins), fastback (RX-7: long rear ramp), upright (R33), hatch
  (CR-X: high then chopped), band (roadster2: low gold band).
- **signature features** from the art: C8 side intakes; Hazard CR-X
  exposed exhaust stacks + turbo and tall wing; R33 rear wing; RX-7
  ducktail; roadster2 light bar + triple exhaust tips.
- **body color** sampled from the car's art, with hand overrides where
  the sampler grabs livery/canopy hues instead of the body (roadster2
  is white-bodied; hazardcrx is matte gray).

Acceptance adds a distinctness check: side + three-quarter renders of
any two hero cars must be tellable apart at a glance by silhouette
alone, before color is considered.

## Rig / wheel standard

- Wheels are separate meshes named `<car>-tire-*` and `<car>-rim-*`,
  planted so the tire bottom rests at z=0 in model space (ground truth
  from wheels.js DATA: center fraction + radius fraction per car).
- Wheel arches are carved into the body profile (arch radius = 1.18 ×
  tire radius) — the loft must never slice a tire.
- Runtime wraps each wheel mesh in a spin group at its bounding-box
  center (race3d.js) — wheels must be single rigid meshes so the wrap
  is exact; no skinned/merged wheel geometry.
- Extras (rear wing, light bar, thrusters) are separate meshes named
  `<car>-*`, attached to the body group, never merged into the loft.

## Paint / lighting response

- Body: MeshStandardMaterial, vertex-color-free flat body color,
  metalness 0.35, roughness 0.38 (0.55 roughness washes out — rejected).
- Glass canopy: metalness 0.9, roughness 0.12, near-black with optional
  per-car tint (roadster2 gold).
- Tires: near-black, roughness 0.9. Rims: light metal, metalness 0.6,
  roughness 0.35, offset outward so the rim face reads at race distance.
- Hero lighting response (showroom + race share it): gold key
  (0xf5b841), cyan fill (0x00f0ff), magenta rim (0xff1e8a) — a model
  passes only if it reads correctly under this rig in the turntable
  renders (side + front three-quarter, Cycles, art/3d/renders/).

## LOD plan

- **Race LOD = the spec model itself.** At ≤2,600 tris a car is not the
  GPU problem; two cars + reflections ≈ 15k tris total scene (measured
  14.4k tris / ~105 draw calls in the v9813 race view).
- **Showroom LOD = the same GLB** (true 360 viewer); no second asset.
- **Reflections** are mirrored clones of the same meshes at 0.30
  opacity — no reflection probes, no planar render targets.
- **No shadow maps** (renderer shadows OFF; contact grounding is the
  mirrored reflection + the 2D-style contact shadow baked in the scene)
  and **no post-processing chain** — the perf budget lives in
  reflections / resolution / crowd, never in car geometry
  (quality-preservation order, owner Dec 17, 2026 16:04 MST).

## Adaptive quality ladder (race3d, hardware GL only)

When sustained fps drops, reduce in this order — cars are LAST and
never reduced without explicit reporting:
1. Reflections off (mirrored clones hidden)
2. Crowd density halved (720 → 360 instances)
3. Render resolution cap 1.75 → 1.2 DPR + string lights off

## Size discipline (owner scope-freeze constitution, Dec 17, 2026)

- **Per-model GLB budget:** ≤100 KB target, ≤110 KB hard cap
  (feature-rich heroes only — hazardcrx is 102 KB with stacks + turbo).
- **Texture discipline:** GLBs ship ZERO image textures — paint is flat
  PBR materials. The race scene's only textures (asphalt, crowd) are
  canvas-generated at runtime and add no file weight.
- **Total 3D-payload budget for the full 97-car bank: ≤10 MB of GLB.**
  Current bank: 6 models, 58–102 KB, avg ~74 KB → projected full-bank
  total ≈ 7.2 MB. The per-model cap bounds the worst case, so roster
  production must hold the average at or below ~100 KB.
- **Optimization-recognizability (constitution rule 7):** every LOD,
  compression, or texture reduction must preserve each car's
  recognizable appearance; an optimized car that stops reading as
  itself FAILS. In this build the only reductions are environmental
  (governor: reflections → crowd → resolution — cars untouched) and
  the mirrored-clone reflections (identical geometry at 0.30 opacity).
  Proof includes a recognizability check: hero cars at the lowest
  quality state vs their own art.

## Acceptance per model

1. GLB in `art/3d/<id>.glb` within budgets above.
2. Turntable renders `art/3d/renders/<id>-side.png` + `-f34.png`:
   silhouette matches the car's own side sprite; canopy reads as glass,
   not body; arches clean (no tire slicing); rims visible; wing (if
   spec'd) attached, not floating.
3. Model loads in the showroom 360 viewer (true 360 label) and, when
   paired with another modeled car, in the 3D race view.
