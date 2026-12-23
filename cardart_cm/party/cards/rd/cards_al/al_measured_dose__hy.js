'use strict';
// Dram, al_measured_dose (B+ pass 2026-12-22, second round). Very close, over an apothecary's counter by lamplight. By its stem he holds up a small glass, one line scratched round it; from a little
// flask in the other hand the last drop is falling -> the liquor stands exactly at the line. The bulwark has leant right in to watch it. Layers: drawers -> bulwark -> him -> flask, far hand -> glass -> near hand -> drop.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), M4 = require('../parts_al4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [560, 330] }), lit = '#ffd890'; A3.drawerWall(C, { L: [560, 130] });
  const G = [566, 556], k = 1.28, ob = { cls: 'bulwark', at: [1000, 800], scale: 1.9, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll'] }, B = A.fig(C, { torso: 6, head: 16 }, ob, {}); PV.log('al_meas', `B head ${B.bbox('head').map(Math.round)}`); K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  // both his arms solved: the far one up out of a clear elbow with the little flask, the near one's fingers closed round the stem, under the bowl
  const pour = X => A2.bigFlask(X, [488, 158], 116, 1.0, '#d8842a', { shape: 0, level: 0.5, cork: null }), R = M4.man(C, { torso: 6, head: 16 }, { at: [112, 800], scale: 1.9, hide: ['flask'], fore: [1, 1.2], lit: { dx: 5, dy: 3, rim: lit } }, { f: { to: [468, 178], hand: 'clasp', span: 0.9, fore: [0.86, 1.02] }, n: { to: [548, 500], hand: 'clasp', span: 0.7, fore: [1, 1.3] } }); R.put(); pour(C); R.put({ arms: 'f' });
  const d = A3.dramGlass(C, G, k); R.put({ arms: 'n' });
  { const p = [574, 250]; C.raw(`<path d="${smooth([[p[0], p[1] - 20], [p[0] + 3, p[1] - 9], [p[0] + 9, p[1] + 2], [p[0] + 5, p[1] + 10], [p[0] - 5, p[1] + 10], [p[0] - 9, p[1] + 2], [p[0] - 3, p[1] - 9]], true, 0.8)}" fill="#d8842a" stroke="#1c0c04" stroke-width="4"/><circle cx="${p[0] - 3}" cy="${p[1] + 2}" r="3" fill="#fff4d0"/>`); } PV.halo(C, d.surf, 80, 0.35, '#ffc060');
  return C.svg();
};
