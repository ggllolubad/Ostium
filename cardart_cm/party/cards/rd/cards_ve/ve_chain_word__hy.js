'use strict';
// Litany. In the choir he reads from the great book on his arm, two fingers raised: line after line of lit writing leaves the page, flies across and strikes the foe, one blow for each line; it reels back into the stalls.
// Anchor: the three lines. Layers: stalls -> foe -> him, book -> lines -> blows.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_chain_word', { land: [500, 300] }); V.choirStalls(C, { L: [520, 280] }); const lit = '#ffcf80';
  const F = V.foe(C, [262, 592], 520, 1, { bend: [18, 4, -14, -40, -62], dy: [0, 0, 0, 2, 8], L: [620, 300], lit, eyes: 'wide', seed: 5, head: -14, far: null });
  F.sword(F.sh(-1), [86, 250], [70, 160], -66, 120, 11);
  F.arm(F.sh(1), [300, 372], [360, 440], 'open');
  PV.halo(C, [880, 280], 300, 0.4, '#ffd090');
  const s0 = [806, 392], s1 = [676, 336], n = [-26, 70], m = [22, -62];
  const R = M.monk(C, { torso: 4, head: 8 }, { at: [900, 470], scale: 1.02, mirror: true, lit: { dx: 7, rim: '#ffd890' } }, { n: { to: [732, 484], flat: true, cup: 0.3, point: 203, bend: 1, len: 1.2, drop: 50, hand: 86 }, f: { to: [752, 226], open: true, view: 'palm', fold: [2, 3], point: -98, bend: 1, len: 1.05, drop: 30, spread: 0.06 } });
  V.bright(C, 1.14, () => R.draw());
  V.choirBook(C, s0, s1, n, m);
  PV.halo(C, [684, 330], 110, 0.8, '#ffc050');
  const hits = [[262, 214], [268, 306], [304, 396]], from = [[694, 318], [676, 344], [664, 384]], via = [[560, 206], [500, 296], [510, 408]];
  hits.forEach((h, i) => { PV.halo(C, M.lerp(h, via[i], 0.4), 130, 0.45, '#ff9a30'); V.minims(C, [from[i], via[i], M.lerp(via[i], h, 0.6), h], 15, 40, { seed: 4 + i * 5 }); });
  hits.forEach((h, i) => BM.knock(C, h, 38, { seed: 5 + i * 3, dir: 180, spread: 170, n: 9 }));
  return C.svg(); };
