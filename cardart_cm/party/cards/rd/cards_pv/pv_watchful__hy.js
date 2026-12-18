'use strict';
// Watchful (BLOCKOUT). Wide, dark room, him at the right (mirrored), the bow at the low ready (rig rest, loaded,
// spanned), a candle burning on a ledge beside him lighting him from below. Chain: he watches the dark -> the bolt's
// silvered tip catches the candlelight (a hard glint) -> in the dark at the left, faint pairs of eyes, held off.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_watchful', { land: [880, 330] });
  const s = 0.8, o = { at: [800, 400], scale: s, mirror: true };
  const R = A.hero(C, {}, o); R.put();
  A.blk(C, [[900, 430], [1060, 430], [1060, 612], [900, 612]], '#5a544c', 'ledge');
  A.blk(C, [[960, 350], [985, 350], [985, 430], [960, 430]], '#e8dcc0', 'candle');
  A.blk(C, A.ellP(A.bow(R).boltTip, 14, 14), '#ffffff', 'glint');
  for (const [x, y] of [[120, 260], [260, 300], [180, 380]]) A.blk(C, A.ellP([x, y], 18, 8), '#c8b070', 'eyes');
  return C.svg();
};
