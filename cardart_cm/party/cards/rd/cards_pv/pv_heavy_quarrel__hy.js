'use strict';
// Heavy Quarrel (repair 2026-12-21). He stands behind a parapet, up at the left, the bow tipped down over it, just loosed ->
// a quarrel as thick as a wrist, square iron head -> has gone clean through a plank shield: the boards split along the grain,
// splinters thrown out on the far side, the iron head and a forearm of shaft through it -> the foe behind is driven back,
// heels ploughing, its shield arm jarred up.
// 3D: he is a man's height above the ground; the shield is held toward him, seen three-quarter from its face, its edge toward us.
// Layers: wall -> parapet back -> foe -> shield (back splinters, boards, split, iron) -> quarrel -> him -> parapet front.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_heavy_quarrel', { land: [700, 330] }), s = 0.82, r = A.rng11(31), D = (q, z = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : ''), o = { at: [186, 340], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 6 };
  A.stoneRoom(C, { floorY: 508, L: [660, 330], R: 700, warm: '#7a7262', cold: '#131312', floorWarm: '#6a6050', floorCold: '#100f0e', seed: 41, bw: 104, bh: 50 });
  const R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] + 14 * s, hj[1] - 20 * s], deg: 21, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.35 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir, n = [-u[1], u[0]], P1 = (a, b = 0) => [m0[0] + u[0] * a + n[0] * b, m0[1] + u[1] * a + n[1] * b];
  // the foe, driven back
  A.cloak(C, { spine: [[850, 590], [868, 470], [900, 362], [958, 282], [950, 214]], k: 0.84, face: -1, head: 16, L: [640, 250], lit: '#e8c890', seed: 8, eyes: 'wide', glow: 0.5, far: { el: [842, 268], wr: [776, 246], hand: null }, near: { el: [1010, 420], wr: [1056, 336], hand: 'open', flip: true } });
  for (const [x, l] of [[800, 90], [842, 70]]) C.raw(`<path d="M${x},${592}q${-l * 0.5},-4 ${-l},6" stroke="#060403" stroke-width="7" fill="none" opacity="0.6" stroke-linecap="round"/><path d="M${x},${588}q${-l * 0.5},-4 ${-l},6" stroke="#d09a60" stroke-width="2" fill="none" opacity="0.5"/>`);
  const hl0 = [742 + 14 * 0.62 + 34 * 0.17, 366 + 14 * 0.2 - 34], tp0 = [hl0[0] + u[0] * 172, hl0[1] + u[1] * 172]; A.pierce(C, [tp0[0] - u[0] * 18, tp0[1] - u[1] * 18], u, 1.15, { runs: [[2, 92], [-8, 40]], lit: '#e0a060' }); A.bolt(C, tp0, u, 380, { w: 27, head: 'heavy', keep: [20, 170] });
  // the shield: six boards, their own frame: a along the width, b down; turned three-quarter, tipped back by the blow
  const O = [742, 366], ax = [0.62, 0.20], ay = [-0.17, 1], S = (a, b) => [O[0] + a * ax[0] + b * ay[0], O[1] + a * ax[1] + b * ay[1]], W = 128, H = 196, hit = [742 - 4, 366 - 30];
  const top = a => -H + 20 * (a / W) * (a / W) * 1.6, bot = a => H - 78 * Math.pow(Math.abs(a / W), 2.2);
  { const N = 6, t = 15, rimP = [], g = []; for (let i = 0; i <= 12; i++) { const a = -W + 2 * W * i / 12; rimP.push(S(a, top(a))); } for (let i = 12; i >= 0; i--) { const a = -W + 2 * W * i / 12; rimP.push(S(a, bot(a))); }
    C.raw(`<path d="${D(rimP.map(p => [p[0] + t, p[1] + 3]))}" fill="#1c110a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    for (let i = 0; i < N; i++) { const a0 = -W + 2 * W * i / N, a1 = a0 + 2 * W / N, gap = i === 3 ? 7 : 1.5, sh = i === 3 ? 7 : i === 2 ? -5 : 0, v = 0.86 + r() * 0.28 - i * 0.05, q = [S(a0 + gap, top(a0) + sh), S(a1 - 1, top(a1) + sh), S(a1 - 1, bot(a1) + sh), S(a0 + gap, bot(a0) + sh)];
      C.cel(D(q), `rgb(${[142, 100, 62].map(z => Math.round(z * v))})`, { w: 3.4, tone: 0.24, hatch: 0.08, rough: true });
      for (let j = 0; j < 4; j++) { const a = a0 + (0.2 + 0.6 * r()) * (a1 - a0), b0 = top(a) + 10 + r() * 120, b1 = b0 + 60 + r() * 150; C.raw(`<path d="M${S(a, b0).map(f)}Q${S(a + 4, (b0 + b1) / 2).map(f)} ${S(a - 1, Math.min(b1, bot(a) - 8)).map(f)}" stroke="#2a170a" stroke-width="1.8" fill="none" opacity="0.6"/>`); }
      C.raw(`<path d="M${q[0].map(f)}L${q[3].map(f)}" stroke="#f2c890" stroke-width="1.8" opacity="0.4" transform="translate(2,0)"/>`); }
    // two iron bands with nails; the upper one bent in where the quarrel struck beside it
    for (const b of [-118, 82]) { const q = []; for (let i = 0; i <= 8; i++) q.push(S(-W + 2 * W * i / 8, b + (b < 0 && i > 3 && i < 7 ? 8 : 0))); A.fbar(C, q, 21, { pal: A.PAL.iron, t: 4, dents: 4, seed: 5 + b }); for (let i = 0; i < 6; i++) A.rivet(C, S(-W + W / 6 + W / 3 * i, b), 4.2); }
    C.raw(`<path d="${D(rimP)}" fill="none" stroke="#0c0806" stroke-width="13" stroke-linejoin="round"/><path d="${D(rimP)}" fill="none" stroke="#7a7f84" stroke-width="7" stroke-linejoin="round"/><path d="${D(rimP.slice(0, 13), false)}" stroke="#e4e8ea" stroke-width="2" fill="none" opacity="0.8" transform="translate(0,-2)"/>`); }
  // the split: black, wedge-shaped, running up and down the grain from the hole
  const hl = (() => { const a = 14, b = -34; return S(a, b); })(), G = (a, b) => S(14 + a, -34 + b);
  C.raw(`<path d="${D([G(0, -150), G(7, -90), G(5, -60), G(17, -28), G(24, 0), G(16, 30), G(9, 70), G(12, 96), G(1, 168), G(-5, 92), G(-3, 64), G(-15, 30), G(-23, 2), G(-14, -26), G(-5, -56), G(-7, -96)])}" fill="#070403" stroke="${INK}" stroke-width="2"/><path d="${D([G(-5, -56), G(-14, -26), G(-23, 2), G(-15, 30), G(-3, 64)], false)}" stroke="#ffdca4" stroke-width="3" fill="none"/>`);
  // the quarrel, on the bow's line: in through the split. It is as thick as the split; head and fore-shaft are out behind
  const th = (hl[0] - m0[0]) * u[0] + (hl[1] - m0[1]) * u[1], off = (hl[0] - m0[0]) * n[0] + (hl[1] - m0[1]) * n[1], L = 380, wB = 27;
  const tipP = [hl[0] + u[0] * 172, hl[1] + u[1] * 172]; A.log('pv_heavy_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} off ${off.toFixed(1)} th ${th.toFixed(0)}`);
  A.streak(C, P1(10), [hl[0] - u[0] * 200, hl[1] - u[1] * 200], 34, { lines: 6 });
  A.bolt(C, tipP, u, L, { w: wB, head: 'heavy', keep: [168, L + 12], vane: '#e8dcb8' });
  // splinters: long split slivers thrown forward and round the hole
  for (let i = 0; i < 15; i++) { const a = Math.atan2(u[1], u[0]) + Math.PI + (r() - 0.5) * 3.6, d0 = 24 + r() * 16, d1 = 46 + r() * 92, l = 26 + r() * 52, w = 1.6 + r() * 2.2, p = [hl[0] + Math.cos(a) * d1, hl[1] + Math.sin(a) * d1], t = a + (r() - 0.5) * 1.1, c = [Math.cos(t), Math.sin(t)]; C.cel(D([[-0.5, 0.2], [-0.42, 1], [0.1, 1.1], [0.5, 0.1], [0.05, -0.8], [-0.36, -1], [-0.46, -0.4], [-0.3, 0]].map(([x, y]) => [p[0] + c[0] * l * x - c[1] * w * y, p[1] + c[1] * l * x + c[0] * w * y])), r() < 0.5 ? '#d8a870' : '#a87848', { w: 1.7, tone: 0.1, hatch: 0, rough: false }); }
  // him, and the parapet he shoots over
  A.bowman(C, Q, o, b3);
  { const y = 452;
    A.slabWall(C, [[-20, y], [352, y]], 660, 9, { col: [112, 100, 82], lit: '#ecdcb8' }); }
  return C.svg();
};
