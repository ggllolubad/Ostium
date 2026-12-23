'use strict';
// Off-Key Hymn (SA, 2026-12-22). The singers' loft of a village church, morning. The Billman, helmet on, holds a hymn sheet out in both hands, throws his head back and bawls -> the crow that sat on the roof beam is off through the window, feathers flying, dust comes down, the candle ends on the rail lean away from him -> the Elementalist beside him is bent over laughing, one hand on his belly, the other holding on to the rail.
// Half figures over the rail. Layers: loft, window -> crow -> Elementalist, his face -> Billman, his mouth -> sheet, fists -> rail, candles, the hand on it -> feathers, dust.
const K = require('../r2kit'), BM = require('../parts_bm'), M2 = require('../parts_el2'), G = require('../parts_sh1'), PV6 = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('off_key_hymn', { land: [500, 260] }), c = G.singersLoft(C), lit = '#fff0c8', r = G.rng(8);
  G.crowOff(C, [640, 236], 1.12, 1, 24);
  const m = M2.mage(C, { torso: 6, head: -16 }, { at: [890, 566], scale: 1.12, mirror: true, legs: null, bag: false, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [836, 456], open: true, bend: 1, spread: 0.3, curl: 0.3 }, f: { to: [752, 520], grip: 0 } });
  m.draw(); m.top('n'); G.laughFace(C, [785, 285], [780, 320], 1);
  const P = BM.man(C, { at: [262, 566], scale: 1.12, noBill: true, pose: { torso: -4, head: -16 }, n: [414, 428], f: [476, 408], lit, dx: -5 }); P.put();
  G.bawl(C, [313, 269], 1, -16);
  const q = [[424, 262], [500, 240], [494, 444], [416, 416]]; G.hymnSheet(C, q); G.thumbOver(C, [418, 430], [446, 392], 17);
  G.clampHand(C, [498, 366], 182, 0.62, { col: '#4a3424', lite: '#c89c6c' });
  const y = c.rail(); G.clampHand(C, [752, y + 3], 92, 0.74, { col: '#8a6c58', dark: '#2c1a12', lite: '#d8b898', bare: true });
  G.tallow(C, [576, y + 6], 30, 26, false); PV6.halo(C, [586, 398], 60, 0.5, '#ffc060'); G.tallow(C, [628, y + 6], 22, 22, false);
  // their flames, solid: orange, a yellow body, a pale core at the wick, all blown over to the right
  for (const [x, yy, k] of [[576, y - 26, 1.15], [628, y - 18, 0.95]]) { const F = (z, c) => C.raw(`<path d="${K.smooth([[-7, 0], [-9, -8], [-3, -18], [8, -26], [26, -34], [19, -20], [12, -8], [6, 1]].map(([a, b]) => [x + a * k * z + (1 - z) * 2, yy - 3 + b * k * z - (1 - z) * 2]), true, 0.8)}" fill="${c}"/>`); C.raw(`<path d="M${x},${yy + 2}l2,-8" stroke="#160c06" stroke-width="3.6" stroke-linecap="round"/>`); F(1.16, '#a83c0c'); F(1, '#f07a1c'); F(0.66, '#ffb83c'); F(0.36, '#fff4c4'); C.raw(`<path d="M${x},${yy + 2}l2,-8" stroke="#160c06" stroke-width="2.6" stroke-linecap="round"/>`); }
  for (const [x, yy, a, l] of [[560, 300, 30, 26], [604, 356, -50, 22], [520, 190, 70, 20], [676, 330, 10, 18]]) G.feather(C, [x, yy], a, l);
  for (let i = 0; i < 70; i++) { const x = 380 + r() * 320, yy = 160 + Math.pow(r(), 1.5) * 190; C.raw(`<circle cx="${x}" cy="${yy}" r="${0.8 + r() * 1.8}" fill="${i % 3 ? '#6c543a' : '#fff4d8'}" opacity="${0.4 + r() * 0.4}"/>`); }
  return C.svg(); };
