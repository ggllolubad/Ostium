'use strict';
// Baptism. A foe has waded at him through a gravel ford, axe up; from a scallop shell he pours river water over its hood, and the burning mark on its breast boils, breaks up and goes off in steam.
// Anchor: the water on the hood. Layers: ford, willows -> steam behind -> foe, wet cloth, mark -> him -> shell on his far palm -> the fall of water -> blessing hand -> water over their feet.
const K = require('../r2kit'), PV = require('../parts_pv'), EL = require('../parts_el2'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_soak_the_mark', { land: [470, 200] }), lit = '#fff4d0'; F9.willowFord(C, {});
  F9.steamUp(C, [366, 372], 300, 76, { lean: -0.5, seed: 5, op: 0.85, n: 16, cols: ['#c8d0cc', '#f0f4ee', '#ffffff'] });
  const F = B.foe(C, [392, 628], 430, 1, { bend: [-16, -6, 6, 18, 26], head: 4, L: [560, 180], lit, eyes: 'wide', seed: 6, far: null });
  const mk = F.at(14.6, 0.16);
  E6.take6(C, 'water', F, { c: [mk[0] - 6, mk[1] + 62], r: 74 }, { k: 1, seed: 6 });

  V.axe(C, F, F.at(21.4, -0.6), [244, 330], [262, 226], -80, 66, 86, 1, 62, 14); V.foeArm(C, F, F.at(21, 0.62), [502, 398], [560, 352], { open: true }, 0.84);
  F9.boilMark(C, mk, 29, { seed: 4 }); for (const [dx, s] of [[-14, 1], [6, -1], [20, 1]]) { const x = mk[0] + dx, y = mk[1] - 30; X.L(C, [[x, y], [x - 5 * s, y - 14], [x + 4 * s, y - 28], [x - 4 * s, y - 44]], 6, '#e8ece4', 0.34, 'style="filter:blur(3px)"'); }
  F9.underWater(C, 386, 574, 74, { seed: 4 });
  const sc = 0.84, at = [778, 612 - 316 * sc], lt = { dx: 4, rim: '#f8ecc4' }, hp = [574, 148], R = M.monk(C, { torso: 9, head: 6 }, { at, scale: sc, mirror: true, lit: lt }, { f: { to: hp, flat: true, point: 170, cup: 0.1, bend: 1, len: 1.14, drop: 40 }, n: { to: [676, 316], open: true, view: 'palm', point: -118, fold: [2, 3], spread: 0.04, bend: 1, drop: 30 } });
  H.crisp(C, () => R.draw(), { k: 1.13 }); F9.underWater(C, 772, 584, 80, { seed: 7 });
  // the shell tips; the water goes over its lip and straight down on the crown of the hood, and over it on both sides
  const cr = [430, 208], sh = [590, 134]; B.waterRun(C, [[532, 106], [502, 116], [468, 140], [cr[0] + 12, cr[1] - 14], [cr[0] + 6, cr[1] + 8]], [5, 10, 15, 20, 24], { seed: 6, jit: 0.24, drops: 8 });
  X.scallop(C, sh, 222, 116, { sp: 56, n: 11 }); H.crisp(C, () => R.top('f', ['front']), { k: 1.13 });
  B.noWash(C, () => E6.hit6(C, 'water', cr, 58, { dir: [0, 1], avoid: F.eyesAt, seed: 9 })); void lerp;
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
