'use strict';
// Volley (repair 2026-12-21). On a palisade's fighting platform in blue dusk: a rack of ready bows stands behind him, spanned and
// loaded, nose up, on pegs along the stakes -> the bow in his far hand has just loosed -> without looking round his near hand is on
// the stock of the next -> and the bolts go out one behind the other along one line into the foe at the end of it.
// 3D: he faces left; the rack stands at the right against the stakes, a pace behind him; the line is the loosed bow's own.
// Layers: sky, stakes, planks -> rack, three bows -> foe -> him, loosed bow -> near fist on the next bow -> streak, bolts.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_volley', { land: [360, 260] }), s = 0.72, lit = '#c8d4e8';
  A.palisade(C, { seed: 5 });
  // the rack: two posts, two rails; bows stand in it nose up, seen square on
  const up = (x, y, st, k = 0.62) => { const X = A.bow3(C, { butt: [x, y], dir: [0.02, -1] }, { s: k, state: st, cant: 86, span: 1.02, drop: 0, vane: '#f0e4c0', head: 'heavy', boltW: 13 }); X.back(); X.front(); return X; };
  const wood = { base: '#5a5048', dark: '#1a1614', lite: '#8e8276', edge: '#c8ccd4' };
  A.fbar(C, [[640, 300], [1112, 298]], 24, { pal: wood, t: 7, grain: 5, seed: 3 }); A.fbar(C, [[640, 424], [1112, 422]], 30, { pal: wood, t: 9, grain: 6, seed: 6 }); for (const x of [834, 974]) for (const y of [300, 423]) { A.rivet(C, [x - 6, y], 4, '#8a929c'); A.rivet(C, [x + 6, y], 4, '#8a929c'); }
  const n1 = up(764, 428, 'loaded', 0.57), n2 = up(904, 428, 'loaded', 0.57), n3 = up(1044, 428, 'loaded', 0.57);
  for (const x of [764, 904, 1044]) for (const d of [-17, 17]) A.fbar(C, [[x + d, 406], [x + d, 438]], 9, { pal: wood, t: 4, grain: 1, seed: x + d });
  const o = { at: [632, 382], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 4, head: 4, thigh_f: -18, shin_f: 10, thigh_n: 14, shin_n: 4 };
  const R0 = A.hero(C, base, o), a = 178 * Math.PI / 180, B = { butt: [646, 336], dir: [Math.cos(a), Math.sin(a)] }, b3 = { s, state: 'loosed', cant: 42, span: 1.2, drop: 0 }, X = A.bow3(C, B, b3), gN = n1.P(1.5, 0, 0), gF = X.P(1.6, -10, 0);
  const Qf = A.reach(C, base, 'f', gF, Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', gN, Object.assign({ bend: [-150, 150] }, o)), R = A.hero(C, Qn.pose, o);
  A.log('pv_volley', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)} gN ${gN.map(Math.round)} hn ${R.fist('n').map(Math.round)} sh ${R.J('upperarm_n').map(Math.round)}`);
  const m0 = X.muzzle, u = X.u, P1 = d => [m0[0] + u[0] * d, m0[1] + u[1] * d];
  const F = { spine: [[150, 592], [144, 510], [134, 430], [118, 356], [98, 312]], k: 0.68, face: 1, head: -4, L: [480, 100], lit, eyes: 'wide', glow: 0.24, seed: 9, far: { el: [196, 330], wr: [220, 262], hand: 'open' } }, X1 = A.crossings(A.cloakAt(C, F).outline, m0, u)[0];
  A.streak(C, P1(4), P1(X1 - 90), 12, { lines: 3, op: 0.6, col: '#dfe8f4' });
  A.cloak(C, F); A.pierce(C, P1(X1 + 32), u, 0.7, { runs: [[0, 80], [8, 44]], lit, seed: 4 }); A.bolt(C, P1(X1 + 66), u, 126, { w: 10, head: 'heavy', keep: [35, 136], vane: ['#f4ead0', '#c8b48c'] });
  A.bolt(C, P1(X1 - 92), u, 100, { w: 10, head: 'heavy', halo: 2, vane: ['#f4ead0', '#c8b48c'] });
  for (const q of ['foot_f', 'foot_n']) { const e = R0.J(q); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 16)}" rx="44" ry="7" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  R.put(); X.back(); A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null }); X.front(); A.armUp(C, R, Qn.pose, ['forearm_n', 'hand_n'], o);
  return C.svg();
};
