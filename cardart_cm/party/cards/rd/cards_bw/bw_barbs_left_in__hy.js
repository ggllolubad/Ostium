'use strict';
// Wrench (helper D, 2026-12-22, second version). A path by a slow stream, late gold light. The foe had closed with him and his barbed forearm went into its shoulder -> he wrenches the arm up and back out of it: the cloak comes with the barbs, dragged out in long folds -> one barb is snapping between them, two have broken off already and stay in.
// Anchor: the snapping barb. He is at the right. Layers: path -> foe -> its dragged cloth -> him -> barbs, their points through the cloth -> the snapping one -> broken ones in the shoulder, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbs_left_in', { land: [560, 270] }), L = [600, 120], lit = '#f4e4a8'; Z.willowPath(C, { v: [470, 292], soft: 1.6, trees: [[-2.6, 322, 3], [2.5, 318, 4], [2.6, 352, 8]] });
  const M = Y.foe(C, [[262, 700], [262, 590], [268, 480], [256, 384], [238, 338]], 1.14, 1, { L, lit, eyes: 'wide', seed: 6, head: -14, rimW: 4.4 });
  M.cleaver([206, 446], [106, 520], [62, 430], -128, -1, 0.9);
  const R = W.him(C, { torso: -6, head: 8 }, { at: [812, 370], scale: 1.0, mirror: true, feet: { n: [956, 584], f: [716, 590] }, lit: { rim: '#ffecb0' } }, { n: { to: [560, 142], len: 1.75, thick: 1.2, bend: 1, grip: 0 }, f: { to: [944, 420], len: 1.5, bend: -1, mace: true, grip: 74, maxBend: 90 } });
  R.shadow(608); R.farArm(); Z.ironHead(C, R, 'f', 100); R.draw({ far: false });
  const e = R.el_n, w = R.wr_n, La = Math.hypot(w[0] - e[0], w[1] - e[1]), v = [(w[0] - e[0]) / La, (w[1] - e[1]) / La], n = v[0] < 0 ? [v[1], -v[0]] : [-v[1], v[0]], Q = (t, y) => [e[0] + v[0] * La * t + n[0] * y, e[1] + v[1] * La * t + n[1] * y], an = Math.atan2(n[1], n[0]) / Z.D2 + 14, tip = (t, l) => { const q = Q(t, 24), u = Z.dir(an); return [q[0] + u[0] * l, q[1] + u[1] * l]; };
  // the cloth, hung on the two barbs that still hold
  const T1 = tip(0.86, 58), T2 = tip(0.5, 62); Z.snagCloth(C, M, [322, 356], [372, 560], [T1, T2], { into: [300, 470], lw: 4.4, sag: 0.34 });
  R.top('n', ['fore', 'hand'], true); Z.body(C, Z.PL([Q(0.12, -4), Q(0.92, -4), Q(0.92, 26), Q(0.12, 26)]), { col: '#6c7076', dark: '#17181c', lite: lit, w: 5, r: 7 }); for (const t of [0.18, 0.36, 0.68, 0.88]) PV.rivet(C, Q(t, 3), 4, '#b8b4a8');
  for (const [t, l] of [[0.86, 92], [0.5, 96]]) W.ironSpike(C, Q(t, 22), an, l, 13, { lx: -1, lit: '#fff4d0', wet: 0.4 });
  const lip = p => C.raw(`<path d="${smooth([[p[0] - 17, p[1] - 2], [p[0] - 4, p[1] - 11], [p[0] + 15, p[1] - 5], [p[0] + 17, p[1] + 5], [p[0], p[1] + 2], [p[0] - 13, p[1] + 7]], true, 0.7)}" fill="${M.col}" stroke="${M.rim}" stroke-width="3"/>`); lip(T1); lip(T2);
  Z.brokenBarb(C, Q(0.22, 22), an, 40, 104, 14, { gap: 24 }); { const p = [Q(0.22, 22)[0] + Z.dir(an)[0] * 52, Q(0.22, 22)[1] + Z.dir(an)[1] * 52]; PV.halo(C, p, 40, 0.6, '#fff4d0'); for (const [x, y, z] of [[26, -10, 5], [38, 8, 3.6], [-30, 12, 4], [20, 24, 3]]) C.raw(`<path d="M${p[0] + x - z},${p[1] + y}L${p[0] + x},${p[1] + y - z}L${p[0] + x + z},${p[1] + y + z * 0.4}Z" fill="#f4f0e4" stroke="${INK}" stroke-width="2"/>`); }
  // broken off and left in
  for (const [p, a, l] of [[[352, 420], -46, 50], [[378, 496], -28, 58]]) { C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="13" ry="19" fill="#8c120e" stroke="${lit}" stroke-width="2.6" transform="rotate(${a} ${p[0]} ${p[1]})"/>`); Z.brokenBarb(C, p, a, l, 300, 11, { piece: false }); PV.bleed(C, [p[0], p[1] + 8], 62, 6.4, l); }
  return C.svg();
};
