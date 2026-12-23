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
  const b = G.dipper(C, [962, 470], [652, 184], 66, -1), P = BM.man(C, { at: [880, 372], scale: 0.86, mirror: true, pose: { torso: 10, head: 4 }, feet: { n: [988, 562], f: [768, 566] }, bill: b, n: 0.34, f: 0.68, noBill: true, el: { n: -1 }, lit: '#ffe4c8', dx: -5 }); G.shade(C, 876, 594, 180, 14); P.putWith(b);
  const m = (t, o = 6) => b.P(t, o);
  G.slungSheet(C, [m(0.95), [492, 52], [400, 58], [310, 116], [248, 212], [210, 330]], [m(0.12), [580, 180], [518, 196], [452, 246], [404, 326], [372, 424]], { seed: 6, clear: [[196, 200, 72]] });
  b.bowl();
  A.foamEdge(C, [[206, 352], [226, 380], [262, 388], [286, 420], [328, 430]], [3, 13, 9, 13, 3], { seed: 5, sd: -1, spread: 40, n: 80 });
  BM.onRobe(C, M, () => { for (const [x, y, l, w] of [[226, 388, 96, 7], [250, 396, 50, 5], [280, 420, 118, 8], [300, 428, 60, 5]]) G.dripRun(C, [x, y], l, w, { lean: 5, drops: 1 }); });
  G.spray(C, [330, 420], 14, 110, -60, 40, { seed: 8, z: 5, x: 10 });
  return C.svg(); };
