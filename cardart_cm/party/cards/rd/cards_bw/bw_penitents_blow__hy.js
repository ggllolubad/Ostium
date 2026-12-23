'use strict';
// Penance (id bw_penitents_blow; batch bw-A, redrawn 2026-12-22, repaired the same day). A dim apse at night, one candle on the altar's end at his side. Very close: he has bowed his helm and laid his gauntlets together before his breast ->
// a string of iron prayer beads, each with its thorns, runs between the fingers and over the back of one hand, and he has shut them on it -> where a thorn has gone in between the plates, thin blood runs down. Nobody else there. Anchor: the clasp. Light from the left, from the candle.
// Layers: apse, candle -> him from the front (helm, throat, breast) -> outer fingers -> the string -> inner fingers -> crossed thumbs -> blood.
const K = require('../r2kit'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [600, 400] }), c = [614, 452], k = 1.16; Z.candleApse(C, { at: [146, 486], h: 236 });
  B2.rigged(C, () => Z.frontBulwark(C, [612, 282], 1.52, { rest: true, lit: '#ffd8a0' }), { lit: '#ffc880', dx: -5, dy: 4, k: 1.0 });
  Z.soft(C, c[0] + 16, c[1] + 24, 280, 180, 0.72);
  // the string: out from between two fingers of the lit hand, over its back and round; again from between the dark hand's fingers
  let A1, B1, Q; B2.rigged(C, () => { Q = F2.prayerHands(C, c, k, { weave: (q, m, i) => { if (m < 0 && i === 1) A1 = F2.thornString(C, [q(-22, -84), q(-34, -46), q(-54, -4), q(-74, 40), q(-88, 58)], 11.5, 33, { aim: j => [20, 60, 70, 170][j % 4] }); if (m > 0 && i === 1) B1 = F2.thornString(C, [q(22, -58), q(36, -28), q(58, 8), q(86, 36)], 11.5, 33, { aim: j => [170, 110, 80][j % 3] }); } }); }, { lit: '#ffd090', dx: -5, dy: 4, k: 1.08, wob: 2 });
  for (const [t, l, w] of [[A1[2].tips[0], 92, 5.4], [A1[3].tips[0], 60, 4.6], [B1[1].tips[0], 96, 5]]) Z.redRuns(C, [[t[0], t[1] - 2, l, w]]);
  return C.svg();
};
