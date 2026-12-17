'use strict';
// Lancet. Action map: thrown from off the frame on the left -> the lancet flies point first (motion strokes behind its
// handle) -> its point has gone into the forearm the foe was reaching out with (the arm drawn over the buried point) ->
// blood runs from the wound and drips off the arm (Bleed).
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_lancet', { land: [800, 260] });
  const m = hy.foe(C, 'reach', { at: [880, 610], h: 500, measure: true }), cut = m.fore;
  const tipI = [740, 92], a = 94, s = 0.26;   // the blade's point in the lancet's own pixels; turned to point steeply down across the arm
  const tail = P.pinAt(tipI, [cut[0] + 6, cut[1] + 2], a, s, [60, 760]);
  C.streaks({ from: [tail[0] - 20, tail[1] - 4], dir: [-0.64, -0.77], n: 6, len: 170, spread: 50, col: C.pal[3], op: 0.5 });
  P.pin(C, 'du_lancet', tipI, [cut[0] + 6, cut[1] + 2], a, s, { filter: 'url(#fig)' });
  const F = hy.foe(C, 'reach', { at: [880, 610], h: 500 });
  // the wound: blood welling round the blade where it went in, running down the arm and dripping off
  P.splat(C, [cut[0] - 4, cut[1] + 6], 26, '#8a100a', { n: 8, dir: [0, 1], blotR: 0.28 });
  C.drops([[cut[0] - 2, cut[1] + 44, 0.8], [cut[0] + 6, cut[1] + 86, 0.6], [cut[0] - 4, cut[1] + 128, 0.5]], '#9a120a', { r: 10, dir: [0, 1] });
  return C.svg();
};
