'use strict';
// Coal Pan (repair 2026-12-21; repaired by EI, 2026-12-23). A bedchamber at night, a great curtained bed: he swings a long-handled brass bed-warming pan over, both fists on its shaft, the far one in front, the near one at the butt
// -> its lid flies open on the hinge and the live coals come out in a spray, alight with the course -> they burst on the foe at the bed's foot; it bends away sideways, one hand thrown up, an axe low in the other.
// Anchor: the pan. Layers: room, bed -> foe -> coals and matter -> hit -> lid -> pan -> him -> shaft over his robe, fists over the shaft.
const Z = require('../parts_el15'), { E9, PV, M, E, G, hy, foe7, him7, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_spark_shower', { land: [420, 330], course }), cl = M.CC[course][3], c = E.bedChamber(C, {}), r = PV.rng11(6); E.bedAt(C, c, {}); E.bedAt(C, c, { part: 'front' });
  const tip = [668, 178], butt = [846, 366], L = Math.hypot(butt[0] - tip[0], butt[1] - tip[1]), u = [(butt[0] - tip[0]) / L, (butt[1] - tip[1]) / L], at = d => [tip[0] + u[0] * d, tip[1] + u[1] * d], P = E.warmingPan(C, butt, tip, 78, -1), mouth = [P.c[0] + P.n[0] * 16, P.c[1] + P.n[1] * 16], ga = Math.atan2(-u[1], -u[0]) * 180 / Math.PI;
  E.curtain(C, [34, 34], [168, 34], 560, 4, { tie: [1, 0.56], bright: 0.85, seed: 3 });
  const p = [300, 590]; Z.contact(C, p, 0.95); const F = foe7(C, null, [], { p, k: 0.98, bend: [6, 0, -16, -34, -44], dy: [0, 0, 6, 16, 22], face: 1, head: -14, L: mouth, lit: cl, eyes: 'wide', seed: 6, glow: 0.3 });
  F.arm([-58, -262], [-118, -200], [-136, -290], 'open', true);
  const q = F.at(18.5, 0.6); solid(C, F, () => T18(C, course, F, q, 62, () => Z.take11(C, course, F, { c: [q[0] - 14, q[1] + 90], r: 70 }, { seed: 5 }, q, 66), { drift: -0.22, seed: 7 })); F.axe([14, -262], [74, -190], [124, -132], -14, 92, 50, 1, 56); 
  const d = [q[0] - mouth[0], q[1] - mouth[1]], l = Math.hypot(...d), nn = [-d[1] / l, d[0] / l], X = (t, o) => [mouth[0] + d[0] * t + nn[0] * o, mouth[1] + d[1] * t + nn[1] * o - Math.sin(t * Math.PI) * 14];
  solid(C, F, () => { if (course === 'frost') N30.throw30(C, [X(0.02, 0), X(0.35, -6), X(0.7, 4), X(0.95, 0)], 17, 40, { seed: 6, z: 36 }); else for (const [o0, o1, w, sd] of [[-22, -46, 22, 4], [20, 40, 24, 9], [0, 0, 34, 6]]) Z.str15(C, course, [X(0.02, o0 * 0.5), X(0.35, o0), X(0.7, o1), X(0.98, o1 * 0.5)], w, { seed: sd, w0: 0.4 }); Z.hit11(C, course, q, 66, { dir: [-0.7, 0.5], seed: 5, avoid: F.keep(44) }); });
  for (const [t, o, z] of [[0.06, -10, 17], [0.13, 24, 15], [0.22, -34, 19], [0.32, 12, 22], [0.42, -60, 15], [0.46, 52, 17], [0.58, -8, 21], [0.66, 78, 14], [0.7, -84, 16], [0.8, 34, 18], [0.34, 82, 11], [0.54, -100, 11]]) E.coal(C, X(t, o), z, course, r); F.eyes();
  const R = him7(C, null, [], { torso: 4, head: -8 }, { p: [920, 604], k: 0.95, mirror: true, course, legs: { n: -86, f: 96 }, hipY: 272 }, { n: { to: at(236), grip: ga, bend: 1, len: 1 }, f: { to: at(128), grip: ga, bend: 1, len: 1.1 } }); R.shadow(916, 606, 170);
  P.lid(); P.pan(); M.light(C, course, mouth, 120, 0.8); R.draw(); R.eye(); P.handle(); R.top('f', ['hand']); R.top('n', ['hand']); R.top('n', ['fore', 'sleeve']); R.veins('n');
  return C.svg();
});
module.exports.courses = true;
