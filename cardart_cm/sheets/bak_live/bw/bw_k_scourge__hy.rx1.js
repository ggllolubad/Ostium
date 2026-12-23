'use strict';
// Scourge (batch bw-b2, 2026-12-22; restaged 2026-12-22 under the owner's rule that a hero never harms himself). A small bare chapel by day. A foe has come up behind him and swung a five-tailed scourge across his plated back and shoulder ->
// the iron knots have bitten: blood runs from the joints of the plate -> but the tails are caught on the thorns that stand on his armour, pulled tight as bowstrings, and the foe's arm is stopped short. He stands and takes it, head up, mace low.
// Anchor: the taut tails between the foe's fist and the thorns. Layers: chapel -> foe -> him -> thorns -> tails, knots, blood -> handle, foe's fist.
const K = require('../r2kit'), F9 = require('../parts_fix9'), F5 = require('../parts_fix5'), A = require('../parts_al'), A5 = require('../parts_al5'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), P2 = require('../r2parts'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_k_scourge', { land: [500, 220] }), lit = '#fff0c8', L = [700, 160]; B4.penitentChapel(C, { win: [482, 34] });
  const g = [318, 150], M = Y.foe(C, [[150, 690], [154, 540], [160, 390], [170, 268], [180, 212]], 0.84, 1, { L, lit, eyes: 'wide', seed: 6, head: 2, rimW: 4, glow: 0.12 });
  A5.foeArm(C, M, [172, 300], [268, 300], [g[0], g[1] + 4], 0.9, { hand: null, r: [38, 31, 19] });
  const R = W.him(C, { torso: 4, head: 4 }, { at: [640, 352], scale: 0.93, feet: { n: [588, 560], f: [706, 556] }, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: [610, 402], len: 1.35, bend: -1, mace: true, grip: 126, maxBend: 100 }, f: { to: [770, 408], len: 1.35, bend: 1, grip: -60 } }); R.shadow(606); R.draw();
  const bk = (x, y) => R.P('torso', [R.h.J.pelvis.pivot[0] + x, R.h.J.pelvis.pivot[1] + y]);
  // the other thorns of his plate, free
  for (const [x, y, d, l] of [[-8, -238, -84, 54], [14, -214, -52, 46], [-64, -58, 170, 46], [-22, -178, 200, 40]]) W.ironSpike(C, bk(x, y), d, l, 9, { lx: -1, lit });
  F9.caughtScourge(C, M, g, 24, [bk(-40, -226), bk(-78, -190), bk(-92, -140), bk(-92, -88)], { lit });
  return C.svg();
};
