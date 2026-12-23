'use strict';
// Shoulder Aside (SA, 2026-12-22). The basket makers' lane at noon. The Billman, bill slung back along his arm, has put his shoulder down and run -> it lands square on a foe's breast -> the foe goes backward through a tall stack of baskets, which bursts -> and into the foe behind it, who is going over too.
// Whole figures. Anchor: the shoulder on the breast. Layers: lane -> far foe -> near foe -> baskets between and over them -> bill, him.
const K = require('../r2kit'), BM = require('../parts_bm'), E8 = require('../parts_el8'), D5 = require('../parts_du5'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('shoulder_aside', { land: [560, 250] }), c = G.basketLane(C), lit = '#ffe8b8';
  const at = [738, 420], pose = { torso: 31, head: -22 }, feet = { n: [956, 556], f: [628, 562] };
  const b = BM.bill(C, [650, 470], [944, 66], { side: -1, k: 0.8, hk: 1.45 }), P = BM.man(C, { at, scale: 0.9, mirror: true, pose, feet, bill: b, n: 0.56, f: [628, 356], lit, dx: 5, noBill: true, el: { n: -1, f: 1 } }), hit = [P.S.f[0] - 30, P.S.f[1] + 6];
  const M2 = E8.foe8(C, null, [], { p: [168, 564], k: 0.92,  face: 1, bend: [40, 34, 12, -28, -50], dy: [0, 0, 0, 4, 8], head: 2, lit, eyes: 'wide', seed: 7, L: [700, 60] });
  M2.arm([-6, -246], [50, -178], [96, -214], 'open');
  require('../parts_bw').battleAxe(C, [34, 126], [128, 84], { sd: -1, W: 50 });   // knocked out of its hand
  // the stack: what is behind the falling foe
  for (const [x, y, a, R, h, e, sd, hd] of [[318, 528, -4, 50, 74, 0.3, 1], [214, 452, -34, 44, 66, 0.34, 2], [300, 140, 28, 42, 62, 0.4, 5], [366, 60, -38, 38, 56, -0.4, 6], [210, 60, 60, 36, 54, 0.36, 7, 1], [438, 108, 74, 34, 50, 0.4, 8]]) G.basket(C, [x, y], a, R, h, { e, seed: sd, handle: !!hd });
  E8.foe8; const M = E8.foe8(C, null, [], { back: { arm: [[10, -262], [44, -334], [20, -424]], hand: 'open' }, p: [486, 566], k: 0.95, face: 1, bend: [66, 50, 20, -34, -62], dy: [0, 0, 2, 12, 22], head: 16, lit, eyes: 'wide', seed: 4, L: [700, 60] }), Q = M.q;
  G.basket(C, [356, 330], -16, 48, 72, { e: 0.36, seed: 3, dent: 0.8 }); G.basket(C, [300, 246], -62, 44, 64, { e: 0.4, seed: 4 }); G.basket(C, [408, 566], 82, 42, 60, { e: 0.44, seed: 9 }); G.basket(C, [230, 580], -100, 38, 56, { e: -0.44, seed: 10 });
  G.withies(C, [[250, 330, 40, 90, 8], [400, 176, -60, 100, 10], [180, 210, 10, 80, -8], [350, 470, 70, 84, 9], [470, 40, 20, 90, 8], [270, 40, -30, 70, 6], [336, 590, 4, 110, 5], [520, 596, -6, 90, 4]]);
  M.arm([-20, -246], [-92, -204], [-150, -136], 'open');
  { const h = [P.S.f[0] - 40, P.S.f[1] + 10]; for (const [x, y, e] of [[-96, -34, -10], [-116, 4, -4], [-104, 44, 8], [-76, 78, 12]]) { G.line(C, [[h[0] - 8, h[1] + y * 0.1], [h[0] + x * 0.5, h[1] + y * 0.5 + e], [h[0] + x, h[1] + y]], 5, '#000', 0.7); G.line(C, [[h[0] - 8, h[1] + y * 0.1 - 4], [h[0] + x * 0.5, h[1] + y * 0.5 + e - 4], [h[0] + x * 0.9, h[1] + y * 0.9 - 4]], 2, '#c8a878', 0.6); } }
  b.put(); P.put();
  { const n = P.S.n, q = P.S.f; G.group(C, `transform="translate(${q[0] - 22},${q[1] + 12}) rotate(-38) scale(1.08) translate(${-n[0]},${-n[1]})"`, () => P.over(['spaulder'])); }
  return C.svg(); };
