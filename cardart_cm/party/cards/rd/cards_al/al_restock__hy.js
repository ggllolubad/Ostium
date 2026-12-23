'use strict';
// Hamper / Restock (AR, 2026-12-23; the old picture kept). The dry store under an inn: plank walls, sacks, shelves of filled jars. On one knee at his wicker hamper he lets a flask he has just filled down into the straw by its neck -> beside it the
// others already stand, corked and full. Anchors: near foot and far knee on the floor; the flask's neck in his near fist; the hamper placed from the flask. Layers: store -> hamper's back, straw, full flasks -> him, flask -> hamper's front.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), AR = require('../parts_alr'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('al_restock', { land: [660, 280] }), lit = '#ffdca4', floorY = 590; P.inkDefs(C);
  const c = AR.chamber(C, { v: [600, 236], H: 1.32, zb: 3.7, hw: 3.1, h: 2.6, wall: 'planks', col: '#8a6c4a', floor: 'boards', fcol: '#6e5236', ccol: '#54402c', L: [0.75, 1.9, 2.4], R: 6, warm: '#ffc880', cold: '#0c0907', amb: 0.2, seed: 15 });
  for (const [x0, x1, y, s] of [[-0.35, 1.0, 1.95, 4], [-0.35, 1.0, 1.35, 12], [1.35, 2.7, 1.95, 19], [1.35, 2.7, 1.35, 27]]) AR.jars(C, c, x0, x1, y, 3.55, { seed: s });
  for (const x of [-0.42, 1.12, 2.78]) c.box(x, x + 0.1, 0, 2.3, 3.5, 3.6, '#5a4028'); for (const [x, z, s] of [[-2.55, 3.1, 1], [-2.0, 3.3, 0.9], [1.75, 3.2, 0.95], [2.35, 3.05, 1.05]]) { const p = c.P(x, 0, z), k = c.s(z) / 300 * s; AR.standSack(C, p, 150 * k, 235 * k, { seed: 3 + Math.round(x * 5) }); }
  { const l = c.P(0.35, 2.3, 2.9); require('../parts_al6').boxLantern(C, l, 0.62, { glow: 300 }); }
  // him, down on one knee
  const k = 1.08, pose = { torso: 30, head: 24, thigh_n: -82, shin_n: 78, thigh_f: 6, shin_f: 88 }, o = { at: [330, 400], scale: 1.02, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, R0 = M4.man(C, pose, o, {}); o.at[1] += floorY - Math.max(R0.J('foot_n')[1] + 12, R0.J('shin_f')[1] + 17);
  const fist = [604, 344], fm = [fist[0] + 10, fist[1] - 32], foot = [fm[0], fm[1] + 136 * k];
  const W = 215, dv = [74, -38], u0 = 0.2, v0 = 0.45, Hh = (floorY + 6) - (foot[1] - 10) + dv[1] * v0 - W * 0.03 * u0, bl = [foot[0] + W * 0.04 - W * 1.08 * u0 - dv[0] * v0, floorY + 6];
  C.raw(`<ellipse cx="700" cy="${floorY + 6}" rx="190" ry="14" fill="#000" opacity="0.55" filter="url(#soft)"/><ellipse cx="350" cy="${floorY}" rx="190" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  const Hm = A.hamper(C, bl, W, Hh, dv, { lidH: 0.9 }), slot = (u, v) => [Hm.TL[0] + (Hm.TR[0] - Hm.TL[0]) * u + dv[0] * v, Hm.TL[1] + (Hm.TR[1] - Hm.TL[1]) * u + dv[1] * v]; Hm.back();
  for (const [u, v, liq, kk] of [[0.5, 0.6, '#3e6a2e', 1.0], [0.72, 0.32, '#b08a24', 0.92], [0.9, 0.64, '#5a2a5a', 0.96]]) { const q = slot(u, v); A.flask(C, [q[0], q[1] - 80 * kk], kk, { liq, level: q[1] - 64 * kk }); }
  const R = M4.man(C, pose, o, { f: { to: [bl[0] + 8, bl[1] - Hh - 4], hand: 'open', turn: 14 }, n: { to: fist, grip: -88, held: X => AR.flaskL(X, fm, k, { liq: '#8a2a1e', level: fm[1] + 88 * k, cork: true, tint: '#e4f0ea' }) } }); R.put(); Hm.frontF();
  return C.svg(); };
