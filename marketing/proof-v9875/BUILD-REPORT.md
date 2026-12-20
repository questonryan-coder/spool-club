# v9875 — AAA CYCLE 1 IMPROVE: "the living-room mix"

Base: live v9874 (c72434e0). One ship, one subject: the ambient bed.
Charter: marketing/aaa-program/PROGRAM.md · Pick: marketing/aaa-program/cycle-01.md (F1 / THE PICK).
Owner approval for work in this tree: explicit, Dec 20 04:41 MST ("Go ahead — build the sound mix in that tree").

## What changed (voice.js only, + busts)

1. **Bed re-staging, code-gain only** (house precedent v9848/v9867 — no audio file re-encoded, no loop touched):
   - crowd **0.72 → 4.92**. The file measures −34.83 LUFS / TP −19.26; at 4.92 it lands at **−21.0 LUFS at its gain node** (TP ≈ −5.4) — mid-band of the pick's −22…−20 LUFS target.
   - pits **0.32 → 0.85** (+8.5 dB). Node ≈ −25.8 LUFS, TP ≈ −1.3 dB — see the named residual below.
   - The old 2.25× crowd:pits balance ratio is retired on purpose: the pick's words are "raise **and re-balance**," and the crowd is the world's presence.
2. **Presence stage**: beds now route bedIn → lowshelf 180 Hz → peaking 2.8 kHz (Q 0.9) → master. Compensation = **0.55 × the night attenuation in dB**, split evenly across the two filters, driven from the existing `spool-night` listener: 0 dB / flat by day (nightF 1.0), **+2.86 dB of shaping at night** (nightF 0.55 = −5.19 dB). Factor-driven off the game's own low-level state — never a constant boost. The announcer path never touches this bus.
3. **bedState() probe** exported on `__spoolVoice` (staged gains, live node gains, presence/filter gains, master, night factor, now-playing). `__spoolVoice.version` 9847 → 9875.
4. **One-line completion of the ducking law**, found by the probe (below): beds born under a line are born ducked.
5. Busts: `voice.js?v=9875` in index.html + sw.js SHELL; sw CACHE `spoolclub-v9875`. Nothing else changed — physics, staging geometry, K, logo, economy all byte-identical to v9874.

## The two laws, held

- **Announcer LOCKED**: no clip, level, or chain touched. green.mp3 re-measured this run: −12.89 LUFS / TP −1.03 (matches cycle-01). Master still `0.92*nightF()`; night master measured in-game at 0.506.
- **Ducking preserved**: beds scale ×0.45 under a line — probe-measured ratio **0.460** during a forced line, restoring to staged after (4.833 → 4.92 settle). One gap the louder bed exposed: at v9874 staging a line that started the same tick as the beds never ducked the beds that started beneath it (duckBeds ran against an empty node map). At 0.72 that was inaudible; at 4.92 it is not. startBeds now applies `duckBeds(true)` when a line is live — the v9847 law ("beds duck while he talks") completed, not changed. Probe evidence: first run FAIL (ratio 1.000, playing=staged) → fix → ALL PASS.

## Verification — measurement, not vibes (loudness.txt has the full table)

Offline renders of the shipped chain (beds → master → compressor), ffmpeg loudnorm:

| Render | Before | After |
|---|---|---|
| Bed chain, day | −33.81 LUFS | **−21.70 LUFS** (+12.11 dB), TP −6.12 |
| Combined mix (+ one green line) | −21.02 LUFS | −19.64 LUFS |
| Bed chain, low-volume state (night ×0.55) | −39.01 LUFS | −26.87 LUFS |
| …with presence EQ | — | **−26.16 LUFS** (net **+12.85 dB** vs before at the family-test condition) |

Presence honesty note: the integrated delta of the EQ alone is +0.71 dB; the shaping itself is +1.43 dB in the 180 Hz shelf and +1.43 dB in the 2.8 kHz band — band-limited by design, exactly what a loudness-compensation curve is supposed to be.

In-game probe (`marketing/.tools/probe-mix-v9875.js`, verdicts in mix-probe.json): **11/11 PASS** — staging 4.92/0.85 at the nodes, presence flat by day (0/0/0), night comp 2.856 dB (shelf 1.424 / peak 1.424), master day 0.920 / night 0.506, ducking ×0.45 + restore, presence returns flat.

Captures (visual non-regression — this ship touches no pixels): cap-phone-home.png, cap-phone-staging.png (both cars staged, K at her post, tree + HUD intact), cap-tv-home.png, cap-tv-staging.png — all render the v9874 surface unchanged.

Gates: diag **469/469** (462 baseline + 7 new v9875 assertions, incl. one that reads the probe verdicts so the runtime behaviour is a standing gate input). Survival: **ALL ALIVE 26/26** — identical to the v9874 baseline measured fresh this session before the edit (survival-baseline-v9874.txt / survival-v9875.txt).

## Named residual (the pick's one unmeetable symmetry)

**The pits bed cannot reach the crowd's band.** Its file true-peaks at −9.83 dB; +8.5 dB (gain 0.85) is the clean ceiling (node TP ≈ −1.3 dB). Full parity would clip it ≈ +6.9 dB. The result is deliberately crowd-forward — the crowd is the place; the pits sit underneath it, still +8.5 dB more present than they were. Forcing parity would have meant re-encoding the pits file (generational loss on a loop) or clipping it; neither was done. If a future cycle wants parity, the honest route is a re-recorded/re-rendered pits bed with peak headroom, not gain.

## Honest score: 8/10

The measured hole (22 dB under the voice; −39 LUFS at the low-volume state) is closed by measurement: bed chain +12.1 dB, low-volume state +12.85 dB, crowd node dead mid-band, announcer and ducking proven untouched by probe. Held back from higher: the presence curve keys to the night factor because the game cannot sense a TV knob — it is the honest in-game factor, not the literal one; the pits asymmetry stands as a named residual; and no real-device loudness data exists (the owner's TV remains the final ear, as in cycle-01's own caveat).
