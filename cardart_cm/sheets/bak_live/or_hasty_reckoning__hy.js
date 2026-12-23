'use strict';
// Hasty Reckoning (or-b2 redraw, 2026-12-22). The counting-house, seen from its street door. She swings a great hour-glass down by its frame, two-handed -> its foot comes down on the foe's hood and drives it to a crouch -> the lower bulb cracks open and the whole hour pours out over the foe in a rush of sand.
// Anchor: the hour-glass. Layers: room -> foe -> sand -> her -> glass -> shards -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_hasty_reckoning', { land: [380, 250] }), L = [640, 60], lit = '#ffdc98'; N.countRoom(C); PV.cageLantern(C, [606, -24], 0.7, 0, { glow: 300 });
  const M = Y.foe(C, [[236, 760], [244, 650], [262, 560], [298, 490], [340, 432]], 1.12, 1, { L, lit, eyes: 'wide', seed: 5, head: -30, rimW: 4, glow: 0.14 });
  M.arm([236, 500], [120, 470], [104, 350], 'open'); 
  const o = { at: [890, 526], scale: 1.36, mirror: true }, foot = [446, 326], aa = 60, G0 = N.fr(foot, aa), H = 316, W1 = 86, g1 = G0(W1 * 0.86, -H * 0.72), g2 = G0(-W1 * 0.86, -H * 0.72); const R = O.orac(C, 'oracle', { torso: 2, head: 0 }, o, { n: g1, f: g2 }); K.lit(C, () => R.draw(), { dx: 7, dy: 6, rim: '#ffe4b0' }); N.robeFall(C, o.at, o.scale, { m: -1, dy: 4, dx: -34 });
  const G = N.sandGlass(C, foot, H, W1, { a: aa, up: 0.34, lo: 0.5, broken: 0.5, thread: false }), hl = G.hole; K.lit(C, () => R.topN(), { dx: 7, dy: 6, rim: '#ffe4b0' });
  M.arm([366, 516], [456, 532], [492, 440], 'open', true);
  // the hour coming out
  const cols = ['#ecc468', '#c08c38', '#7c5420', '#fff0b4']; A.siftFan(C, [hl, [hl[0] - 4, hl[1] + 50], [hl[0] - 26, hl[1] + 140], [hl[0] - 50, 640]], 13, 84, { seed: 4, n: 1900, cols, puff: '#d8b060', op: 0.5, big: 1.15 }); A.siftFan(C, [hl, [hl[0] - 2, hl[1] + 60], [hl[0] - 14, hl[1] + 150], [hl[0] - 30, 640]], 9, 40, { seed: 7, n: 1200, cols, puff: '#ecc870', op: 0.4, big: 1.2 });
  for (const [x, y, a, l, v] of [[-40, 60, 30, 20, 0], [46, 44, -50, 24, 1], [70, 110, 20, 15, 2], [-74, 120, 70, 14, 1], [28, -30, 10, 16, 0], [92, 30, 80, 12, 2]]) A.glassShard(C, [hl[0] + x, hl[1] + y], a, l, { tint: '#cfe4e4', dark: '#4a6468', v, op: 0.75 });
  O.knockLines(C, [404, 262], 20, 4); N.LOG('hasty ' + [g1, g2, G.hole].map(e => e.map(Math.round)).join(' | '));
  return C.svg();
};
