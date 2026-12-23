'use strict';
// Reprisal (helper C, 2026-12-22). A burial crypt under water to the shin, seen from low down. Down on one knee, he holds his door over himself on his far arm while an axe, a cleaver and a sword come down on it -> he is already rising, and the mace comes up from the water under another foe's chin guard -> the guard is driven up into the helm, its head snaps back.
// Anchor: the mace head under the chin guard. Layers: crypt, water -> arms from above -> door -> foe -> him, mace -> water.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), PV = require('../parts_pv'), HX = require('../parts_hx'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_answer_the_blow', { land: [396, 236] }), L = [372, 90], lit = '#e8ffdc';
  Z.floodCrypt(C, { L });
  const arm = (sh, el, wr, k, a, fn) => { const h = B2.backArm(C, sh, el, wr, k, lit, a); fn(); h.fist(); };
  // the third foe, further back at the right, its sword on the door's low end
  { const k = 0.6, M = Y.foe(C, [[1064, 536], [1066, 456], [1066, 386], [1056, 326], [1048, 304]], k, -1, { L, lit, seed: 5, head: 4, eyes: 'open' }); M.arm([1046, 344], [1092, 262], [1034, 178], null); }
  const P = Z.door(C, [[546, 92], [576, 152], [908, 262], [944, 210]], [6, -26], { L, seed: 9, bands: [0.1, 0.5, 0.9], bw: 0.05 });
  // the one above: its axe is a hand deep in the edge of the boards
  arm([908, -70], [866, -34], [800, 22], 0.95, 155, () => W.battleAxe(C, [828, 9], [692, 70], { W: 88, sd: -1 }));
  { const q = [[768, 134], [744, 152], [716, 162], [686, 160]]; Z.line(C, q, 10, '#100804'); Z.line(C, q.map(e => [e[0] + 2, e[1] + 6]), 3, '#f0cc90', 0.95); for (const [m, e] of [[[688, 160], [634, 146]], [[766, 136], [822, 158]], [[730, 160], [744, 194]]]) { Z.line(C, [m, Z.L2(m, e, 0.5), e], 7, '#140a05'); Z.line(C, [[m[0], m[1] + 5], [e[0], e[1] + 4]], 2.4, '#f0cc90', 0.85); } W.chips(C, [730, 140], -70, 9, { spread: 150, R: 60, seed: 8, big: 0.9 }); }
  { const g = [1034, 178]; W.sword(C, g, [920, 200], { w: 11 }); PV.gripFist(C, g, [-0.98, 0.19], 0.62, { col: '#0c0807', rim: lit }); }
  for (const [t, d, n] of [[0.93, -50, 9]]) { const p = P(0, t); W.chips(C, [p[0] + 4, p[1] - 26], d, n, { spread: 120, R: 40, seed: n, big: 0.8 }); }
  { const k = 0.8, M = Y.foe(C, [[300, 640], [308, 520], [304, 410], [290, 318], [280, 284]], k, 1, { L, lit, seed: 8, eyes: 'none', shadow: false }); M.sword([248, 336], [160, 330], [116, 258], -106, 170, 9); M.arm([320, 346], [394, 420], [366, 500], 'fist'); Z.spaulder(C, [268, 328], 0.9, 1, -8, { lit }); }
  const R = W.him(C, { torso: 16, head: -12 }, { at: [724, 468], scale: 0.88, mirror: true, feet: { n: [602, 570], f: [888, 578] } }, { n: { to: [486, 424], len: 1.45, bend: 1, mace: true, grip: -120, maxBend: 110 }, f: { to: [800, 206], len: 1.4, bend: -1, grip: 20, maxBend: 90 } }); Z.wake(C, [[1040, 536, 60]]);
  R.draw(); Z.wake(C, [[604, 588, 60], [872, 594, 80], [304, 590, 90]], { seed: 7 });
  strapGrip(C, [800, 214], 20, 0.95); R.top('f', ['hand']);
  // its helm, its face to us, thrown back; the chin guard under it buckled up off its rivets by the mace
  { const c = [312, 176]; Z.helm(C, c, 0.62, -27, 1, { lit }); const Q = (x, y) => { const a = -20 * Z.D2; return [340 + x * Math.cos(a) - y * Math.sin(a), 262 + x * Math.sin(a) + y * Math.cos(a)]; }; Z.body(C, K.smooth([[-84, -22], [-40, -4], [10, 0], [46, -16], [58, -34], [64, -4], [44, 30], [6, 44], [-44, 36], [-82, 10]].map(e => Q(...e)), true, 0.6), { col: '#a4aeb4', dark: '#14171a', lite: '#ffffff', w: 6, r: 10, sh: [-3, 8] }); Z.line(C, [Q(-70, 2), Q(-30, 18), Q(8, 20), Q(48, 0)], 3, '#1a1d20', 0.8); for (const [x, y] of [[-66, -8], [48, -14]]) PV.rivet(C, Q(x, y), 6, '#dfe6e8'); }
  Z.spit(C, [420, 200], -60, 40); PV.halo(C, [388, 236], 90, 0.5, '#fff0c0'); R.top('n', ['mace', 'hand']); Z.maceOn(C, R, 1.12);
  return C.svg();
};
