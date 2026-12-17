'use strict';
// Candle at Both Ends (Oracle, Lost Hour). Chain: she holds a tallow candle up sideways in her near fist, her forearm
// upright -> it is lit at both ends, two flames standing up off it -> the wax runs to its lower end and drips -> the
// drops fall onto the cap of the hourglass standing on the floor beneath it, pooling there and running over its edge
// -> the sand in the glass is going fast (the hour she is burning).
// Anchor: her near fist (set pose, measured); the candle runs through it along the fist's grip axis; the
// hourglass stands on the floor under the candle's lower end.
// Layers: the hourglass -> her -> the candle -> her near hand over it -> the drops and the pool on the cap -> flames.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), Y = require('../parts_ey'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_candle_both_ends', { land: [720, 150] }); P.inkDefs(C); Y.defs(C);
  const floor = 596, o = { at: [440, 545], scale: 1.32, hide: ['hourglass'], hand: 'hand_n' }, base = { torso: 6, head: 8, upperarm_f: 20, forearm_f: 6 };
  // the near arm raised, the elbow at her shoulder and the forearm standing upright, so the fist holds the candle up
  // high and level over the glass (the candle's line is square to the hand: wrist -> fist centre, measured)
  const pose = Object.assign({}, base, { upperarm_n: -92, forearm_n: 42, hand_n: -10 }), R = O.hero(C, pose, o), g = R.fist('n'), wr = R.J('hand_n');
  const hd = CV.norm([g[0] - wr[0], g[1] - wr[1]]); let axd = [-hd[1], hd[0]]; if (axd[0] < 0) axd = [-axd[0], -axd[1]];
  const A = [g[0] - axd[0] * 70, g[1] - axd[1] * 70], B = [g[0] + axd[0] * 230, g[1] + axd[1] * 230];
  // the hourglass beneath the lower end
  const gid = 'or_the_turned_glass', gs = 0.26, gx = B[0] - 10, foot = [331, 1105], cap = O.place ? null : null;
  P.ground(C, gx, 200, floor + 2, 0.55); P.ground(C, o.at[0], 300, floor + 4, 0.45);
  O.pin(C, gid, foot, [gx, floor], 0, gs);
  const capTop = [gx, floor - (1105 - 40) * gs];
  R.put();
  const cd = CV.candle(C, A, B, 30, { runs: [[0.05, 22], [0.84, 20], [0.92, 40]] });
  R.over(['hand_n']);
  // drops between the lower end and the cap, and the pool on the cap
  CV.waxPool(C, [capTop[0] + 6, capTop[1] + 4], 120, 0.22, [[-0.28, 30], [0.12, 48], [0.3, 20]]);
  const e = cd.at(0.93, 1.6);
  for (const [t, r] of [[0.14, 5], [0.38, 4.6], [0.62, 4], [0.86, 3.4]]) CV.waxDrop(C, [e[0], e[1] + (capTop[1] - 10 - e[1]) * t], r);
  Y.flame(C, cd.wickA, 22); Y.flame(C, cd.wickB, 26);
  CV.dbg(C, [g, A, B, capTop]);
  return C.svg();
};
