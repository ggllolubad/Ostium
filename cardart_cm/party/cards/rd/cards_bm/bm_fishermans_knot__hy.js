'use strict';
// Fisherman's Knot (bm-e, 2026-12-22). On the edge of a quay, from above. An iron hook lies on the wet stone -> a wet rope is made fast to its eye with a tight knot, two round turns and two hitches -> the rope runs off in loose bends out of the picture; fish scales stick to all of it, a net float lies by.
// Anchor: the knot. Light: upper left. Layers: stone, water -> rope -> hook -> knot -> scales, float.
const K = require('../r2kit'), BM = require('../parts_bm'), B3 = require('../parts_bm3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_fishermans_knot', { land: [520, 280] }); B3.quayTop(C, {}); const e = [470, 262], s = [760, 356];
  C.raw('<g transform="translate(12,18)" opacity="0.6" filter="url(#soft)">'); B3.bigHook(C, e, s, 84, -1, 250, 52); C.raw('</g>'); B3.floatCork(C, [860, 516], -14, 1.1); B3.bigHook(C, e, s, 84, -1, 250, 52);
  const a = B3.angOf(e, s), t = a * Math.PI / 180; B3.hitchKnot(C, [e[0] - Math.cos(t) * 46, e[1] - Math.sin(t) * 46], a, 1.12); B3.scaleHeap(C, [[640, 300, 7, 34], [330, 300, 5, 26], [420, 236, 4, 30], [820, 250, 4, 24], [560, 440, 6, 44], [800, 480, 4, 24], [250, 470, 3, 40], [960, 420, 4, 40]], { seed: 7 }); return C.svg(); };
