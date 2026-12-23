'use strict';
// Siege Engine (repair 2026-12-21). First light over an earthwork: a crossbow as long as a cart stands on a carriage of squared oak, wound
// back by its windlass, an iron-shod bolt in the groove, its nose over the gabions at the dark figures on the far ridge -> a cord runs from its
// trigger to his hand: he stands well clear behind it, small beside it, ready to pull.
// 3D: side on, nose to the left; the carriage has two solid wheels and a trail; the hunter two paces behind the butt.
// Layers: sky, castle, ridge, foes -> gabions -> far frame, wheel -> engine -> near frame, wheel -> cord -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), Y = require('../parts_x2'), X1 = require('../parts_x1'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_siege_engine', { land: [420, 200] }), lit = '#f0dcb8', gr = 566;
  A.siegeField(C, { seed: 8 });
  // two of them on the ridge, each with a weapon up
  for (const [x, y, k, sd, w] of [[34, 404, 0.24, 3, 'spear'], [112, 402, 0.27, 7, 'axe']]) { const M = Y.foe(C, [[x, y], [x, y - 110 * k], [x + 2 * k, y - 220 * k], [x + 8 * k, y - 310 * k], [x + 14 * k, y - 368 * k]], k, 1, { L: [400, 100], lit, eyes: 'open', seed: sd, rimW: 1 + 6 * k, folds: 3, glow: 0.12, alw: 1 + 5 * k }), Pt = (u, v) => [x + u * k, y - v * k]; M.arm(Pt(-58, 296), Pt(-120, 210), Pt(-86, 150), 'fist');
    if (w === 'spear') { M.arm(Pt(60, 296), Pt(124, 214), Pt(150, 292), null); X1.line(C, [Pt(146, 20), Pt(156, 540)], 13 * k + 1.8, '#120b08'); X1.line(C, [Pt(146, 20), Pt(156, 540)], 7 * k + 0.7, '#8a5c38'); C.raw(`<path d="M${Pt(138, 536).map(f)}L${Pt(157, 636).map(f)}L${Pt(176, 536).map(f)}Z" fill="#d8d4cc" stroke="#120b08" stroke-width="${f(1 + 5 * k)}"/>`); M.grip(Pt(150, 292), -88); } else M.axe(Pt(60, 296), Pt(134, 216), Pt(150, 322), -80, 130 * k, 72 * k, 1, 60 * k); }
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
  const s = 0.6, o = { at: [984, 412], scale: s, mirror: true, lit: { dx: 5, dy: 3, rim: lit } }, base = { torso: -8, head: 4, thigh_f: -14, thigh_n: 12 }, R0 = G.man(C, base, o, {}), sh = R0.J('upperarm_f'), hf = [sh[0] - 84, sh[1] + 88], tr = X.P(0.98, -31, 0), foot = R0.J('foot_n');
  C.raw(`<ellipse cx="1000" cy="${f(foot[1] + 14)}" rx="90" ry="10" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  // the cord: from the trigger, slack, into his fist, through it and out below, its end hanging
  const cord = (q, w = 5) => { const d = K.smooth(q, false, 0.9); C.raw(`<path d="${d}" stroke="#1a1008" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#e0cc98" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#7a6238" stroke-width="${w}" fill="none" stroke-dasharray="1.6 5"/>`); };
  G.man(C, base, o, { f: { to: hf, hand: 'fist', grip: 168 }, n: { to: [R0.J('pelvis')[0] - 34, R0.J('pelvis')[1] - 4], hand: 'fist', grip: 0 }, mid: H => { H.arm('f'); H.back('f'); H.card(() => { cord([...A.catenary(tr, [hf[0] - 10, hf[1] + 2], 24, 8)]); cord([[hf[0] - 10, hf[1] + 2], [hf[0] + 12, hf[1] - 1], [hf[0] + 20, hf[1] + 12], [hf[0] + 18, hf[1] + 40], [hf[0] + 22, hf[1] + 66]]); }); H.hand('f'); H.arm('n'); H.back('n'); H.hand('n'); } }).put();
  return C.svg();
};
