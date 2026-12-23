'use strict';
// Candle Bundle (SA, 2026-12-22; closer, the bundle in her hand, 2026-12-23). A long brick passage under a house, a stone shelf down its wall. The Oracle has come along it lighting one candle after another: the row she has lit goes back behind her into the dark -> the last is only a stump now -> she holds a new candle to its flame; in her other fist is the thick tied bundle of the rest, and before her the shelf is still dark.
// To the knees (the whole scene drawn 1.36 times nearer). Anchor: the stump's flame. Layers: passage, shelf, row -> her -> bundle, far fist round it -> new candle through her near fist -> flames meeting.
const K = require('../r2kit'), Q = require('../parts_or4'), G = require('../parts_sh1'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('candle_bundle', { land: [240, 300] }); G.group(C, 'transform="translate(560,286) scale(1.36) translate(-596,-268)"', () => {
  const Z = [2.2, 3.5, 4.15, 4.8, 5.5, 6.3, 7.2, 8.3, 9.6, 11.2], c = G.candlePassage(C, Z, { heights: [0.075, 0.26, 0.25, 0.24, 0.23, 0.22, 0.21, 0.2, 0.2, 0.19] });
  const z = 2.4, s = c.s(z) * 1.8 / 600, fy = c.P(0, 0, z)[1], w0 = c.wick[0], at = [600, fy - 300 * s], wick = [w0[0] + 9, w0[1] - 32], u = [0.957, -0.29], P = t => [wick[0] + u[0] * t, wick[1] + u[1] * t], hand = P(108), bh = [468, 392];
  const R = Q.seer(C, { at, scale: s, mirror: true, torso: 6, head: 4 }, { n: { to: hand, hand: 'fist', a: -36 }, f: { to: bh, hand: 'fist', a: 0, front: 1 } });
  R.draw({ mid: () => { G.roundTaper(C, P(150), P(24), 17); } });
  G.candleSheaf(C, [bh[0] - 6, bh[1] + 70], -8, 134, 84, { tie: 0.32 }); G.clampHand(C, [bh[0] + 27, bh[1] - 6], 188, 0.72, { col: '#c4b8a6', dark: '#4a4036', lite: '#fff4e0', bare: true, thumb: -1 });
  PV.halo(C, wick, 110, 0.8, '#ffb858'); G.flameUp(C, [w0[0], w0[1]], 38, 3); { const e = P(24), t = P(8); G.line(C, [P(28), P(16), [t[0], t[1] - 6]], 4.2, '#1c100a'); G.flameUp(C, [t[0], t[1] - 1], 32, -3); }
  });
  return C.svg(); };
