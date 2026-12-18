'use strict';
// From the Ashes (BLOCKOUT). Reversed foreground crop (him big at the right, mirrored, cut off by the frame: hat brim,
// cheek, cape, the bow at his cheek, just loosed) -> his bolt -> passing through the smoke of a burnt-out card hanging in
// the air mid-card (a playing-card-sized sheet of parchment curling and charred, ember lines eating its edges, ash
// flaking) -> the bolt leaves the smoke trailing ash and sparks, on toward a foe at the left distance.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_from_the_ashes', { land: [420, 240] });
  const s = 1.5, o = { at: [1080, 860], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] - 22 * s, hj[1] - 40 * s], deg: 182, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }); Q.R.put();
  const F = hy.foe(C, 'recoil', { at: [150, 612], h: 420, flip: true, back: true });
  A.blk(C, [[450, 160], [560, 140], [580, 300], [470, 320]], '#c8b48a', 'burnt card (curling, charred)');
  A.blk(C, A.ellP([510, 230], 120, 70), 'rgba(120,110,100,0.4)', 'smoke');
  A.blk(C, [Q.B.boltTip, [220, Q.B.boltTip[1] + 20]], '#e8dcc4', 'bolt trailing ash', { close: false, w: 3 });
  A.log('pv_from_the_ashes', `d ${Q.d.toFixed(1)} tip ${Q.B.boltTip.map(Math.round)}`);
  return C.svg();
};
