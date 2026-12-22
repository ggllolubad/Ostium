'use strict';
// Silvered Quarrel (repair 2026-12-21). Moonlight on a bare crag: a foe stands up there behind its ward, a shell of pale light -> from
// below, at the left, he has loosed a silver-headed bolt -> the shell has burst where it struck, the whole near side gone to flying
// plates -> and the bolt is in the foe's breast.
// 3D: he stands on the turf under the crag, seen whole; the shell stands round the foe on its top.
// Layers: sky, moon -> crag, turf -> foe -> shell, open toward him -> streak, bolt -> plates -> him, bow3.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silvered_quarrel', { land: [820, 260] }), s = 0.74, lit = '#d4e4f4', r = A.rng11(8), o = { at: [212, 380], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: -6, thigh_f: -12, shin_f: 6, thigh_n: 8 };
  A.nightSky(C, { moon: [560, 110], mr: 56, hor: 500, top: '#122040', low: '#4a628a', glow: '#d0e0f4', seed: 14, roofs: [[[-10, 500], [-10, 420], [150, 372], [300, 428], [430, 396], [600, 452], [760, 430], [900, 500]]], tone: ['#22304a'] });
  A.turf(C, { gy: 494, L: [420, 480], lit: '#a8bcd0', mid: '#2c3a4c', dark: '#0c1018', seed: 9 }); A.crag(C, { x0: 716, top: 452, seed: 7 });
  const F = { spine: [[926, 450], [924, 390], [918, 322], [926, 262], [944, 226]], k: 0.58, face: -1, head: -12, L: [600, 160], lit, eyes: 'wide', seed: 5, glow: 0.24, rimW: 3, far: { el: [872, 262], wr: [846, 206], hand: 'open' }, near: { el: [984, 316], wr: [1026, 262], hand: 'open', sh: [950, 280] } }, M = A.cloakAt(C, F);
  const R0 = A.hero(C, base, o), hj = R0.J('head'), bt = [hj[0] + 14 * s, hj[1] - 20 * s], T = [906, 312], dg = Math.round(Math.atan2(T[1] - bt[1], T[0] - bt[0]) * 180 / Math.PI), Q = A.aim(C, base, o, { butt: bt, deg: dg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.25 }, X0 = A.bow3(new (require('../kit').Card)('x', { back: false }), Q.B, b3), m = X0.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], e = A.crossings(M.outline, m, u)[0];
  A.log('pv_silvered_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} deg ${dg} m ${m.map(Math.round)} e ${Math.round(e)} feet ${R0.J('foot_n').map(Math.round)}`);
  A.halo(C, [926, 300], 320, 0.4, '#a8d0ff'); A.cloak(C, F); A.wardEgg(C, [926, 312], 168, 218, { open: [142, 226], seed: 6 });
  A.pierce(C, P1(e + 30), u, 0.7, { runs: [[0, 70], [9, 40]], lit, seed: 4 }); A.streak(C, P1(20), P1(e - 160), 16, { lines: 4, col: '#e8f4ff', op: 0.9 });
  C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e + 74), u, 236, { w: 15, head: 'silver', keep: [44, 250], vane: ['#ffffff', '#c4d4e4'] }); C.raw('</g>');
  A.wardPlates(C, [[742, 246, 34], [716, 318, 24], [764, 384, 30], [690, 380, 16], [700, 208, 18], [776, 176, 24], [660, 268, 13], [736, 432, 15], [640, 350, 10], [806, 224, 15], [800, 420, 12], [668, 170, 10]], { seed: 9 });
  { const g = P1(e + 22); A.halo(C, g, 90, 0.7, '#f0f8ff'); }
  for (const q of ['foot_f', 'foot_n']) { const a = R0.J(q); C.raw(`<ellipse cx="${f(a[0] + 8)}" cy="${f(a[1] + 14)}" rx="42" ry="7" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  A.bowman(C, Q, o, b3); return C.svg();
};
