'use strict';
// Dividers (repair 2026-12-22). The chart house: up on the great map table he leans out over the foe and rams a pair of big iron dividers down over its hood, a point into each shoulder -> the course runs down one leg, the next
// course down the other -> on its breast they meet. The foe buckles, one hand at the leg.
// Anchor: the two points in the shoulders, the hinge over the hood. Layers: wall, maps -> table -> foe -> dividers (legs either side of the hood) -> what runs down them, hits -> him on the table -> fists at the hinge.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_cross_stroke', { land: [400, 380], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E4.mapRoom(C, {});
  c.drawTable(); E4.globe(C, c.P(2.05, 0.8, 2.5), 62); PV.halo(C, [390, 330], 300, 0.45, '#d8b888');
  const F = PV.cloak(C, { spine: [[424, 640], [440, 580], [424, 510], [408, 440], [400, 392]], w: [118, 116, 116, 132, 46], k: 0.98, face: -1, head: 2, L: [420, 180], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, near: { el: [212, 512], wr: [272, 398], hand: null, sh: [300, 480] } });
  const h = [408, 122], a = [284, 440], b = [530, 434], av = F.eyesAt.map(e => [...e, 40]), mt = [408, 540];
  M.take(C, course, F, { c: [380, 590], r: 30 }, { k: 0.4 });
  M.cast(C, course, a, [mt[0] - 14, mt[1]], { w: 36, sag: 12, seed: 5 }); M.cast(C, nx, b, [mt[0] + 14, mt[1] - 4], { w: 34, sag: 12, seed: 6 });
  M.hit(C, course, a, 36, { dir: [0, 1], avoid: av, seed: 4 }); M.hit(C, nx, b, 34, { dir: [0, 1], avoid: av, seed: 7 });
  M.hit(C, course, [mt[0] - 20, mt[1]], 46, { dir: [0, 1], avoid: av, seed: 5 }); M.hit(C, nx, [mt[0] + 24, mt[1] - 4], 44, { dir: [0, 1], avoid: av, seed: 8 });
  const D = E4.dividers(C, h, a, b, { w: 26 }), gp = D.la(0.82);
  for (const [L, cs, n] of [[D.la, course, 1], [D.lb, nx, 2]]) { E4.inkStroke(C, Array.from({ length: 30 }, (_, i) => { const p = L(0.24 + i / 30 * 0.6); return [p[0] + Math.sin(i * 0.7 + n) * 4, p[1]]; }), 9.5, cs, { seed: 3 + n }); if (cs === 'fire' || cs === 'lightning') M.lick(C, cs, L(0.42), 24, { seed: n + 4 }); }
  PV.gripFist(C, gp, [gp[0] - h[0], gp[1] - h[1]], 1.0, { col: '#0c0807', rim: cl, op: 0.7 });
  const sc = 0.87, ty = c.P(0, 0.8, 2.2)[1], R = M.mage(C, { torso: 20, head: 0 }, { at: [720, ty - 168 * sc], scale: sc, mirror: true, course, legs: { n: { a: [798, ty - 12], k: [698, ty - 34 * sc] }, f: { a: [640, ty - 28 * sc] } } }, { n: { to: [h[0] + 26, h[1] - 4], grip: 90, bend: 1, len: 1.2 }, f: { to: [h[0] + 6, h[1] - 30], grip: 90, bend: -1, len: 1.3 } }); R.shadow(740, ty, 170); R.farArm(); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
