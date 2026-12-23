'use strict';
// Corona (EE, 2026-12-23). A ring of standing stones, noon gone dark. The sun stands put out exactly behind his head and lifted hand -> round the black disc its corona has become the course -> one long streamer of it leans out
// and comes down on the foe, which shades its eyes. Seen from low down. Layers: sky, corona -> stones -> foe -> streamer -> slab -> him.
const X = require('../parts_el17'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_ring_turn', { land: [540, 170], course }), cl = M.CC[course][3], sun = [478, 176], R = 122, glow = X.mix(cl, '#fff0d8', 0.35), c = X.stoneRing(C, { v: [478, 432], sun, glow });
  X.corona(C, course, sun, R, { seed: 5 });
  const z = 2.6, k = c.s(z) * 1.8 / 606, py = 0.46; c.slab(-0.72, 0.66, z - 0.35, z + 0.4, py);
  const pf = c.P(1.72, 0, z); pf[1] -= 14; X.contact(C, pf, 0.8);
  const F = foe7(C, c, [1.72, z], { p: pf, L: sun, lit: cl, glow: 0.4, bend: [-8, 4, 20, 44, 58], dy: [0, 0, 4, 12, 18], face: -1, head: -8, eyes: 'open', seed: 5 }); F.sword([72, -270], [130, -206], [138, -120], 50, 128, 10);
  const h = F.at(16, 0.5); const a = [sun[0] + Math.cos(0.12) * R * 0.98, sun[1] + Math.sin(0.12) * R], q = [a, [690, 150], [800, 232], [h[0] - 4, h[1]]];
  solid(C, F, () => { if (course === 'frost') { E9.shards9(C, q, 27, { seed: 7, n: 34 }); } else E9.strand9(C, course, q, { fire: 24, water: 26, frost: 26, lightning: 24, toxin: 26, void: 34 }[course], { seed: 7, w0: 0.8, end: 0.9, drops: 14 }); X.take17(C, course, F, h, 54, { seed: 5, c: [h[0] + 14, h[1] + 96] }); X.hit11(C, course, h, 54, { dir: [0.7, 0.7], seed: 5, avoid: F.keep(46) }); });
  F.arm([34, -274], [-44, -330], [18, -404], 'open'); F.eyes();
  const p = c.P(0, py, z), m = him7(C, c, [], { torso: 2, head: 2 }, { course, p, k, hipY: 296, lit: { rim: cl } }, (o, s) => ({ n: { to: [o[0] + 156 * s, o[1] - 286 * s], open: true, spread: 0.75, curl: 0.2, wrist: -4, bend: 1, len: 1 }, f: { to: [o[0] + 104 * s, o[1] - 70 * s], open: true, spread: 0.4, curl: 0.3, bend: 1 } })); m.shadow(p[0], p[1] + 2, 120); m.draw(); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
