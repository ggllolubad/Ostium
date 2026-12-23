'use strict';
// Windlass Turn (restaged 2026-12-22 with Windlass and Cranked Tight). His own eyes, looking down: a stable yard at night, a lantern on the setts. The bow leans away from him, its nose on the ground, his boot in the stirrup -> the windlass stands on the butt under his hands
// -> one crank going down, the other coming up -> two cords a side haul the claw: the string is on its way to the nut.
// 3D: the stock runs away from us (yaw); right hand on the right crank, left on the left; both arms come up from the bottom edge.
// Layers: setts, lantern -> bow's shadow -> leg, boot -> bow, cords, box -> cranks -> arms, fists.
const K = require('../r2kit'), G = require('../parts_pvs').G, N = require('../parts_pvu'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_windlass_turn', { land: [900, 130] }), s = 1.62; N.softYard().yardDown(C, { L: [912, 118] }); G.lanternDown(C, [938, 86], 1.05);
  const X = G.bow(C, { butt: [548, 436], dir: [-0.02, -1] }, { s: 1.5, cant: 88, yaw: -34, draw: 0.7, span: 1.12, stirrup: 1.2 }), W = G.windlass(C, X, { turn: 38, k: 1.28, arm: 0.62, grip: 54 }), t = X.tread(0, 0.5);
  for (const q of [-1, 1]) G.soft(C, t[0] - 40 + q * 120, t[1] + 100, 150, 22, 0.6);
  const R = G.man(C, {}, { at: [548, 700], scale: s, only: 'arms', lit: { dx: -5, dy: 5, rim: '#ffd090' } }, { n: { from: [950, 740], to: W.gF, hand: 'fist', grip: W.dF + 180, elbow: -1, fore: [1.12, 1.12] }, f: { from: [140, 740], to: W.gN, hand: 'fist', grip: W.dN + 180, elbow: 1, fore: [1.18, 1.18] },
    mid: H => { H.card(() => { G.legDown(C, [424, 640], [t[0] - 10, t[1] + 74], [t[0] + 2, t[1] - 62], 122); X.back(); W.cords(); W.body(); X.front(); W.far(); W.near(); }); for (const q of ['f', 'n']) { H.arm(q); H.back(q); H.hand(q); } } }); R.put();
  return C.svg();
};
