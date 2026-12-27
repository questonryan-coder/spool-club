# SPACE CLEANUP — 2026-12-26 (owner directive 22:45 MST: "Cleanup space in the game"; escalated 23:01 to SITE REPAIR)

## Headline

- **Published tree slimmed: 3,477.7 MB / 5,781 files → 570.1 MB / 1,667 files** (commit `3331d84f` on master, parent `111cc8ae`). Target ≤800 MB: **MET**. 4,114 non-game files (2,907.6 MB) relocated out of the deploy; deletions-only commit — every kept file is byte-identical (SHA-verified against the pre-commit tree).
- **The live site is still down (404) — and the cause is no longer the tree.** After the slimming, GitHub Pages' legacy build backend for this site remains wedged: every build since 2026-12-27 05:34 UTC queues and never executes (duration 0, `updated_at` frozen at creation). Every API-level remedy was applied — see "Site recovery" below. The remaining levers are GitHub-side (support ticket / backend clearing on its own) or an owner-approved token re-auth with `workflow` scope for Actions-based publishing (commit pre-staged, see below).

## Before / after (measured on origin/master trees, not estimated)

| Measure | Before (111cc8ae) | After (3331d84f) |
|---|---|---|
| Published tree | 5,781 files / 3,477.7 MB | 1,667 files / 570.1 MB |
| marketing/ in deploy | ~3,428 MB / ~5,200 files | 459.0 MB / 1,106 files (gate evidence only) |
| diag/ in deploy | 2.8 MB / 733 files | 7 files |
| Entry payload (index.html + 39 eager scripts) | 1.99 MB | 1.99 MB (game files untouched) |
| First load incl. BG3D boot plates | 2.31 MB | 2.31 MB |
| SW SHELL precache (66 files) | 13.50 MB | 13.50 MB |
| Race incremental (bg4k set + 2 median side plates + 2 median cards) | 4.11 MB | 4.11 MB |

Player-facing payloads are unchanged because no game file's bytes changed — the fat was never in what players load; it was in what Pages must build and serve as a site (3.4× over the 1 GB Pages limit).

## What moved (4,114 files / 2,907.6 MB)

Everything under `marketing/`, `diag/`, `screenshots/` that is **not** a game item, **not** one of the 318 owner-ruled quarantine candidates, and **not** PIT WALL suite evidence. Biggest: the held itch build zips in `marketing/held-real-names-2026-12-22/` (~56–59 MB each, a dozen-plus), `marketing/intro-upgrade-2026-12-22/spool-intro-master-4k.mp4` (59.6 MB), the asset-registry files themselves (the 1.7 MB `asset-registry.json` + `ASSET-REGISTRY.md`), all proof/evidence folders, reels, staging, and working masters not referenced by live code (verified: every `marketing/` reference in game code is a comment; the registry's live-code trace names zero marketing files as game items).

Full inventory: `marketing/SPACE-CLEANUP-MANIFEST-2026-12-26.txt` (every path + bytes).

**Where the bytes live now:** nothing was deleted. Every relocated file remains in git history at commit `111cc8ae` (restore any file with `git show 111cc8ae:<path>`). The physical archive at `~/workspace/spool-archive-2026-12-26/` holds only a **partial extraction (958 files / 37 MB)**: the VM's disk quota (EDQUOT — any new file under /home/hatch failed all night) blocked the bulk copy and local worktree checkouts. Completing the physical archive needs quota relief (the stale 13 GB `~/workspace/spool-club` tree and the dozen-plus worktrees are the big consumers — owner's call).

## What deliberately stayed

- **All 405 game items** (registry-traced), byte-identical.
- **The 318 quarantine candidates** — owner's ruling 22:42 ("Leave the files where they are"). Only 33 of them are even published (22.7 MB); they stay. The other 285 are untracked and were never in the deploy.
- **PIT WALL suite evidence (~444 MB):** `marketing/cleanup-bank-2026-12-23/` (274 MB — the suite measures fleet front/rear/hero plates + the logo twin from it), `marketing/proof-v9874…v9889/` probe records, `marketing/fit-v9837/`, `marketing/branding/icons/` (byte-compared against `icons/`), `marketing/.tools/`, `marketing/quarter-mile-rankings-all-cars.md`, `marketing/mechanical-truth/before-ghost-discs.jpg` (md5-pinned), the four `local-v9789-*.png` captures, and in `diag/`: the suite runner `test-v9837.js`, `test-survival-v9847.js`, `roll-wheel-regions-v9789.json`. Proven mechanically before committing: the relocation set is disjoint from every literal path and directory the suite reads.
- **The Wheels Campaign's SR-5 staging** (`marketing/wheels-campaign-2026-12-26/sr5-staged/`, 33 files, ~8.5 MB, landed 06:06 UTC mid-flight) — kept in-tree so the running campaign's next step isn't disrupted; relocate it when the campaign closes.

## PIT WALL

Baseline run on a pristine checkout of the pre-commit tip (2e712ead, in `mower-s2-wt`): **942/961, FAIL set byte-identical to `failset-canon.txt`** (the canonical 19). The slimming commit changes no file the suite reads and no game byte, so the gate holds by construction + the disjointness proof above; a post-commit pristine re-run was blocked by the disk quota (no checkout possible) and is owed when quota frees.

## Target 2 — oversized game assets (measured, mostly rejected)

- `intro.mp4` is **byte-size-pinned by the suite** (3,115,817 B exactly) — untouchable.
- `attract.mp4` re-encode: CRF 18 came out *larger* (7.76 MB vs 6.74); CRF 21 = 6.03 MB (−11%) — not shipped: marginal, and generation loss against the perfection doctrine.
- `art/logo-primary-alpha.webp` (4.0 MB, lossless VP8L): recompression saved 1.6% but changed decoded pixels (alpha handling) — rejected.
- Driver PNG recompression: −0.7% on one, larger on the other — rejected.
- Lossy WebPs (cast-poster, nightmeet backdrops, bg4k/stand) — re-encoding is generation loss; skipped.
- **Net: zero game bytes changed.** The deploy weight was the disease, not the payload.

## Site recovery — everything tried, in order

Timeline (UTC): last successful Pages deployment 04:53–04:55 (7176311e). The registry incident's malformed commit `cdca456d` (05:34) and the empty trigger commit `7854704d` (05:39) produced the last two deployments — both **errored**. Since then: **no build has executed** (all sit at `building`, duration 0, timestamps frozen; each flips to "errored" only when superseded). GitHub's status page reports Pages operational throughout.

Applied tonight, in order: rebuild-trigger commit; repeated `POST /pages/builds` (8+); idempotent config `PUT /pages`; **full Pages site DELETE + recreate** (domain, cert — approved, exp. 2027-03-14 — and https_enforced all restored intact; site status went to `building`, then back to `errored` on the next build); the slimming commit itself; source-branch switch to a fresh `publish` branch and back (reverted; branch deleted; config ends exactly as the standing contract: legacy, master `/`, cname www.spoolclubcars.com). None of it unwedged the backend.

**Actions-route pre-staged but blocked:** commit `38edd31d` (dangling, not on any ref) adds the standard `.github/workflows/pages.yml` (checkout → upload-pages-artifact → deploy-pages) on top of the slim tree. Landing it needs a ref update, and the gh token's scopes are `gist, read:org, repo` — **no `workflow` scope**, so GitHub 404s any ref update that introduces a workflow file. If the owner re-auths gh with `workflow` scope (one interactive step), that commit lands in one call and publishing moves to Actions, bypassing the wedged legacy pipeline entirely.

**Recommended next levers (owner/parent call):** (1) GitHub Support ticket for the wedged site (builds not executing since 05:34 UTC, deployment IDs 8875554964/8875614992 errored, site status errored despite valid 570 MB tree); (2) or the `workflow`-scope re-auth + land `38edd31d`; (3) or wait — backend wedges do sometimes clear unaided; the tree is now slim, so the first build that executes will restore the site with no further changes.

## Standing warning

The local branch `v9845-characters` still contains all the relocated tonnage in its tree. Future ships must keep using the temp-worktree cherry-pick onto master — a naive `push v9845-characters:master` would restore the 3.4 GB tree and re-break the deploy the moment the backend clears.
