# Beat-GT gaps — design + first slice (Dec 16, 2026)
Owner direction: characters, arcade core, 10-second versus drama.
Slice 1 shipped v3565:
- Characters: 6 driver personas (Showoff/Icebox/Professor/Street King/
  Ghost/Boost Addict), deterministic per rival car, title + catchphrase
  on VS card, win/lose verdict line on results. Hero cars use same
  character() API. Pink-Slip named rivals unchanged.
- Assist tiers: CLUB (modern assist, launch+shift windows x1.3, records
  labeled) vs CLASSIC (pro, true windows, default). Selector on staging.
Next slices (not built): best-of-3 versus set with instant rematch
flow, character select screen presence, hero-car character cards in
garage, rival entrance animation. No stat cards.

## Spool Crew (original stable, v3589)
Inspiration: crew-character racing games. All names/art original —
no Jet Moto names, characters, or IP.
- VESPER (#ff2e88, Neon Mile) · COPPER (#ff9a3c, Foundry Strip) ·
  STATIC (#37c8ff, Antenna Flats) · MARROW (#e8e3d5, Bone Yard
  Quarter) · JUNIPER (#37d67a, High Desert Run) · OCTANE-9
  (#ffd23f, Refinery Row)
- Every rival car deterministically belongs to a crew member; VS card
  shows crew chip + trash talk; results update season W-L vs that
  crew member (local, crewStandings() API sorted).
Next: crew select/entrance, season points table behind Clubhouse
door, crew championship best-of-3, crew colors on lane plates.

## Crew themes + night-meet style (v3621, original)
Per-crew theme tokens: accent/glow, sting BPM, strip dressing,
signature car style, race style/weakness, win/lose mood. Applied via
--crew-accent/--crew-glow + data-crew on staging; CONTINUE pill and
future surfaces inherit. Night-meet touch (original, no borrowed
event name/branding): neon underglow rows, show-and-go judged cars,
tuner culture, DJ-energy BPM per rival, trophy moods.
Mia (pink,134bpm,underglow/show-and-go) / Dex (cyan,104bpm,data-grid
precision) / Ricky (gold,122bpm,crown/trophy row) distinct tokens in
pinkslip ROUNDS. Next: sting playback at BPM, strip dressing in
canvas, show mode judged-car clubhouse, trophy ceremony per theme.

## v3645 slice
Best-of-3 set vs crew rival, crew select presence row, sting
playback at BPM, strip dressing in canvas, show mode judged card.
Next: rival entrance, season points table, hero-car character cards.
