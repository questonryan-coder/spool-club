# GOOD-PARTS LOCK — Spool Club (owner law, Dec 16 2026)

Owner: "Didnt we have really good exhaust at 1 point?" / "If something is good
and i dont complain about it, why?" / "Try to keep all the good parts."

RULE: a part the owner has not complained about is LOCKED. No pass may
remove, weaken, hide, or restyle a locked part as a side effect. Every pass
that touches shared draw/nav/brand code must regression-check the locked
list below (capture + diag test) before shipping. If a locked part must
change, that change is named in the ship report — never silent.

## Locked good parts (do not regress)
1. **Exhaust fire** — layered jet (glow + outer + mid + core + blue base),
   per-car tailpipe anchors (EXH_TIP), blue player / orange rival (white
   Tesla blue jets either lane, Hazard hood stacks up), pops in EVERY
   staging phase incl. idle, burnout, launch fireball, shift pop, nitrous
   full jet + shock diamonds, wet-asphalt reflection streak. (v7005)
2. **Wheels** — baked whole tire+rim rotating layer, no overlay, tire-measured
   fit, speed blur, solid opaque discs, bake self-validation (invisible-car
   poison guard). (v6405/v6597/v6885/v6981)
3. **Logo** — only `art/logo-primary-alpha.webp` display, unaltered, one per
   surface; no text/SVG wordmark recreation. (v6861)
4. **Navigation** — one nav, six doors (RACE · CREW BRACKET · GARAGE ·
   DAILY DROP · CLUBHOUSE · PRIZE COUNTER), normal scrolling. (v6549/v6645)
5. **Four buttons** — SELECT, UP/DOWN, SHIFT, NITROUS only. Gas automatic.
6. **Attract** — cinematic video, boxes overlay video, beats sync to
   video.currentTime, one QR, tiny 2D peek only, storyboard target.
   (v6837/v6885/v6909)
7. **Teslas** — white drivable/winnable, blue jets, barrel roll; red old
   original first-gen, distant unmanned mannequin drift ~59,900 mph,
   show only, no roll/jets. (v6765/v6789)
8. **Cars/roster** — 96 machines, specs, cleaned alpha sprites, original
   rim design/color. (v6501/v6813)
9. **Original branding colors** — no vivid/filter recolor layer. (v6621)
10. **Crew/characters + uploaded art** — Mia/Dex/Ricky portraits, pink
    rider, astronaut, drag backdrops, night-meet gallery. (v6957)
11. **Race loop** — staging → tree → launch → shift/nitrous → timeslip →
    rematch; nothing blocks the racing view.
12. **Audio** — original cues, every video carries verified sound.

## Regression check (every pass touching shared code)
- Real local capture: staging (exhaust visible both lanes), burnout/launch,
  race at speed (wheels opaque, cars visible), attract beat.
- diag test for the pass asserts locked markers still present.
- Ship report names any locked part intentionally changed.
