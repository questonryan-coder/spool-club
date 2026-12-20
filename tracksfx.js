/* tracksfx.js — Spool Club v9866: THE SOUNDS PASS model.
   Pure factor -> sound-parameter law for the track furniture voices.
   Every cue in this pass is COMPUTED from a live race factor (the
   owner's effects law, Dec 19: a sound with no factor cause does not
   exist). This module holds ONLY the parameter law — no WebAudio, no
   DOM — so the diag suite can assert it in node: silence at zero
   factors, knock energy from impact speed, scrape gain proportional
   to contact force, hum level proportional to the beam factor.
   sfx.js consumes these params for synthesis; index.html feeds the
   factors from the race (the v9864 lateral model's contact event,
   the split boards, the scoreboard results, the v9857 beam factor). */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var TSFX = {
    /* ---- 1. CONE-STRIKE KNOCK -------------------------------------
       Cause: the player's car crosses into the cone row that stands at
       the barrier base (the v9864 lateral model reaches the wall line
       |lat| >= 3.42 m — the cone row stands exactly there), so the
       knock fires ONCE on wall-contact ENTRY. Energy comes from the
       car's road speed at the clip: a cone brushed at parking speed
       ticks; at 60 mph the hollow plastic body cracks. Below 2 mph
       there is no strike worth hearing (silence). */
    CONE_MIN_MPH: 2,
    knock: function (mph) {
      mph = Math.max(0, +mph || 0);
      if (mph < TSFX.CONE_MIN_MPH) return null;              /* no strike, no sound */
      var s = clamp(mph / 60, 0, 1);                          /* 60 mph = full crack */
      return {
        mph: mph,
        bodyHz: 340 - 190 * s,                                /* small cone, high voice; speed loads it down */
        bodyPeak: 0.05 + 0.17 * Math.pow(s, 0.7),             /* tick -> crack */
        bodyDur: 0.055 + 0.05 * s,
        clickHz: 2100 + 900 * s,                              /* the rim tick on top */
        clickPeak: 0.03 + 0.05 * s,
        crackle: s > 0.55 ? (s - 0.55) / 0.45 : 0             /* plastic stress only when hit hard */
      };
    },

    /* ---- 2. GUARD-WALL SCRAPE -------------------------------------
       Cause: sustained wall contact in the lateral model. The scrape
       voice is CONTINUOUS while contact lasts: gain is proportional
       to contact force (the same _sev the damage model banks:
       min(1, |latV|/2 + 0.35)), the band follows road speed (steel
       sings higher the faster it slides). Zero force = zero gain =
       silence, and the voice stops the instant contact stops. */
    scrape: function (sev, mph) {
      sev = clamp(+sev || 0, 0, 1);
      mph = Math.max(0, +mph || 0);
      if (sev <= 0) return { gain: 0, hz: 0, q: 0, mph: mph };
      return {
        gain: 0.015 + 0.115 * sev,                            /* brush whispers, grind roars */
        hz: 700 + 1500 * clamp(mph / 160, 0, 1) + 500 * sev,  /* slide speed + pressure */
        q: 1.1 + 1.3 * sev,
        mph: mph
      };
    },

    /* ---- 3. FLOODLIGHT HUM ----------------------------------------
       Cause: the v9857 beam factor (_beamA, published per frame as
       __effectsFX.beam): beam visibility already scales with scene
       darkness x airborne smoke/dust. The masts' ballast hum (120 Hz
       mains stack) rides that factor: full dark + lit beams = the hum
       at its (still quiet) ceiling; as the beam factor falls the hum
       falls with it; beam 0 = silence. It sits UNDER the mix by law:
       ceiling 0.016 peak at the sfx master input. */
    HUM_CEIL: 0.016,
    hum: function (beam) {
      beam = clamp(+beam || 0, 0, 1.3);
      var n = clamp(beam / 1.15, 0, 1);                       /* _beamA tops out ~1.15 */
      return {
        level: TSFX.HUM_CEIL * n,
        /* 120 Hz stack, each partial weaker — ballast, not a synth pad */
        partials: [ [120, 1.0], [240, 0.55], [360, 0.30], [480, 0.16] ]
      };
    },

    /* ---- 4a. MARKER-BOARD RATTLE ----------------------------------
       Cause: the player crosses a physical split board (330/660/1000)
       at speed — the air pressure wave off the car rattles the board
       in its frame. Below 40 mph there is no pressure worth hearing.
       The finish gantry is steel truss, not a board: no rattle there
       (the caller passes intermediate splits only). */
    RATTLE_MIN_MPH: 40,
    rattle: function (mph) {
      mph = Math.max(0, +mph || 0);
      if (mph < TSFX.RATTLE_MIN_MPH) return null;
      var s = clamp((mph - TSFX.RATTLE_MIN_MPH) / 120, 0, 1);
      return { peak: 0.02 + 0.05 * s, hz: 130 + 60 * s, dur: 0.16 + 0.10 * s, mph: mph };
    },

    /* ---- 4b. SCOREBOARD RELAY CLICK --------------------------------
       Cause: a lane's result actually CHANGES on the top-end boards
       (a new ET/trap speed posts). A relay is a binary device: the
       click is the same clack every time — what varies is only that
       it fires at all. No board change, no click. */
    relay: function (changed) {
      if (!changed) return null;
      return { peak: 0.05, hz: 2900, dur: 0.03 };
    },

    /* ---- 4c. CATCH-NET SHIVER — deliberately voiceless -------------
       There is NO honest factor for the sand-trap catch net: no car
       state in the shipped sim ever reaches the trap (failures pull
       up or pull to the wall; finishers brake in the shutdown). A
       sound with no factor cause does not exist — this stays null
       until a runaway state ships. */
    catchNet: function () { return null; }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = TSFX;
  root.SpoolTrackSfx = TSFX;
})(typeof window !== 'undefined' ? window : globalThis);
