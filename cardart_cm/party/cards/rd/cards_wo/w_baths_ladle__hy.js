'use strict';
// Ladle (WA, 2026-12-23). The boiler room of the baths: a great bronze cauldron on a brick fire under the half-round window. The Billman has dipped a copper ladle as long as his bill -> and slings it, both fists on the haft -> a sheet of boiling water bends down over the foe, who shrinks back under it; steam goes up.
// Anchor: the ladle's bowl and the sheet. Layers: room, cauldron -> foe -> him -> haft, fists -> bowl -> sheet -> steam off it.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), Z = require('../parts_pv3'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_baths_ladle', { land: [420, 170] }), L = [560, 150]; const c = G.baths(C, { v: [600, 268], win: [0.2, 1.0], pil: [-3.2, -1.5, 1.9, 3.3], L: [0.1, 2.0, 3.4] });
  G.cauldron(C, [600, 512], 128, 150);
  const F = { L, lit: '#ffe0c0', glow: 0.14, eyes: 'wide', seed: 5 };
  for (const [x, w, l, sd] of [[330, 26, 330, 3], [386, 18, 250, 6], [150, 20, 300, 8]]) PV.steamJet(C, [[x, 430], [x + 26, 430 - l * 0.4], [x - 8, 430 - l * 0.7], [x + 30, 430 - l]], w, w * 2.4, { op: 0.42, col: '#fff4ec', cool: '#e8d0c4', seed: sd });
  V.armed(C, [140, 306], [56, 356], [44, 254], 0.8, -98, { kind: 'axe', L: 104, side: 1, rim: '#d8b090' });
  const M = A5.foeTall(C, [196, 596], 452, { ...F, k: 0.8, face: 1, bend: [44, 34, 8, -14, -18], head: -4, armN: [[312, 402], [372, 322], { hand: 'open' }] }); G.sign(C, M, 'scale', { sd: -1 });
  const b = G.ladle(C, [1018, 322], [566, 146], 72, 196), P = BM.man(C, { at: [858, 372], scale: 0.86, mirror: true, pose: { torso: 6, head: 2 }, feet: { n: [962, 562], f: [742, 566] }, bill: b, n: 0.16, f: 0.5, noBill: true, el: { n: -1 }, lit: '#ffe4c8', dx: -5 }); G.shade(C, 850, 594, 180, 14); P.putWith(b); b.bowl('#a8d0d4');
  G.wetOn(C, M, [262, 400], 70, 90, [[214, 372, 150, 5], [240, 380, 96, 4], [268, 392, 176, 6], [292, 410, 70, 4]]);
  for (const [x, y, h, w] of [[430, 66, 50, 8], [330, 92, 74, 9]]) PV.steamJet(C, [[x, y + 14], [x + 14, y - h * 0.4], [x - 8, y - h * 0.8], [x + 16, y - h * 1.2]], w, w * 2.2, { op: 0.4, col: '#fff4ec', cool: '#e8d0c4', seed: x });
  Z.curlSheet(C, [[526, 76], [440, 52], [350, 78], [286, 140], [246, 236], [204, 326]], [[514, 178], [450, 168], [396, 196], [354, 262], [334, 330], [316, 404]], { skip: p => Math.hypot(p[0] - 200, p[1] - 200) < 80 });
  return C.svg(); };
