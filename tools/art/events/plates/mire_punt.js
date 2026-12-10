'use strict';
// The Punt (Rotmire): a flat-bottomed punt nosed into the reeds on black water, its long pole laid across the thwarts and
// one coin left on the seat; pale faces just under the surface beside it.
const { plate, smooth, poly, f, INK } = require('../plate');
module.exports = () => {
  const C = plate('mire_punt', { room: 'mire_drown', crop: { cx: 0.44, zoom: 1.3, cy: 0.5, dim: 0.62 }, light: '#b8c8b0' });
  const HZ = 560;
  // the black water from the far bank down, a little of the sky's light lying on it in streaks
  const wg = 'wg' + C.id_();
  C.def(`<linearGradient id="${wg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a16" stop-opacity="0.75"/><stop offset="0.2" stop-color="#0c1210" stop-opacity="0.94"/><stop offset="1" stop-color="#060908" stop-opacity="1"/></linearGradient>`);
  C.raw(`<rect x="0" y="${HZ}" width="1200" height="${1080 - HZ}" fill="url(#${wg})"/>`);
  for (let i = 0; i < 26; i++) { const y = HZ + 10 + Math.pow(C.r(), 1.6) * 420, x = 100 + C.r() * 1000, l = 30 + C.r() * 120 * (y - HZ) / 300;
    C.raw(`<path d="M${f(x)},${f(y)}l${f(l)},0" stroke="#9aaa98" stroke-width="${f(1 + (y - HZ) / 200)}" opacity="${(0.08 + C.r() * 0.14).toFixed(2)}" stroke-linecap="round"/>`); }
  // the faces under the surface: pale, blurred by the water, eyes shut
  const bl = 'bl' + C.id_(); C.def(`<filter id="${bl}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`);
  for (const [x, y, s, a] of [[150, 790, 0.85, -14], [420, 1000, 1.1, 8], [930, 880, 0.75, 18]]) {
    C.raw(`<g transform="translate(${x},${y}) rotate(${a}) scale(${s})" filter="url(#${bl})" opacity="0.6"><ellipse cx="0" cy="0" rx="34" ry="44" fill="#9aa898"/><ellipse cx="-4" cy="-4" rx="26" ry="34" fill="#c0c8bc" opacity="0.7"/>`
      + `<ellipse cx="-12" cy="-6" rx="9" ry="6" fill="#4e5c52" opacity="0.7"/><ellipse cx="12" cy="-6" rx="9" ry="6" fill="#4e5c52" opacity="0.7"/><path d="M-19,-6q7,4 14,0M5,-6q7,4 14,0" stroke="#2a3630" stroke-width="2.4" fill="none"/>`
      + `<path d="M2,-2l-4,18l7,1" fill="#6a786c" opacity="0.6"/><path d="M-10,26q10,5 20,0" stroke="#3a4840" stroke-width="3.4" fill="none"/><path d="M-30,14q4,22 30,32q26,-10 30,-32" fill="none" stroke="#5a685c" stroke-width="5" opacity="0.4"/></g>`);
    for (const k of [-1, 1]) C.raw(`<path d="M${f(x - 50 * s)},${f(y + k * 22 * s)}q${f(50 * s)},${f(-6 * s)} ${f(100 * s)},0" stroke="#8a9a8a" stroke-width="1.4" fill="none" opacity="0.22"/>`);
  }
  // reeds behind the bow
  const reed = (x0, y0, h, lean, col, w = 5) => { const tip = [x0 + lean, y0 - h]; C.raw(`<path d="M${f(x0)},${f(y0)}Q${f(x0 + lean * 0.2)},${f(y0 - h * 0.6)} ${f(tip[0])},${f(tip[1])}" fill="none" stroke="${INK}" stroke-width="${f(w + 3)}" stroke-linecap="round"/><path d="M${f(x0)},${f(y0)}Q${f(x0 + lean * 0.2)},${f(y0 - h * 0.6)} ${f(tip[0])},${f(tip[1])}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round"/>`); return tip; };
  for (let i = 0; i < 46; i++) { const x = 760 + C.r() * 460, y = 600 + C.r() * 120, h = 200 + C.r() * 260, t = reed(x, y, h, (C.r() - 0.4) * 120, C.r() < 0.5 ? '#2e3824' : '#3a4628', 4 + C.r() * 3);
    if (C.r() < 0.18) C.raw(`<path d="M${f(t[0] - 2)},${f(t[1] + 70)}l4,0l1,40l-6,0Z" fill="#3a2a1a" stroke="${INK}" stroke-width="2"/><rect x="${f(t[0] - 6)}" y="${f(t[1] + 70)}" width="12" height="40" rx="6" fill="#4a3220" stroke="${INK}" stroke-width="3"/>`); }
  // the punt: square-ended, flat, lying from the near stern (lower left) to the bow pushed into the reeds
  const S = [190, 905], B = [900, 590], L = Math.hypot(B[0] - S[0], B[1] - S[1]), u = [(B[0] - S[0]) / L, (B[1] - S[1]) / L], n = [-u[1], u[0]];
  const P = (t, k) => [S[0] + (B[0] - S[0]) * t + n[0] * k * (1 - t * 0.2), S[1] + (B[1] - S[1]) * t + n[1] * k * (1 - t * 0.2)];
  const HW = 74, DROP = 46;
  // its reflection in the black water, broken by ripples
  { const r1 = P(0, HW), r2 = P(1, HW); C.raw(`<path d="M${f(r1[0])},${f(r1[1] + DROP)}L${f(r2[0])},${f(r2[1] + DROP * 0.8)}L${f(r2[0])},${f(r2[1] + DROP * 2.2)}L${f(r1[0])},${f(r1[1] + DROP * 2.6)}Z" fill="#2a2014" opacity="0.45"/>`);
    for (let k = 0; k < 6; k++) { const t = C.r(); const q = P(t, HW); C.raw(`<path d="M${f(q[0] - 40)},${f(q[1] + DROP * (1.2 + C.r()))}l${f(80 + C.r() * 60)},0" stroke="#0a100e" stroke-width="4" opacity="0.8"/>`); } }
  // ripples where it sits
  for (let k = 0; k < 3; k++) C.raw(`<path d="${smooth([P(-0.08, -HW - 20 - k * 22), P(0.5, -HW - 30 - k * 26), P(1.04, -HW - 10 - k * 18)], false)}" fill="none" stroke="#7a8a7a" stroke-width="2" opacity="${0.25 - k * 0.06}"/>`);
  const s1 = P(0, -HW), s2 = P(0, HW), b1 = P(1, -HW), b2 = P(1, HW);
  // the near side and the stern's end, then the floor inside and the far side's inner face
  C.cel(poly([s2, b2, [b2[0], b2[1] + DROP * 0.8], [s2[0], s2[1] + DROP]]), '#3a2c1e', { w: 5.5, rim: [-3, -4], shadow: poly([[s2[0], s2[1] + 16], [b2[0], b2[1] + 14], [b2[0], b2[1] + 60], [s2[0], s2[1] + 60]]) });
  C.cel(poly([s1, s2, [s2[0], s2[1] + DROP], [s1[0], s1[1] + DROP * 0.9]]), '#2e2218', { w: 5.5, rim: [-3, -4] });
  for (const k of [0.3, 0.6]) C.line(`M${f(s2[0] + (b2[0] - s2[0]) * 0.02)},${f(s2[1] + DROP * k)}L${f(b2[0])},${f(b2[1] + DROP * 0.8 * k)}`, { w: 2, col: '#140e08', op: 0.8 });
  C.cel(poly([P(0.02, -HW + 10), P(0.98, -HW + 10), P(0.98, HW - 10), P(0.02, HW - 10)]), '#1e1610', { w: 4, hatch: 0.3, shadow: poly([P(0, -HW), P(1, -HW), P(1, 0), P(0, 0)]) });
  for (let k = -2; k <= 2; k++) C.line(`M${f(P(0.03, k * 20)[0])},${f(P(0.03, k * 20)[1])}L${f(P(0.97, k * 20)[0])},${f(P(0.97, k * 20)[1])}`, { w: 2, col: '#0c0806', op: 0.6 });
  // black water in its bottom
  C.raw(`<path d="${smooth([P(0.2, 10), P(0.4, 40), P(0.6, 30), P(0.5, -10), P(0.3, -16)], true)}" fill="#0a100e" opacity="0.7"/>`);
  // the gunwales: the rim's thick plank tops
  for (const k of [-HW, HW]) C.cel(poly([P(0, k - 8), P(1, k - 7), P(1, k + 7), P(0, k + 8)]), '#5a4630', { w: 4.5, rim: [-2, -3], rimW: 5 });
  C.cel(poly([P(-0.01, -HW - 8), P(0.03, -HW - 8), P(0.03, HW + 8), P(-0.01, HW + 8)]), '#5a4630', { w: 4.5 });
  C.cel(poly([P(0.97, -HW - 7), P(1.01, -HW - 7), P(1.01, HW + 7), P(0.97, HW + 7)]), '#5a4630', { w: 4.5 });
  // the thwarts; the middle one the seat, the coin on it
  for (const t of [0.28, 0.52, 0.78]) C.cel(poly([P(t - 0.025, -HW), P(t + 0.025, -HW), P(t + 0.025, HW), P(t - 0.025, HW)]), '#6a5438', { w: 4.5, shadow: poly([P(t, -HW), P(t + 0.03, -HW), P(t + 0.03, HW), P(t, HW)]), rim: [-2, -3] });
  const cp = P(0.52, 22);
  C.raw(`<ellipse cx="${f(cp[0])}" cy="${f(cp[1])}" rx="15" ry="9" transform="rotate(-22 ${f(cp[0])} ${f(cp[1])})" fill="#8e9290" stroke="${INK}" stroke-width="3.5"/><ellipse cx="${f(cp[0] - 3)}" cy="${f(cp[1] - 2)}" rx="8" ry="4" transform="rotate(-22 ${f(cp[0])} ${f(cp[1])})" fill="#c8ccc8" opacity="0.7"/>`);
  C.lightPool(cp[0], cp[1], 60, '#c8d4c8', 0.25);
  // the waterline along the near side
  { const w1 = P(0, HW), w2 = P(1, HW); C.raw(`<path d="M${f(w1[0] - 10)},${f(w1[1] + DROP * 0.75)}L${f(w2[0] + 10)},${f(w2[1] + DROP * 0.62)}L${f(w2[0] + 10)},${f(w2[1] + DROP + 6)}L${f(w1[0] - 10)},${f(w1[1] + DROP + 8)}Z" fill="#0a100e" opacity="0.85"/><path d="M${f(w1[0] - 14)},${f(w1[1] + DROP * 0.75)}L${f(w2[0] + 14)},${f(w2[1] + DROP * 0.62)}" stroke="#8a9a8a" stroke-width="2" opacity="0.4"/>`); }
  // the pole across the thwarts, running past the bow into the reeds
  const p0 = P(0.06, -30), p1 = [B[0] + u[0] * 170 + n[0] * -60, B[1] + u[1] * 170 + n[1] * -60];
  C.raw(`<path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="#7a6446" stroke-width="9" stroke-linecap="round"/><path d="M${f(p0[0])},${f(p0[1] - 2)}L${f(p1[0])},${f(p1[1] - 2)}" stroke="#b8a888" stroke-width="2" opacity="0.5"/>`);
  // reeds in front of the bow, so it reads pushed in among them
  for (let i = 0; i < 22; i++) { const x = 820 + C.r() * 360, y = 700 + C.r() * 120; reed(x, y, 160 + C.r() * 220, (C.r() - 0.4) * 100, C.r() < 0.5 ? '#2a3422' : '#36422a', 4 + C.r() * 3); }
  C.safe('coin', cp[0], cp[1]);
  return C.svg();
};
