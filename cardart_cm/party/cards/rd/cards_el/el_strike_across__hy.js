'use strict';
// Strike Across (EF, 2026-12-23). A smugglers' cellar cut in the rock, the sea in its gate. With a match as long as his arm he has struck slantwise across the foe's whole breast, from its far shoulder down to its near side; fist at his own shoulder's height, the match still pressed on at the stroke's end -> along the whole bright scrape the course stands up.
// Drawn with him at the left, turned over at the end. Anchor: the slanting stroke, the match's head at its near end. Layers: cellar -> foe -> stroke -> him -> match -> hand.
const X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
const N9 = require('../parts_el29');
module.exports = (course = 'fire') => {
  const C = hy.card('el_strike_across', { land: [720, 330], course }), cl = M.CC[course][3]; X.seaCellar(C, { gate: [560, 150], Ld: [150, 96] });
  PV.halo(C, [860, 330], 420, 0.5, '#b89a7c'); PV.halo(C, [850, 300], 300, 0.3, '#d8bc98');   // the wall behind it is lit, so that its arm and robe stand clear
  const F = foe10(C, null, [], { p: [806, 776], k: 1.38, hd: 0.6, L: [560, 300], lit: cl, glow: 0.45, bend: [0, 4, 10, 24, 34], dy: [0, 0, 2, 8, 12], face: -1, head: -10, eyes: 'wide', seed: 5, back: [{ arm: [[-20, -232], [-84, -262], [-86, -350]], hand: 'open' }, { arm: [[88, -236], [168, -266], [176, -352]], axe: [-78, 90, 64, -1, 60] }] });
  const b = [712, 446], a = [916, 372], w0 = [504, 340], at = t => lerp(b, a, t), q = [a, [at(0.66)[0], at(0.66)[1] + 7], [at(0.33)[0], at(0.33)[1] + 7], b], up = (t, l) => [at(t)[0] - l * 0.12, at(t)[1] + 6 - l];
  // VD, 23 Dec: the stroke in each matter: slime a flat smear with a few runs, lightning thin, shadow one soft stroke, frost one crust; q runs from the match's head (b) to the far shoulder (a)
  const way = [b, at(0.24), [at(0.5)[0], at(0.5)[1] + 5], at(0.76), a]; (C._foes = C._foes || []).push(F.outline); if (course === 'water') F.solid(() => X.take17(C, course, F, [806, 424], 66, { seed: 6, c: [812, 520], r: 62, drift: 0.05 }));
  if (course !== 'toxin' && course !== 'frost') F.solid(() => X.score17(C, course, q, course === 'void' ? 5 : course === 'lightning' ? 3 : 4, { seed: 5 }));
  if (course === 'fire') { // WB, 23 Dec: three fires of very unlike height on the scrape, bare glowing cloth between them, their feet licking down over the robe (was a comb of ten points)
    const N32 = require('../parts_el32'), P = (t, dy) => [at(t)[0], at(t)[1] + dy]; N32.blazes32(C, [
      { base: [P(1, 0), P(0.9, 6), P(0.76, 3), P(0.6, 9), P(0.45, 5), P(0.3, 11), P(0.14, 12), P(0, 2)], band: [1, 5, 2.4, 6, 3, 8, 9, 3], tongues: [
        [0.05, 26, -66, 8, 0.2], [0.13, 58, -86, 11, 0.16], [0.21, 24, -112, 7, -0.2],
        [0.4, 32, -74, 9, 0.24], [0.47, 20, -104, 6],
        [0.6, 34, -66, 11, 0.3], [0.68, 78, -80, 17, -0.14], [0.78, 158, -94, 27, 0.14], [0.87, 104, -104, 21, 0.2], [0.95, 52, -108, 14, 0.22]],
        foot: [[0.12, 18, 96, 6, 0.2], [0.44, 26, 88, 7, 0.2], [0.66, 22, 100, 9], [0.76, 44, 94, 12, 0.24], [0.88, 24, 82, 11, -0.2]] }], { seed: 5, halo: 0.4, sparks: 4 });
    F.solid(() => N32.blazes32(C, [{ base: [[772, 562], [790, 568], [810, 566], [824, 558]], heap: 14, tongues: [[0.28, 34, -100, 11, 0.24], [0.52, 74, -94, 15, 0.18], [0.76, 44, -86, 11, 0.24]], foot: [[0.34, 7, 98, 9]] }], { seed: 8, halo: 0.35, sparks: 5 })); }
  if (course === 'water') { F.solid(() => N9.slimeLine29(C, 'water', way, 14, [[0.1, 22, 4], [0.3, 96, 6], [0.46, 16, 4], [0.62, 150, 7], [0.76, 30, 4], [0.9, 60, 5]], { seed: 6, prof: [1.3, 1, 1.15, 0.8, 0.9, 0.6, 0.25], drops: 10 })); [[0.04, 46, 3], [0.36, 34, 5], [0.7, 26, 8]].forEach(([t, R, sd]) => E9.splash(C, up(t, 4), R, 70, sd)); }
  if (course === 'toxin') F.solid(() => N9.slimeLine29(C, 'toxin', way, 15, [[0.12, 26, 5], [0.32, 128, 8], [0.47, 14, 4], [0.64, 62, 6], [0.8, 18, 4], [0.92, 34, 4]], { seed: 6, prof: [1.25, 1.05, 1.2, 0.85, 1, 0.65, 0.22], drops: 9 }));
  if (course === 'lightning') { M.light(C, course, at(0.5), 150, 0.6); N9.bolt24(C, way, 7.5, { seed: 11, w0: 0.85, step: 15, forks: [[0.16, 1, 0.16], [0.34, -1, 0.2], [0.55, 1, 0.24], [0.74, -1, 0.14]] }); F.solid(() => N9.bolt24(C, [at(0.3), [790, 452], [806, 500], [796, 560]], 3.4, { seed: 5, w0: 0.6, step: 14, forks: [[0.4, 1, 0.2]] })); }
  if (course === 'void') A.clipTo(C, F.outline, () => { N9.dusk29(C, [[way, 25, 10], [[at(0.3), [792, 446], [800, 500]], 13, 5]], { seed: 6, haze: 0.7, core: 0.9, dense: 1.5, stars: 1.6 }); });
  if (course === 'frost') { N9.crust29(C, way, 14, { seed: 7, side: 1, size: 1.35, dense: 1.1 }); F.solid(() => N9.fringe24(C, way, [[0.14, 24, 4], [0.3, 62, 6], [0.44, 18, 4], [0.62, 38, 5], [0.8, 16, 3.4]], { seed: 5, bare: true, lw: 1.4 })); N9.crust29(C, way, 11, { seed: 12, side: 1, size: 0.9, dense: 0.8, light: 0 }); }
  F.eyes();
  const m = him7(C, null, [], { torso: 10, head: 2 }, { p: [268, 842], k: 1.14, course, bag: false, lit: { rim: cl } }, (at, s) => ({ n: { to: w0, grip: X.ang(w0, b) / X.D2, bend: 1, len: 1.05 }, f: { to: [at[0] + 60 * s, at[1] - 40 * s], bend: 1 } }));
  m.draw(); const w = m.wr_n, d = X.ang(w, b); X.match17(C, [w[0] - Math.cos(d) * 34, w[1] - Math.sin(d) * 34], [b[0] - 4, b[1] - 2], 11, course); m.top('n'); m.eye(); m.veins('n');
  PV.halo(C, [b[0] + 8, b[1]], 60, 0.55, cl); if (course === 'fire') M.lick(C, course, [b[0] - 2, b[1] - 16], 40, { seed: 4 }); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
