'use strict';
// Crow Skull (pact_of_bones). Chain: the Hexweaver thrusts her fist up and drives the crow skull's beak through it
// -> the beak stands out of the far side of her hand, wet -> her blood runs down the beak's point and down her raised
// forearm (Lose 9 HP: the price of the pact; the vigour comes later).
// Anchor: her measured near fist (X.fist), solved straight up above her head. The skull is pinned so a point 62% of the
// way along its traced upper-beak line (trace/hx__pact_of_bones.json) lands on the fist, the beak running down-left
// through it; the blood starts at the beak's measured exit point and tip and runs down the forearm's measured edge.
// Layers: hero -> crow skull (beak behind the fingers) -> near hand redrawn over the beak -> blood welling at the entry
// and exit, running down the beak's point and down the forearm -> drops falling.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pact_of_bones', { land: [470, 150] }); P.inkDefs(C);
  const sc = 1.45, o = { at: [470, 620], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -2, head: 14, thigh_n: -6, shin_n: 4, thigh_f: 8, shin_f: -2 };
  const R0 = X.probe(base, o), shN = R0.J('upperarm_n');
  // near arm thrust straight up: the fist above the head, a little forward of the shoulder
  const near = X.reach(base, o, 'n', [shN[0] + 30, shN[1] - 232], { sh: [-200, 60], el: [-120, 120], step: 3 });
  const far = X.reach(near.pose, o, 'f', [R0.J('upperarm_f')[0] + 18, R0.J('upperarm_f')[1] + 290], { sh: [-80, 220], el: [-130, 100], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), fa = X.forearm(R, 'n');
  X.draw(C, pose, o);
  // the skull: the beak through the fist, the skull out ahead of her (up and to the right), the point down-left
  const S = X.feats('pact_of_bones'), bl = S.lines.beak, th = bl[Math.round((bl.length - 1) * 0.62)];
  const ss = 0.2, ang = -30;
  const sk = X.pin(C, 'pact_of_bones', th, [fn[0] + 4, fn[1] - 2], ang, ss, { flip: true });
  X.draw(C, pose, o, { only: ['hand_n'] });
  const tip = sk.at(S.points.beakTip), exitP = sk.at(bl[Math.round((bl.length - 1) * 0.8)]), entry = sk.at(bl[Math.round((bl.length - 1) * 0.45)]);
  // blood: welling where the beak goes in and comes out, down the beak's point to drip off its tip
  P.blood(C, [exitP[0], exitP[1] + 2], 9, { runs: 0, fleck: 2 });
  X.bloodRun(C, [exitP, X.lerp(exitP, tip, 0.5), [tip[0], tip[1] + 2]], 6, 3, { bead: true });
  P.blood(C, [entry[0], entry[1] + 3], 8, { runs: 0, fleck: 1 });
  // and down her raised forearm from the wrist toward the elbow, on its near edge, in two runs
  X.bloodRun(C, [fa.at(0.98, 0.4), fa.at(0.75, 0.55), fa.at(0.5, 0.45), fa.at(0.3, 0.6)], 7, 4);
  X.bloodRun(C, [fa.at(0.95, -0.2), fa.at(0.78, -0.3), fa.at(0.62, -0.2)], 5, 3);
  for (const [dy, r] of [[34, 5], [78, 4]]) P.bloodDrop(C, [tip[0] - 2, tip[1] + dy], r);
  if (process.env.HXDBG) console.warn('  HY pact_of_bones: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fist ' + fn.map(Math.round) + ' head ' + R.J('head').map(Math.round) + ' tip ' + tip.map(Math.round) + ' skull eye ' + sk.at(S.points.eye).map(Math.round));
  return C.svg();
};
