'use strict';
// Flagellant's Cord. Chain: the bulwark has put down door and mace and wound the barbed cord round his own forearm ->
// he holds the bound arm up, fist clenched, pulling the cord tight -> its iron barbs bite, and his blood runs out from
// under every turn of it and down the arm (Lose HP) -> the cord's knotted, barbed tail hangs from his elbow; every eye
// in the dark is on him (Taunt), and the barbs stand out of the cord (Thorns).
// The turns are laid across the rig's real forearm, edge to edge (S.wind), so the cord is ON the arm, not beside it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_flagellants_cord', { land: [560, 220] }); P.inkDefs(C);
  K.eyes(C, [[110, 200, 0.9, 0.7], [200, 450, 1.3, 1], [960, 160, 0.8, 0.7], [1030, 380, 1.3, 0.9], [880, 500, 1.1, 0.8]]);
  const pose = { upperarm_n: -84, forearm_n: 24, hand_n: 0, torso: 2, head: 4 };
  const o = { at: [390, 724], scale: 1.7, rot: 0, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
  let R; K.lit(C, () => { R = rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)); });
  const T = S.wind(C, R, 'forearm_n', 'forearm_n', 'hand_n', { turns: 4, t0: 0.2, t1: 0.9, w: 13 });
  // barbs knotted into the cord, standing out of each turn, and the blood they draw: welling under the turn and running
  // down the arm with gravity
  T.forEach((t, i) => { const k = i % 2 ? 0.3 : 0.68, q = [t.p0[0] + (t.p1[0] - t.p0[0]) * k, t.p0[1] + (t.p1[1] - t.p0[1]) * k];
    P.blood(C, [q[0], q[1] + 12], 8, { runs: i % 2 ? 2 : 1, run: 70, fleck: 1 });
    P.spike(C, [q[0], q[1] - 2], i % 2 ? -140 : -40, 22); });
  // the cord's tail: off the lowest turn, hanging by its own weight below the elbow, knotted, a barb in each knot
  const e = T[0].p1, tail = [e, [e[0] + 16, e[1] + 30], [e[0] + 10, e[1] + 90], [e[0] + 22, e[1] + 150], [e[0] + 14, e[1] + 206]];
  S.rope(C, tail, 12);
  for (const q of [tail[2], tail[4]]) { P.spike(C, [q[0] - 9, q[1]], 200, 20); P.spike(C, [q[0] + 9, q[1] + 2], -20, 20); S.knot(C, q, 14); }
  P.bloodDrop(C, [tail[4][0] + 2, tail[4][1] + 40], 6);
  return C.svg();
};
