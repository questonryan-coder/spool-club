# Spool Club vs. The Benchmarks — SF2 · NFS Underground · SF6

**Date:** Dec 18, 2026 · **Spool build examined:** v9841 (live), verified against the repo (`cars.js`, `voice.js`, `physics.js`, `pinkslip.js`, `phonejoin.js`, `arcade-pack.js`, `sw.js`) — every Spool claim below is true of the shipped game. Rival claims are design facts only; no sales figures, player counts, or review scores are cited for anyone.

---

## What Spool Club actually is today (the honest inventory)

- **One discipline, done sideways:** two-lane, side-view quarter-mile drag racing. Reaction time on the tree, manual SHIFT through geometric gear bands (the powerband is real — torque follows RPM through each band), NITROUS as a held spray with ramp-in. Four controls total: SELECT, UP/DOWN, SHIFT, NITROUS.
- **Roster: 96 roster entries in the shipped data** — 50 factory cars with factory-true specs, organized in 5 sets (Pioneers, JDM Golden Age, Euro, Modern Monsters, Deep Cuts), each with a written story and an auction-knowledge quiz; plus 46 Monster-class machines (concept builds, clearly labeled as fantasy) spanning 14 physics classes — cars, bikes, karts, top fuel, formula, trucks, rigs, hover, rocket, boat, train, chariot, legend, absurd. One Secret car: the Orbital Roadster, earned, not bought.
- **The loop around the race:** garage/collection with rarity tiers and set completion, a Daily Drop and Golden Drop, a day streak, a 3-round Crew Bracket against three named rivals (Mia "Boost" Reyes, Dex "Dial-In" Park, Ricky "King" Valdez — each with a driving style, a stated weakness, rotating taunts, win/lose lines), a Crew Championship season board, coin wagers in the bracket (Spool Coins only — you never lose your car), a light mods/tuning layer, leaderboards and ghost races on the same backend as cloud saves.
- **Presentation:** comic speech-bubble callouts in five treatments (standard callout, gold burst, magenta burst, cyan quote bubble, champion banner) that pop, hold, and fade; a KONG announcer — 10 recorded calls ("STAGED AND READY!", "WATCH THE TREE!", "GREEN! GO GO GO!", "PERFECT SHIFT!", "NEW TRACK RECORD!") over pits and crowd beds, with the call's pitch climbing on a perfect-shift streak; a 60-second credits roll ending in a composed finale scene and a full-body KONG victory-dance video behind an ENCORE tag; an attract mode with the red Roadster's space cameo.
- **Access and economy:** instant play in a browser (also itch.io and a Microsoft Store shell), installable, cached for offline play by a service worker; Player 2 joins from a phone by QR/room code over Supabase Realtime — host-authoritative, inputs-only, with an anti-cheat validator and capped lag compensation. Coins are earned by playing; the web version also sells optional coin packs and a Crew Supporter membership via Stripe (the itch/console builds contain no purchases). Nothing sold buys wins.
- **What it is not:** no steering, no corners, no circuit, no free-roam, no story campaign, no ranked online ladder, no visual customization suite. The race itself is 6–17 seconds long. Everything rides on those seconds and the collection around them.

---

## vs. Street Fighter II (1991, arcade)

### What SF2 does better

- **Depth per second.** An SF2 round is ~99 seconds of continuous decision-making: spacing, footsies, anti-airs, throw techs, and — from Champion Edition onward — mirror matches and playable bosses. Spool's entire skill expression fits inside a launch, 5–8 shift timings, and one nitrous decision. SF2's skill ceiling is measured in years; Spool's is measured in weeks of bracket nights. This is the single biggest gap in this whole brief, and no honest polish pass closes it.
- **Two humans, one cabinet, zero setup.** SF2's versus was the product: walk up, drop a quarter, fight the person next to you. Spool's P2 is genuinely clever (phone-as-controller, QR join), but it is asynchronous-feeling next to shoulder-to-shoulder play, and it still lacks a verified two-device public track record.
- **Character as mechanic.** Ryu and Zangief are not skins — they are different games. Spool's 96 entries differ by physics class and powerband, which is real, but a Biturbo and an F40 ask the same four inputs of you; Chun-Li and E. Honda ask different hands.
- **Readability of mastery.** A spectator can watch SF2 and see who is better and why. In Spool, mastery is a reaction-time number and a shift trace — legible to the player, thin for a watcher.

### What Spool does better, or differently in a way that matters

- **Breadth of fantasy.** SF2's original roster was 8 playable fighters. Spool ships 96 machines across 14 physics classes, from a 1981 Maserati Biturbo to a twin-engine streamliner bike to a train — each with researched, factory-true (or honestly labeled fantasy) specs and a story. As a collection, it isn't close.
- **Time-to-fun.** SF2 demanded a cabinet or a port and a second human for its best mode. Spool is a link: open, race, collect — on a phone, offline after first load, in under a minute. For the daily-drop, streak-driven player, that frictionlessness is the product.
- **A voice with a name.** SF2's announcer is functional ("Round 1 — Fight!"). KONG is a character: he calls your staging, your tree, your streak, your record, and he dances when you win the credits. Personality is a system in Spool; in SF2 it's set dressing.
- **Losing doesn't cost.** SF2 ate quarters. Spool's bracket wagers are coins earned in play and you never lose your car — the pink-slip fantasy with the cruelty removed, which fits a free game people return to daily.

---

## vs. Need for Speed Underground (2003)

This is the sharpest comparison, because Underground *contains* Spool's entire game as one of its modes — and its drag mode is still the genre's reference.

### What Underground does better

- **Its drag mode has more in it than Spool's whole race.** Underground drag: manual shifting with an over-rev blow-the-engine risk, lane changes through traffic, near-miss bonuses, a tach you live on. Spool's drag has the tree, the powerband, and nitrous timing — good bones — but no traffic, no lane decisions mid-run, no way to blow it except a mistimed shift. Underground's 20-second drag run simply contains more decisions.
- **Customization as identity.** Underground's visual editor (body kits, vinyls, neons, spoilers) plus its visual-rating system made *your* car the progression. Spool's cars are collectible cards with fixed art — beautiful, researched, and untouchable. A player can love Spool's roster; they cannot make one theirs.
- **A career with a shape.** 111 events, a city, rivals, a magazine-cover fantasy, a licensed soundtrack that defined an era's taste. Spool has a bracket, a championship board, and a daily drop — a loop, not an arc. Underground gives a player a *reason for the next hour*; Spool gives a reason for the next day.
- **Speed you can feel.** Underground's sense of speed — camera shake, blur, traffic whipping past — remains the benchmark Spool's clean side-view doesn't attempt. Spool shows you the race; Underground puts you in it.

### What Spool does better, or differently in a way that matters

- **The roster is the fantasy, not the starter pack.** Underground's car list was a few dozen contemporary tuners. Spool spans 40+ years of turbo history — 288 GTO, XJ220, R32, Callaway SledgeHammer — with the actual stories and auction lore attached, plus a labeled fantasy Monster class Underground never had. For a car person, Spool is a museum that races.
- **It respects the player's wallet and time completely.** Underground was a full-price disc; its modern descendants monetize aggressively. Spool is free, instant, and its coins cannot be bought. A complete Spool session — drop, bracket, a few passes — fits in five minutes on a phone. Underground asks for an evening and a console.
- **The announcer and the bubbles.** Underground's presentation is slick and anonymous. Spool talks to you — KONG calls the run, rivals taunt you in quote bubbles with your name on the ribbon, bursts celebrate a photo finish. It's Street Fighter's comic energy applied to a drag strip, and neither NFS game has anything like it.
- **P2 without a second controller or a split screen.** Phone-join QR multiplayer is a 2026 answer to a problem Underground solved with a second gamepad. For Spool's audience — one phone, a friend nearby — it's the right answer.

---

## vs. Street Fighter 6 (2023)

### What SF6 does better

- **It is three games.** World Tour (an open-world RPG campaign that teaches fighting games), Fighting Ground (arcade, versus, training with frame data), and Battle Hub (a social online space with avatar battles and retro cabinets). Spool is one game with a strong loop. The content-volume gap is the largest in this brief.
- **The Drive system.** Six resources woven into one gauge — parry, rush, impact, reversal, overdrive arts — the most praised fighting-game system of its generation. Spool's systems (powerband, nitrous ramp, streak pitch) are honest but shallow by comparison: there is no resource to manage, nothing to bait, no mind game with the opponent's meter because there is no opponent meter.
- **Onboarding as a feature.** Modern controls, World Tour's gradual teaching, and per-character guides made SF6 the most welcoming hardcore fighter ever shipped. Spool is *simpler* — four buttons — but simple is not the same as taught: a first-time Spool player still has to discover the tree, the powerband, and nitrous timing by losing.
- **Online infrastructure.** Rollback netcode, ranked ladders, replays, spectating, cross-play. Spool's online story is leaderboards, ghosts, and phone-join P2 — appropriate to its scale, not comparable in kind.
- **Presentation budget.** SF6's graffiti-art direction, character intros, and commentary (including real FGC commentators calling matches live) are AAA craft. Spool's bubbles and KONG are charming and original; they are not that, and pretending otherwise would be exactly the kind of claim this brief refuses to make.

### What Spool does better, or differently in a way that matters

- **Zero to racing in seconds, on anything.** SF6 is a large download on a console or gaming PC, behind a purchase. Spool is a URL that runs on a school Chromebook and a five-year-old phone, offline after first load. The addressable audience is not a rounding error — it's the whole strategy.
- **A complete, honest free game.** SF6 is premium-priced with a battle pass and paid DLC characters. Spool's entire roster, bracket, and championship are in the free build, and its paid extras are optional and never buy speed. "Free forever" is a real differentiator in 2026, not a slogan.
- **Collection breadth per dollar and per minute.** SF6 launched with 18 fighters. Spool ships 96 machines with written histories. A new Spool player gets a meaningful new thing *daily* (the Daily Drop); a new SF6 player gets a training room.
- **A mascot who is actually in the game.** SF6's commentary is excellent and external. KONG is woven through Spool — announcer, credits star, dance encore — giving a tiny game a face that AAA games spend millions trying to manufacture.

---

## The honest one-paragraph summary

Spool Club loses every depth comparison and should: it is one discipline, four buttons, and 6–17-second races, against three of the most complete games ever made in their genres. It wins on the axes those games don't contest — instant access on any device, a 96-machine researched collection, an earn-by-playing economy, a named announcer with genuine personality, and a daily loop that respects five free minutes. Spool's competition was never really SF6; it's the other tabs on a player's phone. Judged as that — a daily drag-racing collectible with comic-book soul — it's a coherent, finished thing. Judged as a racing or fighting game against these three, it's a minigame with a great garage. Both things are true, and the Christmas work below assumes the first framing.

---

## Highest-leverage gaps closable before Christmas (finish charter: complete + verified beats new features)

Ranked by player impact per unit of work. Nothing here is a new feature; all of it finishes or sharpens what already shipped.

1. **Teach the race in the first 60 seconds. (Small–Medium)** SF6's lesson: simple ≠ taught. Spool's tree, powerband, and nitrous timing are currently learned by losing. A first-run guided pass — staged prompts on the existing callout system ("WATCH THE TREE" → shift at the band → hold to spray) using systems already in the build — converts the game's biggest silent drop-off (a new player who doesn't know why they lost) into its hook. Why it matters: every other system (collection, bracket, drops) only pays off for players who survive minute one.
2. **A race-feel polish pass on the core 10 seconds. (Medium)** The owner's own player audits this month scored race feel as the weak axis while menus and collection scored well. The levers are all in existing code: shift feedback (sound + bubble + tiny time-freeze on PERFECT SHIFT), tree readability at phone size, photo-finish drama (the burst exists — timing and hold are tunable), engine audio layering against the announcer beds. Why: the race is the game; a 10% better 10 seconds beats any new screen.
3. **First-load and low-end phone performance. (Medium)** The shipped package is heavy (60+ MB of art and video; a 1 MB idle engine loads at runtime). Cold-start time and frame stability on cheap Androids decide whether the "any device" claim is real. Asset-weight trimming and lazy-loading what already exists (the service worker already runtime-caches scene art — extend that discipline) is unglamorous and directly protects the core promise. Why: Spool's one structural advantage over all three rivals is access; jank spends it.
4. **Verify P2 on two real devices, end to end. (Small)** The phone-join system is built with real anti-cheat and lag compensation, and it is still the least-proven surface in the game. One verified two-device session (join, race, rematch, disconnect) converts a claim into a fact before Christmas traffic. Why: it's the only multiplayer the game has, and "unverified" is the worst state a finished system can be in.
5. **Surface the loop that already exists. (Small)** Daily Drop, Golden Drop, day streak, set completion, championship board — all shipped, all easy to miss. A single hub-level "today at the club" read (what's new, what's at stake, what set you're close to finishing) is presentation of existing state, not a new system. Why: retention in this genre is a visibility problem more than a content problem; Spool has the content.
6. **Audio balance pass across devices. (Small)** Announcer, pits/crowd beds, engine, and music were integrated across three separate builds (v9839–v9841). One mix pass at phone-speaker levels — the way most players will actually hear it — keeps KONG's calls on top without clipping the beds. Why: the announcer is the game's signature; if he's muddy on a phone speaker, the signature is theoretical.

## Gaps NOT worth chasing (and why)

- **Full 3D racing.** Already built once (v9813), already rejected by the owner's eye, and it would consume the entire Christmas window to reach "worse than the 2D game." The sideways 2D race is the signed-off product.
- **Ranked online matchmaking / netcode.** SF6-grade infrastructure is a team and a year. Spool's P2-by-phone is the right-sized multiplayer for a free browser game; a broken ranked ladder would be worse than none.
- **A story campaign or open world (World Tour / Underground career envy).** The Crew Bracket's three rivals and the championship board are the correctly-scaled version of this for Spool. A campaign is the definition of feature creep under the finish charter.
- **NFSU-depth visual customization.** Spool's cars are fixed collector art with a rights posture built around that (original art, no badges). A livery editor breaks the art model, the rights posture, and the schedule simultaneously.
- **More cars.** 96 entries is already the roster argument won. Car #97 changes nothing a player can feel; the gaps above change every session.
- **Licensed music or celebrity anything.** Zero-rights-risk is a house law, and the original KONG groove/announcer package is more ownable than any license.
