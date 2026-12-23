'use strict';
// Last Rites. On a battlefield at dusk he kneels at the head of a fallen foe and closes its hood with two fingers; its eyes go out, and all its courses rise from its breast into his other palm. Ravens wait.
// Anchor: the two fingers on the dark hood, the strands from the breast to the palm. Layers: field -> foe -> strands -> him -> hands.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_swallow_whole', { land: [600, 460] }), lit = '#ffc890', fd = G.duskField(C, {});
  G.standard(C, [1000, 470], 330, -8, fd.spear); G.raven(C, [96, 470], 1.0, 1); for (const [x, y, k, s, w] of [[640, 92, 0.62, -1, 0.9], [772, 150, 0.44, -1, 0.2], [540, 164, 0.36, 1, 0.8]]) G.raven(C, [x, y], k, s, w);
  C6.laid(C, [414, 522], 0.92, -1, { lit, L: [360, 200], lift: 1.05, seed: 5, arm: 2 });
  // its eyes going out: one shut to a dull line, the other a last ember; their light leaves as two threads
  const e1 = [616, 484], e2 = [634, 504]; PV.halo(C, e2, 16, 0.5, '#ffe0a0'); G.L(C, [[e1[0] - 6, e1[1] - 3], e1, [e1[0] + 5, e1[1] + 6]], 3, '#8a7450', 0.9); G.L(C, [[e2[0] - 5, e2[1] - 5], e2, [e2[0] + 5, e2[1] + 6]], 4.4, '#ffe8b0', 0.95);
  const palm = [540, 300]; const R = M.monk(C, { torso: 18, head: 14 }, { at: [828, 484], scale: 0.86, mirror: true, lit: { dx: 5, rim: lit }, legs: null }, { n: { to: [668, 440], open: true, view: 'back', point: 158, bend: 1, len: 1.12, drop: 40, fold: [2, 3], curls: [0.1, 0.1, 1, 1] }, f: { to: palm, flat: true, flip: true, point: 184, cup: 0.3, bend: 1, len: 1.12, drop: 30 } });
  [['toxin', 310, 470], ['water', 358, 462], ['fire', 406, 456], ['lightning', 452, 452], ['frost', 494, 452], ['void', 536, 456]].forEach(([c, x, y], i) => { const e = [palm[0] - 34 + i * 13, palm[1] + 16], s = (i % 2 ? 1 : -1) * 16; PV.halo(C, [x, y], 34, 0.7, G.CX[c][3]); G.strand(C, [[x, y + 4], [x + s * 0.6, y - 40], [x + (e[0] - x) * 0.45 - s, y - 90], [x + (e[0] - x) * 0.8 + s * 0.4, (y - 90 + e[1]) / 2], e], 10, c, { seed: i + 3 }); });
  R.shadow(810, 592, 170); H.crisp(C, () => X.kneel(C, R, [694, 560], 588), { k: 1.14, tint: [1.04, 1, 0.94] });
  return C.svg(); });
