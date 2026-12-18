'use strict';
// Quick Quarrel. Wide. Chain: the Pursuivant (full figure, left of centre) whips the bow up from the hip, not yet at his
// cheek: the butt still at his chest, the bow only half up (raise arcs dropped: under the muzzle they read as hanging cords) ->
// a short quarrel has already left it -> it is far out across the card, a long thin trail behind it, about to take the
// foe at the right, who is only now turning toward him (Pierce 3 if first: before anyone else moves).
// Anchors: the butt solved onto a point at his chest below the shoulder, the tiller level-ish (-3 deg); the quarrel on
// the measured muzzle line, its tip a stride short of the foe's chest (measured on the foe's front outline).
// Layers: floor (fades) -> foe -> trail -> quarrel -> raise arcs -> figure.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quick_quarrel', { land: [900, 240] });
  P.inkDefs(C);
  S.floorFade(C, 500, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.74, base = { torso: -4, thigh_f: -14, shin_f: 10 }, o = { at: [250, 400], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n');
  const Q = A.aim(C, base, o, { butt: [sh[0] + 24, sh[1] + 56], deg: -3, ua: [-180, 180, 4], fa: [-160, 40, 4] });
  const B = Q.B, u = B.dir;
  // the foe, turning toward him (its head still half away: the stock 'stand' pose, mirrored)
  const F = hy.foe(C, 'stand', { at: [1010, 612], h: 400 });
  const t = (F.chest[0] - 60 - B.boltTip[0]) / u[0], tip = [B.boltTip[0] + u[0] * t, B.boltTip[1] + u[1] * t];
  // the trail: long, thin, fading back toward the bow
  const tl = Math.hypot(tip[0] - B.boltTip[0], tip[1] - B.boltTip[1]) - 120;
  A.trailBack(C, [tip[0] - u[0] * 110, tip[1] - u[1] * 110], u, tl, { n: 3, spread: 6, op: 0.4 });
  // a short quarrel: 1.2 head-heights
  A.bolt(C, tip, u, 1.2 * 101.28 * s, { w: 9, halo: 3, vane: '#e2d4ae' });
  Q.R.put();
  A.log('pv_quick_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} tip ${B.boltTip.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
