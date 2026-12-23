'use strict';
// Divining Rod (OC, 2026-12-23). A dried-up river bed. The forked hazel in her two fists wrenches down -> it points along the cracks -> and there the water breaks out of the ground, right under a foe, and throws it up in the air.
// Anchor: the forked rod against the water. Layers: sky, banks, far bed -> cracked mud -> water, foe on it, clods -> the wet crack -> her, rod, fingers.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_cassandra', { land: [800, 420] }), r = rng(5), lit = '#ffe8b0', hz = 306;
  A2.sky(C, hz + 10, '#5c9cb8', '#fbe4b4'); PV.halo(C, [300, 70], 420, 0.7, '#fff4cc');
  for (const [x, y, w] of [[700, 60, 200], [940, 130, 240], [480, 160, 170], [140, 220, 180]]) for (const k of [1, 0.6]) C.raw(`<ellipse cx="${x + (1 - k) * 80}" cy="${y - (1 - k) * 12}" rx="${w * k}" ry="${11 * k}" fill="${k < 1 ? '#ffffff' : '#a8bcbc'}" opacity="0.5" ${SOFT}/>`);
  path(C, S([[-20, 282], [200, 262], [420, 284], [640, 258], [860, 276], [1140, 250], [1140, 320], [-20, 320]], 0.7), '#9ca490', 'stroke="#5c6450" stroke-width="2"');
  // the bed, cracked into plates, and its two banks
  G.saltFlat(C, hz, { eye: 1.45, F: 620, vx: 600, seed: 9, near: '#b08a5c', far: '#dcc090', ridge: '#3c2412', dark: '#f4d8a0' });
  const bank = (q, s) => { body(C, PL(PV.curve(q.slice(0, 5), 30).concat(q.slice(5))), { col: '#8c6c44', dark: '#2c1c0e', lite: '#f0cc90', w: 4.4, r: 12, sh: [s * 6, -4], inside: () => { const r2 = rng(q[0][1]); for (let i = 0; i < 60; i++) { const x = Math.min(...q.map(p => p[0])) + r2() * 420, y = 270 + r2() * 160; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4 + r2() * 9)}" ry="${f(3 + r2() * 4)}" fill="${i % 2 ? '#6c5030' : '#c8a474'}" stroke="#2c1c0e" stroke-width="1.4"/>`); } } }); V.tufts(C, q.slice(0, 5), 90, 34, { seed: 5, col: ['#b89c54', '#8c7c44', '#d8bc74', '#6c6438'] }); };
  bank([[1140, 262], [1040, 272], [950, 288], [890, 304], [848, 322], [900, 330], [980, 350], [1060, 384], [1140, 430]], -1); bank([[-20, 270], [90, 276], [200, 288], [300, 302], [364, 318], [290, 328], [180, 350], [80, 384], [-20, 430]], 1);
  // the water breaking out: clods of the bed thrown off it, foe on top
  const e = [806, 516]; V.under(C, e[0], e[1] + 12, 210, 26, 0.7);
  body(C, PL([[652, 516], [690, 492], [748, 482], [820, 478], [890, 486], [944, 502], [964, 522], [930, 548], [860, 562], [776, 564], [700, 552]]), { col: '#2c4c50', dark: '#0c1c20', lite: '#8cc4c4', w: 5, r: 12 });
  G.eruption(C, e, { n: 130, w: 96, h: 460, fan: 230, seed: 4, drops: 170 });
  // the foe, flung up and over
  const Lm = { rim: '#e8f0e0' }, fx = 806, fy = 176; B.foeLeg(C, Lm, [fx + 74, fy + 14], [fx + 146, fy - 6], [fx + 194, fy + 34], 70, 0.64); B.foeLeg(C, Lm, [fx + 70, fy + 42], [fx + 128, fy + 62], [fx + 152, fy + 116], 60, 0.66);
  Q.T.backArm(C, { col: '#0c0908' }, [fx - 78, fy - 18], [fx - 70, fy - 88], [fx - 24, fy - 124], 0.64, 'open', '#f0dcb0');
  const M = G.foe(C, [fx + 100, fy + 40], 320, -1, { k: 0.6, lean: [0, -50, -108, -160, -186], dy: [0, 40, 76, 108, 132], L: [600, 0], lit, eyes: 'wide', head: -10, seed: 7, glow: 0.2, shadow: false, w: [112, 98, 88, 80, 42] });
  M.arm(M.at(24.2, 0.2), [fx - 120, fy + 78], [fx - 184, fy + 96], 'open');
  { const Z = frame([1000, 150], 38); require('../parts_bw').battleAxe(C, Z(-70, 0), Z(56, 0), { sd: -1, W: 50 }); }
  G.eruption(C, e, { n: 80, w: 120, h: 250, fan: 190, seed: 8, drops: 70 });
  for (const [x, y, a, w, h] of [[640, 470, -28, 62, 30], [980, 468, 30, 66, 32], [600, 400, 20, 36, 22], [1034, 392, -30, 38, 22], [690, 350, 50, 26, 17], [944, 330, -60, 28, 18], [680, 540, -10, 70, 26], [936, 548, 12, 74, 26], [810, 572, 2, 80, 24]]) G.clod(C, [x, y], w * 0.56, a, { seed: x });
  require('../parts_bw5').foam(C, [[702, 526], [740, 542], [806, 548], [870, 542], [912, 526]], 12, 12, { seed: 5, n: 70, s: 0.6, deep: '#3c7c8c', mid: '#a8dce4' });
  // the crack that leads there, already wet
  { const q = [[520, 548], [566, 560], [604, 548], [650, 552]]; line(C, q, 13, '#1c1008', 0.95); line(C, q, 6, '#4c9cac'); line(C, q.map(p => [p[0], p[1] - 1.5]), 2, '#e8ffff', 0.9); for (const z of [[[566, 560], [580, 580], [572, 600]], [[604, 548], [622, 530]]]) { line(C, z, 7, '#1c1008', 0.9); line(C, z, 3, '#4c9cac'); } }
  // her: the rod drags both fists down
  V.under(C, 170, 640, 170, 14, 0.5); const o = { at: [176, 420], scale: 1.04, torso: 12, head: 8, lit: { dx: -5, dy: 3, rim: lit } }, gn = [330, 372], gf = [382, 322], fk = [452, 408], tip = [512, 524];
  const R0 = Q.seer(C, o, { n: { to: gn, hand: 'fist', a: -30 }, f: { to: gf, hand: 'fist', a: -30, dir: [0.4, 1] } }), hz2 = { base: '#7c5432', dark: '#24120a', lite: '#d8a468', edge: '#ffe8b8' };
  const arm = (p, s) => { const u = sub(fk, p), l = Math.hypot(...u), b = sub(p, mul(u, 34 / l)); const q = [b, p, add(L2(p, fk, 0.6), [0, s * 10]), fk]; PV.fbar(C, PV.curve(q, 10), Array.from({ length: 11 }, (_, i) => 8.5), { pal: hz2, t: 3, grain: 4, seed: 5 }); C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="8" fill="#ecd0a0" stroke="${INK}" stroke-width="3.4"/>`); };
  const stem = () => { PV.fbar(C, PV.curve([L2(fk, tip, -0.02), [486, 446], [504, 486], tip], 10), Array.from({ length: 11 }, (_, i) => 11 - i * 0.4), { pal: hz2, t: 4, grain: 5, seed: 7 }); C.raw(`<ellipse cx="${fk[0]}" cy="${fk[1]}" rx="14" ry="12" fill="#7c5432" stroke="${INK}" stroke-width="4"/><circle cx="${fk[0] - 4}" cy="${fk[1] - 4}" r="4" fill="#d8a468"/>`); for (const [x, y, a] of [[492, 456, -30], [476, 438, 150]]) { const Z = frame([x, y], a); body(C, S([Z(2, 0), Z(12, -8), Z(28, -7), Z(36, 0), Z(27, 8), Z(12, 8)]), { col: '#7c9444', dark: '#24340e', lite: '#e8f0a0', w: 3, r: 3 }); line(C, [Z(4, 0), Z(32, 0)], 1.8, '#2c3c14'); } };
  R0.wrap(() => { R0.arm('f'); arm(gf, -1); R0.over('f', ['index', 'middle', 'ring', 'little']); R0.body(); arm(gn, 1); stem(); R0.arm('n'); });
  for (const [d, l] of [[24, 40], [60, 30], [98, 38]]) { const u = dir(d + 20), p = add(tip, mul(u, 16)); void p; void l; }
  return C.svg();
};
