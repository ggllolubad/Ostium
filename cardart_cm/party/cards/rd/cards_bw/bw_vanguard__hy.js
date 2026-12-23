'use strict';
// Vanguard (batch bw-B, 2026-12-22). A sea cave at low tide, the mouth bright at the right and the foes standing in it. The oracle and the duelist are halted in the shallows at the left -> he has come up from behind them, passed them, and wades on to the front: door first, the water breaking white off its foot, a broad torn wake back past the two of them.
// Anchor: the wave at the door's foot. Layers: cave, foes in the mouth -> company, water over their shins -> wake -> him, door -> water over his -> bow wave.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), O2 = require('../parts_or2'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_vanguard', { land: [880, 480] }), lit = '#f4ffe0', L = [960, 260]; B.seaCavern(C);
  const F = (x, y, k, o, fn) => fn(Y.foe(C, [[x, y], [x, y - 98 * k], [x - 4 * k, y - 196 * k], [x - 10 * k, y - 284 * k], [x - 14 * k, y - 326 * k]], k, -1, Object.assign({ L: [980, 240], lit: '#fff8dc', eyes: 'open', rimW: 2.4, shadow: false }, o)));
  F(938, 434, 0.4, { seed: 4 }, M => M.sword([956, 326], [980, 356], [972, 384], 74, 74, 7)); F(1080, 448, 0.5, { seed: 7 }, M => M.axe([1050, 312], [1020, 346], [1032, 290], -94, 54, 46, -1, 44));
  B.wadeLine(C, 420, [[938, 48], [1080, 58]], { x0: 830, x1: 1300, y1: 512, fade: true });
  const d = BM.duel(C, { torso: -2, head: 0, cape: 0 }, { at: [112, 330], scale: 0.77 }, { n: [158, 300], f: [186, 252], feet: { n: [92, 516], f: [136, 514] } }, { lit, dx: 5 }); d.put();
  const o = O2.orac(C, 'oracle', { torso: -8, head: -6 }, { at: [288, 322], scale: 0.77, hide: [] }, { n: [324, 250], f: [340, 226] }); BM.litUp(C, () => o.draw(), { dx: 5, dy: 4, rim: lit, k: 1.3 });
  B.wadeLine(C, 470, [[110, 78], [288, 96]], { x0: -260, x1: 640, seed: 4, fade: true });
  const R = W.him(C, { torso: 13, head: -6 }, { at: [576, 330], scale: 0.93, feet: { n: [472, 548], f: [642, 556] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [572, 230], mace: true, grip: 218, len: 1.3, bend: 1, maxBend: 124 }, f: { to: [712, 276], len: 1.4, bend: 1, grip: 86 } });
  R.draw({ near: false }); X.frontDoor(C, [[722, 128], [858, 150], [884, 560], [734, 584]], { th: 22, seed: 6, col: '#8a6240' }); G2.overEdge(C, [701, 276], 0, 1.08); R.top('n', null, true); B.maceOver(C, R, 0.98, { lit });
  B.wadeLine(C, 506, [[482, 88], [642, 88]], { x0: -20, x1: 1140, seed: 9 });
  B.foamTrail(C, [[660, 514], [520, 522], [350, 544], [150, 570], [-60, 594]], 130, { seed: 3 }); B.foamTrail(C, [[460, 508], [340, 502], [220, 498], [60, 494], [-60, 492]], 70, { seed: 8, op: 0.8 });
  B.bowWave(C, [690, 526], [886, 512], 58, { out: 130 });
  return C.svg();
};
