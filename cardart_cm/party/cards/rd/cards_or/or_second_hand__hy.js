'use strict';
// Second Hand (or_second_hand; OT, 2026-12-23). The yard of an old inn by night, gallery and lit windows behind. The Oracle holds her watch up by its chain -> its second hand, a blued needle far longer than the watch, sweeps round past the case -> its point has just run into a foe's breast, its axe still up -> it will come round again.
// Anchor: the needle, on the watch's own pivot, its point in the foe. Layers: yard -> the needle's arc -> watch, needle -> foe -> wound -> chain through her far fist -> her.
const { K, A, PV, Q, Q6, T3, hy, f, INK, SOFT, body, PL, line, foe, innYard, barrel, pocketWatch, shade, D2, overArm } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_second_hand', { land: [640, 300] }), lit = '#ffdca0', pv = [432, 318], R0 = 92, L = 356, tip = [pv[0] + L - 6, 322], th = Math.atan2(tip[1] - pv[1], tip[0] - pv[0]);
  innYard(C, { moon: [90, 56] }); barrel(C, [1060, 560], 150); barrel(C, [1000, 530], 118);
  // the arc its point has just come down: one smooth band, dying away behind it
  { const q = Array.from({ length: 30 }, (_, i) => { const t = th - 1.35 + 1.3 * i / 29; return [pv[0] + Math.cos(t) * L, pv[1] + Math.sin(t) * L]; }); C.raw(`<path d="${A.ribD(q, [0.5, 5, 11, 15], 40, 0, 3)}" fill="#cfe0ff" opacity="0.3" ${SOFT}/><path d="${A.ribD(q, [0.4, 1.6, 3.4, 4.6], 40, 0, 3)}" fill="#eef4ff" opacity="0.6"/>`); }
  shade(C, 880, 600, 130, 13); shade(C, 214, 606, 150, 12);
  const W = pocketWatch(C, pv, R0, { time: [-150, 62] }), u = [Math.cos(th), Math.sin(th)], n = [-u[1], u[0]], q = (s, o) => [pv[0] + u[0] * s + n[0] * o, pv[1] + u[1] * s + n[1] * o];
  const needle = () => { body(C, PL([q(-60, 0), q(-52, -9), q(-34, -9), q(-24, -5.5), q(0, -7.5), q(L * 0.6, -5), q(L + 18, -0.6), q(L + 18, 0.6), q(L * 0.6, 5), q(0, 7.5), q(-24, 5.5), q(-34, 9), q(-52, 9)]), { col: '#3c5a8c', dark: '#0c1428', lite: '#d4e4ff', w: 5, r: 4 }); C.raw(`<circle cx="${pv[0]}" cy="${pv[1]}" r="11" fill="#c89838" stroke="${INK}" stroke-width="4"/><circle cx="${pv[0] - 3}" cy="${pv[1] - 3}" r="3" fill="#fff4c0"/>`); }; needle();
  const F = foe(C, [886, 598], 0.94, -1, { L: [620, 260], lit, head: -8, bend: [6, 2, 0, -2, 2], near: { sh: [30, -286], el: [108, -232], wr: [150, -316], hand: 'open' } }); F.axe([-128, -340], [-128, -446], -100, 96, -1, 68, 76);
  // the point is in: a round-edged wound, wet, two unequal runs
  const w = [tip[0] + 26, tip[1] + 1]; C.raw(`<ellipse cx="${f(w[0])}" cy="${f(w[1])}" rx="13" ry="16" fill="#8c120c" stroke="#e8b080" stroke-width="2.2"/><ellipse cx="${f(w[0] - 2)}" cy="${f(w[1])}" rx="8" ry="10" fill="#1c0303"/>`); T3.thinRun(C, [[w[0] + 1, w[1] + 12], [w[0] + 4, w[1] + 48], [w[0] + 2, w[1] + 92]], 6, 2); T3.thinRun(C, [[w[0] + 7, w[1] + 11], [w[0] + 11, w[1] + 34], [w[0] + 10, w[1] + 54]], 4, 1.6);
  body(C, PL([q(L - 60, -3), q(L + 20, -0.6), q(L + 20, 0.6), q(L - 60, 3)]), { col: '#3c5a8c', dark: '#0c1428', lite: '#d4e4ff', w: 4, r: 3 });
  const g = [pv[0], 134], R = Q.seer(C, { at: [220, 372], scale: 1.06, torso: -2, head: -4, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [330, 470], hand: 'open', abs: 58, dir: [-0.4, 1] }, f: { to: g, hand: 'fist', abs: -4, dir: [0, 1] } });
  R.draw({ back: () => { Q6.chain6(C, [[g[0], g[1] - 6], [g[0] - 1, (g[1] + W.ring[1]) / 2], [W.ring[0], W.ring[1] + 4]], 8, { col: '#d8a840', dark: '#3c2408', lite: '#fff4c0' }); Q6.chain6(C, [[g[0] - 2, g[1] - 4], [g[0] - 14, g[1] - 26], [g[0] - 34, g[1] - 16], [g[0] - 42, g[1] + 26]], 8, { col: '#d8a840', dark: '#3c2408', lite: '#fff4c0' }); } });
  return C.svg();
};
