# CODE CLEANUP — Spool Club (owner directive Dec 26, 23:59 MST: "Cleanup all code")

Executed Dec 27, 2026 (MST) on `questonryan-coder/spool-club`. Scope law for the whole pass:
**proven-dead removal only** — zero references tree-wide AND zero runtime role. No behavior
changes, no refactors, no renames, no reformatting. Wheels Campaign and MAX-lane files untouched.
The 318 quarantine-candidate files untouched (owner ruled Dec 26 22:42: leave them).

Starting master tip: `8635dbe5` (slim tree, post space-cleanup + v9984). Ending tip: see §6.

---

## 1. INVENTORY — what the published codebase actually is

Method: every module traced from its loaders (the asset-registry method, applied to code).
Loaders: `index.html` (38 static `<script src>` tags + 1 dynamic), `join.html`, `watch.html`,
`terms.html`, `privacy.html`, `sw.js` (SHELL precache + network-first lists corroborate the set),
`supabase/functions/stripe-verify/index.ts` (deployed backend source).

**All 39 root runtime modules are LIVE.** No dead module exists in the published tree — the space
cleanup had already stripped the non-game bulk; what remains is the game.

| Module | Loaded by | Role (one line) |
|---|---|---|
| index.html (inline, ~686 KB main block) | entry | the game: boot, hub, staging, race, results |
| attract.js | index | attract mode / exhibition driver |
| arcade-pack.js | index | credits parade + arcade pack |
| audio.js / engine-audio.js / fx-audio.js / voice.js | index | sound: music bus, procedural engine, FX, KONG voice |
| cars.js / drivers.js / liveries.js / wheels.js | index | roster data, driver figures + validateAll, liveries, wheel geometry |
| cycles.js | index (dynamic, `window.__spoolLoadCycles`) | Club Cycles collections — **lazy-loaded, proven live** (see §3) |
| hub.js / strip-live.js / showroom.js / prizecounter.js / garage.js | index | hub, strip, showroom, prize counter, garage |
| physics.js / juice.js / polish.js / soul.js / share.js | index | race physics, effects, polish, ambient life, sharing |
| counters.js / store.js / cloudsave.js / leaderboard.js / racefriend.js / exhibition.js | index | anonymous counters, coin store, cloud save, leaderboard, Race-a-Friend, exhibition |
| join.js / watch.js / device.js / panel.js | index (+ join.html / watch.html) | join flow, spectate, device detect, side panel |
| story/drivers-data.js | index | GENERATED from `story/drivers.json` (source of truth; the gate suite reads the .json) — both kept |
| sw.js | browser | service worker (SHELL precache + runtime cache) |
| diag/test-v9837.js | node (gate) | PIT WALL suite, 967 checks |
| supabase/functions/stripe-verify/index.ts | Supabase | live coin-fulfillment verifier (secret-gated) |

Non-runtime, inventoried and left standing with reasons in §5: `build-pack.py` (Collector Cards
print tool), `leaderboard-setup.sql` / `cloud-save-setup.sql` (one-time provisioning),
`marketing/.tools/` (166 files — the house capture/probe rig; not shipped runtime).

Dead-code scan: definitions extracted from 209 files (runtime + gate suite + tools), cross-matched
against every reference in the tree, plus a dynamic-dispatch audit (no `window[…]` computed calls,
no `eval` / `Function()` / name-concatenation dispatch anywhere in the runtime — name-based liveness
is sound here), plus an arrow-function pass (117 more names, zero additional candidates).
37 zero-hit candidates resolved to: **16 window export aliases** (public API / test-hook surface —
NOT dead, §5), **19 proven-dead functions** (§2), **2 gate-pinned functions** (§5).

---

## 2. REMOVED — 19 functions + 1 artifact, in 4 separately-verified batches

Every removal: brace-matched extent extraction, residual-reference check (0 hits post-removal),
syntax compile of the whole file (for index.html: every inline JS block), then the full PIT WALL
suite re-run against a local verification tree assembled from the exact shipped bytes.

**Verification-tree baseline (read first):** PIT WALL needs the game's asset payload (art/, bg4k/,
audio/, icons/, diag/, banked marketing art) which lives outside the published tree. The suite was
run from a local tree of real master code files + symlinks to those payloads. On UNMODIFIED master
code that environment scores **945 PASS / 22 FAIL**, deterministic across runs: the canonical 19
FAILs (unchanged set) + 3 environment-only FAILs ("captures exist", "v9899 ORBFANG WHEELS…",
"v9933 ORBFANG PROOF OVERRIDE…" — they probe working-tree state the published tree doesn't carry).
Every batch below was required to reproduce that exact profile — same PASS count, FAIL set
byte-identical — and did. The canonical published-tree figure remains **942/961** as recorded by
the space-cleanup pass; nothing in any batch touches a canonical check either way.

### Batch 1 — commit `eaefe038` — cycles.js, −903 chars
12 zero-reference HTML-builder functions: `batch2353HTML`, `batch2365HTML`, `batch2905HTML`,
`batch2917HTML`, `batch2929HTML`, `batch2941HTML`, `loopHTML`, `loop2HTML`, `loop3HTML`,
`loop4HTML`, `tenHTML`, `threeHTML`. Diff verified pre-push: exactly 12 one-line deletions,
nothing else. Gate: 945/22, FAIL set identical.

### Batch 2 — commit `3fd3e389` — attract.js, −1,915 chars
`showEndCard` (an end-card renderer; zero callers). Gate: 945/22, FAIL set identical.
(See §5: its sibling candidate `drawCinematic` was REMOVED in the first attempt, flipped one
suite check, and was restored — it is gate-pinned, not shipped as a removal.)

### Batch 3 — commit `22bf7560` — index.html, −3,123 chars
`svgCar` (−2,106), `ticksHTML` (−467), `cvDecode` (−243), `openIntro` (−161), `setPos` (−146).
All inline JS blocks compile post-removal. Gate: 945/22, FAIL set identical.
(§5: candidate `bayName` flipped one suite check in the first attempt and was restored —
gate-pinned.)

### Batch 4 — commit `a084a706` — 1 file, −21,932 bytes
`diag/__pycache__/make-scale-poster-tracks-v9852.cpython-312.pyc` — committed Python bytecode
cache. Zero references (suite grep: 0), never loaded by anything; its `.py` source lives in the
working trees. Gate: file cannot be exercised by the suite; final full-tree run below covers it.

### Totals
- **19 functions removed** (12 + 1 + 5 shipped; 2 candidates restored as gate-pinned)
- **5,941 chars** of dead JS + **21,932 bytes** of bytecode artifact
- Final verification on the exact shipped bytes (md5 of all three edited files == origin/master
  blobs; .pyc confirmed absent): **PIT WALL 945/22, FAIL set byte-identical to the unmodified
  baseline.** Canonical published-tree standing unchanged: **942/961**.
- **Cold-play browser smoke** (headless Chromium, local serve of the shipped tree): entry boots
  (title "SPOOL CLUB — Arcade Drag Racing", hub present, `spoolFullName` live), the edited
  cycles.js lazy-loads through its own loader (`window.__spoolCycles` v3885), race door
  (`mode-race`) reaches staging with 5 canvases. **Zero pageerrors, zero game-code console
  errors.** Only noise: Supabase realtime WebSocket retries — the sandbox has no direct egress
  to Supabase; unrelated to these edits.
- validateAll: no batch touched drivers.js / liveries.js (its inputs are byte-identical to
  baseline); the function is module-scoped inside drivers.js and is exercised by the house
  val-gate script, which lives outside the published tree — not re-run standalone here.

---

## 3. THE ONE THAT LOOKED DEAD AND ISN'T — cycles.js

cycles.js appears in NO static `<script>` tag — a naive scan calls it a dead module. It is loaded
dynamically by index.html (line ~8006: `document.createElement('script')`, `cycles.js?v=9865`)
behind `window.__spoolLoadCycles`, and it registers `window.__spoolCycles`. Proven live three ways:
loader code in index.html, suite references, and the browser smoke above force-loading it
successfully. **Do not let a future cleanup remove it on a static-scan verdict.**

---

## 4. BRANCH HAZARD — NEUTRALIZED

The local branch `v9845-characters` (in `~/workspace/spool-club-v9845`) was diverged and carried
the old 3.4 GB tree — a naive push from it would have restored the fat tree and re-broken Pages.

Inventory before touching it:
- **13 unique commits** vs origin/master (registry, Mow Monster concept pass + seated variants,
  merch audit, sticker sheets v3/v4, trucker-hat rebuild + palette border, slate production
  record, reel autopsy, v9981 evidence). **None touches a runtime code file** (verified by
  name-only log across all runtime paths).
- The registry deliverables (`marketing/ASSET-REGISTRY.md`, `marketing/asset-registry.json`) are
  **byte-identical on master** (blob hashes match) — nothing unique was at risk there.
- One dirty tracked file: `arcade-pack.js` — the v9981 parade fix (crossing 3.1s→6.2s, spawn
  580→920ms). Diffed against master: **the identical fix already shipped to master** via the
  megapass cherry-pick; only the comment wording differs (two write-ups of the same change).
  The dirty copy was a duplicate of shipped work — discarded on reset, nothing lost.
- 342 untracked paths (house tools, capture scripts, evidence) — untouched by the reset; 255
  remain untracked in the aligned tree (the rest were paths the slim master tracks, now clean).

Resolution:
- Archive ref created AND pushed: **`archive/v9845-characters-2026-12-26`** → `8e6e0ff7`
  (all 13 unique commits preserved on GitHub, independent of this machine).
- `git reset --hard origin/master`: **`v9845-characters` now == origin/master (`a084a706`)**,
  0 tracked modifications. The next ship from this tree is safe by default.
- Tonight's scratch worktree `~/workspace/spool-fourtest-wt` (four-test audit; its commit
  `545ebca2` verified an ancestor of master; the worktree itself was a partial EDQUOT-interrupted
  checkout holding nothing unique) was removed. 12 worktrees remain registered.

---

## 5. LEFT STANDING — with reasons (not oversights)

| Item | Reason |
|---|---|
| `attract.js` `drawCinematic` (−8,175 chars if removed) | **Gate-pinned.** Zero runtime callers, but the PIT WALL suite asserts its fitLine caption string ("cinematic caption fitted via fitLine"). Removing it flips a PASS→FAIL. Proven-dead by references, load-bearing by gate contract. Removing it requires a suite change, which is a behavior/gate decision, not cleanup. |
| `index.html` `bayName` + its BN table (−494 chars) | **Gate-pinned.** Zero runtime callers, but the suite asserts the bay-name table ("v9899 ORBFANG SURFACES: sphere registered in garage bay names/order…"). Same status as above. |
| 16 zero-hit `window.__*` exports (`__spoolLoadCycles`, `__spoolCycles`, `__spoolStoreSweep`, `__spoolFlushRaceSaves`, `__shareText`, `SpoolShare`, …) | They are the modules' **public API / test-hook surface** over live functions (the house rigs drive the game through them). Zero in-tree callers by design. Removing them would break external tooling invisibly. |
| Live duplication: physics helpers (`clsOf`/`simTo`/`solveA0`/`accelAt`) in both physics.js and index.html inline | Both copies execute (load-order dependent). Deduping is a refactor with behavior risk — explicitly out of scope. Recorded for a future deliberate pass. |
| `validateAll`/`validate` defined in BOTH drivers.js and liveries.js | Name collision across modules makes per-file deadness unprovable by text scan. Left; flagged for the same future pass. |
| Dead CSS (selectors with no obvious DOM match) | Inventoried, not proven: the DOM is built dynamically, so absence can't be proven to the removal standard. No CSS removed. |
| `marketing/.tools/` (166 files) | The house capture/probe rig — not runtime, but active tooling, left as a class. NOTE: several tools `require('./cap9867-lib')`, which does **not exist in the master tree** (it lives in the local working trees) — those tools are broken if run from a fresh master checkout. An absence, not dead weight; fixing it is tooling work, not cleanup. |
| `build-pack.py`, `leaderboard-setup.sql`, `cloud-save-setup.sql` | One-time provisioning / print tooling. Not runtime; retained as the record of how the backend was stood up. |
| The 318 quarantine candidates | Owner ruled Dec 26 22:42: leave them. Untouched. |
| `~/workspace/spool-club` (stale tree) + all other worktrees | Owner's separate call — inventoried in §6, nothing deleted. |

---

## 6. QUOTA-RELIEF CANDIDATES — inventoried, NOT deleted (owner's call)

`/home/hatch`: 250 GB disk, 217 GB used, 33 GB free (88%) — but the per-user quota (EDQUOT) is
the binding constraint and has already interrupted checkouts tonight. Candidates, measured Dec 27:

| Size | Path | Note |
|---:|---|---|
| 12,661 MB | `~/workspace/spool-club` | stale v9843 tree (local `master` @ a9fee19d) — the recorded ~13 GB; deleting is the single biggest relief |
| 11,787 MB | `~/workspace/imagine_media` | media generation store — not code; owner's call |
| 3,518 MB | `~/workspace/mower-s2-wt` | S2 shipped, but holds the discarded first attempt's evidence — verify before any removal |
| 3,463 MB | `~/workspace/scratch/pristine-v9982` | pristine reference checkout |
| 3,423 MB | `~/workspace/spool-megapass-wt` | megapass worktree (branch `megapass-v9981` survives worktree removal) |
| 3,159 MB | `~/workspace/spool-pristine-wt` | pristine reference checkout |
| 3,111 MB | `~/workspace/spool-baseline-wt` | baseline checkout |
| 2,937 MB | `~/workspace/spool-club-v9845` | THE active working tree (now slim-aligned) — not a candidate; listed for scale |
| 2,008 MB | `~/workspace/spool-club-v9813` | old-version worktree |
| 1,715 MB | `~/workspace/spool-club-dance` | dance worktree |
| 576 MB | `~/workspace/spool-club-v9844` | old-version worktree |
| 379 MB | `~/workspace/wheels-campaign-wt` | **Wheels Campaign's — do not touch** |
| 362 MB | `~/workspace/spool-club-voice` | voice worktree |
| 37 MB | `~/workspace/spool-archive-2026-12-26` | partial physical archive (EDQUOT stopped it) — completes once quota is relieved |

Full relief if the owner clears the stale tree + old worktrees + imagine_media: **≈ 45 GB**.

---

## 7. COMMITS LANDED BY THIS PASS (all on origin/master, in order)

1. `eaefe038` — batch 1: cycles.js −12 dead builders (−903 chars)
2. `3fd3e389` — batch 2: attract.js −showEndCard (−1,915 chars)
3. `22bf7560` — batch 3: index.html −5 dead functions (−3,123 chars)
4. `a084a706` — batch 4: committed .pyc artifact removed (−21,932 B)
5. This report.

Every push went through git plumbing onto the then-current master tip with the diff verified to
contain only the intended deletions before the ref moved. No force-pushes. No game byte changed
other than the deletions listed.
