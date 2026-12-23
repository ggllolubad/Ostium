'use strict';
// Weathercock (or_read_the_signs, or-b2 redraw, 2026-12-22). The top of a church tower at a windy sunrise. The Augur steadies the vane's arm in her hand -> the great copper cockerel over her swings on its spindle and points -> far below, where its beak points, black figures with axes are coming in along the road.
// Anchor: the cockerel. Layers: country, road, foes -> roofs -> spire, spindle -> her -> parapet -> vane, cock -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_read_the_signs', { land: [620, 220] }), lit = '#ffe4b0'; N.steepleView(C);
  for (const [t, k, i] of [[0.28, 0.062, 1], [0.36, 0.075, 2], [0.46, 0.09, 3], [0.56, 0.108, 4], [0.68, 0.13, 5], [0.8, 0.158, 6]]) { const e = N.steepleRoad(t), [x, y] = e.p; C.raw(`<path d="M${x - 40 * k},${y}L${x + 30 * k},${y}L${x - 260 * k},${y + 150 * k}L${x - 330 * k},${y + 150 * k}Z" fill="#2c2416" opacity="0.5"/>`); const M = Y.foe(C, [[x, y], [x, y - 130 * k], [x - 3 * k, y - 260 * k], [x - 8 * k, y - 360 * k], [x - 16 * k, y - 420 * k]], k, -1, { L: [960, 200], lit: '#fff0c8', eyes: 'open', seed: i, head: 4, rimW: 1.8, glow: 0.1, folds: 3 }); if (i > 1) { const s = i % 2 ? 1 : -1, w = [x + s * 150 * k, y - 330 * k]; M.axe([x + s * 50 * k, y - 340 * k], [x + s * 120 * k, y - 270 * k], w, -90 + s * 12, 170 * k, 90 * k, s, 150 * k); } }
  const c = [636, 372]; N.spire(C, [636, 462], 660, 96);
  const o = { at: [262, 566], scale: 1.36 }, g = [470, c[1]], R = O.orac(C, 'oracle_augur', { torso: 8, head: -8 }, o, { n: g, f: [420, 486] }); K.lit(C, () => R.draw({ near: false }), { dx: 7, dy: 5, rim: lit });
  N.parapet(C, -20, 512, 556, [[-20, 90], [380, 500]], { mh: 50 }); K.lit(C, () => R.topF());
  N.vaneArm(C, c, 430, 850, 450); N.copperCock(C, [636, c[1] - 8], 0.98, -2); K.lit(C, () => R.topN(), { dx: 7, dy: 5, rim: lit });
  return C.svg();
};
