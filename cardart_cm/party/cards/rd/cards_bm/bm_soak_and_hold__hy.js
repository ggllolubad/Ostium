'use strict';
// Soak and Hold (bm-e, 2026-12-22). Looking down on a flooded siege trench. A foe tried to wade along it -> from the edge above he has driven the bill down over its shoulder: its cloak is caught in the fork between spike and blade and both points stand in the planks behind it -> it is held against the wall, soaked to the hood, its arms up out of the water with its sword.
// Anchor: the fork over the shoulder. Light: pale sky, upper right. Layers: trench -> him on the edge -> foe -> water over it, rings -> bill, cloth in the fork -> fists.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_soak_and_hold', { land: [450, 380] }), lit = '#fff0c8', L = [760, 160]; const T = B3.floodTrench(C, {}), F = { L, lit, glow: 0.1, rimW: 4.4, shadow: false };
  BM.shade(C, 890, 400, 130); const wl = 470;
  { const h = B2.backArm(C, [316, 392], [216, 350], [204, 236], 0.92, '#e0cca0', -96); W.sword(C, [204, 236], [180, 60], { w: 13 }); h.fist(); }
  C.def('<clipPath id="sk"><path d="M-20,-20H1140V476Q900,470 640,478Q480,462 350,478T-20,470Z"/></clipPath>'); C.raw('<g clip-path="url(#sk)">'); const M = Y.foe(C, [[384, 640], [382, 560], [378, 480], [362, 396], [340, 338]], 0.92, 1, { ...F, eyes: 'wide', seed: 5, head: -16 }); C.raw('</g>');
  C.raw('<path d="M286,474Q380,464 486,476L506,612H262Z" fill="#070a08" opacity="0.55" filter="url(#soft)"/>'); B2.rings(C, [[384, 482, 170], [384, 486, 110]]); X.line(C, [[288, 476], [340, 482], [400, 477], [484, 480]], 5, '#f0f6e8', 0.85);
  M.arm([420, 396], [520, 352], [490, 246], 'open', true); const b = BM.bill(C, [1000, 22], [548, 446], { side: -1, k: 0.92, hk: 1.45, clean: true });
  const P = BM.man(C, { at: [890, 226], scale: 0.7, mirror: true, pose: { torso: 26, head: 4 }, feet: { n: [970, 392], f: [786, 372] }, bill: b, n: 0.14, f: 0.84, lit, dx: 5, noBill: true, el: { n: -1, f: -1 } }); LV.putWith(C, P, b);
  BM.clothPeak(C, M, [404, 384], [436, 476], b.at(128, 14), { w: 34, hang: 0, inn: 60 }); b.over([[108, 24], [122, 10], [230, -14], [230, 90], [108, 90]]); BM.shards(C, [[566, 474, 12, 30], [520, 424, 10, 200], [608, 460, 9, 80]], 'wood');
  B3.litDrops(C, [[540, 486, 6], [528, 516, 5], [226, 372, 5], [214, 408, 6], [552, 470, 4]], { col: '#c8d8d4' }); return C.svg(); };
