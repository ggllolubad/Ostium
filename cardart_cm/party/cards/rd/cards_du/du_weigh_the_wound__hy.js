'use strict';
// Weigh the Wound. Chain: the foe already carries an open wound across its chest, blood run from it (the HP it is
// missing) -> the duelist, standing tall, whirls the lead plumb weight (the card's own) round over his head on its
// cord, the cord's end wound in his raised fist -> the weight comes down and round in a hard arc on the swinging cord
// (its path swept in behind it) -> its heavy point lands square in the wound and the blow bursts off it, blood jumping
// (Damage, heavier the worse the wound).
// Anchor: the wound, a point ON the foe's body (D.onFoe). The weight's point is pinned on it; the cord runs from the
// weight's eye back to his fist (rig). Layers: foe, swing path, wound and runs, impact strokes, cord, weight, hero, drops.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_weigh_the_wound', { land: [760, 330] });
  const pose = { torso: -4, head: -6, upperarm_n: -74, forearm_n: -26, hand_n: -10, upperarm_f: -100, forearm_f: 0, thigh_n: -40, shin_n: 18, thigh_f: 34, shin_f: 16, cape: -24 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [270, 466], scale: 1.0, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const fist = R.J('rapier');
  const F = hy.foe(C, 'recoil', { at: [880, 612], h: 480 });
  const wound = D.onFoe(F, F.chest[1] + 6, 0.13);   // on its body, just inside its front edge
  // the weight: its point in the wound, its body trailing back up along the swing, the cord curving back to his fist
  const id = 'du_weigh_the_wound', eyeI = [168, 290], ptI = [168, 1035], BL = 200, a = 36, ar = a * Math.PI / 180, u = [Math.cos(ar), Math.sin(ar)];
  const eye = [wound[0] - u[0] * BL, wound[1] - u[1] * BL];
  P.ground(C, 280, 180); P.ground(C, 900, 150);
  // the swing's path: a broad dry-brush sweep over and down round to the weight
  const pv = [fist[0] + 40, fist[1] + 60], rr = Math.hypot(wound[0] - pv[0], wound[1] - pv[1]) - 60, a1 = Math.atan2(wound[1] - pv[1], wound[0] - pv[0]);
  { const pts = []; for (let i = 0; i <= 9; i++) { const t = a1 - 1.2 + 1.08 * i / 9; pts.push([pv[0] + Math.cos(t) * rr, pv[1] + Math.sin(t) * rr]); } P.dry(C, pts, 34, C.pal[3], { dry: 0.85, op: 0.3, bristles: 7, profile: t => 0.2 + 0.8 * t }); }
  // the old wound and its runs, then the blow at the point
  D.gash(C, [[wound[0] - 10, wound[1] - 30], wound, [wound[0] + 16, wound[1] + 30]], 12);
  D.bloodRun(C, [[wound[0] + 8, wound[1] + 24], [wound[0] + 9, wound[1] + 80]], 8, 5); D.bloodRun(C, [[wound[0] - 4, wound[1] + 10], [wound[0] - 3, wound[1] + 54]], 7, 4.5);
  // a short impact: a few dry-brush strokes jolting out from the contact, no ink spray
  for (const a of [-2.2, -1.4, -0.6, 0.5, 1.3]) { const q0 = [wound[0] + 10 + Math.cos(a) * 26, wound[1] + Math.sin(a) * 26], q1 = [wound[0] + 10 + Math.cos(a) * 58, wound[1] + Math.sin(a) * 58]; P.dry(C, [q0, q1], 6, C.pal[3], { dry: 1, op: 0.7, bristles: 3, body: false, profile: t => 1 - t * 0.7 }); }
  // the cord: out of his fist, bellied by the swing, to the weight's eye
  D.rope(C, [[fist[0], fist[1] - 12], [fist[0] + 120, fist[1] - 40], [(fist[0] + eye[0]) / 2 + 70, (fist[1] + eye[1]) / 2 - 30], [eye[0] - u[0] * 30, eye[1] - u[1] * 30], eye], 6, { col: '#c8aa78' });
  K.lit(C, () => { D.pinAlong(C, id, eyeI, ptI, eye, a, BL); R.draw(); });
  for (const [dx, dy, r] of [[-30, -52, 6], [-60, -30, 5], [-48, -76, 4.5], [-82, -8, 4], [20, -60, 3.5]]) D.flyDrop(C, [wound[0] + dx, wound[1] + dy], [dx, dy], r);
  return C.svg();
};
