'use strict';
// Gold Leaf (WE, 2026-12-23). In the lee of a fallen gilded cornice. Lightning has burnt a branching wound into the Elementalist's forearm, sleeve and skin, and it still crackles -> the Alchemist lays a leaf of beaten gold over it from between his fingers -> where the gold lies the burn is shut, smooth as skin; the rest still spits.
// Close. Anchor: the edge of the gold on the arm. Layers: storm, cornice -> Elementalist -> burn -> gold -> Alchemist -> his hand and the loose end of the leaf.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), V6 = require('../parts_ve6'), Z = require('../parts_al6'), M2 = require('../parts_el2'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_sky_gold_leaf', { land: [560, 360], course: 'lightning' }), lit = '#ffe8b0';
  J.violetStorm(C, { seed: 9, bolts: [[[[560, -10], [584, 40], [560, 96], [590, 150]], 5]] }); J.goldIsle(C, [570, 214], 70, 60, { dim: 0.68, cols: [[-0.5, 44, 11], [0.1, 24, 11, true], [0.55, 50, 11]], seed: 4 });
  J.cornice5(C, {});
  const s = 1.86, m = M2.mage(C, { torso: 4, head: 8 }, { at: [186, 700], scale: s, course: 'lightning', legs: null, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: [676, 498], open: true, spread: 0.3, curl: 0.2, bend: 1, len: 1.38 }, f: { to: [470, 760], grip: 20 } });
  m.draw(); m.eye();
  // his forearm in its own measure: t from elbow to wrist, o across it (+ = under)
  const E = m.el_n, Wr = m.wr_n, l = Math.hypot(Wr[0] - E[0], Wr[1] - E[1]), u = [(Wr[0] - E[0]) / l, (Wr[1] - E[1]) / l], k = s / 1.6, Q = (t, o) => [E[0] + u[0] * l * t - u[1] * o * k, E[1] + u[1] * l * t + u[0] * o * k];
  const arm = [[0.1, -48], [0.18, -44], [0.3, -36], [0.41, -27], [0.55, -24], [0.7, -21], [1.02, -17], [1.02, 19], [0.75, 24], [0.6, 28], [0.45, 34], [0.36, 50], [0.28, 72], [0.12, 60], [0.04, 20]].map(e => Q(...e)), dA = G.PL(arm);
  // the burn: scorched cloth and skin, and the lightning still branching in it
  G.clip(C, dA, () => { C.raw(`<path d="${dA}" fill="#2a1a1c" opacity="0.5"/><path d="${A.ribD([Q(0.12, 6), Q(0.35, -2), Q(0.6, 4), Q(0.9, 0)], [10, 24, 19, 17, 1], 60, 0.5, 5)}" fill="#0c060a" opacity="0.85" ${G.blur(C, 4)}/>`); C.raw(`<path d="${A.ribD([Q(0.14, 6), Q(0.35, -2), Q(0.6, 4), Q(0.88, 0)], [5, 13, 10, 9, 0.5], 70, 0.7, 7)}" fill="#5c1c2c" stroke="#1c060c" stroke-width="3"/>`); });
  H.zig(C, [Q(0.3, 10), Q(0.44, -4), Q(0.56, 8), Q(0.68, -6), Q(0.82, 7), Q(1.0, -4)], 11, { seed: 6, tap: true, br: 9, glow: 0.4, cols: ['#8c60ff', '#e4d4ff', '#ffffff'], len: 44, amp: 0.2 });
  for (const [t, o, a, L, w] of [[0.86, -18, -60, 60, 5], [0.84, 20, 74, 74, 5], [0.66, 26, 112, 70, 4]]) { const p = Q(t, o), b = a * G.D2; H.zig(C, [p, [p[0] + Math.cos(b) * L * 0.5 + 8, p[1] + Math.sin(b) * L * 0.5], [p[0] + Math.cos(b) * L, p[1] + Math.sin(b) * L]], w * 1.3, { seed: 11 + L, tap: true, br: 1, glow: 0.5, cols: ['#8c60ff', '#e4d4ff', '#ffffff'], len: 26, amp: 0.3 }); }
  // the gold, laid from the elbow on: under it nothing burns
  const lay = [[0.02, -60], [0.2, -60], [0.36, -50], [0.5, -44], [0.535, -14], [0.49, 4], [0.53, 20], [0.48, 50], [0.38, 74], [0.3, 92], [0.1, 80], [0.0, 20]].map(e => Q(...e)), bx = [Math.min(...lay.map(p => p[0])), Math.min(...lay.map(p => p[1])), Math.max(...lay.map(p => p[0])), Math.max(...lay.map(p => p[1]))];
  V6.goldSkin(C, dA, K.smooth(lay, true, 0.5), bx, { z: 118, a: Math.atan2(u[1], u[0]) / G.D2, seed: 4 }); G.clip(C, dA, () => { C.raw(`<path d="${dA}" fill="none" stroke="#3c2008" stroke-width="30" opacity="0.5" transform="translate(-4,-9)" ${G.blur(C, 7)}/>`); });
  // the Alchemist, and the end of the leaf between his fingers
  const p1 = Q(0.66, -92), R = Z.al(C, { torso: 12, head: 10 }, { at: [1000, 700], scale: 1.72, mirror: true, ground: false, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: p1, hand: 'pinch', grip: 200, held: () => J.goldFlap(C, Q(0.48, -23), Q(0.5, 26), [p1[0] + 6, p1[1] - 12], [p1[0] - 26, p1[1] - 30]) }, f: { to: [880, 520], hand: 'under', front: true, held: () => A.leafBook(C, [862, 512], -6, 1.25) } });
  R.put();
  return C.svg(); void PV; };
