'use strict';
// Forewarn (mid shot, cut at the knees). Chain: a foe's cleaver is already coming down at the Bulwark -> the Oracle,
// at his back, leans in to his shoulder, her hand on it, her eyes on the blow -> she has turned him a half step so his
// door is up across the blade's path -> the blade arrives on the door's face (Block, more the harder it means to hit).
// Anchor: the Bulwark's door (his rig's drawn door box). The foe is placed so its blade's edge point lands just off the
// door's outer face at the height of its upper band (hy.foeAt on the blade); the blade's wake is laid back along the
// arc it is swinging (about its elbow). Her far fist is solved onto his shoulder on her side (the back of his torso's
// drawn box); she leans in to it.
// Layers: foe -> blade's wake -> Bulwark -> the Oracle -> her fist again on his shoulder.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_forewarn', { land: [800, 210] }); P.inkDefs(C);
  // the Bulwark, door up and turned to the right, a little right of centre
  const B = P.bulwark(C, { torso: 14, head: 4, thigh_n: -60, shin_n: 80, thigh_f: 30, shin_f: 30, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 }, [400, 520], 1.08, { rot: -3 });
  // the door's outer (right) edge: the line from its top-right corner to its bottom-right corner, read off its drawing
  const db = B.bbox('door'), tr = B.most('door', [0.5, -1]), br = B.most('door', [0.5, 1]), yh = db[1] + (db[3] - db[1]) * 0.22, hit = [tr[0] + (br[0] - tr[0]) * (yh - tr[1]) / (br[1] - tr[1]) + 6, yh];
  const Fo = hy.foeAt(C, 'chop', 'blade', hit, { h: 470, feet: 640 });
  // the blade's wake: back up along the arc it swings down about the foe's elbow
  const el = Fo.elbow, r0 = Math.hypot(hit[0] - el[0], hit[1] - el[1]), a0 = Math.atan2(hit[1] - el[1], hit[0] - el[0]), trk = [];
  for (let k = 0; k <= 8; k++) { const a = a0 + k * 0.1; trk.push([el[0] + Math.cos(a) * r0, el[1] + Math.sin(a) * r0]); }
  O.wake(C, trk, 46, '#cfc6c0', { lines: 3, op: 0.35, lite: '#f4ecdc' });
  B.put();
  // the Oracle at his back, leaning in to his shoulder, her far fist on it, her near arm low at her side
  const tb = B.bbox('torso'), tgt = [tb[0] + 30, tb[1] + 40];
  const o = { at: [150, 486], scale: 1.08, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 20, head: 6, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  const b0 = O.reach(C, base, 'f', tgt, o), q0 = O.hero(C, b0.pose, o).fist('f');
  o.at = [o.at[0] + Math.max(-70, Math.min(70, tgt[0] - q0[0])), o.at[1]];   // she steps in by what her arm cannot reach
  const R = O.hero(C, b0.pose, o);
  R.put();
  R.over(['hand_f']);
  C._R = R; return C.svg();
};
