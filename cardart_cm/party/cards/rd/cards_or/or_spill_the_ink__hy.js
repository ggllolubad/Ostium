'use strict';
// Spilt Ink (or-b2 redraw, 2026-12-22). A chart-maker's room by lamplight. Across the table lies a great chart with the foes marked on its road as little drawn figures -> the Fatebinder tips her ink bottle over on it -> the ink splashes and runs, black with a red edge, along the road and on to them; the drawn figures throw up their hands.
// Anchor: the ink. Layers: room -> her -> table, chart -> drawn foes -> ink -> bottle -> her hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_spill_the_ink', { land: [620, 450] }), lit = '#ffd8a0'; N.mapRoom(C); PV.cageLantern(C, [610, -20], 0.72, 0, { glow: 320 });
  const o = { at: [226, 452], scale: 1.36, hide: ['hand_n', 'quill'] }, w = [398, 330], R = O.orac(C, 'oracle_fatebinder', { torso: 14, head: 12 }, o, { n: w, f: [306, 386] }); K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: lit });
  const T = N.mapTable(C, [[200, 350], [1000, 350], [1190, 640], [30, 640]]), P = T.P;
  for (const [u, v, h, a, s, fc] of [[0.94, 0.42, 120, 'axe', 3, -1], [0.8, 0.4, 116, 'axe', 4, -1], [0.93, 0.8, 156, 'axe', 6, -1], [0.77, 0.76, 146, 'up', 5, -1]]) N.inkFoe(C, P(u, v), h, { arm: a, seed: s, face: fc, lean: a === 'up' ? -0.1 : 0 });
  N.inkSplash(C, [516, 470], 142, 70, [[-14, 1.0, 5], [-4, 1.5, 5], [5, 0.9, 4], [14, 1.35, 6], [27, 0.8, 6], [44, 0.5, 6], [66, 0.7, 6], [96, 0.34, 7], [128, 0.55, 6], [160, 0.3, 7], [-150, 0.28, 6], [-38, 0.7, 6], [-62, 0.4, 7]], { seed: 6 });
  N.inkBottle(C, [336, 416], 14, 0.98);
  const h = R.J('hand_n'); N.cuffHand(C, R.J('forearm_n'), h, 24, () => A3.gloveHand(C, [h[0] - 4, h[1]], 48, 0.5, { sk: '#b8a088', fg: { thumb: { d: -44, b: [16], w: 30 }, index: { d: -12, b: [10, 14] }, middle: { d: 0, b: [12, 16] }, ring: { d: 11, b: [14, 16] }, little: { d: 24, b: [14, 18] } } }).draw(), { lite: lit });
  return C.svg();
};
