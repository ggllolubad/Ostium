'use strict';
// Silver Lie. Chain: the foe holds up its round buckler of polished silver (its Block: the silver that "tells you you're
// safe") -> the Hexweaver grabs the buckler's near rim in both fists and, leaning right back, wrenches it off the foe's
// arm -> the foe is dragged stumbling after it, its guard gone; the stolen silver flashes in her hands (Take the
// target's Block; apply Hex).
// Anchor: the buckler (X.silverBuckler, drawn: dished polished face, rolled rim, rivets, boss, its thickness showing on
// the far side, a mirror streak and a catch-light). The foe is placed from it (hy.foeAt: the foe's hand on the
// buckler's back, its forearm running into the buckler's far edge); her two fists are solved onto two measured points of
// the buckler's near rim (rim(t)), and drawn again over the rim so the fingers close over it.
// Layers: foe -> hero (pin and poppet hidden) -> buckler -> both fists again.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('silver_lie', { land: [640, 380] }); P.inkDefs(C);
  const B = [622, 440], Rb = 114, sq = 0.52, ba = -10;
  // the foe, dragged forward after its buckler: hand on the buckler's back
  const F = hy.foeAt(C, 'pulled', 'hand', [B[0] + 18, B[1] + 6], { h: 540, F: [[-120, -400], [-214, -330]], feet: 638, fit: true });
  const sc = 1.42, o = { at: [345, 540], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -22, head: -8, thigh_n: 22, shin_n: -10, thigh_f: -30, shin_f: 26, hand_n: 30, hand_f: 30 };
  // the buckler's near rim, measured before it is drawn (the same geometry silverBuckler uses)
  const ra = ba * Math.PI / 180, rim = t => [B[0] + Math.cos(t) * Rb * sq * Math.cos(ra) - Math.sin(t) * Rb * Math.sin(ra), B[1] + Math.cos(t) * Rb * sq * Math.sin(ra) + Math.sin(t) * Rb * Math.cos(ra)];
  const tn = rim(Math.PI * 1.18), tf = rim(Math.PI * 0.84);   // near fist on the upper rim, far fist on the lower
  const near = X.reach(base, o, 'n', [tn[0] - 6, tn[1]], { sh: [-150, 30], el: [-40, 120], step: 4 });
  const far = X.reach(near.pose, o, 'f', [tf[0] - 6, tf[1]], { sh: [-40, 200], el: [-120, 80], step: 4 }), pose = far.pose;
  X.draw(C, pose, o);
  X.lit(C, () => X.silverBuckler(C, B, Rb, { sq, a: ba, away: 1, glintR: 0 }));
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  X.glint(C, rim(-Math.PI * 0.62), 40, -25);
  if (process.env.HXDBG) console.warn('  HY silver_lie: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'foe hand', F.hand.map(Math.round)].join(' '));
  return C.svg();
};
