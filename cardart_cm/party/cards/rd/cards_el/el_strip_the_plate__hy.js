'use strict';
// Strip the Plate (repair 2026-12-22; repaired by EI, 2026-12-23). A foundry yard in the snow: the foe's breastplate has been heated red -> he has lunged in low and set a hand white with frost flat against it -> the iron cannot stand it:
// it cracks through from his palm and two pieces part from it, rimed along the breaks; the foe reels back, one arm up on each side of it.
// Anchor: his palm on the foe's breast; every crack runs out from there. Layers: yard -> foe -> plate -> him, hand, cuff -> splinters, sparks.
const Z = require('../parts_el15'), { E9, PV, M, E, E4, E6, hy, G, foe7, him7 } = Z;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'frost') => N30.frost30(() => {
  const C = hy.card('el_strip_the_plate', { land: [640, 380], course }), r = PV.rng11(4); E4.foundryYard(C, {}); PV.halo(C, [720, 320], 330, 0.4, '#ffc890');
  const p = [752, 598], k = 1.1; Z.contact(C, p, 1.05);
  const F = foe7(C, null, [], { p, k, bend: [0, -4, 0, 24, 46], dy: [0, 0, 2, 10, 16], face: -1, head: -16, L: [520, 330], lit: '#ffc48a', eyes: 'wide', seed: 5, glow: 0.26 }); F.axe([54, -266], [138, -206], [168, -284], -60, 84, 48, -1, 60);
  const pp = F.at(18.2, 0.1), kp = 0.86, h = [pp[0] - 30 * kp, pp[1] - 26 * kp]; E4.wornPlate(C, pp, 13, kp, [-34, -28]); F.arm([-22, -276], [-72, -344], [-74, -424], 'open'); F.eyes();
  const wr = [h[0] - 84, h[1] + 12], ga = Math.atan2(h[1] - wr[1], h[0] - wr[0]) * 57.3, hk = 0.44, m = him7(C, null, [], { torso: 24, head: -10 }, { p: [396, 598], k: 0.97, course, legs: { n: -104, f: 92 }, hipY: 262 }, { n: { to: wr, open: true, bend: 1, len: 1.25 }, f: { to: [418, 368], grip: 60, bend: 1, len: 1 } });
  m.shadow(430, 602, 190); m.draw({ near: false }); m.eye(); PV.halo(C, h, 70, 0.8, '#ffffff');
  M.rime(C, [h[0] + 10, h[1]], 48, 26, { seed: 6, fr: 5, op: 0.9, a: 80 }); m.top('n', ['mouth', 'fore', 'sleeve'], true); const H = M.handBack(C, wr, ga, hk, { side: 1, course, spread: 1 }), S = E6.sleeve6(C, m.el_n, wr, ga, 52 * hk, {}); E9.graded(C, () => { S.back(); H.draw(); S.front(); }); m.top('n', ['sleeve']);
  const av = F.eyesAt; for (let i = 0; i < 12; i++) { const a = (i * 30 + 10) * Math.PI / 180, q = [h[0] + Math.cos(a) * 62, h[1] + Math.sin(a) * 56], l = 24 + (i * 41 % 34); if (Math.cos(a) < -0.5 || av.some(e => Math.hypot(q[0] - e[0], q[1] - e[1]) < 70)) continue; C.raw(`<path d="${M.taper([q, [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l]], 5, 0.6)}" fill="#ffffff" opacity="0.85"/>`); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, l = 90 + r() * 130, q = [h[0] + Math.cos(a) * l, h[1] + Math.sin(a) * l * 0.85]; if (!av.some(e => Math.hypot(q[0] - e[0], q[1] - e[1]) < 50) && q[0] > h[0] - 60) { if (i % 2) PV.fleck(C, q, 2 + r() * 3, [Math.cos(a), Math.sin(a)]); else M.splinter(C, q, a * 57.3, 12 + r() * 20, 5 + r() * 4, { seed: i }); } }
  PV.snowFall(C, 90, 6); F.eyes();
  return C.svg();
});
