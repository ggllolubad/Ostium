'use strict';
// The Bloom (SC, 2026-12-23). The rose walk of the Blighted Garden. A cane of briar has caught on the Hexweaver's shoulder in passing, and in it something has seeded -> a pale flower has rooted there, its white threads running into shawl and cloth, and has grown up before her face -> it opens, and its heart is an eye, and looks at her; she has turned her head and looks back.
// Close. Anchor: flower and face, one line. Layers: walk, hedges with eyes -> her -> stain, roots -> briar -> stalk -> flower.
const K = require('../r2kit'), P2 = require('../r2parts'), U = require('../parts_du2'), J = require('../parts_wo5'), J4 = require('../parts_hx4'), X = require('../parts_sh3'), N = require('../parts_fxc'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_garden', { land: [300, 300], course: 'toxin' });
  J.roseWalk(C, { v: [150, 260], F: 560, xw: 1.7, arches: [9, 6.6, 4.6], eyes: [[1, 2.22, 2.3, 0.17, -0.7]], seed: 8 });
  { const A7 = require('../parts_al7'); A7.leafy(C, [[868, -20], [1140, -20], [1140, 640], [868, 640]], 15, ['#0c1207', '#2c4020', '#6c8034'], { seed: 14, lt: 0.2 }); C.raw(`<rect x="840" y="-10" width="300" height="640" fill="${X.lin(C, [840, 0], [1130, 0], [[0, '#060a04', 0], [1, '#060a04', 0.75]])}"/>`); J.leafEye(C, [1010, 214], 30, { look: -0.7, dim: 0.35 }); }
  const s = 1.9, R = U.fit(C, 'hexweaver', { torso: 6, head: 6 }, { at: [716, 716], scale: s, mirror: true, hide: ['pin', 'poppet'] }, { n: [560, 760], f: [560, 720] });
  X.halo(C, 0.2, () => J4.litClean(C, R, { dx: 5, dy: 4, rim: '#f0f0b0', solid: 1 }));
  const r0 = [548, 470], fl = [286, 290]; X.clip(C, 'M512,380H900V640H536L532,560L514,500L506,450Z', () => N.clothRoots(C, r0, [[8, 120], [30, 130], [54, 110], [76, 120], [-14, 90]], { stain: 46, seed: 7 }));
  P2.bramble(C, [[860, 660], [764, 562], [660, 500], [560, 474], [486, 500], [424, 570], [388, 660]], 9, { leaves: 0.3, berries: 0 }); P2.bramble(C, [[1010, 660], [900, 556], [790, 480], [680, 452], [590, 462], [524, 520], [500, 660]], 8, { leaves: 0.2, berries: 0 });
  { const st = [r0, [500, 440], [440, 452], [374, 424], [314, 356], fl]; G.line(C, st, 15, '#141a0a'); G.line(C, st, 10, '#8ca064'); G.line(C, st.map(p => [p[0] - 2, p[1] - 2]), 2.6, '#e0ecb0', 0.8); const A7 = require('../parts_al7'); A7.leaf(C, [404, 436], 120, 54, 18, { col: '#74884a' }); A7.leaf(C, [466, 448], -110, 46, 16, { col: '#5c7434' }); }
  X.eyeFlower(C, fl, 98, { a: 8, look: [0.95, 0.1], seed: 6 });
  return C.svg(); };
