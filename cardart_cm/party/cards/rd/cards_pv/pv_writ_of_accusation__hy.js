'use strict';
// Writ of Accusation. OBJECT (still life): a long writ sweeping up across the whole card with many hanging seals.
// Chain: a long writ unrolls through the air from its roll at the lower left, sweeping up to its free end at the upper
// right, turning as it goes (narrower where it twists, its back showing darker) -> rows of close ink writing down it, a
// red-and-blue drop initial at its head (flourish, no letter), a rubric line in red -> its free end curling back and
// casting a soft shadow on the sheet -> a dozen seals on ribbons hanging from its lower edge, each different: wax red,
// dark red, green, brown; big and small; long and short ribbons; swinging at different angles, two with broken edges.
// Layers: shadow under the sheet -> sheet -> writing -> initial -> curl + its shadow -> roll -> ribbons -> seals.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_writ_of_accusation', { land: [600, 240] });
  P.inkDefs(C);
  C.def(`<filter id="wsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`);
  let z = 21; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const P0 = [190, 440], c1 = [430, 320], c2 = [760, 150], P3 = [985, 150], Wd = 150;
  const B = t => { const u = 1 - t; return [u * u * u * P0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * P3[1]]; };
  const Nv = t => { const a = B(Math.max(0, t - 0.01)), b = B(Math.min(1, t + 0.01)), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]); return [d[1] / l, -d[0] / l]; };   // toward the sheet's top edge (up)
  const kw = t => 0.62 + 0.38 * Math.abs(Math.cos(Math.PI * (1.7 * t + 0.1)));   // the twist: the sheet narrows where it turns
  const S2 = (t, v) => { const p = B(t), n = Nv(t), w = Wd / 2 * kw(t); return [p[0] + n[0] * w * v, p[1] + n[1] * w * v]; };
  const N = 60, top = [], bot = []; for (let i = 0; i <= N; i++) { top.push(S2(i / N, 1)); bot.push(S2(i / N, -1)); }
  const sheetD = 'M' + [...top, ...bot.slice().reverse()].map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  C.raw(`<path d="${sheetD}" fill="#000" opacity="0.35" transform="translate(14,26)" filter="url(#wsoft)"/>`);
  // the sheet, shaded darker where it turns (narrow), lit where it faces us
  C.raw(`<path d="${sheetD}" fill="#e6d8b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  for (let i = 0; i < N; i++) { const t = i / N, k = kw(t); if (k < 0.8) C.raw(`<path d="M${[S2(t, 1), S2(t + 1 / N, 1), S2(t + 1 / N, -1), S2(t, -1)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#6a5434" opacity="${f((0.8 - k) * 1.4)}"/>`); }
  C.raw(`<path d="M${top.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#fff4dc" stroke-width="2" fill="none" opacity="0.8"/>`);
  // writing: close rows of ink along the sheet, word-gaps and line ends uneven; a red rubric row; the initial at the head
  for (let r = 0; r < 8; r++) { const v = 0.72 - r * 0.19, red = r === 1; let t = 0.08;
    while (t < (v > 0 ? 0.86 : 0.93)) { const L = 0.015 + rnd() * 0.04, t1 = Math.min(0.94, t + L), pts = []; for (let q = t; q <= t1; q += 0.004) pts.push(S2(q, v));
      if (pts.length > 1) C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${red ? '#9a2a1a' : '#3a2a1a'}" stroke-width="${f(2.6 * kw(t))}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
      t = t1 + 0.008 + rnd() * 0.012; } }
  { const q = [S2(0.87, 0.7), S2(0.915, 0.7), S2(0.915, 0.05), S2(0.87, 0.05)]; C.raw(`<path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#9a2a1a" stroke="#c8a040" stroke-width="2.4"/>`);
    const c = A.lerp2(q[0], q[2], 0.5); C.raw(`<path d="M${f(c[0] - 8)},${f(c[1] + 8)}q-6,-14 6,-18q12,-2 8,12q-4,8 -12,4" stroke="#3a5aa0" stroke-width="3" fill="none"/><circle cx="${f(c[0] + 2)}" cy="${f(c[1] - 2)}" r="3" fill="#e8c050"/>`); }
  // the free end curling back over itself, with its shadow on the sheet just below
  { const e0 = S2(1, 1), e1 = S2(1, -1), d = [e1[0] - e0[0], e1[1] - e0[1]], n = Nv(1), back = [-n[1], n[0]];
    C.raw(`<path d="M${f(e0[0] - 30)},${f(e0[1] + 10)}L${f(e1[0] - 30)},${f(e1[1] + 10)}" stroke="#000" stroke-width="22" opacity="0.3" filter="url(#wsoft)"/>`);
    const cp = [[e0[0], e0[1]], [e0[0] - back[0] * 30 + 10, e0[1] - back[1] * 30 - 26], [e1[0] - back[0] * 30 + 10, e1[1] - back[1] * 30 - 26], [e1[0], e1[1]]];
    C.raw(`<path d="M${f(cp[0][0])},${f(cp[0][1])}Q${f(cp[1][0] + 20)},${f(cp[1][1])} ${f(cp[1][0] - 10)},${f(cp[1][1] + 20)}L${f(cp[2][0] - 10)},${f(cp[2][1] + 20)}Q${f(cp[2][0] + 20)},${f(cp[2][1])} ${f(cp[3][0])},${f(cp[3][1])}Z" fill="#c8b48c" stroke="${INK}" stroke-width="2.6"/>`); }
  // the roll at the lower left: the rest of the writ still wound, its spiral end toward us
  { const a = S2(0, 1), b = S2(0, -1), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]);
    AL.tube(C, [[a[0] - 18, a[1] - 6], [b[0] - 18, b[1] - 6]], 46, 46, { col: '#d8c8a0', dark: '#6a5434', lite: '#f6ecd4', spec: '#ffffff', lx: 1, w: 2.6 });
    const e = [b[0] - 18, b[1] - 6]; let sp = ''; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 5, r = 4 + i * 0.5; sp += (i ? 'L' : 'M') + f(e[0] + Math.cos(t) * r * 0.5) + ',' + f(e[1] + Math.sin(t) * r); }
    C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="12" ry="23" fill="#c8b48c" stroke="${INK}" stroke-width="2.4"/><path d="${sp}" stroke="#6a5434" stroke-width="1.4" fill="none"/>`); }
  // ---- the seals: hung on ribbons from the lower edge, each its own
  const ts = [0.1, 0.17, 0.27, 0.33, 0.42, 0.5, 0.56, 0.64, 0.71, 0.79, 0.85, 0.92];
  const wax = ['#a02818', '#6a140e', '#3a6a2a', '#a02818', '#7a4a1a', '#a02818', '#6a140e', '#a02818', '#3a6a2a', '#a02818', '#7a4a1a', '#a02818'], rib = ['#8a2a1a', '#2a3a6a', '#d8c070', '#8a2a1a', '#2a3a6a', '#8a2a1a'];
  ts.forEach((t, i) => { const a = S2(t, -0.92), len = 50 + rnd() * 80, sw = (rnd() - 0.5) * 40 * Math.PI / 180, end = [a[0] + Math.sin(sw) * len, a[1] + Math.cos(sw) * len], r = 9 + rnd() * 9, col = wax[i];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + end[0]) / 2 + 6)},${f((a[1] + end[1]) / 2)} ${f(end[0])},${f(end[1])}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + end[0]) / 2 + 6)},${f((a[1] + end[1]) / 2)} ${f(end[0])},${f(end[1])}" stroke="${rib[i % 6]}" stroke-width="3.6" fill="none"/>`);
    const c = [end[0], end[1] + r * 0.8], broken = i === 4 || i === 9;
    const blob = Array.from({ length: 14 }, (_, k) => { const an = k / 14 * Math.PI * 2, rr = r * (0.9 + rnd() * 0.18) * (broken && an > 0.3 && an < 1.5 ? 0.62 : 1); return [c[0] + Math.cos(an) * rr, c[1] + Math.sin(an) * rr * 0.92]; });
    C.raw(`<path d="${K.smooth(blob, true, 0.5)}" fill="${col}" stroke="${INK}" stroke-width="2.2"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * 0.55)}" fill="none" stroke="#000" stroke-width="1.6" opacity="0.4"/><path d="M${f(c[0] - r * 0.5)},${f(c[1] - r * 0.4)}A${f(r * 0.7)},${f(r * 0.7)} 0 0 1 ${f(c[0] + r * 0.4)},${f(c[1] - r * 0.55)}" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.5"/>`);
    if (broken) C.raw(`<path d="M${f(c[0] + r * 0.4)},${f(c[1] + r * 0.2)}l${f(r * 0.3)},${f(-r * 0.2)}l${f(-r * 0.1)},${f(r * 0.5)}" stroke="#2a0806" stroke-width="1.6" fill="none"/>`); });
  return C.svg();
};
