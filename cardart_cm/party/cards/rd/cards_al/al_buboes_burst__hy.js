'use strict';
// Buboes Burst (B+ pass 2026-12-22). A pest-house ward. One great foe, side on, its back arched: up its neck, shoulder and back the swellings,
// no two of a size, go all at once -> the gouts take the two others across the aisle: one flings its arm over its eyes, one is spun away.
// At our end he turns his back on it under a raised corner of his cloak.
// Layers: ward -> two foes -> gouts -> great foe -> swellings -> him -> cloak -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_buboes_burst', { land: [640, 260] }), c = A2.pestWard(C), L = [900, 120], lit = '#e8e8a0', S = (x, z, o) => { const p = c.P(x, 0, z), k = c.s(z) * 1.8 / 490; A2.shadow(C, p[0], p[1], 110 * k, 14 * k); return E3.stand(C, p, k, Object.assign({ L, lit, glow: 0.3 }, o)); };
  S(1.12, 2.6, { bend: [0, 6, 18, 44, 62], face: -1, head: 22, eyes: 'wide', seed: 4, near: { el: [-52, -190], wr: [-112, -262], hand: 'open', sh: [22, -254] }, far: { el: [126, -210], wr: [170, -140], hand: 'open', sh: [70, -250] } });
  S(1.5, 2.05, { bend: [-30, -10, 10, 44, 70], face: 1, head: 24, eyes: 'wide', seed: 9, near: { el: [30, -170], wr: [96, -120], hand: 'open', sh: [26, -250] } });
  // the great one, facing left, thrown back
  const F = { spine: [[500, 700], [510, 580], [532, 460], [534, 350], [492, 286]], k: 1.32, face: -1, head: -8, L, lit, eyes: 'wide', seed: 6, glow: 0.32, nearTop: true, near: { el: [398, 474], wr: [458, 402], hand: 'open', sh: [520, 392] }, far: { el: [420, 440], wr: [350, 520], hand: 'open', sh: [470, 380] } }, M = PV.cloakAt(C, F);
  PV.halo(C, [580, 330], 320, 0.4, '#d8dc98');
  const Q = (i, o) => M.at(i, o); PV.cloak(C, F);
  const tear = [Q(27.2, -0.7), Q(26, -1.0), Q(23, -1.0), Q(19, -1.0), Q(15.4, -0.98), Q(14, -0.78), Q(15.6, -0.6), Q(17.4, -0.62), Q(18.4, -0.4), Q(20.6, -0.44), Q(21.6, -0.26), Q(23.4, -0.42), Q(24.6, -0.36), Q(25.6, -0.52)], N = (i, o, dx, dy) => { const p = Q(i, o); return [p[0] + dx, p[1] + dy]; };
  const LM = [[...N(15.6, -0.8, 2, 0), 24, null], [...N(20.6, -0.5, -6, 8), 27, null], [...N(18.8, -0.84, 10, 6), 43, 4], [...N(26.6, -0.5, 0, -8), 25, null], [...N(23.6, -0.76, 14, -14), 72, -40], [...N(24, -0.4, -10, 4), 21, null], [...N(18, -0.5, 0, 16), 16, null], [...N(16.6, -0.62, 0, 8), 13, null]];
  const G = { body: '#c4b450', lite: '#fbf4b4', deep: '#4a3e10' }; A2.buboMass(C, tear, LM, { seed: 4 }); const O = i => [LM[i][0], LM[i][1]], pt = (i, k) => [LM[i][0] + Math.cos(LM[i][3] / 57.3) * LM[i][2] * k, LM[i][1] + Math.sin(LM[i][3] / 57.3) * LM[i][2] * k];
  A2.openSide(C, O(2), LM[2][2] * 0.92, LM[2][3], { seed: 5 }); A2.openSide(C, O(4), LM[4][2] * 0.92, LM[4][3], { seed: 8 });
  A2.spew(C, pt(4, 0.3), [850, 316], 170, { seed: 5, sag: 62, w0: 47, tear: 14, drops: 46, ...G }); A2.spew(C, pt(2, 0.34), [880, 500], 96, { seed: 8, sag: 46, w0: 27, tear: 12, drops: 26, ...G });
  A.gobs(C, [[640, 150, 11, -1.2, 1.5], [604, 120, 7, -1.5, 1.6], [676, 104, 8, -1, 1.5], [720, 80, 5, -0.7, 1.4], [566, 168, 6, -2, 1.5], [936, 230, 9, 0.6, 1.6], [960, 420, 8, 0.4, 1.5], [840, 420, 7, 1.2, 1.5]], G); 
  // him, near us, his back to it, the cloak dragged up between
  const o = { at: [150, 600], scale: 1.08, mirror: true, hide: ['flask'] }, gN = [282, 214], R = A.fig(C, { torso: -2, head: 24 }, o, { n: gN }); PV.log('al_buboes', `dn ${R.dn} head ${R.bbox('head').map(Math.round)} sh ${R.J('upperarm_n').map(Math.round)} el ${R.J('forearm_n').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#e8ecb0' });
  const W = A2.drape(C, [[284, 202], [306, 224], [318, 330], [330, 470], [342, 640], [150, 640], [160, 520], [178, 430], [206, 350], [250, 268]], [[[286, 218], [276, 340], [258, 480], [246, 640]], [[294, 222], [298, 350], [292, 500], [296, 640]], [[274, 232], [236, 350], [206, 470], [196, 640]]], { seed: 5 }); W.clip(() => A.gobs(C, [[320, 372, 8, 1.4, 1.6], [326, 440, 6, 1.5, 1.8], [308, 300, 6, 1.4, 1.5]], G));
  R.top(['hand_n']);
  return C.svg();
};
