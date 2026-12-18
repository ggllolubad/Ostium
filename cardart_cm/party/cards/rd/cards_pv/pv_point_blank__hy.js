'use strict';
// Point Blank (BLOCKOUT). Close crop on the bow, low camera. Chain: the Pursuivant (cropped at the left: hat brim,
// shoulder cape, both fists) has rammed the crossbow's nose into the chest of the foe right on top of him, the stirrup
// sunk in its robe -> he squeezes the long trigger lever up under the stock (his near fist) -> the bolt is driven in at
// the muzzle; the foe doubles over the bow, its hood coming down over the prod, its hands clawing at the tiller.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_point_blank', { land: [720, 260] });
  const s = 1.3, o = { at: [210, 520], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), B0 = A.bow(R0);
  const Q = A.aim(C, { torso: 6 }, o, { butt: B0.butt, deg: -6 });
  const B = Q.B;
  const M = hy.foe(C, 'doubled', { at: [0, 640], h: 560, measure: true }), e = A.crossings(M.outline, B.stir, B.dir)[0];
  const F = hy.foe(C, 'doubled', { at: [B.stir[0] - (B.stir[0] + B.dir[0] * e) + 14, 640], h: 560 });   // its front on the stirrup, the stirrup sunk 14 px
  A.blk(C, A.ellP(B.stir, 30, 30), '#8a1a14', 'stirrup sunk, blood');
  Q.R.put();
  A.log('pv_point_blank', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} stir ${B.stir.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)} foe ${F.head.map(Math.round)}`);
  return C.svg();
};
