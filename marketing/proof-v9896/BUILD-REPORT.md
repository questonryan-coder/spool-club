# v9896 — BUILD REPORT

**Scope (commit ac82407d):** card ET corrections to crew-measured values (Maglev Needle 13.5→7.82, Volt Kart 10.9→11.38); green-light wait seeded from the race seed (4350–4750ms band, same wait for the PB ghost); how-to line added.

**Evidence (proof-v9896/evidence.json):** same seed → same green delay, matching prediction and in band (seed 41 → 4383ms; seed 400 → 4530ms, differs as required); ghost finish ET 11.378 vs PB 11.5, aligned; cards render 7.82 and 11.38 as selected. Captures: card-maglevneedle-portrait.png, card-voltkart-portrait.png, ghost-finish-portrait.png.

## Ship log

Commit ac82407d pushed to BOTH branches (origin/v9845-characters + origin/master at ac82407d); GitHub Pages build for ac82407d reported `built`. Live byte-verification via curl against www.spoolclubcars.com: **md5 MATCH 3/3 — index.html (0c719a72…), sw.js (5c12b9da…), arcade-pack.js (65ab3b56…)**; live sw.js serves CACHE `spoolclub-v9896`. The owner's phone on the live build remains the final verdict.
