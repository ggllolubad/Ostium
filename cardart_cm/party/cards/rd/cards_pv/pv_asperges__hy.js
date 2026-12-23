'use strict';
// Asperges (urgent batch 2026-12-22). Nightfall at a chapel's west door, close. On the step he has just snapped the sprinkler down -> a loose scatter of round drops is in the air -> each one that has landed has eaten a
// small burning hole in the foe's cloak, and smokes; it cringes away behind its raised forearm. Anchor: the sprinkler's ball. Layers: porch -> foe, holes -> drops -> him -> sprinkler -> fist.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), S = require('../parts_pvs'), PR = require('../parts_pvr'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_asperges', { land: [470, 280] }), r = A.rng11(9), lit = '#ffd8a0'; X.chapelPorch(C);
  const M = A.cloak(C, { spine: [[250, 760], [236, 630], [214, 500], [196, 390], [168, 316]], k: 1.2, face: 1, head: -4, L: [560, 260], lit, eyes: 'wide', seed: 5, glow: 0.16, far: { el: [90, 520], wr: [60, 600], hand: 'open' } });
  A.sleeve(C, [228, 404], [350, 480], [334, 312], 1.14, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3.4 });
  for (const [x, y, R, up, s] of [[338, 410, 17, 110, 3], [296, 474, 9, 0, 5], [232, 430, 22, 150, 7], [262, 536, 13, 80, 9], [168, 486, 10, 70, 11], [300, 566, 20, 110, 13], [178, 566, 8, 0, 15], [216, 236, 13, 100, 17], [120, 410, 15, 90, 19], [214, 370, 6, 0, 21], [350, 350, 7, 40, 23]]) { X.burnSpot(C, [x, y], R, 0, s); if (up) S.fume(C, [x, y - R * 0.4], 26 + up * 0.36, { seed: s, w: 3 + R * 0.2 }); }
  const s = 1.32, o = { at: [930, 560], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, base = { torso: 10, head: 6, thigh_f: -8, thigh_n: 8 }, g = [690, 300], ga = -157, B = {};
  G.man(C, base, o, { f: { to: g, hand: 'fist', grip: ga }, n: { to: [762, 476], hand: 'fist', grip: 180 }, mid: H => { H.back('f'); H.card(() => { B.bc = Z.sprinkler(C, g, ga, 96, 44, { lx: -1 }); }); H.hand('f'); H.arm('n'); H.back('n'); H.card(() => { const q = [762, 540]; Z.pailAt(C, q, -90, 38, 56, { lit }); C.raw(`<ellipse cx="${q[0]}" cy="${q[1] + 2}" rx="31" ry="8.5" fill="#9cc4d4"/><path d="M${q[0] - 24},${q[1] + 1}q12,-5 26,-4M${q[0] - 2},${q[1] + 6}q12,1 22,-3" stroke="#f4fcff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`); V.bail(C, q, 38, [762, 480]); }); H.hand('n'); } }).put();
  // the drops: one fan, off the ball's holes and down on the foe
  Q6.fling(C, B.bc, [262, 420], { R0: 46, n: 46, spread: 0.4, r0: 9.5, drop: 40, seed: 6, skip: p => p[0] < 262 && p[1] < 330 });
  return C.svg();
};
