'use strict';
// Bodkin (BLOCKOUT). Camera from the foe's side: the foe large in the foreground left of centre, seen from behind,
// facing away toward the Pursuivant (small in the distance at the right, mirrored, the bow at his cheek, just loosed).
// Chain: the foe holds up a round iron-bound buckler on its forearm against him -> his needle-pointed bodkin bolt -> has
// burst through the buckler: we see the buckler's back (its strap, the fist on its grip) and the long square point
// standing out of it toward us, the iron torn up round it in petals, flakes of rust and splinters flying (loses Block).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_bodkin', { land: [880, 220] });
  const s = 0.42, o = { at: [900, 470], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] - 22 * s, hj[1] - 40 * s], deg: 182, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  Q.R.put();
  const F = hy.foe(C, 'stand', { at: [420, 700], h: 560, flip: true });
  const bc = [F.chest[0] + 150, F.chest[1] - 40];
  A.blk(C, A.ellP(bc, 34, 95), '#5a5048', 'buckler (back face)');
  A.blk(C, [[F.shoulder[0], F.shoulder[1] + 20], [bc[0] - 20, bc[1] + 30]], '#222', 'foe arm', { close: false, w: 34 });
  A.blk(C, [[bc[0], bc[1]], [bc[0] - 120, bc[1] + 20]], '#c8ccd0', 'bodkin point through', { close: false, w: 8 });
  A.blk(C, [Q.B.boltTip, [bc[0] + 30, bc[1]]], '#ddd', '', { close: false, w: 1.5 });
  A.log('pv_bodkin', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} tip ${Q.B.boltTip.map(Math.round)} dir ${Q.B.dir.map(v => v.toFixed(2))}`);
  return C.svg();
};
