'use strict';
// Shatter the Line (helper C, 2026-12-22). A frozen moat under a castle wall, blue dusk. Three foes came over the ice in line and froze where they stood -> he sweeps his door through them, flat, edge first -> the first is blocks in the air, the second is breaking at the waist on the door's edge, the third has just taken its first cracks.
// Anchor: the door's edge in the second foe. Layers: wall, ice -> third, second foe -> door -> him -> first foe's blocks, chips.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), Z = require('../parts_bw7'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_shatter_the_line', { land: [760, 330] }), L = [600, 60], lit = '#e4f6ff'; Z.moat(C);
  // three foes, each frozen in the same block, in a row that runs away from us to the right
  const foe = (x, y, k, o, arms) => () => { const M = Y.foe(C, [[x, y], [x + 2 * k, y - 112 * k], [x, y - 210 * k], [x - 8 * k, y - 284 * k], [x - 16 * k, y - 314 * k]], k, -1, Object.assign({ L, lit, eyes: 'wide', shadow: false }, o)); arms(M, (a, b) => [x + a * k, y + b * k]); return M; };
  const A1 = [508, 582, 0.72], A2 = [776, 534, 0.6], A3 = [990, 498, 0.5], T = a => Z.tomb(...a), sh = ([x, y, k]) => C.raw(`<ellipse cx="${x}" cy="${y + 8}" rx="${170 * k}" ry="${22 * k}" fill="#12304a" opacity="0.6" ${Z.SOFT}/>`); [A3, A2, A1].forEach(sh);
  const F1 = foe(...A1, { seed: 4 }, (M, q) => { M.axe(q(14, -268), q(86, -300), q(82, -392), -98, 74, 48, -1, 44); M.arm(q(-40, -256), q(-90, -200), q(-60, -160), 'fist'); }), F2 = foe(...A2, { seed: 9, head: 6 }, (M, q) => { M.sword(q(14, -268), q(88, -290), q(84, -372), -92, 104, 8); M.arm(q(-40, -256), q(-92, -204), q(-64, -150), 'fist'); }), F3 = foe(...A3, { seed: 12, head: -4 }, (M, q) => { M.cleaver(q(14, -268), q(86, -296), q(84, -384), -94, -1, 0.56); M.arm(q(-40, -256), q(-92, -204), q(-64, -150), 'fist'); });
  const block = (F, a, o = {}) => { F(); Q4.clearIce(C, T(a), [26 * a[2], -16 * a[2]], Object.assign({ op: 0.2, cracks: 0, seed: 5 }, o)); };
  block(F3, A3); block(F2, A2);
  // the second: the rim has just landed in its side, and every crack starts there
  const hit = [702, 372], cr = q => { Z.line(C, q, 7, '#123a54', 0.9); Z.line(C, q.map(p => [p[0] - 2, p[1] - 2]), 3.2, '#ffffff', 0.98); };
  for (const q of [[hit, [742, 362], [778, 372], [822, 352], [858, 360]], [[778, 372], [800, 330], [794, 282], [812, 224], [806, 196]], [hit, [734, 402], [742, 436], [770, 468], [766, 510]], [[822, 352], [838, 322], [860, 306]]]) cr(q);
  const R = W.him(C, { torso: 20, head: -6 }, { at: [206, 372], scale: 0.86, feet: { n: [84, 560], f: [330, 556] } }, { n: { to: [392, 316], len: 1.45, bend: 1, grip: 90, maxBend: 100 }, f: { to: [402, 248], len: 1.0, bend: 1, grip: 90, maxBend: 100 } });
  // the stump of the first, then the door that went through it
  Q4.clearBreak(C, F1, [[[T(A1)[0], [414, 500], [430, 440], [462, 462], [492, 428], [530, 456], [562, 424], [604, 452], T(A1)[9], T(A1)[10]], 0, 0, 0]], { t: [19, -12], op: 0.17 });
  R.shadow(604); R.draw({ near: false }); R.top('n', ['upper', 'fore'], true); const P = Z.door(C, [[412, 224], [392, 328], [688, 384], [706, 296]], [0, 24], { L: [600, 0], seed: 10, bands: [0.12, 0.5, 0.9], lite: '#eef8ff' });
  for (const x of [0.2, 0.8]) { const p = P(x, 0); overEdge(C, [p[0] - 3, p[1]], 11, 1.0); }
  W.iceBurst(C, [706, 374], 46, { n: 8, dir: 150, spread: 150 });
  // its upper half in the air: head and shoulders in one piece, the axe arm in another
  Q4.clearBreak(C, F1, [[[[420, 300], [432, 232], [456, 172], [484, 166], [530, 190], [540, 262], [520, 336], [470, 352], [430, 340]], 22, -122, -16], [[[540, 330], [544, 236], [560, 190], [598, 214], [606, 330], [580, 368]], 74, -118, 26], [[[424, 440], [428, 366], [474, 358], [486, 420], [456, 446]], -10, 30, -24]], { t: [19, -13], op: 0.17 });
  B4.iceBits(C, [[590, 214, 13], [440, 118, 11], [628, 470, 15], [402, 588, 14], [630, 592, 17], [678, 236, 10]], { seed: 7 });
  return C.svg();
};
