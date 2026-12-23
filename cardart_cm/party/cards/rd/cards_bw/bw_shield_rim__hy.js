'use strict';
// Shield Rim (batch bw-A, 2026-12-22). Near dark, seen from an arm's length: only hands and iron. An axe is on its way down -> he has driven the bound edge of his door up under it, both gauntlets on the planks -> the rim takes the forearm half way:
// the arm folds where there is no joint, the fingers fly open, the axe goes on without them. Anchor: the break. Layers: dark, a far fire -> axe -> foe's arm -> door -> gauntlets -> sparks and blood.
const K = require('../r2kit'), A = require('../parts_al'), BM = require('../parts_bm'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_shield_rim', { land: [690, 300] }); Z.nightCamp(C, {});
  const hit = [912, 352], E = [868, 590], H = [806, 160], rim = '#ffc88c', w = 45, L = [900, 120]; PV.halo(C, [980, 280], 330, 0.75, '#d07434');
  // the foe itself, close behind its arm
  const F = Y.foe(C, [[1160, 760], [1156, 620], [1134, 470], [1092, 330], [1062, 256]], 1.36, -1, { L, lit: rim, eyes: 'wide', seed: 7, head: -8, rimW: 5, glow: 0.2, shadow: false }); void F;
  // the axe, gone on without its hand
  C.g('scale(2.1)', C2 => W.battleAxe(C2, [372, 92], [300, 42], { sd: -1, W: 42 }));
  for (const [at, to] of [[[120, 270], [404, 268]], [[-130, 420], [150, 288]]]) { const R = W.him(C, {}, { at, scale: 2.0, lit: { dx: -6, dy: 5, rim: '#ffd0a0' } }, { n: { to, len: 1.75, bend: -1 } }); R.top('n', ['upper', 'fore'], true); }
  // the arm: lower half up from the elbow, outer half folded back over the rim
  const M = Z.brokenArm(C, { hit, S: [1240, 560], E, H, w, rim }), { T, N, u1, u2 } = M, L2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  M.fold([[T(E, [60, 24]), T(E, [150, 4])], [T(L2(E, hit, 0.2), N(u1, 30)), T(L2(E, hit, 0.32), N(u1, 0)), T(L2(E, hit, 0.3), N(u1, -26))]]);
  M.blk(M.hi); PV.foeHand(C, H, [Math.cos(u2), Math.sin(u2)], 1.7, { type: 'open', col: '#0b0807', rim, op: 1, lw: 5 });
  Z.ironBand(C, L2(E, hit, 0.42), u1, w * 0.98, 24); Z.ironBand(C, L2(hit, H, 0.66), u2, w * 0.76, 24);
  M.fold([[T(hit, [-22, -14]), T(hit, [4, -34]), T(hit, [30, -40])], [T(hit, [-24, 20]), T(hit, [6, 34]), T(hit, [34, 36])]]);
  Z.boneOut(C, T(hit, [36, -4]), -8, 100, 20, { rim }); BM.flecks(C, T(hit, [80, 0]), 10, 150, 14, { spread: 80, seed: 6, col: '#c02418' }); PV.bleed(C, T(hit, [48, 18]), 80, 8, 3);
  Z.doorEnd(C, { q: [[-60, 318], [796, 244], [832, 520], [-60, 720]] });
  OE.overEdge(C, [150, 300], 86, 2.5); OE.overEdge(C, [402, 278], 86, 2.5);
  Z.strikeSparks(C, [866, 300], 24, [[-112, 60, 150, 7], [-60, 40, 120, 5]], { seed: 4 });
  return C.svg();
};
