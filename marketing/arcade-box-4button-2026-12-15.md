# Spool Club 4-button arcade box — Dec 15, 2026

Owner: "Design the arcade box buttons, 4 right?" Confirmed panel:

```
 LEFT                MIDDLE        RIGHT
 [▲] blue SELECT     (START)       ( SHIFT ) amber convex big
 [▼] blue SELECT     small         (NITROUS) red convex big
```
START is cabinet furniture, not a 5th gameplay button.

## Mapping every device
- Phone: ▲▼ left / swipe = SELECT car/rival/menu; SHIFT+NITROUS big right thumbs;
  START = stage/rematch tap.
- Laptop: ↑↓ SELECT, Space or Shift key = SHIFT, N or → = NITROUS, Enter = START.
- Controller: d-pad ↑↓ SELECT, A = SHIFT, B/X = NITROUS, Start = START.
  (Wheel paddles/throttle remain bonus aliases in racefs.)
- TV/Xbox: same controller map + gold focus ring; itch/Microsoft inherit web panel.

## Implemented this pass
- Fixed conflict: ArrowUp was SHIFT and Shift-key was NITROUS (v156 two-button).
  Now ▲▼ never race; Space/Shift = amber SHIFT; N/→ = red NITROUS (index + racefs).
- SHIFT button now amber convex (radial, inset shadow, press-down travel),
  NITROUS red convex; both pill-round, 64px race deck, gold focus-visible ring
  on all buttons/links (laptop/TV focus reads cabinet).
- Aria labels name the panel: "SHIFT — amber arcade button…", "NITROUS — red…".
- Controller Start now stages/rematches when STAGE IT/RACE AGAIN showing,
  else enters fullscreen (was fullscreen only).
- Keys panel label spells the panel map.

## Still owed (rendered/next slice)
- Physical ▲▼ SELECT pair + small START rendered on phone race/menu screens
  (currently swipe/scroll + d-pad focus); panel legend strip on TV/laptop cabinet frame.
- SELECT must cycle car/rival visibly with focus ring, not just scroll.
- Eyeball convex buttons at phone/laptop/TV sizes via parent browser.
