'use strict';
// Stopped Clock (or-b3 redraw, 2026-12-22). The stair hall of an old house by moonlight. A foe has leapt off the stair at her, cleaver coming down -> she lays one finger on the bob of the great long-case clock and it stops at the end of its swing -> and the foe stops too, in mid leap, clear of the floor over its own shadow, the blow not landed.
// Anchor: the bob and her finger. Layers: hall -> clock, pendulum -> foe, its shadow -> her -> her hand on the bob.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stopped_clock', { land: [470, 420] }), L = [300, 60], lit = '#d8e8fc'; N.clockHall(C);
  const b = [466, 430], pv = [556, 180], K1 = N.longClock(C, [394, 718], 588, [556, 84, 80], pv, b, 62, { time: [-34, 150], lit: '#e8dcc8' }); K1.bob(); PV.halo(C, b, 130, 0.45, '#a8ccff');
  C.raw('<ellipse cx="930" cy="580" rx="190" ry="20" fill="#000" opacity="0.8" filter="url(#soft)"/>');
  const M = Y.foe(C, [[1064, 500], [1030, 440], [976, 370], [916, 312], [866, 270]], 1.02, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.14, shadow: false }); M.arm([884, 354], [800, 420], [742, 366], 'open', true); M.cleaver([940, 300], [1016, 196], [946, 104], 194, 1, 1.3);
  const o = { at: [176, 520], scale: 1.36, hide: ['hand_n', 'staff'] }, w = [330, 424], R = O.orac(C, 'oracle_chronomancer', { torso: 4, head: 2 }, o, { n: w, f: [236, 560] }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: lit });
  const h = R.J('hand_n'), k = 0.52; N.LOG('sc ' + h.map(Math.round)); N.cuffHand(C, R.J('forearm_n'), h, 25, () => A3.gloveHand(C, [h[0] - 4, h[1]], -1, k, { sk: '#b8a088', fg: { thumb: { d: -34, b: [24, 16], w: 30 }, index: { d: -5, b: [3, 5] }, middle: { d: 4, seg: [44, 28, 20], b: [76, 80] }, ring: { d: 10, seg: [42, 26, 18], b: [82, 80] }, little: { d: 18, seg: [32, 20, 16], b: [78, 76] } } }).draw(), { lite: '#d8e0ec' });
  return C.svg();
};
