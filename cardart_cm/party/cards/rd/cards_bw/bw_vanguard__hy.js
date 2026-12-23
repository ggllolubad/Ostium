'use strict';
// Vanguard (batch bw-B, 2026-12-22). A sea cave at low tide, the mouth bright at the right and the foes standing in it. The oracle and the duelist are halted in the shallows at the left -> he has come up from behind them, passed them, and wades on to the front: door first, the water breaking white off its foot, a broad torn wake back past the two of them.
// Anchor: the wave at the door's foot. Layers: cave, foes in the mouth -> company, water over their shins -> wake -> him, door -> water over his -> bow wave.
const K = require('../r2kit'), B2 = require('../parts_bm2'), U = require('../parts_du2'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), O2 = require('../parts_or2'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), Q4 = require('../parts_fix4'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_vanguard', { land: [880, 480] }), lit = '#f4ffe0', L = [960, 260]; B.seaCavern(C);
  const F = (x, y, k, o, fn) => fn(Y.foe(C, [[x, y], [x, y - 98 * k], [x - 4 * k, y - 196 * k], [x - 10 * k, y - 284 * k], [x - 14 * k, y - 326 * k]], k, -1, Object.assign({ L: [980, 240], lit: '#fff8dc', eyes: 'open', rimW: 2.4, shadow: false }, o)));
  const WL = 510, SW = Q4.shallows(C, 432); F(964, 520, 0.56, { seed: 4 }, M => M.sword([942, 374], [918, 426], [906, 376], -95, 104, 7)); F(1098, 530, 0.62, { seed: 7 }, M => M.axe([1064, 366], [1034, 412], [1034, 350], -93, 100, 46, -1, 44));
  SW.sheet(); SW.rings(486, [[964, 46], [1098, 50]], 0.7);
  // the two behind him, leaning into it: the duelist with his rapier up, the oracle on her staff
  const d = BM.duel(C, { torso: 14, head: -8, cape: -4 }, { at: [178, 382], scale: 0.78 }, { n: [262, 290], f: [226, 322], feet: { n: [136, 588], f: [242, 592] } }, { lit, dx: 5 }); d.put(); { const g = d.fist('n'); U.rapier(C, g, -76, 190, {}); d.top(['hand_n']); }
  const o = O2.orac(C, 'oracle', { torso: 10, head: -10 }, { at: [372, 384], scale: 0.78, hide: [] }, { n: [436, 262], f: [440, 312] }); BM.litUp(C, () => o.draw(), { dx: 5, dy: 4, rim: lit, k: 1.3 }); for (const q of [[[391, 434], [392, 442], [391, 452]], [[395, 458], [396, 467], [396, 476]]]) F3.line(C, q, 9, '#2a2228'); B2.pole(C, [452, 640], [426, 74], 11, { brk: false, col: '#6a4a30' }); B.body(C, B.S([[415, 80], [413, 62], [425, 48], [437, 62], [437, 80]]), { col: '#b8903c', dark: '#3a2408', lite: '#fff2b8', w: 4, r: 5 }); o.hand('n');
  const R = W.him(C, { torso: 17, head: -8 }, { at: [546, 366], scale: 0.9, feet: { n: [420, 566], f: [622, 570] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [688, 226], mace: true, grip: -30, len: 1.35, bend: 1, maxBend: 110 }, f: { to: [712, 292], len: 1.4, bend: 1, grip: 84 } });
  R.draw({ near: false }); X.frontDoor(C, [[718, 130], [856, 154], [876, 548], [716, 572]], { th: 22, seed: 6, col: '#8a6240' }); G2.overEdge(C, [698, 286], 2, 1.08); R.top('n', null, true); B.maceOver(C, R, 0.98, { lit });
  SW.over(WL, [[140, 26], [214, 26], [372, 66], [448, 12], [440, 34], [618, 36]]); F2.brokenWaterline(C, WL, [[140, 26], [214, 28], [372, 66], [448, 14], [528, 36], [650, 36]]); SW.streaks(WL);
  B.foamTrail(C, [[640, 528], [500, 536], [330, 552], [130, 574], [-60, 596]], 90, { seed: 3 }); B.foamTrail(C, [[400, 528], [300, 530], [160, 534], [0, 540]], 34, { seed: 8, op: 0.7 });
  B.bowWave(C, [690, 530], [892, 522], 66, { out: 120 });
  return C.svg();
};
