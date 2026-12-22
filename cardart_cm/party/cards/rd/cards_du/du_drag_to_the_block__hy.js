'use strict';
// Headsman's Block (urgent batch 2026-12-22). A scaffold over the roofs at first light. One boot braced against the great block, he lies back on the rope and hauls -> it is lashed round the foe's two wrists -> its arms are
// dragged out straight over the block, its feet slide after them; the axe already stands in the wood. Anchor: the rope over the block. Layers: town, rail, boards -> foe -> axe -> block -> its arms -> rope -> him.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [620, 330] }), L = [600, 250], lit = '#ffdcb4', wr = [712, 356]; X.scaffold(C);
  const M = PV.cloak(C, { spine: [[1064, 604], [1040, 520], [996, 442], [946, 376], [898, 322]], k: 1.0, face: -1, head: -10, L, lit, eyes: 'wide', seed: 5, glow: 0.14, wind: 0.35 });
  X.chopBlock(C, [590, 440], 128, 124); { const b = [610, 436], u = [0.2, -0.98], W0 = 84, n = [-0.866, -0.5], e = [b[0] - n[0] * -W0 * 0.2, b[1] - 40]; W.battleAxe(C, [e[0] + u[0] * 230, e[1] + u[1] * 230], e, { sd: 1, W: 66, lit: '#fff4e4' }); C.raw(`<path d="${smooth([[570, 444], [610, 430], [660, 434], [700, 446], [650, 462], [600, 460]], true)}" fill="#7a5638" opacity="0"/>`); }
  PV.sleeve(C, [912, 392], [812, 400], [wr[0] + 24, wr[1] - 8], 0.8, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 }); PV.sleeve(C, [944, 430], [842, 462], [wr[0] + 34, wr[1] + 18], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: 'fist', drop: 0, lw: 3 });
  const o = { at: [286, 366], scale: 1.0, hide: ['rapier', 'dagger'] }, gF = [398, 262], gN = [322, 240]; U.feetShadow(C, [206], 594); const R = U.fit(C, 'duelist', { torso: -24, head: 12, cape: -8 }, o, { n: gN, f: gF, feet: { n: [436, 540], f: [180, 548] }, heel: { n: -20 } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffdcb4' });
  U.ropeLine(C, [[wr[0] + 14, wr[1] + 6], [560, 322], gF, gN], 13); X.wristRope(C, [wr[0] + 32, wr[1] + 8], 37, 14, 4, 11); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
