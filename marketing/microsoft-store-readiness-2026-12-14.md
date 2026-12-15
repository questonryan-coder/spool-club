# Spool Club — Microsoft Store readiness, 10 passes (Dec 14, 2026)
Score: 86/100 ready to package. NOT submitted; no Partner Center sign-in.
1. v133 Manifest truth: id/lang/categories/shortcuts/display_override, stale "auction game" killed.
2. v134 Icons: 48–512 ladder, true maskable safe-zone, Store tiles 310 + 620×300.
3. v135 Store mode (?store=1): external Stripe/Gumroad/Fourthwall/forms hidden, merch shell hidden; dead ZR1X tee 404 link repointed.
4. v136 Privacy/terms Store-grade: publisher QSS LLC, deletion, children, Microsoft commerce.
5. v137 Age-rating wording: STAKE/WAGER/Bet → Confidence Call/Challenge; skip link, h1, focus, reduced-motion.
6. v138 Perf/offline: Supabase preconnect, SW navigate offline fallback, icon precache.
7. v139 Controller/TV: Esc closes overlays, gamepad connect notice (D-pad/A already v127, TV safe-zone/big-text).
8. v140 Screenshots: capture list ready, direct UI only — FILES OWED (no browser binary on VM; capture on Windows/live browser).
9. v141 Listing packet: description/features/keywords/system req + honest age-rating answers (simulated-gambling mechanic disclosed).
10. v142 Gate: diag/test-store-v142.js ALL PASS; legacy device/xbox/physics suites pass after SW-version widening.
## Remaining gaps (owner/browser steps)
- 6 real gameplay screenshots 1920×1080 from ?store=1 (list in store-screenshots/).
- Partner Center: reserve name, copy Package/Publisher IDs (owner identity).
- PWABuilder MSIX with start URL ?store=1; test install on Windows.
- Crew add-on via Microsoft commerce later; v1 free, no add-ons.
- Visual/audio/controller playtest on real Windows + Xbox controller.

## Partner Center reservation — Dec 14, 2026 20:22 MST
- Name reserved: **Spool Club** (exact, available) as MSIX or PWA game, In draft. Account verified: AuraFlow Focus visible In the Microsoft Store, untouched. Sign-in auraflof@gmail.com.
- Store ID: 9NMJHWFNDGK4
- Package/Identity/Name: AuraFlow.SpoolClub
- Publisher: CN=ABC91DDA-6DE9-42FB-B3E0-40B77E7671B0
- PublisherDisplayName: AuraFlow
- PFN: AuraFlow.SpoolClub_kqx2r9zxe9wdp
- Package SID: S-1-15-2-491522774-949142511-729950415-238368185-1616425145-2880645162-1443596095
- Product: https://partner.microsoft.com/en-us/dashboard/products/9NMJHWFNDGK4/overview
- No submission/packages/pricing yet. Next: screenshots, PWABuilder MSIX with these identity values, Windows test, submission.

## Build pass — Dec 14, 2026 ~20:40 MST (v145/v146)
Score: 96/100 submission-ready pending Partner Center draft fill + owner submit click.
- Screenshots DONE: 6 real direct-UI captures 1920x1080 in store-screenshots/ (01 Daily Drop R34, 02 fullscreen race SHIFT/NITROUS/RPM, 03 garage/pit/vault, 04 Two-Wheel Vault, 05 photo-finish timeslip, 06 leaderboard QRYAN 7.64s ghost). Captured headless Chrome from local build byte-identical to live v144 index; leaderboard data real Supabase row replayed via interception (VM proxy blocks Chrome direct). Eyeballed all 6. Manifest screenshots entries added, live verified.
- MSIX DONE via PWABuilder API generateZip: SpoolClub.msixbundle 2,626,729B v1.0.1.0 + SpoolClub.classic.appxbundle 2,670,044B v1.0.0.0 + sideload. AppxManifest identity EXACT: AuraFlow.SpoolClub / CN=ABC91DDA-6DE9-42FB-B3E0-40B77E7671B0 / AuraFlow / DisplayName Spool Club / start-url https://spoolclubcars.com/?store=1. runFullTrust capability present (normal PWA host, justification in fill packet).
- Store-mode audit: race playable end-to-end (perfect launch, photo finish 13.13s), 0 external payment links visible. FOUND+FIXED v146: Clubhouse Store + Join Crew section shells/prices were visible in store mode (links hidden, headings/$5/$12 text shown) — now sections+nav hidden, live verified. Privacy/terms 200.
- Remaining: Partner Center draft fill (packages, listing, screenshots, pricing Free, age rating) — needs live browser + possible code from Queston; Windows install/controller playtest cannot run on Linux VM (sideload package ready for his laptop); final submit = Queston click.

## Partner Center draft FILLED — Dec 14, 2026 20:52 MST
All sections Complete, Submit button enabled, NOT submitted. Pricing Free/238 markets; Properties Games Racing+flying+Simulation; Packages both Validated (runFullTrust warning, justification entered); Listing complete, 6 screenshots thumbnails render; Age rating honest simulated-gambling YES -> ESRB Everyone, PEGI 3, Microsoft 3+, BUT ACB R18, GAMR 16, PCBP 12, DGSC PG15. Xbox Creators not started (optional). Decision owed: submit as-is vs hide Challenge/confidence-call in ?store=1 and re-answer rating No for clean ratings.

## v147 clean-rating build — Dec 14, 2026 ~20:56 MST
Decision (Queston: smartest): hide simulated-gambling mechanic in Store build only.
- index.html STORE_MODE gates: Confidence Call button/settlement/copy, Challenge mode button/panel/entry/settlement — all absent ?store=1, web unchanged. SW spoolclub-v147. diag/test-store-v147.js ALL PASS (+v142 gate).
- Headless verified: store mode conf/challenge/risk/stake all false, 0 page errors, race stages/burnout works; web mode all true.
- Age rating re-answer: simulated gambling NO (mechanic absent in Store build). Cert notes updated in listing packet.
- Store logos/poster in marketing/store-logos/: logo 300/150/71, wide 620x300+310x150, hero 1920x1080, poster 720x1080, boxart 1080x1080 — eyeballed, twin-turbo icon + R34 art.
- Next (parent/browser): upload logos, redo IARC with simulated gambling NO, verify clean ratings, submit.
