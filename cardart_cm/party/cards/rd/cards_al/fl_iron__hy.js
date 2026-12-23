'use strict';
// Ironbark Tincture. Chain: seen close, the alchemist has drunk the dark tincture of oak bark steeped in iron water
// (the emptied vial tipped in his near fist at the bottom of the frame, the dregs still in it) -> bark has sheathed his
// far forearm and crept up the arm: long ridged plates, deep furrows, lichen, a twig in leaf -> he has thrown that
// forearm up as a guard -> a foe's cleaver has bitten into the bark and stopped there: chips fly, no blood (6 Block).
// Anchors: the bark's outline is the forearm's own measured polygon (the hull of the rig bone's drawn points), grown a
// little; the cleaver's edge is on the bark's foe-side edge; the foe is placed FROM the cleaver's haft (its hand on it).
// Layers: foe -> the alchemist -> bark on the upper arm -> bark on the forearm -> his far fist -> the cleaver, bitten in
// -> the bark's lip over the blade's buried edge -> chips, sparks -> the vial -> his near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), M = require('../parts_al4'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_iron', { land: [620, 220] });
  P.inkDefs(C);
  // a timber yard at the end of a wet day: the stacked oak he had his bark from
  M.lay(C, () => require('../parts_bm').woodYard(C, { seed: 9, gy: 452 }), { flip: true, wash: ['#1c2a34', 0.42], pool: [560, 250, 420, '#e8dcb0', 0.22], dim: 0.6 });
  const scale = 1.62, o = { at: [236, 626], scale, rot: 2 }, vb = 100, vd = [Math.cos(vb * Math.PI / 180), Math.sin(vb * Math.PI / 180)];
  // the guard: elbow forward, the forearm standing up in front of him, bark from the shoulder to the wrist; the near fist closed on the emptied vial's neck
  const R = M.man(C, { head: -4, torso: -4 }, o, {
    f: { to: [664, 318], fore: [0.8, 1], elbow: 1, front: true, bare: M.ironbark({}), cut: 0.74 },
    n: { to: [214, 474], grip: vb + 180, held: (C2, x) => vial(C2, x.fist) } }), el = R.f.E, wr = R.f.W;
  const fu = [(wr[0] - el[0]) / Math.hypot(wr[0] - el[0], wr[1] - el[1]), (wr[1] - el[1]) / Math.hypot(wr[0] - el[0], wr[1] - el[1])], fn0 = [-fu[1], fu[0]], nR = fn0[0] > 0 ? fn0 : [-fn0[0], -fn0[1]];
  const ca = -11, cd = [Math.cos(ca * Math.PI / 180), Math.sin(ca * Math.PI / 180)], dn = [-cd[1], cd[0]], hit = [el[0] + (wr[0] - el[0]) * 0.34, el[1] + (wr[1] - el[1]) * 0.34 - 34], Q = (x, y) => [hit[0] + cd[0] * x + dn[0] * y, hit[1] + cd[1] * x + dn[1] * y];   // on the bark's upper side; Q: along the blade, down its edge
  const vial = (C2, q) => A.phial(C2, [q[0] - vd[0] * 40, q[1] - vd[1] * 40], vb - 90, 1.5, { liq: '#2c1a0c', level: q[1] + 88, tint: '#d8d2b8' });
  // the cleaver has come straight down on it: its whole long edge in the bark, its handle running on to the foe's fist; the foe placed from that fist
  const hd = Q(196, -30);
  R.put();
  // the cleaver: a broad blade, a hole near its corner, wood scales pinned on the tang
  { const bl = smooth([[-66, -58, 1], [40, -62], [62, -54], [66, -36], [64, 10], [-62, 12], [-70, -10]].map(q => Q(q[0], q[1])), true, 0.15), id = 'cv' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(Q(0, -60)[0])}" y1="${f(Q(0, -60)[1])}" x2="${f(Q(0, 12)[0])}" y2="${f(Q(0, 12)[1])}"><stop offset="0" stop-color="#5c5a58"/><stop offset="0.6" stop-color="#8e8a84"/><stop offset="0.74" stop-color="#d8d2c6"/><stop offset="1" stop-color="#f4eee0"/></linearGradient>`);
    const hq = smooth([Q(60, -52), Q(110, -47), Q(170, -45), Q(236, -48), Q(246, -36), Q(238, -19), Q(170, -17), Q(110, -22), Q(62, -26)], true, 0.5); C.raw(`<path d="${hq}" fill="#6a4426" stroke="${INK}" stroke-width="5"/><path d="M${Q(70, -46).map(f)}L${Q(232, -42).map(f)}" stroke="#c89460" stroke-width="3.4" opacity="0.8" stroke-linecap="round"/>`); for (const x of [84, 128]) C.raw(`<circle cx="${f(Q(x, -36)[0])}" cy="${f(Q(x, -36)[1])}" r="4.6" fill="#b8a888" stroke="${INK}" stroke-width="2"/>`);
    C.raw(`<path d="${bl}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${Q(-60, -53).map(f)}L${Q(38, -57).map(f)}" stroke="#e8e2d4" stroke-width="3" opacity="0.7"/><path d="M${Q(-62, -12).map(f)}L${Q(62, -14).map(f)}" stroke="#4a4844" stroke-width="2" opacity="0.6"/><circle cx="${f(Q(-46, -40)[0])}" cy="${f(Q(-46, -40)[1])}" r="7" fill="#1c1a18" stroke="${INK}" stroke-width="2.4"/>`);
    // the bark has closed on it: its ridges, pushed up by the blow, lap over the whole buried edge, a dark cut under the steel, one long splinter levered up at the heel
    C.raw(`<path d="${smooth([[-76, 9], [-30, 6], [20, 8], [72, 6]].map(q => Q(...q)), false)}" stroke="#0c0704" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    { const p = Q(74, 12), t = (-42 + ca) * Math.PI / 180, e = [p[0] + Math.cos(t) * 34, p[1] + Math.sin(t) * 34]; C.raw(`<path d="${poly([[p[0] - 6, p[1] - 4], e, [p[0] + 5, p[1] + 7]])}" fill="#d8b480" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`); }
    for (const [x, y, l, h2, t, c] of [[-70, 15, 27, 8, 3, '#6a4e34'], [-34, 13, 25, 8, -4, '#7c5f40'], [4, 15, 28, 9, 2, '#644a30'], [40, 13, 23, 7.5, -5, '#7a5c3e'], [70, 16, 20, 7, 4, '#6a4e34']]) { const e = t / 57.3, R2 = (a, b) => Q(x + a * l * Math.cos(e) - b * h2 * Math.sin(e), y + a * l * Math.sin(e) + b * h2 * Math.cos(e)), d = smooth([[...R2(-1, 0.2), 1], R2(-0.5, -0.75), R2(0.1, -0.95), R2(0.65, -0.6), [...R2(1, 0), 1], R2(0.5, 0.8), R2(-0.3, 0.95)], true, 0.9); C.raw(`<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M${R2(-0.6, -0.4).map(f)}Q${R2(0, -0.66).map(f)} ${R2(0.6, -0.3).map(f)}" stroke="#c89c68" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.38"/>`); } }
  hy.foeAt(C, 'hack', 'hand', hd, { h: 690, feet: 790, fit: true, F: [[-112, -440], [-176, -510]], weapon: 'none', hand: 'grip' });
  for (const [dx, dy, a2, k] of [[-92, -46, 30, 1.4], [-60, -92, -40, 1.0], [-118, -14, 80, 0.9], [100, 34, 10, 0.8], [-20, -104, 20, 0.8]]) P.at(C, Q(dx, dy), a2, k, C2 => { C2.cel(poly([[-11, -5], [2, -9], [12, -2], [7, 6], [-9, 5]]), '#5c4b3a', { w: 2, hatch: 0.25, tone: 0.1, rough: false }); C2.raw('<path d="M-9,5L7,6L12,-2L3,1Z" fill="#d8b98a" stroke="#140a06" stroke-width="1.2"/>'); });
  // a twig has broken out of the bark under the elbow, two oak leaves on it
  P.at(C, [el[0] - 30, el[1] + 30], 104, 1.5, C2 => { C2.line('M0,0Q16,-6 34,0', { w: 3, col: '#3a2a1a' }); for (const [x, y, a2] of [[20, -3, -58], [34, 0, 14]]) { const ar = a2 * Math.PI / 180, tip = [x + 26 * Math.cos(ar), y + 26 * Math.sin(ar)], nm = [-Math.sin(ar) * 7, Math.cos(ar) * 7], md = [x + 13 * Math.cos(ar), y + 13 * Math.sin(ar)]; C2.cel(smooth([[x, y], [md[0] + nm[0] - 3, md[1] + nm[1]], [md[0] + nm[0] * 0.6 + 4, md[1] + nm[1] * 0.6], tip, [md[0] - nm[0] * 0.6 + 4, md[1] - nm[1] * 0.6], [md[0] - nm[0] - 3, md[1] - nm[1]]], true, 0.7), '#5d7d3a', { w: 1.6, tone: 0.15, hatch: 0, rough: false }); C2.line(`M${f(x)},${f(y)}L${f(tip[0])},${f(tip[1])}`, { w: 0.9, col: '#2c3c1a' }); } });
  return C.svg();
};
