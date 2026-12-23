'use strict';
// Ash on the Wind (redrawn 2026-12-23). A burnt-out farm at the last of the light. The wind has got under the ash heap at the left and is driving it across the yard, grey, with live embers in it -> it blows into five foes whose cloaks already smoulder -> and every fire on them flares up again, all leaning the way the wind goes; they turn, beat at themselves, shield their eyes.
// 3D: the wind blows from left to right. Layers: ruin -> far foes -> ash -> near foes, fires -> heap, embers.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), P9 = require('../parts_pvz'), VZ = require('../parts_vez'), MX = require('../parts_mx'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ash_on_the_wind', { land: [420, 420] }), lit = '#ffb468', L = [300, 460], r = A.rng11(12); P9.ruinBarn().burntHouse(C, { x: 900, gy: 440, sun: [240, 380] }); A.halo(C, [300, 480], 380, 0.5, '#ff9a48');
  // the hems: where along them it burns [from, to, height, tongues]; every foe otherwise
  const HEM = { 11: [[0.03, 0.27, 0.5, 3], [0.4, 0.86, 1, 5]], 4: [[0.02, 0.42, 0.95, 4], [0.58, 0.74, 0.42, 2], [0.84, 0.99, 0.6, 2]], 6: [[0.2, 0.5, 0.6, 3], [0.62, 0.97, 1, 4]], 9: [[0.3, 0.8, 0.9, 4]] };
  const FC2 = []; const SH = [[130, 486], [280, 440], [500, 424], [780, 408], [1170, 372]];
  const foe = (x, y, k, sd, head, arms, fires, face = -1) => { const P = (a, b) => [x + a * k * -face, y - b * k]; G.soft(C, x, y + 2, 118 * k, 10 * k, 0.7); const M = Y.foe(C, [P(0, 0), P(4, 116), P(0, 228), P(-10, 318), P(-16, 366)], k, face, { L, lit, eyes: 'wide', seed: sd, head, rimW: 2.2 + 2.2 * k, alw: 2 + 2.4 * k, glow: 0.12, wind: 0.5 }); FC2.push([(M.eyesAt[0][0] + M.eyesAt[1][0]) / 2, (M.eyesAt[0][1] + M.eyesAt[1][1]) / 2, 70 * k]); fires.forEach(([a, b, w, h], i) => b > 100 ? VZ.burnHole(C, P(a, b), k * 1.25, { seed: sd + i }) : MX.hemFire(C, [P(-92, 6), P(-40, -2), P(30, 0), P(92, 6)], h * k * 1.4, HEM[sd] || HEM[4], { k, seed: sd, lean: 0.42 })); for (const [e, q, hd, fl] of arms) M.arm(P(e[0], e[1]), P(e[2], e[3]), P(q[0], q[1]), hd, fl); return () => { const [e, q, hd, fl] = arms[1]; M.arm(P(e[0], e[1]), P(e[2], e[3]), P(q[0], q[1]), hd, fl); }; };
  const FAR = () => foe(1016, 486, 0.5, 6, 10, [[[24, 292, 92, 330], [112, 420], 'open', true], [[-34, 288, -96, 236], [-60, 170], 'open']], [[30, 80, 80, 130]]);
  foe(400, 486, 0.46, 9, -8, [[[-30, 292, -110, 270], [-150, 344], 'open', true], [[26, 286, 84, 220], [50, 150], 'open']], [[-10, 40, 110, 120], [40, 210, 50, 90]]);
  T9.ashSheet(C, SH, 46, 108, { seed: 5, op: 0.95, bodyOp: 0.2 }); VZ.ashWisps(C, [[120, 440], [280, 396], [500, 350], [780, 316], [1140, 268]], 74, { seed: 7, n: 70 }); FAR();
  foe(820, 536, 0.64, 4, 14, [[[-34, 288, -100, 214], [-34, 160], 'open'], [[26, 292, 100, 306], [128, 392], 'open', true]], [[10, 40, 120, 150], [14, 204, 56, 84]]);
  const again = foe(620, 582, 0.8, 11, -14, [[[-34, 292, -112, 320], [-140, 418], 'open', true], [[22, 286, 98, 210], [44, 160], 'open']], [[14, 34, 140, 160], [-46, 188, 56, 92]]);
  // the sheet again, thin, across the near ones; then the heap it is torn from, burnt beams half sunk in it
  T9.ashSheet(C, SH.map(p => [p[0], p[1] + 40]), 24, 74, { seed: 9, op: 0.2, n: 5, flakes: 120, bodyOp: 0 }); again();
  { G.soft(C, 190, 606, 290, 22, 0.7); const pl = (a, b, w, sd) => A.fbar(C, [a, A.lerp2(a, b, 0.5), b], w, { pal: { base: '#2a1c14', dark: '#080504', lite: '#6a4a34', edge: '#e08a40' }, t: 6, grain: 6, seed: sd }); pl([66, 560], [22, 372], 24, 4); pl([250, 580], [352, 486], 19, 7);
    require('../parts_fxe').ashHeap(C, [[-40, 520], [30, 462], [90, 436], [150, 428], [214, 452], [262, 498], [330, 530], [392, 574], [452, 588], [520, 616]], 612, { seed: 6 }); pl([112, 606], [214, 560], 17, 9); }
  T9.ashSheet(C, [[150, 452], [230, 418], [330, 402], [440, 396]], 18, 40, { seed: 12, op: 0.8, n: 14, flakes: 40 });
  for (let i = 0; i < 80; i++) { const t = r(), x = 170 + t * 930, y = 420 - t * 80 + (r() - 0.5) * (60 + 200 * t); if (FC2.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2])) continue; A.fleck(C, [x, y], 1.4 + r() * 2.6, [1, -0.16], 5 + r() * 5); }
  return C.svg();
};
