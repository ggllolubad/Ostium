'use strict';
// Bird-Bone Ward (seen close, at her belt). Chain: the Oracle ties a wren's skull on a red thread to her rope belt,
// both fists at the knot -> the skull hangs from it, the thread wound round the skull over its middle -> it does not
// hang plumb: it swings out toward where the blow will come from, beak first, as if it heard it (Ward for every hero;
// Omen if a foe means to attack).
// Anchor: the knot on her belt (the belt's front, measured off the rig's pelvis joint; the belt crosses 38 px above it
// at this scale, checked on a probe render). The frame is cut at the neck: a deliberate close crop on the hands.
// Her fists are solved to either side of it; the thread runs from the knot to the skull's traced tie point
// (trace/or__or_bird_bone_ward.json: over its centre of mass), at the swing angle; the skull is turned with the thread.
// Layers: the Oracle -> thread turns on the belt -> hanging thread -> skull -> thread round the skull -> both fists.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_bird_bone_ward', { land: [860, 250] }); P.inkDefs(C);
  const id = 'or_bird_bone_ward', F = O.feats(id), RED = { col: '#a3221c', dark: '#4e0a0a', lite: '#ea8a78' };
  const sc = 2.2, o = { at: [470, 300], scale: sc, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: 4, head: 0, hand_n: 10, hand_f: 0 };
  // the belt's front: on the line from the torso joint toward the pelvis, 40 px above the pelvis at this scale
  const R0 = O.hero(C, base, o), pv = R0.J('pelvis'), kn = [pv[0] + 134, pv[1] - 38];   // right of the front: as far across as her near fist reaches at belt height
  const bn = O.reach(C, base, 'n', [kn[0] - 46, kn[1] - 6], o, { ua: [-150, 90], fa: [-60, 140] }), bf = O.reach(C, bn.pose, 'f', [kn[0] + 52, kn[1] + 2], o, { ua: [-150, 90], fa: [-140, 60] }), R = O.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  // the thread's turns round the belt (the belt rope is about 20 px through here), and its two ends to the fists
  for (const dx of [-6, 4]) O.thread(C, [[kn[0] + dx - 4, kn[1] - 14], [kn[0] + dx + 2, kn[1]], [kn[0] + dx + 5, kn[1] + 13]], 4, RED);
  O.thread(C, [[kn[0] - 4, kn[1] - 6], O.lerp(kn, nf, 0.5), nf], 3.4, RED);
  O.thread(C, [[kn[0] + 6, kn[1] + 4], O.lerp(kn, ff, 0.5), ff], 3.4, RED);
  S.knot(C, [kn[0] + 2, kn[1] + 6], 6, 20, RED);
  // the hanging thread: from the knot, swung out 16 degrees toward the right, to the skull's tie
  const sw = 16 * Math.PI / 180, Lt = 118, tie = [kn[0] + 2 + Math.sin(sw) * Lt, kn[1] + 10 + Math.cos(sw) * Lt];
  O.thread(C, [[kn[0] + 2, kn[1] + 10], tie], 4.4, RED);
  const H = O.place(id, F.points.tie, tie, -sw * 180 / Math.PI, 0.15);
  O.drawPin(C, H, { lit: false });
  // the thread round the skull over its middle: a turn crossing the cranium edge to edge
  const a = H.at([F.points.tie[0] - 44, F.points.tie[1] + 14]), b = H.at([F.points.tie[0] + 40, F.points.tie[1] + 14]), m = H.at([F.points.tie[0], F.points.tie[1] + 6]);
  O.thread(C, [[tie[0] - 2, tie[1]], a], 3.4, RED); O.thread(C, [[tie[0] + 2, tie[1]], b], 3.4, RED);
  // the swing: two faint dry strokes along the arc the skull has come up, on its trailing side
  for (const [rr, op] of [[Lt + 66, 0.45], [Lt + 86, 0.3]]) { const arc = []; for (let t = sw - 0.42; t <= sw - 0.1; t += 0.06) arc.push([kn[0] + 2 + Math.sin(t) * rr, kn[1] + 10 + Math.cos(t) * rr]); P.dry(C, arc, 2.6, '#e8dcc8', { dry: 1, body: false, op, bristles: 3 }); }
  R.over(['hand_n', 'hand_f']);
  C._R = R; return C.svg();
};
