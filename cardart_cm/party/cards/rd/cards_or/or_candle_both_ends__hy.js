'use strict';
// Candle at Both Ends (or-b1 redraw, 2026-12-22). A scholar's room in the last of the night, first grey over the roofs. She has written all night at the desk (the pile) and means to go on -> she holds a fat wax candle level in her fist, a small flame at each end -> it burns down
// from both sides at once, wax hanging from the ends and running over her fingers on to the page. Anchor: the candle. Layers: room -> her -> desk, sheets -> far hand on the page -> candle -> fist -> wax.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), A3 = require('../parts_al3'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_candle_both_ends', { land: [480, 350] }), g = [604, 392], lit = '#ffd8a0'; N.dawnStudy(C, { v: [420, 226] });
  const o = { at: [846, 612], scale: 1.6, mirror: true }, R = O.orac(C, 'oracle', { torso: 0, head: -2, hand_n: +(process.env.HN || 20) }, o, { n: [g[0] + 4, g[1] + 34], f: [690, 530] }); PV.halo(C, [480, 340], 420, 0.35, '#ffb050'); K.lit(C, () => R.draw({ near: false }), { dx: 7, dy: 4, rim: lit });
  N.deskTop(C, 512, { L: [500, 540] }); N.sheet(C, [[90, 530], [270, 526], [262, 584], [44, 590]], { seed: 7 }); for (let i = 0; i < 6; i++) N.sheet(C, [[104 + i % 2 * 5, 522 - i * 6], [272, 520 - i * 6], [264 + i % 3 * 4, 566 - i * 6], [70 + i % 2 * 6, 570 - i * 6]], { seed: i + 2 }); N.sheet(C, [[424, 536], [640, 530], [676, 610], [404, 618]], { seed: 9, blank: 0.4 });
  A3.fallingQuill(C, [622, 574], 137, 200, { ink: 0 }); K.lit(C, () => R.topF()); K.lit(C, () => R.topN(), { dx: 5, dy: 4, rim: '#ffe6b8' });
  X.body(C, N.S([[548, 420], [556, 446], [592, 456], [650, 452], [704, 440], [708, 404], [650, 396], [560, 400]], 0.7), { col: '#a8907a', dark: '#2a1c14', lite: '#ffe8c8', w: 5, r: 9 }); K.lit(C, () => R.top(['forearm_n']), { dx: 5, dy: 4, rim: '#ffe6b8' });
  const B = N.levelCandle(C, [266, g[1] - 2], [668, g[1] + 2], 33); N.fingersRound(C, [g[0] - 14, g[1]], 33, { k: 1.12 }); B.front([g[0] - 22, g[1] + 2]);
  return C.svg();
};
