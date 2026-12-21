# v9886 — THE VERDICT-CLARITY PASS

Owner ruling Dec 20, 2026 (delegated: "whatever works best for the game"),
after his own phone run: he lost to the Heavyweight with the quicker ET
(29.165 vs 29.266) by 0.39s and the verdict said nothing about why.
SIGNATURE P4 — the slip tells the whole story. Base: v9885 LIVE
(commit e4e46ab1, CACHE spoolclub-v9885).

## What shipped (index.html only, plus the cache bust)

**The verdict names the deciding gap.** Total time is R/T + ET for both
cars, and both terms are tracked for both cars — so `finish()` now
decomposes the result before it writes the headline:

- reaction gap = your R/T − rival R/T; ET gap = your ET − rival ET;
  result gap = the same `doneAbs` difference that decided the win.
- **Reaction decides** when the reaction gap points the same way as the
  result AND exceeds the ET gap. One rule covers both ruled cases:
  (a) the contradiction — loser posts the quicker ET and loses on the
  light (there the reaction gap is the margin plus the ET gap, so it
  always exceeds it), and (b) equal-ish ETs where the light was simply
  the bigger term.
- When it decides, the headline says so in one line, symmetric:
  loss — "OUTRUN. The Screenstar takes it by 0.29s (3.2 car lengths).
  **Lost it on the light — .966 vs .341.** Run it back."
  win — "YOU WIN by 0.12s … **Won it on the light — .124 vs .457.**"
  (your R/T first, both at the slip's own 3dp quantization, leading zero
  dropped per the ruling's example format).
- Guards: no clause on a DNF either way, an unfinished car, an
  unlaunched player, or a reaction-less rival. A dead heat names
  nothing. When the ET gap is the bigger term the verdict is unchanged
  in kind (probe CONTROL).

**Both reaction times on the verdict frame.** The dash finish line now
reads "R/T you 0.966s · rival 0.341s" (the v9879 "tree decided it" note
for auto-launches is preserved), and the verdict message footer reads
"Reaction 0.966s · rival 0.341s". Small, in-flow, covers nothing — the
pager/no-cover discipline holds. The slip itself is byte-untouched
(good-parts lock): its R/T row already carried both times, and the
verdict now agrees with it everywhere.

**Deliberately NOT in this pass — mechanical causes.** Bog, limiter and
spin are not named as deciding factors, because the data cannot carry
the claim: the rival's mechanical events are not tracked symmetrically,
and the player's carry no counterfactual ET (what the run would have
been without the bog). Naming them would be inventing the margin. The
slip's WHAT COST YOU line already lists the player's costs
qualitatively, as before. The mechanical edition of the explainer is
SIGNATURE N3 and rides Mechanical Truth phase ③, whose drivetrain state
is what makes those causes attributable. Noted here, per instructions,
rather than faked.

**Cache busts.** CACHE `spoolclub-v9886` (sw.js). index.html is the only
changed surface; no file `?v=` busts move. The diag suite's standing
cache-pointer assertions were rolled forward with the build, per the
established pattern, and a v9886 block was added.

## Proof (instrumented races, phone portrait 390×844, eyeballed)

Probe: `marketing/.tools/probe-verdict-v9886.js` (+ `-casea` and
`-recap` follow-ups). No state is faked — the only levers are the
matchup and the player's launch delay, i.e. sleeping on the tree, a
thing players do. A case counts only when the MEASURED state
(pReact/rReact/pDoneET/rDoneET/win) satisfies its definition and the
rendered words match the arithmetic. Record: `verdict-probe.json`;
frames: `verdict-case-{a,b,c,control}.png` + `verdict-msg-*.png`.

- **CASE A** (the owner's case): Supra/Ironblock vs R34/Screenstar —
  ET **12.94 vs 13.28 (quicker)**, R/T .966 vs .341, **lost by 0.29s**.
  Verdict: "Lost it on the light — .966 vs .341." The slip agrees:
  MARGIN −0.286 / +0.286.
- **CASE B**: same car both lanes — ET 12.80 vs 13.06 (gap 0.26),
  R/T gap 0.564 > 0.26, lost: "Lost it on the light — .884 vs .320."
- **CASE C** (symmetric): R34 vs Supra — ET **13.25 vs 13.04
  (slower)**, R/T .124 vs .457, **won by 0.12s**, photo finish:
  "Won it on the light — .124 vs .457."
- **CONTROL**: Nissan Z vs Z32 — ET gap 1.19s dwarfs the R/T gap;
  verdict carries no light clause, unchanged in kind.
- **FRAME**: in every produced case (9 instrumented finishes checked)
  the dash finish line shows both R/Ts and the message footer names
  the rival's.

Process notes, honestly: the first probe run's case-A matchups failed
to produce the case — the bot-driven player's ET advantage (0.6–1.2s)
exceeded any survivable sleep (auto-launch caps R/T at 1.25s), so the
player kept winning on ET alone; tighter pairings from the measured
ETs produced it. The first screenshots were also taken after the
arcade initials modal opened over the result (fresh profile, new best
ETs); the recapture run dismissed it and re-verified each case from
measured state, and those runs are the records on file.

## Gates

- **Diag: 669/669** (v9885 baseline 655 + 14 new v9886 checks: the gap
  rule, its guards, the symmetric wording, both-R/T frame lines, the
  slip good-parts lock, the bust, and the five probe-record verdicts).
- **Verdict probe: 5/5** (cases A/B/C + control + frame).
- **Wheel probe: 14/14. Object probe: 18/18.**
- **K probe: 30/30** on the identified re-run. The first (back-to-back
  chain) run failed one check — PRE-LAND deck push-in — on a surface
  this pass does not touch; the solo re-run is 30/30.
- **Body probe: 20/20** on the identified re-run. The chain run's one
  failure was "TV launch squat, peak 0.00°" — the exact signature the
  v9885 report documents for this VM (one in-race leg per loaded run
  misses its launch window; the pristine-v9884 control reproduced it
  there on a different leg). Unit laws read identical; the solo re-run
  is ALL PASS.
- **Survival: identical to the v9885 baseline** — 11 ALIVE, the same 6
  LOADED-BUT-DEAD (xbox achievements check, P2 WS handshake, Standard
  Run text, attract cast poster, announcer real-clock, scale-law
  order), log in this folder (`survival-v9886.txt`). Pre-existing, in
  systems this pass never touched; reproduce-identical is the pass.
- **Good-parts lock re-verified:** the slip renders unchanged (diag
  asserts its R/T row + WHAT COST YOU; the case frames show it intact),
  announcer untouched (no audio code in the diff), no other screen
  changed (the diff is `finish()` verdict text, the dash finish line,
  the message footer, sw.js CACHE, and diag).

## Honest score

**8.5/10.** The ruled defect is closed with the arithmetic shown, in
both directions, and the control proves the clause stays silent when
the light didn't decide. What keeps it from higher: the explainer is
still one-cause — until Mechanical Truth ③ lands the state that makes
bog/limiter/spin attributable, a loss the light didn't decide gets no
named cause in the headline (the slip's cost list remains the only
diagnosis), and that is a deliberate honesty limit, not an oversight.

## Ship log

- Build commit **b41fbfc9** on v9845-characters, pushed to both
  origin/master and origin/v9845-characters (both at b41fbfc9; the
  second also repairs that branch's lag at v9884).
- **Live byte-verified** after ~3 min of Pages lag (the check first
  chased the apex domain's 301 to www — the verify host is
  www.spoolclubcars.com): index.html md5 8dfafad5…, sw.js f160174f…,
  diag/test-v9837.js 59945f62… — **3/3 match** with the shipped tree.
  Live sw.js carries CACHE `spoolclub-v9886`; live index.html carries
  the new verdict wording.
- Gates at ship: diag 669/669 · verdict probe 5/5 · wheel 14/14 ·
  object 18/18 · K 30/30 · body 20/20 · survival identical to the
  v9885 baseline.
