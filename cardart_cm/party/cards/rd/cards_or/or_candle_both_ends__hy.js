'use strict';
// Candle at Both Ends (second redraw, 2026-12-22). A scholar's room in the last of the night, first grey over the roofs. A slim wax candle lies level across a wrought-iron stand, pinned at its middle, alight at both ends, wax gathering in two saucers -> it burns down twice as fast ->
// by it she writes on, bent to the page, eyes down, far from both flames; the night's work is piled beside her. Anchor: the candle. Layers: room -> her -> desk, sheets -> her hands, quill -> stand -> candle.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), A3 = require('../parts_al3'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_candle_both_ends', { land: [340, 270] }), m = [340, 286], lit = '#ffd8a0'; N.dawnStudy(C, { v: [420, 226] });
  const o = { at: [896, 590], scale: 1.5, mirror: true, hide: ['hand_n'] }, R = O.orac(C, 'oracle', { torso: 18, head: 14 }, o, { n: [736, 524], f: [628, 526] }); PV.halo(C, [340, 260], 480, 0.4, '#ffb050'); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  N.deskTop(C, 506, { L: [420, 540] }); for (let i = 0; i < 9; i++) N.sheet(C, [[884 + i % 2 * 5, 536 - i * 5], [1076, 534 - i * 5], [1100 + i % 3 * 4, 590 - i * 5], [890 + i % 2 * 6, 594 - i * 5]], { seed: i + 2 }); N.sheet(C, [[560, 528], [790, 524], [830, 604], [540, 610]], { seed: 9, blank: 0.45 }); N.sheet(C, [[60, 548], [190, 540], [210, 596], [50, 604]], { seed: 7 });
  const h = R.J('hand_n'), h2 = R.F.J('hand_n'); K.lit(C, () => R.F.top(['forearm_n'])); N.cuffHand(C, R.F.J('forearm_n'), h2, 21, () => A3.gloveHand(C, [h2[0] + 4, h2[1]], 166, 0.42, { sk: '#a08a74', side: -1, fg: { thumb: { d: -40, b: [10], w: 30 }, index: { d: -10, b: [4, 6] }, middle: { d: -1, b: [3, 5] }, ring: { d: 8, b: [3, 5] }, little: { d: 18, b: [4, 6] } } }).draw());
  K.lit(C, () => R.top(['upperarm_n', 'forearm_n'])); const kk = 0.5, H = A3.gloveHand(C, [h[0] + 4, h[1]], 172, kk, { sk: '#b8a088', side: -1, fg: A3.PINCH }), t = H.P(170, -38); A3.fallingQuill(C, [t[0] - 10, t[1] + 26], 124, 172, { ink: 0 }); N.cuffHand(C, R.J('forearm_n'), h, 23, () => H.draw());
  N.candleStand(C, [m[0], 548], m[1], [150, 530, 470]); N.slimCandle(C, [146, m[1]], [534, m[1]], 12, m, { H: 50 });
  return C.svg();
};
