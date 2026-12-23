'use strict';
// Noose (urgent2, second try 2026-12-22): a rabbit snare. The foot of a hedge at first light, close to the ground. A little run comes out of a gap in the hedge -> across it stands one small loop of brass wire, made off on a stout peg, dew on it -> his gloved hand is just drawing back from it.
// No people, nothing hangs. Anchor: the loop. Layers: sky, hedge, run -> snare -> grass -> sleeve, glove -> near grass.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A3 = require('../parts_al3'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_condemned', { land: [600, 420] }); Y.hedgeBank(C); const G = { lit: '#f4e0b0', dark: '#0c1410', mid: '#4a6044' };
  Y.grass(C, [[-10, 560, 420, 432, 120, 34], [760, 1130, 416, 420, 110, 34], [-10, 430, 480, 500, 90, 46], [720, 1130, 470, 480, 100, 46]], G);
  PV.halo(C, [610, 440], 170, 0.5, '#fff0c8'); Y.rabbitSnare(C, [588, 446], 74, [742, 536], 110); Y.grass(C, [[700, 800, 546, 546, 22, 34], [522, 566, 536, 534, 9, 46], [612, 650, 532, 536, 8, 40]], G);
  for (const [x, y, a, k] of [[566, 588, -84, 1.0], [592, 508, -82, 0.6]]) Y.hopTrack(C, [x, y], a, k); Y.hopTrack(C, [636, 420], -76, 0.36);
  // his hand, going away to the left
  const wr = [212, 446], a = -14, u = [Math.cos(a / 57.3), Math.sin(a / 57.3)], H = A3.gloveHand(C, wr, a, 1.35, { sk: '#544c48', fg: { thumb: { d: -26, b: [18], w: 31 }, index: { d: -10, b: [14, 18] }, middle: { d: 2, b: [18, 22] }, ring: { d: 10, b: [24, 26] }, little: { d: 20, b: [26, 28] } } }); C.raw('<ellipse cx="300" cy="560" rx="230" ry="20" fill="#000" opacity="0.45" filter="url(#soft)"/>'); H.draw();
  { const at = d => [wr[0] - u[0] * d, wr[1] - u[1] * d], n = [-u[1], u[0]]; A.tube(C, [at(330), at(180), at(70)], 150, 124, { col: '#4a3c3a', dark: '#120c0b', lite: '#e8c0a0', w: 7, cap: 'flat', lx: 1 }); A.tube(C, [at(120), at(50), at(-30)], 168, 112, { col: '#5e4030', dark: '#170d08', lite: '#ffd4a4', w: 7, cap: 'flat', lx: 1 }); for (const [d, z] of [[-24, 57], [108, 80]]) { const m = at(d), e = 10; for (const [c, w] of [[INK, 17], ['#7a563e', 10], ['#ffe0b8', 2]]) X.line(C, [[m[0] + n[0] * z, m[1] + n[1] * z], [m[0] + u[0] * e, m[1] + u[1] * e], [m[0] - n[0] * z, m[1] - n[1] * z]], w, c); } for (let i = 0; i < 7; i++) { const m = at(-10 + i * 18), y = -30; X.line(C, [[m[0] + n[0] * y, m[1] + n[1] * y], [m[0] - u[0] * 9 + n[0] * y, m[1] - u[1] * 9 + n[1] * y]], 3.4, '#ffd8a8', 0.8); } for (const o of [-0.5, 0.05, 0.5]) X.line(C, [[at(300)[0] + n[0] * 84 * o, at(300)[1] + n[1] * 84 * o], [at(150)[0] + n[0] * 68 * o, at(150)[1] + n[1] * 68 * o]], 5, '#160d0a', 0.6); }
  for (const [x, y] of [[474, 372], [500, 396], [486, 420]]) X.line(C, [[x, y], [x + 24, y - 5]], 4, '#fff4d8', 0.7);
  Y.grass(C, [[-10, 520, 616, 608, 130, 70], [700, 1130, 616, 606, 110, 66]], Object.assign({ seed: 8 }, G)); 
  require('../parts_al2').zoom(C, 1.36, [604, 470], [566, 386]); return C.svg();
};
