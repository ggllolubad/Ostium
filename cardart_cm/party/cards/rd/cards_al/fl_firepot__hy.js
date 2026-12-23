'use strict';
// Fire Pot, fl_firepot (B+ pass 2026-12-22). Inside a stockade by night. From the fighting-walk at the back he has just thrown it -> a round clay pot, burning rag still in its neck, breaks on the foe's shoulder ->
// the oil bursts there as one lopsided splash and runs down that side in streaks of unlike length; the pieces and burning gouts fly outward from it. Layers: stockade -> him -> foe -> fire -> pot pieces -> gouts.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_firepot', { land: [420, 260] }), c = A3.palisadeYard(C), lit = '#ffb068', r = PV.rng11(5), rb = (q, w, sd = 4) => A.ribD(q, w, 34, 0.25, sd), T = (p, a, l, w, b, s) => A2.tongue(p, a, l, w, b, s);
  const wk = c.P(2.2, c.wy + 0.09, 3.4), sc = 0.46, F = [wk[0] - 78, wk[1] - 172], o = { at: [wk[0] + 6, wk[1] - 290 * sc], scale: sc, mirror: true, hide: ['apron'], lit: { dx: -4, dy: 3, rim: lit } }; M4.man(C, { torso: 24, head: -4, thigh_n: 22, shin_n: 12, thigh_f: -34, shin_f: 28 }, o, { f: { to: F, hand: 'open', front: true }, n: {} }).put();
  const G = [480, 330]; PV.halo(C, G, 460, 0.75, '#ff8a34'); A2.shadow(C, 330, 600, 190, 16);
  const M = E3.stand(C, [330, 602], 1.06, { bend: [60, 30, -10, -50, -66], dy: [0, 2, 8, 20, 26], face: 1, head: -16, L: G, lit, eyes: 'wide', seed: 5, glow: 0.4, nearTop: true, near: { el: [-124, -160], wr: [-190, -240], hand: 'open', sh: [-60, -234] }, far: { el: [138, -140], wr: [206, -80], hand: 'open', sh: [50, -236] } });
  const s = M.at(20.5, 0.72), on = (i, o) => M.at(i, o);
  const FC = { cols: ['#8a3410', '#dc6a1c', '#f8ac44', '#fff0b8'], r: [3.4, 9, 16], glow: 0.5, warp: 24, eat: 0.5 };
  // the splash sits on the one shoulder and all of it goes down that side; what leaps up leans away with it. No level run may cross an upright one here.
  A2.tornFire(C, [rb([on(23, 0.5), on(20.5, 0.72), on(17.5, 0.95)], [16, 38, 24], 4), rb([on(20, 0.86), on(15, 0.98), on(9, 0.94), on(3, 0.98)], [28, 20, 13, 3], 6), rb([on(19.5, 0.66), on(16, 0.62), on(12.5, 0.56)], [22, 13, 3], 7), rb([on(20, 0.44), on(17.4, 0.32), on(15.6, 0.3)], [15, 8, 2], 3), rb([on(12, 0.86), on(8, 0.68), on(6, 0.66)], [10, 7, 2], 5), T([s[0] + 14, s[1] - 26], -74, 150, 25, 26, 3), T([s[0] + 34, s[1] - 12], -50, 178, 27, -24, 5), T([s[0] + 46, s[1] + 8], -24, 112, 19, 24, 7), T(on(13, 0.98), -46, 84, 16, 22, 2), T(on(7, 0.96), -58, 62, 13, -20, 8)], [], { ...FC, seed: 5 });
  A2.tornFire(C, [rb([on(20, 0.8), on(15.5, 0.86), on(10, 0.78), on(3.5, 0.84)], [24, 17, 12, 5], 6), rb([on(19.5, 0.6), on(15.5, 0.54), on(11, 0.5)], [20, 12, 4], 7), rb([on(20, 0.42), on(17.6, 0.3), on(15.8, 0.28)], [14, 9, 4], 3), T(on(12, 0.8), -44, 70, 13, 22, 2), T(on(6.5, 0.82), -60, 52, 11, -20, 8)], [], { ...FC, r: [2.6, 6.5, 11], warp: 13, eat: 0, seed: 9 });
  // its other arm, thrown out to catch itself, whole and dark in front of the light
  PV.sleeve(C, [388, 372], [474, 440], [548, 508], 1.0, { col: '#0d0907', rim: lit, op: 0.9, hand: 'open', lw: 3.2 });
  const P = A3.firePot(C, [s[0] + 40, s[1]], 1.05, 34, { at: { neck: [118, -74], sherds: [[62, 92, 40, [0, 48], [-0.7, 0.95], 8], [150, 26, 62, [36, 98], [0.0, 0.9], 4], [-6, -196, -38, [40, 98], [-0.95, -0.1], 6], [206, -36, 18, [30, 66], [-0.4, 0.3], 9]] } });
  A2.fireBody(C, [T([P.rim[0] - 6, P.rim[1] - 2], -84, 80, 14, 22, 3), T([P.rim[0] + 12, P.rim[1] + 2], -56, 60, 12, -18, 5), rb([[P.rim[0] - 22, P.rim[1] - 8], [P.rim[0], P.rim[1] - 2], [P.rim[0] + 22, P.rim[1] + 14]], [6, 10, 6], 3)], { r: [2.4, 6, 11] });
  // burning gouts: thrown clear, each with its own tail, and burning where they fall
  for (const [x, y, u, z, l] of [[s[0] + 262, s[1] - 10, [1, 0.1], 7, 44], [s[0] + 128, s[1] - 196, [0.4, -1], 7, 40], [s[0] + 214, s[1] + 132, [0.8, 0.7], 6, 40], [s[0] + 288, s[1] - 120, [1, -0.5], 6, 36]]) A.fireDrop(C, [x, y], z, u, l);
  // oil alight on the ground: low plain tongues standing straight up out of a dark wet patch, the middle one tallest
  for (const [x, y, w, h] of [[640, 580, 62, 46], [736, 562, 34, 30], [486, 598, 46, 34], [820, 596, 30, 24]]) { C.raw(`<ellipse cx="${x}" cy="${y + 3}" rx="${w * 1.25}" ry="${f(w * 0.17)}" fill="#120805" opacity="0.8"/>`); const n = Math.round(w / 9); A2.fireBody(C, Array.from({ length: n }, (_, i) => { const u = -1 + 2 * (i + 0.5) / n; return T([x + u * w, y + 3], -90 + u * 6, h * (0.42 + 0.58 * (1 - u * u)) * (i % 2 ? 0.72 : 1), w * 0.2, (i % 2 ? 7 : -7), i + 2); }), { r: [2.2, 5, 8.5], warp: 5, glow: 0.4 }); }
  for (let i = 0; i < 60; i++) { const a = -2.6 + r() * 3, k = 60 + r() * 260; PV.fleck(C, [s[0] + 20 + Math.cos(a) * k, s[1] + Math.sin(a) * k], 1.6 + r() * 2.8, [Math.cos(a), Math.sin(a)], 3 + r() * 3); }
  return C.svg();
};
