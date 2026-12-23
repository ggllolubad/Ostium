'use strict';
// Candle Bundle (SA, 2026-12-22). A long brick passage under a house, a stone shelf down its wall. The Oracle has come along it lighting one candle after another: the row she has lit goes back behind her into the dark -> the last is only a stump now -> she tilts a new candle to its flame, her other hand held under to catch the wax; the rest of the bundle hangs tied at her belt, and before her the shelf is still dark.
// Whole figure. Anchor: the stump's flame. Layers: passage, shelf, row -> her far hand -> her -> new candle through her fist -> flames meeting -> bundle on her belt.
const K = require('../r2kit'), Q = require('../parts_or4'), G = require('../parts_sh1'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('candle_bundle', { land: [320, 300] }), Z = [2.2, 2.85, 3.5, 4.15, 4.8, 5.5, 6.3, 7.2, 8.3, 9.6, 11.2], c = G.candlePassage(C, Z, { heights: [0.075, 0.27, 0.26, 0.25, 0.24, 0.23, 0.22, 0.21, 0.2, 0.2, 0.19] });
  const z = 2.4, s = c.s(z) * 1.8 / 600, fy = c.P(0, 0, z)[1], w0 = c.wick[0], at = [588, fy - 300 * s], wick = [w0[0] + 8, w0[1] - 30], u = [0.976, -0.216], hand = [wick[0] + u[0] * 112, wick[1] + u[1] * 112];
  G.shade(C, at[0], fy - 2, 100, 11, 0.7);
  const R = Q.seer(C, { at, scale: s, mirror: true, torso: 6, head: 4 }, { n: { to: hand, hand: 'fist', a: -40 }, f: { to: [w0[0] + 62, w0[1] + 40], hand: 'cup', palm: true } });
  R.draw({ mid: () => { G.newCandle(C, [wick[0] + u[0] * 144, wick[1] + u[1] * 144], [wick[0] + u[0] * 5, wick[1] + u[1] * 5 + 3], 21); G.candleBunch(C, [at[0] + 16, at[1] + 34], 112, 18, { a: -6 }); } });
  PV.halo(C, wick, 120, 0.8, '#ffb858'); G.flameUp(C, [w0[0], w0[1]], 40, 3); G.flameUp(C, [wick[0] + 2, wick[1] + 2], 34, -3);
  return C.svg(); };
