'use strict';
// Volley (repairs 2026-12-21, 2026-12-22: both arms drawn whole). On a palisade's fighting platform in blue dusk: a rack of ready bows stands behind him, spanned and
// loaded, nose up, on pegs along the stakes -> the bow in his far hand has just loosed -> without looking round his near hand is on
// the stock of the next -> and the bolts go out one behind the other along one line into the foe at the end of it.
// 3D: he faces left; the rack stands at the right against the stakes, a pace behind him; the line is the loosed bow's own.
// Layers: sky, stakes, planks -> rack, three bows -> foe -> him, loosed bow -> near fist on the next bow -> streak, bolts.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, T9 = require('../parts_pvt'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_volley', { land: [360, 260] }), s = 0.72, lit = '#c8d4e8';
  A.palisade(C, { seed: 5 });
  // the rack: two posts, two rails; bows stand in it nose up, seen square on
  const up = (x, y, st, k = 0.62) => { const X = G.bow(C, { butt: [x, y], dir: [0.02, -1] }, { s: k, fat: 1.1, state: st, cant: 84, span: 0.94, vane: '#f0e4c0', head: 'heavy', boltW: 13 }); X.back(); X.front(); return X; };
  const wood = { base: '#5a5048', dark: '#1a1614', lite: '#8e8276', edge: '#c8ccd4' };
  A.fbar(C, [[640, 300], [1112, 298]], 24, { pal: wood, t: 7, grain: 5, seed: 3 }); A.fbar(C, [[640, 424], [1112, 422]], 30, { pal: wood, t: 9, grain: 6, seed: 6 }); for (const x of [834, 974]) for (const y of [300, 423]) { A.rivet(C, [x - 6, y], 4, '#8a929c'); A.rivet(C, [x + 6, y], 4, '#8a929c'); }
  const n2 = up(904, 428, 'loaded', 0.57), n3 = up(1044, 428, 'loaded', 0.57);
  for (const x of [764, 904, 1044]) for (const d of [-17, 17]) A.fbar(C, [[x + d, 406], [x + d, 438]], 9, { pal: wood, t: 4, grain: 1, seed: x + d });
  const o = { at: [610, 382], scale: s, mirror: true, lit: { dx: 5, dy: 3, rim: lit } }, him = G.bowman(C, { torso: 2, head: 4, thigh_f: -18, shin_f: 10, thigh_n: 14, shin_n: 4 }, o, { deg: 9, cant: 42, span: 1.2 }), X = him.X, m0 = X.muzzle, u = X.u, P1 = d => [m0[0] + u[0] * d, m0[1] + u[1] * d], BB = G.BOLT(s);
  // two he has shot already, thrown down behind him
  for (const [b, th] of [[[1112, 508], 174], [[1006, 566], 186]]) { const Z = G.bow(C, { butt: b, dir: [-1, 0] }, { s: 0.6, span: 1.05, fat: 1.05, frame: V.floorFrame(th, 27) }), m = Z.P(3.4, 0, 0); G.soft(C, (b[0] + m[0]) / 2, (b[1] + m[1]) / 2 + 9, 112, 6, 0.9); for (const k of [-1, 1]) { const t = Z.tip(k); G.soft(C, (t[0] + m[0]) / 2 + 4, (t[1] + m[1]) / 2 + 9, 30, 6, 0.85); G.soft(C, t[0], t[1] + 5, 13, 4, 0.9); } V.withRaw(C, t => t.includes('#4c5258') ? '' : t, () => Z.back()); Z.front(); }
  const g = p => [166 + (p[0] - 134) * 1.25, 342 + (p[1] - 380) * 1.25], F = { spine: [[150, 592], [144, 510], [138, 430], [130, 352], [122, 304]].map(g), k: 0.85, face: 1, head: -4, L: [480, 100], lit, eyes: 'wide', glow: 0.24, seed: 9, far: { el: g([196, 330]), wr: g([220, 262]), hand: 'open' } }, X1 = A.crossings(A.cloakAt(C, F).outline, m0, u)[0];
  G.soft(C, 190, 606, 130, 12, 0.7); A.cloak(C, F); const stuck = L => { for (const [p, a, out, k] of L) Q6.stuck(C, p, a ? [Math.cos(a / 57.3), Math.sin(a / 57.3)] : u, { L: BB.L, out: BB.L * out, w: BB.w, k, head: 'iron', vane: ['#f4ead0', '#c8b48c'], runs: a ? [[0, 40, 3.8], [6, 22, 2.8]] : [[0, 56, 4], [-8, 30, 3]] }); }; stuck([[P1(X1 + 26), null, 0.6, 0.85]]);
  for (const d of [X1 - 62, X1 - 62 - BB.L - 34]) if (d > BB.L + 8) { A.streak(C, P1(d - BB.L - 40), P1(d - BB.L), 8, { lines: 2, op: 0.55, col: '#dfe8f4' }); A.bolt(C, P1(d), u, BB.L, { w: BB.w, head: 'iron', halo: 2, vane: ['#f4ead0', '#c8b48c'] }); }
  { const a = 160 / 57.3, v = [Math.cos(a), Math.sin(a)], p = [262, 352]; A.streak(C, [p[0] - v[0] * 150, p[1] - v[1] * 150], [p[0] - v[0] * BB.L, p[1] - v[1] * BB.L], 8, { lines: 2, op: 0.55, col: '#dfe8f4' }); A.bolt(C, p, v, BB.L, { w: BB.w, head: 'iron', halo: 2, vane: ['#f4ead0', '#c8b48c'] }); }
  { const c = { col: '#0c0a0b', rim: '#a4b0c2', op: 0.9, drop: 0 }; A.sleeve(C, g([96, 372]), g([146, 428]), g([192, 446]), 0.85, Object.assign({ hand: null }, c)); require('../parts_hx').steelCleaver(C, g([199, 454]), [0.5, 0.866], 1, 0.9, {}); A.gripFist(C, g([193, 444]), [0.5, 0.866], 0.85, c); } stuck([[[136, 400], 157, 0.68, 0.85]]);
  for (const q of ['foot_f', 'foot_n']) { const e = him.J(q); G.soft(C, e[0] - 8, e[1] + 16, 44, 7, 0.55); } him.put();
  return C.svg();
};
