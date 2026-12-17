'use strict';
// Quarrel. Chain: the Pursuivant (waist up, close at the left), the bow at his cheek, has just loosed (string straight
// across, groove empty) -> a plain iron-headed bolt -> has punched through the near foe's front shoulder: the vanes
// still in the cloak at the entry, the head and a hand of shaft out of its back, torn cloth and blood thrown off the
// exit -> the head points on along the same line at the second foe's chest (Pierce).
// 3D: foe 1 a stride and a half away, recoiling; foe 2 two strides behind and a little right, darker. The bolt's line is
// measured: the bow is aimed (two passes) at a point a third of the way from foe 1's front shoulder to its chest, and
// foe 2 is placed (foeAt, chest) on the same line. Entry and exit are where the line crosses foe 1's outline.
// Layers: foe 2 -> foe 1 -> entry wound and its run -> bolt (rear part, front part) -> exit spray -> speed trail ->
// figure (bow loosed).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quarrel', { land: [700, 270] });
  P.inkDefs(C);
  const s = 1.08, o = { at: [178, 484], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] + 22 * s, hj[1] - 40 * s];
  const M = hy.foe(C, 'recoil', { at: [745, 612], h: 556, measure: true }), hp = [M.shoulder[0] + 10, M.shoulder[1] - 2];   // high on the front shoulder, where the cloak is thinnest
  const aimAt = deg => A.aim(C, {}, o, { butt: cheek, deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });   // elbow LOW (the elbow-high arm hides behind his head and the fist floats)
  let Q = aimAt(0); Q = aimAt(Math.round(Math.atan2(hp[1] - Q.B.boltTip[1], hp[0] - Q.B.boltTip[0]) * 180 / Math.PI));
  const B = Q.B, m0 = B.boltTip, u0 = [hp[0] - m0[0], hp[1] - m0[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  const F2 = hy.foe(C, 'stand', { at: [1035, 612], h: 500, back: true });   // the line meets it at the neck and shoulder
  const F1 = hy.foe(C, 'recoil', { at: [745, 612], h: 556 });
  const ts = A.crossings(F1.outline, m0, u), t0 = ts[0], t1 = ts[ts.length - 1];
  const entry = [m0[0] + u[0] * t0, m0[1] + u[1] * t0], exit = [m0[0] + u[0] * t1, m0[1] + u[1] * t1];
  // the entry: a dark torn hole with blood welling round the shaft and one run down the cloak
  P.blood(C, [entry[0] + 6, entry[1] + 3], 11, { runs: 1, run: 46, fleck: 0 });
  // the bolt: 1.8 head-heights long (scaled with the figure), its head and a hand of shaft out of the back, the vanes
  // half sunk in the entry
  const L = 1.9 * 101.28 * s, tip = [exit[0] + u[0] * 46, exit[1] + u[1] * 46];
  A.tear(C, exit, u, 30, { n: 5 });
  const tipD = Math.hypot(tip[0] - entry[0], tip[1] - entry[1]);
  A.bolt(C, tip, u, L, { w: 11, keep: [0, 49], halo: 3, vane: '#e2d4ae' });
  A.bolt(C, tip, u, L, { w: 11, keep: [tipD - 3, L + 5], halo: 3, vane: '#e2d4ae' });
  // the exit: cloth torn outward with the bolt, flecks and blood thrown along its line
  for (const [d, dy, r] of [[34, -10, 4.5], [58, 6, 3.5], [80, -4, 2.8], [22, 12, 3]]) P.bloodDrop(C, [exit[0] + u[0] * d, exit[1] + u[1] * d + dy], r);
  A.trailBack(C, [entry[0] - u[0] * (L - tipD + 30), entry[1] - u[1] * (L - tipD + 30)], u, 120, { n: 4, spread: 9, op: 0.5 });
  Q.R.put();
  A.log('pv_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} entry ${entry.map(Math.round)} exit ${exit.map(Math.round)} F2chest ${F2.chest.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
