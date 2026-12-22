'use strict';
// Knotted Cord (hx-b1 2026-12-22). A rope-walk, by day. She has stepped in front of the alchemist with a thick cord pulled taut between her fists, one high, one low, at arm's length -> the foe's sword comes down across it and is stopped dead,
// half sunk in the middle one of its three tight knots. Anchor: the blade in the knot. Layers: walk -> alchemist -> her -> foe -> cord, back of the knot -> blade -> front of the knot -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('knotted_cord', { land: [640, 260] }), L = [760, 90], lit = '#ffecc4', gF = [706, 146], gN = [628, 392], kn = U.L2(gF, gN, 0.5), a = U.ang(gF, gN); X.ropeWalk(C);
  const al = A.fig(C, { torso: 14, head: 10, thigh_n: 8, thigh_f: -14 }, { cls: 'alchemist', at: [176, 372], scale: 0.84, hide: ['flask'] }, { n: [250, 250], f: [262, 300] }); C.raw('<ellipse cx="190" cy="610" rx="120" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>'); K.lit(C, () => al.draw(), { dx: 5, dy: 3, rim: '#ffecc4' });
  const M = PV.cloak(C, { spine: [[1066, 640], [1060, 540], [1036, 430], [996, 340], [946, 286]], k: 1.04, face: -1, head: -4, L, lit, eyes: 'slit', seed: 5, glow: 0.14, wind: 0.3 });
  const o = { at: [430, 396], scale: 1.12, hide: ['pin', 'poppet'] }; U.feetShadow(C, [340, 540], 604); const R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n: gN, f: gF, feet: { n: [346, 584], f: [530, 584] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffecc4' });
  X.frayedEnd(C, [gF[0] + 10, gF[1] + 8], 112, 16, 10, 5); U.ropeLine(C, [gF, kn, gN], 11); for (const t of [0.24, 0.76]) X.tightKnot(C, U.L2(gF, gN, t), a, 19); X.tightKnot(C, kn, a, 29, 'back', -1); const h = [900, 184], t = [kn[0] - 74, kn[1] + 34]; W.sword(C, h, t, { w: 17 }); X.tightKnot(C, [kn[0] - 1, kn[1] + 2], a, 29, 'front', -1); X.frayedEnd(C, [gN[0] - 6, gN[1] + 8], 96, -10, 10, 8);
  PV.sleeve(C, [970, 350], [1016, 250], [h[0] + 22, h[1] - 8], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: null, drop: 0, lw: 3 }); PV.gripFist(C, [h[0] + 4, h[1] - 2], [h[0] - t[0], h[1] - t[1]], 1.04, { rim: '#ffecc4', op: 0.9 });
  O.knockLines(C, [kn[0] + 40, kn[1] - 24], 16, 5); { const r = PV.rng11(5); for (let i = 0; i < 5; i++) { const g = -2.6 + r() * 2.2, q = 32 + r() * 40, x = kn[0] + Math.cos(g) * q, y = kn[1] + Math.sin(g) * q; X.line(C, [[x, y], [x + 8, y - 6 - r() * 6], [x + 16 + r() * 8, y - 2]], 2.4, '#d8bc84'); } } R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
