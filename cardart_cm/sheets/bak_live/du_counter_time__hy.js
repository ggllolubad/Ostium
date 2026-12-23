'use strict';
// Counter-Time. Chain: two foes close on the duelist with their cleavers up -> he does not move yet: he holds his
// pocket watch (the card's own) out on its chain from his fist and reads it, timing their blows to the tick -> each
// foe that means to strike is the beat he will answer (Riposte for every foe that means to attack; Dodge the first).
// Anchor: his fist (rig grip): the watch hangs straight down from it by its chain. Both foes stand clear of him and of
// each other, cleavers inside the frame. Layers: far foe, near foe, watch, hero (fist over the chain), tick strokes.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_counter_time', { land: [500, 220] });
  // (the far foe stands nearer him, its cleaver coming over; the near foe behind it has its own wound up high: both
  // blades are clear of everything and inside the frame)
  const F2 = hy.foe(C, 'hack', { at: [720, 560], h: 400, back: true });
  const F1 = hy.foe(C, 'raise', { at: [930, 612], h: 450 });
  P.ground(C, 300, 180); P.ground(C, 930, 150); P.ground(C, 720, 110, 560, 0.35);
  const pose = { torso: -2, head: 16, upperarm_n: -40, forearm_n: -14, hand_n: -60, upperarm_f: -60, forearm_f: -60, thigh_n: -12, shin_n: 10, thigh_f: 18, shin_f: 4, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [290, 466], scale: 1.04, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const fist = R.J('rapier');
  // the watch hanging straight down from the chain in his fist
  const id = 'du_counter_time', topI = [253, 6], ctrI = [266, 665], L = 150;
  K.lit(C, () => { D.pinAlong(C, id, topI, ctrI, [fist[0] + 2, fist[1] - 6], 90, L); R.draw(); });
  // the tick: small dry-brush strokes off the watch's rim
  const wc = [fist[0] + 2, fist[1] - 6 + L];
  for (const a of [-0.3, 0.2, 2.9, 3.4]) P.dry(C, [[wc[0] + Math.cos(a) * 66, wc[1] + Math.sin(a) * 66], [wc[0] + Math.cos(a) * 92, wc[1] + Math.sin(a) * 92]], 5, C.pal[3], { dry: 1, op: 0.6, bristles: 3, body: false });
  return C.svg();
};
