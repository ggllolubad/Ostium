'use strict';
// Blowfly (BA, 2026-12-23; the old picture kept). A farm's yard at a hot noon, a dung heap steaming behind. He holds a stoneware jar by its neck and under its belly, its bung out -> the blowflies stream out of the mouth and across
// -> they settle thick on the foe's festering shoulder, which runs green. Layers: yard -> foe, sore, flies on it -> him -> jar -> his two hands -> the stream.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), Z = require('../parts_al6'), B = require('../parts_alb'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('al_fester', { land: [820, 280] }), r = Z.rng(9), lit = '#f0e8a4';
  B.middenYard(C, { mx: 440 });
  // the foe, nearer than the heap: cut by the frame at the thigh, axe up behind
  const M = Z.foe(C, [930, 1010], 800, { k: 1.06, face: -1, bend: [0, 0, 6, 0, -16], head: 6, L: [560, 120], lit, glow: 0.24, eyes: 'open', seed: 6, shadow: false, back: { s: -0.7, el: [1064, 366], wr: [1070, 218], a: -82, kind: 'axe', L: 128, side: -1, W: 62 }, armN: [[824, 566], [764, 520], { hand: 'open', a: -24, spread: 0.8 }] });
  const w = M.at(20.6, 0.2), G = { body: '#8a9c30', low: '#3c4a10', lite: '#f0ffa0', deep: '#1c2406' };
  A3.wetMass(C, [A3.drip([w[0] - 20, w[1] + 14], 86, 6), A3.drip([w[0] + 4, w[1] + 20], 140, 7, 3), A3.drip([w[0] + 24, w[1] + 10], 60, 5)], { ...G, seed: 4 }); A2.crustSore(C, w, 46, { seed: 5, sq: 0.8, a: 24, wet: 1 });
  for (const [x, y, a, k] of [[-30, -20, -30, 0.8], [18, -34, 30, 0.75], [36, 6, 80, 0.8], [-40, 18, 160, 0.72], [2, 26, 110, 0.7], [-2, -8, 200, 0.76]]) A.fly(C, [w[0] + x, w[1] + y], a, k, { blur: false });
  // him from the waist
  const m = [622, 430], a = -17, J = { k: 0.94 }, u = [Math.cos(a * Z.D2), Math.sin(a * Z.D2)], P = (h, o) => [m[0] + ((h - 296) * u[0] - o * u[1]) * J.k, m[1] + ((h - 296) * u[1] + o * u[0]) * J.k];
  const R = Z.al(C, { torso: 4, head: 8 }, { at: [232, 646], scale: 1.25, ground: false, lit: { dx: 5, dy: 4, rim: '#fff0b8' } }, { f: { to: P(212, 4), hand: 'clasp', span: 1.7, front: true, elbow: -1 }, n: { to: P(112, 36), hand: 'open', spread: 0.6, turn: -14 } });
  R.put(); B.flyJar(C, m, a, J.k); R.put({ arms: true });
  // the stream: out of the mouth, up, thinning, down to the sore
  const path = PV.curve([[624, 424], [668, 396], [724, 376], [784, 380], [836, 404], [w[0] - 10, w[1] - 20]], 60), N = 26;
  for (let i = 0; i < N; i++) { const t = Math.pow((i + 0.4) / N, 1.15), j = Math.round(t * 59), p = path[j], q = path[Math.min(60, j + 1)], an = Math.atan2(q[1] - p[1], q[0] - p[0]) / Z.D2, sp = 12 + 44 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)), o = (r() - 0.5) * 2 * sp; A.fly(C, [p[0] - Math.sin(an * Z.D2) * o, p[1] + Math.cos(an * Z.D2) * o], an + (r() - 0.5) * 60, 0.55 + r() * 0.4); }
  A.fly(C, [700, 268], -24, 1.2); A.fly(C, [742, 456], 10, 1.3); A.fly(C, [640, 320], -50, 0.8);
  void f; void smooth; return C.svg(); };
