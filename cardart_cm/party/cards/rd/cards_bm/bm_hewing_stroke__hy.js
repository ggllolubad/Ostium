'use strict';
// Hewing Stroke (bm, 2026-12-22). A barley field at sunset, all of them waist-deep in it. Two swordsmen came at him together -> he turns from the hips and brings the long blade round and down through both -> the near one is laid open across the breast, its sword cut in two; the blade is now in the far one's side.
// Anchor: the blade in foe B. Light: the sun, low between them. Layers: field -> far barley -> foe B, foe A -> cut on A -> bill, him -> flying steel, tatters -> near barley.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), HX = require('../parts_hx3'), D3 = require('../parts_du3'), Y = require('../parts_x2'), W = require('../parts_bw'), X1 = require('../parts_fix1'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('bm_hewing_stroke', { land: [330, 300] }), lit = '#ffd488', L = [330, 290]; C.raw('<g transform="translate(560,340) scale(1.17) translate(-560,-340)">'); X1.oakField(C, { sun: [363, 302], trees: () => { X1.oak(C, 700, 330, 74, { seed: 4 }); X1.farChurch(C, 1000, 334, 112, { dir: -1 }); X1.oak(C, 1052, 336, 96, { seed: 8 }); X1.oak(C, 60, 334, 92, { seed: 6 }); } }); C.raw('</g>');
  for (const [y, n, k] of [[392, 150, 0.36], [420, 130, 0.48], [452, 120, 0.62]]) BM.barley(C, -20, 1140, y, n, k, { sun: L, seed: y });
  const F = { L, lit, glow: 0.12, rimW: 3.8, wind: 0.8 }, b = BM.bill(C, [1000, 226], [176, 394], { side: -1, k: 0.92, hk: 1.5 });
  { const M = Y.foe(C, [[200, 700], [186, 580], [178, 480], [156, 384], [134, 318]], 0.76, 1, { ...F, eyes: 'wide', seed: 8, head: -26, }); M.sword([106, 400], [56, 470], [34, 404], -98, 116, 11); }
  { const M = Y.foe(C, [[520, 700], [506, 560], [492, 440], [470, 320], [436, 214]], 0.95, 1, { ...F, eyes: 'wide', seed: 5, head: -14 });
    BM.cut(C, [[406, 340], [456, 310], [504, 284], [552, 258]], 30, [[-30, 40, 8], [14, 40, 8]]); M.arm([500, 268], [580, 226], [600, 134], null); BM.halfSword(C, [600, 134], [606, 84], 12); M.grip([600, 134], -83); }
  const P = BM.man(C, { at: [850, 412], scale: 0.88, mirror: true, pose: { torso: 9, head: 4 }, feet: { n: [990, 610], f: [730, 610] }, bill: b, n: 0.2, f: 0.62, lit, dx: -5, noBill: true, el: { n: -1 } }); P.putWith(b, 182);
  X1.stab(C, b.at(182, 0), b.u, 1.25); BM.flecks(C, [236, 370], -52, 130, 9);
  BM.flyBlade(C, [690, 60], -28, 120, 13);
  BM.barley(C, -20, 1140, 560, 150, 1.0, { sun: L, seed: 9 }); BM.barley(C, -20, 1140, 622, 90, 1.35, { sun: L, seed: 12, mass: 0 }); return C.svg(); };
