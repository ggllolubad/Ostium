'use strict';
// Polychrome (repair 2026-12-22; foes, shutter and him redrawn by EG 2026-12-23; EK, 23 Dec: a round shutter as big as the window, he larger, the beams in front of him). A dark transept: standing on the gallery he hauls the plank shutter back off the rose window -> through its six petals six beams fall into the crossing, each its own colour -> two on each of the
// three foes below, and where each lands it does what its course does.
// Anchor: the petals of the window; each beam runs from its petal to a measured point on a foe's cloth. Layers: wall, gallery -> window -> beams' far ends -> shutter -> foes -> beams' near ends, what they do -> him.
const X = require('../parts_el19'), { K, A, PV, M, E4, hy, f, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_every_colour', { land: [560, 400], course }), cl = M.CC[course][3], c = E4.transept(C, {}), rc = [436, 124], RR = 96; PV.halo(C, rc, 300, 0.6, '#f0e8d0');
  const pet = E4.roseWindow(C, rc, RR), T = X.roundShutter19(C, rc[0] + RR * 1.2 + 14, rc[1] + 2, 60, RR * 1.1);
  const foes = [
    { p: [210, 604], k: 0.92, o: { face: 1, head: -10, seed: 4, bend: [6, 2, -4, -18, -26], near: { sh: [14, -232], el: [84, -190], wr: [112, -262], hand: 'open' }, back: { arm: [[-52, -232], [-118, -254], [-124, -348]], axe: [-72, 86, 62, 1, 58] } }, on: [[4, 19.5, -0.2], [5, 12.5, 0.4]] },
    { p: [556, 574], k: 0.76, o: { face: -1, head: 8, seed: 7, bend: [0, 0, 4, 10, 14], near: { sh: [-34, -232], el: [-106, -252], wr: [-118, -344], hand: 'open' }, far: { sh: [44, -232], el: [114, -252], wr: [128, -344], hand: 'open' } }, on: [[0, 19, 0.3], [3, 11.5, -0.3]] },
    { p: [890, 606], k: 0.94, o: { face: -1, head: 12, seed: 9, bend: [-6, -2, 6, 20, 30], near: { sh: [-20, -232], el: [-90, -196], wr: [-122, -120], hand: 'open' }, back: { arm: [[60, -232], [126, -254], [134, -348]], axe: [-108, 86, 62, -1, 58] } }, on: [[1, 19.5, 0.1], [2, 12.5, -0.3]] } ];
  for (const q of foes) { X.contact(C, q.p, q.k); PV.halo(C, [q.p[0], q.p[1] - 240 * q.k], 200, 0.4, '#b8b0a0'); }
  for (const q of foes) { const F = q.F = foe10(C, null, [], { ...q.o, p: q.p, k: q.k, hd: 0.66, L: rc, lit: '#d8ccb4', glow: 0.32, eyes: 'wide' }); q.h = q.on.map(([i, a, b]) => [pet[i].cc, pet[i].c, F.at(a, b)]); }
  const gp = c.P(1.42, c.gal, c.zg), k = c.s(c.zg) * 1.8 / 606 * 1.17, n = T.bar(0.86), h = T.bar(0.5), R = him7(C, null, [], { torso: -8, head: 4 }, { p: gp, k, mirror: true, course, hipY: 278, dx: 4, legs: { n: -62, f: 66 }, lit: { rim: '#fff0d0' } }, { n: { to: [n[0] + 2, n[1]], grip: 90, bend: 1, len: 1.05 }, f: { to: [h[0] + 2, h[1]], grip: 90, bend: 1, len: 1.12 } }); R.shadow(gp[0], gp[1], 150); const him = () => { R.draw(); R.eye(); R.veins('n'); }; him();
  for (const q of foes) for (const [cs, a, b] of q.h) E4.beam(C, a, b, RR * 0.17, 36, cs, { op: cs === course ? 0.56 : 0.4 });
  for (const q of foes) { const F = q.F; F.solid(() => { for (const [cs, , b] of q.h) X.hit10(C, cs, b, (cs === course ? 58 : 46) * Math.max(0.84, q.k), { dir: [0.2, 1], avoid: F.keep(40), seed: 5 + cs.length }); }); F.eyes(); }
  { const [, a, b] = foes[2].h[0], g = X.ang(a, b), u = [Math.sin(g), -Math.cos(g)]; X.clip(C, `M${f(a[0] + u[0] * 16)},${f(a[1] + u[1] * 16)}L${f(b[0] + u[0] * 37)},${f(b[1] + u[1] * 37)}L1140,-20L${f(a[0])},-20Z`, him); } // clear of the beam he is himself, unwashed
  return C.svg();
};
module.exports.courses = true;
