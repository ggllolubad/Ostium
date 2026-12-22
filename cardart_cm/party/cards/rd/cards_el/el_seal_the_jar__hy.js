'use strict';
// Sealing Wax (repair 2026-12-21). A chancery: the foe is pressed back into a tall oak chair with a thick pool of red wax over its breast -> he leans down on a great brass hand-seal with both fists and drives it into the wax ->
// under the wax the course glows and strains, lifting it in veins, getting out only in small spurts at the rim. On the counter behind, the pan of wax still smokes.
// Anchor: the seal's face on the foe's breast. Layers: pigeonholes, counter, pan -> chair -> foe -> wax, its light, its leaks -> seal -> wax lip over the seal's edge -> him -> fists on the shaft.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), EL = require('../parts_el'), mixc = require('../parts_bw').mix, { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_seal_the_jar', { land: [640, 400], course }), [c0, c1, c2, cl] = M.CC[course], c = E.chancery(C, {}), r = PV.rng11(7);
  c.box(-0.5, 1.4, 0, 0.82, 2.55, 3.05, '#6e4a2e', { w: 3 }); c.box(-0.56, 1.46, 0.82, 0.9, 2.5, 3.08, '#8a6040', { w: 3 });
  { const f0 = c.P(-1.46, 1.2, 2.5); for (const x of [-1.74, -1.18]) c.rod([x, 0, 2.5], [x + (x < -1.4 ? 0.1 : -0.1), 1.2, 2.5], 0.07, '#5a5c60'); c.box(-1.78, -1.14, 1.16, 1.22, 2.4, 2.7, '#4a4c50', { w: 3 }); E.waxPan(C, [f0[0], f0[1] - 2], 0.86); }
  E.greatChair(C, [[838, 96], [1080, 130], [1060, 640], [780, 640]]);
  const F = PV.cloak(C, { spine: [[720, 800], [738, 660], [764, 540], [812, 420], [850, 350]], k: 1.36, face: -1, head: -8, L: [560, 330], lit: cl, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [966, 566], wr: [1050, 486], hand: 'fist', sh: [884, 446] } });
  const w = [716, 440], a = 216, R = 78, ax = a * Math.PI / 180, u = [Math.cos(ax), Math.sin(ax)], n = [-u[1], u[0]], P = (x, y) => [w[0] + n[0] * x + u[0] * y, w[1] + n[1] * x + u[1] * y];   // x across the wax, y up the seal's shaft
  // the wax: a thick body lying on the breast, pushed up in a lip round the seal, runs down the cloak
  const N = 26, ring = (k, ky, dy, jit, sd) => { const q = PV.rng11(sd); return Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832, z = k * (1 + (q() - 0.5) * jit + 0.07 * Math.sin(t * 3 + 1)); return P(Math.cos(t) * R * z, Math.sin(t) * R * z * ky + dy); }); }, body = ring(1.62, 0.86, -8, 0.34, 8), id = 'wx' + C.id_();
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${w[0]}" cy="${w[1]}" r="${R * 1.8}"><stop offset="0" stop-color="#8a160e"/><stop offset="0.5" stop-color="#a81e14"/><stop offset="0.72" stop-color="#c43020"/><stop offset="1" stop-color="#7a100a"/></radialGradient><clipPath id="${id}c"><path d="${smooth(body, true, 0.8)}"/></clipPath>`);
  M.light(C, course, w, 250, 0.7); C.raw(`<path d="${smooth(body.map(p => [p[0] + 6, p[1] + 16]), true, 0.8)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); A.meltRopes(C, [[1.3, 0.2, 90, 20], [1.0, 0.44, 150, 26], [0.5, 0.52, 64, 18], [1.52, -0.1, 50, 16]].map(([x, y, L, w0]) => ({ p: P(x * R * (n[0] < 0 ? -1 : 1) * -1, -y * R), L, w: w0, dx: 2 })), { col: '#9a1810', rim: '#2a0402', lite: '#ff9a84', seed: 5, drops: false, lw: 3, join: smooth(body, true, 0.8) });
  C.raw(`<path d="${smooth(body, true, 0.8)}" fill="url(#${id})" stroke="#2a0402" stroke-width="4"/><g clip-path="url(#${id}c)">`); C.raw(`<path d="${smooth(body, true, 0.8)}" fill="none" stroke="#3a0604" stroke-width="22" opacity="0.6" filter="url(#soft)" transform="translate(-3,-6)"/>`);
  // it strains: the wax has thinned in places and the course shines up through it from below, soft, no line anywhere
  for (const [t, d, x, y, o] of [[0.35, 1.22, 34, 20, 0.95], [1.5, 1.1, 26, 16, 0.6], [2.7, 1.26, 40, 24, 1], [4.0, 1.2, 28, 17, 0.7], [5.2, 1.18, 38, 20, 0.9]]) { const p = P(Math.cos(t) * R * d, Math.sin(t) * R * d * 0.66 - 6), g = a + 90; for (const [k, col, q] of [[1.7, '#f05a2c', 0.4], [1.15, mixc(c0, '#ff6a3a', course === 'fire' ? 0 : 0.3), 0.62], [0.5, c1, 0.5]]) C.raw(`<ellipse rx="${f(x * k)}" ry="${f(y * k)}" fill="${col}" opacity="${f(q * o)}" transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(g)})" filter="url(#soft)"/>`); } C.raw('</g>');
  for (const [i0, i1] of [[1, 6], [13, 18]]) C.raw(`<path d="${smooth(body.slice(i0, i1).map(p => [p[0] + (w[0] - p[0]) * 0.1, p[1] + (w[1] - p[1]) * 0.1]), false)}" stroke="#ffb09a" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>`);
  for (const [i, z] of [[2, 44], [15, 60], [21, 38]]) { const p = body[i]; if (course !== 'water') { M.lick(C, course, [p[0], p[1] + 2], z, { seed: i }); continue; } M.rivulet(C, [[p[0], p[1] - 6], [p[0] + 3, p[1] + z * 0.5], [p[0], p[1] + z * 1.3]], z * 0.24, r, { col: '#5aa8c8', dp: '#0c2836', lt: '#f0fdff' }); M.sheet(C, p, i === 15 ? 100 : i === 2 ? -70 : 10, z, { l: 0.5, w0: 0.1, w1: 0.2, seed: i, drops: 8 }); }
  C.raw(`<path d="${smooth(ring(1.16, 0.5, -10, 0.06, 4), true, 0.8)}" fill="#2a0402" opacity="0.75" filter="url(#soft)"/>`);
  { const q = [708, 584]; EL.waxSeal(C, q, 34, { col: '#a02016', dark: '#3a0604', lit: '#e8705a', rune: course, sq: 0.94, a: -8 }); }
  const S = E.stamp(C, P(0, 2), a, R, 172);
  // him, leaning his weight on it
  const g1 = S.at(88), g2 = S.at(146), Rr = M.mage(C, { torso: 24, head: -10 }, { at: [150, 640], scale: 1.5, course, legs: null, bag: false }, { n: { to: g2, grip: a, bend: 1, len: 1.2 }, f: { to: g1, grip: a, bend: 1, len: 1.35 } }); Rr.farArm(); E.stamp(C, P(0, 2), a, R, 172); 
  Rr.top('f', ['hand']); Rr.draw({ far: false }); Rr.eye(); Rr.veins('n'); Rr.veins('f', course, 0.9, 0.6);
  return C.svg();
};
module.exports.courses = true;
