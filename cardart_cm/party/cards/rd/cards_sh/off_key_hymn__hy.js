'use strict';
// Off-Key Hymn (SA, 2026-12-22). The singers' loft of a village church, morning. The Billman, helmet on, holds a hymn sheet out in both hands, throws his head back and bawls -> the crow that sat on the roof beam is off through the window, feathers flying, dust comes down, the candle ends on the rail lean away from him -> the Elementalist beside him is bent over laughing, one hand on his belly, the other holding on to the rail.
// Half figures over the rail. Layers: loft, window -> crow -> Elementalist, his face -> Billman, his mouth -> sheet, fists -> rail, candles, the hand on it -> feathers, dust.
const K = require('../r2kit'), BM = require('../parts_bm'), M2 = require('../parts_el2'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('off_key_hymn', { land: [500, 260] }), c = G.singersLoft(C), lit = '#fff0c8', r = G.rng(8);
  G.crowOff(C, [640, 236], 1.12, 1, 24);
  const m = M2.mage(C, { torso: 6, head: -16 }, { at: [890, 566], scale: 1.12, mirror: true, legs: null, bag: false, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [836, 456], open: true, bend: 1, spread: 0.3, curl: 0.3 }, f: { to: [752, 520], grip: 0 } });
  m.draw(); m.top('n'); G.laughFace(C, [785, 285], [780, 320], 1);
  const P = BM.man(C, { at: [262, 566], scale: 1.12, noBill: true, pose: { torso: -4, head: -16 }, n: [414, 428], f: [476, 408], lit, dx: -5 }); P.put();
  G.bawl(C, [313, 269], 1, -16);
  const q = [[414, 246], [512, 266], [502, 438], [400, 428]]; G.hymnSheet(C, q); G.thumbOver(C, [412, 436], [440, 398], 17);
  G.clip(C, G.PL([[300, 200], [512, 200], [506, 470], [300, 470]]), () => G.clampHand(C, [507, 372], 182, 0.62, { col: '#4a3424', lite: '#c89c6c' }));
  const y = c.rail(); G.clampHand(C, [752, y + 3], 92, 0.74, { col: '#8a6c58', dark: '#2c1a12', lite: '#d8b898', bare: true });
  G.tallow(C, [576, y + 6], 30, 26); G.tallow(C, [628, y + 6], 22, 22);
  for (const [x, yy, a, l] of [[560, 300, 30, 26], [604, 356, -50, 22], [520, 190, 70, 20], [676, 330, 10, 18]]) G.feather(C, [x, yy], a, l);
  for (let i = 0; i < 70; i++) { const x = 380 + r() * 320, yy = 160 + Math.pow(r(), 1.5) * 190; C.raw(`<circle cx="${x}" cy="${yy}" r="${0.8 + r() * 1.8}" fill="${i % 3 ? '#6c543a' : '#fff4d8'}" opacity="${0.4 + r() * 0.4}"/>`); }
  return C.svg(); };
