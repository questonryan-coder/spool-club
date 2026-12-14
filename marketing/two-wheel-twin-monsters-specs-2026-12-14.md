# Two-Wheel Twin Monsters — research & specs (Dec 14, 2026, v121)

Owner ruling: twin-turbo MONSTERS only; then "add all of those in" (real researched
machines as named homage entries, real specs, original art, no logos/photos);
then movie-inspired originals (original names/art, no franchise names in game copy).

## Real machines (factual homage entries)
- **Ack Attack streamliner** — twin turbocharged 1,299cc Hayabusa engines, >1,000 hp,
  376.363 mph two-way record (Sep 25, 2010), 394.084 mph one-way, 1,617 lb dry, 12 ft wheelbase.
  Note: sources describe a single Garrett turbocharger feeding the twin engines at ~35 psi;
  in-game copy says "twin turbocharged engines" to stay truthful.
  Sources: https://en.wikipedia.org/wiki/Ack_Attack ·
  https://www.bikesales.com.au/editorial/details/motorcycle-breaks-world-speed-record-21853/
- **Lightning Bolt** — Don Vesco, twin turbocharged Kawasaki KZ1000 inline-4s, 2,032cc total,
  ~600 hp combined (300/engine at 27 psi), 318.598 mph record 1978, 333.117 mph one-way, ~1,100 lb with rider.
  Sources: https://en.wikipedia.org/wiki/Lightning_Bolt_(motorcycle) ·
  https://www.cyclenews.com/2023/10/article/throwback-thursday-don-vesco-hits-333-mph-in-lightning-bolt-1978/
- **Hass-Serafini compound twin-turbo Hayabusa** — 564 hp / 285 lb-ft at 18 psi methanol,
  built toward 1,000 hp at 60–70 psi, standing-mile 300+ goal. (Parent research brief, Dec 14 2026.)
- **Salvanos CBX1000 twin-turbo** — Andreas Salvanos (Greece), twin Garrett GTX2554R GEN2,
  310 hp, 159 lb-ft, 529 lb wet.
  Source: https://www.bikebound.com/2026/11/03/twin-turbo-cbx/
- **Twin-turbo GSX-R1216 Bandit build** — twin IHI turbos, 240 bhp. (Parent research brief, Dec 14 2026.)
- Context ceilings: turbo Hayabusa 1,000 hp+ / 271.8 mph street-legal; HyperBusa 8.075s quarter, stock wheelbase.

## Fantasy originals (labeled concept in game)
TwinFang V4-E (720 hp), Podroller V4-E (420 hp, fat-tire pod), Crimson Capsule V4-E
(560 hp, two-wheel-drive capsule), Lumen Trail V4-E (640 hp, light-trail), Sonic Pursuit
V4-E (780 hp, hyperthrust). Movie-inspired silhouettes only — original names and art,
no franchise names/logos/likeness in game copy. Inspirations cited here only, per owner brief:
light-trail cycle, hyperthrust pursuit bike, capsule powerbike, fat-tire escape-pod bike.

## Game balance (sim, diag/test-bikes-v121.js)
Physics solved from 0–60, capped at top speed; streamliners get top-end factor (long
gearing) so they are launch-poor quarter bikes but mile kings. Jesko V4-E keeps the
quarter crown (sim 7.76s); Ack Attack sim quarter 7.87s but standing-mile ET king
(18.44s vs Jesko 18.90s). Wheelie launch: zone width ×0.55 (capsule AWD ×1.05,
pod ×0.75), perfect-center bonus ×1.20, overcook = wheelie fail ×0.60.
Prices are earn-only Spool Coins: 150–500. Monster Stage parity via Endurance Maps I–III.
