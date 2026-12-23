'use strict';
// Afterglow (EG, 2026-12-23; EK, 23 Dec: ragged flames of water and slime). A guardhouse after the fight, the door hanging open on the night, the spears back in their rack. He stands bent over an iron fire-pan and holds
// both bare hands spread over the last coals -> they breathe with the course, and it lights his palms, his face and his breast.
// Layers: guardhouse -> shovel -> far hand -> pan, coals -> him -> near hand.
const X = require('../parts_el19'), { K, PV, M, E4, E5, hy, him7 } = X;
const V = require('../parts_el26'); // VA, 23 Dec: what stirs on the coals, by element: never a row of equal flames
const coalLife = (C, course, p, R) => { const T = (x, y = 0) => [p[0] + x * R, p[1] - 5 - R * 0.3 * Math.pow(Math.max(0, 1 - x * x), 0.7) + y * R * 0.5]; // on the heap: x -1..1, y 0 its ridge, 1 the pan's near rim
  const E3 = require('../parts_el3'), PV = X.PV;
  if (course === 'fire') { V.flames26(C, [T(-0.66, 0.3), T(-0.3, 0.34), T(0.04, 0.2), T(0.4, 0.34), T(0.72, 0.3)], [[0.03, 20, -112, 8, 0.2], [0.14, 44, -98, 12, -0.12], [0.3, 28, -88, 10, 0.2], [0.44, 94, -96, 19, 0.12], [0.55, 60, -84, 14, -0.14], [0.7, 26, -78, 9, 0.2], [0.82, 40, -72, 11, 0.16], [0.97, 16, -66, 7, 0]], { seed: 6, band: 8, warp: 16, light: 0.6, sparks: 12 }); return; }
  if (course === 'lightning') { V.arcs26(C, [T(-0.8, 0.44), T(-0.5, 0.2), T(-0.22, 0.46), T(0.2, 0.16), T(0.5, 0.42), T(0.82, 0.36)], [13, 7, 24, 12, 8], [3, 2.4, 4.6, 3.4, 2.4], { seed: 5 }); V.arcs26(C, [T(-0.56, 0.7), T(-0.1, 0.76), T(0.26, 0.6), T(0.62, 0.72)], [8, 13, 6], [3.2, 2.4, 2.8], { seed: 17 }); V.arcs26(C, [T(-0.3, 0.12), T(0.04, 0)], [16], [2.2], { seed: 29 }); for (const [x, y, z] of [[-0.5, 0.2, 7], [0.2, 0.16, 9], [0.5, 0.42, 6], [-0.1, 0.76, 6]]) PV.halo(C, T(x, y), z * 2.4, 0.9, '#cfc6ff'); for (const q of [[T(0.3, -0.5), T(0.38, -0.72), T(0.35, -0.86)], [T(-0.48, -0.34), T(-0.56, -0.5), T(-0.54, -0.62)]]) V.bolt24(C, q, 2.2, { seed: 7, step: 6, forks: [], w0: 0.4 }); return; }
  if (course === 'frost') { V.crust26(C, [T(-0.86, 0.62), T(-0.5, 0.3), T(-0.1, 0.14), T(0.3, 0.2), T(0.62, 0.34), T(0.86, 0.6)], [1, 9, 13, 11, 14, 8, 1], [[0.12, -124, 24, 9], [0.24, -104, 48, 14], [0.33, -82, 26, 10], [0.45, -94, 78, 19], [0.53, -70, 42, 13], [0.7, -100, 28, 10], [0.79, -74, 50, 14], [0.9, -56, 24, 9]], { seed: 4 }); { const r = PV.rng11(9); for (const [x, y, z] of [[-0.72, 0.62, 0.12], [-0.44, 0.5, 0.115], [-0.12, 0.44, 0.12], [0.2, 0.46, 0.115], [0.5, 0.54, 0.12], [0.76, 0.66, 0.11], [-0.24, 0.0, 0.085], [0.36, 0.08, 0.09]]) E3.coal(C, T(x, y), R * z, course, r); } V.crust26(C, [T(-0.44, 0.76), T(-0.16, 0.7), T(0.1, 0.8)], [1, 6, 8, 1], [[0.3, -108, 20, 8], [0.62, -84, 34, 11]], { seed: 9 }); return; }
  if (course === 'void') { V.smokeUp26(C, [T(-0.64, 0.42), T(-0.24, 0.34), T(0.12, 0.3), T(0.6, 0.44)], [[0.04, 16, -110, 9, 0.2], [0.2, 52, -112, 13, 0.24], [0.36, 22, -96, 12, 0.1], [0.52, 98, -80, 19, 0.2], [0.68, 34, -92, 12, -0.2], [0.82, 58, -66, 12, 0.24], [0.97, 14, -60, 8, 0]], { seed: 6, band: 11, warp: 16, stars: 12 }); return; }
  const w = course === 'water', coals = (L, sd) => { const r = PV.rng11(sd); X.dimmed(0.22, () => { for (const [x, y, z] of L) E3.coal(C, T(x, y), R * z, course, r); }); }, S = (x, y) => { const q = T(x, 0); return [q[0], q[1] + y * 60]; };
  V.film26(C, course, S, { x0: -0.84, x1: 0.8, top: -0.16, base: x => (0.42 + 0.12 * Math.sin(x * 9 + 0.6)) * Math.pow(Math.max(0, 1 - Math.pow(x / 0.86, 2)), 0.4), runs: [[-0.52, 0.34, 0.06], [-0.24, 0.12, 0.05], [0.16, 0.46, 0.09], [0.5, 0.2, 0.05]], seed: 5, unit: 60, streaks: 12, drops: 0, op: 0.93 });
  coals([[-0.62, 0.02, 0.1], [-0.36, -0.12, 0.09], [0.12, -0.12, 0.1], [0.46, -0.04, 0.095], [-0.84, 0.36, 0.115], [0.8, 0.34, 0.115], [-0.34, 0.5, 0.12], [0.3, 0.52, 0.125], [0.02, 0.36, 0.1], [0.62, 0.5, 0.115], [-0.66, 0.62, 0.12]], 7);
  for (const [x, y, z] of [[-0.52, 0.2, 5], [-0.2, 0.06, 12], [-0.08, 0.24, 5], [0.24, 0.12, 8], [0.4, 0.22, 4]]) V.bubble26(C, course, S(x, y), z);
  if (w) { V.spray25(C, course, S(-0.24, -0.05), [0.1, -1], 62, { seed: 4, n: 13, fan: 1.0 }); V.spray25(C, course, S(0.46, 0), [0.4, -1], 34, { seed: 9, n: 7, fan: 1.0 }); V.spray25(C, course, S(-0.46, 0), [-0.3, -1], 28, { seed: 13, n: 6, fan: 1.0 }); V.steam26(C, [[S(-0.42, -0.1), 92, 12, -0.12], [S(0.04, -0.2), 136, 16, 0.1], [S(0.44, -0.1), 74, 11, 0.16]], { op: 0.42 }); }
  else { for (const [x, y, z] of [[-0.26, -0.55, 4], [-0.1, -0.9, 2.6], [0.26, -0.4, 3], [0.1, -1.4, 2]]) V.bubble26(C, course, S(x, y), z, 1); V.steam26(C, [[S(-0.34, -0.1), 82, 12, -0.1], [S(0.06, -0.2), 128, 16, 0.1], [S(0.44, -0.05), 66, 11, 0.18]], { op: 0.4, col: '#b8e060' }); } };
module.exports = (course = 'fire') => {
  const C = hy.card('el_afterglow', { land: [420, 400], course }), cl = M.CC[course][3], c = X.guardRoom(C, { warm: '#e8c8a0' });
  const p = [404, 424], R = 128; M.light(C, course, [p[0], p[1] - 60], 420, course === 'void' ? 0.7 : 0.5);
  X.shovel13(C, [64, 306], [150, 516], 46);
  const k = 1.0, ft = [748, 594], m = him7(C, null, [], { torso: 30, head: 4 }, { p: ft, k, mirror: true, course, hipY: 284, dx: 14, legs: { n: 60, f: -66, fy: 2 }, lit: { rim: cl } }, (at, s) => ({ n: { to: [p[0] + 126, p[1] - 74], open: true, spread: 0.9, curl: 0.1, wrist: -20, bend: 1, len: 1.24, hand: 30 }, f: { to: [p[0] + 20, p[1] - 142], open: true, spread: 0.9, curl: 0.1, wrist: -20, bend: 1, len: 1.4, hand: 30 } }));
  E5.coalPan(C, p, R, 588, course); m.shadow(ft[0], ft[1], 170); const dr = () => m.draw({ near: false }); dr(); X.glowOn(C, dr, p, 470, cl, [20, -8], 0.95);
  coalLife(C, course, p, R);
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); m.veins('f');
  return C.svg();
};
module.exports.courses = true;
