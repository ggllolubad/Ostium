'use strict';
// Wenna's Herbs (SB, 2026-12-23). A porch over a herb garden, bees about, bunches drying on the beam. The Billman's sleeve is torn open at the shoulder, the skin under it green with poison -> the Alchemist presses a fistful of crushed fresh leaves on it -> the green runs together in his veins toward the leaves and into them: those next to the skin have already gone black.
// Close, two half figures. Anchor: the middle of the Billman's near upper arm. Layers: garden -> porch -> Billman -> bare green skin -> leaves -> Alchemist, his fist over their stalks -> beam, bunches -> bees.
const K = require('../r2kit'), BM = require('../parts_bm'), B7 = require('../parts_bm7'), Z = require('../parts_al6'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('wennas_herbs', { land: [430, 330] }), c = H.herbPorch(C), lit = '#fff0c0';
  const P = BM.man(C, { at: [332, 560], scale: 1.42, noBill: true, pose: { torso: 2, head: 10 }, n: [410, 560], f: [470, 540], lit, dx: 5 }); H.halo(C, 0.3, () => P.put());
  const S = P.S.n, E = P.El.n, w = H.lerp(S, E, 0.52), a = Math.atan2(E[1] - S[1], E[0] - S[0]) / H.D2, wad = [w[0] + 52, w[1] - 2];
  H.soreGreen(C, w, 96, 78, a, [w[0] + 34, w[1]]);
  const R = Z.al(C, { torso: 9, head: 8 }, { at: [742, 552], scale: 1.36, mirror: true, ground: false, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [wad[0] + 34, wad[1]], hand: 'fist', grip: 90 }, f: { to: [640, 470], hand: 'fist' } });
  H.leafWad(C, wad, 66, { seed: 6, da: 180 });
  H.halo(C, 0.3, () => R.put());
  c.beam(); [[150, 128, 'leaf', '#7c8c4c'], [262, 150, 'leaf', '#8c7c9c'], [520, 120, 'root', '#8c6c44'], [610, 146, 'leaf', '#6c8444'], [870, 140, 'leaf', '#a08c50'], [964, 120, 'leaf', '#6c7c5c']].forEach(([x, l, kd, col], i) => B7.herbBunch(C, [x, 74], l, kd, { seed: i + 3, col }));
  for (const [x, y, a2, k] of [[548, 250, -20, 1.1], [480, 196, 160, 0.9], [900, 330, -160, 1.1], [980, 250, -30, 0.8], [140, 330, 20, 1]]) H.bee(C, [x, y], a2, k);
  return C.svg(); };
