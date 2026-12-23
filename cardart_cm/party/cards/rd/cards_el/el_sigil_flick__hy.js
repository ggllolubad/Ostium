'use strict';
// Sigil Flick (EE, 2026-12-23). A toll gate in morning mist, very close. His forefinger has just shot off the thumb -> off its nail flew one small sign of the course, spinning like a coin -> it has gone edge on into the side of the
// foe's hood and burst there. Nothing is written on the foe: only the coin's edge bites cloth. Layers: road -> coin's way -> foe -> hit, coin -> hand, sleeve out of the frame.
const X = require('../parts_el11'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, solid, SOFT, smooth } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sigil_flick', { land: [760, 250], course }), cl = M.CC[course][3]; X.tollGate(C, {});
  const F = foe7(C, null, [], { p: [842, 926], k: 1.72, hd: 0.57, L: [640, 280], lit: cl, glow: 0.3, rimW: 4, alw: 4, shadow: false, bend: [0, 0, 0, 8, 16], dy: [0, 0, 0, 4, 8], face: -1, head: -12, eyes: 'wide', seed: 5, }); F.axe([50, -262], [114, -204], [108, -290], -68, 84, 50, -1, 62); F.arm([-34, -258], [-104, -196], [-92, -282], 'open');
  const h = F.H(38, -134), wr = [226, 486], k = 1.24, H = X.flickHand(C, wr, k, course, { a: -20 }), n = H.nail;
  const way = PV.curve([n, [n[0] + 70, n[1] - 66], [(n[0] + h[0]) / 2 + 16, Math.min(n[1], h[1]) - 30], h], 60), tr = way.slice(2, 58); C.raw(`<path d="${smooth(tr.filter((_, i) => i % 5 === 0), false)}" stroke="${cl}" stroke-width="26" fill="none" opacity="0.4" ${SOFT}/>`); PV.arcStreak(C, tr, 1.5, 9, { col: course === 'void' ? '#a274e0' : M.CC[course][1], op: 0.7 });
  X.sigilCoin(C, course, way[11], 27, { sq: 0.3, a: 20, op: 0.75 }); X.sigilCoin(C, course, way[33], 56, { sq: 0.93, a: -8 });
  solid(C, F, () => E6.hit6(C, course, h, 66, { dir: [1, 0.2], seed: 5, avoid: F.keep(40) }));
  X.sigilCoin(C, course, [h[0] - 8, h[1] - 8], 42, { sq: 0.16, a: 34 }); F.eyes();
  PV.halo(C, n, 60, 0.9, cl); E9.graded(C, () => H.draw()); X.wideSleeve(C, H.wrist, [-90, 668], k, { hw: 48 }); M.light(C, course, [n[0] + 6, n[1] - 4], 34, 1);
  return C.svg();
};
module.exports.courses = true;
