'use strict';
// Borrowed Time (or_borrowed_hours; exhaust set; Chronomancer, Wake). Chain: a great hourglass, taller than she is,
// stands on the floor with most of its sand still in the upper bulb (the hours not yet run) -> she has cracked the
// upper bulb's wall low down, at the sand, and tips the frame toward her by its post -> the sand runs out of the crack
// in a thin stream, not down through the neck but into her cupped hand: hours taken early, to be paid for (an Omen).
// Anchor: the cut-out's traced upper bulb and sand (trace/ex__or_the_turned_glass.json; its punched hole patched in
// trace/ex_fix by t_ex__fix_glass.py). The crack sits on the bulb's traced left wall at the sand; the stream falls from
// it; the far hand is solved under the stream, the near fist onto the left post.
// Layers: glow -> floor -> hourglass -> crack -> her -> stream -> sand in her hand -> grains.
const fs = require('fs');
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D, TR = X.TRX('or_the_turned_glass');
const FIXP = '/home/claude/cardart_cm/trace/ex_fix/or_the_turned_glass.png';
module.exports = () => {
  const C = hy.card('or_borrowed_hours', { land: [700, 300] }); P.inkDefs(C); const r = C.r;
  // the glass: its foot on the floor, leaning toward her a little
  const ip = [331, 1105], cp = [800, 616], a = -7, s = 0.52;
  const IP = q => P.pinAt(ip, cp, a, s, q);
  const crack = IP([166, 428]), postP = IP([72, 640]);
  C.glow(crack[0], crack[1], 300, '#f0d8a0', 0.45);
  // the patched cut-out, lit like the rest
  const b = fs.readFileSync(FIXP), iw = b.readUInt32BE(16), ih = b.readUInt32BE(20);
  C.def(`<image id="tgfix" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${iw}" height="${ih}"/>`);
  K.lit(C, () => C.raw(`<g transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${a}) scale(${s}) translate(${-ip[0]},${-ip[1]})" filter="url(#fig)"><use href="#tgfix"/></g>`));
  // the bulbs' glass, made to read on a dark card: a pale tint over each traced bulb, its inked wall, a long catch-light
  for (const k of ['up', 'lo']) { const pg = TR.regions[k].map(IP);
    C.raw(`<path d="${D(pg, true)}" fill="#d8e8dc" opacity="0.16"/><path d="${D(pg, true)}" fill="none" stroke="#1a1410" stroke-width="3.2" stroke-linejoin="round" opacity="0.85"/>`);
    const xs = pg.map(q => q[0]), ys = pg.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, hw = (Math.max(...xs) - Math.min(...xs)) / 2, hh = (Math.max(...ys) - Math.min(...ys)) / 2;
    C.raw(`<path d="M${f(cx + hw * 0.55)},${f(cy - hh * 0.55)} Q${f(cx + hw * 0.78)},${f(cy)} ${f(cx + hw * 0.6)},${f(cy + hh * 0.45)}" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>`); }
  // the crack in the bulb's wall: a star of fine lines in the glass from the hole the sand runs out of
  let cr = ''; for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2 + 0.4, L = 14 + r() * 22; cr += `M${f(crack[0])},${f(crack[1])}l${f(Math.cos(t) * L)},${f(Math.sin(t) * L)}`; }
  C.raw(`<path d="${cr}" stroke="#f4f8f0" stroke-width="1.6" fill="none" opacity="0.85"/><path d="${D(CK.blob(r, crack, 5, 7, 0.4), true)}" fill="#1a1410" stroke="#0c0806" stroke-width="1.4"/>`);
  // her: the near fist on the left post, the far hand cupped under the stream
  const at = [430, 640], sc = 1.42, o = { at, scale: sc, hide: ['staff', 'hourglass', 'robe_front'] };
  const catchP = [crack[0] - 18, crack[1] + 175];
  let pose = { torso: 6, head: 14 };
  pose = X.reach2('oracle_chronomancer', pose, o, 'n', postP, { ua: [-170, 60], fa: [-150, 150] }).pose;
  pose = X.reach2('oracle_chronomancer', pose, o, 'f', catchP, { ua: [-170, 60], fa: [-150, 150] }).pose;
  const R = X.fig(C, 'oracle_chronomancer', pose, o);
  R.draw();
  const hf = R.fist('f'), hb = R.bbox('hand_f');
  // the sand: a thin run leaving the crack, falling into her hand, heaped in the palm with grains bouncing off
  const land = [hf[0] + 2, hb[1] + 2];
  X.sift(C, crack, land, { w0: 5, w1: 13, n: 160, col: '#ecd49a', dark: '#8a7044' });
  const heap = [[land[0] - 26, land[1] + 6], [land[0] - 14, land[1] - 8], [land[0], land[1] - 14], [land[0] + 14, land[1] - 8], [land[0] + 26, land[1] + 6]];
  C.raw(`<path d="${D(heap, false)}Z" fill="#d8bc80" stroke="#4a3418" stroke-width="2.2" stroke-linejoin="round"/><path d="M${f(land[0] - 14)},${f(land[1] - 6)}Q${f(land[0])},${f(land[1] - 14)} ${f(land[0] + 12)},${f(land[1] - 6)}" stroke="#f6e6b8" stroke-width="2" fill="none"/>`);
  for (let i = 0; i < 18; i++) { const q = [land[0] + (r() - 0.5) * 70, land[1] + 4 + r() * 50]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.2 + r() * 1.4)}" fill="#e2c88e"/>`); }
  C.glow(land[0], land[1], 70, '#f0d8a0', 0.4);
  console.error('  borrowed hours: crack', crack.map(Math.round), 'post', postP.map(Math.round), 'fist_n', R.fist('n').map(Math.round), 'hand_f', hf.map(Math.round), JSON.stringify(pose));
  C._R = R; return C.svg();
};
