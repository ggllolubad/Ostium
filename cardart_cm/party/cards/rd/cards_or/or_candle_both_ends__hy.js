'use strict';
// Candle at Both Ends (second redraw, 2026-12-22). A scholar's room in the last of the night, first grey over the roofs. A slim wax candle lies level across a wrought-iron stand, pinned at its middle, alight at both ends, wax gathering in two saucers -> it burns down twice as fast ->
// by it she writes on, bent to the page (it lies flat on the desk, its foot toward her, so its lines are turned from us), eyes down, far from both flames; the night's work is piled beside her. Anchor: the candle. Layers: room -> her -> desk, sheets -> her hands, quill -> stand -> candle.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), A3 = require('../parts_al3'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_candle_both_ends', { land: [340, 270] }), m = [340, 286], lit = '#ffd8a0'; N.dawnStudy(C, { v: [420, 226] });
  // the page she writes on, facing her; where her line has got to; the pen's hand set from that point
  const P = N.deskPage({ hy: 226, vx: 420, h: 0.4175, F: 760 }, [706, 519], 16), PW = 0.29, PH = 0.27, xh = 0.0105, kk = 0.5, LN = ['nulla dies sine linea', 'nox una non satis est', 'scribo dum lumen adest', 'et altera'], top = PH - 0.046, dv = 0.049;
  const Q0 = A3.gloveHand(C, [0, 0], 172, kk, { side: -1, fg: A3.PINCH }).P(170, -38), u1 = -PW / 2 + 0.028 + xh * N.scriptW(LN[3]) + 0.006, nib = P(u1, top - 3 * dv + 0.002, 0.001), wr = [nib[0] - Q0[0] + 10, nib[1] - Q0[1] - 26];
  const o = { at: [896, 590], scale: 1.5, mirror: true, hide: ['hand_n'] }, R = O.orac(C, 'oracle', { torso: 18, head: 14 }, o, { n: wr, f: [640, 522] }); PV.halo(C, [340, 260], 480, 0.4, '#ffb050'); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  N.deskTop(C, 506, { L: [420, 540] }); for (let i = 0; i < 9; i++) N.sheet(C, [[884 + i % 2 * 5, 536 - i * 5], [1076, 534 - i * 5], [1100 + i % 3 * 4, 590 - i * 5], [890 + i % 2 * 6, 594 - i * 5]], { seed: i + 2 }); { const G = N.flatSheet(C, P, PW, PH); LN.forEach((t, i) => N.writeOn(C, G, t, -PW / 2 + 0.028, top - i * dv, xh, { nib: 0.26, col: '#2c1c10', tall: 1.5 })); } N.sheet(C, [[60, 548], [190, 540], [210, 596], [50, 604]], { seed: 7 });
  const h = R.J('hand_n'), h2 = R.F.J('hand_n'); K.lit(C, () => R.F.top(['forearm_n'])); N.cuffHand(C, R.F.J('forearm_n'), h2, 21, () => A3.gloveHand(C, [h2[0] + 4, h2[1]], 166, 0.42, { sk: '#a08a74', side: -1, fg: { thumb: { d: -40, b: [10], w: 30 }, index: { d: -10, b: [4, 6] }, middle: { d: -1, b: [3, 5] }, ring: { d: 8, b: [3, 5] }, little: { d: 18, b: [4, 6] } } }).draw());
  K.lit(C, () => R.top(['upperarm_n', 'forearm_n'])); const H = A3.gloveHand(C, wr, 172, kk, { sk: '#b8a088', side: -1, fg: A3.PINCH }), t = H.P(170, -38); A3.fallingQuill(C, nib, 124, 172, { ink: 0 }); N.cuffHand(C, R.J('forearm_n'), [wr[0] - 4, wr[1]], 23, () => H.draw());
  N.candleStand(C, [m[0], 548], m[1], [150, 530, 470]); N.LOG('ca ' + [nib, wr, h, h2].map(q => q.map(Math.round)).join(' | ')); N.slimCandle(C, [146, m[1]], [534, m[1]], 12, m, { H: 50 });
  return C.svg();
};
