'use strict';
// Penance (id bw_penitents_blow; batch bw-A, redrawn 2026-12-22). A dim apse at night, one candle on the altar's end at his side. Very close: he has bowed his helm and folded his gauntlets before his breast ->
// a string of iron prayer beads, each with its thorns, is wound through the fingers, and he has shut them on it -> thin blood comes out between the plates. Nobody else there. Anchor: the clasp. Light from the left, from the candle.
// Layers: apse, candle -> him from the front (helm's lower half, throat, breast) -> forearms and hands -> far turn of the string -> fingers -> near turns -> blood.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_penitents_blow', { land: [600, 400] }), c = [610, 404]; Z.candleApse(C, { at: [146, 486], h: 236 });
  B2.rigged(C, () => Z.frontBulwark(C, [610, 218], 1.72, { rest: true, lit: '#ffd8a0' }), { lit: '#ffc880', dx: -5, dy: 4, k: 1.0 });
  Z.soft(C, c[0] + 16, c[1] + 20, 270, 170, 0.6);
  let H; B2.rigged(C, () => { H = Z.clasped(C, c, 1.3, {}); }, { lit: '#ffd090', dx: -5, dy: 4, k: 1.08, wob: 2 });
  // the string: once round both hands, then down between them and hanging
  const Q = H.Q; Z.redRuns(C, [[...Q(-36, 18), 130, 5], [...Q(11, 30), 170, 6], [...Q(58, 12), 110, 5]]);
  C.raw(`<defs><clipPath id="pnH"><path d="${H.hands}"/></clipPath></defs><g clip-path="url(#pnH)">`); Z.thornBeads(C, [Q(-140, -4), Q(-84, 6), Q(-36, -10), Q(24, -4), Q(76, -14), Q(140, -36)], 11.5, 43, { seed: 5 }); C.raw('</g>');
  Z.thornBeads(C, [Q(119, 20), Q(76, 44), Q(24, 66), Q(-30, 70), Q(-58, 104), Q(-44, 146), Q(-30, 190)], 11.5, 43, { seed: 8 });
  return C.svg();
};
