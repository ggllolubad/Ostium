'use strict';
// Headsman's Block (2026-12-22, restaged). A scaffold over the roofs at first light. From the far side of the great block he has the foe by a fistful of its cloak at the shoulder and bears down with his whole weight,
// his blade already cocked back over his shoulder -> across from him the foe is going down, both hands braced on the block's rim. The headsman's axe leans against the wood. Anchor: the block.
// Layers: town, rail, boards -> him -> block, axe -> foe, its hands on the rim -> his arm, his fist in the cloak.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [560, 330] }), L = [560, 200], lit = '#ffdcb4', gN = [520, 158], gF = [858, 340]; X.scaffold(C);
  const o = { at: [606, 404], scale: 1.12, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 42, head: -18, cape: 14, sash: 8 }, o, { n: gN, f: gF, feet: { n: [470, 580], f: [660, 600] } }); U.feetShadow(C, [440], 606); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffdcb4' });
  U.rapier(C, gN, -166, 330, { k: 1.15 }); R.top(['hand_n']);
  X.chopBlock(C, [600, 470], 138, 108); W.battleAxe(C, [500, 392], [424, 566], { sd: -1, W: 62, lit: '#fff4e4' });
  const M = PV.cloak(C, { spine: [[968, 640], [972, 556], [952, 476], [900, 410], [838, 368]], k: 1.04, face: -1, head: -6, L, lit, eyes: 'wide', seed: 5, glow: 0.14, wind: 0.2 }), S = (a, b, c, k) => PV.sleeve(C, a, b, c, k, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 });
  S([850, 440], [770, 530], [660, 478], 0.84); S([912, 470], [868, 596], [750, 540], 0.98);
  for (const q of [[[868, 366], [886, 400], [890, 446]], [[876, 358], [912, 386], [938, 430]], [[884, 350], [924, 366], [960, 404]]]) { X.line(C, q, 6, '#000', 0.8); X.line(C, q.map(p => [p[0], p[1] - 4]), 2.4, lit, 0.6); } R.top(['upperarm_f', 'forearm_f', 'hand_f']);
  return C.svg();
};
