'use strict';
// Penance (id bw_penitents_blow; batch bw-A, redrawn 2026-12-22, repaired the same day). A dim apse at night, one candle on the altar's end at his side. Very close: he has bowed his helm and laid his gauntlets together before his breast ->
// a string of iron prayer beads, each with its thorns, is caught between his palms and hangs down slack before them in one loop, its small iron cross at the bottom; nothing is wound round hand or wrist -> the blood is the fight's: a hit through the shoulder plate, one on the helm. Nobody else there. Anchor: the hands. Light from the left, from the candle. (Director, 2026-12-23.)
// We see the hands three-quarter: little-finger edges to us, thumbs at his chest. Layers: apse, candle -> him from the front -> soft shadow -> hands -> the loop -> blood.
const K = require('../r2kit'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), V = require('../parts_lvb'), B = require('../parts_bw6'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [600, 400] }), c = [642, 442], k = 1.2; Z.candleApse(C, { at: [146, 486], h: 236 });
  B2.rigged(C, () => Z.frontBulwark(C, [612, 282], 1.52, { rest: true, lit: '#ffd8a0' }), { lit: '#ffc880', dx: -5, dy: 4, k: 1.0 });
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1] + 20}" rx="230" ry="190" fill="#000" opacity="0.42" style="filter:blur(46px)"/>`);
  let Q; B2.rigged(C, () => { Q = F2.prayerTurned(C, c, k, {}); }, { lit: '#ffd090', dx: -5, dy: 4, k: 1.08, wob: 2 });
  // the loop: it goes in between the palms and hangs free beside them, one strand from the seam over the edge of the dark hand, one from behind it
  C.raw('<path d="M690,410C716,440 730,490 718,540" fill="none" stroke="#000" stroke-width="46" opacity="0.5" filter="url(#soft)"/>');
  const low = [716, 540]; B.clip(C, 'M684,300H1000V620H684Z', () => F2.thornString(C, [[676, 384], [712, 398], [738, 440], [746, 492], [734, 526], low], 10.5, 32, { aim: i => 20 + i * 58 }));
  F2.thornString(C, [[650, 396], [672, 398], [690, 424], [698, 470], [700, 514], low], 10.5, 32, { aim: i => 150 + i * 64 }); V.line(C, [[648, 378], [649, 396], [650, 414]], 6, '#15100c', 0.95);
  F2.ironCross(C, [716, 552], 48);
  // the fight's marks
  V.ooze(C, [664, 214], 1.0, 24, [[52, 4, 4.4]], 5); V.ooze(C, [842, 318], 1.5, 18, [[96, 3, 5.6], [44, -9, 4]], 8);
  return C.svg();
};
