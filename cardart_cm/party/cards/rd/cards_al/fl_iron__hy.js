'use strict';
// Ironbark Tincture. Chain: seen close, the alchemist has drunk the dark tincture of oak bark steeped in iron water
// (the emptied vial tipped in his near fist at the bottom of the frame, the dregs still in it) -> bark has sheathed his
// far forearm and crept up the arm: long ridged plates, deep furrows, lichen, a twig in leaf -> he has thrown that
// forearm up as a guard -> a foe's cleaver has bitten into the bark and stopped there: chips fly, no blood (6 Block).
// Anchors: the bark's outline is the forearm's own measured polygon (the hull of the rig bone's drawn points), grown a
// little; the cleaver's edge is on the bark's foe-side edge; the foe is placed FROM the cleaver's haft (its hand on it).
// Layers: foe -> the alchemist -> bark on the upper arm -> bark on the forearm -> his far fist -> the cleaver, bitten in
// -> the bark's lip over the blade's buried edge -> chips, sparks -> the vial -> his near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_iron', { land: [620, 220] });
  P.inkDefs(C);
  const scale = 1.62, at = [236, 626], base = { head: -4, torso: -4, upperarm_n: 10, forearm_n: -18 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_f');
  // the guard: elbow forward, the forearm standing up in front of him
  const bf = A.reach(C, base, 'f', [sh[0] + 196, sh[1] - 176], o, { ua: [-40, 110, 3], fa: [-60, 120, 3], score: R2 => Math.abs(R2.J('forearm_f')[0] - R2.J('hand_f')[0]) * 0.5 });
  const R = A.hero(C, bf.pose, o), el = R.J('forearm_f'), wr = R.J('hand_f');
  const fu = [(wr[0] - el[0]) / Math.hypot(wr[0] - el[0], wr[1] - el[1]), (wr[1] - el[1]) / Math.hypot(wr[0] - el[0], wr[1] - el[1])], fn0 = [-fu[1], fu[0]], nR = fn0[0] > 0 ? fn0 : [-fn0[0], -fn0[1]];
  const halfR = Math.max(...R.pts('forearm_f').map(q => (q[0] - el[0]) * nR[0] + (q[1] - el[1]) * nR[1])) + 6;
  const hit = [el[0] + (wr[0] - el[0]) * 0.5 + nR[0] * halfR, el[1] + (wr[1] - el[1]) * 0.5 + nR[1] * halfR];   // on the bark's foe-side edge
  // the cleaver, its edge in the bark; the foe placed from its haft
  const ca = 14, cs = 1.2, cd = [Math.cos(ca * Math.PI / 180), Math.sin(ca * Math.PI / 180)], bite = [hit[0] - nR[0] * 12, hit[1] - nR[1] * 12];
  const F = hy.foeAt(C, 'hack', 'hand', [bite[0] + cd[0] * 168 * cs, bite[1] + cd[1] * 168 * cs], { h: 720, feet: 760, fit: true, F: [[-100, -470], [-170, -440]], weapon: 'none', hand: 'grip' });
  R.put();
  A.barkSheath(C, R, 'upperarm_f', 'upperarm_f', 'forearm_f', { grow: 5, lichen: 4 });
  const B = A.barkSheath(C, R, 'forearm_f', 'forearm_f', 'hand_f', { grow: 9, lichen: 6 });
  R.over(['hand_f']);
  // a twig has broken out of the bark below the elbow, two oak leaves on it
  P.at(C, [el[0] - nR[0] * (halfR - 4), el[1] - nR[1] * (halfR - 4) + 8], 150, 1.5, C2 => { C2.line('M0,0Q16,-6 34,0', { w: 3, col: '#3a2a1a' });
    for (const [x, y, a2] of [[20, -3, -58], [34, 0, 14]]) { const ar = a2 * Math.PI / 180, tip = [x + 26 * Math.cos(ar), y + 26 * Math.sin(ar)], nm = [-Math.sin(ar) * 7, Math.cos(ar) * 7], md = [x + 13 * Math.cos(ar), y + 13 * Math.sin(ar)];
      C2.cel(smooth([[x, y], [md[0] + nm[0] - 3, md[1] + nm[1]], [md[0] + nm[0] * 0.6 + 4, md[1] + nm[1] * 0.6], tip, [md[0] - nm[0] * 0.6 + 4, md[1] - nm[1] * 0.6], [md[0] - nm[0] - 3, md[1] - nm[1]]], true, 0.7), '#5d7d3a', { w: 1.6, tone: 0.15, hatch: 0, rough: false }); C2.line(`M${f(x)},${f(y)}L${f(tip[0])},${f(tip[1])}`, { w: 0.9, col: '#2c3c1a' }); } });
  // the cleaver bitten into the bark, and the bark's split lip over its buried edge
  P.cleaver(C, bite, ca, cs);
  C.raw(`<path d="${smooth([[hit[0] - nR[0] * 2 - fu[0] * 34, hit[1] - nR[1] * 2 - fu[1] * 34], [hit[0] + nR[0] * 9 - fu[0] * 16, hit[1] + nR[1] * 9 - fu[1] * 16], [hit[0] + nR[0] * 5, hit[1] + nR[1] * 5], [hit[0] + nR[0] * 10 + fu[0] * 18, hit[1] + nR[1] * 10 + fu[1] * 18], [hit[0] - nR[0] * 2 + fu[0] * 36, hit[1] - nR[1] * 2 + fu[1] * 36], [hit[0] - nR[0] * 14, hit[1] - nR[1] * 14]], true, 0.5)}" fill="#4a3d31" stroke="${INK}" stroke-width="2.4"/><path d="M${f(hit[0] - nR[0] * 6 - fu[0] * 20)},${f(hit[1] - nR[1] * 6 - fu[1] * 20)}L${f(hit[0] - nR[0] * 6 + fu[0] * 22)},${f(hit[1] - nR[1] * 6 + fu[1] * 22)}" stroke="#e8d2a8" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`);
  // chips of bark thrown from the cut (pale inner wood on their broken face), and a few sparks off the iron in it
  for (const [dx, dy, a2, k] of [[30, -70, 30, 1.5], [78, -34, -40, 1.1], [-8, -112, 80, 0.9], [60, 44, 10, 0.8]]) P.at(C, [hit[0] + dx, hit[1] + dy], a2, k, C2 => { C2.cel(poly([[-11, -5], [2, -9], [12, -2], [7, 6], [-9, 5]]), '#5c4b3a', { w: 2, hatch: 0.25, tone: 0.1, rough: false }); C2.raw('<path d="M-9,5L7,6L12,-2L3,1Z" fill="#d8b98a" stroke="#140a06" stroke-width="1.2"/>'); });
  for (let i = 0; i < 7; i++) { const a2 = -Math.PI * (0.08 + C.r() * 0.6), d = 26 + C.r() * 60; C.line(`M${f(hit[0] + Math.cos(a2) * d * 0.35)},${f(hit[1] + Math.sin(a2) * d * 0.35)}L${f(hit[0] + Math.cos(a2) * d)},${f(hit[1] + Math.sin(a2) * d)}`, { w: 1.6 + C.r() * 1.4, col: '#ffe2a0', op: 0.9 }); }
  // the emptied vial tipped in his near fist, the dregs of the tincture lying in its low side, a last drop at its lip
  const nf = R.fist('n'), va = 112, vk = 1.5, vm = [nf[0] + 104, nf[1] + 30];
  A.phial(C, vm, va, vk, { liq: '#2c1a0c', level: vm[1] - 20, tint: '#d8d2b8' });
  R.over(['hand_n']);
  A.bead(C, [vm[0] + 6, vm[1] + 20], 4, [0.2, 1], { body: '#2c1a0c', core: '#d8b890', shade: '#000' });
  return C.svg();
};
