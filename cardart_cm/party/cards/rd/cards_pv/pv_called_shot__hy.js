'use strict';
// Called Shot (restaged 2026-12-23). A post road at evening. A foe comes up it with its axe swung back; on its breast, over the heart, sits one small ring of chalk -> the hunter stands in the road, the loaded bow levelled from the hip, and with his free hand he points: there -> finger and bolt run to the same spot, and the foe looks down at it.
// 3D: he at the left, the foe a few paces before him at the right, the same height, nearer to us. Layers: road, poplars -> foe, ring -> him, bow, pointing hand.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), S = require('../parts_pvs'), G = S.G, U = require('../parts_du2'), PR = require('../parts_pvr'), E = require('../parts_fxe'), CF = { col: '#5c4028', dark: '#150c07', lite: '#d0a478' }, { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('pv_called_shot', { land: [800, 380] }), lit = '#ffd8a8', L = [470, 300]; require('../parts_fxe').postRoad().postRoad(C, { v: [636, 352] }); require('../parts_pv5').fadeEdge(C, 356, '#8c6a5a', 30, 0.75); A.halo(C, [620, 340], 360, 0.35, '#ffd8a0');
  // the foe
  G.soft(C, 868, 602, 150, 13, 0.75); const M = Y.foe(C, [[884, 606], [878, 492], [866, 384], [842, 296], [826, 250]], 0.96, -1, { L, lit, eyes: 'open', seed: 5, head: 20, rimW: 4.4, alw: 4.2, glow: 0.12 });
  M.axe([898, 330], [1000, 330], [1010, 226], -82, 116, 84, -1, 96); M.arm([838, 326], [762, 424], [800, 508], 'open', true);
  const mk = [826, 368]; T9.ring(C, mk, 25);
  // him: three-quarter to it, the bow at the hip, the far arm out
  const s = 0.92, o = { at: [236, 396], scale: s, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: -2, head: 4 }, { at: o.at, scale: s, rot: 0 }, { feet: { n: [178, 594], f: [300, 598] } }); for (const x of [178, 300]) G.soft(C, x + 6, 608, 58, 8, 0.75);
  const butt = [206, 380], dg = Math.atan2(mk[1] - butt[1], mk[0] - butt[0]) * 57.3, sh = [296, 218], a = Math.atan2(mk[1] - sh[1], mk[0] - sh[0]), hand = [sh[0] + Math.cos(a) * 176, sh[1] + Math.sin(a) * 176];
  const gr = [butt[0] + Math.cos(dg / 57.3) * 84, butt[1] + Math.sin(dg / 57.3) * 84 - 1], wr = [gr[0] - 26, gr[1] - 18]; // his near fist shut round the stock ahead of the lock, the butt clamped under the elbow
  G.bowman(C, F.pose, o, { deg: dg, hold: butt, state: 'loaded', cant: 22, span: 1.15, n: { hand: 'none', stock: null, to: wr }, f: { hand: 'none', stock: null, to: hand }, after: () => { E.gauntlet(C, [gr[0] - 47, gr[1] - 29], [gr[0] - 17, gr[1] - 14], 0.72, CF); PR.gloveFist(C, gr, dg, 0.98, { fa: 214 }); E.gauntlet(C, [hand[0] - Math.cos(a) * 34, hand[1] - Math.sin(a) * 34], [hand[0] - Math.cos(a) * 6, hand[1] - Math.sin(a) * 6], 0.72, CF); T9.pointHand(C, [hand[0] - Math.cos(a) * 4, hand[1] - Math.sin(a) * 4], a * 57.3, 0.94); } }).put();
  return C.svg();
};
