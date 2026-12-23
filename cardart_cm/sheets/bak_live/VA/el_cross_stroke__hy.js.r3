'use strict';
// Dividers (EG, 2026-12-23; EK, 23 Dec: both steel points seen going in, the foe's arms solid). The chart house. He leans over the foe and drives a pair of iron dividers as long as a man's leg down over its hood, a fist closed round the top of each leg, a point into each shoulder -> the course runs down one leg, the next
// course down the other -> on its breast they meet. The foe goes down under it, one hand clutching the near leg of the dividers, its axe slack in the other.
// Anchor: the two points in the shoulders, the hinge over the hood. Layers: wall, maps, table, globe -> foe -> what meets on its breast -> dividers -> what runs down them -> him behind, fists over the legs.
const X = require('../parts_el22'), { K, A, PV, M, E4, E9, hy, f, foe10, him7, lerp } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const V26 = require('../parts_el26'); // VA, 23 Dec, second look
module.exports = (course = 'fire') => {
  const C = hy.card('el_cross_stroke', { land: [400, 380], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E4.mapRoom(C, {});
  c.drawTable(); E4.globe(C, c.P(2.05, 0.8, 2.5), 62); PV.halo(C, [390, 330], 300, 0.45, '#d8b888');
  const h = [424, 158], a = [300, 446], b = [520, 452], mt = [404, 548];
  // sunk on its knees: the robe piles up under it
  const F = foe10(C, null, [], { p: [404, 612], k: 1.0, hd: 0.66, L: [424, 200], lit: cl, glow: 0.4, face: -1, head: 4, seed: 5, bend: [0, 4, 6, 4, 0], dy: [0, 34, 88, 130, 146], w: [150, 146, 124, 112, 62].map(v => v * 1.0), eyes: 'wide', far: { sh: [66, -104], el: [140, -62], wr: [166, -4], hand: 'open' } });
  F.solid(() => { T18(C, course, F, [mt[0] - 20, mt[1]], 48, () => course === 'water' ? V26.wet26(C, [mt[0] - 40, mt[1] + 34], 30, { seed: 5, flip: -1 }) : X.take10(C, course, F, [mt[0] - 40, mt[1] + 40], 34, { seed: 5 }), { bolt: false, burn: 0 }); });
  const run = (cs, p, q, sd) => { const md = [p, lerp(p, q, 0.5), q]; md[1] = [md[1][0], md[1][1] + 14]; if (cs === 'fire') X.dimmed(0.6, () => X.fire10(C, md.map((v, i) => [v[0], v[1] - [9, 14, 10][i]]), md.map((v, i) => [v[0], v[1] + [9, 14, 10][i]]), { seed: sd, lick: 0 })); else if (cs === 'frost') V26.crust26(C, md, [2, 5, 7], [[0.3, q[0] > p[0] ? -60 : -120, 20, 8], [0.62, q[0] > p[0] ? -38 : -142, 14, 6]], { seed: sd }); else X.stream10(C, cs, md, 15, { seed: sd, w0: 0.7, end: 0.9, drops: 6 }); };
  F.solid(() => { run(course, a, [mt[0] - 14, mt[1]], 5); run(nx, b, [mt[0] + 16, mt[1] - 4], 6); V26.hit26(C, course, [mt[0] - 24, mt[1]], 48, () => X.hit10(C, course, [mt[0] - 20, mt[1]], 48, { dir: [0, 1], avoid: F.keep(40), seed: 5 }), { seed: 5, flip: -1, runs: [[-0.5, 0.2, 0.09], [-0.08, 0.95, 0.13], [0.5, 0.45, 0.075]] }); V26.hit26(C, nx, [mt[0] + 26, mt[1] - 4], 46, () => X.hit10(C, nx, [mt[0] + 24, mt[1] - 4], 46, { dir: [0, 1], avoid: F.keep(40), seed: 8 }), { seed: 8, runs: [[-0.5, 0.2, 0.09], [-0.08, 0.95, 0.13], [0.5, 0.45, 0.075]] }); }); F.eyes();
  const k = 0.98, D0 = E4.dividers(new (require('../kit').Card)('x', { back: false }), h, a, b, { w: 30 }), gN = D0.lb(0.55), gF = D0.la(0.17), dg = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.2958, sp = [752, 600];
  const R = him7(C, null, [], { torso: 22, head: 6 }, { p: sp, k, mirror: true, course, hipY: 284, dx: 6, legs: { n: 96, f: -84, fy: 4 }, lit: { rim: cl } }, { n: { to: [gN[0] + 5, gN[1] - 2], grip: dg(h, b), bend: 1, len: 1.24 }, f: { to: [gF[0] + 6, gF[1] - 4], grip: dg(h, a), bend: 1, len: 1.4 } }); R.shadow(sp[0], sp[1], 170); R.farArm(); R.draw({ far: false, near: false });
  const D = E4.dividers(C, h, a, b, { w: 30 });
  for (const [L, cs, n] of [[D.la, course, 1], [D.lb, nx, 2]]) { const q = Array.from({ length: 9 }, (_, i) => { const p = L((n === 2 ? 0.64 : 0.3) + i / 8 * (n === 2 ? 0.3 : 0.6)); return [p[0] + Math.sin(i * 1.3 + n) * 3.4, p[1]]; }); if (cs === 'fire') { E9.flame9(C, q, 13, { seed: 3 + n, licks: 8 }); M.lick(C, cs, L(0.6), 46, { seed: n + 4 }); } else if (cs === 'frost') { const sd = n === 2 ? -1 : 1; V26.crust26(C, [q[0], q[3], q[6], q[8]], [1.5, 6, 7, 2], n === 2 ? [[0.2, -36, 14, 6], [0.46, -58, 24, 8], [0.74, -30, 17, 7]] : [[0.16, -150, 15, 6], [0.36, -128, 28, 9], [0.56, -156, 18, 7], [0.8, -134, 23, 8]], { seed: 3 + n }); } else X.band13(C, cs, q, 8, { seed: 3 + n }); }
  for (const [p, cs, sd] of [[a, course, 4], [b, nx, 7]]) F.solid(() => V26.hit26(C, cs, [p[0], p[1] + 16], 27, () => X.hit10(C, cs, [p[0], p[1] + 16], 29, { dir: [0, 1], avoid: F.keep(40), seed: sd }), { seed: sd, flip: p === a ? -1 : 1 }));
  F.front([66, -104], [140, -62], [166, -4], 'open', true);
  { const g = D.la(0.74), s = F.q(-58, -148), e = [g[0] - 104, g[1] + 82]; PV.sleeve(C, s, e, [g[0] - 6, g[1] + 8], 0.74, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 8 }); E9.fist9(C, g, dg(h, a), 17, F.rim, { side: 1 }); }
  for (const L of [D.la, D.lb]) X.tipOf19(C, L, 0.8, 0.965, () => E4.dividers(C, h, a, b, { w: 30 }));
  // the far arm passes in front of the near leg of the dividers, so that it is seen whole from its sleeve to its fist; the near arm lies lower
  X.V3.clip(C, 'M-10,-10H566V622H-10Z', () => { R.top('f'); R.veins('f'); }); R.top('n'); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
