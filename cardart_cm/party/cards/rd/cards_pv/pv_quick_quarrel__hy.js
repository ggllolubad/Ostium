'use strict';
// Quick Quarrel (repair 2026-12-21). Full figure at the left, mid-stride, the bow thrown up from the hip and already loosed ->
// one straight streak across the dark yard -> the bolt is in the chest of a foe that had only just come out of its lit door,
// thrown back against the jamb, its cleaver still coming out of its hand.
// 3D: a yard at night, the house wall behind both, the door at the right the only light; he runs in from the left.
// Layers: wall, floor -> door -> streak -> foe -> bolt -> cleaver -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), HX = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quick_quarrel', { land: [900, 280] }), s = 0.8, base = { torso: 6, head: -4, thigh_f: -40, shin_f: 34, thigh_n: 26, shin_n: 12 }, o = { at: [238, 372], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] };
  A.stoneRoom(C, { floorY: 498, L: [930, 330], R: 760, warm: '#80532c', cold: '#141012', seed: 23, bw: 88, bh: 42 });
  A.doorLit(C, { x0: 852, x1: 1030, y0: 96, y1: 176, fy: 506, spill: 120, lean: -150 });
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n'), Q = A.aim(C, base, o, { butt: [sh[0] + 6 * s, sh[1] + 96 * s], deg: -3, ua: [-180, 180, 6], fa: [-160, 40, 6], wrist: [-120, 120] }), b3 = { s, state: 'loosed', cant: 42, span: 1.25 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir;
  const F = { spine: [[902, 588], [884, 470], [904, 350], [956, 262], [944, 200]], k: 0.76, face: -1, head: 20, L: [1010, 330], lit: '#ffc070', seed: 6, eyes: 'wide', glow: 0.6, wind: 0.12, far: { el: [860, 190], wr: [812, 116], hand: 'open', flip: true }, near: { el: [1002, 376], wr: [1022, 454], hand: 'open' } };
  const M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a], en = P1(t + 20), L = 170, tip = P1(t + 20 + 62);
  A.streak(C, P1(0), P1(t + 20 - 90), 26, { lines: 7, op: 0.9 });
  A.cloak(C, F); A.pierce(C, en, u, 0.95, { runs: [[2, 58]], lit: '#ffc890' });
  // the blow: short bright cracks of light off the point of impact, back along the line only
  { const r = A.rng11(5); for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5 - 0.5) * 2.3 + Math.atan2(u[1], u[0]), l0 = 26 + r() * 10, l1 = l0 + 22 + r() * 44, w = 1.5 + r() * 2.2, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]]; C.raw(`<path d="M${f(en[0] + d[0] * l0 + n[0] * w)},${f(en[1] + d[1] * l0 + n[1] * w)}L${f(en[0] + d[0] * l1)},${f(en[1] + d[1] * l1)}L${f(en[0] + d[0] * l0 - n[0] * w)},${f(en[1] + d[1] * l0 - n[1] * w)}Z" fill="#ffd8a0" opacity="0.75"/>`); } }
  A.bolt(C, tip, u, L, { w: 13, keep: [61, L + 9], vane: '#f0e4c0' });
  HX.steelCleaver(C, [1040, 512], [Math.cos(1.5), Math.sin(1.5)], 1, 0.62, {});
  const sf = R0.J('foot_f'), sn = R0.J('foot_n'); for (const q of [sf, sn]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(Math.max(sf[1], sn[1]) + 16)}" rx="52" ry="8" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  A.bowman(C, Q, o, b3);
  A.log('pv_quick_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} en ${en.map(Math.round)} feet ${sf.map(Math.round)} ${sn.map(Math.round)}`);
  return C.svg();
};
