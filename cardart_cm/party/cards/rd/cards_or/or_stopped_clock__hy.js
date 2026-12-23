'use strict';
// Stopped Clock (or_stopped_clock; OT, 2026-12-23). The stair hall of an old house by moonlight. A foe has leapt off the stair at her, cleaver coming down -> she lays one finger on the bob of the great clock and holds it aside, stopped -> the foe stands still in the air above the boards, its shadow under it.
// Anchor: her fingertip on the bob. Layers: hall -> clock, bob -> foe's shadow, foe, cleaver -> her -> her hand.
const { K, PV, Q, hy, f, N, Y, HX, SOFT, body, D2 } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_stopped_clock', { land: [470, 420] }), L = [300, 60], lit = '#d8e8fc'; N.clockHall(C);
  const b = [502, 420], pv = [556, 180], K1 = N.longClock(C, [394, 718], 588, [556, 84, 80], pv, b, 52, { time: [-34, 150], lit: '#e8dcc8' }); Q.T.clip(C, 'M435,221H677V494H435Z', () => { K1.bob(); PV.halo(C, b, 120, 0.4, '#a8ccff'); });
  C.raw(`<ellipse cx="950" cy="582" rx="170" ry="18" fill="#000" opacity="0.8" ${SOFT}/>`);
  const M = Y.foe(C, [[1078, 520], [1046, 456], [994, 384], [936, 324], [888, 284]], 1.0, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.14, shadow: false, near: { sh: [900, 366], el: [826, 436], wr: [768, 380], hand: 'open', drop: 0 } });
  { const wr = [1046, 176], v = [-0.62, -0.78], w0 = [wr[0] + v[0] * 20, wr[1] + v[1] * 20]; Q.T.noHalo(C, () => HX.steelCleaver(C, w0, v, 1, 1.12, {})); Q.T.backArm(C, M, [948, 316], [1062, 300], wr, 1.0, null, lit); PV.gripFist(C, wr, v, 1.06, { col: M.col, rim: lit, op: 0.9 }); }
  C.raw(`<ellipse cx="190" cy="606" rx="170" ry="12" fill="#000" opacity="0.6" ${SOFT}/>`);
  const R = Q.seer(C, { cls: 'oracle_chronomancer', at: [204, 470], scale: 1.24, torso: 6, head: 4, lit: { dx: 5, dy: 5, rim: lit } }, { n: { to: [b[0] - 38, b[1] + 2], hand: 'point', abs: -4, dir: [-0.1, 1] }, f: { to: [352, 262], hand: 'open', abs: -62, dir: [0.4, 1] } });
  R.draw(); return C.svg();
};
