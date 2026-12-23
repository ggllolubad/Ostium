'use strict';
// Siphon (EA, 2026-12-22). A camp surgeon's tent at dusk. The bulwark sits on a chest, a dark sickness in his shoulder plate. The elementalist holds a bent glass siphon in both fists, its short leg in the plate -> the sickness goes up through
// the glass and over the bend -> and runs out of the long leg on to the foe that is leaping at them. Layers: tent -> door, chest -> foe -> bulwark -> him -> siphon -> fists -> what runs out -> hit.
const { K, A, PV, M, W, E5, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, gush, shadow, surgeonTent, darkVein, mix } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_draw_the_ink_out', { land: [700, 340], course }), cl = M.CC[course][3], c = surgeonTent(C), gy = 640;
  W.doorAt(C, [78, 470], -8, 0.62);
  // the chest he sits on
  const bs = 0.84, hp = [236, 500]; shadow(C, 214, gy - 8, 130, 16, 0.6); c.box(-1.62, -0.92, 0, 0.42, 2.0, 2.35, '#7a5638'); { const a = c.P(-1.62, 0.42, 2.0), b = c.P(-0.92, 0.42, 2.0), d = c.P(-0.92, 0, 2.0); for (const t of [0.14, 0.86]) C.raw(`<path d="M${G(a[0] + (b[0] - a[0]) * t - 7)},${G(a[1])}h14V${G(d[1])}h-14Z" fill="#5c5854" stroke="#0c0a08" stroke-width="3"/>`); }
  // the foe, leaping in from the flap
  const F = foe7(C, null, [], { p: [924, 664], k: 1.03, L: [640, 330], lit: cl, glow: 0.36, bend: [40, 34, 10, -34, -62], dy: [0, 2, 10, 24, 32], face: -1, head: 8, eyes: 'slit', seed: 5, near: undefined, far: { sh: [10, -276], el: [82, -240], wr: [124, -168], hand: 'fist' } });
  F.axe([-34, -264], [-70, -336], [-44, -410], -62, 104, 62, -1, 62);
  const R = W.him(C, { torso: 4, head: 4 }, { at: hp, scale: bs, feet: { n: [hp[0] + 150, gy - 36], f: [hp[0] + 116, gy - 44] } }, { n: { to: [hp[0] + 104, hp[1] - 24], grip: 20, bend: 1, len: 1.3 }, f: { to: [hp[0] + 132, hp[1] - 34], grip: 20, bend: 1, len: 1.3 } });
  R.draw();
  const sp = [R.sh_n[0] + 4, R.sh_n[1] + 52];
  const m = him7(C, null, [], { torso: 6, head: 2 }, { p: [500, 664], k: 0.87, course, bag: false }, () => ({ n: { to: [634, 326], grip: 24, bend: 1 }, f: { to: [560, 294], grip: 20, bend: 1 } }));
  m.draw({ near: false });
  darkVein(C, course, sp, 36);
  const w = 11.5, q = [sp, [sp[0] - 26, sp[1] - 44], [sp[0] - 34, sp[1] - 110], [sp[0] - 6, sp[1] - 164], [sp[0] + 66, sp[1] - 176], [424, 238], [540, 284], [640, 326], [688, 372], [702, 424]]; E6.glassPipe(C, q, w, course, { seed: 5 });
  R.only(['head'], true);
  // what comes out of the long leg: on to the foe's front
  const e = [702, 428], h = F.at(15, 0.72); M.light(C, course, e, 60, 0.7);
  if (course === 'toxin') V3.slimeFlow(C, M, [[e[0], e[1] - 6], [742, 446], [792, 436], [h[0] + 6, h[1]]], 26, { seed: 5, w0: 0.42, hang: [[0.3, 40, 8], [0.5, 70, 11], [0.76, 44, 9]] }); else { if (course === 'void') gush(C, course, [e[0], e[1] - 6], 62, 11, [h[0], h[1]], { w: 58, back: 26, seed: 7 }); else if (course === 'frost') iceRush(C, [e[0] - 2, e[1] - 6], h, 7, 34, 44); else M.cast(C, course, [e[0] - 8, e[1] - 18], [h[0] + 4, h[1]], { w: { fire: 92, water: 50, lightning: 80 }[course], sag: 14, seed: course === 'fire' ? 9 : 5 }); }
  if (course === 'water' || course === 'toxin') V3.soaked(C, M, course, F, [h[0] + 22, h[1] + 34], 50, { seed: 5 }); else { E6.take6(C, course, F, { c: [h[0] + 20, h[1] + 74], r: 50 }, { seed: 5 }); E6.hit6(C, course, h, 52, { dir: [1, 0], seed: 4, avoid: F.keep(40) }); }
  F.eyes(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
