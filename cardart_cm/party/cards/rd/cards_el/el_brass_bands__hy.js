'use strict';
// Astrolabe (EG, 2026-12-23). The flat roof of an observatory under a sky full of stars. A flat brass astrolabe as tall as a man hangs by its ring from a stout timber frame; feet braced, he bears down with both fists on the end of its
// sighting bar and swings it round -> the course wakes in the metal: along the engraved limb and round the ring of the star plate.
// Layers: sky, dome, parapet -> frame -> disc, star plate -> the course -> bar -> him -> fists.
const X = require('../parts_el13'), { K, A, PV, M, E4, E5, hy, him7 } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_brass_bands', { land: [400, 330], course }), cl = M.CC[course][3], c = [352, 336], R = 196; E5.starRoof(C);
  // the frame: two posts on sills, a beam across, a brace at each corner
  const T = { col: '#7a5a3c', dark: '#1c110a', lite: '#cca478' }; for (const x of [86, 620]) { X.plank(C, [x - 62, 590], [x + 62, 590], 26, { ...T, seed: 6 }); X.plank(C, [x, 584], [x, 44], 32, { ...T, seed: x }); } X.plank(C, [98, 118], [170, 46], 18, { ...T, seed: 3 }); X.plank(C, [608, 118], [536, 46], 18, { ...T, seed: 5 }); X.plank(C, [40, 30], [668, 30], 34, { ...T, seed: 8 });
  M.light(C, course, c, 430, 0.5); const S = X.astro13(C, c, R, course); S.draw(44);
  const run = (q, w, sd) => X.band13(C, course, q, w, { seed: sd }), arc = (a0, a1, k) => Array.from({ length: 13 }, (_, i) => S.P(a0 + (a1 - a0) * i / 12, k)), el = (a0, a1) => Array.from({ length: 13 }, (_, i) => S.E(a0 + (a1 - a0) * i / 12));
  run(arc(205, 338, 0.92), 9, 3); run(arc(44, 150, 0.92), 9, 8); run(el(150, 330), 8, 5); run(el(20, 118), 7, 11);
  const at = S.rule(17, 112), g1 = at(R + 74), g2 = at(R + 14);
  const m = him7(C, null, [], { torso: 32, head: -10 }, { p: [792, 596], k: 0.98, mirror: true, course, hipY: 280, dx: 6, legs: { n: 92, f: -92, fy: 4 }, lit: { rim: cl } }, () => ({ n: { to: [g1[0] + 4, g1[1]], grip: 107, bend: 1, len: 1.2 }, f: { to: [g2[0] + 4, g2[1]], grip: 107, bend: 1, len: 1.36 } }));
  X.shadow(C, 818, 598, 170, 13); const dr = () => m.draw({ far: false, near: false }); m.farArm(); S.rule(17, 112); dr(); X.glowOn(C, () => m.draw({ near: false, far: false }), c, 560, cl, [18, -6], 0.9); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n'); m.veins('f');
  return C.svg();
});
module.exports.courses = true;
