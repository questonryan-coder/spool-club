# Spool Club audio audit — 2026-12-16 (v5781)

## Provenance / ownership
All Spool Club audio is original synthesized/procedural WebAudio created for
this game, owned by Queston Safety Systems LLC. No sampled/recorded
third-party sounds, no copied melodies, no third-party voices. Engine
voices are procedural synthesis by cylinder family, not recordings of any
manufacturer's cars. This covers audio only — no claim over manufacturer
names/marks/badges/trade dress/vehicle designs (see Terms).

## Current count (distinct cue types, before pitch/filter variants)
- Music beds: 1 main loop (Am–F–C–G, 132 BPM) + attract cue set (7 cues)
- Crew/rival: 6 distinct crew motifs (VESPER/COPPER/STATIC/MARROW/JUNIPER/
  OCTANE-9, own scale+rhythm+BPM) + win/lose/bracket stings
- Machine signatures: 8 engine archetypes in-race (2/4/5/6/8/10/12-cyl +
  deep Monster) + 12-family machineSig() rev signatures covering all 96
  machines by family, hp-pitched per machine
- Core race/UI SFX: ~52 cue functions in sfx.js (click/select/back/confirm/
  deny, burnout/sticky/smoke, tree amber/green/red, launch perfect/sleepy,
  shift perfect/good/early/late/missed, nitrous perfect/rough, wheelspin,
  bogged, foul, countdown/continue/letter ticks, coin/shop/collect...)
- Announcer/crowd/result: crowd swell/chant/roar/ooh/gasp, split call,
  door-to-door, close/photo finish, heartbeat, trophy/record/stage-up
- Orbital/secret: flyby, catch sting, barrel roll, thruster, fanfare
- Total distinct cue types now: ~85; with streak/pitch/filter/intensity
  variants (perfect-shift ×6, crew BPM, hp pitch, crowd intensity) the
  audible palette is ~140+ distinct sounds.

## Target 180–240 — gap plan
- Music/sting beds 12: add menu, staging, bracket, garage, shop, results,
  attract, orbital, daily-drop, king, monster, credits beds (procedural
  variations of the house progression, own melodies)
- Crew/rival 24: 6 motifs × intro/win/lose/taunt variants
- Machine signatures: 12 families done; add idle/launch/nitro layers per
  family (36) instead of 96 unique recordings
- Core race/UI 60: mostly done; add gear-specific shift tones, surface
  (wet/prepped) tire voices, distance-split announcer ticks
- Announcer/crowd/result 30: add margin calls, streak calls, bracket-round
  calls, initials ceremony cues
- Orbital/secret 12: add stage 1/2/3 cues, perfect-run fanfare, garage
  reveal, showroom hum
- Variations via pitch/filter multiply every cue; no samples ever.

## v5805 update
- 12 original music beds wired by surface (menu/staging/bracket/garage/
  shop/results/attract/orbital/daily/king/monster/credits): own tempo,
  transpose, arp pattern, drum weight, lead wave per bed; race ducks and
  nothing visual added — nothing blocks racing.
- Crew variants: 6 motifs x intro/win/lose/taunt (24, +18 new).
- Family layers: 12 engine families x idle/launch/nitro (36), hp-pitched,
  wired at burnout/launch/nitrous.
- Announcer: margin calls (photo/close/clear/blowout), streak call.
- Orbital stage cues 1/2/3 + reveal; gear tones 1-8 on shift.
- Honest count: ~160 distinct cue types (was ~85); 220+ audible sounds
  counting pitch/filter/intensity variants. Target 180-240 distinct cue
  types not yet reached — next: surface tire voices, bracket-round calls,
  initials ceremony cues. All synthesized, QSS-owned, no samples.
