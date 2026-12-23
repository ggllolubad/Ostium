'use strict';
// Buboes Burst (B+ pass 2026-12-22). A pest-house ward. One great foe, side on, its back arched: hood, back and arm are broken out in dark crusted
// sores of every size, and all of them go at once: green matter spatters short and ragged every way -> the two others across the aisle flinch from it.
// At our end he turns his back on it under a raised corner of his cloak.
// Layers: ward -> two foes -> great foe -> sores -> spatter -> him -> cloak -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_buboes_burst', { land: [640, 260] }), c = A2.pestWard(C), L = [900, 120], lit = '#e8e8a0', S = (x, z, o) => { const p = c.P(x, 0, z), k = c.s(z) * 1.8 / 490; A2.shadow(C, p[0], p[1], 110 * k, 14 * k); return E3.stand(C, p, k, Object.assign({ L, lit, glow: 0.3 }, o)); };
  S(0.98, 2.75, { bend: [10, 12, 26, 56, 80], face: -1, head: 26, eyes: 'wide', seed: 4, near: { el: [-30, -180], wr: [40, -130], hand: 'open', sh: [34, -254] }, far: { el: [140, -200], wr: [176, -120], hand: 'open', sh: [82, -250] } });
  S(1.42, 2.05, { bend: [-10, -10, -6, 10, 24], face: -1, head: 8, eyes: 'wide', seed: 9, nearTop: true, near: { el: [-86, -170], wr: [-14, -224], hand: 'open', sh: [-16, -248] }, far: { el: [90, -180], wr: [110, -96], hand: 'open', sh: [40, -250] } });
  // the great one, facing left, thrown back
  const F = { spine: [[500, 700], [510, 580], [532, 460], [534, 350], [492, 286]], k: 1.32, face: -1, head: -8, L, lit, eyes: 'wide', seed: 6, glow: 0.32, nearTop: true, near: { el: [398, 474], wr: [458, 402], hand: 'open', sh: [520, 392] }, far: { el: [420, 440], wr: [350, 520], hand: 'open', sh: [470, 380] } }, M = PV.cloakAt(C, F);
  PV.halo(C, [580, 330], 320, 0.4, '#d8dc98');
  PV.cloak(C, F); const Q = (i, o) => M.at(i, o);
  // the sores: [x, y, size, wet, squash, turn], no two alike, thick over the shoulder and thinning away from it
  const SR = [[...Q(23.6, -0.6), 27, 1, 0.8, 30], [...Q(21, -0.78), 15, 0.7, 0.7, 60], [...Q(19.2, -0.42), 21, 1, 0.8, -10], [...Q(16.4, -0.72), 24, 1, 0.75, 70], [...Q(14.6, -0.3), 13, 0.5, 0.8, 0], [...Q(12.2, -0.66), 17, 0.8, 0.75, 80], [...Q(9.4, -0.4), 11, 0.4, 0.8, 20], [...Q(25.8, -0.28), 12, 0.5, 0.8, 20], [...Q(21.8, -0.12), 14, 0.7, 0.8, 0], [...Q(17.2, -0.06), 9, 0.4, 0.9, 0], [500, 170, 16, 0.8, 0.8, 50], [466, 112, 10, 0.4, 0.8, 40], [536, 236, 19, 1, 0.75, 60], [486, 226, 8, 0.4, 0.9, 0], [430, 452, 20, 1, 0.8, -40], [398, 488, 12, 0.6, 0.8, 10], [470, 422, 11, 0.6, 0.8, -30], [442, 500, 8, 0.3, 0.9, 0], [Q(20, -0.95)[0], Q(20, -0.95)[1], 10, 0.6, 0.6, 85]];
  SR.forEach(([x, y, R, w, sq, a], i) => A2.crustSore(C, [x, y], R, { seed: i * 3 + 2, wet: w, sq, a }));
  for (const [k, deg, re, n, sp] of [[0, -40, 150, 46, 70], [3, 0, 130, 38, 64], [12, -62, 100, 28, 64], [2, -100, 62, 16, 80], [14, -150, 104, 28, 60], [5, 20, 96, 22, 60], [10, -90, 70, 16, 70], [1, -14, 120, 20, 60]]) A2.spray(C, [SR[k][0], SR[k][1]], deg, re, { seed: 5 + k * 3, n, spread: sp });
  A.gobs(C, [[812, 330, 7, 1.4, 1.5], [838, 372, 5, 1.5, 1.7], [796, 398, 4, 1.5, 1.5], [936, 372, 7, 1.5, 1.6], [960, 420, 5, 1.5, 1.8], [920, 440, 4, 1.5, 1.4]], { body: '#7ea838', lite: '#dcf48c', deep: '#1e2c0a' });
  // him, near us, his back to it, the cloak dragged up between
  const o = { at: [150, 600], scale: 1.08, mirror: true, hide: ['flask'] }, gN = [282, 214], R = A.fig(C, { torso: -2, head: 24 }, o, { n: gN }); PV.log('al_buboes', `dn ${R.dn} head ${R.bbox('head').map(Math.round)} sh ${R.J('upperarm_n').map(Math.round)} el ${R.J('forearm_n').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#e8ecb0' });
  const W = A2.drape(C, [[284, 202], [306, 224], [318, 330], [330, 470], [342, 640], [150, 640], [160, 520], [178, 430], [206, 350], [250, 268]], [[[286, 218], [276, 340], [258, 480], [246, 640]], [[294, 222], [298, 350], [292, 500], [296, 640]], [[274, 232], [236, 350], [206, 470], [196, 640]]], { seed: 5 }); W.clip(() => A.gobs(C, [[320, 372, 8, 1.4, 1.6], [326, 440, 6, 1.5, 1.8], [308, 300, 6, 1.4, 1.5]], { body: '#7ea838', lite: '#dcf48c', deep: '#1e2c0a' }));
  R.top(['hand_n']);
  return C.svg();
};
