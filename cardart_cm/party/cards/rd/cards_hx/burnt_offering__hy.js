'use strict';
// Burnt Offering (repair 2026-12-21). A ring of standing stones on the moor at dusk. The hedge-witch holds a straw doll by one foot over the altar, its breast and one arm
// alight -> the same fire breaks out of the foe across from her, at its breast and along the same arm. Anchor: the doll's burning places, copied onto the foe.
// Layers: sky, stones, moor -> foe, its fire -> altar -> her -> doll, its fire -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('burnt_offering', { land: [560, 300] }), L = [560, 300], lit = '#ffb070'; X.stoneRing(C, { stones: [[40, 470, 96, 330, -3, 0], [250, 452, 60, 190, 4, 0.35], [380, 446, 46, 140, -3, 0.5], [664, 446, 44, 130, -4, 0.54], [1066, 474, 104, 350, 3, 0]] });
  const F = { spine: [[846, 640], [858, 530], [850, 430], [866, 350], [904, 284]], k: 1.16, face: -1, head: -14, L, lit, eyes: 'wide', seed: 4, glow: 0.35 }; PV.halo(C, [830, 330], 300, 0.4, '#ff9a48'); const M = PV.cloak(C, F), S = (a, b, c, h) => PV.sleeve(C, a, b, c, 1.08, { col: M.col, rim: M.rim, op: 0.9, hand: h, lw: 3.2, drop: 0 });
  // the fire out of its belly, over scorched cloth; one hand thrown up, the other beating at the flames
  S([922, 392], [1024, 452], [1068, 352], 'open'); S([806, 392], [722, 436], [712, 322], 'open'); HR.burnHole(C, [848, 500], 58, 34, 150, { seed: 5, col: M.col }); for (const [x, y] of [[760, 300], [700, 330], [870, 300]]) PV.fleck(C, [x, y], 3, [0.3, -1], 5); for (let i = 0; i < 5; i++) C.raw(`<ellipse cx="${840 + i * 9}" cy="${330 - i * 62}" rx="${26 + i * 13}" ry="${30 + i * 5}" fill="#2c2024" opacity="${0.4 - i * 0.06}" filter="url(#soft)"/>`);
  X.altar(C, 366, 646, 470, 590, { lit: '#ffbc7c' });
  const o = { at: [258, 440], scale: 1.16, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, g0 = [466, 284]; U.feetShadow(C, [170, 330], 600); const R = U.fit(C, 'hexweaver', { torso: 2, head: -2 }, o, { n: g0, f: [446, 392], feet: { n: [170, 560], f: [318, 562] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffc488', solid: 1 });
  { const w = R.J('hand_f'), HU = require('../parts_hxu'); HU.palm6(C, w, 10, 1.16, { side: 1, open: 0.7, k: 0.4 }); HR.wraps(C, w, U.ang(R.J('forearm_f'), w), 16, { n: 3 }); }
  // the doll: right way up, held by the scruff of its neck, legs kicking over the stone, its belly alight
  PV.halo(C, [550, 340], 170, 0.6, '#ff9a48'); const dp = [540, 292], gp = [519, 304]; HR.gripBack(C, R.J('hand_n'), gp, 4, 0.56); const Q = HR.dollBent(C, dp, -84, 224, { seed: 5, bend: 0.03, pose: { al: [[-0.07, 0.3], [-0.22, 0.24], [-0.25, 0.07]] } }).Q, b = Q(0.01, 0.6);
  C.raw(`<path d="${smooth([Q(-0.1, 0.46), Q(0.1, 0.46), Q(0.12, 0.6), Q(0, 0.67), Q(-0.12, 0.6)], true)}" fill="#140a06" opacity="0.8"/>`); A.blazeAlong(C, [[b[0] - 18, b[1] - 6], [b[0] - 4, b[1] + 8], [b[0] + 12, b[1] + 8], [b[0] + 26, b[1] - 8]], 78, 24, { n: 15, seed: 4, lean: 4, stops: X.FIRE }); for (const [x, y] of [[480, 300], [610, 250]]) PV.fleck(C, [x, y], 2.6, [0.1, -1], 5); HR.fingersOver(C, gp, 8, 0.58); HR.wraps(C, R.J('hand_n'), U.ang(R.J('forearm_n'), R.J('hand_n')), 15);
  C.raw(`<ellipse cx="505" cy="452" rx="80" ry="12" fill="#ffb060" opacity="0.5" filter="url(#soft)"/>`);
  return C.svg();
};
