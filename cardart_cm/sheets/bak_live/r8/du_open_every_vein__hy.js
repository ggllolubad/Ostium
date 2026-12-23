'use strict';
// Open Every Vein, "Fleam" (live repair 2026-12-22). A butcher's cutting room by day: sawdust, a knife rack, a block; two sides of meat tied over an oak rail behind HIM alone. Close on the duelist: the brass-cased fleam in his near fist,
// its stub cutter wet -> it has just opened the near foe's forearm from wrist to elbow, and that foe grips the arm with its other hand; the foe behind already clutches its opened neck, its cleaver sunk. Anchor: the fist with the fleam.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), D5 = require('../parts_du5'), HX = require('../parts_hx'), F5 = require('../parts_fix5'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_open_every_vein', { land: [560, 200] }), L = [596, 112], lit = '#cfe0da'; F5.butcherRoom(C, { L });
  F5.meatRail(C, -30, 330, 44, [[30, 330, 1, 0.8, 3], [292, 300, -1, 0.7, 6]]); F5.corbel(C, 330, 44); F5.knifeRack(C, 374, 128, 132); F5.chopStump(C, 556, 512, 130, 90);
  const F2 = { spine: [[1012, 640], [1008, 540], [1002, 440], [1004, 380], [1016, 322]], k: 0.84, face: -1, head: -10, L, lit, eyes: 'wide', seed: 8, glow: 0.3 }; PV.halo(C, [1000, 300], 230, 0.35, '#c8dcd4'); const M2 = Y.foe(C, F2.spine, F2.k, -1, F2);
  { const m = { col: M2.col, rim: '#a8bcb4' }, w = [1066, 508], u = [Math.cos(2.0), Math.sin(2.0)]; D5.limb5(C, m, [1046, 404], [1094, 450], w, 0.84); HX.steelCleaver(C, w, u, 1, 0.84, {}); M2.grip([w[0] - u[0] * 11, w[1] - u[1] * 11], 114.6); } D5.limb5(C, M2, [966, 404], [936, 486], [984, 388], 0.84); U.runs(C, [[976, 384, 60, 5], [992, 392, 112, 6.5], [1010, 388, 74, 5]]); PV.foeHand(C, [984, 386], [0.62, -0.78], 0.8, { type: 'fist', col: '#0c0908', rim: '#b8ccc4', op: 0.9 });
  const F1 = { spine: [[836, 720], [830, 580], [808, 460], [794, 390], [792, 318]], k: 1.12, face: -1, head: 4, L, lit, eyes: 'wide', seed: 4, glow: 0.3, shadow: false }; PV.halo(C, [790, 260], 280, 0.35, '#c8dcd4'); const M = PV.cloak(C, F1);
  const sh = [774, 440], el = [660, 494], wr = [596, 336]; PV.sleeve(C, sh, el, wr, 1.22, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 20, lw: 3.4 });
  const p = t => U.L2(el, wr, t); U.rent(C, [[p(0.16)[0] + 8, p(0.16)[1] - 6], [p(0.4)[0] - 4, p(0.4)[1]], [p(0.7)[0] + 6, p(0.7)[1]], [p(1)[0] + 2, p(1)[1] + 6]], 15, [], { seed: 5, lit, flap: 0 }); U.runs(C, [[p(0.78)[0] + 14, p(0.78)[1] + 6, 60, 5], [p(0.5)[0] + 16, p(0.5)[1] + 6, 90, 7], [p(0.24)[0] + 14, p(0.24)[1] + 4, 118, 7]]);
  // its other arm comes across and grips the cut one below the elbow
  D5.limb5(C, M, [866, 436], [850, 568], [722, 502], 1.12, { hand: 'fist' });
  const o = { at: [118, 772], scale: 2, hide: ['rapier', 'dagger'] }, g0 = [444, 428], a = -26, R = U.fit(C, 'duelist', { torso: 12, head: 0, cape: 6 }, o, { n: g0, f: [-42, 560], aimN: a }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#dcece4' });
  const T = U.fleam(C, g0, a, 184, { k: 0.98, sd: -1 }); A.gobs(C, [[T.tip[0] + 16, T.tip[1] - 26, 7, -0.9, 1.7], [T.tip[0] + 2, T.tip[1] - 54, 4.4, -1.2, 1.6]], { body: '#a01c12', lite: '#ff9a80', deep: '#3a0605' }); R.top(['hand_n']);
  return C.svg();
};
