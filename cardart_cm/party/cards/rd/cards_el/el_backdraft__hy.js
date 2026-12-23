'use strict';
// Backdraft (EA, 2026-12-22). A glass-furnace hall. With both fists on its long pull bar he has swung the furnace's iron door open and keeps himself behind it -> the course pent up in the furnace bursts out of the mouth past
// the door's edge -> it throws three foes back. Anchor: mouth, door's edge, bar. Layers: hall -> foes 2, 3 -> matter in the mouth -> door -> him -> blast -> foe 1 -> hits.
const E9 = require('../parts_el9'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, foe7, him7, fadeIn, furnaceHall, ironDoor, solid, torrent } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N32 = require('../parts_el32'); // WB, 23 Dec: ice to the third foe comes straight out of the furnace; slime strikes as flat torn splashes
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_backdraft', { land: [640, 320], course }), cl = M.CC[course][3], c = furnaceHall(C, { v: [470, 236], F: 535 }), mb = c.mbox, m0 = [(mb[0] + mb[2]) / 2, (mb[1] + mb[3]) / 2 + 14];
  if (course === 'void') C.raw(`<path d="${A_(c.mouth)}" fill="#0b0614" stroke="#0a0604" stroke-width="5"/><path d="${A_(c.mouth)}" fill="none" stroke="#7a44cc" stroke-width="16" opacity="0.4" filter="url(#soft)"/>`); else E5.matter(C, course, A_(c.mouth), mb, { seed: 5 }); M.light(C, course, m0, 330, 0.8);
  const L = [560, 320], base = { lit: cl, L, glow: 0.3, face: -1, eyes: 'wide' };
  const throwIt = (a, b, o) => course === 'void' ? torrent(C, course, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (o.sag || 0)], [b[0] + (o.w > 100 ? 150 : 40), b[1] + (o.w > 100 ? 10 : 0)]], o.w * (o.w > 100 ? 0.62 : 0.42), { seed: o.seed, n: o.w > 100 ? 5 : 3, fat: o.w > 100 ? 1.75 : 1.3, drops: 9, w0: 0.6, fray: 0.4 }) : M.cast(C, course, a, b, o);
  const mx = c.mouth[0][0], root = fn => fadeIn(C, [mx + 4, 0], [mx + 92, 0], fn);
  // the blast goes in behind each foe's front edge, so all three stay whole; foe 1 nearest, 2 far, 3 at the right with its axe still in its fist
  const O2 = [[2.5, 3.7], { ...base, bend: [-10, 2, 16, 30, 36], dy: [0, 2, 6, 10, 14], head: -4, seed: 8, near: { sh: [16, -284], el: [-58, -250], wr: [-74, -334], hand: 'open' }, far: { sh: [62, -280], el: [124, -222], wr: [140, -140], hand: 'open' } }];
  const O3 = [[2.5, 2.52], { ...base, bend: [-24, -4, 14, 34, 46], dy: [0, 0, 4, 10, 14], head: -4, seed: 11, far: { sh: [58, -284], el: [106, -206], wr: [104, -122], hand: 'open' } }];
  const p2 = c.P(2.5, 1.05, 3.7), p3 = c.P(2.28, 0.98, 2.52);
  root(() => { if (course === 'frost') N32.fan32(C, [[m0[0] - 40, m0[1] - 6], [m0[0] + 80, m0[1] - 52], [p2[0] - 100, p2[1] - 34], [p2[0] - 12, p2[1] - 2]], 17, 60, { seed: 5, n: 84, z: 42 }); else throwIt([m0[0] - 200, m0[1] - 60], [p2[0] - 20, p2[1]], { w: 72, sag: -22, seed: 5 }); });
  root(() => course === 'frost' ? N32.fan32(C, [[m0[0] - 20, m0[1] + 34], [m0[0] + 130, m0[1] + 74], [p3[0] - 150, p3[1] + 44], [p3[0] - 10, p3[1] + 4]], 17, 64, { seed: 9, n: 96, z: 46 }) : throwIt([m0[0] + 20, m0[1] + 70], [p3[0] - 34, p3[1]], { w: 66, sag: 8, seed: 3 }));   // WB, 23 Dec: ice to the third foe comes straight out of the mouth behind the first two, as in the other courses (an arc seemed to start at the first one's hand)
  const F2 = foe7(C, c, ...O2), h2 = F2.at(18, 0.75);
  const F3 = foe7(C, c, ...O3), h3 = F3.at(16, 0.8);
  F3.axe([10, -284], [-44, -246], [-50, -330], -84, 92, 56, -1, 76);
  for (const [F, h, r, s] of [[F2, h2, 34, 4], [F3, h3, 44, 7]]) solid(C, [F2, F3], () => { if (course === 'toxin') return N32.splash32(C, course, h, r * 1.25, { seed: s, set: s, a: s > 5 ? 10 : -8, clip: F.outline }); T18(C, course, F, h, r, () => E6.take6(C, course, F, { c: [h[0] + r * 0.5, h[1] + r * 1.7], r: r * 0.9 }, { seed: s }), { bolt: s > 5, drift: 0.2, seed: s }); E6.hit6(C, course, h, r, { dir: [1, -0.1], seed: s + 2, avoid: F.keep(36) }); });
  F2.eyes(); F3.eyes();
  const door = () => ironDoor(C, c, [-0.46, 3.18], [-1.0, 2.36], [0.42, 1.98], course, { ext: 0.5, by: 1.24 }); const D = door();
  const m = him7(C, c, [-1.5, 2.46], { torso: 4, head: 0 }, { course, legs: { n: -84, f: 62 }, hipY: 276, dx: -20 }, { n: { to: D.bar(0.42), grip: 174, bend: 1, len: 1 }, f: { to: D.bar(0.2), grip: 174, bend: 1, len: 1.15 } });
  m.shadow(m.p[0], m.p[1] + 2, 170); m.draw({ near: false }); D.pull(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); door();
  const F1o = [[0.68, 2.34], { ...base, bend: [40, 6, -2, 32, 52], dy: [0, 2, 6, 14, 20], head: -8, seed: 5, near: { sh: [30, -272], el: [-38, -306], wr: [-34, -392], hand: 'open' }, far: { sh: [34, -284], el: [112, -236], wr: [152, -160], hand: 'open' } }];
  root(() => throwIt([m0[0] - 230, m0[1] + 10], [c.P(0.68, 0, 2.34)[0] + 6, m0[1] + 34], { w: 130, sag: 10, seed: 8 }));
  if (course === 'void') E9.flux(C, 'void', [[470, 330], [560, 300], [680, 312], [780, 330]], 58, { seed: 9, w0: 0.7, end: 0.8 });
  const F1 = foe7(C, c, ...F1o), h1 = F1.at(17, 0.72); solid(C, F1, () => { if (course === 'toxin') return N32.splash32(C, course, h1, 74, { seed: 9, set: 0, a: 10, clip: F1.outline }); T18(C, course, F1, h1, 56, () => E6.take6(C, course, F1, { c: [h1[0] + 20, h1[1] + 96], r: 54 }, { seed: 5 }), { drift: 0.24, seed: 8 }); E6.hit6(C, course, h1, 56, { dir: [1, -0.1], seed: 4, avoid: F1.keep(40) }); }); F1.eyes();
  return C.svg();
});
const A_ = q => 'M' + q.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
module.exports.courses = true;
