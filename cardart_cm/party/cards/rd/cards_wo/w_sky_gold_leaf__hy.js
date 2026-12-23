'use strict';
// Gold Leaf (WE, 2026-12-23). In the lee of a fallen gilded cornice. Lightning has burnt a branching wound into the Elementalist's forearm, sleeve and skin, and it still crackles -> the Alchemist lays a leaf of beaten gold over it from between his fingers -> where the gold lies the burn is shut, smooth as skin; the rest still spits.
// Close. Anchor: the edge of the gold on the arm. Layers: storm, cornice -> Elementalist -> burn -> gold -> Alchemist -> his hand and the loose end of the leaf.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), V6 = require('../parts_ve6'), Z = require('../parts_al6'), M2 = require('../parts_el2'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_sky_gold_leaf', { land: [560, 360], course: 'lightning' }), lit = '#ffe8b0';
  J.violetStorm(C, { seed: 9, bolts: [[[[560, -10], [584, 40], [560, 96], [590, 150]], 5]] }); J.goldIsle(C, [570, 214], 70, 60, { dim: 0.68, cols: [[-0.5, 44, 11], [0.1, 24, 11, true], [0.55, 50, 11]], seed: 4 });
  J.cornice5(C, {});
  const s = 1.86, m = M2.mage(C, { torso: 2, head: 8 }, { at: [176, 700], scale: s, course: 'lightning', legs: null, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: [668, 436], open: true, spread: 0.3, curl: 0.2, bend: 1, len: 1.38 }, f: { to: [470, 760], grip: 20 } });
  m.draw(); m.eye();
  // his forearm in its own measure: t from elbow to wrist, o across it (+ = under)
  const E = m.el_n, Wr = m.wr_n, l = Math.hypot(Wr[0] - E[0], Wr[1] - E[1]), u = [(Wr[0] - E[0]) / l, (Wr[1] - E[1]) / l], k = s / 1.6, Q = (t, o) => [E[0] + u[0] * l * t - u[1] * o * k, E[1] + u[1] * l * t + u[0] * o * k];
  const arm = [[0.1, -48], [0.18, -44], [0.3, -36], [0.41, -27], [0.55, -24], [0.7, -21], [0.92, -18], [0.9, 20], [0.75, 24], [0.6, 28], [0.45, 34], [0.36, 50], [0.28, 72], [0.12, 60], [0.04, 20]].map(e => Q(...e)), dA = G.PL(arm);
  // the burn: scorched cloth and skin, and the lightning still branching in it
  G.clip(C, dA, () => { C.raw(`<path d="${A.ribD([Q(0.12, 6), Q(0.35, -2), Q(0.6, 4), Q(0.95, 0)], [10, 24, 19, 21, 8], 60, 0.5, 5)}" fill="#0c060a" opacity="0.85" ${G.blur(C, 4)}/>`); C.raw(`<path d="${A.ribD([Q(0.14, 6), Q(0.35, -2), Q(0.6, 4), Q(0.93, 0)], [5, 13, 10, 12, 3], 70, 0.7, 7)}" fill="#5c1c2c" stroke="#1c060c" stroke-width="3"/>`); });
  H.zig(C, [Q(0.1, 10), Q(0.28, -6), Q(0.44, 8), Q(0.6, -6), Q(0.78, 8), Q(0.97, -4)], 9, { seed: 6, br: 9, cols: ['#8c60ff', '#e4d4ff', '#ffffff'], len: 44, amp: 0.2 });
  for (const [t, o, a, L, w] of [[0.8, -20, -70, 78, 5], [0.9, 18, 60, 64, 4], [0.7, 24, 110, 60, 4]]) { const p = Q(t, o), b = a * G.D2; H.zig(C, [p, [p[0] + Math.cos(b) * L * 0.5 + 8, p[1] + Math.sin(b) * L * 0.5], [p[0] + Math.cos(b) * L, p[1] + Math.sin(b) * L]], w, { seed: 11 + L, br: 1, cols: ['#8c60ff', '#e4d4ff', '#ffffff'], len: 26, amp: 0.3 }); }
  // the gold, laid from the elbow on: under it nothing burns
  const lay = [[0.02, -60], [0.2, -60], [0.45, -50], [0.62, -44], [0.655, -12], [0.61, 6], [0.65, 22], [0.6, 50], [0.42, 70], [0.3, 92], [0.1, 80], [0.0, 20]].map(e => Q(...e)), bx = [Math.min(...lay.map(p => p[0])), Math.min(...lay.map(p => p[1])), Math.max(...lay.map(p => p[0])), Math.max(...lay.map(p => p[1]))];
  V6.goldSkin(C, dA, K.smooth(lay, true, 0.5), bx, { z: 60, a: Math.atan2(u[1], u[0]) / G.D2, seed: 4 }); G.clip(C, dA, () => { C.raw(`<path d="${dA}" fill="none" stroke="#3c2008" stroke-width="30" opacity="0.5" transform="translate(-4,-9)" ${G.blur(C, 7)}/>`); });
  // the Alchemist, and the end of the leaf between his fingers
  const p1 = Q(0.86, -92), R = Z.al(C, { torso: 12, head: 10 }, { at: [948, 700], scale: 1.72, mirror: true, ground: false, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: p1, hand: 'pinch', grip: 200 }, f: { to: [812, 520], hand: 'under' } });
  R.put(); J.goldFlap(C, Q(0.6, -22), Q(0.62, 26), [p1[0] - 4, p1[1] + 6], [p1[0] - 34, p1[1] - 22]);
  return C.svg(); void PV; };
