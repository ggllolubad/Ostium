'use strict';
// Line Them Up (pv-b, 2026-12-22, new place). An open heath, a broken stone wall and thorns behind. Three armed foes come running at him in file, cleaver, axe and sword up -> down on one knee at the right he has waited until they covered one another, and looses -> one thick bolt goes through the first, through the second and stands in the breast of the third.
// 3D: the file comes from the left, the hindmost a little nearer and larger. Layers: heath -> him, bow -> foes, weapons -> line, wounds, bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), Y = require('../parts_x2'), Z = require('../parts_pv3'), G = require('../parts_pv4'), V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_line_them_up', { land: [620, 240] }), s = 0.6, lit = '#ffeccc', LT = [560, 40]; V.withRaw(C, t => /#2a2422|#e8d8b0/.test(t) && +(/M(-?[\d.]+)/.exec(t) || [0, 0])[1] > 840 ? '' : t, () => Z.openHeath(C)); const n0 = C.body.length;
  const o = { at: [990, 450], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, base = { torso: 3, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }, R0 = G.bowman(C, base, o, { deg: 7, cant: 40, span: 1.2 });
  for (const q of ['foot_f', 'foot_n']) { const a = R0.J(q); C.raw(`<ellipse cx="${f(a[0] - 8)}" cy="${f(a[1] + 14)}" rx="38" ry="6" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  C.raw('<path d="M872,352L930,340L968,350L966,410L936,398L905,384Z" fill="#2c2821"/>');   // the gap between stock and arms: his own shade, not a scrap of the far hills
  R0.put(); const X = R0.X, m0 = X.muzzle, u = X.u, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const mk = (sp, k, ex) => Object.assign({ spine: sp, k, face: 1, L: LT, lit, eyes: 'wide', glow: 0.16, rimW: 3, wind: 0.5 }, ex), F1 = mk([[584, 528], [596, 464], [614, 400], [640, 342], [660, 304]], 0.56, { seed: 3, head: -8 }), F2 = mk([[416, 542], [430, 474], [450, 406], [478, 344], [498, 304]], 0.59, { seed: 7, head: -2 }), F3 = mk([[246, 562], [262, 488], [284, 414], [314, 348], [334, 304]], 0.63, { seed: 12, head: 6 });
  const X1 = A.crossings(A.cloakAt(C, F1).outline, m0, u), X2 = A.crossings(A.cloakAt(C, F2).outline, m0, u), X3 = A.crossings(A.cloakAt(C, F3).outline, m0, u), last = q => q[q.length - 1];
  const ln = (a, b) => C.raw(`<path d="M${P1(a).map(f)}L${P1(b).map(f)}" stroke="#fff6dc" stroke-width="22" opacity="0.4" filter="url(#soft)"/><path d="M${P1(a).map(f)}L${P1(b).map(f)}" stroke="#fff8e4" stroke-width="5" stroke-linecap="round"/>`);
  A.streak(C, P1(6), P1(X1[0] - 4), 30, { lines: 4, op: 1, col: '#fff6dc' }); ln(8, X1[0] + 28);
  for (const [x, y, w] of [[590, 530, 74], [420, 544, 80], [250, 564, 88]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w * 1.15}" ry="13" fill="#000" opacity="0.75" filter="url(#soft)"/><ellipse cx="${x - 4}" cy="${y - 2}" rx="${w * 0.8}" ry="7" fill="#000" opacity="0.8"/>`);
  const go = (F, fn) => fn(Y.foe(C, F.spine, F.k, 1, F));
  go(F1, M => { M.cleaver([628, 346], [578, 322], [577, 256], -74, -1); M.arm([644, 376], [676, 430], [716, 420], 'open'); });
  go(F2, M => { M.axe([466, 348], [414, 316], [420, 238], -70, 66, 52, 1, 66); M.arm([484, 374], [530, 424], [574, 404], 'open'); });
  go(F3, M => { M.sword([300, 352], [240, 322], [232, 240], -72, 120, 8); M.arm([322, 382], [372, 436], [420, 414], 'open'); });
  A.grassFront(C, { seed: 8, edge: [[180, 578], [330, 574], [420, 552], [540, 548], [660, 540]], n: 130, h: 20, lit: '#d8cc98', dark: '#15170f' });
  for (const [i, q] of [[0, X1], [1, X2]]) { const e = P1(q[0] + 34), z = P1(last(q) - 6), n = i ? X3 : X2; A.tear(C, z, u, 24, { n: 4, seed: i + 2, lit: '#d8c080' }); if (!i) ln(last(q) + 2, n[0] + 4); G.bite(C, P1(q[0] + 12), u, 0.8, [[1, 80, 4.4], [-8, 40, 3]]); for (const [d, dy, k] of [[16, 10, 3.6], [34, -7, 3], [52, 12, 2.6]]) P.bloodDrop(C, [z[0] + u[0] * d, z[1] + dy], k); }
  G.bite(C, P1(X3[0] + 14), u, 0.86, [[1, 86, 4.6], [-9, 40, 3.2]]); A.bolt(C, P1(X3[0] + 58), u, 128, { w: 13, head: 'heavy', keep: [45, 134], vane: ['#fff0cc', '#d8b888'] });
  { const q = C.body.splice(n0); C.body.push('<g transform="translate(560,566) scale(1.12) translate(-624,-560)">', ...q, '</g>'); }
  return C.svg();
};
