# Monster Truck Candidates — Centerpiece Pick (Dec 26, 2026)

**Sheet:** `monster-truck-candidates-2026-12-26.png` (3100 × 3817, black) — evidence for the owner's eye. The sticker sheet itself is NOT modified; v5 waits on his pick.

**Why this exists:** the owner's verdict on sticker sheet v4 was *"Seems the monstertruck is not right. Yet"* — defect unnamed. Then his diagnosis landed: *"Well somehow our cars got the quality damaged."* The record backs him: the Dec 26 style rollout (v9964–v9973) repainted the fleet's photographic plates painterly-neon, and the wheel-regression audit convicted it (19 cars regressed). **The Mud King on v4 is the damaged rollout repaint — that is what reads "not right."** Per the amended brief, this sheet shows each truck's **best true version**: the pre-rollout photoreal original from git (commit `c3d5812c`; byte-identical at `c2c65de4` for both trucks). The owner is picking a truck, not a damage state — the winner gets this restored art in v5.

## The survey

The roster's Monster class (`MONSTERS` in `cars.js`) was swept by its `cls` field. Exactly **two** vehicles in the entire 96-car roster carry `cls:"truck"`:

| Candidate | Roster | Class | Engine (roster) |
|---|---|---|---|
| Crush King Monster Truck | #63 (`crushking`) | Monster · truck | Twin-turbo V8 monster truck, 66in tires, 1500 hp |
| Mud King Monster Truck | #65 (`mudking`) | Monster · truck | Twin-turbo V8 monster truck, 66in tires, 1600 hp |

There is no third monster truck in the fleet. The two are a livery pair — the same base truck (same body, chassis, wheels, silhouette) in two colorways. If the owner wants a *different-shaped* truck, that is a new-art job, not a pick from this sheet.

## Per-truck verdicts

### Mud King — #65 — ★ CURRENT PICK on sheet v4
- **Current live plate: DAMAGED by the rollout.** `art/side/mudking.webp` today (sha `7764c677…`, 1400×697) is the v9972 batch-5 painterly-neon repaint: the whole truck glows purple/cyan, tires included — this is the art v4 was built from, and it is the defect the owner caught.
- **Sheet shows: the pre-rollout original** (git `c3d5812c`, sha `1bd2fc29…`, 1400×697, same at `c2c65de4`). Photoreal: a **black** truck with steel-teal accents, real black rubber tires with true tread and sidewall, honest metal and glass. True flat side profile, whole vehicle, nothing cut off.
- **Monster-truck read:** unambiguous — 66″ tires, sky-high lift, exposed tube chassis and shocks. Nobody mistakes it for a lifted pickup.
- **Beside the cast:** the photoreal plate is glossier than the illustrated cast stickers, but the v4 die-cut treatment (white keyline + contact shadow) is what unifies the sheet, and it unified KONG's painted art the same way. The teal accent sits inside the brand's cyan family.

### Crush King — #63
- **Current live plate: DAMAGED by the rollout.** `art/side/crushking.webp` today (sha `eddb95c6…`, 1400×692) is the same v9972 repaint: green/purple neon glow, blue-purple tires.
- **Sheet shows: the pre-rollout original** (git `c3d5812c`, sha `bbcd2279…`, 1400×692, same at `c2c65de4`). Photoreal: **black** truck, vivid green accents, real black tires. True side, whole vehicle.
- **Monster-truck read:** identical presence to Mud King (same base truck) — huge tires, full lift, exposed chassis.
- **The green question, stated plainly:** v4's notes kept Crush King out because its *rollout* livery was bright green like the old generic truck. In the true original the body is black and green is only the accent — it does not read as the banned generic truck anymore. Whether green is right for the centerpiece is the owner's call, which is why he's on this sheet.

**Restore state (both trucks):** the fix-everything megapass Lane 1 has already restored the fleet's pre-rollout photoreal plates byte-exact on its branch (v9981, commit `1ce592b6`) — the versions on this sheet are exactly what the winner will carry. Both trucks also sat in the rollout-era FLAG-AMP wheel set (crushking 1.087, mudking 1.078); that measurement belongs to the damaged plates and is megapass Lane 2 territory, not a factor in this pick.

## Excluded — surveyed, not monster trucks

- **Stackrig Wasteland Rig (#70, `cls:"rig"`)** and **Chromerig Wasteland Rig (#75, `cls:"rig"`)** — Monster class, but they are semi tractor rigs on standard-size wheels (Stackrig rust-orange with a plow, 2800×1250; Chromerig green chrome, 1400×644). Big trucks, zero monster-truck read. Not candidates for a monster-truck centerpiece.
- **Nitro Monster (#85)** — a Top Fuel dragster despite the name (v4 notes already established this). Not a truck.
- Everything else in the Monster class is bikes, karts, dragsters, formula cars, chariots, rockets, a train, hover/boat machines, and concept hypercars — none is a truck.

## Ranked read (mine — the sheet above stays neutral)

1. **Mud King #65.** The flagship of the two (higher tier: 1600 hp, the senior truck), and in its true colors the black body + steel-teal accent is the most brand-native thing on this sheet — teal is the game's own cyan family, so the centerpiece will rhyme with the logo and the neon instead of fighting them. With the white keyline it holds its edges on black. This is also the truck already on v4, so picking it keeps v5 a one-art swap: same truck, undamaged art.
2. **Crush King #63.** The louder pick: the green accent pops hardest against black and would be the brightest object on the sheet. It loses the top spot only because green is the one color with baggage here (the old generic truck) and because it out-shouts the cast around it. If the owner wants the centerpiece to be the first thing a stranger's eye lands on, this is the one — and in its true black-bodied form the green is defensible.

Either pick is a real roster truck with clean, whole, true-side photoreal art. What neither pick can give him is a third silhouette — the fleet only ever had these two.
