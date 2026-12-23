'use strict';
// Tithe of Blood (redrawn 2026-12-23 with a place of its own; self-harm rule kept). The abbey's tithe barn by day: sheaves, sacks, a board with the brass tithe dish on it. The bulwark comes straight from the fight: a foe's bolt stands in his upper arm, the mail torn round it. He holds out his empty hand over the dish to pay -> what falls from it among the coins is the blood that has run down his arm from the wound.
// Anchor: his open hand over the dish. Layers: barn -> board, dish, coins, pool -> him -> bolt -> blood down the arm -> drops.
const K = require('../r2kit'), W = require('../parts_bw'), B4 = require('../parts_bm4'), B5 = require('../parts_bw5'), HU = require('../parts_hxu'), U8 = require('../parts_du8'), V8 = require('../parts_ve8'), F1 = require('../parts_fix1'), X = require('../parts_x1'), G = require('../parts_dub'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_tithe_of_blood', { land: [600, 250] }), c = G.titheBarn(C), lit = '#ffe0a8';
  // the board across the front
  c.box(-0.56, 1.95, 0.86, 0.95, 1.16, 1.66, '#9a6c42', { w: 5 }); c.box(-0.5, 1.9, 0.0, 0.86, 1.24, 1.3, '#6a472c', { w: 5 });
  { const r = G.rng(4); for (let i = 0; i < 26; i++) { const x = -0.5 + r() * 2.3, z = 1.18 + r() * 0.46, a = c.P(x, 0.95, z), b = c.P(x + 0.2 + r() * 0.3, 0.95, z); G.line(C, [a, b], 1.6 + r() * 1.6, '#3a2212', 0.5); } for (const z of [1.33, 1.5]) G.line(C, [c.P(-0.56, 0.95, z), c.P(1.95, 0.95, z)], 3, '#2a170c', 0.8); }
  for (const [a, b] of [[-0.44, 0.24], [0.32, 1.0], [1.08, 1.76]]) { const q = (i, y) => c.P(i, y, 1.235); G.body(C, G.PL([q(a, 0.76), q(b, 0.76), q(b, 0.3), q(a, 0.3)]), { col: '#54381f', dark: '#0e0704', lite: '#a87848', w: 4.4, r: 7, sh: [5, 7] }); }
  { const p = c.P(1.0, 0.95, 1.46); G.el(C, p[0], p[1], 70, 12, '#000', 0.5, G.SOFT); G.tiedSack(C, p, 120, 158, { seed: 8 }); X.sheaf(C, c.P(1.42, 0.95, 1.52), 1.05, 5); }
  const d = c.P(-0.17, 0.98, 1.37), at = G.almsDish(C, d, 118, 30, 20), pool = [d[0] + 6, d[1] + 7];
  for (const [u, w, R, a, s] of [[-0.62, -0.2, 14, 8, 0.4], [-0.36, -0.5, 13, -12, 0.42], [0.06, -0.6, 13, 6, 0.38], [0.5, -0.42, 14, -8, 0.4], [0.7, 0.06, 14, 12, 0.42], [-0.54, 0.34, 15, -6, 0.42]]) U8.coin(C, at(u, w), R, a, s);
  C.raw(`<path d="${smooth([[-58, 2], [-44, -9], [-14, -8], [8, -13], [38, -9], [52, -1], [44, 8], [16, 9], [-6, 14], [-36, 10]].map(p => [pool[0] + p[0], pool[1] + p[1]]), true, 0.8)}" fill="#8e140c" stroke="#2c0403" stroke-width="3"/><path d="${smooth([[-40, -2], [-10, -5], [26, -6], [36, -1], [4, 3]].map(p => [pool[0] + p[0], pool[1] + p[1]]), true, 0.8)}" fill="#c42a1c" opacity="0.8"/><path d="M${f(pool[0] - 34)},${f(pool[1] - 4)}q18,-6 34,-4" stroke="#ffd0c0" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  for (const [u, w, R, a, s] of [[-0.22, 0.42, 14, 16, 0.42], [0.42, 0.5, 15, -10, 0.42]]) U8.coin(C, at(u, w), R, a, s);
  const R = W.him(C, { torso: 14, head: 14 }, { at: [262, 452], scale: 0.95, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: [536, 332], len: 1.5, bend: 1, open: true, spread: 0.45, curl: 0.2, wrist: 14 }, f: { to: [438, 438], len: 1.3, bend: 1, grip: 4 } });
  G.el(C, 462, 462, 40, 8, '#000', 0.5, G.SOFT); G.crisp(C, () => R.draw());
  // the wound: a foe's bolt in the upper arm, the mail torn open round it; the blood runs down the arm and off the fingers
  const w = [340, 290]; C.raw(`<path d="${smooth([[-17, -6], [-8, -15], [2, -9], [13, -13], [19, 1], [11, 7], [14, 17], [0, 12], [-10, 16], [-12, 5]].map(p => [w[0] + p[0], w[1] + p[1]]), true, 0.35)}" fill="#5a0c08" stroke="#1a0302" stroke-width="3.4"/>`); B4.stuckBolt(C, w, 64, 118, { w: 8, wood: null });
  C.raw(`<path d="${smooth([[330, 296], [344, 288], [360, 300], [376, 318], [392, 334], [384, 338], [368, 328], [352, 316], [338, 310]], true, 0.7)}" fill="#6e100a" opacity="0.8"/>`);
  for (const [q, ws, sd] of [[[w, [360, 303], [384, 325], [402, 336]], [[0, 9], [0.4, 5], [0.8, 3.2], [1, 2]], 5], [[[w[0] - 4, w[1] + 8], [346, 314], [360, 334], [362, 346]], [[0, 6], [0.5, 3.4], [0.9, 4.4], [1, 3]], 8], [[[398, 336], [420, 346], [446, 348], [470, 346], [492, 352], [496, 360]], [[0, 2.4], [0.3, 6], [0.7, 3], [1, 4.4]], 6], [[[528, 338], [548, 344], [566, 345], [580, 349], [588, 354]], [[0, 3], [0.3, 7], [0.7, 4.4], [1, 4.4]], 9], [[[552, 330], [570, 334], [586, 340]], [[0, 2], [0.5, 4], [1, 2]], 4]]) HU.unevenRun(C, q, ws, sd);
  F1.bloodDrops(C, [[588, 370, 6.4], [592, 397, 5.6], [404, 372, 4.6]]); G.line(C, [[pool[0] - 16, pool[1] - 3], [pool[0] - 4, pool[1] - 6], [pool[0] + 8, pool[1] - 3]], 2.4, '#ff9a88', 0.8);
  console.error(['sh_n', 'el_n', 'wr_n'].map(k => k + ' ' + R[k].map(Math.round)).join('  '), 'dish', d.map(Math.round));
  return C.svg();
};
