'use strict';
// Aqua Fortis (B+ pass 2026-12-22). A smithy yard at evening. Up on the mounting block he slings strong acid out of a stoppered glass (the
// stopper in his other fist) -> thin at the neck, a torn sheet, drops -> it comes down on the iron shield a crouching foe holds over its head:
// the iron pits through, runs rusty over the edge and gives off brown fume.
// Layers: yard -> foe -> shield -> holes, runs, fume -> block -> him -> acid -> glass -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_aqua_fortis', { land: [780, 280] }), L = [560, 180], r = PV.rng11(5), lit = '#ffd0a0', AC = { body: '#c6cc6a', lite: '#fcffd8', deep: '#565c1c' };
  A2.smithyYard(C); PV.halo(C, [820, 400], 300, 0.35, '#ffb070');
  // the foe: down on its hams under the shield, one arm up behind it, the other hand on the stones
  A2.shadow(C, 900, 602, 190, 18); const F = { spine: [[944, 650], [962, 566], [944, 492], [886, 442], [850, 424]], k: 0.98, face: -1, head: 4, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [760, 560], wr: [716, 588], hand: 'open', sh: [890, 486] }, far: { el: [1010, 400], wr: [900, 300], hand: 'fist', sh: [944, 470] } }; PV.cloak(C, F);
  const H = [[-0.42, 0.06, 0.2], [0.02, -0.5, 0.13], [0.3, 0.42, 0.1], [-0.14, 0.56, 0.085], [-0.66, -0.3, 0.07]], S = A2.ironShield(C, [800, 296], 188, 92, -13, H);
  // him on the block
  const bl = [[-10, 520], [420, 516], [440, 548], [440, 640], [-10, 640]]; C.raw(`<path d="${A2.PL(bl)}" fill="#3a3632" stroke="${INK}" stroke-width="5"/><path d="${A2.PL([[-10, 520], [420, 516], [440, 548], [-10, 554]])}" fill="#8a8074" stroke="${INK}" stroke-width="4"/>`); for (const q of [[[150, 552], [146, 640]], [[322, 550], [330, 640]]]) C.raw(`<path d="${A2.PL(q, false)}" stroke="#15120f" stroke-width="5"/>`); for (let i = 0; i < 40; i++) { const x = 70 + r() * 350, y = 560 + r() * 60; C.raw(`<path d="M${f(x)},${f(y)}l${f(4 + r() * 12)},${f((r() - 0.5) * 4)}" stroke="${r() < 0.5 ? '#6a6258' : '#1e1a17'}" stroke-width="2.4" opacity="0.6"/>`); }
  const o = { at: [208, 296], scale: 0.84, hide: ['flask'] }, gF = [438, 158], gN = [318, 262], m = [492, 190], R = A.fig(C, { torso: 14, head: 0, thigh_n: 22, shin_n: 6, thigh_f: -26, shin_f: 8, apron: -10 }, o, { n: gN, f: gF }); PV.log('al_aqua_fortis', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 250, 536, 150, 10); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffd0a0' });
  // the acid: from the neck, wide and torn, on to the shield
  A.flung(C, [[m[0] + 2, m[1] - 5], [572, 178], [656, 176], [750, 204], [826, 250]], [[m[0] - 2, m[1] + 6], [560, 206], [618, 230], [668, 268], [696, 308]], { seed: 6, body: AC.body, lite: AC.lite, deep: AC.deep, rag: true, op: 0.92, drops: 44, dmax: 7, len: 44, slits: 3 });
  S.clip(() => { for (const q of [[[-0.5, -0.5], [-0.2, -0.7], [0.3, -0.5], [0.2, -0.24], [-0.12, -0.2], [-0.2, 0.1], [-0.3, 0.34], [-0.46, 0.4], [-0.6, 0.3], [-0.68, 0.02]]]) C.raw(`<path d="${smooth(q.map(p => S.Q(...p)), true, 0.8)}" fill="${AC.body}" opacity="0.5" stroke="${AC.lite}" stroke-width="3"/>`); });
  // rusty runs over the near edge
  { const E = (u, d = 0) => { const p = S.Q(u, Math.sqrt(1 - u * u) * 0.97); return [p[0], p[1] + d]; }, run = (u, l, w0, w, b, sd) => A2.roundRun([E(u, -16), [E(u)[0] - 1, E(u)[1] + l * 0.45], [E(u)[0] - 2, E(u)[1] + l]], w0, w, b, sd);
    A.coat(C, [smooth([S.Q(-0.98, 0.1), S.Q(-0.86, 0.02), S.Q(-0.72, 0.5), S.Q(-0.52, 0.72), S.Q(-0.44, 0.88), E(-0.47, 10), E(-0.6, 12), E(-0.84, 10)], true, 0.8), run(-0.79, 118, 20, 4.4, 7.4, 3), run(-0.56, 50, 22, 5, 8, 5)], [[[S.Q(-0.9, 0.16), S.Q(-0.76, 0.48), S.Q(-0.58, 0.76)], 3]], { col: '#94562a', dark: '#2a1006', lite: '#f0b470', lw: 2.6, dy: 5 }); }
  for (const [u, v, h, s] of [[-0.42, 0.0, 150, 4], [0.04, -0.52, 120, 7], [0.32, 0.36, 96, 9]]) { const p = S.Q(u, v); A.softGas(C, [p, [p[0] + 10, p[1] - h * 0.4], [p[0] + 34, p[1] - h * 0.75], [p[0] + 44, p[1] - h]], 12, 40, { seed: s, n: 10, body: '#a8683a', shade: '#4a2814', lite: '#e8b888', op: 0.8, curls: 3 }); }
  A.gobs(C, [[742, 236, 5, -1, 1.5], [676, 268, 5, 2.4, 1.4], [880, 206, 4, -0.6, 1.5]], AC);
  // the glass: a squat bottle, near empty; the stopper in the far fist
  const dv = [m[0] - gF[0], m[1] - gF[1]], a = Math.atan2(dv[1], dv[0]) * 57.3 + 90, u = [Math.cos((a - 90) / 57.3), Math.sin((a - 90) / 57.3)]; A.glassVessel(C, [m[0] - u[0] * 160, m[1] - u[1] * 160], a, [[0, 32], [12, 44], [46, 48], [76, 38], [96, 17], [144, 13], [154, 21], [160, 19]], { tint: '#c8d078', far: '#2c3018', rimDark: '#1c200c', lite: '#fdffe8', w: 4, inside: C2 => C2.raw('<path d="M-6,20L64,20V-190H2Z" fill="#c6cc6a" opacity="0.85"/>') });
  A.glassVessel(C, [gN[0] + 2, gN[1] + 14], 20, [[0, 12], [22, 11], [30, 9], [36, 20], [56, 24], [70, 12]], { tint: '#c8d078', far: '#5a6030', rimDark: '#2a3010', lite: '#fdffe8', w: 3 });
  R.top(['hand_n', 'hand_f']);
  return C.svg();
};
