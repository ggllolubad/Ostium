'use strict';
// Polychrome (repair 2026-12-22). A dark transept: up on the gallery he hauls the round oak shutter back off the rose window -> through its six petals six beams fall into the crossing, each its own colour -> two on each of the
// three foes below, and where each lands it does what its course does.
// Anchor: the petals of the window; each beam runs from its petal to a measured point on a foe's cloth. Layers: wall, gallery -> window -> beams' far ends -> shutter, him -> foes -> what the beams do -> piers.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_every_colour', { land: [560, 400], course }), cl = M.CC[course][3], c = E4.transept(C, {}), rc = [486, 122], RR = 96; PV.halo(C, rc, 300, 0.6, '#f0e8d0');
  const pet = E4.roseWindow(C, rc, RR), by = Object.fromEntries(pet.map(p => [p.cc, p]));
  E4.shutter(C, [668, 124], 50, 112);
  { const o = { col: '#6c747c', dark: '#14171a', lite: '#dce4ea', w: 3 }; for (const y of [76, 172]) A.tube(C, [[688, y], [704, y]], 9, 9, o); A.tube(C, [[703, 66], [704, 124], [703, 182]], 10, 10, o); }
  const g = c.P(1.75, c.gal, c.zg), sc = 0.4, R = M.mage(C, { torso: -20, head: 14 }, { at: [g[0] - 13, g[1] - 278 * sc], scale: sc, mirror: true, course, legs: { n: { a: [g[0] - 40, g[1] - 28 * sc] }, f: { a: [g[0] + 40, g[1] - 28 * sc] } } }, { n: { to: [712, 150], grip: 88, bend: 1, len: 1.15 }, f: { to: [711, 104], grip: 88, bend: 1, len: 1.05 } }); R.shadow(g[0], g[1], 130); R.draw(); R.eye(); R.veins('n');
  const foes = [
    { p: [226, 604], k: 0.94, o: { bend: [0, 4, 0, -14, -30], face: 1, head: -8, seed: 4, near: { el: [-66, -170], wr: [-128, -236], hand: 'open' } }, on: [['void', -14, -238], ['toxin', 24, -146]] },
    { p: [560, 572], k: 0.74, o: { bend: [0, 0, 10, 26, 44], dy: [0, 10, 24, 40, 58], face: -1, head: 34, seed: 7, far: { el: [-60, -150], wr: [-104, -70], hand: 'open' } }, on: [['lightning', 26, -186], ['water', -20, -112]] },
    { p: [900, 606], k: 0.98, o: { bend: [0, -6, -8, 6, 26], face: -1, head: -10, seed: 9, far: { el: [90, -240], wr: [60, -330], hand: 'open' }, near: { el: [-60, -180], wr: [-30, -260], hand: 'fist' } }, on: [['fire', 26, -222], ['frost', -26, -132]] } ];
  for (const q of foes) for (const [cs, x, y] of q.on) E4.beam(C, by[cs].c, [q.p[0] + x * q.k, q.p[1] + y * q.k], RR * 0.17, 40, cs, { op: cs === course ? 0.5 : 0.32 });
  for (const q of foes) { PV.halo(C, [q.p[0], q.p[1] - 240 * q.k], 200, 0.4, '#b8b0a0'); const F = E.stand(C, q.p, q.k, { ...q.o, L: rc, lit: '#d8ccb4', eyes: 'wide', glow: 0.26 }), av = F.eyesAt.map(e => [...e, 36]); (C._foes = C._foes || []).push(F.outline); for (const [cs, x, y] of q.on) E4.beam(C, by[cs].c, [q.p[0] + x * q.k, q.p[1] + y * q.k], RR * 0.17, 40, cs, { op: cs === course ? 0.3 : 0.18 }); for (const [cs, x, y] of q.on) M.hit(C, cs, [q.p[0] + x * q.k, q.p[1] + y * q.k], (cs === course ? 56 : 46) * Math.max(0.84, q.k), { dir: [0.2, 1], avoid: av, seed: 5 + cs.length }); E.eyes(C, F, q.k); }
  return C.svg();
};
module.exports.courses = true;
