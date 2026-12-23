'use strict';
// Ice Rampart (batch bw-b1, 2026-12-22). A siege in winter, seen from the rampart's near end. He is building it: blocks sawn from the river, laid like masonry, as thick as he is wide, their feet drifted into the snow -> he heaves the last block up over his head onto the top course ->
// from the field at the right the foes' bowmen shoot, and their arrows are stopped in the ice, some with half their length inside it. Anchor: the wall's near end. Layers: field -> bowmen -> wall far to near, arrows in it -> snow at its foot -> him, block -> arrows in flight.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_frozen_bulwark', { land: [640, 330], course: 'frost' }), lit = '#ffe8c8', r = PV.rng11(8); P.inkDefs(C); B.siegeField(C);
  const bow = (q, k) => C.raw(`<path d="M${q[0] + 6},${q[1] - 84 * k}Q${q[0] - 60 * k},${q[1]} ${q[0] + 6},${q[1] + 84 * k}" stroke="#14100e" stroke-width="8" fill="none"/><path d="M${q[0] + 6},${q[1] - 84 * k}Q${q[0] - 60 * k},${q[1]} ${q[0] + 6},${q[1] + 84 * k}" stroke="#b88a58" stroke-width="3.8" fill="none"/><path d="M${q[0] + 6},${q[1] - 84 * k}L${q[0] + 190 * k},${q[1]}L${q[0] + 6},${q[1] + 84 * k}" stroke="#f0ece0" stroke-width="1.8" fill="none"/>`);
  const archer = (x, y, k, sd) => { const M = Y.foe(C, [[x, y], [x + 4 * k, y - 98 * k], [x + 10 * k, y - 200 * k], [x + 12 * k, y - 290 * k], [x + 4 * k, y - 330 * k]], k, -1, { L: [840, 100], lit, eyes: 'open', seed: sd, rimW: 3.4 }), h = [x - 176 * k, y - 262 * k]; M.arm([x + 40 * k, y - 270 * k], [x + 128 * k, y - 300 * k], [x + 30 * k, y - 272 * k], null); M.arm([x - 20 * k, y - 268 * k], [x - 96 * k, y - 246 * k], [x - 160 * k, y - 256 * k], 'fist'); bow(h, k); PV.bolt(C, [h[0] - 30 * k, h[1] - 14 * k], [-1, 0], 224 * k, { w: 9 * k, vane: '#f0e4c8' }); M.grip([x + 14 * k, y - 266 * k], 0); };
  // the wall in 3D: x across its thickness (1 = the enemy's face), y in courses, z along it, away to the right
  const G = (x, y, z) => { const s = 1 / (1 + 0.17 * z), X = 452 + 700 * (1 - s), b = 300 + 290 * s; return [X - (1 - x) * 138 * s, b - (1 - x) * 26 * s - y * 98 * s]; };
  archer(890, 436, 0.36, 3);
  for (let z = 5; z >= 0; z--) for (let y = 0; y < 4; y++) { if (y === 3 && z < 2) continue; const o = y % 2 ? 0.5 : 0, z0 = z - o, z1 = z0 + 1; if (z1 <= 0) continue; B.iceBlock(C, G, [0, 1, y, y + 1, Math.max(0, z0), z1], { seed: z * 7 + y * 3 + 2, top: y === 3 || (y === 2 && z < 2), dim: z * 0.05 }); }
  // snow on it and at its foot
  W.snowOn(C, G(1, 3, 0), G(1, 3, 1.9), 12, 3); W.snowOn(C, G(1, 4, 2), G(1, 4, 6), 11, 7); for (const y of [1, 2]) for (let z = 0; z < 5; z += 2) W.snowOn(C, G(1, y, z + 0.2), G(1, y, z + 0.9), 5, z + y);
  // arrows: outside the ice whole, inside it pale and dim
  for (const [y, z, dx, dy, l, q] of [[2.4, 0.7, -0.97, 0.12, 150, 0.42], [1.55, 0.35, -0.96, 0.2, 158, 0.36], [0.6, 0.9, -0.98, 0.08, 150, 0.4], [1.9, 1.9, -0.97, 0.1, 122, 0.4], [3.4, 2.7, -0.96, 0.16, 110, 0.38], [0.95, 2.5, -0.98, 0.06, 110, 0.4], [2.5, 3.6, -0.97, 0.12, 92, 0.42]]) { const e = G(1, y, z), n = l * q, tip = [e[0] + dx * n, e[1] + dy * n]; C.raw('<g opacity="0.5">'); PV.bolt(C, tip, [dx, dy], l, { w: 7, keep: [0, n], vane: '#f0e4c8' }); C.raw('</g>'); PV.bolt(C, tip, [dx, dy], l, { w: 7, keep: [n, 400], vane: '#f0e4c8' }); for (const [an, r0, r1] of [[-128, 11, 24], [-84, 12, 20], [-42, 13, 25], [44, 13, 22], [88, 12, 25], [134, 11, 21]]) { const t = an * Math.PI / 180; C.raw(`<path d="M${f(e[0] + Math.cos(t) * r0)},${f(e[1] + Math.sin(t) * r0)}L${f(e[0] + Math.cos(t) * r1)},${f(e[1] + Math.sin(t) * r1)}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`); } }
  // him, heaving the last block up
  const o = { at: [212, 352], scale: 0.82, feet: { n: [128, 560], f: [286, 556] } }, R = W.him(C, { torso: 6, head: -16 }, o, { n: { to: [338, 240], len: 1.45, bend: 1, open: true, spread: 0.3, curl: 0.35, wrist: 14 }, f: { to: [412, 218], len: 1.6, bend: 1, open: true, spread: 0.3, curl: 0.3, wrist: 10 } });
  R.shadow(606); R.draw({ near: false }); { const c0 = [312, 226], u = [0.985, -0.17], v = [0.17, 0.985], G2 = (x, y, z) => [c0[0] + u[0] * x * 156 - v[0] * y * 96 + z * 60, c0[1] + u[1] * x * 156 - v[1] * y * 96 - z * 26]; B.iceBlock(C, G2, [0, 1, 0, 1, 0, 1], { seed: 41, top: true }); W.snowOn(C, G2(0, 1, 0), G2(1, 1, 0), 9, 5); }
  R.top('n', ['upper', 'fore', 'hand'], true);
  B.footSnow(C, [[300, 590], [380, 600], [452, 604], [560, 562], [660, 520], [800, 466]], 22, { seed: 4 }); B.footSnow(C, [[-20, 598], [120, 594], [240, 604], [360, 612], [470, 624]], 24, { seed: 7 });
  archer(1062, 652, 0.86, 6);
  for (const [t, d, l] of [[[700, 178], [-0.98, 0.18], 120], [[770, 262], [-0.99, 0.1], 116]]) { PV.streak(C, [t[0] - d[0] * 210, t[1] - d[1] * 210], [t[0] - d[0] * 100, t[1] - d[1] * 100], 8, { col: '#fff4dc' }); PV.bolt(C, t, d, l, { w: 7, vane: '#f0e4c8' }); }
  P.snow(C, 40);
  return C.svg();
};
