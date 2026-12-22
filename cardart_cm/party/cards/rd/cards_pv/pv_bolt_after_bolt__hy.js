'use strict';
// Bolt After Bolt (pv-b1, 2026-12-22). Inside a stair turret. He stands high on the winding steps at the left and shoots down them, again and again -> four bolts already stand in the breast of the foe climbing at him, one behind another -> the fifth is in the air, its string still shivering behind it.
// Anchor: the bolts in the foe. Layers: turret, steps -> him, bow -> streak -> foe, four bolts, blood -> the fifth.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_bolt_after_bolt', { land: [760, 330] }), lit = '#ffd8a0', L = [700, 120]; Z.flipped(C, () => T.turretStair(C, { L: [360, 200], slit: [650, 30, 190], seed: 9 }));
  const mk = [742, 352], s = 0.58, o = { at: [176, 232], scale: s, rot: 0, free: true, bow: 'loosed', skip: [PV.RUN.pavise, PV.RUN.guige] }, base = { torso: 14, head: 8, thigh_f: -22, shin_f: 10, thigh_n: 14, shin_n: 6 }, R0 = PV.hero(C, base, o), hj = R0.J('head'), bt = [hj[0] + 14 * s, hj[1] - 18 * s], dg = Math.round(Math.atan2(mk[1] - bt[1], mk[0] - bt[0]) * 57.2958), Q = PV.aim(C, base, o, { butt: bt, deg: dg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  PV.halo(C, [200, 190], 230, 0.6, '#c89058'); C.raw('<ellipse cx="170" cy="406" rx="100" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>'); const B = PV.bowman(C, Q, o, { s, state: 'loosed', cant: 44, span: 1.4 }), m = B.muzzle, l = Math.hypot(mk[0] - m[0], mk[1] - m[1]), u = [(mk[0] - m[0]) / l, (mk[1] - m[1]) / l];
  // the string, still shivering
  for (const [k, op] of [[16, 0.7], [-16, 0.6], [30, 0.35], [-30, 0.3]]) { const c = [(B.tipN[0] + B.tipF[0]) / 2 + u[0] * k, (B.tipN[1] + B.tipF[1]) / 2 + u[1] * k]; C.raw(`<path d="M${B.tipN.map(f)}Q${c.map(f)} ${B.tipF.map(f)}" stroke="#fff0cc" stroke-width="2.4" fill="none" opacity="${op}"/>`); }
  const M = Y.foe(C, [[860, 720], [856, 620], [846, 510], [838, 404], [858, 346]], 1.02, -1, { L, lit, eyes: 'wide', seed: 5, head: -20, rimW: 4, alw: 3.6 });
  M.arm([880, 400], [980, 372], [1012, 270], 'open', true);
  M.cleaver([884, 452], [968, 520], [962, 586], 28, 1);
  PV.arcStreak(C, [m, [(m[0] + mk[0]) / 2 - 40, (m[1] + mk[1]) / 2 - 16], [470, m[1] + (470 - m[0]) * u[1] / u[0]]], 1.5, 8, { col: '#fff0cc', op: 0.8 });
  for (const [x, y, out, da, r, sd] of [[826, 404, 182, -4, [[0, 70], [9, 36]], 3], [806, 448, 164, 3, [[-4, 110]], 4], [840, 494, 188, -2, [[2, 96], [-8, 44]], 5], [812, 540, 160, 5, [[4, 70]], 6]]) { const a = Math.atan2(u[1], u[0]) + da / 57.3; Z.shotIn(C, [x, y], [Math.cos(a), Math.sin(a)], out, { w: 13, s: 0.8, runs: r, seed: sd }); }
  const t = [590, m[1] + (590 - m[0]) * u[1] / u[0]]; PV.bolt(C, t, u, 178, { w: 13, head: 'heavy', vane: '#f0e4c4' });
  return C.svg();
};
