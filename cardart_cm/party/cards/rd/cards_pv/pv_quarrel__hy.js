'use strict';
// Quarrel (repair 2026-12-21). Waist up at the left, the bow at his cheek, just loosed -> the bolt has gone in under the near
// foe's collarbone and its head stands out of its back -> the foe is thrown back on its heels, both hands flung up -> the point
// stops a hand short of the second, who shrinks away from it (Pierce).
// 3D: inside a timber barn by day, light coming in between the boards; the foes a stride and a half and three strides off.
// Layers: boards, post, shafts of light -> foe two -> foe one -> bolt -> him, bow (bow3), fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quarrel', { land: [640, 240] }), s = 0.98, o = { at: [150, 474], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] };
  A.barn(C, { L: [620, 100], seed: 12, posts: [588], rails: [92, 452] });
  const LT = [520, 40], R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] + 14 * s, hj[1] - 20 * s];
  const Q = A.aim(C, {}, o, { butt: cheek, deg: 4, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  const b3 = { s, state: 'loosed', cant: 40 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir;
  A.cloak(C, { spine: [[1010, 660], [1014, 520], [1022, 400], [1046, 320], [1050, 262]], k: 0.72, face: -1, head: -10, L: LT, lit: '#ecd8a8', seed: 9, eyes: 'wide', shadow: false, glow: 0.4, rimW: 3, far: { el: [1010, 420], wr: [966, 372], hand: 'open' }, near: { el: [1000, 440], wr: [944, 412], hand: 'open', flip: true } });
  const F = { spine: [[716, 670], [712, 520], [742, 395], [788, 296], [786, 222]], k: 0.9, face: -1, head: 8, L: LT, lit: '#ecd8a8', seed: 4, eyes: 'wide', shadow: false, far: { el: [684, 206], wr: [672, 128], hand: 'open', flip: true }, near: { el: [716, 432], wr: [628, 392], hand: 'open', flip: true } };
  const M = A.cloakAt(C, F), en0 = A.crossings(M.outline, m0, u), P1 = t => [m0[0] + u[0] * t, m0[1] + u[1] * t], ti = en0[0] + 34, tx = en0[en0.length - 1], L = tx - ti + 210, tip = P1(tx + 72), en = P1(ti), ex = P1(tx);
  A.streak(C, P1(20), P1(ti - 100), 15);
  A.bolt(C, tip, u, L, { w: 15, head: 'iron', keep: [0, 90], vane: '#e8dcb8' });
  A.cloak(C, F); A.pierce(C, en, u, 1.05, { runs: [[2, 74], [-9, 30]], lit: '#ecd8a8' });
  A.bolt(C, tip, u, L, { w: 15, keep: [Math.hypot(tip[0] - en[0], tip[1] - en[1]) - 2, L + 9], vane: '#e8dcb8' });
  for (const [d, dy, r] of [[14, 16, 5], [40, 24, 4], [62, 14, 3], [26, 40, 3.4]]) P.bloodDrop(C, [ex[0] + d, ex[1] + dy], r);
  const X = A.bowman(C, Q, o, b3);
  A.log('pv_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} en ${en.map(Math.round)} ex ${ex.map(Math.round)}`);
  return C.svg();
};
