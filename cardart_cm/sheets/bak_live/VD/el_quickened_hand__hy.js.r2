'use strict';
// Quickening (EE, 2026-12-23; replaces the old gear). A writing slope by one candle, very close. His hand drives the quill along the line so fast that it stands in the air four times over, each older one fainter -> under each the
// stroke it wrote is still wet with the course -> finished pages fly off the slope. Layers: panelling -> pages in the air -> slope, sheet -> script -> three after-hands, oldest first -> the hand, its sleeve out of the frame.
const N24 = require('../parts_el24'), X = require('../parts_el11'), {   // EV1: in the lightning version the letters themselves glow
  E9, A, PV, M, E, E5, V3, hy, G, P, ln, rect, PL, SOFT, INK, mix, rng, smooth, grad, clip, len, lerp } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_quickened_hand', { land: [520, 380], course }), cl = M.CC[course][3], cd = [1030, 288], n = X.studyNook(C, { L: [cd[0], cd[1] - 140] }), r = rng(6);
  // the shelf-top behind the slope: candle, ink
  rect(C, -10, 268, 1140, 60, n.col('#8a6440', 700, 280), `stroke="${INK}" stroke-width="4"`); ln(C, [[-10, 271], [1130, 271]], 2.6, '#e8b878', 0.6); PV.halo(C, [cd[0], cd[1] - 136], 420, 0.75, '#ffc070');
  // the slope: a leaning board, its sheet
  const S = (u, v) => { const y = 312 + 330 * v, k = 0.9 + 0.22 * v; return [560 + (u - 0.5) * 1130 * k, y]; }, bd = [S(0.0, 0), S(1.0, 0), S(1.0, 1), S(0.0, 1)]; P(C, PL([[S(0, 0)[0], S(0, 0)[1] - 13], [S(1, 0)[0], S(1, 0)[1] - 13], S(1, 0), S(0, 0)]), '#c89a60', `stroke="${INK}" stroke-width="4"`); P(C, PL(bd), grad(C, [[0, '#7a5634'], [1, '#4a3220']]), `stroke="${INK}" stroke-width="5"`);
  for (let i = 0; i < 60; i++) { const v = r(), u = r(); ln(C, [S(u, v), S(u + 0.03 + r() * 0.08, v + 0.004)], 1.6, r() < 0.6 ? '#2a1a0e' : '#b88a58', 0.45); }
  const sh = [S(0.035, 0.07), S(0.93, 0.05), S(0.96, 1.05), S(0.02, 1.05)]; P(C, PL(sh.map(p => [p[0] + 5, p[1] + 7])), '#000', `opacity="0.5" ${SOFT}`); P(C, PL(sh), grad(C, [[0, '#c4ac80'], [0.5, '#dcc698'], [1, '#e8d4a8']], 'x1="0" y1="0" x2="1" y2="0.2"'), 'stroke="#2a1c10" stroke-width="3.4"'); for (let i = 0; i < 90; i++) { const p = S(0.06 + r() * 0.86, 0.1 + r() * 0.9); C.raw(`<ellipse cx="${G(p[0])}" cy="${G(p[1])}" rx="${G(2 + r() * 12)}" ry="${G(1 + r() * 3)}" fill="${r() < 0.5 ? '#a88c5c' : '#fff4d4'}" opacity="0.25"/>`); }
  // written lines above: dry ink
  for (const [v, u1, z] of [[0.13, 0.9, 11], [0.235, 0.91, 12]]) for (const w of X.cursive(S(0.075, v)[0], S(u1, v)[0], () => S(0, v)[1], z, { seed: Math.round(v * 90) })) P(C, smooth(w, false, 0.6), 'none', 'stroke="#3a2818" stroke-width="2.6" stroke-linecap="round" opacity="0.85"');
  // candle
  X.candle11(C, cd, 1);
  for (const [p, w, h, a, o] of [[[96, 96], 118, 150, -24, { curl: 0.34, seed: 3 }], [[232, 196], 78, 100, 16, { curl: -0.3, seed: 5, dim: 0.2 }], [[462, 58], 60, 78, -12, { curl: 0.36, seed: 9, dim: 0.34 }], [[978, 66], 88, 108, 28, { curl: 0.3, seed: 6, dim: 0.1 }]]) X.flySheet(C, course, p, w, h, a, o);
  // hands: where the nib was, oldest first
  const N = [[196, 446], [342, 456], [492, 470], [650, 488]], k = 1.12;
  const base = x => { const c = N.map(p => p[0]); let i = Math.max(0, Math.min(2, c.findIndex(v => v > x) - 1)); if (x > c[2]) i = 2; const t = (x - c[i]) / (c[i + 1] - c[i]); return N[i][1] + (N[i + 1][1] - N[i][1]) * t; };
  for (const [i, p] of N.entries()) { const last = i === 3, H = X.penHand(C, p, k, course, { seed: 4 + i, light: last ? 0.8 : 0.5, a: [-6, -3, -5, 0][i] });
    if (last) X.wetScript(C, course, X.cursive(88, 655, base, 33, { seed: 14, gap: 0.3, wide: 1.55 }), 8, { seed: 5, live: [] });;
    if (last && course === 'lightning') N24.liveScript24(C, X.cursive(88, 655, base, 33, { seed: 14, gap: 0.3, wide: 1.55 }), { seed: 5 }); else if (last && course !== 'water' && course !== 'toxin') for (const [i, x] of [120, 164, 228, 300, 352, 420, 478, 540, 592, 634].entries()) M.lick(C, course, [x, base(x) - [8, 2, 12, 4, 0, 10, 2, 8, 0, 6][i]], [40, 30, 52, 36, 58, 42, 62, 46, 56, 40][i] * (course === 'void' ? 0.6 : course === 'frost' ? 0.8 : 1.05), { seed: 5 + i });
    if (last) { H.draw(); H.sleeve([1190, 560]); } else { const id = 'gh' + C.id_(); C.def(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${p[0] + 40}" y1="0" x2="${p[0] + 250}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1240" height="740"><rect x="-60" y="-60" width="1240" height="740" fill="url(#${id}g)"/></mask>`); C.raw(`<g mask="url(#${id})" opacity="${[0.42, 0.6, 0.78][i]}">`); H.draw(); C.raw('</g>'); } }
  X.flySheet(C, course, [124, 560], 210, 150, -13, { curl: 0.26, seed: 12, live: 4 });
  return C.svg();
};
module.exports.courses = true;
