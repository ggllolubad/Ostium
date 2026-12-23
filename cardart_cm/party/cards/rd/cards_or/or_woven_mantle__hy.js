'use strict';
// Woven Mantle (or_woven_mantle; OT, 2026-12-23). Heavy rain before a town's gate at dusk. Three companions stand close together in it, soaked -> she comes up at their side and flings one great woven mantle round them all, its edge bunched in both her fists -> it lies over all three pairs of shoulders, their faces clear, and falls down over the last one's back.
// Anchor: the mantle. Layers: gate -> mantle's back -> companions -> mantle's front -> her, fists over its edge -> rain.
const { K, Q, N, U, hy, f, line, SOFT, W, PL, S, body } = require('../parts_ort'), W3 = require('../parts_bw3');
module.exports = () => {
  const C = hy.card('or_woven_mantle', { land: [680, 330] }), lit = '#e8eef0'; N.rainGate(C); W3.rain(C, 130, -26, { seed: 3, op: 0.35 });
  const CM = N.castMantle(C, [[290, 306], [364, 262], [430, 232], [500, 208], [580, 232], [640, 218], [720, 200], [800, 226], [880, 212], [940, 214], [996, 246], [1034, 310], [1056, 400], [1080, 520], [1074, 640], [360, 640], [350, 520], [330, 420]]); CM.back();
  const fig = (cls, pose, o, a) => { const R = U.fit(C, cls, pose, o, a); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: lit, solid: 1 }); };
  fig('elementalist', { torso: 0, head: 0 }, { at: [888, 590], scale: 1.14, hide: ['book', 'sign'] }, { n: [930, 520], f: [960, 540] });
  fig('bulwark', { torso: 0, head: 0 }, { at: [478, 606], scale: 1.1, hide: ['door', 'mace', 'bedroll'] }, { n: [540, 560] });
  fig('duelist', { torso: 0, head: 0 }, { at: [696, 596], scale: 1.18, hide: ['rapier', 'dagger', 'cape'] }, { n: [760, 540], f: [660, 560] });
  CM.front([[288, 312], [350, 326], [384, 338], [424, 350], [470, 366], [524, 420], [584, 410], [634, 382], [676, 372], [732, 412], [790, 412], [840, 378], [890, 356], [944, 372], [1000, 380], [1050, 400]], t => 112 + 14 * Math.sin(t * 17) + 130 * Math.exp(-Math.pow((t - 0.05) / 0.1, 2)) + 170 * Math.exp(-Math.pow((t - 0.99) / 0.1, 2)));
  const gf = [338, 328], gn = [324, 440]; for (const [g, s] of [[gf, 1], [gn, -1]]) for (const [a, l] of s > 0 ? [[14, 70], [30, 90], [50, 70]] : [[-26, 70], [-6, 92], [16, 84], [40, 60]]) { const t = a / 57.3, g0 = [g[0] + Math.cos(t) * 20, g[1] + Math.sin(t) * 20], e = [g[0] + Math.cos(t) * l, g[1] + Math.sin(t) * l], m = [g[0] + Math.cos(t) * l * 0.5, g[1] + Math.sin(t) * l * 0.5 + 5]; line(C, [g0, m, e], 7, '#3c0a0a', 0.4); line(C, [[g0[0], g0[1] - 4], [m[0], m[1] - 5], [e[0], e[1] - 4]], 2, '#e88878', 0.25); }
  C.raw(`<ellipse cx="150" cy="610" rx="170" ry="12" fill="#000" opacity="0.5" ${SOFT}/>`);
  Q.seer(C, { at: [140, 510], scale: 1.3, torso: 10, head: 0, lit: { dx: 5, dy: 6, rim: lit } }, { n: { to: gn, hand: 'fist', abs: 6, dir: [-0.2, 1] }, f: { to: gf, hand: 'fist', abs: -8, dir: [0, 1] } }).draw();
  W3.rain(C, 70, -26, { seed: 8, op: 0.4 });
  return C.svg();
};
