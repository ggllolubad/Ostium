'use strict';
// Hewing Stroke (bm, 2026-12-22). A barley field at sunset, all of them waist-deep in it. Two swordsmen came at him together -> he turns from the hips and brings the long blade round and down through both -> the near one is laid open across the breast, its sword cut in two; the blade is now in the far one's side.
// Anchor: the blade in foe B. Light: the sun, low between them. Layers: field -> far barley -> foe B, foe A -> cut on A -> bill, him -> flying steel, tatters -> near barley.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), HX = require('../parts_hx3'), D3 = require('../parts_du3'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('bm_hewing_stroke', { land: [330, 300] }), lit = '#ffd488', L = [330, 290]; C.raw('<g transform="translate(560,340) scale(1.17) translate(-560,-340)">'); HX.autumnField(C, { sun: [363, 302] }); C.raw('</g>');
  for (const [y, n, k] of [[392, 150, 0.36], [420, 130, 0.48], [452, 120, 0.62]]) BM.barley(C, -20, 1140, y, n, k, { sun: L, seed: y });
  const F = { L, lit, glow: 0.12, rimW: 3.8, wind: 0.8 }, b = BM.bill(C, [990, 262], [176, 398], { side: -1, k: 0.92, hk: 1.5 });
  { const M = Y.foe(C, [[196, 700], [176, 580], [166, 480], [136, 380], [104, 312]], 0.82, 1, { ...F, eyes: 'wide', seed: 8, head: -26, far: { el: [40, 350], wr: [22, 254], hand: 'open' } }); M.arm([150, 386], [214, 330], [262, 262], 'open'); }
  { const M = Y.foe(C, [[520, 700], [506, 560], [492, 440], [470, 320], [436, 214]], 0.95, 1, { ...F, eyes: 'wide', seed: 5, head: -20, far: { el: [366, 300], wr: [330, 200], hand: 'open' } });
    BM.cut(C, [[392, 330], [436, 300], [486, 276], [556, 250]], 22, [[-46, 60, 10], [-12, 34, 8], [34, 70, 10]]); M.arm([506, 312], [592, 340], [642, 250], null); BM.halfSword(C, [642, 250], [650, 196], 12); M.grip([642, 250], -82); }
  const P = BM.man(C, { at: [850, 412], scale: 0.88, mirror: true, pose: { torso: 9, head: 4 }, feet: { n: [990, 610], f: [730, 610] }, bill: b, n: 0.17, f: 0.6, lit, dx: -5, noBill: true, el: { n: -1 } }); b.upTo(182); P.put();
  BM.wound(C, b.at(182, 0), b.u, 1.1, { runs: [[-8, 60, 8], [8, 90, 10]] }); U.drops(C, [226, 372], [330, 250], 13, { r0: 4.6, spread: 60 });
  BM.flyBlade(C, [606, 96], -34, 130, 13); BM.tatter(C, [[566, 190, 26, 20], [690, 96, 22, -30], [540, 128, 18, -50], [300, 316, 24, -20]], '#f0b870');
  BM.barley(C, -20, 1140, 560, 150, 1.0, { sun: L, seed: 9 }); BM.barley(C, -20, 1140, 622, 90, 1.35, { sun: L, seed: 12, mass: 0 }); return C.svg(); };
