'use strict';
// Brothers in the Line (bm-g, 2026-12-22, object). Night, a chair by a candle. A torn tabard in the company's red and ochre has been thrown over the chair's back -> two men's badges are pinned on it side by side, the same badge twice, cast in pewter with a bill on it -> one splash of blood goes over both, from the one across the seam to the other.
// Anchor: the two badges. Light: the candle, right. Layers: dark room -> table edge, candle -> chair, tabard -> blood -> badges.
const K = require('../r2kit'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), BM = require('../parts_bm'), A = require('../parts_al'), { hy } = K;
module.exports = () => { const C = hy.card('bm_brothers_in_the_line', { land: [540, 330] }), L = [1000, 230]; PV.stoneRoom(C, { floorY: null, L, R: 760, warm: '#6a4a30', cold: '#0a0708', bw: 124, bh: 60, seed: 9 }); PV.halo(C, L, 560, 0.85, '#ffb458');
  B4.tabardChair(C, { L }); B4.sideTable(C, [1000, 470]); PV.halo(C, L, 200, 0.8, '#ffdc90');
  B4.castBadge(C, [414, 322], 1.16, -7, { seed: 4 }); B4.castBadge(C, [664, 318], 1.16, 5, { seed: 7 }); B4.oldBlood(C, [430, 372], [700, 292], 62, [[446, 408, 92, 9], [512, 366, 124, 10], [570, 344, 60, 7]], { seed: 6 }); return C.svg(); };
