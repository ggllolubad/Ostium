'use strict';
// Portcullis (batch bw-B, last round 2026-12-22). A town gate square on, on a cold morning. The iron portcullis has jammed half way down, its row of points hanging over an open gap -> he stands outside, in front of it, and shuts the rest of the way himself: his door planted on the stones, set with iron points like the gate's own, the mace lifted in his other hand
// -> one foe's lance has flown to pieces on the points and it reels; another, farther off, thinks better of it. Drawn facing right, then flipped. Anchor: the point the lance met. Layers: gate -> dark way -> hanging grille -> far foe -> him -> door, fingers -> points -> lance -> near foe.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), G2 = require('../parts_grip'), B = require('../parts_bw6'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_punishing_wall', { land: [780, 390] }), G = B.gateFront(C, { x0: 330, x1: 790, ys: 240 }), L = [700, 260], lit = '#fff0cc';
  B.clip(C, G.arch, () => { C.raw(`<rect x="320" y="20" width="480" height="560" fill="${B.lin(C, [[0, '#0a090b'], [0.5, '#12100f'], [1, '#3c3026']], [0, 40, 0, 570])}"/>`); PV.halo(C, [560, 420], 200, 0.35, '#d8c090');
    B.gateGrille(C, 'M250,-60H870V400H250Z', [350, 410, 470, 530, 590, 650, 710, 770], [92, 150, 208], 236, { x0: 300, x1: 820, w: 24, tooth: 62 }); });
  // the one who thinks better of it
  C.raw('<ellipse cx="160" cy="590" rx="92" ry="11" fill="#000" opacity="0.75" filter="url(#soft)"/>');
  { const k = 1.24, q = (x, y) => [150 + (x - 138) * k, 588 + (y - 548) * k]; const F = Y.foe(C, [q(142, 548), q(138, 494), q(130, 438), q(118, 392), q(116, 368)], 0.54 * k, 1, { L, lit, eyes: 'open', seed: 11, head: -6, rimW: 3 }); F.arm(q(142, 402), q(184, 440), q(202, 388), 'open'); F.sword(q(104, 404), q(76, 440), q(58, 474), 118, 80, 8); }
  const R = W.him(C, { torso: 7, head: -4 }, { at: [412, 374], scale: 0.77, feet: { n: [352, 572], f: [470, 574] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [312, 232], mace: true, grip: 252, len: 1.3, bend: -1, maxBend: 120 }, f: { to: [562, 372], len: 1.75, bend: 1 } });
  R.shadow(608); F2.noFists(C, R, () => R.draw(), ['f']); B.maceOver(C, R, 0.95, { lit: '#ffffff' });
  C.raw('<ellipse cx="640" cy="600" rx="110" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const D = X.frontDoor(C, [[572, 256], [728, 284], [726, 578], [566, 604]], { th: 22, seed: 6, col: '#8a6240' }); G2.overEdge(C, [552, 368], 2, 0.94);
  const pts = [[0.28, 0.12], [0.76, 0.24], [0.28, 0.36], [0.76, 0.5], [0.28, 0.62], [0.76, 0.76]].map(([u, v]) => D(u, v)), tip = [pts[1][0] + 112, pts[1][1] + 6]; for (const p of pts) { B.line(C, [[p[0] + 6, p[1] + 14], [p[0] + 70, p[1] + 26]], 8, '#000', 0.35, 'filter="url(#soft)"'); B.taperSpike(C, p, 3, 112, 12); }
  // the lance gone to pieces on it, the foe thrown back with the stump couched at its breast
  const M = Y.foe(C, [[950, 602], [948, 506], [962, 410], [992, 334], [1006, 296]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: -12 }), s0 = [1122, 414], s1 = [896, 363.5];
  M.arm([1016, 354], [1080, 440], [1050, 400], null); M.arm([962, 360], [908, 436], [936, 376], null); B.lanceHalf(C, s0, s1, 25, 23, { seed: 5, stripe: false, col: '#d8ae70' }); M.grip([1046, 397], B.ang(s0, s1), 1.08); M.grip([936, 372], B.ang(s0, s1), 1.08);
  B.lanceHalf(C, [944, 214], [874, 196], 22, 22, { seed: 9, stripe: false, col: '#c49a60' });
  const h = B.FR([tip[0] + 14, tip[1] - 34], 222); B.body(C, B.PL([h(-26, -9), h(4, -10), h(12, -20), h(66, 0), h(12, 20), h(4, 10), h(-26, 9), h(-36, 2), h(-24, -2)]), { col: '#c4ccd4', dark: '#3a3f48', lite: '#ffffff', w: 5, r: 6 });
  B2.splinters(C, [858, 336], [[-150, 26, 40, 9], [-100, 56, 48, 10], [-50, 50, 40, 9], [60, 44, 46, 10], [110, 66, 40, 9], [10, 20, 34, 8]], 8);
  PV.flipCard(C); return C.svg();
};
