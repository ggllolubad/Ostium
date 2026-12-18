'use strict';
// Point Blank. Close crop on the bow, low camera. Chain: the Pursuivant (cropped at the left: hat, cape, both fists on the
// bow at his hip) has rammed the crossbow's nose into the chest of the foe right on top of him, the stirrup sunk in its
// robe -> he has squeezed the long trigger lever up under the stock (just loosed: the string straight across) -> the bolt
// has gone into the foe at no distance: it doubles over the bow, its hood coming down over the prod, both its hands
// clutching at the fore-end; a burst of torn cloth and blood flecks off the robe round the stirrup.
// 3D: the foe stands against the muzzle, bent over it; its front edge is placed on the stirrup (measured: the crossing of
// the tiller's line with the foe's outline), sunk 14 px. Its two hands (foe arms drawn as limbs) close on the fore-end
// just behind the prod.
// Layers: warm glow behind -> foe -> its arms and hands on the bow -> knock at the stirrup -> figure (bow loosed) ->
// the foe's hands again over the bow.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_point_blank', { land: [700, 240] });
  P.inkDefs(C);
  const s = 1.3, o = { at: [210, 520], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), B0 = A.bow(R0);
  const Q = A.aim(C, { torso: 6 }, o, { butt: B0.butt, deg: -6, slides: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2] });
  const B = Q.B;
  const M = hy.foe(C, 'doubled', { at: [0, 640], h: 560, measure: true }), e = A.crossings(M.outline, B.stir, B.dir)[0];
  const fx = B.stir[0] - (B.stir[0] + B.dir[0] * e) + 14;
  C.glow(fx + 40, 300, 320, '#c88a50', 0.5);
  const F = hy.foe(C, 'doubled', { at: [fx, 640], h: 560 }), Fk = 560 / 600;
  // its arms: from its shoulder down to the fore-end, the hands over the tiller just behind the prod
  // [0] the far arm (darker, drawn first), [1] the near arm over it; shoulders and grips set apart so a gap shows
  const arms = [[B.at(3.25, -4), 0], [B.at(2.55, 4), 1]].map(([g, i]) => { const sh = [F.shoulder[0] + (46 - i * 34) * Fk, F.shoulder[1] + (6 + i * 30) * Fk], el = [(sh[0] + g[0]) / 2 + 34 * Fk, (sh[1] + g[1]) / 2 + 8 * Fk]; return { sh, el, g }; });
  X.knock(C, [B.stir[0] + 6, B.stir[1]], [B.dir[0], B.dir[1]], 70, { sp: 50, col: '#d8c8b0' });
  for (const [dx, dy, r] of [[30, -30, 4], [52, -8, 3.4], [24, 22, 3], [60, 18, 2.6]]) P.bloodDrop(C, [B.stir[0] + dx, B.stir[1] + dy], r);
  Q.R.put();
  // its arms over the bow (it is clutching the fore-end in front of him)
  arms.forEach((a, i) => A.foeArm(C, a.sh, a.el, [a.g[0] + 12, a.g[1] - 14], Fk * 0.85, { hand: 'fist', back: i === 0 }));
  A.log('pv_point_blank', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} stir ${B.stir.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)} foe ${F.head.map(Math.round)}`);
  return C.svg();
};
