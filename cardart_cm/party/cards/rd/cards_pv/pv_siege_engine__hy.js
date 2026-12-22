'use strict';
// Siege Engine (repair 2026-12-21). First light over an earthwork: a crossbow as long as a cart stands on a carriage of squared oak, wound
// back by its windlass, an iron-shod bolt in the groove, its nose over the gabions at the dark figures on the far ridge -> a cord runs from its
// trigger to his hand: he stands well clear behind it, small beside it, ready to pull.
// 3D: side on, nose to the left; the carriage has two solid wheels and a trail; the hunter two paces behind the butt.
// Layers: sky, castle, ridge, foes -> gabions -> far frame, wheel -> engine -> near frame, wheel -> cord -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_siege_engine', { land: [420, 200] }), lit = '#f0dcb8', gr = 566;
  A.siegeField(C, { seed: 8 });
  for (const [x, y, k, sd] of [[30, 398, 0.22, 3], [88, 396, 0.25, 7], [146, 398, 0.21, 9]]) A.cloak(C, { spine: [[x, y], [x, y - 90 * k], [x + 1, y - 200 * k], [x + 2, y - 330 * k], [x + 3, y - 390 * k]], k, face: 1, head: 4, L: [400, 100], lit, eyes: 'open', seed: sd, glow: 0.2, rimW: 1.8, near: sd === 7 ? { el: [x + 26, y - 82], wr: [x + 30, y - 112], hand: 'fist' } : undefined });
  A.gabion(C, [70, gr + 14], 104, 128, 4); A.gabion(C, [184, gr + 26], 104, 118, 8);
  const oak = { base: '#7a5a3a', dark: '#24160c', lite: '#b48c5e', edge: '#f0d8a8' }, oakD = { base: '#4a3624', dark: '#150d07', lite: '#6e5238', edge: '#a88a60' };
  const a = 183 * Math.PI / 180, S2 = 1.74, B = { butt: [792, 336], dir: [Math.cos(a), Math.sin(a)] }, b3 = { s: S2, state: 'loaded', cant: 38, span: 1.18, drop: 0, head: 'heavy', boltW: 17, vane: '#f0e4c0' }, X = A.bow3(C, B, b3), un = t => X.P(t, -17, 6);
  // far side of the carriage
  C.raw(`<ellipse cx="560" cy="${gr + 14}" rx="330" ry="20" fill="#000" opacity="0.55" filter="url(#soft)"/>`); A.fbar(C, [[430, 420], [352, gr - 6]], 30, { pal: oakD, t: 8, grain: 4, seed: 2 }); A.fbar(C, [[700, 420], [770, gr - 6]], 30, { pal: oakD, t: 8, grain: 4, seed: 3 }); A.cartWheel(C, [420, gr - 62], 60, { dark: true });
  // the bed: two squared beams under the stock, iron-strapped
  const b0 = un(2.75), b1 = un(-0.05); A.fbar(C, [[b1[0] + 34, b1[1] + 26], [b0[0] - 10, b0[1] + 26]], 44, { pal: oak, t: 14, grain: 9, dents: 4, seed: 5 });
  X.back(); A.windlassOn(C, X, { s: S2, nutAt: 2.2, turn: 58 }); X.front();
  for (const t of [0.5, 1.45, 2.5]) { const p = un(t); A.fbar(C, [[p[0] - 1, p[1] - 18], [p[0] + 1, p[1] + 50]], 17, { pal: A.PAL.iron, t: 4 }); A.rivet(C, [p[0], p[1] - 4], 4.4); A.rivet(C, [p[0], p[1] + 36], 4.4); }
  // near side: legs, cross brace, axle beam, trail; wheel
  A.fbar(C, [[476, 398], [394, gr]], 38, { pal: oak, t: 11, grain: 5, seed: 7 }); A.fbar(C, [[676, 398], [764, gr]], 38, { pal: oak, t: 11, grain: 5, seed: 8 }); A.fbar(C, [[414, 520], [744, 520]], 32, { pal: oak, t: 10, grain: 7, seed: 9 }); A.fbar(C, [[470, 410], [728, 512]], 24, { pal: oak, t: 8, grain: 5, seed: 10 });
  for (const p of [[474, 408], [678, 408], [410, 520], [748, 520]]) { A.fbar(C, [[p[0] - 24, p[1]], [p[0] + 24, p[1]]], 26, { pal: A.PAL.iron, t: 4 }); A.rivet(C, [p[0] - 13, p[1]], 4.6); A.rivet(C, [p[0] + 13, p[1]], 4.6); }
  A.cartWheel(C, [474, gr - 48], 66, {}); A.cartWheel(C, [716, gr - 48], 66, { seed: 9 });
  // him, for scale, the cord in his hand
  const s = 0.6, o = { at: [984, 412], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: -8, head: 4, thigh_f: -14, thigh_n: 12 }, R0 = A.hero(C, base, o), sh = R0.J('upperarm_f'), Qf = A.reach(C, base, 'f', [sh[0] - 104, sh[1] + 26], Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qf.pose, o), hf = R.fist('f'), tr = X.P(0.98, -31, 0);
  A.log('pv_siege_engine', `f ${Qf.d.toFixed(1)} hf ${hf.map(Math.round)} tr ${tr.map(Math.round)} nose ${X.nose.map(Math.round)} tips ${X.tipN.map(Math.round)} ${X.tipF.map(Math.round)}`);
  { const q = R0.J('foot_n'); C.raw(`<ellipse cx="1000" cy="${f(q[1] + 14)}" rx="90" ry="10" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  R.put(); const cd = A.catenary(tr, hf, 26, 40), pt = 'M' + cd.map(p => p.map(f).join(',')).join('L'), end = [hf[0] + 8, hf[1] + 60]; C.raw(`<path d="${pt}" stroke="#1a1008" stroke-width="8" fill="none"/><path d="${pt}" stroke="#e8d4a0" stroke-width="4.6" fill="none"/><path d="${pt}" stroke="#7a6238" stroke-width="4.6" fill="none" stroke-dasharray="2 6"/><path d="M${hf.map(f)}Q${f(end[0] - 12)},${f(hf[1] + 30)} ${end.map(f)}" stroke="#1a1008" stroke-width="8" fill="none"/><path d="M${hf.map(f)}Q${f(end[0] - 12)},${f(hf[1] + 30)} ${end.map(f)}" stroke="#e8d4a0" stroke-width="4.6" fill="none"/>`); A.figDraw(C, R, Qf.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null });
  return C.svg();
};
