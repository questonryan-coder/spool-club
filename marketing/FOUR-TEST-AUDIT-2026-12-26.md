# FOUR-TEST AUDIT — Spool Club (v9982 code) — Dec 26, 2026, 22:33–22:55 MST

Owner directive: *"Test everything for finished, on brand, simplified, perfection."*
Amendment: *"If anything wont work then fix it, change it."* — failures inside this pass's
boundaries were fixed/changed and re-tested; the rest are exact stop points with owners named.

Scope: everything in `marketing/ASSET-REGISTRY.md` (405 game-item files). Method: cold play on
phone viewport (412×915) + desktop rigs, live captures, programmatic brand scans over the full
roster, PIT WALL, showroom rigs. Evidence in `marketing/four-test-audit-2026-12-26/`.
Boundaries honored: wheels/render paths untouched (Wheels Campaign owns them); Mow Monster art
and driver records untouched (S2 build in flight — the live v9981 platform Mower was audited as-is).

---

## HEADLINE — the four verdicts (BEFORE → AFTER this pass)

### 1. FINISHED — ❌ FAIL → ❌ FAIL (at the door; the game underneath works)
**Worst failure: the live site itself was DOWN for the entire audit window.**
`www.spoolclubcars.com` returned the GitHub Pages 404 on every check from 22:34 to 22:55 MST.
Root cause, verified via the GitHub API: the Pages build **errored** on the 05:33–05:34 UTC
registry commits (`cdca456d`, `059f9c5d` — "Page build failed"); Pages status reads `errored`.
The repo tree is whole (`index.html`, `CNAME` present on master). Recovery is owned by the
registry stream and was already in flight during this audit: an empty rebuild trigger
(`7854704d`) and a `.nojekyll` bypass (`51f1aee1`, "bypass Jekyll after registry commit broke
Pages build"); that build was still in `building` state at report time. **This audit does not
claim the game is live. First job after the build lands: re-verify www parity, then this
audit's fix (below) with it.**
Underneath the outage, the v9982 game itself plays end to end (megapass live captures 21:00 MST
+ this audit's local-equivalent runs): full race loop, results, rematch, high-score entry,
every interior, showroom, credits — zero page errors. Dead/half-wired items found are listed
as F-2…F-5; F-2 was fixed in this pass.

### 2. ON BRAND — ✅ PASS (two named notes)
**Worst item: `attract.mp4` carries an older logo variant** — its lockup's O's are turbo
compressors; the canonical lockup (hub, footer, showroom cards, share card, checkout overlay)
carries wheel O's. One game, two logos on the entry path. Fix = re-render the attract film's
logo segment against the canonical master — a video-pipeline job, recorded as a stop point,
not forced in this pass (evidence: `attract.jpg` vs `hub-first-run.png`).
Everything else checked clean: NAME LAW programmatic scan over all runtime text — **zero real
make/model names in any player-visible string** (hits are internal ids like `bentley` and code
comments only); full "Spool Club + model" display names on garage/duel cards (57 `spoolFullName`
call sites); QSS never on a car (liveries.js law + scan); **LLC exactly once in the credits
roll** (the © line — the roll's other lines were already stripped of the tail); remaining LLC
mentions sit only on legal/footer/checkout surfaces, which is where the law puts them.
Minor note: Prize Counter ticket stubs typeset "SPOOL CLUB" as ticket text (skeuomorphic
ticket medium; not a sign or heading) — noted, not convicted.

### 3. SIMPLIFIED — ❌ FAIL (soft fail — everything is findable, nothing is simple)
**Worst failure: a first-time player meets three teachers before their first race** — the
10.03 s intro film, then a 3-step tutorial card that stays up over the hub **and rides onto
the staging screen** (`staging-with-tutorial.png`: the card covers the lower staging screen
while STAGE IT waits), on top of a 6-page pager hub that packs the Crew Bracket cards into
page 1 under the doors (`hub-first-run.png`). Second: **Race a Friend — a shipped feature —
has no door on the hub**; it is reachable only after a race (SHARE / CHALLENGE) or via the
floating CHALLENGER pill, so a stranger cannot find it cold (Stranger Gate SG-3, still open).
Third: the Clubhouse interior runs **17 pager pages** of competing controls. All three fixes
are design calls (what the first-run stack should be; where a Race-a-Friend door lives;
Clubhouse information architecture) — recorded as stop points for the owner/design pass
rather than forced edits that would fight the cabinet design system blind.

### 4. PERFECTION — ❌ FAIL (against the doctrine bar — the final pass has not run)
**Worst failure, on the owner's own phone capture** (`owner-phone-race-130mph.jpg`, 22:29 MST,
Clubroom vs Zero Lag at 130 MPH): **speed streaks are drawn straight through both car bodies**,
and Zero Lag's wheels render thin/washed/see-through at speed. Wheels are owned by the running
Wheels Campaign — state reported here, not fixed. The streaks' carriers are the race scene's
own line passes in `index.html` (megapass Lane 4 exonerated wheels.js; the exact bypassing
pass was not pinned because the probe race never sustained >100 MPH) — pinning it is already
the Wheels Campaign's secondary objective, so it is theirs, not a second lane's.
Fleet color: the plates are photoreal, true-side, ground-line-exact on every sampled hero
(`fleet-sample.png`), but **29 cars sit below the neon color doctrine** (the Q1 re-livery
queue, nightscanner worst — Perfection Program owns it; restored muted originals are the
floor, not the finish). Background far-skyline master is neon line-work, not photoreal —
already on the Perfection Program's Q3 list. **SG-0 (Stranger Gate) remains OPEN** — the base
is not "finished" until the Perfection Program's final overall pass certifies every item and
SG-0 clears; this audit does not overrule that.

---

## FIX APPLIED IN THIS PASS (before → after)

**F-2 · Collector Cards dead product — FIXED.**
BEFORE: the Prize Counter's JOIN THE CREW grid sold a "Season 1 Collector Cards" card whose
only action was a button-styled span reading **"Redesign in progress"** — a public placeholder
for an unpublished product; a player could tap it forever and get nothing.
AFTER: the card is **removed** (the working Crew Supporter card now spans the grid).
Verification: `Redesign in progress` / `Collector Cards` no longer exist anywhere in runtime
source; **PIT WALL 942/961 with the canonical 19-FAIL set byte-identical** before and after;
Prize Counter probe renders clean, zero page errors (`shop-after.png`).
⚠️ Live verification of this fix is **pending the Pages recovery** (Headline 1) — it ships in
the same tree the recovery build will publish; it is NOT claimed live yet.

---

## PER-AREA VERDICTS

| Area | FINISHED | ON BRAND | SIMPLIFIED | PERFECTION |
|---|---|---|---|---|
| Entry / intro film | ⚠️ site down (recovery in flight) | ✅ canonical logo, skippable | ⚠️ 10 s film before hub | ✅ gauge film clean, AAC present |
| Hub + doors | ✅ all 6 doors work | ✅ logo lockup, no bare-text headings | ❌ 6 pager pages, bracket cards packed into p.1, tutorial overlays | ✅ neon identity at full strength |
| Race loop (stage→tree→run) | ✅ completes cold, zero page errors | ✅ full names on lane plates | ⚠️ tutorial card rides onto staging | ❌ streaks through cars; washed wheels at speed (Wheels Campaign) |
| Results / rematch / share | ✅ all buttons live (v9976/v9978 fixes hold) | ✅ share card draws canonical logo art | ✅ one obvious next action | ✅ high-score flow clean (`results-highscore.png`) |
| Garage | ✅ cards, dossiers, driver lines render | ✅ full make+model names | ✅ | ✅ |
| Showroom | ⚠️ rig variance — see F-6 | ✅ logo on every card, THE SHOWROOM heading | ✅ scroll + inspect model is clear | ✅ true scale 92/92 (R6 W6), spec lines 92/92 exact |
| Clubhouse | ✅ all side games open | ✅ | ❌ 17 pager pages, duplicated headers, competing controls | ⚠️ themes strong; density fights the art |
| Crew Bracket | ✅ races launch from cards | ✅ cast cards canonical art | ✅ | ✅ |
| Prize Counter | ✅ after F-2 fix (was ❌: dead cards card) | ✅ Keeper of record correct at the counter | ✅ | ✅ Keeper plate is a high point |
| Daily Drop | ✅ card + vault render | ✅ | ✅ | ✅ |
| Credits + parade | ✅ roll + parade run (6.2 s crossings hold) | ✅ **LLC exactly once** in the roll | ✅ skip is one tap | ✅ parade wheels full-detail |
| Strip Live | ✅ spectator surface runs | ✅ fascia board carries the real logo (v9970) | ✅ leave-it-on simple | ⚠️ inherits race-scene streak/wheel state |
| Race a Friend / join.html | ✅ flow works via share/challenge + join page | ✅ | ❌ **no hub door** (SG-3) | ✅ |
| Videos (intro/attract/sting/dance) | ✅ all decode, all carry audio | ❌ attract logo variant (Headline 2) | ✅ | ✅ dance = canonical KONG form (`dance.jpg`) |
| Audio (race) | ✅ engine/voice/music all fire | ✅ 100% procedural/owned | ✅ | ✅ post-megapass spectrogram clean (silent fraction 0.00, peak −4.6 dB); the chop in the owner's phone recording is introduced by the phone's 96 kHz screen-record path, not the game |
| Icons / PWA | ✅ manifest + icon set staged | ⚠️ PIT canonical fail: "all 14 PWA icons byte-equal staged femto set" — pre-existing, in the canonical set | ✅ | ✅ |
| Fleet (96 roster) | ✅ all 96 have plate + card + wheels record, zero missing references (registry) | ✅ NAME LAW clean, roster numbers match | — | ❌ 29 cars below color doctrine (Q1); 25 cars' art crops wheels at the plate (Q2 — Wheels Campaign executing the re-export) |

---

## ALL FAILURES, SEVERITY-RANKED

- **F-1 · CRITICAL · FINISHED · Live site 404 (Pages build errored on the registry commits).**
  Recovery owned by the registry stream (`.nojekyll` + rebuild in flight at report time).
  Evidence: repeated curl checks 22:34–22:55 MST (404, 9,379 B GitHub 404 page); GitHub API:
  builds for `cdca456d`/`059f9c5d` = errored, build for `51f1aee1` = building; Pages status
  `errored`. Stop point for this audit: do not force-push over an active recovery.
- **F-2 · HIGH · FINISHED · Collector Cards "Redesign in progress" dead product.** → **FIXED
  this pass** (removed; PIT identical; probe clean; live verify pending F-1 recovery).
- **F-3 · HIGH · PERFECTION · Speed streaks drawn through car bodies at speed + washed/thin
  wheels at speed** (owner's phone, 130 MPH). Wheels Campaign owns both (wheels primary;
  streak-line pinning is its secondary objective). Not touched here, per boundary.
- **F-4 · MEDIUM · SIMPLIFIED · First-run stack: intro film + persistent tutorial card +
  6-page mixed hub.** Tutorial card visible over the staging screen
  (`staging-with-tutorial.png`). Stop point: first-run design call.
- **F-5 · MEDIUM · SIMPLIFIED · Race a Friend has no hub door** (SG-3). Stop point: hub
  design call — the door's placement/copy belongs to the design pass, not a drive-by edit.
- **F-6 · MEDIUM · FINISHED · Showroom rig variance.** This audit's Round-6 rig on the
  v9982 tree: **34/39** — superkart double-tap inspect (pre-existing: it fails in the
  pristine baseline too), FM-livery inspect zoom, and two Escape-key checks. The megapass
  ran the same rig on the same tree at **38/39** (superkart only) hours earlier, so the
  FM-livery/Escape items are **unadjudicated variance, not convictions** — they need one
  confirming run before anyone edits showroom.js. Stop point, stated exactly.
- **F-7 · MEDIUM · PERFECTION · 29 muted cars below the color doctrine** (Q1 re-livery queue,
  Perfection Program) and **25 plates crop their own wheels** (Q2 — Wheels Campaign is
  executing the SR-5 re-export). State reported; lanes own the fixes.
- **F-8 · LOW · ON BRAND · attract.mp4 non-canonical logo variant** (turbo-O lockup).
  Stop point: attract re-render job.
- **F-9 · LOW · SIMPLIFIED · Clubhouse = 17 pager pages** with a duplicated CLUBHOUSE
  header and two competing control rows. Stop point: Clubhouse IA pass.
- **F-10 · LOW · FINISHED · Coin-pack enforcement still waits on the owner's
  STRIPE_SECRET_KEY** in the Supabase Edge Function (Lane 5 state, unchanged): until then
  the client falls back to the legacy grant by design. Owner step, already on his list.
- **F-11 · NOTE · Live Mower is the v9981 platform build** (stand-on platform + rider,
  ground line Δ0) — audited as-is and clean against the four tests; the owner-picked S2
  Cockpit redesign is in flight and supersedes it when it lands.

## PIT WALL — reference state
942/961 before the fix, **942/961 after the fix, canonical 19-FAIL set byte-identical**
(`pitwall-canonical-fails.txt`). Two canonical fails were adjudicated by eye/code during
this audit and are **stale-test artifacts, not player failures**: *v9865 naming law* (the
test wants `spoolFullName` inside showroom.js; the showroom names cars through its own
number-tag path and the logo on every card — names verified correct on the surface) and
*v9878 RENAME* (the heading does read THE SHOWROOM; the test's expected aria-label wording
predates the neon restyle). The rest of the canonical set stands as previously recorded.

## WHAT PASSED CLEAN (stated as plainly as the failures)
The race loop end to end with zero page errors; results/rematch/share all live; every hub
door opens its real surface; showroom true-scale and spec accuracy (92/92 both); credits
with the LLC exactly once and a parade that finally reads at road speed; NAME LAW across
the whole roster; the Keeper at his counter; the KONG dance in canonical form; audio that
measures clean. The game's problem tonight is not the game — it is that the door to it is
closed (F-1), its color doctrine is unfinished (F-7), and its first five minutes ask too
much of a stranger (F-4/F-5).
