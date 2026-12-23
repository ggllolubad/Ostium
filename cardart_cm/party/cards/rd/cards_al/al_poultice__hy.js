'use strict';
// Poultice (BA, 2026-12-23). A bakehouse (bread, milk and comfrey), the oven's embers behind. On the bench a stone bowl of bruised comfrey; he holds up a square of linen spread thick with the hot green mash by its two corners
// -> he is about to lay it over the angry sore on an ally's bared forearm, which lies on the bench. Layers: bakehouse -> him -> bench -> bowl, leaves -> arm, sore -> cloth and mash -> his hands -> steam.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), M4 = require('../parts_al4'), PV = require('../parts_pv'), Z = require('../parts_al6'), B = require('../parts_alb'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_poultice', { land: [700, 420] }), r = Z.rng(4);
  B.bakehouse(C, { ox: 0.62, v: [560, 226] });
  const a = [560, 366], b = [728, 356];
  const R = Z.al(C, { torso: 12, head: 16 }, { at: [338, 640], scale: 1.24, ground: false, lit: { dx: 6, dy: 4, rim: '#ffd8a0' } }, { f: { to: b, hand: 'fist', grip: 90, front: true, elbow: -1 }, n: { to: a, hand: 'fist', grip: 90 } });
  R.put();
  require('../parts_bw').plankBench(C, 540, 590, { L: [760, 300] });
  // the bowl and the leaves
  A3.stoneBowl(C, [206, 588], 84, 96); W.leaf && W.leaf(C, [330, 590], -14, 96, 20, {}); for (const [x, y, t, l] of [[336, 596, 8, 84], [300, 604, 186, 70], [112, 604, 200, 80]]) if (W.leaf) W.leaf(C, [x, y], t, l, 17, {});
  // the arm: rolled sleeve at the frame's edge, forearm on a folded cloth, hand
  C.raw(`<path d="M560,592Q760,606 1130,596V566H560Z" fill="#000" opacity="0.5" ${Z.blur(C, 7)}/>`);
  const e = [1060, 520], w = [664, 546]; B.bareHand(C, [w[0] + 8, w[1]], 178, 0.98, { fl: -1 });
  const M = A2.bareArm(C, e, w, 52, 31, { side: -1 }); B.wristJoin(C, M);
  { const q = [[1010, 452], [1040, 440], [1140, 430], [1140, 612], [1050, 598], [1016, 590], [1002, 520]], d = smooth(q, true, 0.6); C.raw(`<path d="${d}" fill="${Z.lin(C, [0, 430], [0, 600], [[0, '#8a4a3c'], [0.5, '#6a3028'], [1, '#2a100c']])}" stroke="${INK}" stroke-width="6"/>`); for (const x of [1030, 1060]) { Z.line(C, [[x, 446], [x - 14, 520], [x, 594]], 7, '#2a100c', 0.6, Z.blur(C, 2)); Z.line(C, [[x + 6, 446], [x - 8, 520], [x + 6, 590]], 2.4, '#d89880', 0.5); } }
  // the sore, half under the cloth's lower edge
  B.angrySore(C, [806, 528], 25, -4);
  // the poultice: his far arm runs behind it, only that fist closes over its corner
  B.spreadCloth(C, a, b, 150, { seed: 6 });
  for (const [x, l, w0] of [[610, 170, 12], [668, 220, 16], [708, 150, 11]]) PV.steamJet(C, [[x, 384], [x + 14, 384 - l * 0.4], [x - 10, 384 - l * 0.75], [x + 8, 384 - l]], w0, w0 * 2.2, { op: 0.42, seed: x, col: '#fff8e4', cool: '#d8d0a8' });
  R.put({ arms: 'n' }); M4.gloveOut(C, [R.f.E[0], R.f.E[1]], b, { hand: 'fist', grip: 90, k: 1.24, cut: 0.5, lit: { dx: 3, dy: 3, rim: '#ffd8a0' } });
  void A; void r; void f; return C.svg(); };
