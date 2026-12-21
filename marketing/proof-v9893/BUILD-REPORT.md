# v9893 — K / TREE GAP (single-fix pass)

**Date:** Dec 21, 2026 · **Worktree:** `~/workspace/spool-club-v9845` (branch v9845-characters) · **Ships as:** CACHE `spoolclub-v9893`
**Diag:** diag/test-v9837.js: **742/759 — the fail set is byte-identical to the v9892 baseline** (same 17: 9 `probe:` environment verdicts + 8 assertions encoding behavior the owner ordered changed in v9892). No new fails, no fixed-by-accident fails. The v9880 tree assertion still passes: drawTree keeps its `var tx=ctx.worldX(0)` read — the gap is added on top of it (see below).
**Live verify:** commits d03d5e43 (code) + f29735fa (report) pushed to BOTH branches (origin/v9845-characters + origin/master at f29735fa); GitHub Pages build for f29735fa reported `built`. Live byte-verification via curl against www.spoolclubcars.com: **md5 MATCH 3/3 — index.html, sw.js, arcade-pack.js**; live sw.js serves CACHE `spoolclub-v9893`. Visual proof was captured from the local worktree build (the same bytes, md5-identical to live); the probe rig's captures are local-server renders by design, and no live-URL screenshot was needed for this single-anchor change.

## The one fix — the tree gets a slight gap from K (owner, Dec 21: "Give K and the tree a slight gap")

v9892 §11 measured the lock: at the portrait staging frame the tree (95×24 px, true scale) stood 5.5 px off K's centre at her locked post, so her silhouette ate the mid-housing; only the crown cleared her head. v9892 lit the fixture to the limit of the locks and flagged the rest as an owner call. The owner made the call: a slight gap.

- **Change (index.html, drawTree only):** one new constant, `TREE_GAP_M = 3.5`, and the anchor read becomes `var tx=ctx.worldX(0)+TREE_GAP_M*ctx.gapScale` — the tree's anchor shifts 3.5 m down-track of the line. **Position only:** bible size (treeH/treeW), the 0.12 m lamps, bulb logic, K's post (POST_X −0.91), K's scale (true 5 ft), draw order, and every other system are untouched. `__treeGeom` now also records `anchorM` so the shift is measured, not eyeballed.
- **Why 3.5 m:** at the portrait staging frame gapScale is 6.04 px/m, so the shift is **+21.0 px** (tree centre 198.9 → 219.9, measured). K's staging-pose silhouettes in the housing band were measured off her shipped cutouts (alpha ≥ 128): stare reaches CSS 206.3, ready 208.1 past her anchor — the old tree spanned 186.9–210.9, i.e. almost fully behind her. The shifted tree spans **207.9–231.9**: clear of her body in the hold poses, with the visible gap reading as ordinary spacing between the flagger and the fixture. Landscape: gapScale 8.68 px/m → +30.4 px (centre 224.9 → 255.3 canvas units), proportionally the same nudge; landscape already read fully and still does.

## Evidence (captures in this directory; probe: marketing/.tools/probe-v9893-seq.js)

- `tree-staging-portrait.png` — portrait staging, pose *stare*: the FULL tree reads — visor, lit nameplate, stage pair, all five lens rows, post, base pool — standing clear to the right of K with open track between her silhouette and the housing. Geometry logged: tree x 219.9 (anchorM 3.5), K kX 193.4 (unchanged), lineX 198.9.
- `tree-seq-amber-portrait.png` — amber beat (tree3, a1+a2 lit) inside the K-zoom: housing and lens column read beside her; her flag sweep crosses the frame above the fixture, nothing eclipsed.
- `tree-seq-green-portrait.png` — the green moment (greenwait, all bulbs lit): K throws the green flag at her post; the tree stands fully lit and fully readable next to her — stage pair, three ambers, green, red lens, housing, post, ground spill.
- `tree-seq-launch-portrait.png` — +700 ms into racing: cars launching, K walking with the flag down, tree still fully framed and lit behind the line — no positional side effect from the anchor shift.
- `tree-staging-landscape.png` + `crop-landscape-tree-final.png` — landscape staging: full housing/lens column/post read clear of K (she stands at the crop's left edge); the tree sits between K and the dial-in board without colliding with either. `crop-tree-staging-portrait.png` is the zoomed portrait staging crop.
- Full-frame portrait check: no new overlap with the dial boards, the announcer pill, the HUD or the button deck; the staging composition (cars, boards, announcer) is unchanged apart from the tree's nudge.

## Scope discipline

Nothing else was touched: no suspects (apexformula / machneedle / snowkart stay logged for a later call), no roadster2 unlock re-homing, no Fourthwall changes, no audio/slip/save changes. Busts: CACHE `spoolclub-v9893` (sw.js); index.html is the only changed file and rides the cache roll; diag cache-token pins advanced v9892 → v9893 (47) per house pattern — no file busts moved, because no other file changed.
