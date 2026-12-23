'use strict';
// Vigil Candles (or_quiet_hour; OT, 2026-12-23). A stone cell by night, one narrow window. Four vigil candles stand along a ledge, one for each of the company -> three already burn with tall still flames -> the Oracle, bowed behind the ledge, one hand laid flat on the stone, brings a lit taper to the wick of the last -> its flame is just taking.
// Anchor: the taper's tip at the fourth wick. Layers: wall, window -> her -> ledge -> her near hand on it -> candles -> taper -> her far fist round it.
const { K, PV, Q, hy, f, G, SF, P, overArm, box, shade, lancet, nightIn, clip, A2, line, body, PL, L2, SOFT } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_quiet_hour', { land: [720, 300] }); P.inkDefs(C); const yF = 452, yN = 498, yo = 477, lit = '#ffdc9c';
  G.wall(C, yF + 2, [760, 320], { lf: [760, 360], lr: 560, dark: 0.93, warm: 0.3 }); lancet(C, 96, 60, 76, 236, () => nightIn(C, [96, 60, 76, 236], { moon: [146, 112], mr: 15 }));
  const lt = { dx: -5, dy: 4, rim: lit }, tip = [676, 366], g = [566, 340], u = (() => { const d = Math.hypot(tip[0] - g[0], tip[1] - g[1]); return [(tip[0] - g[0]) / d, (tip[1] - g[1]) / d]; })(), an = Math.atan2(u[1], u[0]) * 57.3;
  const taper = () => { const n = [-u[1], u[0]], q = (s, o) => [g[0] + u[0] * s + n[0] * o, g[1] + u[1] * s + n[1] * o], l = Math.hypot(tip[0] - g[0], tip[1] - g[1]); body(C, PL([q(-34, -5.5), q(l, -4), q(l, 4), q(-34, 5.5)]), { col: '#e4d4a4', dark: '#6a5028', lite: '#fffbe8', w: 4, r: 3 }); };
  const o = { at: [306, 508], scale: 1.3, torso: 8, head: 12, lit: lt }, R = Q.seer(C, o, { n: { to: [478, 460], hand: 'flat', abs: 8, dir: [-0.3, 1] }, f: { to: g, hand: 'fist', abs: an - 90, dir: [0.2, 1] } });
  R.draw({ back: taper });
  SF.slab(C, -40, 1160, yF, yN, { col: '#6e665a', inset: 20, bottom: 660 }); shade(C, 400, 482, 150, 8, 0.5);
  overArm(C, R, 'n', box(150, 418, 640, 560), lt);
  const cs = [[tip[0] + 6, yo - tip[1] - 26, 34, false], [806, 206, 42, true], [920, 158, 38, true], [1034, 236, 44, true]];
  for (let i = 1; i < 4; i++) { const [x, h, w] = cs[i]; G.candle(C, [x, yo], h, w, { lean: [0, -1.5, 1.5, -1][i], glow: 130, drips: 2 + i % 3 }); }
  const wk = G.candle(C, [cs[0][0], yo], cs[0][1], cs[0][2], { lit: false });
  G.flame(C, [tip[0] + 1, tip[1] + 2], 0.9, { glow: 90 }); G.flame(C, wk, 0.8, { glow: 0 });
  return C.svg();
};
