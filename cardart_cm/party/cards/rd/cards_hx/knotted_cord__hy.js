'use strict';
// Knotted Cord (hx-b1 2026-12-22). A rope-walk, by day. She has stepped in front of the alchemist with a thick cord pulled taut between her fists, one high, one low, at arm's length -> the foe's sword comes down across it and is stopped dead,
// half sunk in the middle one of its three tight knots. Anchor: the blade in the knot. Layers: walk -> alchemist -> her -> foe -> cord, back of the knot -> blade -> front of the knot -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('knotted_cord', { land: [640, 260] }), L = [760, 90], lit = '#ffecc4', gF = [756, 128], gN = [706, 412], kn = [688, 262]; X.ropeWalk(C, { winR: false, wallR: '#33271d' });
  const al = A.fig(C, { torso: 14, head: 10, thigh_n: 8, thigh_f: -14 }, { cls: 'alchemist', at: [176, 372], scale: 0.84, hide: ['flask'] }, { n: [250, 250], f: [262, 300] }); C.raw('<ellipse cx="190" cy="610" rx="120" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>'); K.lit(C, () => al.draw(), { dx: 5, dy: 3, rim: '#ffecc4', solid: 1 });
  C.raw('<ellipse cx="720" cy="270" rx="130" ry="230" fill="#0c0806" opacity="0.75" filter="url(#soft2)"/>');
  const M = PV.cloak(C, { spine: [[1062, 664], [1068, 552], [1064, 446], [1056, 362], [1040, 300]], k: 1.0, face: -1, head: -2, L, lit, eyes: 'slit', seed: 5, glow: 0.14, wind: 0.3 });
  const o = { at: [492, 396], scale: 1.12, hide: ['pin', 'poppet', 'hand_f'] }; U.feetShadow(C, [402, 602], 604); const R = U.fit(C, 'hexweaver', { torso: 6, head: -4 }, o, { n: gN, f: gF, feet: { n: [408, 584], f: [592, 584] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffecc4', solid: 1 });
  // the cord: over the top fist and through it, down to the blade, which has driven it into a V, on into the lower fist and out below it
  const hf = R.J('hand_f'), af = U.ang(R.J('forearm_f'), hf), FF = [hf[0] + Math.cos(af * U.D2) * 30, hf[1] + Math.sin(af * U.D2) * 30], hn = R.J('hand_n'), an = U.ang(R.J('forearm_n'), hn), NN = [hn[0] + Math.cos(an * U.D2) * 27, hn[1] + Math.sin(an * U.D2) * 27], w = 19;
  HR.laidRope(C, [[FF[0] + 2, FF[1] - 6], [FF[0] + 16, FF[1] - 32], [FF[0] + 44, FF[1] - 26], [FF[0] + 54, FF[1] + 16], [FF[0] + 48, FF[1] + 62], [FF[0] + 56, FF[1] + 96]], w * 0.86, { frays: [false, true], seed: 6 });
  HR.laidRope(C, [FF, [FF[0] - 22, FF[1] + 60], [kn[0] + 16, kn[1] - 44], [kn[0] + 2, kn[1] - 8]], w, { seed: 4 }); HR.laidRope(C, [[kn[0] + 2, kn[1] + 6], [kn[0] + 4, kn[1] + 40], [NN[0] - 1, NN[1] - 46], NN, [NN[0] + 6, NN[1] + 44], [NN[0] - 10, NN[1] + 92], [NN[0] + 4, NN[1] + 132]], w, { frays: [false, true], seed: 9 });
  HS.ropeKnot(C, [FF[0] - 24, FF[1] + 64], 112, w * 0.76, 'all', { seed: 3 }); HS.ropeKnot(C, [NN[0] - 1, NN[1] - 58], 88, w * 0.76, 'all', { seed: 7 });
  const h = [926, 182], t = [kn[0] - 40, kn[1] + 20]; HS.ropeKnot(C, kn, 92, w * 1.2, 'back', { sw: -1, seed: 5 }); W.sword(C, h, t, { w: 16 }); HS.ropeKnot(C, [kn[0] + 2, kn[1] + 1], 92, w * 1.2, 'front', { sw: -1, seed: 5 });
  PV.sleeve(C, [1018, 384], [936, 356], [h[0] + 6, h[1] + 22], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: null, drop: 0, lw: 3 }); PV.gripFist(C, [h[0], h[1]], [h[0] - t[0], h[1] - t[1]], 1.0, { rim: '#ffecc4', op: 0.9 }); HR.swordFit(C, h, t, { g: 34, p: 44 });
  O.knockLines(C, [kn[0] + 30, kn[1] - 34], 14, 5); { const r = PV.rng11(5); for (let i = 0; i < 6; i++) { const g = -2.8 + r() * 2.4, q = 40 + r() * 36, x = kn[0] + Math.cos(g) * q, y = kn[1] + Math.sin(g) * q; X.line(C, [[x, y], [x + 6, y - 5 - r() * 6], [x + 13 + r() * 6, y - 2]], 2.4, '#d8bc84'); } } require('../parts_hxu').farFist(C, R, 1.12, {}); HR.wraps(C, hf, af, 16); R.top(['hand_n']);
  return C.svg();
};
