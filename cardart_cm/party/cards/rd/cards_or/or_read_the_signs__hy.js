'use strict';
// Weathercock (or_read_the_signs; OT, 2026-12-23). The top of a church tower at a windy sunrise. The Augur steadies the vane's arm in her fist, her other hand on the parapet -> the great copper cockerel over her swings on its spindle and points -> far below, where its beak points, black figures with axes are coming in along the road.
// Anchor: the cockerel. Layers: country, road, foes -> spire, spindle -> her -> parapet -> her far hand on it -> vane, cock -> her near fist round the arm.
const { K, PV, Q, hy, f, N, Y, overArm, box, SOFT } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_read_the_signs', { land: [620, 220] }), lit = '#ffe4b0'; require('../parts_ors').steepleView2(C);
  for (const [t, k, i] of [[0.28, 0.062, 1], [0.36, 0.075, 2], [0.68, 0.13, 5], [0.8, 0.158, 6]]) { const e = N.steepleRoad(t), [x, y] = e.p; C.raw(`<path d="M${x - 40 * k},${y}L${x + 30 * k},${y}L${x - 260 * k},${y + 150 * k}L${x - 330 * k},${y + 150 * k}Z" fill="#2c2416" opacity="0.5"/>`); const M = Y.foe(C, [[x, y], [x, y - 130 * k], [x - 3 * k, y - 260 * k], [x - 8 * k, y - 360 * k], [x - 16 * k, y - 420 * k]], k, -1, { L: [960, 200], lit: '#fff0c8', eyes: 'open', seed: i, head: 4, rimW: 1.8, glow: 0.1, folds: 3 }); if (i > 1) { const w = [x - 170 * k, y - 330 * k]; M.axe([x - 50 * k, y - 340 * k], [x - 120 * k, y - 270 * k], w, -100, 170 * k, 100 * k, -1, 150 * k); } }
  const c = [636, 372]; N.spire(C, [636, 462], 660, 96);
  const lt = { dx: 5, dy: 4, rim: lit }, g = [482, c[1]], R = Q.seer(C, { cls: 'oracle_augur', at: [262, 570], scale: 1.36, torso: 8, head: -8, lit: lt }, { n: { to: g, hand: 'fist', abs: -78, dir: [-0.1, 1] }, f: { to: [496, 548], hand: 'flat', abs: 3, dir: [0, 1] } });
  R.draw(); require('../parts_orz').towerTop(C, -20, 566, 526, 578); N.parapet(C, -20, 90, 578, [[-20, 90]], { mh: 74 }); C.raw(`<ellipse cx="470" cy="566" rx="86" ry="9" fill="#120c08" opacity="0.55" ${SOFT}/>`); overArm(C, R, 'f', 'M384,440H620V612H230V524H384Z', lt);
  N.vaneArm(C, c, 430, 850, 450); N.copperCock(C, [636, c[1] - 8], 0.98, -2); overArm(C, R, 'n', box(286, 300, 560, 640), lt);
  return C.svg();
};
