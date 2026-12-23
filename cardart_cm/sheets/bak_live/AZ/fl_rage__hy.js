'use strict';
// Mead, fl_rage (B+ pass 2026-12-22). A camp by night against the wall of a ruined house, a great fire burning low in front. He drinks from a big horn held high and slanting -> the firelight throws his own shadow from his boots
// across the ground and up the wall, far bigger than he is, pack and all, drinking as he drinks. Layers: wall -> shadow -> him -> horn, mead -> fist -> fire.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_rage', { land: [620, 330] }), lit = '#ffb068'; A3.campWall(C, { L: [620, 300] }); const r = PV.rng11(5);
  const S = 0.72, HW = 46, o = { at: [772, 392], scale: S, mirror: true, lit: { dx: 6, dy: 3, rim: lit } }, base = { torso: -10, head: -18, thigh_n: 8, shin_n: 4, thigh_f: -12, shin_f: 8 }, X = () => new (require('../kit').Card)('x', { back: false }), h = A.fig(X(), base, o, {}).bbox('head'), m = [h[0] + 1, h[3] - 40 * S - 6], e = [m[0] - 104, m[1] - 92], ft = [772, 602];
  const horn = C2 => M4.horn4(C2, m, e, HW, -34), g = M4.horn4(X(), m, e, HW, -34), R = M4.man(C, base, o, { f: { to: g.at(0.42), grip: g.dir(0.42), front: true, maxBend: 70, held: horn }, n: {} });
  // his shadow: over the ground from the boots, then up the wall, one and a half times his size
  const k = 1.14, d = [-400, 0], wx = x => ft[0] + d[0] + (x - ft[0]) * k; C.raw(`<path d="${smooth([[722, 594], [832, 602], [wx(822), 490], [wx(700), 490]], true, 0.2)}" fill="#120806" opacity="0.8"/>`);
  A3.clip(C, 'M-10,-10H1130V496H-10Z', () => A3.castBlack(C, () => R.put({ again: 1 }), { o: ft, k, d, op: 0.9, col: '#120806' }));
  A2.shadow(C, 772, 600, 110, 11); R.put({ again: 1 }); A.gobs(C, [[m[0] - 6, m[1] + 34, 5, 1.57, 1.7], [m[0] - 14, m[1] + 60, 3.6, 1.57, 1.6], [m[0] + 2, m[1] + 74, 3, 1.57, 1.5]], { body: '#d8902c', lite: '#fff0b8', deep: '#3a1c08' });
  // the fire: close to us at the right, low, all one body
  { const P = [1010, 604]; PV.halo(C, [P[0], P[1] - 60], 420, 0.8, '#ff9038'); for (const [x0, x1, y] of [[-150, 90, 4], [120, -90, 0], [-60, 150, 10]]) PV.fbar(C, [[P[0] + x0, P[1] + y], [P[0] + x1, P[1] - 26]], 30, { pal: { base: '#4a3422', dark: '#120b06', lite: '#a07040', edge: '#ffc070' }, t: 7, grain: 5, seed: Math.abs(x0) }); const T = (x, a, l, w, b, k) => A2.tongue([P[0] + x, P[1] - 22], a, l, w, b, k); A2.tornFire(C, [A.ribD([[P[0] - 120, P[1] - 10], [P[0], P[1] - 40], [P[0] + 120, P[1] - 10]], [16, 44, 16], 30, 0.2, 4), T(-84, -102, 110, 24, 22, 3), T(-46, -98, 190, 24, -24, 5), T(0, -86, 210, 27, 26, 7), T(42, -80, 150, 25, -26, 9), T(84, -74, 120, 26, 24, 11), T(-112, -110, 70, 18, -18, 4), T(-66, -84, 96, 22, 26, 6), T(20, -100, 150, 26, 24, 8), T(66, -92, 170, 24, 20, 10), T(110, -66, 80, 18, -22, 12)], [], { seed: 5, r: [5, 15, 27], cols: ['#963c10', '#d86c1c', '#f4a03c', '#ffe09a'], eat: 0.8, warp: 34 }); for (let i = 0; i < 40; i++) PV.fleck(C, [P[0] - 150 + r() * 260, P[1] - 120 - r() * 330], 1.4 + r() * 2.6, [-0.2, -1], 3 + r() * 3); }
  return C.svg();
};
