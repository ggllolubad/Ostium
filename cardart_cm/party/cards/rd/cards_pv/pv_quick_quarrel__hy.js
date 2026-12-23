'use strict';
// Quick Quarrel (repair 2026-12-21). Full figure at the left, mid-stride, the bow thrown up from the hip and already loosed ->
// one straight streak across the dark yard -> the bolt is in the chest of a foe that had only just come out of its lit door,
// thrown back against the jamb before it could so much as raise a hand.
// 3D: a yard at night, the house wall behind both, the door at the right the only light; he runs in from the left.
// Layers: wall, floor -> door -> streak -> foe -> bolt -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quick_quarrel', { land: [900, 280] }), s = 0.8, base = { torso: 6, head: -2, thigh_f: -40, shin_f: 34, thigh_n: 26, shin_n: 12 }, o = { at: [238, 372], scale: s, lit: { dx: -5, dy: 4, rim: '#ffd09a' } };
  A.stoneRoom(C, { floorY: 498, L: [930, 330], R: 760, warm: '#80532c', cold: '#141012', seed: 23, bw: 88, bh: 42 });
  A.doorLit(C, { x0: 852, x1: 1030, y0: 96, y1: 176, fy: 506, spill: 120, lean: -150 });
  const pv = o.at, him = G.bowman(C, base, o, { deg: 0.6, hold: [pv[0] - 2, pv[1] - 82], over: false, cant: 42, span: 1.25 }), m0 = him.X.muzzle, u = him.X.u;
  const F = { spine: [[902, 588], [884, 470], [904, 350], [956, 262], [944, 200]], k: 0.76, face: -1, head: 20, L: [1010, 330], lit: '#ffc070', seed: 6, eyes: 'wide', glow: 0.24, wind: 0.12, near: { el: [1010, 352], wr: [1060, 268], hand: 'open', flip: true } };
  const M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a], en = P1(t + 20), L = G.BOLT(s).L * 1.05, tip = P1(t + 20 + 62);
  A.streak(C, P1(0), P1(t + 20 - 60), 16, { lines: 5, op: 0.85 });
  A.cloak(C, F); G.bite(C, en, u, 0.95, [[1, 66, 4.4], [-8, 30, 3]]);
  A.sleeve(C, [912, 322], [846, 356], [800, 420], F.k, { col: '#0d0a09', rim: '#d8985a', op: 0.9, drop: 0, hand: null }); require('../parts_hx').steelCleaver(C, [796, 428], [-0.5, 0.87], 1, 0.74, {}); A.gripFist(C, [802, 418], [-0.5, 0.87], F.k, { col: '#0d0a09', rim: '#d8985a', op: 0.9 }); A.bleed(C, [en[0] + 1, en[1] + 8], 70, 4.4, 5); A.bleed(C, [en[0] - 8, en[1] + 6], 34, 3, 8);
  A.bolt(C, tip, u, L, { w: 11, keep: [61, L + 9], vane: '#f0e4c0' });
  const sf = him.J('foot_f'), sn = him.J('foot_n'); for (const q of [sf, sn]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(Math.max(sf[1], sn[1]) + 16)}" rx="52" ry="8" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  him.put();
  return C.svg();
};
