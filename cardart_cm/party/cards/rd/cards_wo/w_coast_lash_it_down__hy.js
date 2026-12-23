'use strict';
// Lash It Down (WB, 2026-12-23). A cliff road in a gale, rain driving flat, the beam of a light-tower going over. The Pursuivant leans back, heels dug in, and hauls a tarred line tight over the load of his small cart -> three bundles already lie fast under theirs -> grass, rain and coat fly, nothing on the cart moves.
// Layers: sky, sea, tower, road -> far side of the cart, bundles, lines, near side -> loose line, him, line through both fists. Anchor: the taut line from the load to his fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), U = require('../parts_du2'), G4 = require('../parts_pv4'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_coast_lash_it_down', { land: [560, 300] }), rim = '#dce8dc'; H.cliffRoad(C, {}); H.gale(C, 70, { seed: 5, op: 0.5 });
  const cart = H.handCart(C, [742, 492], 84, 560, 940, 402, { dir: 1 }); cart.far();
  const T0 = [640, 176]; H.bundle(C, [664, 334], 104, 58, 0, { seed: 5, bands: [-0.42, 0.36] }); H.bundle(C, [862, 334], 90, 58, 0, { seed: 8, col: '#8a7a5c', bands: [-0.3, 0.42] }); H.bundle(C, [752, 236], 112, 54, 0, { seed: 11, col: '#6c7468', bands: [0.46] });
  cart.near();
  for (const [a, b] of [[[620, 392], [622, 372]], [[702, 392], [700, 372]], [[836, 392], [834, 372]], [[900, 392], [902, 372]]]) H.tarLine(C, [a, b], 9);
  // the line he hauls: made fast to the far rail, over the top bundle, down to his fists
  const fN = [380, 276], fF = [444, 252], top = [712, 178]; void T0;
  const s = 0.8, o = { at: [290, 354], scale: s, lit: { dx: 5, dy: 4, rim } }, R0 = U.fit(C, 'pursuivant', { torso: -20, head: 14 }, { at: o.at, scale: s }, { feet: { n: [214, 550], f: [420, 544] } }), an = Math.atan2(fF[1] - fN[1], fF[0] - fN[0]) * 57.3;
  H.tarLine(C, [fN, [330, 330], [230, 430], [130, 500], [96, 560]], 10); for (const [x, y, w] of [[118, 578, 74], [126, 570, 62], [112, 562, 54]]) H.tarLine(C, Array.from({ length: 13 }, (_, i) => [x + Math.cos(i / 12 * 6.2) * w, y + Math.sin(i / 12 * 6.2) * w * 0.24]), 9);
  G.shade(C, 300, 580, 170, 14, 0.7);
  H.tarLine(C, [[fN[0] - 18, fN[1] + 8], fN, fF, [540, 220], [636, 188], [668, 180], top, [742, 184], [762, 206], [768, 250], [769, 300], [769, 346], [769, 392]], 12); 
H.tarLine(C, [[752, 396], [769, 384], [786, 398], [770, 408], [754, 398]], 9);
  const line = () => H.clip(C, 'M-10,-10H482V622H-10Z', () => H.tarLine(C, [[fN[0] - 18, fN[1] + 8], fN, fF, [540, 220], [636, 188]], 12));
  const him = g => G4.man(C, R0.pose, { ...o, ...(g ? {} : { glow: 0, lit: { dx: 0, dy: 0, rim: '#3a2c20' } }) }, { n: { to: fN, hand: 'fist', grip: an, maxBend: 80 }, f: { to: fF, hand: 'fist', grip: an }, mid: h => { h.back('f'); h.card(line); h.hand('f'); h.arm('n'); h.back('n'); h.hand('n'); } }).put();
  him(true);
  const cl = { col: '#54402e', dark: '#140d08', lite: '#c8b090', w: 5, r: 12, sh: [4, 9] }, flap = (q, folds, col = '#54402e') => { H.body(C, H.G0(q, true, 0.7), { ...cl, col }); for (const e of folds) { H.line(C, e, 4, '#140d08', 0.75); H.line(C, e.map(p => [p[0], p[1] - 4]), 2, '#c8b090', 0.45); } };
  flap([[262, 372], [206, 366], [150, 384], [104, 372], [66, 384], [84, 402], [70, 422], [104, 424], [124, 446], [166, 438], [214, 470], [270, 480]], [[[256, 392], [190, 392], [130, 402], [92, 400]], [[256, 424], [200, 418], [150, 428], [116, 432]]]);
  flap([[246, 192], [204, 188], [162, 202], [126, 192], [98, 204], [116, 218], [106, 234], [146, 236], [176, 250], [216, 252], [250, 262]], [[[240, 210], [190, 210], [142, 216]], [[240, 236], [200, 232], [160, 236]]], '#7c6c58');
  him(false);
  H.gale(C, 22, { seed: 9, op: 0.28 }); return C.svg(); };
