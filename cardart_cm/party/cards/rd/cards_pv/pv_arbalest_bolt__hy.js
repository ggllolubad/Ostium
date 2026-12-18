'use strict';
// Arbalest Bolt. Reversed, medium. Chain: the Arbalester (the path rig: a heavier steel-prodded arbalest), mirrored at
// the right, has just loosed -> the arbalest kicks in his arms: his torso rocked back, the muzzle kicked up, the string
// slapped forward, the butt driven back into his shoulder (a short
// shock arc there) -> the heavy bolt is leaving the muzzle toward a foe off the left edge, a long trail behind it.
// Anchors: aim() with the butt at his cheek and the muzzle kicked up 16 deg; the bolt on the line it left by (the line
// before the kick: 6 deg below the muzzle's present line).
// Layers: floor (fades) -> figure (loosed) -> string after-images -> shock arcs -> bolt and trail.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_arbalest_bolt', { land: [240, 200] });
  P.inkDefs(C);
  S.floorFade(C, 480, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.95, base = { torso: -14, head: -10, thigh_f: -8, shin_f: 6, thigh_n: 10, shin_n: 4 }, o = { cls: 'pursuivant_arbalester', at: [800, 470], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, base, o), hj = R0.J('head'), cheek = [hj[0] - 22 * s, hj[1] - 40 * s];
  const Q = A.aim(C, base, o, { butt: cheek, deg: 191, ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-180, 180] });
  Q.R.put();
  const B = Q.B, m = B.boltTip;
  // the kick: shock arcs behind the butt at his shoulder, and the muzzle's jump (an arc from below the muzzle up to it)
  { const bt = B.butt; for (const [r, op] of [[26, 0.6], [40, 0.35]]) C.raw(`<path d="M${f(bt[0] + r * 0.3)},${f(bt[1] - r)}A${r},${r} 0 0 1 ${f(bt[0] + r * 0.3)},${f(bt[1] + r)}" stroke="#f0e4cc" stroke-width="3" fill="none" opacity="${op}"/>`);
    const pts = []; for (let i = 0; i <= 6; i++) { const a = Math.atan2(m[1] - bt[1], m[0] - bt[0]) + (0.1 - i * 0.017) * 1, R = Math.hypot(m[0] - bt[0], m[1] - bt[1]) + 18; pts.push([bt[0] + Math.cos(a + 0.12) * R, bt[1] + Math.sin(a + 0.12) * R]); }
    P.dry(C, pts, 4, '#e8dcc4', { dry: 1, body: false, op: 0.5, bristles: 3 }); }
  // the heavy bolt leaving along the pre-kick line, a long trail
  const a0 = Math.atan2(B.dir[1], B.dir[0]) - 8 * Math.PI / 180, u = [Math.cos(a0), Math.sin(a0)], tip = [m[0] + u[0] * 300, m[1] + u[1] * 300];
  A.bolt(C, tip, u, 1.7 * 101.28 * s, { head: 'heavy', w: 13, halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [tip[0] - u[0] * 170, tip[1] - u[1] * 170], u, 170, { n: 4, spread: 9, op: 0.45 });
  A.log('pv_arbalest_bolt', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} m ${m.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
