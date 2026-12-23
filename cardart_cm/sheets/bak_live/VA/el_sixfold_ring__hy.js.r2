'use strict';
// The Sixfold Ring (EE, 2026-12-23). A round baptistery by night, seen from its gallery. Six tall candle stands in a ring, five already burning, each with another course; he puts his finger to the sixth wick and it takes his own ->
// the foe in the middle is lit, and touched, from six sides. No lines between them (no wheel). Everything on one floor plan. Layers: hall -> far stands -> foe -> near stands -> him, finger, sixth flame.
const N = require('../parts_el24'), X = require('../parts_el17'), { E9, K, A, PV, M, E4, E5, E6, V3, hy, G, foe7, him7, solid, SOFT, PL } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sixfold_ring', { land: [640, 220], course }), i0 = M.COURSES.indexOf(course), CS = Array.from({ length: 6 }, (_, k) => M.COURSES[(i0 + k) % 6]), c = X.roundBaptistery(C, { v: [640, -388] }), R = 1.92, HT = 1.22;
  // 0 = the sixth, his; then round the ring
  const T = [236, 167, 112, 50, 350, 294].map((d, i) => { const t = d * Math.PI / 180; return { x: Math.cos(t) * R, z: c.zc + Math.sin(t) * R, cs: CS[i], i }; }), mid = c.P(0, 0, c.zc);
  // each flame's light on the floor, reaching for the middle
  for (const q of T) { const b = c.P(q.x, 0, q.z), m = X.lerp(b, mid, 0.4), k = c.s(q.z), id = 'fl' + C.id_(), col = q.cs === 'void' ? '#8a4ad0' : M.CC[q.cs][3]; C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="0.62"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.24"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); C.raw(`<ellipse cx="${G(m[0])}" cy="${G(m[1])}" rx="${G(k * 1.5)}" ry="${G(k * 0.95)}" fill="url(#${id})"/>`); PV.halo(C, b, k * 0.7, 0.4, col); }
  const stand = q => { const S = X.pricket(C, c, q.x, q.z, q.i ? HT : 0.98, M.CC[q.cs][3]); M.light(C, q.cs, [S.wick[0], S.wick[1] - 14], S.s * 0.55, 0.8); return S; }, flame = (q, S, z = q.cs === 'void' ? 0.26 : 0.34) => { if (q.cs === 'toxin' || q.cs === 'water') { const k = z * S.s / 150, col = q.cs === 'water' ? { col: '#4fb0de', lt: '#ffffff', edge: '#0d3048', spec: 1.6, amb: 0.45 } : {}; E9.wet(C, () => C.raw(`<path d="${X.smooth(V3.upFlame([S.wick[0], S.wick[1] + 6], k), true, 0.8)}" fill="#000"/><circle cx="${G(S.wick[0] + 22 * k * 2)}" cy="${G(S.wick[1] - 150 * k)}" r="${G(8 * k)}" fill="#000"/>`), `filterUnits="userSpaceOnUse" x="${G(S.wick[0] - 80)}" y="${G(S.wick[1] - 170)}" width="160" height="220" color-interpolation-filters="sRGB"`, { sm: 1.6, h: 3, ...col }); } else if (q.cs === 'lightning') X.spark17(C, S.wick, Math.min(z * S.s * 1.45, S.wick[1] - 9), 3 + q.i); else M.lick(C, q.cs, [S.wick[0], S.wick[1] + 5], Math.min(z * S.s, (S.wick[1] - 6) / 1.4), { seed: 3 + q.i }); };
  for (const q of T.filter(q => q.z > c.zc).sort((a, b) => b.z - a.z)) flame(q, stand(q));
  X.contact(C, mid, 0.62);
  const F = foe7(C, c, [0, c.zc], { L: [640, 200], lit: '#fff0d8', glow: 0.3, bend: [0, 4, 10, 20, 24], dy: [0, 0, 2, 6, 8], face: -1, head: -4, eyes: 'wide', seed: 5, near: { sh: [6, -286], el: [-72, -250], wr: [-90, -334], hand: 'open' } }); F.axe([44, -282], [112, -262], [136, -344], -78, 92, 60, -1, 64);
  // lit from six sides: each course catches where its own flame can see him
  const spots = [[15, 0.6, 24], [21, 0.8, 17], [22, -0.25, 15], [15.5, -0.76, 18], [7.5, -0.6, 21], [5, 0.45, 22]]; spots.forEach(([a, b, r], i) => { const h = F.at(a, b); solid(C, F, () => CS[i] === 'toxin' ? N.slime24(C, h, r * (i ? 1.2 : 1.35), { seed: 3 + i, h: 0.5, a: i % 2 ? -8 : 8, flip: i % 2 ? -1 : 1, drops: 10, runs: i ? N.RUNS_S : undefined })   /* EV1: no lips */ : X.hit11(C, CS[i], h, r * (i ? 1 : 1.35), { dir: [b > 0 ? 1 : -1, 0.1], seed: 3 + i, avoid: F.keep(26) })); }); F.eyes();
  for (const q of T.filter(q => q.z <= c.zc && q.i).sort((a, b) => b.z - a.z)) flame(q, stand(q));
  // his stand is the lowest: hand and cuff stay under the foot of the stand behind
  const S0 = stand(T[0]), z = 6.0, k = c.s(z) * 1.8 / 606, pm = c.P(-2.02, 0, z), a = 4, kh = 0.33, H0 = X.point17(C, [0, 0], a, kh, course), wr = [S0.wick[0] - 7 - H0.tip[0], S0.wick[1] - 2 - H0.tip[1]];
  X.contact(C, pm, 0.72); const m = him7(C, c, [-2.02, z], { torso: 8, head: -2 }, { course, legs: { n: -56, f: 62 }, hipY: 290, lit: { dx: -6, dy: 3, rim: M.CC[course][3] } }, (o, s) => ({ n: { to: wr, open: true, bend: 1, len: 1.15 }, f: { to: [o[0] + 66 * s, o[1] - 40 * s], grip: 40, bend: 1 } }));
  m.draw({ near: false }); m.eye(); PV.halo(C, S0.wick, 40, 0.9, M.CC[course][3]); flame(T[0], S0, 0.42); m.top('n', ['mouth', 'fore']); E9.graded(C, () => X.point17(C, wr, a, kh, course).draw()); m.top('n', ['sleeve']);   // the hand solid and last: in front of the flame, clear of the next stand's pole
  return C.svg();
};
module.exports.courses = true;
