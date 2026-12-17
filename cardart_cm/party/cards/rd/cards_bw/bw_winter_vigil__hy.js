'use strict';
// Winter Vigil. Chain: the vigil candles stand in the snow through the night -> the cold is so deep their flames have
// frozen where they stood, into still flames of ice that still give light -> that light lies over the whole company
// (every hero gains Block) -> out at its edge the foes stand frosted (Frost on every foe).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_winter_vigil', { land: [560, 220], course: 'frost' }); P.inkDefs(C);
  for (const [x, hh] of [[110, 400], [990, 440], [880, 380]]) { const F = hy.foe(C, 'stand', { at: [x, 610], h: hh, back: true }); P.frostFoe(C, F); }
  C.glow(560, 300, 340, '#bfe0f0', 0.35);
  const id = 'bw_winter_vigil', at = [540, 380], h = 400;
  K.obj(C, id, { at, h });
  // each wick holds a flame of ice: a pale clear crystal in a flame's shape, a cold light round it
  for (const [q, s] of [[[0.36, 0.02], 1.1], [[0.12, 0.33], 0.8], [[0.63, 0.45], 0.75]]) { const p = P.objFr(id, at, h, 0, q); C.glow(p[0], p[1] - 30, 70 * s, '#dff2ff', 0.6);
    P.at(C, [p[0], p[1] - 4], 0, s, C2 => { C2.cel(smooth([[0, 0], [-16, -20], [-12, -46], [-2, -72], [4, -50], [16, -30], [14, -8]], true, 0.7), '#d8eef8', { w: 3.5, light: poly([[-8, -20], [-2, -64], [2, -40]]), li: 'rgba(255,255,255,0.8)', tone: 0.15 }); C2.line('M0,-8L-2,-50', { w: 1.5, col: '#6a8a9a', op: 0.7 }); }); }
  P.drift(C, at[0] - 280, at[0] + 280, 600, 34);
  P.snow(C, 50);
  return C.svg();
};
