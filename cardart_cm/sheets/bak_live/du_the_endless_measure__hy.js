'use strict';
// Danse Macabre. Chain: the duelist dances with Death: he turns on one foot, his other leg swung up behind him, his
// cape flaring out with the turn -> his partner is a skull (the card's own), held up at arm's length on his fist as a
// dancer holds a hand -> the turn is brushed in round his feet; the dance goes on for the rest of the fight (Rite:
// Momentum, and every blow after the second lands harder).
// Anchor: his raised fist (rig hand box). Layers: floor shadow, the turn's rings, hero, skull, his hand again over its jaw.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_endless_measure', { land: [600, 200] });
  const pose = { torso: -10, head: -20, upperarm_n: -34, forearm_n: -30, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -10, shin_n: 4, thigh_f: 40, shin_f: 110, cape: 40 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [500, 446], scale: 1.08, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const fist = R.J('rapier');
  P.ground(C, 520, 150);
  // the turn: dry-brush rings round his planted foot
  const foot = R.J('foot_n');
  for (const [r, op] of [[150, 0.45], [210, 0.3]]) { const pts = []; for (let i = 0; i <= 12; i++) { const a = 0.2 + 2.6 * i / 12; pts.push([foot[0] + Math.cos(a) * r, 590 + Math.sin(a) * r * 0.16]); } P.dry(C, pts, 10, C.pal[3], { dry: 1, op, bristles: 4, body: false }); }
  // the skull, its jaw resting on his raised fist, turned to face him
  // (held: the back of its jaw sits in the middle of his fist, and his hand is drawn again over it, so the fingers
  // close on the jawbone; the face and teeth stay clear of the hand)
  const hb = R.bbox('hand_n'), fc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], O2 = { at: [500, 446], scale: 1.08, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] };
  K.lit(C, () => { R.draw(); D.pinAlong(C, 'du_the_endless_measure', [470, 770], [360, 40], fc, -100, 168, { flip: true }); D.only(C, 'duelist', pose, O2, ['hand_n']); });
  return C.svg();
};
