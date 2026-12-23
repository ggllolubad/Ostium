'use strict';
// Silvered Quarrel (repair 2026-12-21). Moonlight on a bare crag: a foe stands up there behind its ward, a shell of pale light -> from
// below, at the left, he has loosed a silver-headed bolt -> the shell has burst where it struck, the whole near side gone to flying
// plates -> and the bright head is through it, a hand from the foe's breast.
// 3D: he stands on the turf under the crag, seen whole; the shell stands round the foe on its top.
// Layers: sky, moon -> crag, turf -> foe -> shell, open toward him -> streak, bolt -> plates -> him, bow3.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), PR = require('../parts_pvr'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silvered_quarrel', { land: [820, 260] }), s = 0.74, lit = '#d4e4f4', r = A.rng11(8), o = { at: [212, 380], scale: s, lit: { dx: -5, dy: 4, rim: lit } }, base = { torso: -6, thigh_f: -12, shin_f: 6, thigh_n: 8 };
  A.nightSky(C, { moon: [560, 110], mr: 56, hor: 500, top: '#122040', low: '#4a628a', glow: '#d0e0f4', seed: 14, roofs: [[[-10, 500], [-10, 420], [150, 372], [300, 428], [430, 396], [600, 452], [760, 430], [900, 500]]], tone: ['#22304a'] });
  A.turf(C, { gy: 494, L: [420, 480], lit: '#a8bcd0', mid: '#2c3a4c', dark: '#0c1018', seed: 9 }); V.fadeEdge(C, 496, '#33425a', 54); A.crag(C, { x0: 730, top: 540, seed: 7 });
  const F = { spine: [[930, 562], [926, 450], [914, 338], [924, 248], [946, 192]], k: 0.8, face: -1, head: -12, L: [600, 160], lit, eyes: 'wide', seed: 5, glow: 0.24, rimW: 3, near: { el: [1006, 330], wr: [1034, 246], hand: 'open', sh: [960, 272] } }, M = A.cloakAt(C, F);
  const hj = G.man(C, base, o, {}).J('head'), T = [900, 340], him = G.bowman(C, base, o, { deg: Math.atan2(T[1] - hj[1] + 10, T[0] - hj[0]) * 180 / Math.PI, cant: 40, span: 1.25 }), m = him.X.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], e = A.crossings(M.outline, m, u)[0];
  A.halo(C, [940, 300], 340, 0.4, '#a8d0ff'); V.armed(C, [914, 258], [826, 290], [806, 188], 0.8, -106, { rim: '#c4d4e4', L: 100, side: -1 }); G.clip(C, 'M-20,-20H1140V640H-20V300H930V172H-20Z', () => V.brokenWard(C, [950, 312], 168, 268, { open: [118, 252], seed: 6 })); A.halo(C, [872, 336], 84, 0.55, '#f0f8ff'); G.soft(C, 928, 560, 108, 9, 0.95); G.soft(C, 936, 566, 150, 12, 0.6); A.cloak(C, F);
  A.streak(C, P1(20), P1(e - 152), 12, { lines: 4, col: '#e8f4ff', op: 0.9 });
  { const w = P1(e + 12), n = [-u[1], u[0]]; A.halo(C, w, 70, 0.9, '#f4faff'); S.gore(C, [w[0] + 6, w[1] + 2], 1.0, { runs: [[2, 64, 3.2]], seed: 6, R: 17 }); G.clip(C, G.PLc([[-400, -60], [e + 13, -60], [e + 11, -9], [e + 15, 0], [e + 10, 9], [e + 13, 60], [-400, 60]].map(([a, b]) => [P1(a)[0] + n[0] * b, P1(a)[1] + n[1] * b])), () => Q6.silver(C, P1(e - 142), P1(e + 30), 32)); for (const [a, l, w2] of [[-2.5, 46, 4], [-2.0, 30, 3], [2.62, 40, 4], [2.1, 26, 3], [-1.5, 22, 2.6]]) { const t = Math.atan2(u[1], u[0]) + a, d = [Math.cos(t), Math.sin(t)]; C.raw(`<path d="${V.taper([[w[0] + d[0] * 20, w[1] + d[1] * 20], [w[0] + d[0] * (20 + l * 0.5), w[1] + d[1] * (20 + l * 0.5)], [w[0] + d[0] * (20 + l), w[1] + d[1] * (20 + l)]], [w2 * 0.6, w2 * 0.5, 0.5])}" fill="#f4faff" opacity="0.9"/>`); } }
  A.wardPlates(C, [[742, 246, 34], [712, 356, 24], [764, 384, 30], [690, 380, 16], [700, 208, 18], [748, 168, 20], [660, 268, 13], [736, 432, 15], [640, 350, 10], [800, 420, 12], [668, 170, 10]], { seed: 9 });
  for (const q of ['foot_f', 'foot_n']) { const a = him.J(q); C.raw(`<ellipse cx="${f(a[0] + 8)}" cy="${f(a[1] + 14)}" rx="42" ry="7" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  him.put(); return C.svg();
};
