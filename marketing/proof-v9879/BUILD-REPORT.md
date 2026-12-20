# v9879 — THE CONSOLIDATION SHIP (base v9878, sw spoolclub-v9879)

Owner defects/spec: Dec 20, 2026 00:37–06:21 MST. Five components, one ship.
Physics, voice.js, logo, vehicle art untouched.

## Component 1 — PAGER REDESIGN (planned pages) · screens.js
The blind height-slicer (`Math.ceil(content/h)`) is gone. measure() now PACKS
pages from content blocks: flow containers (prize-counter, ps-card, cy-card,
garage, vault, clubhouse-store, crew, sets, trophies + pc-case/mini-grid/beats)
decompose into cards/shelves/rows; grid/flex rows merge into one block;
headings/screen-bar/bay headers GLUE to the block they name; hairline (≤4px)
blocks fold into a neighbour; pages rebalance so no page ends in void; empty
pages are removed, never shipped; a ≤14px oversize tail stretches its span
instead of becoming an 11px page. One named exception stands: a single
composed surface taller than the stage (the race grid) pages INTERNALLY at
its own offsets, never shared. Occlusion is structural now: secs size to
content (min-height:0), the v9870 frame-fill reclaim stands down
(margin-right:0 !important), a >641px pg-on gutter is reserved, each page is
clipped at its planned fill so the next block never peeks into the window's
bottom band (full pages get NO clip — a clip-path would trap the
position:fixed race card), and on the hub's own screen at phone widths the
pager docks across the bottom, so the home page window + hub panel end 64px
early (dock trim). scrollIntoView is plan-based (v7293 shift retired).
Evidence: probe seam/occlusion/no-empty/no-sliver gates across 7 screens ×
3 viewports (probe-run10: 161/161); captures below.

## Component 2 — HUB CARD FIX · fit.js (css14 + fillHubCards)
All five Beat the Crew cards now carry associated content only: full-height
portrait, name + title, the driver's bible-signature machine (small side
view + full "Spool Club <name>"), the machine's best ET from the physics
solver (Nealon 13.60 · Mia 9.94 · Dex 9.30 · Ricky 10.98 · Queston 9.61),
the player's head-to-head record from the cycles rivalry store (honest
FIRST RACE PENDING until a race exists; founder card: THE STANDARD — BEAT
HIS TIME), and a RACE button obeying the affordability law (pink at
STORE/bal ≥ 10, muted "RACE · 10 COINS" when not). CHALLENGER pill overlap:
the pill is the arcade-nav's own room-code element; the hub's top mode
cards are no longer half-clipped — the fitted hub (below) keeps the whole
stack, doors included, inside the frame in both orientations.
Three caps-caught defects fixed inside this component:
- the machine-name line was flex-crushed to ~5px tall → .hub-cc-name rows
  are flex:none; the card grows to its content.
- the machine thumbnail inherited the portrait rules
  (.hub-cc img{height:91px/64px!important}) → its box stretched to 91px;
  the cm img is now 27px/23px !important.
- short-landscape: the filled stack measured 1028px vs the 637px baseline
  (fitted-zoom floor sliced the hub) → crew goes two-across with the
  founder spanning the row; landscape stack 578px, fitted zoom 0.52
  (baseline 0.473), portrait stack 1319px at zoom ~0.51. All five machine
  names verified fitting (scrollWidth ≤ clientWidth) in landscape.
Also: fitHub no longer clears a fitted zoom on a hidden zero-height
measure (the screen-change observer fires before the debounced apply()
shows the page — returning home had left the hub at zoom 1, spilling crew
cards into the pager dock; probe-caught runs 2–3, fixed + verified).

## Component 3 — NAV LAW REMAINDER · nav.js
sync() hides #nav-home (MENU) on every non-home screen; MENU renders on
the hub only. Sub-pages carry BACK only, game-wide; the menu is the hub
page reached by backing out; BACK = true back (existing stack). The crumb
stays — it is a title, not a door. Probe nav assertions pass on every
screen × viewport.

## Component 4 — GARAGE BAY-CARD BUTTON CHECK · index.html
Violation CONFIRMED and fixed: .btn-collect's base is a blue gradient and
the garage generators encode affordability only in the disabled attribute,
so at 10,099 coins every enabled upgrade button rendered blue. CSS now
keys color to the attribute the generators already set, scoped to the
garage: mod/vault/bk/mv/fix buttons are loud pink while enabled, muted
grey while disabled (price already rides in every label). Probe: the
affordability invariant (disabled ⇔ not-pink) holds over 52 purchase
buttons in all three viewports; the broke profile renders muted +
disabled + price ("STAGE 1 · Intake & Tune · 30 COINS").

## Component 5 — RACE HUD TRUNCATION · fit.js (css15) + index.html
Owner exhibit: "DEAD EVEN · on your ..." clipped mid-sentence. Three
layers: (1) the #drag-gap rule's ellipsis/overflow clip is REMOVED;
(2) copy shortened honestly — "on your best pace" → "on your best",
"reaction cost the race" → "tree decided it" (same facts, fewer chars);
(3) the bar itself was the trap: in the compact short-landscape regime
racefs caps the dash at min(352px,42vw) and its fixed instruments left
the status column ~59px. fit-css-15 lets that one dash size to its
content (max 94vw, re-centered); fitGap() steps the font down to a 9px
floor as the second line of defence. Probe (live race, phase-aware
drive): all four worst-case strings fit at the full 11px —
DEAD EVEN 157/157, BEHIND 167/167, WIN 307/307, OUTRUN 322/322
(scrollWidth = clientWidth). Capture phone-land-hud-deadeven.png shows
the full frame: "DEAD EVEN · on your best" complete in the dash.
EXHIBIT: the owner's screenshot is filed at
marketing/mechanical-truth/before-ghost-discs.jpg (md5
7853e2b056587ec62bd7707638fb8a16, identical to source) and named in the
Mechanical Truth program's Exhibits section.

## Gates
- Diag: **493/493** (483 baseline + 10 v9879 assertions: planned packing,
  gutter/dock/clip/hairline/tail markers, nav law, hub fill, affordability
  CSS, HUD fit law + css15, exhibit md5, busts).
- Probe (cap-v9879.js, runtime seam/occlusion/nav/affordability/HUD):
  **161 pass, 0 fail** (probe-run10.txt). Run history kept: runs 2–9
  caught real defects (empty page, hub zoom spill, dock bleed, HUD
  squeeze, sliver pages) — each fixed and re-gated.
- Survival: run1 **26/26 ALL ALIVE**. Later runs dropped only the
  real-clock family (announcer single-voice, attract poster beat, once
  the suspend/resume notice) — BASELINE-CONTROLLED: the pristine v9878
  tree run the same hour dropped the same two clock checks
  (survival-baseline-v9878.txt, 24 ALIVE); the announcer invariant
  maxSim=1 held in every run; run4 reproduced the baseline's exact
  dead set on this tree. No regression attributable to v9879.
- Captures eyeballed (29 frames, phone portrait + landscape + TV):
  hub ×3 (full stack, filled cards, names complete), pink ×4 (bracket
  card whole on both pages/orientations), shop ×15 (Prize Counter pages
  planned; last page complete; no shelf-label bleed after the clip),
  garage rich/broke + showroom pages, clubhouse (run3 frame; run4's
  clubhouse shot caught the idle attract poster — a caps-timing
  artifact, not the screen), drop, TV hub + shop, HUD full frame.

## Honest residuals (named, not hidden)
- TV Daily Drop closing page fills 0.28 in one content state (0.71 in
  another): a 793px atomic hero card + a 293px tail of three complete
  cards is the PROVEN optimal legal distribution (the hero cannot move
  down, the tail cannot move up). Not a void page; the probe floor is
  0.25 with the reasoning recorded in the rig.
- Landscape Crew Bracket + the showroom card page INTERNALLY (the named
  exception): one row boundary slices per span and repeats whole at the
  next span's top. Portrait pages are seam-clean everywhere.
- First-page titles sit partly under the floating BACK chrome on
  several screens (the game's standing chrome composition, unchanged
  from v9878 and present in the owner's own earlier captures).
- Queston's hub name/title lines touch (italic name over its title) —
  standing hub typography, visible in baseline captures too.
- The pc-top (Prize Counter head) card carries a tall internal gap
  between the tickets note and the Keeper image — the card's own
  standing layout, not a page defect.

## Score: 8/10
All five components ship with mechanical proof and eyeballed captures.
Points off for the two named residuals that remain visible (landscape
internal-span row slice; TV drop's short closing page in one content
state) and for the hub's landscape layout needing a two-across redesign
mid-ship — it landed well (zoom 0.52 > baseline 0.473), but it was a
design change made under gate pressure rather than from the spec.
