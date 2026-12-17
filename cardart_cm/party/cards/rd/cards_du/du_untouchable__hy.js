'use strict';
// Sidestep. Chain: two foes come at the duelist, the near one cutting at his middle, the second raising its cleaver
// for the next blow -> he bends far back from the waist away from the cut, light as a dancer: the cleaver's sweep
// (brushed in) passes through the place his body was, and he is already set to slip the second (Dodge 2) -> untouched, he keeps his balance and his speed (Momentum).
// Anchor: his body (rig torso polygons). The cutting foe is placed FROM him: its blade's far corner stops a hand's
// width short of his front. Layers: far foe, near foe, sweep strokes, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_untouchable', { land: [520, 300] });
  const pose = { torso: -32, head: -14, thigh_n: -56, shin_n: 80, thigh_f: 18, shin_f: 70, upperarm_n: -6, forearm_n: -58, upperarm_f: -70, forearm_f: -10, cape: 20 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [380, 450], scale: 1.0, hand: 'hand_n' });
  const chest = R.J('torso');
  // the second foe, behind, its cleaver raised for the next blow
  const F2 = hy.foe(C, 'raise', { at: [1010, 560], h: 400, back: true });

  // the first foe cutting level across where his chest was
  // (placed FROM him: the blade's far corner stops a clear hand's width short of his body's front, measured from the
  // rig's torso polygons at the blade's height)
  const m1 = hy.foe(C, 'chop', { at: [0, 612], h: 480, measure: true }), tp = R.pts('torso').filter(q => Math.abs(q[1] - m1.blade[1]) < 30), front = Math.max(...tp.map(q => q[0]));
  const F1 = hy.foe(C, 'chop', { at: [front + 46 - m1.blade[0], 612], h: 480 });
  P.ground(C, 380, 190); P.ground(C, F1.outline[0][0] + 90, 150);
  const b = F1.blade, y = b[1];
  for (const [dy, w, op] of [[-26, 8, 0.4], [0, 14, 0.55], [24, 8, 0.4]]) P.dry(C, [[b[0] + 260, y + dy - 20], [b[0] + 100, y + dy - 4], [b[0] - 220, y + dy + 6]], w, C.pal[3], { dry: 1, op, bristles: 4, body: false, profile: t => 0.3 + 0.7 * (1 - Math.abs(t - 0.6)) });
  K.lit(C, () => R.draw());
  return C.svg();
};
