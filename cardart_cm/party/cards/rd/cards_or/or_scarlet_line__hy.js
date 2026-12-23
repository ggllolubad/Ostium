'use strict';
// Scarlet Line (or_scarlet_line; OT, 2026-12-23). An open palace arcade at dusk. The Fatebinder, on her knees, has drawn one red line across the paving with a long brush, its tip still wet at the near end -> the line runs straight to a foe's hem -> and its breast has opened there: it staggers back, its cleaver flung wide.
// Anchor: the line. Layers: arcade, paving -> line -> foe, cut -> her far hand -> her -> brush -> near fist.
const { K, A, PV, Q, T3, hy, f, INK, SOFT, body, PL, S, line, foe, loggia, shade, D2, L2 } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_scarlet_line', { land: [700, 300] }), lit = '#ffd0a0'; loggia(C);
  const nib = [572, 584], ft = [822, 486], g = [516, 480];
  // the line on the stones: broad and wet near us, narrow far off
  { const n = [0.25, 1], q = (t, o) => { const p = L2(nib, ft, t), w = 15 - 8 * t; return [p[0] + n[0] * o * w, p[1] + n[1] * o * w + Math.sin(t * 9) * 2]; }, e = [...Array.from({ length: 15 }, (_, i) => q(i / 14, -0.6)), ...Array.from({ length: 15 }, (_, i) => q(1 - i / 14, 0.6))]; C.raw(`<path d="${S(e)}" fill="#b01c18" stroke="#3c0606" stroke-width="4" stroke-linejoin="round"/>`); line(C, Array.from({ length: 13 }, (_, i) => q(0.05 + i / 14, -0.24)), 2.6, '#ff9c88', 0.7); C.raw(`<ellipse cx="${nib[0]}" cy="${nib[1] + 3}" rx="24" ry="10" fill="#b01c18" stroke="#3c0606" stroke-width="4"/><path d="M${nib[0] - 12},${nib[1] - 1}q10,-5 22,-2" stroke="#ff9c88" stroke-width="2.6" fill="none"/>`); }
  shade(C, 890, 492, 150, 12); shade(C, 316, 604, 190, 12);
  const F = foe(C, [868, 492], 0.86, -1, { L: [560, 420], lit, head: 10, bend: [22, 6, -14, -30, -40], near: { sh: [-6, -286], el: [66, -270], wr: [110, -350], hand: 'open' } }); F.cleaver([-118, -276], [-160, -346], -128, 1, 1.0);
  // the cut: at the end of the line its breast has opened: a rounded wet wound, and thin broken runs from it down the robe to the hem, where the line begins
  { const w = F.z(6, -232), P = (x, y) => [w[0] + x, w[1] + y], bl = (q, col, x = '') => C.raw(`<path d="${S(q, 0.85)}" fill="${col}" ${x}/>`), run = (q, ws) => { const d = A.ribD(q, ws, 40, 0.1, 3); C.raw(`<path d="${d}" fill="#b01c18" stroke="#2c0403" stroke-width="3" stroke-linejoin="round"/>`); line(C, q.map(e => [e[0] - 1.4, e[1]]).slice(0, -1), 1.3, '#ff9c88', 0.6); };
    const h = F.z(46, -4), k = t => L2(P(0, 14), h, t), o = (t, x) => { const e = k(t); return [e[0] + x, e[1]]; };
    run([P(-4, 10), o(0.16, -7), o(0.3, -2), o(0.42, -8)], [6, 3.4, 3, 5]); run([o(0.5, -4), o(0.6, -9), o(0.74, -1), o(0.86, -4), h], [1.6, 3, 2.6, 3.4, 6]); run([P(11, 12), P(14, 30), P(11, 46)], [5, 2.6, 4]);
    bl([P(-9, -30), P(3, -36), P(11, -26), P(8, -15), P(20, -6), P(17, 10), P(9, 22), P(-3, 20), P(-14, 24), P(-20, 10), P(-13, -4), P(-16, -18)], '#a81a16', 'stroke="#2c0403" stroke-width="4"'); bl([P(0, -24), P(4, -22), P(3, -12), P(7, -3), P(4, 7), P(-3, 10), P(-6, 4), P(-2, -7), P(-4, -16)], '#5c0808'); line(C, [P(1, -19), P(0, -8), P(2, 0), P(-1, 6)], 3, '#2c0303', 0.9);
    for (const q of [[P(-14, 8), P(-16, 14), P(-11, 19)], [P(12, -4), P(15, 3), P(12, 11)], [P(5, -31), P(8, -26), P(6, -20)]]) line(C, q, 2.4, '#ffa898', 0.8);
    for (const [x, y, z] of [[-26, 8, 3.4], [-34, -10, 2.4], [27, 24, 2.6]]) { const e = P(x, y); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${z}" fill="#b01c18" stroke="#2c0403" stroke-width="1.8"/>`); } }
  // the brush: a long bamboo stem, a collar, a full wet head whose tip stands on the line
  const l = Math.hypot(nib[0] - g[0], nib[1] - g[1]), u = [(nib[0] - g[0]) / l, (nib[1] - g[1]) / l], n = [-u[1], u[0]], q = (s, o) => [g[0] + u[0] * s + n[0] * o, g[1] + u[1] * s + n[1] * o], an = Math.atan2(u[1], u[0]) / D2;
  const brush = () => { body(C, PL([q(-104, -6), q(l - 44, -7), q(l - 44, 7), q(-104, 6)]), { col: '#c8a060', dark: '#4c3014', lite: '#fff0c0', w: 4.6, r: 3 }); for (const s of [-70, -20, 34]) line(C, [q(s, -7), q(s, 7)], 3, '#4c3014'); body(C, PL([q(l - 50, -9), q(l - 34, -10), q(l - 34, 10), q(l - 50, 9)]), { col: '#3c3440', dark: '#0c0a10', lite: '#d0c0d8', w: 4, r: 3 }); body(C, S([q(l - 35, -9), q(l - 22, -12), q(l - 8, -6), q(l + 2, 0), q(l - 8, 6), q(l - 22, 12), q(l - 35, 9)], 0.7), { col: '#8c1a18', dark: '#240404', lite: '#ff9c88', w: 4, r: 4 }); };
  Q.seer(C, { cls: 'oracle_fatebinder', at: [322, 440], scale: 1.12, torso: 20, head: 6, kneel: 1, hide: ['quill'], lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g, hand: 'fist', abs: an - 90, dir: [0, 1] }, f: { to: q(58, 0), hand: 'fist', abs: an - 74, dir: [0.1, 1] } }).draw({ back: brush });
  return C.svg();
};
