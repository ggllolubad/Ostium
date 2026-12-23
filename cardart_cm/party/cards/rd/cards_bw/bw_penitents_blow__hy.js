'use strict';
// Penance (id bw_penitents_blow; batch bw-A, redrawn 2026-12-22, repaired the same day). A dim apse at night, one candle on the altar's end at his side. Very close: he has bowed his helm and laid his gauntlets together before his breast ->
// one string of iron prayer beads, each with its thorns, is wound twice round both hands, and he presses them together on it -> blood runs down from the thorns. Nobody else there. Anchor: the hands. Light from the left, from the candle.
// We see the hands three-quarter: little-finger edges to us, thumbs at his chest. Layers: apse, candle -> him from the front -> soft shadow -> forearms -> the string's turns behind -> hands -> its turns in front -> blood.
const K = require('../r2kit'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [600, 400] }), c = [642, 442], k = 1.2; Z.candleApse(C, { at: [146, 486], h: 236 });
  B2.rigged(C, () => Z.frontBulwark(C, [612, 282], 1.52, { rest: true, lit: '#ffd8a0' }), { lit: '#ffc880', dx: -5, dy: 4, k: 1.0 });
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1] + 20}" rx="230" ry="190" fill="#000" opacity="0.42" style="filter:blur(46px)"/>`);
  // one string of beads, wound twice round both hands: its turns at the back first, the hands, then the turns across the front
  let Q; const L = []; B2.rigged(C, () => { Q = F2.prayerTurned(C, c, k, { behind: q => { for (const e of [[q(38, -44), q(52, -26), q(44, -4)], [q(-90, -44), q(-103, -24), q(-94, -4)], [q(40, 6), q(54, 26), q(44, 50)], [q(-94, 14), q(-106, 32), q(-94, 50)]]) F2.thornString(C, e, 11, 30, { aim: i => 190 + i * 150 }); } }); }, { lit: '#ffd090', dx: -5, dy: 4, k: 1.08, wob: 2 });
  for (const [q, o] of [[[Q(-92, -32), Q(-58, -19), Q(-14, -13), Q(24, -21), Q(45, -32)], 0], [[Q(-95, 26), Q(-60, 40), Q(-14, 46), Q(24, 38), Q(46, 26)], 2]]) L.push(F2.thornString(C, q, 13, 38, { aim: i => [84, 262, 96, 278, 88][(i + o) % 5] }));
  // its open end hangs loose at the side, with a small iron cross
  { F2.thornString(C, [Q(46, 26), Q(72, 34), Q(84, 58), Q(82, 84)], 11.5, 36, { aim: i => 20 + i * 70 }); F2.ironCross(C, Q(82, 92), 52); }
  const low = b => b.tips.reduce((a, t) => t[1] > a[1] ? t : a); for (const [a, b, l, w] of [[0, 1, 40, 8], [0, 2, 48, 9], [0, 3, 30, 7], [1, 1, 34, 8], [1, 2, 42, 10]]) { const e = low(L[a][b]); F2.drip(C, [e[0], e[1] - 6], l, w, a * 5 + b, { fall: 0 }); }
  return C.svg();
};
