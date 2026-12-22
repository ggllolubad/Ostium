'use strict';
// Ice Phial (repair 2026-12-22). A cave in blue ice: from a ledge he has flung a phial down -> it has smashed on the breast of a foe the void has eaten full of holes, shards and freezing water flying -> the cold goes in at every hole,
// and out of every hole ice shoots. The foe is lifted on its toes, bent back.
// Anchor: the holes on the cloak; each cluster of ice is rooted in its own hole. Layers: cave, ledge -> him -> foe -> holes -> ice -> the phial's shards.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), { hy, f, smooth } = K;
module.exports = (course = 'frost') => {
  const C = hy.card('el_cold_for_the_void', { land: [660, 330], course }), S = E4.iceCave(C, {}), r = PV.rng11(6);
  const ft = [196, 296], sc = 0.42, R = M.mage(C, { torso: 26, head: -4 }, { at: [ft[0], ft[1] - 278 * sc], scale: sc, course, legs: { n: { a: [ft[0] - 70, ft[1] - 26 * sc] }, f: { a: [ft[0] + 54, ft[1] - 24 * sc] } } }, { n: { to: [ft[0] + 96, ft[1] - 266 * sc], open: true, spread: 0.5, curl: 0.1, bend: 1, len: 1.1 }, f: { to: [ft[0] - 40, ft[1] - 250 * sc], grip: 60, bend: 1 } }); R.shadow(ft[0], ft[1], 130); R.draw(); R.eye(); R.veins('n');
  PV.halo(C, [680, 330], 300, 0.5, '#d8f4ff');
  const F = PV.cloak(C, { spine: [[668, 590], [660, 500], [672, 410], [704, 326], [744, 268]], k: 1.16, face: -1, head: -24, L: [460, 200], lit: '#c8ecfa', eyes: 'wide', seed: 5, glow: 0.24, near: { sh: [704, 350], el: [592, 392], wr: [528, 470], hand: 'open' }, far: { sh: [770, 350], el: [878, 380], wr: [930, 462], hand: 'open' } }), av = F.eyesAt.map(e => [...e, 40]);
  (C._foes = C._foes || []).push(F.outline); const holes = [[634, 378, 25, 206], [744, 384, 26, -20], [646, 474, 25, 184], [756, 486, 25, 12], [690, 552, 24, 150]];
  A.clipTo(C, F.outline, () => { for (const [x, y, z, a] of holes) { E4.torn(C, Array.from({ length: 9 }, (_, i) => { const t = i * 0.698 + x, k = z * (0.95 + r() * 0.5); return [x + Math.cos(t) * k * 1.12, y + Math.sin(t) * k]; }), { seed: Math.round(x), rim: 4.6, jit: 2.6, bruise: false }); } });
  for (const [x, y, z, a] of holes) { const L = z * 4.3, b = [x - Math.cos(a * 0.01745) * z * 0.3, y - Math.sin(a * 0.01745) * z * 0.3]; for (const [d, l, w] of [[-30, 0.62, 0.17], [27, 0.7, 0.19], [-11, 0.9, 0.23], [10, 1.08, 0.26]]) M.chunk(C, b, a + d + (r() - 0.5) * 10, L * l, L * w * 0.8, { seed: x + d }); M.rime(C, b, z * 0.4, z * 0.26, { seed: Math.round(y), fr: 0 }); }
  // the phial, broken on its breast
  const h = [694, 428]; PV.halo(C, h, 70, 0.5, '#ffffff'); for (let i = 0; i < 60; i++) { const a = r() * 6.28, l = Math.pow(r(), 0.6) * 96, z = 0.8 + r() * r() * 2.6; C.raw(`<circle cx="${f(h[0] + Math.cos(a) * l)}" cy="${f(h[1] + Math.sin(a) * l * 0.8)}" r="${f(z)}" fill="#ffffff"/>`); }
  const gl = (p, a, q, o = 1) => { const c = Math.cos(a), s = Math.sin(a), P = q.map(([x, y]) => [p[0] + x * c - y * s, p[1] + x * s + y * c]); C.raw(`<path d="M${P.map(e => e.map(f).join(',')).join('L')}Z" fill="#d4f0f4" fill-opacity="${0.6 * o}" stroke="#0e2a34" stroke-width="2.8" stroke-linejoin="round"/><path d="M${f(P[0][0] * 0.8 + P[1][0] * 0.2)},${f(P[0][1] * 0.8 + P[1][1] * 0.2)}L${f((P[1][0] + P[2][0]) / 2)},${f((P[1][1] + P[2][1]) / 2)}" stroke="#ffffff" stroke-width="2.6"/>`); };
  gl([h[0] - 8, h[1] - 6], -0.5, [[-15, -26], [15, -26], [12, 8], [22, 20], [4, 28], [-8, 16], [-20, 24], [-12, 8]]); C.raw(`<path d="M${h[0] - 50},${h[1] - 22}l26,-15" stroke="#0e2a34" stroke-width="13" stroke-linecap="round"/><path d="M${h[0] - 50},${h[1] - 22}l26,-15" stroke="#e4f8fa" stroke-width="7" stroke-linecap="round"/>`);
  for (let i = 0; i < 11; i++) { const a = r() * 6.28, l = 40 + r() * 74, z = 6 + r() * 12, p = [h[0] + Math.cos(a) * l, h[1] + Math.sin(a) * l * 0.8]; if (av.some(e => Math.hypot(p[0] - e[0], p[1] - e[1]) < 50)) continue; gl(p, r() * 6, [[-z * 1.5, -z * 0.2], [-z * 0.4, -z * 0.7], [z * 1.2, -z * 0.5], [z * 1.7, z * 0.1], [z * 0.2, z * 0.5]]); }
  PV.arcStreak(C, PV.curve([[R.wr_n[0] + 20, R.wr_n[1]], [430, 190], [560, 290], [672, 408]], 60).slice(6, 50), 1.5, 8, { col: '#e8faff', op: 0.6 });
  E.eyes(C, F, 1.16);
  return C.svg();
};
