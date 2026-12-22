'use strict';
// Corpse Candle (hx-b1 2026-12-22). A churchyard under an old yew. From behind a table tomb she sets a pale green candle on the slab -> its light falls on what is cut there: a hooded figure laid out straight -> the foe bends down
// over it from the other end and knows itself. Anchor: the candle on the slab. Layers: yard, yew -> her -> foe -> slab, cut figure -> foe's hand on the edge -> candle -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('corpse_candle', { land: [520, 360] }), cd = [496, 446], L = [500, 380], G = '#b8f46a', lit = '#c4f088'; X.yewYard(C); PV.halo(C, [cd[0], cd[1] - 90], 330, 0.55, G);
  const o = { at: [222, 520], scale: 1.3, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 22, head: 6 }, o, { n: [466, 414], f: [340, 470] }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#c8f490' });
  const M = PV.cloak(C, { spine: [[1010, 760], [1004, 640], [984, 520], [934, 414], [860, 336]], k: 1.16, face: -1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.1 });
  const S = X.graveSlab(C, [330, 940, 446], [250, 1010, 566]), T = S.T; S.spots();
  // the figure cut in the stone: hood, eyes shut, folded hands, long folds
  const c = S.cutL; c([[0.36, 0.5], [0.4, 0.26], [0.5, 0.2], [0.56, 0.3], [0.92, 0.22], [0.92, 0.8], [0.56, 0.72], [0.5, 0.82], [0.4, 0.76], [0.36, 0.5]], 7); c([[0.42, 0.5], [0.45, 0.36], [0.51, 0.34], [0.53, 0.5], [0.51, 0.68], [0.45, 0.66], [0.42, 0.5]], 4); c([[0.455, 0.42], [0.47, 0.44]], 5); c([[0.455, 0.58], [0.47, 0.6]], 5); for (const v of [0.36, 0.5, 0.64]) c([[0.7, v], [0.8, v + 0.01], [0.91, v]], 4); c([[0.57, 0.34], [0.64, 0.42], [0.66, 0.5]], 5); c([[0.57, 0.68], [0.64, 0.6], [0.66, 0.5]], 5); c([[0.63, 0.42], [0.68, 0.46], [0.68, 0.56], [0.63, 0.6]], 4);
  PV.sleeve(C, [950, 460], [968, 580], [884, 556], 1.06, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 });
  C.raw(`<ellipse cx="${cd[0]}" cy="${cd[1] + 26}" rx="92" ry="20" fill="#e8ffb8" opacity="0.5" filter="url(#soft)"/>`); A.lathe(C, [cd[0], cd[1] + 26], [[0, 34], [6, 40], [12, 30], [16, 23]], { e: 0.3, col: '#c8d8a0', dark: '#3c5028', lite: '#ffffff', w: 4 }); A.lathe(C, [cd[0], cd[1] + 14], [[0, 22], [50, 21], [96, 20], [104, 18]], { e: 0.28, col: '#d0e0a8', dark: '#4a6030', lite: '#fdffe8', w: 4.5, lx: 1, top: 'open', inside: '#f4ffc8' }); for (const [x, l] of [[-12, 44], [6, 30], [15, 62]]) A.runTo(C, [[cd[0] + x, cd[1] - 88], [cd[0] + x, cd[1] - 88 + l * 0.5], [cd[0] + x, cd[1] - 88 + l]], 7, 5, { col: '#dcecb4', rim: '#4a6030', lite: '#ffffff', bead: 1.4, lw: 2.2 });
  PV.flames(C, [{ b: [cd[0], cd[1] - 90], a: -88, L: 84, w: 27, s: 5, ph: 1 }], { cols: ['#4a7a1c', '#8ad03c', '#d4f890', '#fbfff0'], glow: 0.4 }); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
