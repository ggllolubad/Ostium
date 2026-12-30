'use strict';
// Stave In (helper C, 2026-12-22). The winding room over a town gate, evening light through a loop. He has his door by its end in both fists and swings it flat, edge first, like a great axe -> its iron-bound edge is a hand deep in an armoured foe's helm -> the crown folds, a rivet flies, the foe's knees go and its sword drops.
// Anchor: the bite, [300, 232]. Layers: room -> trail -> foe, helm, creases -> him -> door -> fists.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), PV = require('../parts_pv'), Z = require('../parts_bw7'), F2 = require('../parts_fix2'), F7 = require('../parts_fix7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_the_door_swings', { land: [300, 232] }), L = [140, 210], lit = '#ffd69c'; Z.windRoom(C);
  C.raw(`<rect x="430" y="40" width="340" height="396" fill="#060505" opacity="0.72" ${Z.BLUR(12)}/>`);
  for (const [a, b, c, w, o] of [[[690, 6], [470, 40], [250, 170], 8, 0.6], [[640, -10], [430, 14], [214, 146], 4, 0.45]]) Z.line(C, [a, b, c], w, '#ffe8c0', o, Z.SOFT);
  { const k = 0.84, M0 = { rim: lit }; BM.foeLeg(C, M0, [256, 520], [236, 582], [130, 592], 178, k * 0.86); BM.foeLeg(C, M0, [312, 520], [404, 512], [398, 588], 8, k * 0.9);
    let M; Z.clip(C, 'M-20,-20H200V370H404V-20H1140V640H-20Z', () => { M = Y.foe(C, [[276, 560], [268, 516], [274, 482], [288, 452], [296, 436]], k, 1, { L, lit, seed: 8, eyes: 'wide', shadow: false, w: [92, 94, 92, 92, 42] }); }); Z.robeOver(C, M, [288, 520], [404, 506], [212, 578], [412, 562], { lit });
    M.arm([332, 466], [410, 470], [450, 414], 'open'); M.sword([222, 470], [138, 500], [90, 448], 254, 118, 9); C.raw('<path d="M196,436C198,414 212,398 236,394L276,404L270,452L212,456Z" fill="#0e0907"/>'); Z.line(C, [[146, 471], [158, 478], [176, 486]], 3.4, lit, 0.9); C.raw('<g style="filter:brightness(0.62)">'); Z.spaulder(C, [246, 446], 0.66, 1, 24, { lit: '#c89860' }); C.raw('</g>'); }
  const R = W.him(C, { torso: 14, head: 2 }, { at: [906, 378], scale: 0.86, mirror: true, feet: { n: [1030, 552], f: [776, 556] } }, { n: { to: [692, 206], len: 1.45, bend: 1, grip: 60, maxBend: 100 }, f: { to: [722, 71], len: 1.3, bend: -1 } });  R.shadow(598); F2.noFists(C, R, () => R.draw(), ['n', 'f'], false);
  // the door comes down steep, held by its two long edges
  const P = Z.door(C, [[704, 48], [742, 150], [308, 302], [270, 200]], [4, 26], { L, seed: 11, bands: [0.1, 0.5, 0.9], hits: [[0.4, 0.3, 0.09]] });
  // the gloves: the far one on the door's end, the near one on its lower edge, each with its back to its own forearm
  { const a = P(0.3, 0), b = P(1, 0.15); overEdge(C, [a[0] + 2, a[1] + 2], 178, 1.05); overEdge(C, [b[0] + 2, b[1] + 24], 236, 1.05); }
  // the iron hat on its hood: the door's corner has gone down through the crown, the split runs on through the brim
  { BM.bleedDown(C, [[290, 384], [306, 386], [322, 386]], [[2, 58, 9], [-14, 26, 6]]); F7.kettleHat(C, [302, 362], 0.84, 2, { lit, n: [10, 29, 56] }); }
  for (const [x, y, z] of [[418, 306, 7], [396, 270, 5.6], [446, 344, 6]]) PV.rivet(C, [x, y], z, '#d8e0e4');
  return C.svg();
};
