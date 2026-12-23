'use strict';
// Baptism. A foe has waded at him through a gravel ford, axe up; from a scallop shell he pours river water over its hood, and the burning mark on its breast boils, breaks up and goes off in steam.
// Anchor: the water on the hood. Layers: ford, willows -> steam behind -> foe, wet cloth, mark -> him -> shell on his far palm -> the fall of water -> blessing hand -> water over their feet.
const K = require('../r2kit'), PV = require('../parts_pv'), EL = require('../parts_el2'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_soak_the_mark', { land: [470, 200] }), lit = '#fff4d0'; F9.willowFord(C, {});
  const F = B.foe(C, [392, 628], 430, 1, { bend: [-16, -6, 6, 18, 26], head: 4, L: [560, 180], lit, eyes: 'wide', seed: 6, far: null });
  const mk = F.at(14.6, 0.16);
  E6.take6(C, 'water', F, { c: [mk[0] - 6, mk[1] + 62], r: 74 }, { k: 1, seed: 6 });
  F9.steamUp(C, [mk[0] - 10, mk[1] + 2], 300, 84, { lean: -0.56, seed: 5, op: 0.9, n: 16, cols: ['#c8d0cc', '#f0f4ee', '#ffffff'] });
  V.axe(C, F, F.at(21.4, -0.6), [244, 330], [262, 226], -80, 66, 86, 1, 62, 14); V.foeArm(C, F, F.at(21, 0.62), [502, 398], [560, 352], { open: true }, 0.84);
  F9.boilMark(C, mk, 29, { seed: 4 }); F9.steamUp(C, [mk[0] - 6, mk[1] - 8], 48, 34, { lean: -0.5, seed: 8, op: 0.6, n: 5, cols: ['#d8dcd4', '#f4f8f0', '#ffffff'] });
  F9.underWater(C, 386, 574, 74, { seed: 4 });
  const sc = 0.84, at = [778, 612 - 316 * sc], lt = { dx: 4, rim: '#f8ecc4' }, hp = [574, 148], R = M.monk(C, { torso: 9, head: 6 }, { at, scale: sc, mirror: true, lit: lt }, { f: { to: hp, flat: true, point: 170, cup: 0.1, bend: 1, len: 1.14, drop: 40 }, n: { to: [676, 316], open: true, view: 'palm', point: -118, fold: [2, 3], spread: 0.04, bend: 1, drop: 30 } });
  C6.inked(C, () => R.draw(), { k: 1.13 }); F9.underWater(C, 772, 584, 80, { seed: 7 });
  // the shell tips; the water goes over its lip and straight down on the crown of the hood, and over it on both sides
  const cr = [430, 208], G = F9.scallopDish(C, [586, 100], 167, 124, { mx: -1 }), l0 = G.lip; C6.inked(C, () => R.top('f', ['front']), { k: 1.13 });
  B.waterRun(C, [[l0[0] + 34, l0[1] - 4], [l0[0] + 4, l0[1] + 2], [l0[0] - 18, l0[1] + 24], [cr[0] + 14, cr[1] - 14], [cr[0] + 6, cr[1] + 8]], [6, 13, 17, 21, 24], { seed: 6, jit: 0.24, drops: 8 });
  B.noWash(C, () => E6.hit6(C, 'water', cr, 58, { dir: [0, 1], avoid: F.eyesAt, seed: 9 })); void lerp;
  return C.svg(); };
