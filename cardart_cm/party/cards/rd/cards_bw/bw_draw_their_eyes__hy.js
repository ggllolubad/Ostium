'use strict';
// Clamour (batch bw-B, 2026-12-22). A church yard at evening, under the bell tower. The foes were on their way off to the left -> at the right he has set his door on its foot, its face to us, and beats the big ring handle with the mace: the ring leaps, dust jumps off the boards
// in broken arcs, the rooks go up off the tower -> every hood in the yard has turned round to him. Anchor: the ring under the mace head. Layers: yard, tower, rooks -> arcs -> foes -> him -> door -> ring -> mace arm.
const K = require('../r2kit'), V = require('../parts_lvb'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), BM = require('../parts_bm'), Z = require('../parts_bw7'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_draw_their_eyes', { land: [668, 300] }), L = [660, 260], lit = '#ffd8a0'; B.towerYard(C, { tx: [226, 516] });
  for (const [x, y, k, a, b] of [[600, 60, 0.95, -24, 0.8], [716, 96, 0.74, -8, -0.5], [1072, 196, 0.8, -14, 0.5], [178, 70, 0.8, 196, 0.8], [96, 128, 0.62, 208, -0.5], [1010, 92, 0.7, -20, 0.9]]) B.flyRook(C, [x, y], k, a, b);
  // going left, looking back at him
  const sp = (x, y, k, b) => [[x, y], [x - 4 * k, y - 98 * k], [x - b * 0.5, y - 196 * k], [x - b, y - 280 * k], [x - b * 0.72, y - 324 * k]];
  const F = (x, y, k, b, o, fn) => fn(Y.foe(C, sp(x, y, k, b), k, 1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.2, head: -4 }, o)));
  // the sound goes out behind them, so that no fleck of it lies on a face
  B.clang(C, [652, 262], 212, 132, 262, { n: 5, seed: 8, r0: 0.56, w: 4.6 });
  const under = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.13}" fill="#000" opacity="0.75" style="filter:blur(5px)"/><ellipse cx="${x + 4}" cy="${y - 1}" rx="${w * 0.7}" ry="${w * 0.07}" fill="#000" opacity="0.8" style="filter:blur(2.5px)"/>`);
  under(468, 497, 66); under(204, 503, 66); under(346, 586, 84); under(132, 598, 96);
  F(468, 494, 0.45, 10, { seed: 9 }, M => { M.sword([486, 376], [512, 410], [510, 446], 84, 74, 6.5); });
  F(204, 500, 0.47, 14, { seed: 5 }, M => { M.arm([178, 372], [160, 340], [168, 296], null); const u = [Math.cos(-84 * Math.PI / 180), Math.sin(-84 * Math.PI / 180)], h = t => [168 + u[0] * t, 296 + u[1] * t]; X.line(C, [h(-44), h(8), h(64)], 13, INK); X.line(C, [h(-44), h(8), h(64)], 8, '#8a603c'); X.line(C, [h(-42), h(8), h(62)].map(p => [p[0] - 2, p[1]]), 1.8, '#e0b480', 0.7); W.battleAxe(C, h(-44), h(58), { sd: -1, W: 46, part: 'head' }); M.grip([168, 296], -84); });
  // two had turned their backs already: bodies still going, heads come round
  B.lookBack(C, Y, [[344, 582], [340, 514], [324, 448], [304, 398], [304, 372]], 0.6, -1, { L, lit, eyes: 'wide', rimW: 3.2, seed: 12 }, M => { M.cleaver([288, 414], [256, 464], [250, 514], 98, 1, 0.9); });
  B.lookBack(C, Y, [[130, 594], [126, 524], [110, 452], [96, 396], [98, 366]], 0.7, -1, { L, lit, eyes: 'wide', rimW: 3.4, seed: 3 }, M => { M.sword([76, 412], [34, 456], [44, 508], 104, 84, 9); });
  const ring = [652, 262], R = W.him(C, { torso: 2, head: 0 }, { at: [920, 352], scale: 0.9, mirror: true, feet: { n: [996, 558], f: [850, 560] }, lit: { dx: 6, dy: 4, rim: '#ffd8a0' } }, { n: { to: [842, 262], mace: true, grip: 179, len: 1.4, bend: 1, maxBend: 110 }, f: { to: [758, 208], len: 1.3, bend: 1, grip: 4 } });
  R.shadow(606); C.raw(`<ellipse cx="664" cy="588" rx="128" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`); V.calm(C, () => F2.noFists(C, R, () => R.draw(), ['n', 'f']));
  X.frontDoor(C, [[574, 146], [752, 158], [754, 590], [570, 596]], { th: 20, seed: 6, col: '#8a6240' });
  F3.overEdge(C, [755, 204], 180, 1.0);
  B.ringHandle(C, [ring[0], ring[1] - 8], 46, 150, { part: 'boss' }); B.ringHandle(C, [ring[0], ring[1] - 8], 46, 128, { part: 'ring', op: 0.22 }); B.ringHandle(C, [ring[0], ring[1] - 8], 46, 218, { part: 'ring' });
  const mh = R.maceHead_n; BM.knock(C, [ring[0] - 6, ring[1] + 6], 34, { seed: 4, dir: 200, spread: 200, n: 6 }); { const N = W.him(C, { torso: 2, head: 0 }, { at: [920, 352], scale: 0.9, mirror: true, feet: { n: [996, 558], f: [850, 560] }, lit: { dx: 0, dy: 0 } }, { n: { to: [842, 262], mace: true, grip: 179, len: 1.4, bend: 1, maxBend: 110 }, f: { to: [758, 208], len: 1.3, bend: 1, grip: 4 } }); V.top(C, N, 'n', ['fore']); F2.darkHaft(C, F2.L2(N.wr_n, N.maceHead_n, -0.34), N.maceHead_n, 11); V.top(C, N, 'n', ['hand']); } B.maceOver(C, R, 1.12, { lit });
  return C.svg();
};
