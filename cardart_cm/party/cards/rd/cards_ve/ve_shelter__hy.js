'use strict';
// Shelter. On a shingle beach in a hailstorm he carries an upturned rowing boat over himself and the Alchemist, both fists on its side; hailstones like fists fly to pieces on its planks.
// Anchor: the boat over their heads. Layers: storm, sea, shingle -> hull and its inside -> Alchemist -> him -> near gunwale, his fists -> hail breaking on the planks, stones on the ground.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), { hy } = K;
module.exports = () => { const C = hy.card('ve_shelter', { land: [560, 120] }), lit = '#f0e4c0'; F9.shingleBeach(C, {});
  F9.groyne(C, [[70, 470, 60, 15], [112, 494, 76, 19], [170, 530, 98, 24]]);
  const bc = [556, 196], bl = 860, ba = -4, bo = { k: 262 }, G = F9.boatUp(C, bc, bl, ba, bo);
  // what stands under it is hidden above the near gunwale
  const GL = Array.from({ length: 41 }, (_, i) => G.gun(-1 + i / 20)), under = fn => V.clipIn(C, V.pl([[-40, 640], [-40, GL[0][1]], ...GL, [1160, GL[40][1]], [1160, 640]]), fn);
  const al = U.fit(C, 'alchemist', { torso: 20, head: 4 }, { at: [812, 430], scale: 0.76, mirror: true, hide: ['flask'] }, { n: [744, 372], f: G.gun(0.29).map((v, i) => v + i * 4), feet: { n: [866, 570], f: [764, 570] } }); V.shade(C, 812, 592, 120, 11, 0.6); under(() => C6.inked(C, () => BM.litUp(C, () => al.draw(), { dx: 5, rim: lit }), { k: 1.12 }));
  const g1 = G.gun(-0.18), g2 = G.gun(0.02), lt = { dx: 4, rim: '#e8dcb8' }, R = M.monk(C, { torso: 10, head: -2 }, { at: [398, 412], scale: 0.78, lit: lt, legs: { n: { a: [334, 570] }, f: { a: [462, 568] } } }, { n: { to: [g1[0], g1[1] + 2], grip: 180 + ba, view: 'palm', bend: 1, drop: 40 }, f: { to: [g2[0], g2[1] + 2], grip: 180 + ba, view: 'palm', bend: 1, drop: 40 } });
  V.shade(C, 398, 592, 130, 12, 0.6); under(() => C6.inked(C, () => R.draw(), { k: 1.14 }));
  F9.boatUp(C, bc, bl, ba, { ...bo, part: 'rim' }); C6.inked(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.14 }); C6.inked(C, () => BM.litUp(C, () => al.top(['hand_f']), { dx: 4, rim: lit }), { k: 1.12 });
  // the hail
  [[-0.72, 0.8, 24], [-0.28, 0.94, 30], [0.2, 0.72, 34], [0.62, 0.9, 26]].forEach(([u, v, z], i) => F9.hailBreak(C, G.at(u, v), z, -90 + ba, i + 3));
  [[150, 60, 15], [262, 34, 17], [430, 40, 14], [610, 28, 18], [760, 46, 16], [940, 70, 17], [1040, 190, 16], [60, 210, 17], [1086, 380, 15], [990, 330, 13]].forEach(([x, y, z], i) => F9.hailStone(C, [x, y], z, { trail: 80, seed: i + 5 }));
  [[96, 584, 13], [226, 596, 15], [548, 598, 14], [590, 560, 9], [820, 590, 15], [890, 556, 11], [1010, 588, 16], [1070, 548, 10]].forEach(([x, y, z], i) => { V.shade(C, x, y + z * 0.8, z * 1.2, 4, 0.6); F9.hailStone(C, [x, y], z, { seed: i + 25 }); }); F9.hailBreak(C, [956, 560], 24, -90, 31);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
