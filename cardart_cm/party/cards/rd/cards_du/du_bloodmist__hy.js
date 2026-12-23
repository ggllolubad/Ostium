'use strict';
// Blood Cup (batch du-b1, 2026-12-22). A lord's banquet hall by night, the table laid. He has thrown a jewelled cup of blood across it, fingers round the stem -> it leaves the cup in one torn fan, a thin holed sheet going to threads, beads, mist -> into the eyes of three armed guests, who fling up arms.
// Anchor: the fan of blood. Layers: hall -> foes -> table -> him, cup -> blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), G = require('../parts_al3'), T = require('../parts_du3'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_bloodmist', { land: [760, 230] }), L = [420, 180], lit = '#ffd49a'; G.feastHall(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.14, rimW: 4 }, o)), eyes = [];
  { const M = F([[700, 580], [696, 500], [692, 420], [682, 350], [674, 310]], 0.58, { seed: 3, head: -6, near: null }); eyes.push(...M.eyesAt); F6.noGlow(C, () => M.cleaver([666, 366], [618, 400], [598, 350], -100, 1, 0.95)); }
  { const M = F([[1052, 560], [1048, 470], [1040, 390], [1024, 312], [1012, 270]], 0.64, { seed: 7, head: -4 }); eyes.push(...M.eyesAt); F6.foeSword(C, M, [1056, 336], [1096, 320], [1078, 236], -100, 130, 9); }
  { const M = F([[886, 640], [884, 520], [880, 410], [870, 316], [858, 262]], 0.8, { seed: 5, head: -12 }); eyes.push(...M.eyesAt); F3.handUp(C, M, [842, 350], [792, 386], [778, 330], { flip: true }); M.axe([914, 340], [996, 262], [986, 172], -96, 104, 62, -1, 90); }
  G.feastTable(C, 470, 560); G.candleBranch(C, [462, 522], 0.76); G.loaf(C, [640, 532], 44); G.fowlDish(C, [900, 536], 0.8);
  const g = [448, 204], a = -24, o = { at: [252, 372], scale: 1.02, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 16, head: 2, cape: 44, sash: 24 }, o, { n: g, f: [84, 300], feet: { n: [360, 660], f: [150, 660] } }); F6.him(C, R, { dx: 6, dy: 4, rim: '#ffd49a' });
  const cup = T.goblet(C, g, a, 0.96); F6.over(C, R, ['hand_n']); T.tornSheet(C, cup.Q(134, -46), cup.Q(134, 46), [[1050, 210], [960, 200], [860, 216], [760, 262], [690, 330]], { eyes });
  return C.svg();
};
