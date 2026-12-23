'use strict';
// Quarrel (repair 2026-12-21). Waist up at the left, the bow at his cheek, just loosed -> the bolt has gone in under the near
// foe's collarbone and its head stands out of its back -> the foe is thrown back on its heels, both hands flung up -> the point
// stops a hand short of the second, who shrinks away from it (Pierce).
// 3D: inside a timber barn by day, light coming in between the boards; the foes a stride and a half and three strides off.
// Layers: boards, post, shafts of light -> foe two -> foe one -> bolt -> him, bow (bow3), fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), N = require('../parts_pvu'), G = S.G, { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quarrel', { land: [640, 240] }), s = 0.98, o = { at: [150, 474], scale: s, lit: { dx: -4, dy: 3, rim: '#ecd8a8' } };
  A.barn(C, { L: [620, 100], seed: 12, posts: [588], rails: [92, 452] });
  const LT = [520, 40], him = G.bowman(C, { torso: 2, head: 4 }, o, { deg: 4, cant: 40, span: 1.2 }), m0 = him.X.muzzle, u = him.X.u;
  A.cloak(C, { spine: [[1010, 660], [1014, 520], [1022, 400], [1046, 320], [1050, 262]], k: 0.72, face: -1, head: -10, L: LT, lit: '#ecd8a8', seed: 9, eyes: 'wide', shadow: false, glow: 0.2, rimW: 3, col0: '#0a0706', far: { el: [1010, 420], wr: [984, 366], hand: 'open' }, near: { el: [1000, 440], wr: [954, 420], hand: 'open', flip: true } });
  const F = { spine: [[716, 670], [712, 520], [742, 395], [788, 296], [786, 222]], k: 0.9, face: -1, head: 8, L: LT, lit: '#ecd8a8', seed: 4, eyes: 'wide', shadow: false, glow: 0.2, col0: '#0a0706', far: { el: [684, 206], wr: [672, 128], hand: 'open', flip: true }, near: { el: [716, 432], wr: [628, 392], hand: 'open', flip: true } };
  const M = A.cloakAt(C, F), en0 = A.crossings(M.outline, m0, u), P1 = t => [m0[0] + u[0] * t, m0[1] + u[1] * t], ti = en0[0] + 34, tx = en0[en0.length - 1], L = tx - ti + 210, tip = P1(tx + 72), en = P1(ti), ex = P1(tx);
  A.streak(C, P1(20), P1(ti - 100), 15);
  A.bolt(C, tip, u, L, { w: 15, head: 'iron', keep: [0, 96], vane: '#e8dcb8' });
  A.cloak(C, F); S.shot(C, en, u, { L, out: L - Math.hypot(tip[0] - en[0], tip[1] - en[1]), w: 15, k: 1.1, head: 'iron', runs: [[2, 78, 3.6], [-9, 32, 2.8]], seed: 5, vane: '#e8dcb8' });
  N.exitWound(C, [ex[0] + 4, ex[1]], [0.62, 0.78], 0.9, { seed: 4, n: 4 }); him.put();
  return C.svg();
};
