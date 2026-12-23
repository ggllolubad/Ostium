'use strict';
// Endure (helper D, 2026-12-22). First light on a field the day after. They broke every shield there was and heaped the wreck on him -> two steel hands have come up out of the heap and hold his door over it again, split from its top edge, roped round to keep it one piece, the sun coming up behind it -> two foes going home have stopped and turned.
// Anchor: the door against the light. Layers: field, sun -> far foes -> back of the heap -> far arm -> him to the shoulders -> door, rope -> near hand -> front of the heap over his chest.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), U = require('../parts_du2'), B3 = require('../parts_bw3'), { hy, f, smooth, INK } = K;
const G = require('../parts_grip'), F2 = require('../parts_fix2');
module.exports = () => {
  const C = hy.card('bw_still_here', { land: [560, 200] }), L = [560, 300], lit = '#ffd8a0'; F2.dawnSoft(C, {});
  { const M = Y.foe(C, [[196, 472], [200, 430], [214, 384], [238, 350], [250, 334]], 0.46, 1, { L, lit, eyes: 'wide', seed: 4, head: -4, rimW: 2.6 }); M.arm([256, 366], [292, 388], [322, 376], 'open'); M.axe([216, 366], [178, 352], [176, 306], -74, 66, 30, 1, 34); }
  { const M = Y.foe(C, [[1050, 488], [1046, 442], [1030, 392], [1004, 356], [990, 338]], 0.52, -1, { L, lit, eyes: 'wide', seed: 7, head: -6, rimW: 2.8 }); M.sword([1036, 372], [1076, 356], [1074, 304], -100, 84, 5); M.arm([990, 376], [950, 400], [916, 388], 'open'); }
  const sh = (c, R, a, o) => Z.brokenShield(C, c, R, a, Object.assign({ lit }, o));
  sh([250, 540], 86, 20, { seed: 3, sq: 0.6, bite: [-60, 46, 0.34] }); sh([830, 540], 92, -24, { kind: 'heater', seed: 4, sq: 0.7, col: '#3c5068', col2: '#c8b48c' }); sh([392, 474], 84, -36, { kind: 'kite', seed: 8, sq: 0.8, col: '#54683c', sqa: 40 }); sh([716, 470], 82, 30, { seed: 6, sq: 0.7, col: '#8c5c34', col2: '#5c2c24', bite: [-100, 46, 0.34] });
  const R = W.him(C, { torso: -4, head: -10 }, { at: [548, 722], scale: 0.9, hide: ['thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f', 'pelvis'], lit: { dx: 5, dy: 6, rim: '#ffd090' } }, { n: { to: [508, 334], len: 1.6, bend: -1, grip: 80 }, f: { to: [660, 304], len: 1.6, bend: 1, grip: 80 } });
  R.farArm();
  const O = [484, 42], u = [150, -17], v = [34, 332], D = Z.doorBox(C, O, u, v, [-20, 8], { seed: 6, bands: [0.12, 0.8] });
  Z.woodSplit(C, [D(0.42, -0.02), D(0.44, 0.2), D(0.4, 0.42), D(0.46, 0.62), D(0.44, 0.72)], 20);
  for (const y of [0.34, 0.41, 0.57]) { U.ropeLine(C, [[D(0, y)[0] - 18, D(0, y)[1] + 10], D(0, y), D(0.33, y + 0.024), D(0.66, y + 0.02), D(1, y - 0.004)], 12, {}); } { const k = D(0.7, 0.43); U.ropeLine(C, [[k[0] - 4, k[1] - 14], [k[0] + 10, k[1] + 2], [k[0] - 2, k[1] + 46], [k[0] + 6, k[1] + 74]], 9, {}); U.ropeLine(C, [[k[0] - 16, k[1] + 2], [k[0] + 14, k[1] - 6]], 15, { n: 12 }); }
  R.draw({ far: false }); G.overEdge(C, D(-0.02, 0.86), -4, 1.06); G.overEdge(C, D(1.0, 0.82), 176, 1.06);
  // the heap in front of him
  sh([300, 596], 96, -14, { kind: 'heater', seed: 7, sq: 0.62, col: '#7c3028', col2: '#d8bc84' }); sh([800, 592], 104, 14, { seed: 9, sq: 0.56, col: '#5c6a3c', bite: [-40, 46, 0.34] }); sh([446, 560], 92, 24, { seed: 11, sq: 0.74, col: '#8c6034', col2: '#3c2c44', bite: [-120, 46, 0.34], stumps: 2 }); sh([664, 566], 96, -34, { kind: 'kite', seed: 13, sq: 0.8, sqa: 20, col: '#34506c', col2: '#e0c890' }); sh([556, 610], 92, 8, { kind: 'heater', seed: 15, sq: 0.6, col: '#74282c', bite: [-90, 46, 0.34] }); sh([176, 622], 74, 40, { seed: 17, sq: 0.5, col: '#5c4a3c' }); sh([936, 624], 80, -30, { kind: 'heater', seed: 19, sq: 0.55, col: '#7c5a34' });
  for (const [x, y, d, l, w] of [[380, 520, -60, 90, 12], [742, 506, -118, 96, 13], [612, 544, -76, 70, 11], [250, 556, -140, 74, 11], [520, 516, -98, 60, 10]]) B3.splinter(C, [x, y], d, l, w, x);
  return C.svg();
};
