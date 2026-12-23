'use strict';
// Lifeblood (repair 2026-12-22). Close, in a roadside chapel by one candle: he stands over the wounded duelist and clenches his mailed fist ->
// his blood runs from under the gauntlet in a thin stream -> into the cup the duelist, propped against the wall, holds up in both hands.
// Anchor: the fist; the cup is under it. Layers: chapel, candle -> him (far arm down) -> duelist -> stream -> cup -> duelist's near hand.
const K = require('../r2kit'), V = require('../parts_lvb'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), F9 = require('../parts_fix9'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_bleed_for_them', { land: [330, 170] }), L = [330, 160];
  W.chapel(C, { L, door: [600, 762, 96], fy: 600 }); PV.halo(C, [330, 150], 300, 0.8, '#ffb860'); W.taper(C, [330, 213], 58, 12);
  const fist = [504, 214], cup = [476, 412];
  const R = W.him(C, { torso: 20, head: 6 }, { at: [930, 604], scale: 1.52, mirror: true, feet: { f: [1010, 930] }, lit: { dx: -1.6, dy: 1.6, rim: '#8e8672' } }, { n: { to: fist, len: 1.45, bend: 1, grip: -80 }, f: { to: [772, 588], len: 1.35, bend: 1 } });
  const o = { cls: 'duelist', at: [232, 604], scale: 1.42, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, S = A.fig(C, { torso: -2, head: -26, thigh_n: -84, shin_n: 40, thigh_f: -96, shin_f: 60 }, o, { n: [cup[0] + 2, cup[1] + 78] });
  C.raw(`<ellipse cx="120" cy="420" rx="120" ry="230" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  K.lit(C, () => S.draw()); R.draw();
  // the low dark between the two of them: no lit wall in the small gaps of arms, thigh and cup
  C.raw('<ellipse cx="650" cy="590" rx="200" ry="74" fill="#1c130b" opacity="0.72" filter="url(#soft)"/><ellipse cx="372" cy="490" rx="112" ry="62" fill="#1c130b" opacity="0.97" filter="url(#soft)"/>');
  F5.noGlow(C, () => { R.draw(); K.lit(C, () => S.draw()); F9.clipX(C, 476, 1200, () => K.lit(C, () => S.draw(), { dx: 0, dy: 0 })); });   // both glows lie behind both men
  // his wound: a linen binding round the ribs, soaked through
  const tp = S.pts('torso'), tid = 'tw' + C.id_(), mid = [tp.reduce((a, q) => a + q[0], 0) / tp.length, tp.reduce((a, q) => a + q[1], 0) / tp.length]; C.def(`<clipPath id="${tid}"><path d="${W.D(A.hull(tp))}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${tid})">${[0, 1, 2].map(i => `<path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${INK}" stroke-width="25" fill="none"/><path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${['#bda67c', '#a8926c', '#b49e76'][i]}" stroke-width="19" fill="none"/>`).join('')}<path d="${smooth([[-46, 40], [-34, 28], [-14, 33], [4, 24], [26, 30], [44, 24], [66, 34], [78, 46], [70, 58], [50, 60], [36, 68], [34, 88], [28, 100], [23, 84], [14, 68], [-6, 72], [-14, 84], [-20, 70], [-38, 62], [-50, 52]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.8)}" fill="#6a1014" opacity="0.85"/><path d="${smooth([[-24, 46], [-10, 40], [10, 42], [30, 38], [50, 42], [54, 50], [34, 54], [18, 60], [0, 56], [-16, 58]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.8)}" fill="#94201c" opacity="0.8"/><rect x="${mid[0] - 140}" y="${mid[1] - 20}" width="90" height="120" fill="#000" opacity="0.5" filter="url(#soft)"/></g>`);
  // the blood gathers under his closed fingers and falls straight into the cup, a thread, then drops
  // his far arm goes round behind the cup, its fingers come back over the far side of the bowl
  require('../parts_du6').ownArm(C, [300, 366], [392, 414], [cup[0] + 34, cup[1] + 8], 1.42, { lit: '#ffd8a0' });
  F6.pewterCup(C, [cup[0], cup[1] - 48], 66, 176);
  C.raw(`<ellipse cx="${cup[0]}" cy="${cup[1] - 46}" rx="53" ry="11" fill="#7a1216" stroke="#24060a" stroke-width="2"/><path d="M${cup[0] - 30},${cup[1] - 44}q30,9 62,-1" stroke="#ff8a78" stroke-width="2.4" fill="none" opacity="0.8"/><ellipse cx="${cup[0] + 2}" cy="${cup[1] - 46}" rx="15" ry="4" fill="none" stroke="#ffb0a0" stroke-width="2"/>`);
  F6.bowlFingers(C, [cup[0] + 62, cup[1] - 8], 1.42);
  F6.over(C, S, ['upperarm_n', 'forearm_n', 'hand_n']);
  // no wound on the hand: the fight's blood is on his knuckles, seeps between the closed fingers and goes down in one thin run
  V.bloodyFist(C, [[[491, 192], [474, 189]], [[488, 206], [470, 203]], [[485, 220], [468, 217]]], [[490, 186, 5, 3.4, 60], [487, 200, 6, 4, 70], [483, 214, 6.4, 4.2, 65]], [[484, 218], [480, 227], [477, 238], [477, 256], [475.6, 282], [477, 308], [476, 336], [477, cup[1] - 46]], 4);
  return C.svg();
};
