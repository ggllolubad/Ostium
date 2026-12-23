'use strict';
// Bloodied Oath (batch bw-A, 2026-12-22). A chapel floor, candles on the altar step beyond. His door stands on the tiles with its bare iron edge toward us; earlier oaths are cut in its boards ->
// his gauntlet shuts on that edge and stays shut -> blood comes out between the fingers, runs down the planks, round and through the marks, and pools on the tiles. Anchor: fist on iron. Layers: chapel -> forearm -> door -> marks -> blood -> fingers -> drops, pool.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), B = require('../parts_bw3'), X = require('../parts_x1'), OE = require('../parts_grip'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_bloodied_oath', { land: [420, 230] }); Z.chapelLow(C, {});
  const R = W.him(C, {}, { at: [30, 520], scale: 2.1, lit: { dx: -5, dy: 5, rim: '#ffcf90' } }, { n: { to: [330, 226], len: 1.5, bend: 1 } }); R.top('n', ['upper', 'fore'], true);
  Z.soft(C, 640, 604, 330, 20, 0.6); const q = [[414, -40], [830, 62], [812, 536], [426, 596]], P = Z.hisDoor(C, q, { edge: null, kn: 'r', lx: 1, sk: 1.9, tally: false });
  // the bare iron edge, toward us
  X.body(C, `M352,-40L414,-40L426,596L372,584Z`, { col: '#a4acb2', dark: '#22262b', lite: '#fff4dc', w: 8, r: 10, sh: [-8, 4], kl: 0.9 }); X.line(C, [[410, -40], [421, 592]], 5, '#ffffff', 0.9); for (const [x, y] of [[374, 120], [384, 402], [390, 520]]) X.line(C, [[x, y], [x + 16, y + 11]], 4, '#3a4046', 0.85); for (const y of [44, 452, 556]) PV.rivet(C, [y < 100 ? 384 : 398, y], 8, '#d0d4d6');
  Z.carved(C, P, [['tally', 0.1, 0.6, 0.2, 0.13], ['key', 0.44, 0.2, 0.16, 0.13], ['ship', 0.4, 0.61, 0.2, 0.12], ['tally', 0.66, 0.27, 0.17, 0.12], ['hand', 0.7, 0.61, 0.15, 0.13]], { w: 7 });
  // blood: from under the fingers, down the boards, caught by the cuts
  Z.bloodSheet(C, [[404, 300], [440, 312], [476, 314], [512, 298]], [[398, 588, 13], [420, 470, 9], [444, 592, 17], [464, 452, 10], [486, 584, 14], [504, 420, 9], [522, 500, 11]]);
  OE.overEdge(C, [420, 230], 4, 3.6); for (const [x, y, l] of [[520, 206, 40], [530, 244, 74], [516, 286, 30], [462, 222, 20]]) PV.bleed(C, [x, y], l, 7, x + l);
  A.pool(C, [450, 600], 120, 13, { body: '#6a100c', lit: '#c03020' }); for (const [x, y, r] of [[600, 596, 6], [630, 604, 4], [340, 600, 6], [566, 606, 5]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${r * 1.8}" ry="${r * 0.7}" fill="#8c1812" stroke="#2a0504" stroke-width="2"/>`);
  return C.svg();
};
