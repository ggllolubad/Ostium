'use strict';
// Patient Hunter (redrawn 2026-12-22; staged on the ground 2026-12-23). The foot of a great oak at the edge of a glade, half a moon over the wood. He sits on a sawn stump in its shade, the bow spanned and loaded across his lap, one hand at the lever, one under the fore-end, his head up -> he is looking out at the left -> there, across the moonlit floor of the wood, three of them come on, one tall with a spear, one with an axe, one bent low over the trail, and do not know he is there.
// Nothing moves on him. 3D: he faces left; the bow lies level before his belly. Layers: wood, moon -> floor -> foes, grass -> oak, its roots -> stump -> him, bow -> grass at his feet.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X1 = require('../parts_x1'), U = require('../parts_du2'), Y = require('../parts_x2'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_patient_hunter', { land: [600, 420] }), lit = '#c4d8e4', s = 0.86, W = PR.oakFoot().oakHide(C), foes = [[84, 520, 0.37, 'axe', 3, 1], [206, 496, 0.35, 'spear', 6, 1], [318, 484, 0.27, 'low', 9, 1]], FL = PR.woodFloor(C, 432, { feet: foes.map(q => [q[0], q[1], q[2] * 2.3]) });
  // the three in the mist, each with its weapon, solid, the moon on their edges
  for (const [x, y, k, w, sd] of foes) { const P = (a, b) => [x + a * k, y - b * k], low = w === 'low', M = Y.foe(C, low ? [P(-30, 0), P(-32, 100), P(-22, 196), P(16, 262), P(60, 292)] : [P(0, 0), P(0, 110), P(2, 220), P(8, 310), P(14, 368)], k, 1, { L: [330, 60], lit: '#a8c0cc', eyes: 'open', seed: sd, head: low ? 16 : 0, rimW: 1 + 5 * k, folds: 3, glow: 0.3, alw: 1 + 5 * k });
    if (w === 'spear') { M.arm(P(60, 296), P(124, 214), P(150, 292), null); X1.line(C, [P(146, 4), P(156, 560)], 13 * k + 1.8, '#070a0c'); X1.line(C, [P(146, 4), P(156, 560)], 7 * k + 0.6, '#6a5c48'); C.raw(`<path d="M${P(138, 556).map(f)}L${P(157, 660).map(f)}L${P(176, 556).map(f)}Z" fill="#c8d4d8" stroke="#070a0c" stroke-width="${f(1 + 5 * k)}"/>`); M.grip(P(150, 292), -88); }
    else if (w === 'axe') { M.arm(P(-58, 296), P(-120, 210), P(-86, 150), 'fist'); M.axe(P(60, 296), P(134, 216), P(150, 318), -78, 126 * k, 70 * k, 1, 60 * k); }
    else M.arm(P(44, 226), P(70, 130), P(132, 74), 'open'); }   // this one reads the trail, a hand out over the ground
  C.raw('<rect x="-10" y="470" width="470" height="70" fill="#5c7884" opacity="0.2" filter="url(#soft2)"/>'); FL.grass(); PR.rootFlare(C, 1066, 548, 96); W.front();
  PR.stump(C, [800, 402], 74, 150);
  const o = { at: [796, 372], scale: s, mirror: true, skip: [1], lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: -2, head: -4 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [668, 520], f: [628, 512] } });
  for (const [x, y] of [[660, 536], [620, 526]]) G.soft(C, x, y, 40, 6, 0.8);
  G.bowman(C, F.pose, o, { deg: 2, hold: [806, 330], over: false, state: 'loaded', cant: 40, span: 1.12, head: 'heavy', vane: '#f0e4c0', gn: 1.0, gf: 2.2 }).put();
  for (const [x, y, k] of [[592, 546, 1], [640, 556, 1.2], [700, 552, 0.9], [560, 560, 1.1], [900, 572, 1.2]]) Q6.tuft(C, [x, y], k, { n: 7, dark: '#080d0e', lit: '#6c8484', seed: x });
  void A; void V; void K; void INK; return C.svg();
};
