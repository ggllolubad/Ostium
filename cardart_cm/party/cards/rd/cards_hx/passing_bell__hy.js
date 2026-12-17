'use strict';
// Passing Bell. Chain: the Hexweaver walks the foes' line swinging the brass handbell in her near fist -> its mouth
// swung forward, it tolls -> the toll rolls out along the line of three foes going back into the dark, and each bows
// under it ("Rung for the dying, so the living know to pray").
// Anchor: her measured near fist. The bell's traced grip (trace/hx__passing_bell.json 'grip', mid-handle) is pinned on
// the fist, its handle turned along the fist's grip; the toll starts at the bell's traced mouth and runs along the line
// through the three foes' heads.
// Layers: the kneeling foes -> hero -> bell -> near fist redrawn over the handle -> toll.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('passing_bell', { land: [600, 200] }); P.inkDefs(C);
  // her: waist crop at the left, in a stride (walking right along the line), the bell swung forward and low, far arm
  // swung back with the step
  const sc = 1.08, o = { at: [450, 372], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 2, head: 6, thigh_n: -30, shin_n: 20, thigh_f: 30, shin_f: 10 };
  const near = X.reach(base, o, 'n', [600, 334], { sh: [-150, 60], el: [-90, 90], step: 3 });
  const far = X.reach(near.pose, o, 'f', [370, 362], { sh: [-60, 260], el: [-120, 90], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), fa = X.forearm(R, 'n');
  const B = X.feats('passing_bell'), sb = 0.25, ab = -10, bp = X.pinPlan('passing_bell', B.points.grip, fn, ab, sb, { flip: true });
  // the foes: kneeling in a long line across the back (smaller, further off), heads bowed; she walks along in front
  // the mist behind the line is lit a little where the foes kneel, so their dark shapes stand out against it
  for (const x of [170, 350]) C.glow(x, 400, 190, C.pal[2], 0.35);
  const FS = [[170, 'doubled', 340], [350, 'kneel', 334], [895, 'cower', 352], [1080, 'kneel', 334]].map(([x, ps, h], i) => hy.foe(C, ps, { at: [x, 500 + (i % 2) * 8], h }));
  
  X.draw(C, pose, o);
  // the handbell: flipped so its mouth faces the line; its handle runs up through the fist across the forearm
  bp.put(C);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the toll: out of the bell toward the foes still ahead, in the open air between them
  const bc = X.centroid(X.region(bp, 'out')), ahead = FS[2].head;
  X.toll(C, bc, X.norm([ahead[0] - bc[0], ahead[1] - 30 - bc[1]]), { n: 3, r0: 112, dr: 46, spread: 0.55, w: 15, op: 0.85 });
  const mc = bp.at(B.points.mouthC);
  if (process.env.HXDBG) console.warn('  HY passing_bell: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fn ' + fn.map(Math.round) + ' mouth ' + mc.map(Math.round) + ' heads ' + FS.map(F => F.head.map(Math.round)).join(' | '));
  return C.svg();
};
