'use strict';
// Asperges (urgent batch 2026-12-22). Nightfall at a chapel's west door, close. On the step he has just snapped the sprinkler down -> a loose scatter of round drops is in the air -> each one that has landed has eaten a
// small burning hole in the foe's cloak, and smokes; it cringes away behind its raised forearm. Anchor: the sprinkler's ball. Layers: porch -> foe, holes -> drops -> him -> sprinkler -> fist.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), G = require('../parts_pv4'), V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_asperges', { land: [470, 280] }), r = A.rng11(9), lit = '#ffd8a0'; X.chapelPorch(C);
  const M = A.cloak(C, { spine: [[250, 760], [236, 630], [214, 500], [196, 390], [168, 316]], k: 1.2, face: 1, head: -4, L: [560, 260], lit, eyes: 'wide', seed: 5, glow: 0.16, far: { el: [90, 520], wr: [60, 600], hand: 'open' } });
  A.sleeve(C, [228, 404], [350, 480], [334, 312], 1.14, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3.4 });
  for (const [x, y, R, up, s] of [[338, 410, 17, 110, 3], [296, 474, 9, 0, 5], [232, 430, 22, 150, 7], [262, 536, 13, 80, 9], [168, 486, 10, 70, 11], [300, 566, 20, 110, 13], [178, 566, 8, 0, 15], [216, 236, 13, 100, 17], [120, 410, 15, 90, 19], [214, 370, 6, 0, 21], [350, 350, 7, 40, 23]]) X.burnSpot(C, [x, y], R, up, s);
  const s = 1.32, o = { at: [930, 560], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, base = { torso: 10, head: 6, thigh_f: -8, thigh_n: 8 }, g = [690, 300], ga = -157, B = {};
  G.man(C, base, o, { f: { to: g, hand: 'fist', grip: ga }, n: { to: [838, 528], hand: 'fist' }, mid: H => { H.back('f'); H.card(() => { B.bc = Z.sprinkler(C, g, ga, 96, 44, { lx: -1 }); }); H.hand('f'); H.arm('n'); H.back('n'); H.hand('n'); } }).put();
  // the drops: thrown wide, no line to them
  const got = []; for (let i = 0; i < 60; i++) { const a = (188 + (r() - 0.5) * 92) / 57.3, d = 50 + r() * 330, p = [B.bc[0] + Math.cos(a) * d, B.bc[1] - Math.sin(a) * d * 1.05 + d * d * 0.0004], R = (2.4 + Math.pow(r(), 1.6) * 7.5); if (p[0] < 330 && p[1] < 300 || got.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 26)) continue; got.push(p); X.holyDrop(C, p, R, [Math.cos(a), -Math.sin(a) + d * 0.0008], 1.12 + r() * 0.25); }
  return C.svg();
};
