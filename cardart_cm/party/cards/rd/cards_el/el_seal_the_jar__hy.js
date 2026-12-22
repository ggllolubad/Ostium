'use strict';
// Sealing Wax (repair 2026-12-21). A chancery: the foe is pressed back into a tall oak chair with a thick pool of red wax over its breast -> he leans down on a great brass hand-seal with both fists and drives it into the wax ->
// under the wax the course glows and strains, lifting it in veins, getting out only in small spurts at the rim. On the counter behind, the pan of wax still smokes.
// Anchor: the seal's face on the foe's breast. Layers: pigeonholes, counter, pan -> chair -> foe -> wax, its light, its leaks -> seal -> wax lip over the seal's edge -> him -> fists on the shaft.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_seal_the_jar', { land: [640, 400], course }), [c0, c1, c2, cl] = M.CC[course], c = E.chancery(C, {}), r = PV.rng11(7);
  c.box(-0.5, 1.4, 0, 0.82, 2.55, 3.05, '#6e4a2e', { w: 3 }); c.box(-0.56, 1.46, 0.82, 0.9, 2.5, 3.08, '#8a6040', { w: 3 }); E.waxPan(C, c.P(0.5, 0.91, 2.75), 0.92);
  E.greatChair(C, [[838, 96], [1080, 130], [1060, 640], [780, 640]]);
  const F = PV.cloak(C, { spine: [[720, 800], [738, 660], [764, 540], [812, 420], [850, 350]], k: 1.36, face: -1, head: -8, L: [560, 330], lit: cl, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [966, 566], wr: [1050, 486], hand: 'fist', sh: [884, 446] } });
  const w = [716, 440], a = 216, R = 78, ax = a * Math.PI / 180, u = [Math.cos(ax), Math.sin(ax)], n = [-u[1], u[0]], P = (x, y) => [w[0] + n[0] * x + u[0] * y, w[1] + n[1] * x + u[1] * y];   // x across the wax, y up the seal's shaft
  // the wax: a thick body lying on the breast, pushed up in a lip round the seal, runs down the cloak
  const N = 26, ring = (k, ky, dy, jit, sd) => { const q = PV.rng11(sd); return Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832, z = k * (1 + (q() - 0.5) * jit + 0.07 * Math.sin(t * 3 + 1)); return P(Math.cos(t) * R * z, Math.sin(t) * R * z * ky + dy); }); }, body = ring(1.62, 0.86, -8, 0.34, 8), id = 'wx' + C.id_();
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${w[0]}" cy="${w[1]}" r="${R * 1.8}"><stop offset="0" stop-color="#8a160e"/><stop offset="0.5" stop-color="#a81e14"/><stop offset="0.72" stop-color="#c43020"/><stop offset="1" stop-color="#7a100a"/></radialGradient><clipPath id="${id}c"><path d="${smooth(body, true, 0.8)}"/></clipPath>`);
  M.light(C, course, w, 250, 0.7); C.raw(`<path d="${smooth(body.map(p => [p[0] + 6, p[1] + 16]), true, 0.8)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); A.meltRopes(C, [[1.3, 0.2, 90, 20], [1.0, 0.44, 150, 26], [0.5, 0.52, 64, 18], [1.52, -0.1, 50, 16]].map(([x, y, L, w0]) => ({ p: P(x * R * (n[0] < 0 ? -1 : 1) * -1, -y * R), L, w: w0, dx: 2 })), { col: '#9a1810', rim: '#2a0402', lite: '#ff9a84', seed: 5, drops: false, lw: 3, join: smooth(body, true, 0.8) });
  C.raw(`<path d="${smooth(body, true, 0.8)}" fill="url(#${id})" stroke="#2a0402" stroke-width="4"/><g clip-path="url(#${id}c)">`); C.raw(`<path d="${smooth(body, true, 0.8)}" fill="none" stroke="#3a0604" stroke-width="22" opacity="0.6" filter="url(#soft)" transform="translate(-3,-6)"/>`);
  // it strains: ridges lifted from under the seal, the course showing through where the wax has thinned
  for (let i = 0; i < 13; i++) { const t = (i + r() * 0.5) / 13 * 6.2832, k = 0.98, e = 1.3 + r() * 0.3, q0 = P(Math.cos(t) * R * k, Math.sin(t) * R * k * 0.42 - 6), q2 = P(Math.cos(t + (r() - 0.5) * 0.4) * R * e, Math.sin(t) * R * e * 0.8 - 8), d = M.jag(q0, q2, 0.16, r, 3); C.raw(`<path d="${E.pl(d, false)}" stroke="#3a0604" stroke-width="13" fill="none" opacity="0.6" filter="url(#soft)"/><path d="${M.taper(d, 15, 1.6)}" fill="${c0}"/><path d="${M.taper(d, 6.4, 0.6)}" fill="${c1}"/>`); } C.raw('</g>');
  for (const [i0, i1] of [[1, 6], [13, 18]]) C.raw(`<path d="${smooth(body.slice(i0, i1).map(p => [p[0] + (w[0] - p[0]) * 0.1, p[1] + (w[1] - p[1]) * 0.1]), false)}" stroke="#ffb09a" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>`);
  for (const [i, z] of [[2, 40], [15, 58], [21, 34]]) { const p = body[i]; M.lick(C, course, [p[0], p[1] + 2], z, { seed: i }); }
  C.raw(`<path d="${smooth(ring(1.16, 0.5, -10, 0.06, 4), true, 0.8)}" fill="#2a0402" opacity="0.75" filter="url(#soft)"/>`);
  const S = E.handSeal(C, P(0, 4), a, R, 250);
  // him, leaning his weight on it
  const g1 = S.at(142), g2 = S.at(196), Rr = M.mage(C, { torso: 24, head: -10 }, { at: [150, 640], scale: 1.5, course, legs: null, bag: false }, { n: { to: g2, grip: a, bend: 1, len: 1.2 }, f: { to: g1, grip: a, bend: 1, len: 1.35 } }); Rr.farArm(); E.handSeal(C, P(0, 4), a, R, 250); 
  Rr.top('f', ['hand']); Rr.draw({ far: false }); Rr.eye(); Rr.veins('n'); Rr.veins('f', course, 0.9, 0.6);
  return C.svg();
};
module.exports.courses = true;
