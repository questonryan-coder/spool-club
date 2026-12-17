# Player 2 joins by phone — design plan (Dec 16, 2026)

Owner idea: controls are 1-player; a 2nd player joins **only by phone, on all
devices**. Verdict: **yes — this is the right 2P architecture for Spool Club.**
It solves the "never share one phone" law, makes every screen (cabinet, TV,
desktop, tablet, even a phone) a potential host, and turns attract mode into a
standing challenge. Design/plan only this slice; 1P flawless stays priority —
nothing here ships into the solo path until proven behind a flag.

## Why it fits drag racing specifically

A drag pass needs only ~6 inputs per player: burnout confirm, launch, 4
shifts, nitrous. That is nothing like a fighting game's 60 inputs/sec.
Sparse, timestamped input events are extremely latency-tolerant, and the race
is deterministic given car + tune + inputs + seed — so the host can be fully
authoritative and even re-simulate to verify. This is the easiest genre in
arcade gaming to make fair over a phone link.

## The core trick: eyes on the big screen, thumbs on the phone

Player 2 does **not** watch the race on their phone. They watch the host
screen — cabinet, TV, desktop — exactly like standing at a real arcade
cabinet, and their phone is just the four-button deck in their hands:

- Phone shows: SELECT, UP/DOWN, SHIFT, NITROUS as huge touch buttons, their
  own RPM bar + shift light mirrored, lane identity ("YOU ARE LANE 2"), and
  haptic buzz on shift window / green / foul.
- No video streaming needed. State sync is tiny (RPM, gear, tree phase) at
  ~20–30 Hz; inputs are single timestamped events.
- Host screen renders both lanes as today; Lane 2's AI rival is simply
  replaced by the human. Nothing blocks the racing — a slim "P2 CONNECTED"
  pill at the edge, challenger name on the Lane 2 plate.

## Join flow

1. Host attract/results/continue screens show a corner card:
   **"CHALLENGER? SCAN TO RACE"** + QR + 4-character room code
   (e.g. `spoolclubcars.com/join/K7QX`). QR never covers cars/tree; it lives
   in attract, staging, results, and the continue countdown only.
2. P2 scans → controller page opens in phone browser (no app install, PWA
   optional later) → tap "JOIN AS PLAYER 2" → connected in seconds.
3. P2 picks car with SELECT/UP-DOWN on their phone (or host picks for speed
   on cabinet), staging VS card shows both names/cars, tree runs, race.
4. Results → **CONTINUE countdown is the challenger window** (Street Fighter
   law): loser/spectator scans during countdown to take the next race.
   Winner-stays-on is the default cabinet mode.

Host can be: physical cabinet, TV/desktop/tablet browser, or a phone hosting
with a second phone joining. Same flow everywhere — that's the "all devices"
win. Solo players never see any of this unless a challenger actually joins
or they open the challenge card themselves.

## Transport (no new infrastructure first)

- **Phase 1: Supabase Realtime broadcast** on the existing Spool project
  (`ecnawhabavqcajxfrjkd`, already used for cloud save/leaderboards). Room =
  channel `race-<code>`. Host broadcasts state; P2 broadcasts input events.
  Zero new accounts, zero new servers, works across the internet (P2 could
  even join a cabinet from home — same-room is the intended use).
- **Phase 2 (cabinet/LAN):** WebRTC data channel or local WebSocket on the
  cabinet Pi for sub-10ms same-room latency. Optional polish, not required
  for fairness (see below).
- Room codes: 4 chars from an unambiguous alphabet, single-use per session,
  expire with the host session. Host approves first join on cabinet/TV
  (tap SHIFT to accept challenger) to prevent random internet joins to a
  public cabinet; home hosts can auto-accept.

## Latency & fairness (the honest math)

- Phone→host event latency: ~30–120ms typical (Supabase Realtime), LAN
  ~5–20ms. A fighting game would die on this; a drag launch must not be
  decided by it.
- **Clock sync:** on join, phone and host exchange timestamps to estimate
  offset (NTP-style, median of samples). Every P2 input carries the phone's
  send timestamp; host converts to host-clock time.
- **Reaction time is judged on converted timestamps**, not arrival time —
  P2's launch is scored when they actually tapped, minus measured one-way
  latency estimate. Cap the compensation (e.g. max 150ms) so a laggy or
  lying client can't buy reaction time.
- **Shift/nitro quality** judged the same way against the RPM curve.
- Host simulation is authoritative and deterministic: given both players'
  timestamped inputs, the result is reproducible. If a late input arrives
  that would have changed the pass, host re-simulates from the input log
  before showing the timeslip (inputs are few; re-sim is instant).
- Display: P2's car may render a few frames behind on the host screen
  during the pass; the timeslip is exact. Acceptable and standard.

## Disconnect / rejoin

- Heartbeat both ways. If P2 drops mid-pass: their car finishes on last
  inputs + AI shift assist at "good, not perfect" quality; result stands,
  marked "P2 disconnected" on the slip. No race ever freezes waiting.
- Rejoin token held 60s: rescan/reopen → back in for next race, same lane,
  same car. Host drop = session ends, P2 phone shows "host left" + door to
  solo race (their credits/save already safe, see below).

## Credits & save carry

- P2's first challenger race is **free** (the hook). After that: 1 credit
  per race from P2's own balance if signed in / cloud-save code entered on
  their phone, or host-pays on cabinet (winner-stays arcade tradition:
  challenger pays, champion defends free).
- P2 wins/coins/records write to **P2's own save** via existing cloud-save
  code — credits carry across devices exactly as solo. Host never touches
  P2's balance; settlement is server-side (Supabase) with the race input log
  as receipt.
- Store builds (Microsoft/itch): join-by-phone works, purchase doors stay
  hidden per store rules; credits earned/spent still carry.

## Anti-cheat

- Host authoritative; clients send **inputs only**, never ET/MPH/results.
- Timestamp sanity: inputs must arrive within compensation cap of claimed
  send time, monotonic, rate-limited (humanly impossible shift spam =
  ignored + flagged).
- Deterministic re-simulation from input log = every result auditable.
- No ranked ladder on phone-join until telemetry proves fairness; casual /
  winner-stays / Crew Bracket-vs-human first.

## Attract integration (INSERT COIN challenger flow)

Attract already says INSERT COIN / PRESS START / CREDITS / FREE RACE.
Add one rotating attract card: **"A CHALLENGER APPEARS — SCAN TO RACE"**
with QR + room code, alternating with the Orbital flyby card. On cabinet,
tap-to-pay + scan-to-join are the two doors: pay to play solo, scan to
challenge. Continue countdown shows the QR big — that countdown *is* the
arcade challenge ritual.

## Build phases (1P flawless gate on every phase)

0. **Prototype (flagged, solo path untouched):** `/join` controller page +
   host room listener via Supabase Realtime; P2 inputs drive Lane 2 in a
   test race. Prove latency + clock sync on real phones.
1. **Challenger flow:** attract/results/continue QR card, VS staging with
   both names, winner-stays, disconnect/rejoin, free first race.
2. **Credits settlement:** P2 balance spend/earn server-side, host-pays
   cabinet mode, records to P2 save.
3. **Cabinet LAN transport:** WebRTC/local socket on Pi, tap-to-pay +
   scan-to-join doors, public-cabinet join approval.
4. **Later, only if earned:** online matchmaking (separate decision — this
   plan is same-room challenger first, which is the arcade soul).

## Recommendation

Approve the architecture. It keeps 1P exactly as-is, gives every screen a
2P mode with zero extra hardware, makes the cabinet a social magnet
(winner-stays + scan-to-challenge), and drag racing's sparse inputs make it
genuinely fair over a phone link. Build Phase 0 behind a flag next; do not
let it touch the solo race until a real two-phone race is capture-verified.
