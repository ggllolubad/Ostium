'use strict';
// Corpse Candle (hx-b1 2026-12-22). A churchyard under an old yew. From behind a table tomb she sets a pale green candle down on the slab by the ring of its dish, her eyes on the foe -> its light falls on what is cut there: a hooded figure laid out straight -> the foe bends down
// over it from the other end and knows itself. Anchor: the candle on the slab. Layers: yard, yew -> her -> foe -> slab, cut figure -> foe's hand on the edge -> candle -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('corpse_candle', { land: [520, 360] }), cd = [496, 446], L = [500, 380], G = '#b8f46a', lit = '#c4f088'; X.yewYard(C); PV.halo(C, [cd[0], cd[1] - 90], 330, 0.55, G);
  const o = { at: [176, 520], scale: 1.3, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 14, head: -8 }, o, { n: [418, 462], f: [300, 470] }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#c8f490' });
  const M = PV.cloak(C, { spine: [[1010, 760], [1004, 640], [984, 520], [934, 414], [860, 336]], k: 1.16, face: -1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.1 });
  const S = X.graveSlab(C, [330, 940, 446], [250, 1010, 566]), T = S.T; S.spots();
  // the figure cut in the stone: hood, eyes shut, folded hands, long folds
  const c = S.cutL; c([[0.33, 0.5], [0.37, 0.26], [0.47, 0.16], [0.565, 0.24], [0.61, 0.2], [0.93, 0.16], [0.94, 0.84], [0.61, 0.8], [0.565, 0.76], [0.47, 0.84], [0.37, 0.74], [0.33, 0.5]], 7);
  // the face: brow, two lids shut with their lashes down, nose, mouth, chin
  c([[0.385, 0.5], [0.4, 0.34], [0.45, 0.26], [0.51, 0.3], [0.548, 0.42], [0.555, 0.5], [0.548, 0.58], [0.51, 0.7], [0.45, 0.74], [0.4, 0.66], [0.385, 0.5]], 4.4); for (const v of [0.38, 0.62]) { c([[0.436, v - 0.07], [0.45, v], [0.436, v + 0.07]], 5); c([[0.424, v - 0.07], [0.43, v], [0.424, v + 0.07]], 2.6); } c([[0.448, 0.5], [0.472, 0.485], [0.487, 0.45], [0.492, 0.5], [0.487, 0.55]], 3.6); c([[0.512, 0.41], [0.518, 0.5], [0.512, 0.59]], 5);
  // two hands laid palm to palm on the breast, the sleeves' folds, the long folds of the gown
  c([[0.655, 0.36], [0.69, 0.42], [0.655, 0.5], [0.69, 0.58], [0.655, 0.64]], 4); c([[0.665, 0.4], [0.62, 0.44], [0.6, 0.5], [0.62, 0.56], [0.665, 0.6]], 5); c([[0.665, 0.5], [0.605, 0.5]], 3.4); c([[0.6, 0.27], [0.65, 0.32], [0.69, 0.4]], 4.4); c([[0.6, 0.73], [0.65, 0.68], [0.69, 0.6]], 4.4); for (const v of [0.3, 0.44, 0.58, 0.7]) c([[0.73, v], [0.82, v + 0.01], [0.92, v - 0.01]], 3.6);
  PV.sleeve(C, [950, 460], [968, 580], [884, 556], 1.06, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 });
  C.raw(`<ellipse cx="${cd[0]}" cy="${cd[1] + 26}" rx="92" ry="20" fill="#e8ffb8" opacity="0.5" filter="url(#soft)"/>`); A.lathe(C, [cd[0], cd[1] + 26], [[0, 34], [5, 50], [11, 54], [15, 46], [18, 23]], { e: 0.3, col: '#c8d8a0', dark: '#3c5028', lite: '#ffffff', w: 4 }); A.lathe(C, [cd[0], cd[1] + 14], [[0, 22], [50, 21], [96, 20], [104, 18]], { e: 0.28, col: '#d0e0a8', dark: '#4a6030', lite: '#fdffe8', w: 4.5, lx: 1, top: 'open', inside: '#f4ffc8' }); for (const [x, l] of [[-12, 44], [6, 30], [15, 62]]) A.runTo(C, [[cd[0] + x, cd[1] - 88], [cd[0] + x, cd[1] - 88 + l * 0.5], [cd[0] + x, cd[1] - 88 + l]], 7, 5, { col: '#dcecb4', rim: '#4a6030', lite: '#ffffff', bead: 1.4, lw: 2.2 });
  PV.flames(C, [{ b: [cd[0], cd[1] - 90], a: -88, L: 84, w: 27, s: 5, ph: 1 }], { cols: ['#4a7a1c', '#8ad03c', '#d4f890', '#fbfff0'], glow: 0.4 }); { const h = [418, 462]; for (const [s, w] of [['#0c0906', 13], ['#a8b880', 7.5]]) C.raw(`<ellipse cx="${h[0] + 16}" cy="${h[1] - 2}" rx="17" ry="13" fill="none" stroke="${s}" stroke-width="${w}"/>`); } R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
