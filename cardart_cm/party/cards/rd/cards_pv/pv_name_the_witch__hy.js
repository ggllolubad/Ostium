'use strict';
// Name the Witch (repair 2026-12-21). Evening light in a planked upper room: from the right he holds a sealed writ out at arm's length,
// the name on it for all to see -> the foe at the left knows it, and shrinks from it, a hand thrown up -> the shell of light it had
// hidden behind has cracked open on the side toward the writ and is coming away in plates.
// 3D: the two a stride and a half apart, seen side on; the sheet hangs from his far fist between them, its face to us.
// Layers: room -> foe -> shell, plates -> him -> writ -> far fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_name_the_witch', { land: [560, 200] }), s = 0.92, lit = '#ffdca0', o = { at: [872, 424], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 4, head: 2, thigh_f: -14, thigh_n: 8 };
  A.loft(C, { win: [470, 56, 560, 190], seed: 11, wood: [126, 92, 60], day: '#ffd890' });
  const F = { spine: [[232, 620], [236, 520], [226, 410], [206, 320], [190, 266]], k: 0.92, face: 1, head: 6, L: [520, 120], lit, eyes: 'wide', seed: 8, glow: 0.24, near: { el: [296, 372], wr: [316, 262], hand: 'open', sh: [234, 326] }, far: { el: [128, 420], wr: [92, 500], hand: 'open', sh: [170, 336] } };
  A.halo(C, [206, 380], 360, 0.3, '#a8d0ff'); A.cloak(C, F); A.wardEgg(C, [214, 372], 206, 326, { open: [-42, 36], seed: 9, cracks: 6 });
  A.wardPlates(C, [[388, 300, 34], [404, 410, 26], [378, 486, 20], [350, 178, 24], [432, 236, 18], [452, 330, 13], [420, 500, 13], [396, 150, 13], [388, 560, 16], [330, 540, 11]], { seed: 6 });
  const R0 = A.hero(C, base, o), hj = R0.J('head'), g = [hj[0] - 196 * s, hj[1] - 6 * s], Qf = A.reach(C, base, 'f', g, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qf.pose, o), hf = R.fist('f');
  A.log('pv_name_the_witch', `f ${Qf.d.toFixed(1)} hf ${hf.map(Math.round)}`);
  R.put(); A.writ(C, [hf[0] - 2, hf[1] + 4], 196, 250, { lean: 3, at: 0.9, seed: 12 }); A.figDraw(C, R, Qf.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null });
  return C.svg();
};
