# Spool Club — Package Weight Audit (v9848, AAA Phase 2 Pass 6)

Measured Dec 18, 2026 against the shipped tree and the itch package built from it.

## The three numbers, reconciled

| Measure | Size | What it is |
|---|---|---|
| **Download** (itch zip, compressed) | **70,035,447 B ≈ 70.0 MB** | What a player actually downloads. The "~70 MB" story is this number — and it is **true**. |
| **Install** (zip, uncompressed) | 72,588,362 B ≈ 72.6 MB | What lands on disk from the 602-entry package. |
| **Repo art library** (`art/` in the repo) | 101,829,108 B ≈ 101.8 MB (805 files) | The source library — **not all of it ships**. |

The AAA audit's "art is 99 MB against the ~70 MB story" conflated the repo library with the shipped package. The shipped set is a subset of the library (the service worker also deliberately does **not** precache `cycles.js` or scene art — the v7461 lean-precache decision — so first-load install bandwidth is code + logo + audio clips only; art runtime-caches on first use).

Root code (JS + HTML at repo root): 2,384,741 B. Audio directory: ≈0.98 MB.

## Biggest payload files (in the shipped package)

| File | Bytes |
|---|---|
| `attract.mp4` | 6,744,616 |
| `art/kong-victory-dance.mp4` | 4,163,201 |
| `art/kong-victory-dance.webm` | 2,540,381 |
| `art/kings-victory-groove.wav` | 1,323,044 |
| `cycles.js` | 1,062,352 |

## Findings

1. **No correction needed to the public number.** "~70 MB" describes the download accurately. The store packet's size line was corrected to ~70 MB in Pass 4 on this basis.
2. **Named reduction candidates (not applied in v9848):** the victory dance ships in two formats (mp4 + webm, 6.7 MB combined) — if only one is ever served, dropping the other is the single biggest safe saving; the victory-groove WAV is uncompressed (1.3 MB) where a lossless-equivalent encode would shrink it. Both touch locked celebration assets, so they wait for a deliberate media pass rather than a ship-day re-encode.
3. **Repo hygiene is a separate number.** The 101.8 MB art library includes staging/proof material that never ships; it is a repo-weight fact, not a player-facing one, and is reported here so the two never get conflated again.
