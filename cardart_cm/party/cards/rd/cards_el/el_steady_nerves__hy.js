'use strict';
// Steady Nerves (EF, 2026-12-23). A barred inn room by night; an axe is through the door and the whole house shakes: dust falls from the beams, a jug goes over. On the table he sets the last glass on a tower of glasses, a drop of the course in each; not one of them stirs -> the billman beside the table lets his breath go.
// Anchor: the tower and the hand on its top glass. Layers: room, door -> billman -> table -> tower -> him -> last glass -> hand -> breath.
const X = require('../parts_el12'), BM = require('../parts_bm'), { E9, K, A, PV, M, W, hy, G, lerp, ln, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_steady_nerves', { land: [462, 230], course }), cl = M.CC[course][3], c = X.barredInn(C), lit = '#ffcf94';
  // the axe through the boards, its edge out, still stuck
  { const h = c.hole; W.battleAxe(C, [h[0] - 16, h[1] + 30], [h[0] + 52, h[1] - 8], { sd: 1, W: 56 }); }
  { const p = [930, 578]; X.contact(C, p, 0.95); const b = BM.bill(C, [1036, 590], [1010, 26], { side: -1, k: 0.86, hk: 1.2 }), B = BM.man(C, { at: [930, 372], scale: 0.8, mirror: true, pose: { torso: -4, head: 4 }, feet: { n: [968, 556], f: [880, 560] }, bill: b, n: 0.52, f: [764, 374], open: { f: 168 }, lit, dx: -5, noBill: true }); b.put(); B.put(); B.over(['fist_n']); const hb = B.headBox || [0, 0]; C._hb = hb; }
  const T0 = { x0: -0.72, x1: 0.72, z0: 1.95, z1: 2.75 }, h = 0.78; c.box(T0.x0 + 0.08, T0.x0 + 0.2, 0, h, T0.z0 + 0.04, T0.z0 + 0.16, '#6e4a2e', { w: 3 }); c.box(T0.x1 - 0.2, T0.x1 - 0.08, 0, h, T0.z0 + 0.04, T0.z0 + 0.16, '#6e4a2e', { w: 3 }); c.box(T0.x0, T0.x1, h, h + 0.07, T0.z0, T0.z1, '#a87848', { w: 3.6 });
  { const a = c.P(T0.x0 + 0.03, h + 0.055, T0.z0), b = c.P(T0.x1 - 0.03, h + 0.055, T0.z0); ln(C, [a, b], 2.4, '#f0c890', 0.6); }
  const by = c.P(0, h + 0.07, 2.3)[1], cx = 462, H = 46, w = 38; C.raw(`<ellipse cx="${cx}" cy="${G(by + 4)}" rx="92" ry="9" fill="#1a0d06" opacity="0.5" filter="url(#soft)"/>`); let sd = 3;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) X.glassCup12(C, [cx + (i - (3 - j) / 2) * w, by - j * (H + 1)], H, course, { seed: sd++ });
  const top = [cx, by - 3 * (H + 1)];
  // the jug that did not hold: tipped, wine running off the table's end
  { const p = c.P(0.3, h + 0.07, 2.3); C.g(`translate(${G(p[0])},${G(p[1])}) rotate(38)`, C2 => { A.tube(C2, [[-15, -44], [-32, -40], [-30, -18], [-17, -12]], 6, 6, { col: '#8a6a4a', dark: '#20140c', lite: '#d8b48c', w: 2.8 }); A.lathe(C2, [0, 0], [[0, 15], [16, 22], [34, 17], [46, 11], [54, 14]], { e: 0.25, col: '#94704c', dark: '#24160c', lite: '#e8c498', w: 3.2, top: 'open', n: 40 }); }); const q = [p[0] + 40, p[1] - 36]; C.raw(`<path d="${A.ribD([q, [q[0] + 14, q[1] + 6], [q[0] + 20, q[1] + 38]], [6, 5, 5], 24, 0.1, 4)}" fill="#6a1a20" stroke="#1c0608" stroke-width="2"/><path d="${X.smooth([[q[0] - 4, q[1] + 38], [q[0] + 16, q[1] + 31], [q[0] + 54, q[1] + 34], [q[0] + 76, q[1] + 41], [q[0] + 50, q[1] + 48], [q[0] + 10, q[1] + 47]], true, 0.8)}" fill="#6a1a20" stroke="#2a0a0c" stroke-width="2"/>`); ln(C, [[q[0] + 14, q[1] + 36], [q[0] + 44, q[1] + 37]], 2, '#d88a80', 0.7); for (const s of [-1, 1]) for (const k of [0, 9]) ln(C, [[p[0] + s * (34 + k), p[1] - 60], [p[0] + s * (40 + k), p[1] - 46], [p[0] + s * (38 + k), p[1] - 32]].map(([x, y]) => [x + (s > 0 ? 26 : 0), y]), 2, '#f0d8b0', s > 0 ? 0 : 0.6); }
  const p = c.P(-1.1, 0, 2.3), m = him7(C, c, [-1.12, 2.3], { torso: 6, head: 0 }, { course, bag: true, lit: { rim: cl } }, (at, s) => ({ f: { to: [top[0] - 6, top[1] - 25], grip: 90, bend: 1, len: 1.12 }, n: { to: [at[0] + 34 * s, at[1] - 40 * s], bend: 1, open: true, spread: 0.2 } }));
  X.contact(C, p, 0.8); m.draw(); X.glassCup12(C, top, H, course, { seed: 40 }); m.top('f', ['hand']); m.eye(); m.veins('n');
  // his breath, let go
  { const mo = [872, 172]; for (const [x, y, r, op] of [[-6, 2, 6, 0.6], [-18, 5, 9, 0.5], [-34, 6, 13, 0.42], [-52, 11, 15, 0.34], [-46, -2, 11, 0.3], [-72, 8, 14, 0.24], [-90, 14, 11, 0.16]]) C.raw(`<ellipse cx="${mo[0] + x}" cy="${mo[1] + y}" rx="${r * 1.3}" ry="${r * 0.8}" fill="#f8f0e0" opacity="${op}" filter="url(#soft)"/>`); }
  return C.svg();
};
module.exports.courses = true;
