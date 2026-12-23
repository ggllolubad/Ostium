'use strict';
// Six Seals. Before the town hall hangs a charter as tall as a door, six wax seals on ribbons along its foot, each lit by its own course; the spears thrown at him, the Duelist and the Billman stand still in the air before it.
// Anchor: the charter and the spears' points. Layers: square, hall, steps -> two foes -> Duelist, Billman -> pole, charter, seals -> him, his fist on its edge -> spears, their light.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy, INK } = K;
module.exports = () => { const C = hy.card('ve_six_seals', { land: [420, 260] }), lit = '#ffe8b8'; F9.townSteps(C, {});
  // the two who threw, down in the square
  [[[46, 556], 284, 5], [[186, 492], 232, 7]].forEach(([p, H, sd], i) => { const k = H / 300, F = B.foe(C, p, H, 1, { bend: [0, 2, 8, 18, 26].map(v => v * k), head: 6, L: [420, 200], lit, eyes: 'wide', seed: sd, far: null }); V.foeArm(C, F, F.sh(1), [p[0] + (i ? 74 : 60) * k, p[1] - (i ? 160 : 142) * k], [p[0] + (i ? 116 : 76) * k, p[1] - (i ? 176 : 102) * k], { open: i ? -24 : 86, curl: 0.14 }, 0.62 * k); });
  // the Duelist and the Billman behind it
  const D = BM.duel(C, { torso: 4, head: 2, cape: 3 }, { at: [874, 308], scale: 0.72, mirror: true }, { n: [806, 316], f: [816, 276], feet: { n: [896, 494], f: [848, 490] } }, { lit, dx: 5 }); V.shade(C, 874, 516, 100, 9, 0.55); H.crisp(C, () => D.put(), { k: 1.1 });
  const b = BM.bill(C, [1084, 520], [1068, 24], { side: -1, k: 0.68, hk: 1.3, shine: true, lift: 0.8 }), Pm = BM.man(C, { at: [1020, 308], scale: 0.72, mirror: true, pose: { torso: 2, head: 0 }, feet: { n: [1042, 494], f: [994, 490] }, bill: b, n: 0.5, f: 0.64, lit, dx: 5, noBill: true }); V.shade(C, 1022, 516, 100, 9, 0.55); H.crisp(C, () => { Pm.put(); b.put(); Pm.over(['fist_f', 'fist_n']); }, { k: 1.1 });
  const q = [[372, 104], [594, 80], [600, 420], [374, 394]], G = F9.charter(C, q, { foot: 584 });
  ['fire', 'water', 'frost', 'lightning', 'toxin', 'void'].forEach((c, i) => { const p = G.at(0.07 + i * 0.172, 0.95), l = 38 + (i % 2) * 50; F9.ribbonSeal(C, p, [p[0], p[1] + l], 22, c, { seed: i + 3 }); });
  const hd = G.at(1, 0.42), lt = { dx: 4, rim: '#f4e0b4' }, R = M.monk(C, { torso: 4, head: 2 }, { at: [716, 340], scale: 0.78, mirror: true, lit: lt }, { n: { to: [hd[0] + 1, hd[1]], grip: -90, view: 'palm', bend: 1, drop: 40 }, f: { to: [G.at(1, 0.74)[0] + 1, G.at(1, 0.74)[1]], grip: -90, view: 'palm', bend: 1, drop: 30 } });
  V.shade(C, 722, 588, 110, 11, 0.6); H.crisp(C, () => R.draw(), { k: 1.14 }); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.14 });
  // the spears, stopped a hand's breadth short
  [[338, 126, 9, 196], [326, 184, 3, 190], [340, 228, -3, 158]].forEach(([x, y, a, l], i) => { F9.stoppedSpear(C, [x, y], a, l, i + 3); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
