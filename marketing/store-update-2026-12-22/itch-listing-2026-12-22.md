# Spool Club — itch.io Listing, Corrected Copy (Dec 22, 2026)

Page: https://spoolclubcars.itch.io/spool-club · Account: spoolclubcars
Status: **paste-ready**. Apply via the cloud-browser route (house rule for itch).
The downloadable BUILD is NOT changed by this update — it stays the current
build until the frozen 1.0 ships at the Dec 24 freeze.
Screenshots: `shots/` in this folder — direct captures of the live build,
1920×1080, no composites, no scenic art (store policy, Nov 20 lesson).

## Title (unchanged — already correct live)
Spool Club — Daily Twin-Turbo Drag Racing

## Short description (REPLACES the live one)
Spool Club is daily twin-turbo drag racing in your browser. Collect 96
machines — six more arrive every month through 2027, on the way to 168 —
take on the Monster Stages, work the Streak Ladder, check the Daily Drop,
and climb the leaderboards. Free to play, with an optional $3 tip.
Visit spoolclubcars.com for more.

## Description (paste in full; replaces the Dec 14 body)

Spool Club is a free arcade drag-racing and collecting game that runs in
your browser. Every machine is a twin-turbo original with its own physics,
engine voice, gearing and shift feel — and a new one drops every day.

DRAG RACE 96 MACHINES — twin-turbo legends from the Twinheart to the
Gearjumper, plus Top Fuel dragsters, streamliner bikes, screen legends,
karts, boats, trains and the Monster class. Six new machines arrive every
month through 2027, growing the roster to 168.

THE STREAK LADDER — clean shifts build a coin pot as you race. After your
second clean shift the call appears: BANK IT and lock the pot safe, or
RUN IT and let it ride — win and the pot doubles, lose and it burns.
Seven rungs, each against a quicker car, and the Out Run at the top pays
the whole ladder.

EVERY DAY — the Daily Drop puts a new machine on the line; streaks, club
days and season ladders reward showing up. The Vault keeps the rarest
machines behind real achievements.

GHOSTS + LEADERBOARDS — race your own best-time ghost, swap ghost codes
with a friend to run their best pass, and chase the club's seeded ghosts
and the boards.

MONSTER STAGES — five multi-race boss nights with their own rules, weather
and purses, from the Foundry to the Icebox.

Real fixed-step physics (240 Hz) under comic-arcade presentation. Keyboard
and controller. Free to play — this build has nothing for sale in it;
coins are earned by racing. The web version at spoolclubcars.com offers
optional coin packs and a Crew Supporter membership for players who want
a shortcut, and your garage carries over with cloud save.

## Screenshots (upload in this order, replace the current six)
1. shots/02-kzoom-launch.png — the launch: K throws the flag, tree lit
2. shots/03-top-end.png — top end at the stripe, live scoreboards
3. shots/01-daily-drop.png — Today's Drop card (Zero Lag, Drop #16)
4. shots/06-garage-full.png — season board + the collection bays
5. shots/07-timeslip.png — the paper timeslip: splits, speed trace, grades
Cover: shots/itch-cover-630x500.png (a straight crop of the launch capture —
no compositing).
OWED (do not substitute): a BANK IT / RUN IT frame. The decision state
verifiably fires in the live build (pot 2, gear 2, captured in the run log),
but the bar only paints inside the phone fullscreen race view — six capture
attempts across desktop + mobile-emulated layouts at 1920×1080 never saw it
paint (bar computed display stayed "none"). The v9895 phone-rig frame
(marketing/.tools/shots-v9895/fs-decision.png, 915×412) proves the moment
exists; a store-size frame needs that fs geometry at higher resolution.
Add it as screenshot #3 when captured; never fake it.

## Settings checklist (verify while applying)
- Pricing: **Free, suggested tip $3** (unchanged).
- Kind: HTML5, playable in browser (unchanged). Build zip: **do not touch**
  (frozen 1.0 replaces it Dec 24).
- Genre: Racing. 
- Tags (align to): racing, drag-racing, cars, collector, arcade, daily,
  garage, turbo, keyboard, controller. (Live tags today include Casual /
  html5 / Singleplayer and miss garage / turbo / keyboard / controller.)
- "Additional Details → Description" line (currently the thin Dec text):
  replace with: "Daily twin-turbo drag racing with 96 machines, the Streak
  Ladder, Monster Stages, and daily leaderboards. Six new machines monthly
  through 2027 — 168 in all."

## Accuracy fixes vs the Dec 14 listing doc (audit, Dec 22)
| # | Was | Now | Why |
|---|---|---|---|
| 1 | "race real racers' ghosts" | "race your own best-time ghost, swap ghost codes with a friend, and chase the club's seeded ghosts" | The game itself discloses club ghosts are seeded, "not real people" — the old line claimed otherwise |
| 2 | "nothing that wins races is sold anywhere" | deleted; commerce paragraph rewritten | Coins bought on the web version buy Stage builds that raise performance — the old claim was false |
| 3 | No Streak Ladder mention | New section (headline feature) | Shipped v9894, Dec 21–22; verified live in the build |
| 4 | "96 machines" with no growth story | "+ six new machines monthly through 2027 → 168" | The 2027 slate is written and produced (Jan = #97–102); 168 is the roster cap |
| 5 | Race a Friend: not advertised | Still not advertised | Feature exists in-build but its two-device retest gate hasn't passed — do not claim it until it does |
| 6 | Screenshots: Dec 14-era captures of an old build | Fresh direct captures of the current build | The old set predates v9892–v9896 (K/tree, streak ladder, timeslip logo) |
