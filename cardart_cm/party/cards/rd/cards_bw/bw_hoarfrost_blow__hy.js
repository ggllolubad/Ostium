'use strict';
// Rimed Mace (helper D, 2026-12-22), a still. A stable yard at first light after the hardest night of the winter. He has left his mace lying across a stone horse trough that is heaped with snow -> the iron has drawn the cold to it: the whole head is furred with needles of rime as long as a finger, less down the haft.
// The horse looks at it from its half door. Anchor: the furred head. Layers: yard, stable, horse -> trough, snow -> mace, rime -> icicles, near snow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw8'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [700, 300], course: 'frost' }); Z.stableYard(C, { fy: 330 }); Z.halfDoor(C, { x0: 140, x1: 366, y0: 34, y1: 326, mid: 196 });
  const T = Z.horseTrough(C, {});
  Z.furredMace(C, [190, 446], [704, 326], { k: 1.62 }); Q4.softHeap(C, [[540, 432], [596, 398], [660, 402], [724, 414], [790, 396], [850, 368], [910, 384], [960, 424]], x => 449 - (x - 70) * 0.022, { over: 19 });
  for (const [x, l, w] of [[112, 42, 8], [146, 62, 10], [398, 34, 7], [436, 54, 9], [474, 28, 6], [900, 52, 9], [934, 34, 7], [962, 60, 9]]) W.icicle(C, [x, 446 - (x - 70) * 0.022 + (x > 880 && x < 950 ? 11 : 0)], l, w, { seed: x }); Q4.troughFront(C); PV.snowFall(C, 20, 5); return C.svg();
};
