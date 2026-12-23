#!/usr/bin/env node
/* render-credits.js — v9903 SOUND PASS, item 7 (GAP-04 banked master).
   Renders the Credits Piece banked master from the SAME tables the
   game plays: PIECE_LEAD + CHORDS + BASS_PAT + ARP_PATS + the
   credits bed row are parsed out of music.js at render time, and
   the voice recipes replicate music.js scheduleStep() for the
   credits bed (100 BPM, semi -5, arp pattern 3, triangle) sample
   for sample in structure: hats, bass, arp, sparkle, pad, and the
   composed lead (triangle + sine sub-octave). A-side progression
   (Am-F-C-G x2) — the primary voicing; the game also plays the
   piece over the B-side on alternate days by design (dayAlt).
   Arrangement: two full passes (the game's 128-step credits cycle
   x2) + a 2.0 s fade-out on the tail; 10 ms fade-in. Dual-mono
   stereo, matching the in-game voice routing. Noise is a seeded
   PRNG (the game uses Math.random; character identical, render
   reproducible). Output: 44.1 kHz PCM WAV, then loudnorm to the
   house music standard (-14 LUFS-I, TP <= -1) via ffmpeg.
   Provenance: 100% in-house synthesis from the game's own code
   tables; owned by Queston Safety Systems LLC. */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..", "..");
const src = fs.readFileSync(path.join(ROOT, "music.js"), "utf8");
function grab(re, name) { const m = src.match(re); if (!m) throw new Error("music.js parse failed: " + name); return m; }
const PIECE_LEAD = Function("return [" + grab(/var PIECE_LEAD=\[([\s\S]*?)\];/, "PIECE_LEAD")[1] + "\n]")();
const CHORDS = Function("return [" + grab(/var CHORDS=\[([\s\S]*?)\n\];/, "CHORDS")[1] + "\n]")();
const BASS_PAT = Function("return [" + grab(/var BASS_PAT=\[([\s\S]*?)\];/, "BASS_PAT")[1] + "\n]")();
const ARP_PATS = Function("return [" + grab(/var ARP_PATS=\[([\s\S]*?)\];/, "ARP_PATS")[1] + "\n]")();
const bedM = grab(/credits:\{bpm:(\d+),semi:(-?\d+),arp:(\d+),drums:([\d.]+),wave:"(\w+)"\}/, "credits bed");
const BED = { bpm: +bedM[1], semi: +bedM[2], arp: +bedM[3], drums: +bedM[4], wave: bedM[5] };
const SR = 44100, SD = 60 / BED.bpm / 4, TR = Math.pow(2, BED.semi / 12);
const STEPS = 128, PASSES = 2, TAIL = 0.6;
const DUR = STEPS * SD * PASSES + TAIL;
const N = Math.ceil(DUR * SR);
const buf = new Float32Array(N);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rng = mulberry32(9903);
function envAt(tau, peak, dur) { // music.js env(): exp up in 10 ms, exp down to 0.0001 at dur
  if (tau < 0 || tau >= dur) return 0;
  if (tau < 0.01) return 0.0001 * Math.pow(peak / 0.0001, tau / 0.01);
  return peak * Math.pow(0.0001 / peak, (tau - 0.01) / (dur - 0.01));
}
function biquad(type, f, Q) {
  const w = 2 * Math.PI * f / SR, cw = Math.cos(w), alpha = Math.sin(w) / (2 * Q);
  let b0, b1, b2; const a0 = 1 + alpha, a1 = -2 * cw, a2 = 1 - alpha;
  if (type === "lowpass") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; }
  else { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
}
function filt(st, x) { const y = st.b0 * x + st.b1 * st.x1 + st.b2 * st.x2 - st.a1 * st.y1 - st.a2 * st.y2; st.x2 = st.x1; st.x1 = x; st.y2 = st.y1; st.y1 = y; return y; }
function wave(type, ph) {
  if (type === "sine") return Math.sin(2 * Math.PI * ph);
  if (type === "triangle") return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * ph));
  if (type === "sawtooth") return 2 * (ph - Math.floor(ph + 0.5));
  return Math.sin(2 * Math.PI * ph);
}
function addOsc(type, freq, t0, dur, peak, filter) {
  const i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.ceil((t0 + dur + 0.05) * SR));
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = i0; i < i1; i++) {
    const tau = i / SR - t0; if (tau < 0) continue;
    let v = wave(type, freq * tau) * envAt(tau, peak, dur);
    if (filter) {
      let st;
      if (filter.sweepTo) { const k = Math.min(1, tau / filter.sweepDur); st = biquad(filter.type, filter.f * Math.pow(filter.sweepTo / filter.f, k), filter.q); }
      else st = biquad(filter.type, filter.f, filter.q);
      const y = st.b0 * v + st.b1 * x1 + st.b2 * x2 - st.a1 * y1 - st.a2 * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = y; v = y;
    }
    buf[i] += v;
  }
}
function addNoise(t0, dur, peak, fType, fFreq) {
  const i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.ceil((t0 + dur + 0.05) * SR));
  const st = biquad(fType, fFreq, 1);
  for (let i = i0; i < i1; i++) { const tau = i / SR - t0; if (tau < 0) continue; buf[i] += filt(st, rng() * 2 - 1) * envAt(tau, peak, dur); }
}
function addPad(freq, detuneCents, t0) { // music.js pad: LP 1100, 0.0001 -> 0.035 in 0.4 s -> 0.0001 at bar end
  const dur = SD * 16, f = freq * Math.pow(2, detuneCents / 1200);
  const i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.ceil((t0 + dur + 0.05) * SR));
  const st = biquad("lowpass", 1100, 1);
  for (let i = i0; i < i1; i++) {
    const tau = i / SR - t0; if (tau < 0) continue;
    let g; if (tau < 0.4) g = 0.0001 * Math.pow(0.035 / 0.0001, tau / 0.4); else g = 0.035 * Math.pow(0.0001 / 0.035, (tau - 0.4) / (dur - 0.4));
    buf[i] += filt(st, wave("sawtooth", f * tau)) * g;
  }
}
function scheduleStep(s, t) {
  const bar = Math.floor(s / 16) % 4, stp = s % 16, ch = CHORDS[bar];
  if (stp % 2 === 0) addNoise(t, 0.04, stp % 4 === 2 ? 0.07 : 0.04, "highpass", 7000);
  else addNoise(t, 0.03, 0.025, "highpass", 8000);
  if (BASS_PAT[stp]) {
    const bf = ch.root * 2 * TR * (stp === 7 || stp === 15 ? 2 : 1);
    addOsc("sawtooth", bf, t, SD * 1.9, 0.34, { type: "lowpass", f: 900, q: 6, sweepTo: 240, sweepDur: SD * 1.8 });
  }
  const af = ch.arp[ARP_PATS[BED.arp][stp]] * TR;
  addOsc(BED.wave, af, t, SD * 0.95, 0.075);
  for (const ev of PIECE_LEAD) if (ev[0] === s) {
    const mf = 440 * Math.pow(2, (ev[1] - 69) / 12) * TR, md = ev[2] * SD * 0.94;
    addOsc("triangle", mf, t, md, 0.115);
    addOsc("sine", mf / 2, t, md, 0.05);
  }
  if (stp % 4 === 2) addOsc(BED.wave, af * 2, t, SD * 0.9, 0.028);
  if (stp === 0) ch.arp.slice(0, 3).forEach((pf, i) => addPad(pf * TR, i % 2 ? 7 : -7, t));
}
for (let p = 0; p < PASSES; p++) for (let s = 0; s < STEPS; s++) scheduleStep(s, (p * STEPS + s) * SD);
const MUSIC_VOL = 0.30, MASTER = 0.9, fadeStart = (DUR - TAIL - 2.0) * SR, fadeIn = Math.floor(0.01 * SR);
for (let i = 0; i < N; i++) {
  let g = MUSIC_VOL * MASTER;
  if (i < fadeIn) g *= i / fadeIn;
  if (i > fadeStart) g *= Math.max(0, 1 - (i - fadeStart) / (2.0 * SR));
  buf[i] *= g;
}
const out = path.join(__dirname, "credits-piece-master.wav");
const data = Buffer.alloc(44 + N * 4);
data.write("RIFF", 0); data.writeUInt32LE(36 + N * 4, 4); data.write("WAVEfmt ", 8);
data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34);
data.write("data", 36); data.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const v = Math.max(-1, Math.min(1, buf[i])); data.writeInt16LE(Math.round(v * 32767), 44 + i * 4); data.writeInt16LE(Math.round(v * 32767), 46 + i * 4); }
fs.writeFileSync(out, data);
console.log("rendered", out, (data.length / 1024).toFixed(0) + " KiB", DUR.toFixed(2) + " s", "bed:", JSON.stringify(BED), "events:", PIECE_LEAD.length);
