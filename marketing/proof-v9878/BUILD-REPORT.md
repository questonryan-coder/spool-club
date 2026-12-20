# v9878 — 4K ENVIRONMENT INTEGRATION + SHOWROOM RENAME

**Base:** live v9877 (sw spoolclub-v9877) · **Ships as:** sw `spoolclub-v9878`
**Scope sources:** `marketing/proof-4k-env/env-staging/MANIFEST.md` (Part A) +
`marketing/showroom/SPEC.md` NAMING LAW, owner ruling Dec 20 05:38 MST (Part B).

## Part A — environment integration (10 stills)

- **10 files placed byte-identically** from `env-staging/` → `art/`, per-file md5
  (staged == placed, 10 OK / 0 mismatch): `md5-env.txt` in this folder.
  Storyboard beats 1/2/4 → 2560×1440; backdrops land/port → 2848×1600 / 1600×2848;
  credits-finale → 2848×1600; cast-poster → 1920×2400; gallery scenes
  (storyboard-scene 1984×640, cabinet-scene 2048×1632, portrait-attract-b-scene
  2048×960) at 2× — their shortfalls are CLOSED.
- **Generator-ceiling residuals stand, as briefed:** backdrops + finale 1.35×,
  poster 1.13× (portrait surface only), beats 1.50× — recorded in the env
  manifest, owed to a future higher-ceiling pipeline; not touched in this ship.
- **Busts:** every existing stamp on a changed path advanced to `?v=9878` —
  backdrops `?v=6957` → 9878 (index.html ×9, arcade-pack.js ×4, attract.js ×6,
  showroom.js ×1, trailer.html ×2), cast-poster `?v=9844` → 9878 (attract.js),
  the three gallery scenes `?v=6957` → 9878 (trailer.html). Stamps on UNCHANGED
  files in trailer.html (white-roadster-rear, crew-trio, rider) stay at 6957 —
  their bytes did not change. Unstamped references (watch.html, join.html,
  trailer beat imgs, index poster img) keep the house pattern: same filenames,
  new sw cache.
- **Changed-file busts:** attract.js / showroom.js / arcade-pack.js → `?v=9878`
  in index.html + sw SHELL; sw CACHE → `spoolclub-v9878`. No new SHELL entries
  (all paths already cached, per manifest step 2).
- Not touched, per manifest step 5: logo asset, kong-canonical (blocked-by-law),
  all vehicle art, batch2-staging.

## Part B — showroom rename (NAMING LAW)

Renamed player-visible surfaces (all in showroom.js, the only file carrying them):

| surface | before | after |
|---|---|---|
| Screen heading | `360° SHOWROOM` | `THE SHOWROOM` |
| Car-picker aria-label | `Choose machine for 360 showroom` | `Choose machine for the showroom` |
| Stage aria-label | `360 degree turntable, drag or use arrow keys` | `Turntable, drag or use arrow keys` |

- The file's own header comment was updated to record the law (it carried the
  old name as a title).
- **Retained, deliberately:** the turntable's angle-scale semantics —
  `aria-valuemin/max` 0/360 and the `NN° / 360°` readout — are the control's
  range, not a name claim; internal identifiers (`showroom360`, `__spool360`,
  the nav map key) stay per the brief. cycles.js's "v360" version note is a
  build-milestone label in the Clubhouse, not a showroom claim — untouched.
  The showroom's own footer copy already told the truth ("3 rendered angles —
  front 3/4, side, rear 3/4") and now agrees with the heading.
- **Diag assertion added** (v9878 block): comment-stripped showroom.js carries
  no `360` adjacent to `Showroom` in any player-visible string, the heading
  reads THE SHOWROOM, and no other player surface (index/attract/arcade-pack/
  trailer/watch/join) carries the label.

## Diag — 483/483 (478 v9877 baseline + 5 new)

- House-pattern pin advances recorded in place: cache token `spoolclub-v9877`
  → `spoolclub-v9878` (35 refs); attract.js pins → 9878 (15); showroom.js pins
  → 9878 (12); arcade-pack.js pins 9848 → 9878 (4); the v9844 poster assertion's
  cast-poster stamp amended 9844 → 9878 in place.
- New v9878 block (5 assertions): exact px for all 10 env files; env stamp
  placement + no changed path left at 6957/9844; rename (heading + adjacency);
  rename (other surfaces); cache + changed-file busts. Log: `diag.txt`.

## Survival — 25/26 ×4 on this tree, baseline-controlled to the flake

- Runs 1–4 on the shipped tree: **25/26**, the single miss every time being
  **Announcer single-voice (REAL clock)** — only the challenger line observed
  inside the window; the invariant the check guards (**maxSim=1, never two
  voices**) held in all four runs and every race completed.
- **Baseline control (decisive):** the pristine pre-ship v9877 tree (git
  archive of HEAD, run the same hour) produced the **identical** 25/26 with
  the identical announcer evidence (`survival-baseline-v9877.txt`). The miss
  is the current VM's load (sibling build agents are generating in parallel),
  not this ship — which touches no audio or timing code (voice.js untouched;
  the only JS changes are URL stamps and three label strings). Verdict: flake,
  not regression — same disposition as the v9873 ship (24/26, disclosed).

## Captures (this folder, all eyeballed)

- `phone-showroom-renamed.png` — phone portrait: **THE SHOWROOM** heading over
  the new 2848×1600 backdrop (purple skyline, string lights, fenced crowds,
  wet reflections); Screenstar flat on its wheels; transport row below the
  stage, nothing over the car.
- `phone-land-showroom-renamed.png` — phone landscape full frame: heading,
  backdrop edge-to-edge, controls clear of the machine.
- `tv-showroom-renamed.png` — TV 3840×2160: School Run on the new backdrop at
  TV width — backdrop detail holds; heading renamed.
- `tv-attract-cast-poster.png` — TV attract, heroes beat, cast card: the
  regenerated 1920×2400 poster renders sharp, all seven cast in position,
  poster text legible (DRAG STRIP NIGHT / INSERT COIN / PRESS START /
  CREDITS 00 / FREE RACE AVAILABLE), INSERT COIN foot fully lit.

## Live byte-verify

_(filled in the ship-record commit after Pages lag — see git log)_

## Honest score: 8/10

Exact integration (md5-clean 10/10, diag-pinned, captures clean in all three
form factors) and the false 360 claim is gone from every player surface. Held
back: the survival gate never produced a clean 26/26 on this tree in this
window — the baseline control proves the miss is environmental, but a clean
run is a clean run and it isn't in this folder; and the recorded env
residuals (1.35×/1.13×/1.50×) ship as documented debt, per the brief.
