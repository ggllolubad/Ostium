'use strict';
// Patient Hunter (redrawn 2026-12-22, new place). A hide of boards in the fork of a great oak, half a moon over the wood. He sits on the bough with his feet on the boards, the bow spanned and loaded across his lap, one hand at the lever, one under the fore-end, his head up -> he is looking out at the left -> there, between the far trunks, three of them come on through the mist and do not know he is there.
// Nothing moves on him. 3D: he faces left; the bow lies level before his belly. Layers: wood, moon -> foes, mist -> oak, boards -> lantern -> him, bow.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X1 = require('../parts_x1'), U = require('../parts_du2'), Y = require('../parts_x2'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_patient_hunter', { land: [600, 420] }), lit = '#c4d8e4', s = 0.86, W = Q6.oakHide(C);
  // the three in the mist, each with its weapon, solid, the moon on their edges
  for (const [x, y, k, w, sd] of [[86, 512, 0.34, 'axe', 3], [196, 496, 0.28, 'spear', 6], [292, 488, 0.24, 'axe', 9]]) { const M = Y.foe(C, [[x, y], [x, y - 110 * k], [x + 2 * k, y - 220 * k], [x + 8 * k, y - 310 * k], [x + 14 * k, y - 368 * k]], k, 1, { L: [330, 60], lit: '#a8c0cc', eyes: 'open', seed: sd, rimW: 1 + 5 * k, folds: 3, glow: 0.3, alw: 1 + 5 * k }), P = (a, b) => [x + a * k, y - b * k]; M.arm(P(-58, 296), P(-120, 210), P(-86, 150), 'fist');
    if (w === 'spear') { M.arm(P(60, 296), P(124, 214), P(150, 292), null); X1.line(C, [P(146, 10), P(156, 560)], 13 * k + 1.8, '#070a0c'); X1.line(C, [P(146, 10), P(156, 560)], 7 * k + 0.6, '#6a5c48'); C.raw(`<path d="M${P(138, 556).map(f)}L${P(157, 660).map(f)}L${P(176, 556).map(f)}Z" fill="#c8d4d8" stroke="#070a0c" stroke-width="${f(1 + 5 * k)}"/>`); M.grip(P(150, 292), -88); } else M.axe(P(60, 296), P(134, 216), P(150, 318), -78, 126 * k, 70 * k, 1, 60 * k); }
  C.raw('<rect x="-10" y="470" width="470" height="80" fill="#5c7884" opacity="0.32" filter="url(#soft2)"/>'); W.front();
  // his seat: a sawn round of the oak stood on the boards
  { const x = 800, y = 398, w = 74, b = 540; G.soft(C, x, b, 100, 10, 0.8); X1.body(C, K.smooth([[x - w, y + 6], [x - w - 4, y + 70], [x - w - 8, b], [x, b + 12], [x + w + 8, b], [x + w + 4, y + 70], [x + w, y + 6]], true, 0.35), { col: '#4a4236', dark: '#0a0a0a', lite: lit, w: 5.5, r: 16, sh: [10, 6] }); for (let i = 0; i < 12; i++) X1.line(C, [[x - w + 10 + i * 12.6, y + 24], [x - w + 7 + i * 13, y + 80], [x - w + 5 + i * 13.4, b]], 2.6, i % 3 ? '#0e0e0c' : '#8a9088', 0.6); C.raw(`<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="15" fill="#7c6c54" stroke="${INK}" stroke-width="5"/><ellipse cx="${x}" cy="${y + 4}" rx="${w * 0.6}" ry="8.5" fill="none" stroke="#2a2218" stroke-width="2"/>`); }
  const o = { at: [796, 372], scale: s, mirror: true, skip: [1], lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: -2, head: -4 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [668, 520], f: [628, 512] } });
  for (const [x, y] of [[660, 536], [620, 526]]) G.soft(C, x, y, 40, 6, 0.8);
  G.bowman(C, F.pose, o, { deg: 2, hold: [806, 330], over: false, state: 'loaded', cant: 40, span: 1.12, head: 'heavy', vane: '#f0e4c0', gn: 1.0, gf: 2.2 }).put();
  void A; void V; return C.svg();
};
