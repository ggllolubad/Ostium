'use strict';
// Through the Gap (bm-e, 2026-12-22). A narrow alley, washing strung high across it. Two foes, one behind the other -> he runs the bill at them turned about, like a ram along his shoulder, and its iron butt lands flat on the first one's breastbone -> that one goes back past the other, both spin, and their cloaks wind round each other.
// Anchor: the butt on the breastbone. Light: the alley's end and a lamp. Layers: alley, washing -> second foe -> swirl -> first foe -> dent -> bill, him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_through_the_gap', { land: [470, 270] }), lit = '#ffdca4', L = [560, 200]; B3.washAlley(C, {});
  const F = { L, lit, glow: 0.12, rimW: 4.6, shadow: false }; BM.shade(C, 180, 600, 140); BM.shade(C, 430, 606, 150); BM.shade(C, 930, 604, 180);
  W.sword(C, [20, 128], [92, 26], { w: 12 }); BM.hilt(C, [20, 128], -55, 0.7);
  const N = Y.foe(C, [[196, 640], [186, 530], [164, 426], [138, 330], [120, 278]], 0.86, 1, { ...F, eyes: 'wide', seed: 8, head: -4, w: [96, 90, 86, 80, 42] }); B3.wrapCloak(C, [[250, 540], [360, 576], [480, 566], [560, 520]], 96, '#ffdca4', { seed: 7 });
  const M = Y.foe(C, [[400, 660], [426, 556], [440, 456], [424, 360], [390, 296]], 1.0, 1, { ...F, eyes: 'wide', seed: 5, head: -20, far: { el: [500, 236], wr: [548, 170], hand: 'fist' } }); B3.wrapCloak(C, [[410, 500], [310, 516], [200, 486], [98, 430]], 130, '#ffdca4', { seed: 5 });
  const b = BM.bill(C, [504, 378], [1106, 176], { side: 1, k: 0.95, hk: 1.4, clean: true });
  const P = BM.man(C, { at: [838, 420], scale: 1.0, mirror: true, pose: { torso: 20, head: -8 }, feet: { n: [1010, 610], f: [700, 616] }, bill: b, n: 0.84, f: 0.42, thumb: { n: -1, f: -1 }, lit, dx: -5, noBill: true, el: { n: 1 } }); P.putWith(b); const p = b.butt; for (const [r, w] of [[34, 7], [58, 5]]) { const q = [130, 165, 200, 235].map(t => [p[0] + 8 + Math.cos(t / 57.3) * r, p[1] + Math.sin(t / 57.3) * r]); X.line(C, q, w + 4, '#000', 0.85); X.line(C, q, w * 0.5, '#ffd090', 0.85); } BM.knock(C, [p[0] + 6, p[1]], 15, { dir: 0, spread: 200, n: 7 });
   W.battleAxe(C, [628, 560], [560, 470], { sd: 1, W: 50 }); return C.svg(); };
