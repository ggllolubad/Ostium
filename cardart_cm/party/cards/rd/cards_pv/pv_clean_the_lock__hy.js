'use strict';
// Clean the Lock (BLOCKOUT). Medium, seated: he sits on a crate (thighs level, shins down), the crossbow across his lap.
// Chain: with a bodkin bolt's needle point held like a pick in his near fist -> he prises a rusted, fouled bolt out of
// the lock (the nut and its slot), rust flakes and grit falling -> two more fouled bolts lie discarded on the crate
// beside him (all Fouled Bolts taken out).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_clean_the_lock', { land: [800, 150] });
  const s = 0.95, base = { thigh_n: -78, shin_n: 80, thigh_f: -78, shin_f: 80, torso: 10, head: 18 }, o = { at: [430, 400], scale: s, hide: ['crossbow'] };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis');
  const rn = A.reach(C, base, 'n', [pv[0] + 120, pv[1] - 60], o, { ua: [-180, 180, 6], fa: [-150, 20, 6] });
  const R = A.hero(C, rn.pose, o);
  A.blk(C, [[pv[0] - 150, pv[1] + 20], [pv[0] + 80, pv[1] + 20], [pv[0] + 80, 612], [pv[0] - 150, 612]], '#6e4c2e', 'crate');
  R.put();
  A.blk(C, [[pv[0] - 40, pv[1] - 30], [pv[0] + 260, pv[1] - 80]], '#5c412e', 'bow across lap', { close: false, w: 26 });
  A.blk(C, [R.fist('n'), [R.fist('n')[0] + 60, R.fist('n')[1] + 20]], '#c8ccd0', 'bodkin pick', { close: false, w: 6 });
  A.blk(C, [[pv[0] - 140, pv[1] + 14], [pv[0] - 40, pv[1] + 4]], '#7a4a24', 'fouled bolts', { close: false, w: 8 });
  A.log('pv_clean_the_lock', `rn ${rn.d.toFixed(1)} head ${R.bbox('head').map(Math.round)} pv ${pv.map(Math.round)}`);
  return C.svg();
};
