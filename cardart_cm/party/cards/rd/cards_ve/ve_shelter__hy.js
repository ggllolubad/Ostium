'use strict';
// Shelter. On a shingle beach in a hailstorm he carries an upturned rowing boat over himself and the Alchemist, both fists on its side; hailstones like fists fly to pieces on its planks.
// Anchor: the boat over their heads. Layers: storm, sea, shingle -> hull and its inside -> Alchemist -> him -> near gunwale, his fists -> hail breaking on the planks, stones on the ground.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), { hy } = K;
module.exports = () => { const C = hy.card('ve_shelter', { land: [560, 120] }), lit = '#f0e4c0'; F9.shingleBeach(C, {});
  F9.groyne(C, [[70, 470, 60, 15], [112, 494, 76, 19], [170, 530, 98, 24]]);
  const bc = [556, 196], bl = 860, ba = -4, bo = { k: 262 }, G = F9.boatUp(C, bc, bl, ba, bo);
  const al = U.fit(C, 'alchemist', { torso: 14, head: 8 }, { at: [694, 418], scale: 0.76, mirror: true }, { n: [636, 340], f: [628, 384], feet: { n: [742, 570], f: [650, 570] } }); V.shade(C, 694, 592, 120, 11, 0.6); C6.inked(C, () => BM.litUp(C, () => al.draw(), { dx: 5, rim: lit }), { k: 1.12 });
  const g1 = G.gun(-0.18), g2 = G.gun(0.02), lt = { dx: 4, rim: '#e8dcb8' }, R = M.monk(C, { torso: 10, head: -2 }, { at: [398, 412], scale: 0.78, lit: lt, legs: { n: { a: [334, 570] }, f: { a: [462, 568] } } }, { n: { to: [g1[0], g1[1] + 2], grip: 180 + ba, view: 'palm', bend: 1, drop: 40 }, f: { to: [g2[0], g2[1] + 2], grip: 180 + ba, view: 'palm', bend: 1, drop: 40 } });
  V.shade(C, 398, 592, 130, 12, 0.6); C6.inked(C, () => R.draw(), { k: 1.14 });
  F9.boatUp(C, bc, bl, ba, { ...bo, part: 'rim' }); C6.inked(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.14 });
  // the hail
  [[-0.72, 0.8, 24], [-0.28, 0.94, 30], [0.2, 0.72, 34], [0.62, 0.9, 26]].forEach(([u, v, z], i) => F9.hailBreak(C, G.at(u, v), z, -90 + ba, i + 3));
  [[150, 60, 15], [262, 34, 17], [430, 40, 14], [610, 28, 18], [760, 46, 16], [940, 70, 17], [1040, 190, 16], [60, 210, 17], [1086, 380, 15], [86, 372, 14], [990, 330, 13]].forEach(([x, y, z], i) => F9.hailStone(C, [x, y], z, { trail: 80, seed: i + 5 }));
  [[96, 584, 13], [226, 596, 15], [300, 552, 9], [548, 598, 14], [590, 560, 9], [820, 590, 15], [890, 556, 11], [1010, 588, 16], [1070, 548, 10]].forEach(([x, y, z], i) => { V.shade(C, x, y + z * 0.8, z * 1.2, 4, 0.6); F9.hailStone(C, [x, y], z, { seed: i + 25 }); }); F9.hailBreak(C, [956, 560], 24, -90, 31);
  return C.svg(); };
