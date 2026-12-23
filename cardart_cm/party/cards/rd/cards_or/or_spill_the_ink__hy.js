'use strict';
// Spilt Ink (or_spill_the_ink; OT, 2026-12-23). A chart-maker's room by lamplight. Across the table lies a great chart, the foes drawn on its road in thin ink -> the Fatebinder tips her ink bottle over on it -> the ink splashes and runs, black with a red edge, along the road and on to them.
// Anchor: the ink. Layers: room -> her -> table, chart, drawn foes -> ink -> her far hand on the chart -> bottle -> her near hand over it.
const { K, PV, Q, N, hy, f, overArm, box, flatFoe, shade } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_spill_the_ink', { land: [620, 450] }), lit = '#ffd8a0'; N.mapRoom(C); PV.cageLantern(C, [610, -20], 0.72, 0, { glow: 320 });
  const lt = { dx: 5, dy: 4, rim: lit }, R = Q.seer(C, { cls: 'oracle_fatebinder', at: [226, 470], scale: 1.34, torso: 16, head: 10, hide: ['quill'], lit: lt }, { n: { to: [392, 432], hand: 'open', abs: 62, side: 1, dir: [-0.2, 1], e: [334, 338], fg: { thumb: { d: -46, b: [16], w: 30 }, index: { d: -12, b: [12, 18] }, middle: { d: 0, b: [14, 20] }, ring: { d: 11, b: [16, 20] }, little: { d: 23, b: [16, 20] } } }, f: { to: [520, 386], hand: 'flat', abs: 10, dir: [0, 1] } });
  R.draw(); const T = N.mapTable(C, [[200, 350], [1000, 350], [1190, 640], [30, 640]]), up = [0, -1];
  for (const [u, v, a] of [[0.7, 0.42, 'axe'], [0.82, 0.38, 'cleaver'], [0.93, 0.46, 'axe'], [0.745, 0.8, 'cleaver'], [0.9, 0.86, 'axe']]) flatFoe(C, T.P, [u, v], 0.42, { arm: a, up, lw: 2.4 + v });
  N.inkSplash(C, [520, 476], 128, 62, [[-14, 0.9, 5], [-4, 1.3, 5], [5, 0.8, 4], [14, 1.2, 6], [27, 0.8, 6], [44, 0.5, 6], [66, 0.6, 6], [96, 0.34, 7], [128, 0.55, 6], [160, 0.3, 7], [-150, 0.28, 6], [-38, 0.5, 6], [-62, 0.3, 7]], { seed: 6 });
  overArm(C, R, 'f', box(400, 352, 640, 450), lt);
  N.inkBottle(C, [342, 432], 12, 0.92); overArm(C, R, 'n', 'M252,300L420,270L560,470L380,540Z', lt);
  return C.svg();
};
