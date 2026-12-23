'use strict';
// Crack the Shell (bm-h, 2026-12-22). The mouth of an ice cave. A foe has got its round shield up over itself -> he brings the bill down backwards, beak first, from above his head -> the beak goes in at the rim and the boards split from top to bottom: the two halves fall apart -> in the dark gap between them, the foe's eyes.
// Anchor: the gap. Light: the ice, middle. Layers: cave -> foe, sword -> shield halves -> bill -> him, fists -> splinters.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_crack_the_shell', { land: [700, 300] }), lit = '#e0f4ff', L = [640, 220]; require('../parts_el4').iceCave(C, {});
  { const h = B2.backArm(C, [860, 460], [1000, 400], [1014, 266], 1.3, '#a8ccdc', -70); W.sword(C, [1014, 266], [1082, 62], { w: 16 }); BM.hilt(C, [1014, 266], -72, 0.9); h.fist(); }
  Y.foe(C, [[772, 1100], [770, 940], [766, 780], [756, 630], [738, 524]], 1.5, -1, { L, lit, glow: 0.2, rimW: 5, eyes: 'wide', seed: 5, head: -4, shadow: false });
  const c = [690, 402], R = 208, sh = () => BM.roundShield(C, c, R, { sq: 0.94, a: 90, col: '#8c3a2a', seed: 5 });
  B4.halves(C, sh, [[676, 196], [690, 280], [676, 366], [698, 456], [686, 540], [692, 610]], [33, 2, -8, [676, 196]], [-33, 2, 8, [676, 196]], { th: 24, spl: 9, len: 44, seed: 6 });
  const b = BM.bill(C, [30, 34], [846, 146], { side: -1, k: 1.18, hk: 1.4, deco: B4.longBeak(94, 24) }), P = BM.man(C, { at: [226, 560], scale: 1.12, pose: { torso: 16, head: 12 }, bill: b, n: 0.18, f: 0.62, lit, dx: 5, noBill: true, el: { n: -1, f: -1 } }); P.put(); b.put(); P.over(['fist_f', 'fist_n']);
  BM.shards(C, [[560, 250, 28, 40], [862, 190, 30, 130], [580, 180, 18, 200], [900, 300, 20, 20], [520, 330, 18, 100], [812, 250, 16, 70]], 'wood'); require('../parts_pv').flipCard(C); return C.svg(); };
