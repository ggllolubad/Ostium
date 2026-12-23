'use strict';
// No Sanctuary (pv-b1, 2026-12-22). A crossroads on a heath in driving rain. At the left he leans back on a rope made fast to the wayside shrine, its old charms strung along it -> the shrine is coming away from its post, splintering, tipping toward him with its candle still alight -> behind it the two foes who had crouched in its shelter are out in the open, and the pale ward round them is breaking up.
// The rope runs to the shrine only; the foes are on its far side. Anchor: the tipping shrine. Layers: sky, heath, road -> foes, ward -> post, splinters, shrine -> him -> rope, charms -> fists -> rain.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), B3 = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_no_sanctuary', { land: [600, 240] }), lit = '#e4eef0', L = [640, 120]; Z.rainCross(C);
  PV.halo(C, [930, 330], 280, 0.5, '#7cbcff');
  PV.wardEgg(C, [908, 416], 206, 238, { open: [128, 268], seed: 6, cracks: 7 }); // the shell stands behind both of them, its broken edge in the open sky
  const F2 = Y.foe(C, [[1006, 548], [1000, 474], [984, 400], [956, 336], [930, 300]], 0.7, -1, { L, lit, eyes: 'wide', seed: 7, head: -8, rimW: 3.8 }); F2.arm([956, 360], [890, 376], [846, 326], 'open'); F2.arm([996, 352], [1056, 346], [1080, 280], 'open', true);
  const F1 = Y.foe(C, [[838, 596], [842, 528], [834, 462], [808, 402], [782, 370]], 0.68, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 3.8 }); F1.arm([812, 424], [752, 474], [694, 440], 'open'); F1.arm([846, 420], [894, 470], [872, 534], 'open', true);
  PV.wardPlates(C, [[720, 250, 22], [768, 196, 16], [690, 330, 13], [736, 520, 18], [812, 170, 12], [664, 290, 10]]);
  // the post, broken at its head
  const p0 = [604, 330]; PV.fbar(C, [[616, 606], [612, 470], [606, 336]], 42, { pal: Z.WD, t: 10, grain: 8 }); C.raw('<ellipse cx="620" cy="604" rx="70" ry="10" fill="#000" opacity="0.55" filter="url(#soft)"/>'); for (const [x, y, a, l] of [[592, 330, -100, 40], [606, 326, -84, 54], [620, 330, -70, 36], [598, 332, -112, 28]]) B3.splinter(C, [x + Math.cos(a / 57.3) * l * 0.4, y + Math.sin(a / 57.3) * l * 0.4], a, l, 11, x);
  const Q = Z.shrine(C, [566, 318], 186, -31); P9.saintIn(C, Q, 93, -31); for (const [x, y, a, l] of [[640, 292, -30, 46], [664, 336, 20, 34], [584, 372, 60, 30], [540, 350, 130, 26]]) B3.splinter(C, [x, y], a, l, 10, x);
  // him, leaning on the rope
  const tie = Q(-0.9, 1.2), h1 = [306, 300], dr = [(h1[0] - tie[0]), (h1[1] - tie[1])], ln = Math.hypot(...dr), at = d => [h1[0] + dr[0] / ln * d, h1[1] + dr[1] / ln * d + d * d * 0.0006], o = { at: [172, 396], scale: 0.78 }, R = Z.him(C, { torso: -20, head: 10 }, o, { n: [at(66)[0], at(66)[1] - 4], f: [at(0)[0], at(0)[1] - 11], feet: { f: [330, 580], n: [112, 584] } }, { lit });
  for (const x of [116, 340]) C.raw(`<ellipse cx="${x + 10}" cy="598" rx="60" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); R.put(); PV.log('ns', JSON.stringify([tie, at(66)]));
  const rope = [tie, U.L2(tie, h1, 0.5), h1, at(70), at(94)]; X.bellRope(C, rope, 11);
  for (const [t, ty, k, a] of [[0.16, 'medal', 1.5, 8], [0.36, 'corn', 1.5, -4], [0.55, 'bell', 1.5, 6], [0.74, 'exvoto', 1.4, -8]]) { const q = U.L2(tie, h1, t); X.line(C, [q, [q[0], q[1] + 10]], 4, '#3a2a1a'); PV.charm2(C, [q[0], q[1] + 8], a, k, ty); }
  X.frayedEnd(C, at(92), 34, -8, 9);
  X.tightKnot(C, [tie[0] + 4, tie[1] + 1], 20, 15);
  P9.bare(C, () => { R.over(['hand_f']); R.over(['hand_n']); }); Z.rainOver(C);
  return C.svg();
};
