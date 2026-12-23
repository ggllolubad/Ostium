'use strict';
// Iron Maiden (live repair 2026-12-22). A bare dungeon wall, one torch: a cast maiden stands open, thick walled, long spikes lining both leaves and its back, some wet -> the
// Bulwark puts his weight behind the right leaf, his plated fingers hooked over its edge, and heaves it shut on the foe inside -> the foe braces a hand on each closing side, eyes wide.
// Anchor: the maiden's opening. Layers: room, torch -> box -> foe -> left leaf -> him -> right leaf -> his fingers, the foe's arms over the edges.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), PG = require('../parts_grip'), D5 = require('../parts_du5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_iron_maiden', { land: [820, 200] }), L = [706, 70], lit = '#ffbe7c';
  W.dungeon(C, { L, chains: [] }); PV.torch(C, [709, 84], 0.76);
  const M = W.ironMaiden(C, [420, 356], 1.0, { L, lit, wet: [104, 109, 112, 116, 203, 208, 214, 7, 18] });
  M.box();
  const F = { spine: [[398, 578], [402, 500], [410, 430], [414, 366], [408, 326]], k: 0.82, face: 1, head: 6, L, lit, eyes: 'wide', seed: 6, glow: 0.2, hem: true, shadow: false }, T = PV.cloak(C, F);
  M.left();
  const eR = M.edgeR(0.5), eL = M.PJ([-150, -10, 0]);
  const o = { at: [946, 372], scale: 0.98, mirror: true, feet: { n: [1062, 560], f: [872, 564] } }, R = W.him(C, { torso: 27, head: -10 }, o, { n: { to: [eR[0] + 36, eR[1] + 32], len: 1.5, bend: 1 }, f: { to: [eR[0] + 18, eR[1] - 122], len: 1.5, bend: 1 } });
  R.shadow(604); R.draw(); M.right(); PG.overEdge(C, [eR[0] + 12, eR[1] + 32], 180, 0.98);
  const arm = (sh, el, wr, fl) => PV.sleeve(C, sh, el, wr, 0.82, { col: T.col, rim: T.rim, op: 0.9, hand: 'open', drop: 24, lw: 3.2, flip: fl });
  arm([452, 384], [540, 420], [M.edgeR(0.36)[0] - 22, M.edgeR(0.36)[1]], false); arm([370, 390], [300, 440], [eL[0] - 8, eL[1] - 30], true);
  return C.svg();
};
