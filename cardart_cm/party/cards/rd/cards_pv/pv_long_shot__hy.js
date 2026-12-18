'use strict';
// Long Shot (BLOCKOUT). Wide and distant (figure-left/foe-right #1 of this batch): him small at the far left on raised
// ground at the very back, the bow at his cheek aimed up and long -> his bolt's flight a long shallow arc over the
// heads of the whole company (three hero silhouettes from behind, mid-ground) and over the foe line (hooded silhouettes)
// -> down onto a tiny hooded figure far behind the foe line, which flinches (Vulnerable).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_long_shot', { land: [980, 260] });
  const s = 0.4, o = { at: [110, 330], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg: -14, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }); Q.R.put();
  A.blk(C, [[0, 420], [260, 400], [300, 612], [0, 612]], '#4a3e30', 'raised ground');
  for (const x of [380, 470, 560]) A.blk(C, [[x, 612], [x + 20, 440], [x + 60, 440], [x + 80, 612]], '#2a2420', 'company');
  for (const x of [700, 790]) A.blk(C, [[x, 612], [x + 20, 420], [x + 60, 420], [x + 80, 612]], '#1a1412', 'foe line');
  A.blk(C, [[990, 560], [998, 470], [1020, 470], [1028, 560]], '#1a1412', 'far hooded figure');
  const arc = []; for (let i = 0; i <= 12; i++) { const t = i / 12; arc.push([Q.B.boltTip[0] + (1005 - Q.B.boltTip[0]) * t, Q.B.boltTip[1] + (480 - Q.B.boltTip[1]) * t - 200 * Math.sin(Math.PI * t)]); }
  A.blk(C, arc, '#e8dcc4', 'flight arc', { close: false, w: 2 });
  A.log('pv_long_shot', `d ${Q.d.toFixed(1)}`);
  return C.svg();
};
