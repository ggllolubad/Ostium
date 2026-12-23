'use strict';
// Ladle (WA, 2026-12-23). The boiler room of the baths: a great bronze cauldron on a brick fire under the half-round window. The Billman has dipped a copper ladle as long as his bill -> and slings it, both fists on the haft -> a sheet of boiling water bends down over the foe, who shrinks back under it; steam goes up.
// Anchor: the ladle's bowl and the sheet. Layers: room, cauldron -> foe -> him -> haft, fists -> bowl -> sheet -> steam off it.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), A = require('../parts_al'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_baths_ladle', { land: [420, 170] }), L = [560, 150]; const c = G.baths(C, { v: [600, 268], rose: '#f09c98', amb: 0.3, win: [0.2, 1.0], pil: [-3.2, -1.5, 1.9, 3.3], L: [0.1, 2.0, 3.4] });
  G.cauldron(C, [600, 512], 128, 150);
  const F = { L, lit: '#ffe0c0', glow: 0.14, eyes: 'wide', seed: 5 };
  G.steamCloud(C, [[[290, 420], [316, 330], [300, 240], [340, 130], [420, 170], [400, 280], [430, 360], [400, 424]], [[540, 384], [520, 300], [560, 240], [540, 150], [620, 70], [680, 130], [650, 230], [690, 300], [660, 384]]], { seed: 12, thin: 0.5, op: 0.6 });
  V.armed(C, [140, 306], [56, 356], [44, 254], 0.8, -98, { kind: 'axe', L: 104, side: 1, rim: '#d8b090' });
  const M = A5.foeTall(C, [196, 596], 452, { ...F, k: 0.8, face: 1, bend: [44, 34, 8, -14, -18], head: -4, armN: [[312, 402], [372, 322], { hand: 'open' }] }); G.sign(C, M, 'scale', { sd: -1 });
  const b = G.ladle(C, [1018, 322], [566, 146], 72, 196), P = BM.man(C, { at: [858, 372], scale: 0.86, mirror: true, pose: { torso: 6, head: 2 }, feet: { n: [962, 562], f: [742, 566] }, bill: b, n: 0.16, f: 0.5, noBill: true, el: { n: -1 }, lit: '#ffe4c8', dx: -5 }); G.shade(C, 850, 594, 180, 14); P.putWith(b); b.bowl('#a8d0d4');
  G.steamCloud(C, [[[300, 60], [360, 14], [460, 8], [540, 40], [480, 66], [380, 74]]], { seed: 9, tear: 30, op: 0.7 });
  BM.onRobe(C, M, () => { A3.wetMass(C, [A3.drip([212, 346], 118, 11, 4), A3.drip([240, 366], 62, 9, 1), A3.drip([268, 386], 158, 13, 8), A3.drip([292, 398], 74, 9, 3)], { body: '#8cc0d0', low: '#5c94a4', lite: '#ffffff', deep: '#17323c', op: 0.9, edge: 1.4 }); });
  G.spray(C, [350, 396], 16, 110, -60, 40, { seed: 8, z: 5, x: 10 });
  G.bentSheet(C, [[526, 78], [440, 48], [350, 70], [276, 134], [228, 232], [196, 334]], [[514, 178], [450, 168], [400, 200], [366, 266], [350, 336], [338, 414]]);
  A.foamEdge(C, [[188, 336], [206, 362], [238, 362], [262, 396], [300, 396], [322, 424], [346, 418]], [4, 15, 9, 20, 11, 16, 5], { seed: 5, sd: -1, spread: 30, n: 70 });
  return C.svg(); };
