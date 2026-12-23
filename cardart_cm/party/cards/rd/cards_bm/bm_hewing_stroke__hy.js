'use strict';
// Hewing Stroke (bm, 2026-12-22). A barley field at sunset, all of them waist-deep in it. Two swordsmen came at him together -> he turns from the hips and brings the long blade round and down through both -> the near one is laid open across the breast, its sword cut in two; the blade is now in the far one's side.
// Anchor: the blade in foe B. Light: the sun, low between them. Layers: field -> far barley -> foe B, foe A -> cut on A -> bill, him -> flying steel, tatters -> near barley.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), HX = require('../parts_hx3'), D3 = require('../parts_du3'), Y = require('../parts_x2'), W = require('../parts_bw'), X1 = require('../parts_fix1'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('bm_hewing_stroke', { land: [330, 300] }), lit = '#ffd488', L = [330, 290]; C.raw('<g transform="translate(560,340) scale(1.17) translate(-560,-340)">'); X1.oakField(C, { sun: [363, 302], trees: () => { X1.oak(C, 700, 330, 74, { seed: 4 }); X1.farChurch(C, 1000, 334, 112, { dir: -1 }); X1.oak(C, 1052, 336, 96, { seed: 8 }); X1.oak(C, 60, 334, 92, { seed: 6 }); } }); C.raw('</g>');
  for (const [y, n, k] of [[392, 150, 0.36], [420, 130, 0.48], [452, 120, 0.62]]) BM.barley(C, -20, 1140, y, n, k, { sun: L, seed: y });
  const F = { L, lit, glow: 0.12, rimW: 3.8, wind: 0.8 }, b = BM.bill(C, [1030, 322], [262, 352], { side: -1, k: 0.92, hk: 1.4 });
  // the farther one, already cut open across the breast, reeling away
  { const M = Y.foe(C, [[230, 700], [208, 590], [186, 490], [152, 400], [118, 340]], 0.76, 1, { ...F, eyes: 'wide', seed: 8, head: -22 }); BM.cut(C, [[132, 470], [168, 452], [206, 440], [244, 418]], 26, [[-24, 34, 7], [12, 46, 7]]); M.sword([104, 424], [54, 486], [36, 420], -98, 112, 10); }
  // the nearer one: the edge is in its side
  const N = () => Y.foe(C, [[640, 720], [600, 590], [540, 480], [474, 370], [424, 268]], 0.95, 1, { ...F, eyes: 'wide', seed: 5, head: -20 }), e = [[10, 14], [28, 22], [46, 30], [62, 36], [78, 38], [94, 34], [108, 40], [128, 52], [148, 50], [168, 40]].map(p => b.at(...p)), M = N();
  F3.clothArm(C, M, [532, 330], [598, 254], [612, 158], [38, 32, 24], { lw: 3.6, cap: false }); F3.snapSword(C, [614, 138], -84, 66, 11); M.grip([614, 138], -84);
  const P = BM.man(C, { at: [866, 440], scale: 0.88, mirror: true, pose: { torso: 9, head: 4 }, feet: { n: [1000, 636], f: [746, 636] }, bill: b, n: 0.17, f: 0.62, lit, dx: -5, noBill: true, el: { n: -1 } }); P.putWith(b);
  // everything of it below the edge again, over the steel: the blade has gone in; the lips of the cut, blood from it
  F3.clip(C, F3.PL([[640, e[0][1] - 10], ...e, [e[9][0] - 6, e[9][1] + 10], [e[9][0] - 40, 640], [760, 640], [700, 420]]), () => { N(); });
  { const q = e.slice(0, 9).filter(p => p[0] < 566); F3.line(C, q.map(p => [p[0], p[1] + 5]), 15, '#2a0504'); F3.line(C, q.map(p => [p[0], p[1] + 7]), 9, '#a81c12'); F3.line(C, q.map(p => [p[0], p[1] + 14]), 2.6, lit, 0.85); const at = i => [q[i][0], q[i][1] + 10]; for (const [i, l, w, s] of [[1, 52, 6, 3], [3, 96, 8, 5], [5, 64, 6, 7]]) if (q[i]) PV.bleed(C, at(i), l, w, s); BM.flecks(C, [e[4][0] - 6, e[4][1] - 30], -64, 100, 7); }
  F3.flyPiece(C, [652, 66], -24, 116, 11);
  BM.barley(C, -20, 1140, 560, 150, 1.0, { sun: L, seed: 9 }); BM.barley(C, -20, 1140, 622, 90, 1.35, { sun: L, seed: 12, mass: 0 }); return C.svg(); };
