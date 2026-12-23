'use strict';
// Penance (id bw_penitents_blow; batch bw-A, redrawn 2026-12-22, repaired the same day). A dim apse at night, one candle on the altar's end at his side. Very close: he has bowed his helm and laid his gauntlets together before his breast ->
// a string of iron prayer beads, each with its thorns, runs between the fingers and over the back of one hand, and he has shut them on it -> where a thorn has gone in between the plates, thin blood runs down. Nobody else there. Anchor: the clasp. Light from the left, from the candle.
// Layers: apse, candle -> him from the front (helm, throat, breast) -> far hand -> the string -> near hand, thumbs crossed -> the string's second turn -> blood.
const K = require('../r2kit'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [600, 400] }), c = [604, 440], k = 1.12; Z.candleApse(C, { at: [146, 486], h: 236 });
  B2.rigged(C, () => Z.frontBulwark(C, [612, 282], 1.52, { rest: true, lit: '#ffd8a0' }), { lit: '#ffc880', dx: -5, dy: 4, k: 1.0 });
  Z.soft(C, c[0] + 16, c[1] + 24, 280, 180, 0.72);
  // one turn of the string is shut between the two hands and shows in the gaps between the fingers; then it comes round over the front hand's back and hangs from the wrist
  let mid, H; B2.rigged(C, () => { H = F2.prayerHands(C, c, k, { between: q => { mid = F2.thornString(C, [q(-98, -58), q(-50, -66), q(0, -62), q(40, -66), q(84, -54), q(112, -24)], 10.5, 30, { aim: i => [240, 100, 262, 84, 274, 96, 60, 20][i % 8] }); } }); }, { lit: '#ffd090', dx: -5, dy: 4, k: 1.08, wob: 2 });
  const q = H.QF, over = F2.thornString(C, [q(-72, 40), q(-30, 62), q(20, 56), q(68, 26)], 10.5, 34, { aim: i => [280, 88, 270, 80][i % 4] });
  for (const [t, l, w] of [[over[1].tips[0], 86, 5], [over[2].tips[0], 60, 4.4]]) Z.redRuns(C, [[t[0], t[1] - 2, l, w]]); for (const [x, y, l, w] of [[-34, -52, 60, 5], [1, -50, 96, 6], [34, -50, 66, 5]]) { const e = q(x, y); Z.redRuns(C, [[...e, l, w]]); }
  return C.svg();
};
