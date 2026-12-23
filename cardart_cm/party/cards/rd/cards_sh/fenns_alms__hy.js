'use strict';
// Fenn's Alms (SB, 2026-12-23). An almoner's counter behind its grille, one candle. A hand in a fox-fur cuff has come out through the hatch and let go -> a fat purse lands in the Alchemist's gloved palm, a coin jumps out of its mouth -> beside it Fenn's ledger lies open, turned to him: the one line he has just ruled in red is still wet, it runs on over the edge of the page, across the oak and off the counter.
// Close, hands only. Anchor: the glove's palm. Layers: pigeon-holes -> candle, Fenn's dark sleeve and coat behind the bars -> grille -> counter -> ledger, red line -> glove's far fingers -> purse -> palm, thumb, cuff -> the fur-cuffed hand -> coins.
const K = require('../r2kit'), E3 = require('../parts_el3'), D8 = require('../parts_du8'), PV = require('../parts_pv'), G = require('../parts_wo1'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('fenns_alms', { land: [600, 420] }), c = H.almsCounter(C, { hx0: 640, hx1: 980 });
  // Fenn, a bulk in the dark behind his hatch: long coat open on a dark vest, his chain, the fox collar; no face
  const O = { dark: '#0a0c0a', lite: '#c0b880', w: 5, r: 24, sh: [6, 8] }; H.body(C, K.smooth([[668, 346], [690, 250], [716, 170], [780, 112], [860, 92], [960, 100], [1056, 140], [1120, 220], [1150, 346]], true, 0.6), { ...O, col: '#34443a', inside: () => { H.path(C, H.PL([[838, 90], [900, 90], [916, 350], [824, 350]]), '#1c1416', H.sk('#0a0c0a', 4)); for (const y of [176, 226, 276, 322]) H.el(C, 870, y, 7, 7, '#c49a40', 1, H.sk('#1c1008', 2.6)); for (const [x0, x1] of [[762, 744], [806, 796], [950, 966], [1000, 1030]]) H.line(C, [[x0, 130], [(x0 + x1) / 2, 230], [x1, 350]], 7, '#0a100c', 0.6); } });
  { const ch = [[770, 118], [792, 186], [838, 236], [870, 250], [902, 236], [948, 186], [970, 118]]; H.line(C, ch, 12, H.INK || '#120a06'); C.raw(`<path d="${K.smooth(ch, false)}" fill="none" stroke="#c49a40" stroke-width="8" stroke-dasharray="11 5"/>`); H.el(C, 870, 266, 19, 21, '#c49a40', 1, H.sk('#1c1008', 4)); H.el(C, 870, 266, 11, 12, '#6c4a18', 1); }
  H.furCuff(C, [870, 100], 90, 270, 88, { seed: 7 });
  // his sleeve: behind the bars from the shoulder, out through the hatch, so it is drawn on both sides of the frame
  const sleeve = () => { H.body(C, K.smooth([[1130, 150], [1010, 168], [900, 196], [896, 292], [1000, 300], [1130, 312]], true, 0.4), { col: '#40564a', dark: '#0c120e', lite: '#e0cc90', w: 5.4, r: 24, sh: [-4, 9], inside: () => { for (const [x, y] of [[960, 218], [1024, 258], [1064, 196], [986, 284], [1100, 246]]) C.raw(`<path d="M${x - 14},${y}q14,-20 28,0q-14,20 -28,0Z" fill="none" stroke="#a8944c" stroke-width="3" opacity="0.75"/>`); } }); };
  H.fatCandle(C, [330, 336], 34, 58, { fl: 40 }); sleeve(); c.bars(); c.top();
  H.openLedger(C, [[72, 372], [428, 366], [470, 486], [8, 494]], { row: 0.62 });
  // the red runs off the page, down its cut edge, over the oak toward us and drops over the counter's edge
  G.thinRun(C, [[446, 442], [456, 446], [460, 460], [468, 482], [478, 510], [484, 538], [488, 560], [489, 584], [489, 602]], 4.4);
  // the glove, palm up; the purse in it
  const wr = [972, 552], k = 2.1, h = E3.handCup(C, wr, 4, k, { side: -1 }), m = h.P(74, -14);
  H.shade(C, m[0] + 40, 556, 190, 14, 0.55); H.leather(C, () => h.draw('far')); H.fatPurse(C, [m[0] - 4, m[1] + 8], 196, { a: -5 }); H.leather(C, () => h.draw('near'));
  { const q = [[wr[0] - 14, wr[1] - 66], [wr[0] + 66, wr[1] - 96], [1140, 440], [1140, 640], [wr[0] + 10, 640], [wr[0] - 24, wr[1] + 64]]; H.body(C, K.smooth(q, true, 0.3), { col: '#5c4030', dark: '#140a06', lite: '#f0c08c', w: 5.4, r: 18, sh: [-5, 6], inside: () => { H.line(C, [[wr[0] + 20, wr[1] - 78], [wr[0] + 34, wr[1]], [wr[0] + 16, 630]], 3, '#f0c08c', 0.55); H.line(C, [[wr[0] + 28, wr[1] - 80], [wr[0] + 42, wr[1]], [wr[0] + 24, 630]], 5, '#140a06', 0.6); for (const x of [90, 140]) H.line(C, [[wr[0] + x, wr[1] - 90], [wr[0] + x - 20, wr[1] - 10], [wr[0] + x + 4, 640]], 6, '#140a06', 0.45); } }); }
  // the hand that let it go
  const w2 = [850, 244], a = 152; H.clip(C, 'M-10,-10H973V640H-10Z', sleeve);
  H.warmHand(C, w2, a, 1.0, { kind: 'bare', col: '#d0a48c', dark: '#5a2c20', lite: '#ffe8c8', flip: -1, spread: 0.9, fire: '#000000', seed: 4 }); H.furCuff(C, [890, 228], a - 180, 150, 84, { seed: 4 });
  for (const [x, y, R, t, s] of [[m[0] - 116, m[1] - 122, 18, -20, 0.6], [m[0] + 104, m[1] - 150, 16, 40, 0.45], [m[0] + 136, m[1] - 104, 13, 70, 0.7]]) D8.coin(C, [x, y], R, t, s);
  return C.svg(); };
