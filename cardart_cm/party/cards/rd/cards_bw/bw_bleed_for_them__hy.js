'use strict';
// Lifeblood (repair 2026-12-22). Close, in a roadside chapel by one candle: he stands over the wounded duelist and clenches his mailed fist ->
// his blood runs from under the gauntlet in a thin stream -> into the cup the duelist, propped against the wall, holds up in both hands.
// Anchor: the fist; the cup is under it. Layers: chapel, candle -> him (far arm down) -> duelist -> stream -> cup -> duelist's near hand.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_bleed_for_them', { land: [330, 170] }), L = [330, 160];
  W.chapel(C, { L, door: [600, 762, 96], fy: 600 }); PV.halo(C, [330, 150], 300, 0.8, '#ffb860'); W.taper(C, [330, 213], 58, 12);
  const fist = [504, 214], cup = [476, 412];
  const R = W.him(C, { torso: 20, head: 6 }, { at: [930, 604], scale: 1.52, mirror: true, feet: { f: [676, 812] }, lit: { dx: -2.4, dy: 2.4, rim: '#e8dcc0' } }, { n: { to: fist, len: 1.45, bend: 1, grip: -80 }, f: { to: [716, 540], len: 1.5, bend: -1 } });
  R.draw();
  const o = { cls: 'duelist', at: [232, 604], scale: 1.42, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, S = A.fig(C, { torso: -2, head: -26, thigh_n: -84, shin_n: 40, thigh_f: -96, shin_f: 60 }, o, { n: [cup[0] + 2, cup[1] + 78] });
  C.raw(`<ellipse cx="120" cy="420" rx="120" ry="230" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  K.lit(C, () => S.draw());
  // his wound: a linen binding round the ribs, soaked through
  const tp = S.pts('torso'), tid = 'tw' + C.id_(), mid = [tp.reduce((a, q) => a + q[0], 0) / tp.length, tp.reduce((a, q) => a + q[1], 0) / tp.length]; C.def(`<clipPath id="${tid}"><path d="${W.D(A.hull(tp))}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${tid})">${[0, 1, 2].map(i => `<path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${INK}" stroke-width="25" fill="none"/><path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${['#bda67c', '#a8926c', '#b49e76'][i]}" stroke-width="19" fill="none"/>`).join('')}<path d="${smooth([[-34, 44], [-22, 34], [-26, 24], [-8, 26], [0, 12], [12, 22], [30, 10], [36, 24], [58, 22], [54, 36], [74, 46], [58, 54], [64, 70], [46, 66], [40, 78], [38, 100], [32, 80], [18, 70], [6, 80], [-4, 66], [-22, 64], [-16, 54]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.35)}" fill="#6a1014" opacity="0.85"/><path d="${smooth([[-8, 42], [2, 38], [6, 26], [20, 32], [34, 24], [38, 38], [52, 42], [42, 52], [40, 62], [24, 56], [14, 64], [8, 54]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.35)}" fill="#94201c" opacity="0.8"/><rect x="${mid[0] - 140}" y="${mid[1] - 20}" width="90" height="120" fill="#000" opacity="0.5" filter="url(#soft)"/></g>`);
  // the blood gathers under his closed fingers and falls straight into the cup, a thread, then drops
  // his far arm goes round behind the cup, its fingers come back over the far side of the bowl
  require('../parts_du6').ownArm(C, [300, 366], [392, 414], [cup[0] + 34, cup[1] + 8], 1.42, { lit: '#ffd8a0' });
  F6.pewterCup(C, [cup[0], cup[1] - 48], 66, 176);
  C.raw(`<ellipse cx="${cup[0]}" cy="${cup[1] - 46}" rx="53" ry="11" fill="#7a1216" stroke="#24060a" stroke-width="2"/><path d="M${cup[0] - 30},${cup[1] - 44}q30,9 62,-1" stroke="#ff8a78" stroke-width="2.4" fill="none" opacity="0.8"/><ellipse cx="${cup[0] + 2}" cy="${cup[1] - 46}" rx="15" ry="4" fill="none" stroke="#ffb0a0" stroke-width="2"/>`);
  F6.bowlFingers(C, [cup[0] + 62, cup[1] - 8], 1.42);
  F6.over(C, S, ['upperarm_n', 'forearm_n', 'hand_n']);
  F8.bloodThread(C, [fist[0] - 27, fist[1] + 26], cup[1] - 50, 15, { seed: 4 }); for (const [x, y, l] of [[-42, 12, 15], [-34, 20, 12], [-17, 26, 14]]) require('../parts_x1').line(C, [[fist[0] + x, fist[1] + y - 8], [fist[0] + x + 1, fist[1] + y + l * 0.5]], 5, '#a81c14');
  return C.svg();
};
