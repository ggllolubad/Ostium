'use strict';
// Hyssop. By night at the door of a clay house, a lamp in its niche, he strikes with a dripping bunch of hyssop: the ward round a foe bursts like glass where the wet twigs land, and the drops fly on through on to its hood.
// Anchor: the bunch in the hole of the ward. Layers: town, house -> ward's back -> foe -> ward's skin, cracks -> him -> hyssop, far fist -> pieces, drops.
const K = require('../r2kit'), PV = require('../parts_pv'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_spit_through', { land: [440, 270] }), lit = '#ffc080'; F9.clayTown(C, {});
  const wc = [250, 372], rx = 222, ry = 270, hit = [452, 268], Rh = 90; F9.glassWard(C, wc, rx, ry, hit, Rh, 'back');
  const F = B.foe(C, [232, 604], 432, 1, { bend: [8, 6, -2, -18, -34], head: -12, L: [620, 220], lit, eyes: 'wide', seed: 5, far: null }); F.sword(F.sh(-1), [126, 402], [100, 344], -96, 108, 9); V.foeArm(C, F, F.sh(1), [312, 416], [352, 478], { open: 34, curl: 0.12 }, 0.86);
  const lt = { dx: 5, rim: '#ffd8a0' }, sc = 0.86, at = [792, 604 - 316 * sc - 4], fa = [614, 214], ga = 162, R = M.monk(C, { torso: 14, head: 4 }, { at, scale: sc, mirror: true, lit: lt, legs: { n: { a: [868, 580] }, f: { a: [722, 580] } } }, { f: { to: fa, grip: ga, bend: 1, drop: 42, len: 1.08 }, n: { to: [842, 394], open: true, view: 'back', point: 60, bend: -1, drop: 34 } });
  V.shade(C, 792, 604, 140, 12, 0.6); F9.glassWard(C, wc, rx, ry, hit, Rh, 'front', { u: [-1, 0.25], n: 34, seed: 6 });
  H.crisp(C, () => R.draw(), { k: 1.14, tint: [1.05, 1, 0.92] }); const e = F9.hyssop(C, fa, ga, 196, { seed: 5 }); H.crisp(C, () => R.top('f', ['hand']), { k: 1.14, tint: [1.05, 1, 0.92] });
  // the drops go on through
  [[402, 246, 7], [376, 270, 9], [352, 238, 6], [330, 262, 8], [396, 306, 7], [262, 190, 6], [318, 292, 6], [420, 214, 6], [364, 208, 5], [500, 330, 6], [470, 352, 5], [540, 306, 5]].forEach(([x, y, z], i) => F9.flungDrop(C, [x, y], i > 8 ? 120 : 172 - (i % 3) * 7, z)); void e;
  B.noWash(C, () => E6.hit6(C, 'water', [276, 300], 24, { dir: [-1, 0.2], seed: 4 })); B.noWash(C, () => E6.hit6(C, 'water', [164, 178], 30, { dir: [-1, 0.1], avoid: F.eyesAt, seed: 9 }));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
