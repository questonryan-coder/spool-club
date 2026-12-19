# Spool Club — Microsoft Store listing packet (ready to paste, NOT submitted)
Dec 14, 2026 · v140 · Package via PWABuilder from https://spoolclubcars.com/?store=1
**RE-TRUTHED Dec 18, 2026 (v9848, AAA pass 4)** — every commerce claim below was verified line-by-line against the live build; the Dec 14 text claimed earn-only coins, which has not been true since coin packs shipped. Verification table at the end of this file.

## Identity
- Name: Spool Club (fallback: Spool Club Cars) · Category: Games > Racing
- Publisher: Queston Safety Systems LLC · Support: auraflof@gmail.com
- Privacy: https://spoolclubcars.com/privacy.html · Terms: https://spoolclubcars.com/terms.html
- Price: Free. Commerce truth: the WEB version sells optional coin packs ($5 = 500 coins, $10 = 1,200 coins, via Stripe) and a Crew Supporter membership ($5/month via Stripe). The Store build hides all external checkout — no purchases are offered inside it.

## Short description (≤1000 chars)
Collect a legendary twin-turbo machine every day, build your dream garage,
and drag race 96 machines — Top Fuel dragsters, streamliner bikes, karts,
boats, maglev trains and Monster builds. Perfect your shifts, burn out for
grip, spend nitrous at the right moment, and climb the leaderboards.
Coins earned by playing; optional coin packs if you want a shortcut. Free forever. Keyboard, controller, touch and TV play.

## Features (Store bullets)
- A new collectible machine drops every day; streaks and seasons
- 96 machines across 12+ classes with real published specs
- Drag racing: burnout heat, launch, perfect-shift streaks, nitrous windows
- Garage, Vault, Monster Stages, ghost racing, leaderboards
- Offline garage and racing; cloud save optional
- Controller, keyboard (SPACE/N), touch, TV remote and big-text modes
- Coins buy Stage builds and unlocks (earned by playing, or via optional coin packs on the web); races are decided on the strip — reaction, shifts, and tune

## Search keywords
drag racing, twin turbo, car collecting, garage, daily drop, dragster,
muscle cars, JDM, supercars, racing game

## Age-rating questionnaire — honest answers
- Violence / blood / sexual content / language / drugs: NONE
- Gambling with real money: NO. Simulated gambling: NO in the Store
  build — v147 removes the coin-risk mechanics (Challenge races,
  Confidence Call) when ?store=1; they exist only on the web version.
  Coins are earned by playing and can also be bought in optional coin packs on the web version (purchase links are hidden in the Store build). Coins have no cash value and cannot be cashed out.
- User-generated content: display names only (leaderboards), no chat,
  no messaging, no image uploads. Moderation: removal via support email.
- Digital purchases: YES on the web version — coin packs ($5/$10) and Crew Supporter ($5/month), all via Stripe. In the Store build all external purchase links are hidden and no purchase is offered; if a Microsoft-commerce add-on ships later, disclose it here first.
- Location: not collected/sent (optional on-device parked guard only).
- Personal info: optional email for cloud save (see privacy policy).

## System requirements (suggested)
Windows 10/11, 4 GB RAM, any GPU, ~70 MB full download (the web app streams assets after first load), internet for drops/leaderboards,
offline core play. Input: keyboard/mouse, touch, Xbox controller.

## Certification notes for reviewer
- Store build start URL uses ?store=1: external payment/merch links hidden;
  no external checkout. Free game; coins earned by playing (the web version's optional Stripe coin packs and Crew membership are hidden in Store mode). Coin-risk mechanics
  (Challenge, Confidence Call) are absent in Store mode (v147).
- Test account: none needed; full game playable as guest offline.
- Screenshots: direct UI captures only (see store-screenshots/README.md).

## Re-truth verification (Dec 18, 2026, against the live v9847/v9848 build)
| Claim | Live evidence |
|---|---|
| Coin packs $5 = 500 / $10 = 1,200 via Stripe | Shop section (#insert-coin) carries two buy.stripe.com links labelled INSERT COIN $5 / $10; pack sizes recorded from the shop copy |
| Crew Supporter $5/month via Stripe | "JOIN THE CREW" section: Crew Supporter $5/month, Stripe link, Supporters Wall + Founding Supporter credit, cancel anytime |
| Coins buy performance | Stage 1–4 builds (STAGE_COST 30/60/120/250) raise a car's effective performance; Monster Vault unlock 300 |
| Store build hides commerce | ?store=1 / ?console=1 hides external payment links (xbox.js xb-extpay) and the cloud email form (cloudsave STORE check) |
| Free forever | No paywall on play: garage, racing, drops all free; purchases are optional accelerants only |
