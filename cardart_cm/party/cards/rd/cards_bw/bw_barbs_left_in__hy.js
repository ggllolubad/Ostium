'use strict';
// Wrench (helper D, 2026-12-22, second version). A path among willows, late gold light. The foe had closed with him and his barbed forearm went into its shoulder -> he wrenches the arm up and back out of it: the cloak comes with the barbs, dragged out in long folds -> one barb is snapping between them, two have broken off already and stay in.
// Anchor: the snapping barb. He is at the right. Layers: path -> foe -> its dragged cloth -> him -> barbs, their points through the cloth -> the snapping one -> broken ones in the shoulder, blood.
const K = require('../r2kit'), V = require('../parts_lvb'), VB = V, PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbs_left_in', { land: [560, 270] }), L = [600, 120], lit = '#f4e4a8'; F2.quietly(C, () => Z.willowPath(C, { v: [470, 292], soft: 1.6, trees: [[-2.6, 322, 3], [2.5, 318, 4], [2.6, 352, 8]] }), /#3c4c30|stroke="(#2c4438|#ffffff)"[^>]*opacity="0.6"/);
  const M = Y.foe(C, [[262, 700], [262, 590], [268, 480], [256, 384], [238, 338]], 1.14, 1, { L, lit, eyes: 'wide', seed: 6, head: -14, rimW: 4.4 });
  M.cleaver([206, 446], [106, 520], [62, 430], -128, -1, 0.9);
  const R = W.him(C, { torso: -6, head: 8 }, { at: [812, 370], scale: 1.0, mirror: true, feet: { n: [956, 584], f: [716, 590] }, lit: { rim: '#ffecb0' } }, { n: { to: [560, 142], len: 1.75, thick: 1.2, bend: 1, grip: 0 }, f: { to: [1002, 316], len: 1.5, bend: -1, mace: true, grip: 78, maxBend: 100 } });
  R.shadow(608); V.calm(C, () => R.draw()); V.still(C, () => R.farArm()); Z.ironHead(C, R, 'f', 100); V.still(C, () => R.draw({ far: false }));
  const e = R.el_n, w = R.wr_n, La = Math.hypot(w[0] - e[0], w[1] - e[1]), v = [(w[0] - e[0]) / La, (w[1] - e[1]) / La], n = v[0] < 0 ? [v[1], -v[0]] : [-v[1], v[0]], Q = (t, y) => [e[0] + v[0] * La * t + n[0] * y, e[1] + v[1] * La * t + n[1] * y], an = Math.atan2(n[1], n[0]) / Z.D2 + 14, tip = (t, l) => { const q = Q(t, 24), u = Z.dir(an); return [q[0] + u[0] * l, q[1] + u[1] * l]; };
  Z.body(C, Z.PL([Q(0.12, -4), Q(0.92, -4), Q(0.92, 26), Q(0.12, 26)]), { col: '#6c7076', dark: '#17181c', lite: lit, w: 5, r: 7 }); for (const t of [0.18, 0.36, 0.68, 0.88]) PV.rivet(C, Q(t, 3), 4, '#b8b4a8');
  for (const [t, l] of [[0.86, 116], [0.5, 120]]) W.ironSpike(C, Q(t, 22), an, l, 13, { lx: -1, lit: '#fff4d0' });
  // the cloth: one wide sheet of the cloak, torn out of its shoulder, spitted on the two barbs that still hold; their points come out through it
  // its own second arm, thrown out below the strip, the hand open
  M.arm([316, 508], [424, 566], [510, 486], 'open'); VB.rent(C, M, [318, 470], 40, 60, { seed: 5, a: -14 });
  { const U = Z.dir(an), V = Q(1, 0), Vv = [V[0] - Q(0, 0)[0], V[1] - Q(0, 0)[1]], vl = Math.hypot(...Vv), v1 = [Vv[0] / vl, Vv[1] / vl], hole = (t, x) => { const q = Q(t, 22); return [q[0] + U[0] * x, q[1] + U[1] * x]; }, h1 = hole(0.86, 56), h2 = hole(0.5, 58), a1 = [h1[0] + v1[0] * 40 - U[0] * 22, h1[1] + v1[1] * 40 - U[1] * 22], b1 = [h2[0] - v1[0] * 36 - U[0] * 20, h2[1] - v1[1] * 36 - U[1] * 20];
    const mid = [(h1[0] + h2[0]) / 2 - U[0] * 20, (h1[1] + h2[1]) / 2 - U[1] * 20]; void a1; void b1; F2.clothStrip(C, M, [318, 440], mid, { w2: Math.hypot(h1[0] - h2[0], h1[1] - h2[1]) + 44, seed: 4 });
    for (const [t, x, l] of [[0.86, 56, 116], [0.5, 58, 120]]) { const p = hole(t, x), nn = [-U[1], U[0]], tp = hole(t, l); C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="11" ry="7" transform="rotate(${an + 90} ${p[0]} ${p[1]})" fill="#050302" stroke="${M.rim}" stroke-width="2.6"/>`); F3.clip(C, F3.PL([[p[0] + nn[0] * 30, p[1] + nn[1] * 30], [p[0] - nn[0] * 30, p[1] - nn[1] * 30], [tp[0] - nn[0] * 30 + U[0] * 20, tp[1] - nn[1] * 30 + U[1] * 20], [tp[0] + nn[0] * 30 + U[0] * 20, tp[1] + nn[1] * 30 + U[1] * 20]]), () => W.ironSpike(C, Q(t, 22), an, l, 13, { lx: -1, lit: '#fff4d0', wet: 0.18 })); } }
  // the third has snapped: a jagged stump on the plate, its point spinning away
  Z.brokenBarb(C, Q(0.2, 22), an, 32, 108, 14, { piece: false });
  F2.barbTip(C, [690, 292], [650, 350], 9); for (const q of [[[660, 256], [672, 250], [676, 258], [664, 266]], [[640, 276], [646, 268], [651, 281], [645, 290]], [[694, 262], [708, 266], [700, 271]]]) F2.body(C, F2.PL(q), { col: '#9aa0a4', dark: '#24262c', lite: '#fff4d0', w: 2.6, r: 3 });
  // two more stay where they went in
  for (const [b, p, s] of [[[372, 388], [322, 444], 3], [[392, 470], [330, 498], 5]]) { PV.bleed(C, [p[0] - 2, p[1] + 8], 58, 5.6, s); F3.stuckBarb(C, M, b, p, 14); }
  return C.svg();
};
