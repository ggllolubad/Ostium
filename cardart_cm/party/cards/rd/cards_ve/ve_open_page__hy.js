'use strict';
// Lectern. In a village church in the morning sun the great book on the brass eagle's wings falls open by itself: its leaves turn over in the air, light comes up out of them, lifts the dust and lies on his face.
// Anchor: the book on the eagle's back. Layers: church -> eagle's body -> near wing -> book -> turning leaves, light -> him, hands lifted clear of it.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_open_page', { land: [500, 220] }), lit = '#fff0c0'; H.villageChurch(C, {});
  const s1 = [404, 226], s0 = [682, 316], n = [-74, 112], m = [62, -74], g = M.lerp(s0, s1, 0.5);
  H.eagleLectern(C, [356, 330], 1.0, 'body'); H.eagleLectern(C, [362, 344], 1.02, 'wing');
  V.choirBook(C, s0, s1, n, m, { seed: 5 });
  PV.halo(C, g, 260, 0.85, '#fff0b8'); H.fallingLeaves(C, s0, s1, n, m, 150, [0.2, 0.36, 0.55, 0.76], {});
  const lt = { dx: 7, rim: lit }, R = M.monk(C, { torso: 6, head: 12 }, { at: [912, 622], scale: 1.36, mirror: true, lit: lt }, { n: { to: [838, 440], open: true, view: 'back', point: 218, bend: 1, drop: 48, curls: [0.16, 0.2, 0.26, 0.34], spread: 0.1 }, f: { to: [738, 474], flat: true, point: 188, cup: 0.25, bend: 1, drop: 40, len: 1.05 } });
  C6.inked(C, () => R.draw(), { k: 1.12, tint: [1.05, 1, 0.92], w: 4 });
  PV.halo(C, g, 330, 0.4, '#ffe8a8'); H.torn(C, () => { for (const [a, w, l] of [[-150, 10, 300], [-128, 15, 330], [-104, 12, 330], [-80, 16, 330], [-56, 11, 320], [-36, 13, 330]]) { const p = M.lerp(s0, s1, 0.5 - Math.cos(a * Math.PI / 180) * 0.4), e = H.pol(p, a, l); C.raw(`<path d="${H.pl([H.pol(p, a - 90, 3), H.pol(e, a - 90, w * 2.4), H.pol(e, a + 90, w * 2.4), H.pol(p, a + 90, 3)])}" fill="${H.grad(C, [[0, '#fffbe0', 1], [1, '#ffe8a8', 0]], { x1: p[0], y1: p[1], x2: e[0], y2: e[1] })}"/>`); } }, { k: 5, blur: 4 });
  H.motes(C, [240, 0, 860, 340], 260, [500, 230], 330, {});
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
