'use strict';
// Ironbark Tincture. Chain: seen close, the alchemist has drunk the dark tincture of oak bark steeped in iron water
// (the emptied vial tipped in his near fist at the bottom of the frame, the dregs still in it) -> bark has sheathed his
// far forearm and crept up the arm: long ridged plates, deep furrows, lichen, a twig in leaf -> he has thrown that
// forearm up as a guard -> a foe's cleaver has bitten into the bark and stopped there: chips fly, no blood (6 Block).
// Anchors: the bark's outline is the forearm's own measured polygon (the hull of the rig bone's drawn points), grown a
// little; the cleaver's edge is on the bark's foe-side edge; the foe is placed FROM the cleaver's haft (its hand on it).
// Layers: foe -> the alchemist -> bark on the upper arm -> bark on the forearm -> his far fist -> the cleaver, bitten in
// -> the bark's lip over the blade's buried edge -> chips, sparks -> the vial -> his near fist.
const AR = require('../parts_alr'), Z = require('../parts_al6'), A5 = require('../parts_al5'), PV = require('../parts_pv');
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), M = require('../parts_al4'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_iron', { land: [620, 220] });
  P.inkDefs(C);
  // a timber yard at the end of a wet day: the stacked oak he had his bark from
  M.lay(C, () => require('../parts_bm').woodYard(C, { seed: 9, gy: 452 }), { flip: true, wash: ['#1c2a34', 0.42], pool: [560, 250, 420, '#e8dcb0', 0.22], dim: 0.6 });
  // boards laid over the top of the stack
  for (const [x0, x1, y] of [[-20, 1140, 117]]) { Z.poly(C, [[x0, y], [x1, y], [x1, y + 21], [x0, y + 21]], '#4a4034', 4); for (const q of [270, 618, 910]) Z.line(C, [[q, y + 2], [q, y + 19]], 3, '#120c08'); Z.line(C, [[x0 + 8, y + 5], [x1 - 8, y + 5]], 2.6, '#b0a48c', 0.5); }
  const scale = 1.62, o = { at: [236, 626], scale, rot: 2 }, vb = 100, vd = [Math.cos(vb * Math.PI / 180), Math.sin(vb * Math.PI / 180)];
  // the guard: elbow forward, the forearm standing up in front of him, bark from the shoulder to the wrist; the near fist closed on the emptied vial's neck
  const R = M.man(C, { head: -4, torso: -4 }, o, {
    f: { to: [664, 318], fore: [0.8, 1], elbow: 1, front: true, cut: 0.74 },
    n: { to: [214, 474], grip: vb + 180, held: (C2, x) => vial(C2, x.fist) } }), el = R.f.E, wr = R.f.W;
  const fu = [(wr[0] - el[0]) / Math.hypot(wr[0] - el[0], wr[1] - el[1]), (wr[1] - el[1]) / Math.hypot(wr[0] - el[0], wr[1] - el[1])], fn0 = [-fu[1], fu[0]], nR = fn0[0] > 0 ? fn0 : [-fn0[0], -fn0[1]];
  const ca = -11, cd = [Math.cos(ca * Math.PI / 180), Math.sin(ca * Math.PI / 180)], dn = [-cd[1], cd[0]], hit = [el[0] + (wr[0] - el[0]) * 0.34, el[1] + (wr[1] - el[1]) * 0.34 - 34], Q = (x, y) => [hit[0] + cd[0] * x + dn[0] * y, hit[1] + cd[1] * x + dn[1] * y];   // on the bark's upper side; Q: along the blade, down its edge
  const vial = (C2, q) => A.phial(C2, [q[0] - vd[0] * 40, q[1] - vd[1] * 40], vb - 90, 1.5, { liq: '#2c1a0c', level: q[1] + 88, tint: '#d8d2b8' });
  // the cleaver has come straight down on it: its whole long edge in the bark, its handle running on to the foe's fist; the foe placed from that fist
  const hd = Q(196, -30);
  R.put();
  // the bark: grown round the whole arm from under the sleeve's torn edge to the gauntlet, which stays on over it
  { const S0 = R.f.S, w0 = R.f.W, at = (t, o = 0) => { const l = Math.hypot(w0[0] - S0[0], w0[1] - S0[1]), u = [(w0[0] - S0[0]) / l, (w0[1] - S0[1]) / l]; return [S0[0] + u[0] * l * t - u[1] * o, S0[1] + u[1] * l * t + u[0] * o]; };
    AR.barkTube(C, at(0.22), at(0.84), [48, 54, 57, 55, 50, 42], { rows: 6, seed: 11, col: '#8a6e4e', salve: '#7c8a4c', lite: '#f0d8ac', len: [0.24, 0.44] });
    const q = [at(0.2, -45), at(0.3, -48), at(0.36, -50), at(0.31, -34), at(0.39, -22), at(0.33, -8), at(0.4, 6), at(0.33, 18), at(0.38, 32), at(0.33, 44), at(0.29, 50), at(0.2, 46)], d = Z.PL(q); void d; void q;
    M.gloveOut(C, R.f.E, w0, { hand: 'fist', k: scale, cut: 0.62, lit: { dx: 3, dy: 3, rim: '#e8dcb0' } }); }
  // the cleaver: a broad blade, a hole near its corner, wood scales pinned on the tang
  { const bl = smooth([[-66, -58, 1], [40, -62], [62, -54], [66, -36], [64, 10], [-62, 12], [-70, -10]].map(q => Q(q[0], q[1])), true, 0.15), id = 'cv' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(Q(0, -60)[0])}" y1="${f(Q(0, -60)[1])}" x2="${f(Q(0, 12)[0])}" y2="${f(Q(0, 12)[1])}"><stop offset="0" stop-color="#3c3a3a"/><stop offset="0.66" stop-color="#6a6662"/><stop offset="0.76" stop-color="#d8d2c6"/><stop offset="1" stop-color="#f4eee0"/></linearGradient>`);
    const hq = smooth([Q(60, -52), Q(110, -47), Q(170, -45), Q(236, -48), Q(246, -36), Q(238, -19), Q(170, -17), Q(110, -22), Q(62, -26)], true, 0.5); C.raw(`<path d="${hq}" fill="#6a4426" stroke="${INK}" stroke-width="5"/><path d="M${Q(70, -46).map(f)}L${Q(232, -42).map(f)}" stroke="#c89460" stroke-width="3.4" opacity="0.8" stroke-linecap="round"/>`); for (const x of [84, 128]) C.raw(`<circle cx="${f(Q(x, -36)[0])}" cy="${f(Q(x, -36)[1])}" r="4.6" fill="#b8a888" stroke="${INK}" stroke-width="2"/>`);
    C.raw(`<path d="${bl}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${Q(-60, -53).map(f)}L${Q(38, -57).map(f)}" stroke="#e8e2d4" stroke-width="3" opacity="0.7"/><path d="M${Q(-62, -12).map(f)}L${Q(62, -14).map(f)}" stroke="#4a4844" stroke-width="2" opacity="0.6"/><circle cx="${f(Q(-46, -40)[0])}" cy="${f(Q(-46, -40)[1])}" r="7" fill="#1c1a18" stroke="${INK}" stroke-width="2.4"/>`);
    // the bark has closed on it: its ridges, pushed up by the blow, lap over the whole buried edge, a dark cut under the steel, one long splinter levered up at the heel
    C.raw(`<path d="${smooth([[-76, 9], [-30, 6], [20, 8], [72, 6]].map(q => Q(...q)), false)}" stroke="#0c0704" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    { const p = Q(74, 12), t = (-42 + ca) * Math.PI / 180, e = [p[0] + Math.cos(t) * 34, p[1] + Math.sin(t) * 34]; C.raw(`<path d="${poly([[p[0] - 6, p[1] - 4], e, [p[0] + 5, p[1] + 7]])}" fill="#d8b480" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`); }
    // broken bark standing up along the blade: unlike splinters, no row
    for (const [x, a0, l, w] of [[-84, 214, 30, 9], [-52, 250, 17, 8], [-18, 290, 13, 7], [22, 262, 15, 8]]) AR.splinter(C, Q(x, 14), a0 + ca, l, w, { seed: x + 90, col: '#8a6438' }); }
  { const FM = Z.foe(C, [962, 1030], 960, { k: 1.18, face: -1, bend: [0, 0, 4, -4, -20], head: 4, L: [560, 120], lit: '#e0d8b8', glow: 0.24, seed: 6, shadow: false, armF: [[1098, 470], [1066, 616], { hand: null }] }), g = [hd[0] + 4, hd[1] + 2]; A5.foeArm(C, FM, FM.at(24.4, 0.05), [876, 330], [g[0] + 12, g[1] + 14], 1.1, { hand: null }); PV.gripFist(C, g, [-cd[0], -cd[1]], 1.16, { col: FM.col, rim: FM.rim, op: 0.95 }); }
  for (const [dx, dy, a2, k] of [[-92, -46, 30, 1.4], [-60, -92, -40, 1.0], [-118, -14, 80, 0.9], [100, 34, 10, 0.8], [-20, -104, 20, 0.8]]) P.at(C, Q(dx, dy), a2, k, C2 => { C2.cel(poly([[-11, -5], [2, -9], [12, -2], [7, 6], [-9, 5]]), '#5c4b3a', { w: 2, hatch: 0.25, tone: 0.1, rough: false }); C2.raw('<path d="M-9,5L7,6L12,-2L3,1Z" fill="#d8b98a" stroke="#140a06" stroke-width="1.2"/>'); });
  // a twig has broken out of the bark under the elbow, two oak leaves on it
  P.at(C, [el[0] - 30, el[1] + 30], 104, 1.5, C2 => { C2.line('M0,0Q16,-6 34,0', { w: 3, col: '#3a2a1a' }); for (const [x, y, a2] of [[20, -3, -58], [34, 0, 14]]) { const ar = a2 * Math.PI / 180, tip = [x + 26 * Math.cos(ar), y + 26 * Math.sin(ar)], nm = [-Math.sin(ar) * 7, Math.cos(ar) * 7], md = [x + 13 * Math.cos(ar), y + 13 * Math.sin(ar)]; C2.cel(smooth([[x, y], [md[0] + nm[0] - 3, md[1] + nm[1]], [md[0] + nm[0] * 0.6 + 4, md[1] + nm[1] * 0.6], tip, [md[0] - nm[0] * 0.6 + 4, md[1] - nm[1] * 0.6], [md[0] - nm[0] - 3, md[1] - nm[1]]], true, 0.7), '#5d7d3a', { w: 1.6, tone: 0.15, hatch: 0, rough: false }); C2.line(`M${f(x)},${f(y)}L${f(tip[0])},${f(tip[1])}`, { w: 0.9, col: '#2c3c1a' }); } });
  return C.svg();
};
