'use strict';
// Mother Tongue. On a village green in autumn he speaks into the hollow of a huge old oak, a hand at his mouth; the whole crown says it after him, and the leaves come down alight on two foes.
// Anchor: his mouth at the hollow; the burning leaves. Layers: green -> oak -> his breath -> fire on the foes -> foes -> crown -> falling leaves -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_mothers_tongue', { land: [860, 260] }), lit = '#ffe0a0'; D.oakGreen(C, 'land'); D.oakGreen(C, 'oak');
  const foe = (x, y, H, seed, o) => { V.shade(C, x, y + 2, 100, 11, 0.55); return B.foe(C, [x, y], H, -1, Object.assign({ L: [700, 120], lit: '#ffc870', eyes: 'wide', seed }, o)); };
  const F1 = foe(724, 586, 420, 5, { bend: [-6, -2, 4, 14, 20], head: 8 }); V.dagger(C, F1, F1.sh(-1), [816, 380], [838, 300], -72, 120, 0.85); F1.arm(F1.sh(1), [640, 344], [660, 248], 'open');
  const F2 = foe(952, 594, 432, 8, { bend: [-6, 0, 8, 20, 28], head: 0 }); V.axe(C, F2, F2.sh(-1), [1050, 396], [1066, 306], -80, 84, 74, 1, 54, 12); F2.arm(F2.sh(1), [876, 366], [886, 268], 'open');
  // where they have lit: hood and shoulders
  const fl = (x, y, z, sd) => PV.flames(C, [[-0.6, -100, 0.8], [-0.2, -94, 1.2], [0.2, -86, 1.45], [0.6, -78, 0.9]].map(([u, a, l], i) => ({ b: [x + u * z, y + (i % 2) * 3], a, L: z * l * 1.3, w: z * 0.42, s: (i % 2 ? 1 : -1) * z * 0.2 })), { glow: 0.6 });
  fl(716, 372, 34, 3); fl(790, 332, 30, 4); fl(960, 384, 36, 5); fl(1016, 344, 28, 6); fl(884, 372, 24, 7);
  D.oakGreen(C, 'crown');
  const lf = [[566, 150, 24, 40], [622, 196, 26, 110], [690, 146, 28, 200], [812, 172, 27, 70], [868, 140, 26, 150], [904, 196, 25, 20], [1062, 158, 27, 95], [576, 262, 24, 220], [1092, 236, 24, 60], [840, 250, 24, 130], [592, 380, 23, 10], [758, 432, 24, 80], [900, 470, 23, 170], [1080, 420, 22, 60], [650, 480, 22, 140], [820, 520, 21, 30], [1010, 500, 22, 100]]; lf.forEach(([x, y, z, a], i) => D.oakLeaf(C, [x, y], z, a, { fire: true, seed: i + 3 }));
  const R = M.monk(C, { torso: 6, head: 2 }, { at: [112, 336], scale: 0.84, lit: { dx: 7, rim: lit } }, { f: { to: [246, 316], open: true, view: 'back', point: -30, bend: 1, drop: 26, len: 1.06 }, n: { to: [184, 196], open: true, view: 'back', point: -62, bend: 1, drop: 34, curls: [0.25, 0.28, 0.32, 0.36], cdir: -1 } });
  R.shadow(112, 602, 120); V.bright(C, 1.14, () => R.draw());
  // his word going in
  const m = [R.mouth()[0] + 8, R.mouth()[1]]; PV.halo(C, [m[0] + 34, m[1] + 6], 50, 0.5, '#ffd890'); for (const [o, e, w] of [[-5, -26, 3.4], [0, -4, 5], [5, 20, 3.4]]) for (const [z, c] of [[w + 4, '#c8701c'], [w, '#ffe8a8']]) D.L(C, [[m[0], m[1] + o * 0.5], [m[0] + 34, m[1] + o + e * 0.2 - 5], [m[0] + 66, m[1] + o + e * 0.6 + 6], [m[0] + 104, m[1] + e]], z, c, z > w ? 0.5 : 0.95);
  return C.svg(); };
