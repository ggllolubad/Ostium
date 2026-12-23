'use strict';
// Portcullis (batch bw-B, third round 2026-12-22). A town gate square on, on a cold morning, shut by a whole iron grille from the crown of the arch to the stones; its lower half is boarded with the planks of his door and set with long square spikes. He stands on the ground behind it, a fist on a bar either side, his weight against it
// -> one foe has run at it with a spear: the shaft has snapped, the bright head spins away; another swings an axe at the bars. Anchor: the spike the spear met. One eye for all spikes. Layers: gate -> light in the passage -> him -> grille -> planks -> fists on the bars -> spikes -> foes, spear head.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_punishing_wall', { land: [440, 380] }), G = B.gateFront(C), L = [420, 240], lit = '#fff0cc';
  B.clip(C, G.arch, () => { C.raw(`<rect x="360" y="60" width="400" height="510" fill="${B.rad(C, [[0, '#fff0c4'], [0.4, '#c8ac7c'], [1, '#3c2f24']], [560, 260], 320)}"/><path d="M360,540H760V580H360Z" fill="#5c4a38"/>`); });
  const xs = [406, 468, 530, 592, 654, 716], ys = [150, 262, 386, 498];
  const R = W.him(C, { torso: 8, head: -6 }, { at: [546, 336], scale: 0.77, feet: { n: [506, 546], f: [606, 546] }, lit: { dx: -5, dy: 4, rim: '#fff4d8' } }, { n: { to: [468, 224], grip: 90, len: 1.25, bend: 1 }, f: { to: [654, 218], grip: 90, len: 1.35, bend: 1 } });
  B.clip(C, G.arch, () => { R.shadow(572); R.draw(); });
  B.clip(C, G.arch, () => { for (let i = 0; i < 6; i++) { const x = 376 + i * 62; C.raw(`<rect x="${x}" y="392" width="61" height="116" fill="${B.lin(C, [[0, i % 2 ? '#a07850' : '#8e6844'], [1, '#4c3420']], [0, 392, 0, 508])}" stroke="${INK}" stroke-width="4.4"/>`); for (let k = 0; k < 6; k++) { const a = x + 8 + (k * 29 + i * 13) % 46, b = 398 + (k * 41) % 50; B.line(C, [[a, b], [a + 2, b + 24], [a - 1, b + 52]], 2.2, k % 2 ? '#e8bc84' : '#2c1a0e', 0.6); } } });
  B.gateGrille(C, G.arch, xs, ys, 560, { x0: 372, x1: 748, w: 17 });
  R.top('n', ['hand'], true); R.top('f', ['hand'], true);
  const eye = [560, 440]; for (const [i, j] of [[0, 2], [2, 2], [4, 2], [1, 3], [3, 3], [5, 3], [0, 1], [5, 1]]) { const x = xs[i], y = ys[j]; B.comingSpike(C, [x, y], [x + (x - eye[0]) * 0.22, y + (y - eye[1]) * 0.36 + 4], 15); }
  C.raw('<ellipse cx="560" cy="600" rx="230" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  // the spear: snapped at the breast's height, its head still bright in the air
  const tip = [xs[0] + (xs[0] - 560) * 0.22, ys[2] + (ys[2] - 440) * 0.36 + 4], s0 = [-8, 414], s1 = [304, 374];
  const M = Y.foe(C, [[150, 604], [148, 508], [146, 412], [138, 330], [136, 290]], 0.88, 1, { L, lit, eyes: 'wide', seed: 5, head: -6 });
  M.arm([112, 348], [44, 372], [66, 405], null); M.arm([172, 350], [222, 420], [216, 386], null); B.lanceHalf(C, s0, s1, 20, 18, { seed: 5, stripe: false, col: '#c49a60' }); M.grip([66, 405], B.ang(s0, s1), 1.1); M.grip([216, 386], B.ang(s0, s1), 1.1);
  const hq = B.FR([322, 262], -52); B.body(C, B.PL([hq(-70, -8), hq(-8, -9), hq(-8, 9), hq(-66, 8), hq(-84, 2), hq(-72, 0)]), { col: '#c49a60', dark: '#3a2010', lite: '#fff0c8', w: 4.4, r: 4 }); B.body(C, B.PL([hq(-12, -11), hq(8, -12), hq(24, -23), hq(94, 0), hq(24, 23), hq(8, 12), hq(-12, 11)]), { col: '#c4ccd4', dark: '#3a3f48', lite: '#ffffff', w: 5, r: 7 }); B.line(C, [hq(12, 0), hq(86, 0)], 3.4, '#ffffff', 0.95);
  B2.splinters(C, [336, 362], [[-80, 34, 44, 10], [-120, 50, 40, 9], [50, 36, 46, 10], [-20, 12, 30, 7], [100, 52, 36, 8]], 8);
  // the axe
  { const N = Y.foe(C, [[978, 600], [962, 506], [946, 412], [930, 332], [922, 292]], 0.88, -1, { L, lit, eyes: 'open', seed: 8, head: 4, far: { sh: [900, 340], el: [850, 392], wr: [826, 344], hand: 'fist' } }); N.axe([964, 344], [1042, 306], [1032, 214], -76, 100, 74, -1, 62); }
  return C.svg();
};
