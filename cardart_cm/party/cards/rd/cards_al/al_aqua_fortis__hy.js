'use strict';
// Aqua Fortis (B+ pass 2026-12-22). A smithy yard at evening. Up on the mounting block he slings strong acid out of a big glass, one hand on
// its neck, the other under its belly -> thin at the neck, a torn sheet, drops -> it comes down on the iron shield a crouching foe holds over its head:
// the iron pits through, runs rusty over the edge and gives off brown fume.
// Layers: yard -> foe -> shield -> holes, runs, fume -> block -> him -> acid -> glass -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_aqua_fortis', { land: [780, 280] }), L = [560, 180], r = PV.rng11(5), lit = '#ffd0a0', AC = { body: '#c6cc6a', lite: '#fcffd8', deep: '#565c1c' };
  A2.smithyYard(C); PV.halo(C, [820, 400], 300, 0.35, '#ffb070');
  // the foe: down on its hams under the shield, one arm up behind it, the other hand on the stones
  A2.shadow(C, 900, 602, 190, 18); const F = { spine: [[944, 650], [962, 566], [944, 492], [886, 442], [850, 424]], k: 0.98, face: -1, head: 4, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [760, 560], wr: [716, 588], hand: 'open', sh: [890, 486] }, far: { el: [1010, 400], wr: [900, 300], hand: 'fist', sh: [944, 470] } }; PV.cloak(C, F);
  const H = [[-0.42, 0.06, 0.2], [0.02, -0.5, 0.13], [0.3, 0.42, 0.1], [-0.14, 0.56, 0.085], [-0.66, -0.3, 0.07]], S = A2.ironShield(C, [800, 296], 188, 92, -13, H);
  // him on the block
  const bl = [[-10, 520], [420, 516], [440, 548], [440, 640], [-10, 640]]; C.raw(`<path d="${A2.PL(bl)}" fill="#3a3632" stroke="${INK}" stroke-width="5"/><path d="${A2.PL([[-10, 520], [420, 516], [440, 548], [-10, 554]])}" fill="#8a8074" stroke="${INK}" stroke-width="4"/>`); for (const q of [[[150, 552], [146, 640]], [[322, 550], [330, 640]]]) C.raw(`<path d="${A2.PL(q, false)}" stroke="#15120f" stroke-width="5"/>`); for (let i = 0; i < 40; i++) { const x = 70 + r() * 350, y = 560 + r() * 60; C.raw(`<path d="M${f(x)},${f(y)}l${f(4 + r() * 12)},${f((r() - 0.5) * 4)}" stroke="${r() < 0.5 ? '#6a6258' : '#1e1a17'}" stroke-width="2.4" opacity="0.6"/>`); }
  const o = { at: [208, 321], scale: 0.84, hide: ['flask'] }, gF = [438, 158], gN = [318, 262], m = [492, 190], R = M4.man(C, { torso: 14, head: 0, thigh_n: 22, shin_n: 8, thigh_f: -22, shin_f: 13, foot_f: 4, apron: -10 }, { ...o, fore: [1, 1.3], lit: { dx: 5, dy: 3, rim: '#ffd0a0' } }, { n: { to: [366, 172], hand: 'under', turn: 14 }, f: { to: gF, hand: 'clasp', span: 1.2, front: true } }); for (const j of ['foot_n', 'foot_f']) { const e = R.J(j); A2.shadow(C, e[0] + 14, e[1] + 20, 50, 7); PV.log('al_aqua', j + ' ' + e.map(Math.round)); } R.put();
  // the acid: from the neck, wide and torn, on to the shield
  A.flung(C, [[m[0] + 2, m[1] - 5], [572, 178], [656, 176], [750, 204], [826, 250]], [[m[0] - 2, m[1] + 6], [560, 206], [618, 230], [668, 268], [696, 308]], { seed: 6, body: AC.body, lite: AC.lite, deep: AC.deep, rag: true, op: 0.92, drops: 44, dmax: 7, len: 44, slits: 3 });
  S.clip(() => { for (const q of [[[-0.5, -0.5], [-0.2, -0.7], [0.3, -0.5], [0.2, -0.24], [-0.12, -0.2], [-0.2, 0.1], [-0.3, 0.34], [-0.46, 0.4], [-0.6, 0.3], [-0.68, 0.02]]]) C.raw(`<path d="${smooth(q.map(p => S.Q(...p)), true, 0.8)}" fill="${AC.body}" opacity="0.5" stroke="${AC.lite}" stroke-width="3"/>`); });
  // rusty runs over the near edge
  S.clip(() => { for (const [i, [u, v, k]] of H.entries()) if (i !== 1) for (let m = 0; m < 2 + (i % 2); m++) { const a = S.Q(u + (m - 0.6) * k * 0.6, v + k * 0.7), l = 24 + ((i * 17 + m * 29) % 40); A.runTo(C, [a, [a[0] - 3, a[1] + l * 0.5], [a[0] - 4, a[1] + l]], 3, 1.6, { col: '#a4562a', rim: '#4a1e0c', lite: '#e8a868', lw: 1, seed: i * 3 + m }); } });
  for (const [u, l, z] of [[-0.66, 74, 2.4], [-0.52, 26, 1.8], [-0.3, 48, 2.2], [0.2, 34, 2], [0.5, 58, 2.2]]) { const p = S.Q(u, Math.sqrt(1 - u * u) * 0.98); A.runTo(C, [[p[0], p[1] - 4], [p[0] - 2, p[1] + l * 0.5], [p[0] - 1, p[1] + l]], z * 1.4, z, { col: '#a4562a', rim: '#4a1e0c', lite: '#e8a868', lw: 1.2, seed: Math.round(l) }); A.gobs(C, [[p[0] - 1, p[1] + l + 16, z * 1.2, 1.57, 1.6]], { body: '#a4562a', lite: '#e8a868', deep: '#4a1e0c' }); }
  for (const [u, v, h, s] of [[-0.42, 0.0, 150, 4], [0.04, -0.52, 120, 7], [0.32, 0.36, 96, 9]]) { const p = S.Q(u, v); A.softGas(C, [p, [p[0] + 10, p[1] - h * 0.4], [p[0] + 34, p[1] - h * 0.75], [p[0] + 44, p[1] - h]], 12, 40, { seed: s, n: 10, body: '#a8683a', shade: '#4a2814', lite: '#e8b888', op: 0.8, curls: 3 }); }
  A.gobs(C, [[742, 236, 5, -1, 1.5], [676, 268, 5, 2.4, 1.4], [880, 206, 4, -0.6, 1.5]], AC);
  // the glass: a squat bottle, near empty
  const dv = [m[0] - gF[0], m[1] - gF[1]], a = Math.atan2(dv[1], dv[0]) * 57.3 + 90, u = [Math.cos((a - 90) / 57.3), Math.sin((a - 90) / 57.3)]; A.glassVessel(C, [m[0] - u[0] * 160, m[1] - u[1] * 160], a, [[0, 32], [12, 44], [46, 48], [76, 38], [96, 17], [144, 13], [154, 21], [160, 19]], { tint: '#c8d078', far: '#2c3018', rimDark: '#1c200c', lite: '#fdffe8', w: 4, inside: C2 => { const lv = 40; C2.raw(`<g transform="rotate(${f(-a)})"><rect x="-120" y="${lv}" width="320" height="180" fill="#c6cc6a" opacity="0.85"/><ellipse cx="22" cy="${lv}" rx="62" ry="6" fill="#f0f4b0" stroke="#6c7430" stroke-width="2"/></g>`); } });
  R.put({ arms: true });
  return C.svg();
};
