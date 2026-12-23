'use strict';
// Old Wounds. Chain: the Hexweaver holds her near forearm up before her and hauls the bandage off it with her other
// fist -> under the bandage the old cuts are bared, one above another up the arm -> they glow, joined by a faint
// thread of light like a road on a map ("Every scar points somewhere. Follow them.").
// Anchor: her near forearm's measured outline (X.forearm). The bared skin is drawn inside that outline from the last
// turn of the bandage to the wrist; every scar runs across it from one traced edge to the other; the last turn of
// bandage sits on the outline at t0 and the loose strip runs from it to her measured far fist.
// Layers: hero -> bare skin on the forearm (clipped to its outline) -> the scars' glow -> scars -> the map thread ->
// the last turn of bandage -> the loose strip -> far fist redrawn over the strip -> near fist redrawn.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('old_wounds', { land: [640, 220] }); P.inkDefs(C);
  const sc = 1.8, o = { at: [370, 640], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -4, head: -16 };
  const hd = X.probe(base, o).J('head');
  const near = X.reachPick(base, o, 'n', [hd[0] + 262, hd[1] - 118], R => -R.J('forearm_n')[1], { sh: [-200, 60], el: [-160, 160], step: 3, tol: 6 });
  const far = X.reach(near.pose, o, 'f', [hd[0] + 420, hd[1] + 150], { sh: [-80, 200], el: [-120, 120], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fa = X.forearm(R, 'n'), ff = X.fist(R, 'f'), fn = X.fist(R, 'n');
  X.draw(C, pose, o);
  const mid = fa.at(0.62, 0); C.glow(mid[0], mid[1], 150, '#c8a0ff', 0.45);
  X.oldWounds(C, fa, ff, { t0: 0.3 });
  X.draw(C, pose, o, { only: ['hand_f'] });
  X.draw(C, pose, o, { only: ['hand_n'] });
  if (process.env.HXDBG) console.warn('  HY old_wounds: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fn ' + fn.map(Math.round) + ' ff ' + ff.map(Math.round) + ' elbow ' + fa.e.map(Math.round) + ' head ' + R.J('head').map(Math.round));
  return C.svg();
};
