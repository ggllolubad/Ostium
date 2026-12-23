'use strict';
// Steady Nerves (EF, 2026-12-23). A barred inn room by night; an axe is through the door and the whole house shakes: dust falls from the beams, a jug goes over. On the table he sets the last glass on a tower of glasses, a drop of the course in each; not one of them stirs -> the billman beside the table lets his breath go.
// Anchor: the tower and the hand on its top glass. Layers: room, door -> billman -> table -> tower -> him -> last glass -> hand -> breath.
const N = require('../parts_el24'), X = require('../parts_el17'), BM = require('../parts_bm'), { E9, K, A, PV, M, W, hy, G, lerp, ln, him7 } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_steady_nerves', { land: [462, 230], course }), cl = M.CC[course][3], lathe = A.lathe; A.lathe = () => {}; let c; try { c = X.barredInn(C); } finally { A.lathe = lathe; } for (let i = C.body.length - 1; i >= 0; i--) if (/stroke="#3a3430" stroke-width="6"/.test(C.body[i])) C.body.splice(i, 1);   // no barrel behind the soldier: his light bleached it to a ghost
  const lit = '#ffcf94';
  // the axe through the boards, its edge out, still stuck
  { const h = c.hole; W.battleAxe(C, [h[0] - 16, h[1] + 30], [h[0] + 52, h[1] - 8], { sd: 1, W: 56 }); E9.fist9(C, [h[0] - 8, h[1] + 26], -29, 13, '#c07a40', { side: 1 }); }
  { const p = [930, 578]; X.contact(C, p, 0.95); const b = BM.bill(C, [1036, 590], [1010, 26], { side: -1, k: 0.86, hk: 1.2 }), B = BM.man(C, { at: [930, 372], scale: 0.8, mirror: true, pose: { torso: -4, head: 4 }, feet: { n: [968, 556], f: [880, 560] }, bill: b, n: 0.52, f: [764, 374], open: { f: 168 }, lit, dx: -5, noBill: true }); B.put(); b.put(); B.over(['fist_n']); const hb = B.headBox || [0, 0]; C._hb = hb; }
  const T0 = { x0: -0.72, x1: 0.72, z0: 1.95, z1: 2.75 }, h = 0.78; c.box(T0.x0 + 0.08, T0.x0 + 0.2, 0, h, T0.z0 + 0.04, T0.z0 + 0.16, '#6e4a2e', { w: 3 }); c.box(T0.x1 - 0.2, T0.x1 - 0.08, 0, h, T0.z0 + 0.04, T0.z0 + 0.16, '#6e4a2e', { w: 3 }); c.box(T0.x0, T0.x1, h, h + 0.07, T0.z0, T0.z1, '#a87848', { w: 3.6 });
  { const a = c.P(T0.x0 + 0.03, h + 0.055, T0.z0), b = c.P(T0.x1 - 0.03, h + 0.055, T0.z0); ln(C, [a, b], 2.4, '#f0c890', 0.6); }
  const by = c.P(0, h + 0.07, 2.3)[1], cx = 462, H = 46, w = 38; C.raw(`<ellipse cx="${cx}" cy="${G(by + 4)}" rx="92" ry="9" fill="#1a0d06" opacity="0.5" filter="url(#soft)"/>`); let sd = 3;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) N.cup24(C, [cx + (i - (3 - j) / 2) * w, by - j * (H + 1)], H, course, { seed: sd++ });
  const top = [cx, by - 3 * (H + 1)];
  // the jug that did not hold: tipped, wine running off the table's end
  { const p = c.P(0.3, h + 0.07, 2.3); C.g(`translate(${G(p[0])},${G(p[1])}) rotate(38)`, C2 => { A.tube(C2, [[-15, -44], [-32, -40], [-30, -18], [-17, -12]], 6, 6, { col: '#8a6a4a', dark: '#20140c', lite: '#d8b48c', w: 2.8 }); A.lathe(C2, [0, 0], [[0, 15], [16, 22], [34, 17], [46, 11], [54, 14]], { e: 0.25, col: '#94704c', dark: '#24160c', lite: '#e8c498', w: 3.2, top: 'open', n: 40 }); }); const q = [p[0] + 38, p[1] - 38], ed = c.P(0.4, h + 0.07, T0.z0)[1], y = q[1] + 40; X.spill17(C, q, [q[0] + 14, y + 4], [[q[0] - 34, y + 9], [q[0] - 20, y + 3], [q[0] + 4, y + 1], [q[0] + 30, y - 3], [q[0] + 56, y + 1], [q[0] + 70, y + 8], [q[0] + 66, ed - 3], [q[0] + 58, ed + 2], [q[0] + 34, ed + 2], [q[0] + 24, y + 15], [q[0] - 4, y + 13], [q[0] - 24, y + 14]], [[q[0] + 38, ed - 2, 16], [q[0] + 47, ed - 2, 38], [q[0] + 59, ed - 2, 9]]); for (const s of [-1, 1]) for (const k of [0, 9]) ln(C, [[p[0] + s * (34 + k), p[1] - 60], [p[0] + s * (40 + k), p[1] - 46], [p[0] + s * (38 + k), p[1] - 32]].map(([x, y]) => [x + (s > 0 ? 26 : 0), y]), 2, '#f0d8b0', s > 0 ? 0 : 0.6); }
  const p = c.P(-1.1, 0, 2.3), m = him7(C, c, [-1.12, 2.3], { torso: 6, head: 0 }, { course, bag: true, lit: { rim: cl } }, (at, s) => ({ f: { to: [top[0] - 6, top[1] - 25], grip: 90, bend: 1, len: 1.12 }, n: { to: [at[0] + 34 * s, at[1] - 40 * s], bend: 1, open: true, spread: 0.2 } }));
  X.contact(C, p, 0.8); m.draw(); N.cup24(C, top, H, course, { seed: 40 }); m.top('f', ['hand']); m.eye(); m.veins('n');
  // his breath, let go
  { const mo = [872, 172]; for (const [k, dy, op] of [[1, 0, 0.3], [0.72, 1, 0.34]]) C.raw(`<path d="${X.smooth([[0, 0], [-16, -5], [-30, -11], [-44, -9], [-56, -17], [-74, -13], [-86, -3], [-98, 3], [-92, 15], [-78, 16], [-68, 24], [-52, 20], [-40, 22], [-28, 13], [-14, 9]].map(([x, y]) => [mo[0] + x * k, mo[1] + 4 + y * k + dy]), true, 0.9)}" fill="#fbf3e2" opacity="${op}"/>`); ln(C, [[mo[0] - 44, mo[1] + 12], [mo[0] - 56, mo[1] + 6], [mo[0] - 66, mo[1] + 10], [mo[0] - 60, mo[1] + 17]], 2, '#fffaf0', 0.6); ln(C, [[mo[0] - 70, mo[1] - 2], [mo[0] - 80, mo[1] + 1], [mo[0] - 78, mo[1] + 9]], 2, '#fffaf0', 0.5); }
  return C.svg();
});
module.exports.courses = true;
