'use strict';
// Hour Candle. In the watchman's room, frost on both windows, a candle as thick as a post burns down past its brass pins; one has just come out of the soft wax and rings in the brass dish, and before it stand five glass bowls, a course in each, all filled to one height.
// Anchor: the candle and its falling pin. Layers: room -> table -> dish -> candle -> fallen pins -> bowls.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_keep_the_hours', { land: [560, 80] }); D.watchRoom(C, { L: [560, 150] }); D.oakBoard(C, 418, 584, 640);
  D.shade(C, 560, 470, 260, 30, 0.6); A.lathe(C, [560, 474], [[0, 120], [7, 132], [16, 196], [26, 216]], { e: 0.19, col: '#c08c3c', dark: '#341e0a', lite: '#fff0b4', w: 5, top: 'open', inside: '#8a6028' });
  D.P(C, D.S([[452, 452], [500, 436], [620, 436], [668, 450], [650, 468], [560, 475], [480, 470]], true, 0.8), '#f6e4b4', D.ST(4, '#6a4a24'));
  const H = D.hourCandle(C, [560, 450], 74, 290, { n: 5, side: -1 }), [wx, wy] = H.wick; C.raw(`<path d="M${wx},${wy + 6}q-3,-10 1,-20" stroke="#1c120a" stroke-width="6" fill="none" stroke-linecap="round"/>`); B.flameTip(C, [wx, wy - 4], 118, 0, 0.8);
  // where the first pin stood: the wax has let go of it
  const [hx, hy0] = H.hole; D.P(C, D.S([[hx - 7, hy0 + 2], [hx + 4, hy0 - 6], [hx + 18, hy0 - 3], [hx + 21, hy0 + 8], [hx + 8, hy0 + 14], [hx - 4, hy0 + 12]], true, 0.8), '#6a4420', D.ST(3.4)); D.L(C, [[hx + 6, hy0 + 13], [hx + 3, hy0 + 26], [hx + 5, hy0 + 38]], 7, '#fff0c0'); D.L(C, [[hx - 8, hy0 + 2], [hx - 56, hy0 - 6], [hx - 104, hy0 + 34], [hx - 120, hy0 + 110], [hx - 120, hy0 + 176]], 3.4, '#ffe8a8', 0.8, 'stroke-dasharray="26 14 40 12"');
  // it rings on the brass
  const q = [376, 428]; for (const [R, o] of [[30, 0.95], [46, 0.7], [62, 0.45]]) for (const [a0, a1] of [[196, 246], [292, 338]]) D.L(C, Array.from({ length: 6 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 5) * Math.PI / 180; return [q[0] + 6 + Math.cos(t) * R * 1.15, q[1] + 8 + Math.sin(t) * R]; }), 4, '#fff0b8', o);
  D.brassPin(C, [424, 452], [366, 424], 14); PV.halo(C, [396, 450], 40, 0.6, '#fff0b0');
  ['fire', 'water', 'frost', 'lightning', 'toxin'].forEach((e, i) => D.glassBowl(C, [116 + i * 222, 596], 68, 104, e, 0.66, { seed: i + 4 }));
  return C.svg(); };
