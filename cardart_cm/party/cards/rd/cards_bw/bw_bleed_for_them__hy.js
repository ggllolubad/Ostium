'use strict';
// Lifeblood (repair 2026-12-22). Close, in a roadside chapel by one candle: he stands over the wounded duelist and clenches his mailed fist ->
// his blood runs from under the gauntlet in a thin stream -> into the cup the duelist, propped against the wall, holds up in both hands.
// Anchor: the fist; the cup is under it. Layers: chapel, candle -> him (far arm down) -> duelist -> stream -> cup -> duelist's near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_bleed_for_them', { land: [330, 170] }), L = [330, 160];
  W.chapel(C, { L, door: [600, 762, 96], fy: 600 }); PV.halo(C, [330, 150], 300, 0.8, '#ffb860'); W.taper(C, [330, 213], 58, 12);
  const fist = [540, 214], cup = [522, 416];
  const R = W.him(C, { torso: 20, head: 6 }, { at: [930, 604], scale: 1.52, mirror: true, feet: {} }, { n: { to: fist, len: 1.45, bend: 1, grip: -80 }, f: { to: [706, 548], len: 1.3, bend: 1 } });
  R.draw();
  const o = { cls: 'duelist', at: [232, 604], scale: 1.42, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, S = A.fig(C, { torso: -2, head: -26, thigh_n: -84, shin_n: 40, thigh_f: -96, shin_f: 60 }, o, { n: [cup[0] - 50, cup[1] + 6] });
  C.raw(`<ellipse cx="120" cy="420" rx="120" ry="230" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  K.lit(C, () => S.draw());
  // his wound: a linen binding round the ribs, soaked through
  const tp = S.pts('torso'), tid = 'tw' + C.id_(), mid = [tp.reduce((a, q) => a + q[0], 0) / tp.length, tp.reduce((a, q) => a + q[1], 0) / tp.length]; C.def(`<clipPath id="${tid}"><path d="${W.D(A.hull(tp))}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${tid})">${[0, 1, 2].map(i => `<path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${INK}" stroke-width="25" fill="none"/><path d="M${mid[0] - 130},${mid[1] + 8 + i * 21}Q${mid[0]},${mid[1] + 44 + i * 19} ${mid[0] + 130},${mid[1] + 6 + i * 22}" stroke="${['#bda67c', '#a8926c', '#b49e76'][i]}" stroke-width="19" fill="none"/>`).join('')}<path d="${smooth([[-22, 40], [-4, 24], [22, 20], [50, 30], [62, 48], [50, 64], [36, 68], [33, 92], [25, 70], [2, 70], [-16, 58]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.7)}" fill="#6a1014" opacity="0.85"/><path d="${smooth([[0, 42], [16, 32], [38, 36], [48, 48], [32, 58], [10, 58]].map(q => [mid[0] + q[0], mid[1] + 6 + q[1]]), true, 0.7)}" fill="#a02020" opacity="0.8"/><rect x="${mid[0] - 140}" y="${mid[1] - 20}" width="90" height="120" fill="#000" opacity="0.5" filter="url(#soft)"/></g>`);
  // the stream: from the heel of the fist, thin, a bead or two, into the cup
  const a = [fist[0] + 2, fist[1] + 34], b = [cup[0] + 2, cup[1] - 50];
  const sid = 'sb' + C.id_(); C.def(`<linearGradient id="${sid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0483a"/><stop offset="0.45" stop-color="#a81c1c"/><stop offset="1" stop-color="#560a10"/></linearGradient>`);
  C.raw(`<path d="${A.ribD([a, [a[0] - 3, a[1] + 40], [b[0] + 3, b[1] - 50], [b[0], b[1] + 14]], [11, 7, 6, 8, 5.5, 8], 40, 0.06, 4)}" fill="url(#${sid})" stroke="#2a0406" stroke-width="3"/><path d="M${f(a[0] - 3)},${f(a[1] + 12)}L${f(b[0] - 1)},${f(b[1] - 10)}" stroke="#ff9a88" stroke-width="2" opacity="0.7"/>`);
  // the cup: beaten pewter, wide mouthed, blood in it
  A.lathe(C, [cup[0], cup[1] + 74], [[0, 36], [8, 34], [16, 14], [34, 11], [44, 22], [58, 46], [84, 58], [118, 62], [126, 66]], { e: 0.26, col: '#8a8a88', dark: '#26221f', lite: '#ffe2b0', lx: -1, top: 'open', inside: '#3a0a0c', w: 4 });
  C.raw(`<ellipse cx="${cup[0]}" cy="${cup[1] - 46}" rx="53" ry="11" fill="#7a1216" stroke="#24060a" stroke-width="2"/><path d="M${cup[0] - 30},${cup[1] - 44}q30,9 62,-1" stroke="#ff8a78" stroke-width="2.4" fill="none" opacity="0.8"/><ellipse cx="${cup[0] + 2}" cy="${cup[1] - 46}" rx="15" ry="4" fill="none" stroke="#ffb0a0" stroke-width="2"/>`);
  // his far arm: the near one's drawing from the far shoulder, its hand round the cup's stem
  { const o2 = Object.assign({}, o, { at: [o.at[0] + 30, o.at[1] + 8] }), S2 = A.fig(new (require('../kit').Card)('x', { back: false }), { torso: -2, head: -26, thigh_n: -84, shin_n: 40, thigh_f: -96, shin_f: 60 }, o2, { n: [cup[0] - 6, cup[1] + 54] });
    C.raw('<g filter="url(#fig)">'); require('../rig').rigFig(C, 'duelist', S2.pose, { at: o2.at, scale: o2.scale, rot: 0, hide: [], only: ['forearm_n', 'hand_n'] }); C.raw('</g>'); }
  S.top(['upperarm_n', 'forearm_n', 'hand_n']);
  for (const [x, y, L, w] of [[fist[0] - 22, fist[1] + 20, 16, 4], [fist[0] + 26, fist[1] + 34, 22, 4]]) PV.bleed(C, [x, y], L, w, x);
  for (const [x, y, z] of [[cup[0] - 34, cup[1] - 72, 4], [cup[0] + 40, cup[1] - 80, 3.4], [cup[0] + 22, cup[1] - 104, 3]]) C.raw(`<path d="M${x},${y - z * 2.2}Q${x + z * 1.3},${y} ${x},${y + z}Q${x - z * 1.3},${y} ${x},${y - z * 2.2}Z" fill="#b42420" stroke="#2a0406" stroke-width="1.6"/>`);
  return C.svg();
};
