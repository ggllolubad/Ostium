'use strict';
// Candle at Both Ends (OS, 2026-12-23). A scholar's room in the last of the night, first grey over the roofs. A slim wax candle lies level across a wrought-iron stand, pinned at its middle, alight at both ends, wax gathering in two saucers -> it burns down twice as fast ->
// by it she writes on, bent to the page (it faces her, so its lines are turned from us), one hand holding the sheet down; the night's work is piled beside her. Anchor: the candle. Layers: room -> her -> desk, sheets -> far hand, quill, near hand -> stand -> candle.
const { K, PV, Q, N, hy, armFrom, armOver, LOG, P2 } = require('../parts_ors'), A3 = require('../parts_al3');
module.exports = () => {
  const C = hy.card('or_candle_both_ends', { land: [340, 270] }), m = [340, 286], lit = '#ffd8a0'; N.dawnStudy(C, { v: [420, 226] });
  const P = N.deskPage({ hy: 226, vx: 420, h: 0.4175, F: 760 }, [706, 519], 16), PW = 0.29, PH = 0.27, xh = 0.0105, LN = ['nulla dies sine linea', 'nox una non satis est', 'scribo dum lumen adest', 'et altera'], top = PH - 0.046, dv = 0.049;
  const u1 = -PW / 2 + 0.028 + xh * N.scriptW(LN[3]) + 0.006, nib = P(u1, top - 3 * dv + 0.002, 0.001), qa = 128, g = [nib[0] - Math.cos(qa / 57.3) * 40, nib[1] - Math.sin(qa / 57.3) * 40];
  const lt = { dx: -7, dy: 4, rim: lit }, R = Q.seer(C, { at: [900, 596], scale: 1.5, mirror: true, torso: 20, head: 14, lit: lt }, { n: { to: g, hand: 'pinch', abs: 168, dir: [0.35, 1] }, f: { to: [588, 526], hand: 'flat', abs: 172, e: [806, 500] } }); PV.halo(C, [340, 260], 480, 0.4, '#ffb050'); R.draw();
  N.deskTop(C, 506, { L: [420, 540] }); for (let i = 0; i < 9; i++) N.sheet(C, [[924 + i % 2 * 5, 536 - i * 5], [1096, 534 - i * 5], [1124 + i % 3 * 4, 590 - i * 5], [930 + i % 2 * 6, 594 - i * 5]], { seed: i + 2 }); { const G = N.flatSheet(C, P, PW, PH); LN.forEach((t, i) => N.writeOn(C, G, t, -PW / 2 + 0.028, top - i * dv, xh, { nib: 0.26, col: '#2c1c10', tall: 1.5 })); } N.sheet(C, [[60, 548], [190, 540], [210, 596], [50, 604]], { seed: 7 });
  LOG(`cbe nib ${P2(nib)} nE ${P2(R.n.E)} nW ${P2(R.n.W)} nS ${P2(R.n.S)} fE ${P2(R.f.E)} fW ${P2(R.f.W)}`); lt.dx = -2; lt.dy = 2;
  armOver(C, R, 'f', 'M500,484H790V640H500Z'); A3.fallingQuill(C, nib, qa, 172, { ink: 0 }); armFrom(C, R, 'n', { also: 'M0,484H1120V640H0Z' });
  N.candleStand(C, [m[0], 548], m[1], [150, 530, 470]); N.slimCandle(C, [146, m[1]], [534, m[1]], 12, m, { H: 50 });
  return C.svg();
};
