'use strict';
// Witching Hour. Chain: a great pocket watch hangs from a dead bough in the dark, both its hands standing straight up
// at midnight -> it is the witching hour: every hex grows -> the Hex cord round each of the three foes' necks knots
// itself a second time, the new knot glowing; the Hexweaver stands below at the left, her fist thrust up at the hour.
// Anchor: the bough's measured underside (X.bough returns its edges); the watch hangs by its traced top link
// (trace/hx__witching_hour.json: hang) from a point of that underside; its hands are drawn in the watch's own pixel
// frame about the traced centre of its tick ring (dialC). Each foe's cords are measured on its own outline (hexCord).
// Layers: bough -> watch on its chain -> the hands at twelve and their boss -> foes -> their two cords, the new knot
// glowing -> hero.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('witching_hour', { land: [560, 250] }); P.inkDefs(C);
  // the bough, in from the top right
  const B = X.bough(C, [[1170, 18], [960, 44], [760, 58], [560, 50], [470, 36]], 30, 8);
  const hb = B.at(0.74).bot;
  // the watch hanging from it by its top link
  const Wt = X.feats('witching_hour'), ws = 0.4, wp = X.pinPlan('witching_hour', Wt.points.hang, [hb[0], hb[1] - 4], 0, ws);
  wp.put(C);
  // its hands at midnight: both straight up from the centre of the tick ring, the minute hand over the hour hand
  const dc = Wt.points.dialC;
  X.inPin(C, wp, C2 => {
    const hand = (L, w, col) => `<path d="M${f(dc[0] - w)},${f(dc[1] + 18)}L${f(dc[0] - w * 0.7)},${f(dc[1] - L * 0.62)}L${f(dc[0] - w * 1.5)},${f(dc[1] - L * 0.74)}L${f(dc[0])},${f(dc[1] - L)}L${f(dc[0] + w * 1.5)},${f(dc[1] - L * 0.74)}L${f(dc[0] + w * 0.7)},${f(dc[1] - L * 0.62)}L${f(dc[0] + w)},${f(dc[1] + 18)}Z" fill="${col}" stroke="#0a0c14" stroke-width="5" stroke-linejoin="round"/>`;
    C2.raw(hand(108, 13, '#1c2846') + hand(158, 8, '#22305a')
      + `<path d="M${f(dc[0] - 3)},${f(dc[1] - 150)}L${f(dc[0] - 3)},${f(dc[1] - 20)}" stroke="#7a8cc0" stroke-width="3" opacity="0.8"/>`
      + `<circle cx="${f(dc[0])}" cy="${f(dc[1])}" r="20" fill="#2a2a30" stroke="#0a0c14" stroke-width="5"/><circle cx="${f(dc[0] - 6)}" cy="${f(dc[1] - 6)}" r="6" fill="#d8dce6"/>`); });
  // the three foes at the right, each cord knotting itself again
  const foes = [[735, 400], [888, 430], [1042, 385]].map(([x, h]) => hy.foe(C, 'stand', { at: [x, 612], h }));
  for (const Fo of foes) { X.hexCord(C, Fo, { w: 6 }); const c2 = X.hexCord(C, Fo, { w: 6, drop: 14 * Fo.s });
    if (c2) { C.glow(c2.knot[0], c2.knot[1], 26, '#c8a0ff', 0.9); X.knot(C, c2.knot, 9, 20, { col: '#c8a0ff', dark: '#4a2a6a', lite: '#f0e0ff' }); } }
  // her: at the left, upright, near arm thrust straight up at the stroke of the hour (calling it in), far arm hanging
  const sc = 1.15, o = { at: [220, 446], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -4, head: 12, thigh_n: -6, shin_n: 4, thigh_f: 8, shin_f: -2 };
  const R0 = X.probe(base, o), shN = R0.J('upperarm_n'), shF = R0.J('upperarm_f');
  const near = X.reach(base, o, 'n', [shN[0] + 34, shN[1] - 182], { sh: [-200, 60], el: [-120, 120], step: 3 });
  const far = X.reach(near.pose, o, 'f', [shF[0] - 6, shF[1] + 250], { sh: [-80, 160], el: [-80, 100], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  if (process.env.HXDBG) console.warn('  HY witching_hour: hang ' + hb.map(Math.round) + ' dial ' + wp.at(dc).map(Math.round) + ' watch foot ' + wp.at([250, 1000]).map(Math.round) + ' near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1));
  return C.svg();
};
