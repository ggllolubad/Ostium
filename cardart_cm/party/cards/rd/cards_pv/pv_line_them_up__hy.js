'use strict';
// Line Them Up (repair 2026-12-21). A stubble field at harvest. The hunter, far right, down on one knee, looses -> one flat line goes
// through the first foe, through the second -> and into the breast of the third.
// 3D: the row comes toward us from right to left, each a little nearer and larger; the bolt's line falls gently the same way.
// Layers: sky, stooks, stubble -> him, bow -> foe 1 -> foe 2 -> foe 3 -> line, wounds, bolt.
// 2026-12-22: the Billman and his bill taken out, the bolt and its line made thick, all drawn a size larger.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_line_them_up', { land: [620, 240] }), s = 0.6, lit = '#ffe0a0', LT = [560, 40];
  A.stubble(C, { seed: 6 }); const n0 = C.body.length;
  const o = { at: [968, 450], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 3, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 };
  const R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] - 14 * s, hj[1] - 20 * s], deg: 174, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.25 };
  A.log('pv_line_them_up', `shin ${Math.max(...R0.pts('shin_n').map(p => p[1])).toFixed(0)}`);
  for (const q of ['foot_f', 'foot_n']) { const a = R0.J(q); C.raw(`<ellipse cx="${f(a[0] - 8)}" cy="${f(a[1] + 14)}" rx="38" ry="6" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  const X = A.bowman(C, Q, o, b3), m0 = X.muzzle, u = Q.B.dir, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const mk = (sp, k, ex) => Object.assign({ spine: sp, k, face: 1, L: LT, lit, eyes: 'wide', glow: 0.24, rimW: 3 }, ex);
  const F1 = mk([[672, 526], [664, 464], [648, 400], [634, 338], [638, 298]], 0.56, { seed: 3, head: 10, far: { el: [704, 396], wr: [730, 442], hand: 'open' } });
  const F2 = mk([[518, 540], [510, 472], [494, 402], [476, 336], [468, 296]], 0.59, { seed: 7, head: -6, far: { el: [532, 304], wr: [556, 246], hand: 'open' } });
  const F3 = mk([[372, 560], [362, 484], [346, 410], [320, 342], [294, 300]], 0.63, { seed: 12, head: 8, near: { el: [352, 446], wr: [408, 462], hand: 'open' } });
  A.log('pv_line_them_up', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} m ${m0.map(Math.round)} at330 ${P1(m0[0] - 330).map(Math.round)}`);
  const X1 = A.crossings(A.cloakAt(C, F1).outline, m0, u), X2 = A.crossings(A.cloakAt(C, F2).outline, m0, u), X3 = A.crossings(A.cloakAt(C, F3).outline, m0, u), last = q => q[q.length - 1];
  A.streak(C, P1(6), P1(X1[0] - 4), 30, { lines: 4, op: 1, col: '#fff6dc' });
  const ln = (a, b) => C.raw(`<path d="M${P1(a).map(f)}L${P1(b).map(f)}" stroke="#fff6dc" stroke-width="30" opacity="0.45" filter="url(#soft)"/><path d="M${P1(a).map(f)}L${P1(b).map(f)}" stroke="#fff8e4" stroke-width="12" stroke-linecap="round"/>`); ln(8, X1[0] + 28);
  A.cloak(C, F1); A.cloak(C, F2);
  A.cloak(C, F3);
  for (const [i, q] of [[0, X1], [1, X2]]) { const e = P1(q[0] + 34), z = P1(last(q) - 6), n = i ? X3 : X2; A.tear(C, z, u, 24, { n: 4, seed: i + 2, lit: '#d8c080' }); ln(last(q) + 2, n[0] + (i ? -96 : 28)); A.pierce(C, e, u, 0.74, { runs: [[0, 80], [8, 44]], lit, seed: 5 + i }); for (const [d, dy, k] of [[16, 10, 3.6], [34, -7, 3], [52, 12, 2.6]]) P.bloodDrop(C, [z[0] + u[0] * d, z[1] + dy], k); }
  const h3 = P1(X3[0] + 34); A.pierce(C, h3, u, 0.8, { runs: [[0, 86], [-8, 40]], lit, seed: 9 }); A.bolt(C, P1(X3[0] + 68), u, 176, { w: 17, head: 'heavy', keep: [35, 182], vane: ['#fff0cc', '#d8b888'] });
  { const q = C.body.splice(n0); C.body.push('<g transform="translate(560,566) scale(1.12) translate(-650,-560)">', ...q, '</g>'); }
  return C.svg();
};
