'use strict';
// Scarlet Line (or_scarlet_line; OT, 2026-12-23). An open palace arcade at dusk. The Fatebinder, on her knees, has drawn one red line across the paving with a long brush, its tip still wet at the near end -> the line runs straight to a foe's hem -> and on up its body as a red cut: it staggers back, its cleaver flung wide.
// Anchor: the line. Layers: arcade, paving -> line -> foe, cut -> her far hand -> her -> brush -> near fist.
const { K, A, PV, Q, T3, hy, f, INK, SOFT, body, PL, S, line, foe, loggia, shade, D2, L2 } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_scarlet_line', { land: [700, 300] }), lit = '#ffd0a0'; loggia(C);
  const nib = [572, 584], ft = [822, 486], g = [516, 480];
  // the line on the stones: broad and wet near us, narrow far off
  { const n = [0.25, 1], q = (t, o) => { const p = L2(nib, ft, t), w = 15 - 8 * t; return [p[0] + n[0] * o * w, p[1] + n[1] * o * w + Math.sin(t * 9) * 2]; }, e = [...Array.from({ length: 15 }, (_, i) => q(i / 14, -0.6)), ...Array.from({ length: 15 }, (_, i) => q(1 - i / 14, 0.6))]; C.raw(`<path d="${S(e)}" fill="#b01c18" stroke="#3c0606" stroke-width="4" stroke-linejoin="round"/>`); line(C, Array.from({ length: 13 }, (_, i) => q(0.05 + i / 14, -0.24)), 2.6, '#ff9c88', 0.7); C.raw(`<ellipse cx="${nib[0]}" cy="${nib[1] + 3}" rx="24" ry="10" fill="#b01c18" stroke="#3c0606" stroke-width="4"/><path d="M${nib[0] - 12},${nib[1] - 1}q10,-5 22,-2" stroke="#ff9c88" stroke-width="2.6" fill="none"/>`); }
  shade(C, 890, 492, 150, 12); shade(C, 316, 604, 190, 12);
  const F = foe(C, [868, 492], 0.86, -1, { L: [560, 420], lit, head: 10, bend: [22, 6, -14, -30, -40], near: { sh: [-6, -286], el: [66, -270], wr: [110, -350], hand: 'open' } }); F.cleaver([-118, -276], [-160, -346], -128, 1, 1.0);
  // the cut: the same line going on up its robe from the hem to the breast, tapering, wet, a few drops
  { const p = [F.z(50, -4), F.z(40, -70), F.z(24, -140), F.z(10, -206), F.z(-4, -262)]; C.raw(`<path d="${A.ribD(p, [7, 6, 9, 8, 1], 40, 0.06, 3)}" fill="#c0221a" stroke="#2c0403" stroke-width="4" stroke-linejoin="round"/><path d="${A.ribD(p.slice(1), [0.4, 2.4, 2.6, 0.3], 40, 0, 3)}" fill="#3c0404"/>`); T3.thinRun(C, [[p[2][0] + 3, p[2][1] + 4], [p[2][0] - 4, p[2][1] + 40], [p[2][0] - 3, p[2][1] + 66]], 5, 2); for (const [x, y, z] of [[-70, -90, 4], [-52, -128, 5], [-84, -48, 3.4]]) { const e = F.z(50 - x, y); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${z}" fill="#b01c18" stroke="#2c0403" stroke-width="2"/>`); } }
  // the brush: a long bamboo stem, a collar, a full wet head whose tip stands on the line
  const l = Math.hypot(nib[0] - g[0], nib[1] - g[1]), u = [(nib[0] - g[0]) / l, (nib[1] - g[1]) / l], n = [-u[1], u[0]], q = (s, o) => [g[0] + u[0] * s + n[0] * o, g[1] + u[1] * s + n[1] * o], an = Math.atan2(u[1], u[0]) / D2;
  const brush = () => { body(C, PL([q(-104, -6), q(l - 44, -7), q(l - 44, 7), q(-104, 6)]), { col: '#c8a060', dark: '#4c3014', lite: '#fff0c0', w: 4.6, r: 3 }); for (const s of [-70, -20, 34]) line(C, [q(s, -7), q(s, 7)], 3, '#4c3014'); body(C, PL([q(l - 50, -9), q(l - 34, -10), q(l - 34, 10), q(l - 50, 9)]), { col: '#3c3440', dark: '#0c0a10', lite: '#d0c0d8', w: 4, r: 3 }); body(C, S([q(l - 35, -9), q(l - 22, -12), q(l - 8, -6), q(l + 2, 0), q(l - 8, 6), q(l - 22, 12), q(l - 35, 9)], 0.7), { col: '#8c1a18', dark: '#240404', lite: '#ff9c88', w: 4, r: 4 }); };
  Q.seer(C, { cls: 'oracle_fatebinder', at: [322, 440], scale: 1.12, torso: 20, head: 6, kneel: 1, hide: ['quill'], lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g, hand: 'fist', abs: an - 90, dir: [0, 1] }, f: { to: q(58, 0), hand: 'fist', abs: an - 74, dir: [0.1, 1] } }).draw({ back: brush });
  return C.svg();
};
