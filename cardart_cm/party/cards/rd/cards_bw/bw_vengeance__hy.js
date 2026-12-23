'use strict';
// Vengeance (helper C, 2026-12-22). Night camp. His door leans by the fire, so close that its planks are the picture: they are crowded with counted scratches, old ones dark, late ones pale -> his gauntlet has just drawn a dagger down through the last clear wood -> one long new scratch, white, still shedding its dust.
// Anchor: the dagger's point at the foot of the new scratch, [640, 420]. Layers: night, fire -> door -> tallies -> scratch, curl, dust -> dagger, gauntlet -> firelight, sparks.
const K = require('../r2kit'), W = require('../parts_bw'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Z = require('../parts_bw7'), Q4 = require('../parts_fix4'), { hy, f } = K, { line } = Z;
module.exports = () => {
  const C = hy.card('bw_vengeance', { land: [640, 420] }), L = [70, 470], r = Z.rng(5); A2.BG(C, '#0a0c12');
  // the wood at night behind
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="${Z.lg(C, [0, 0], [0, 612], [[0, '#101828'], [0.7, '#241c20'], [1, '#3a2012']])}"/>`); for (const [x, w] of [[24, 26], [96, 17], [150, 30], [1050, 24], [1098, 34]]) { line(C, [[x, -20], [x + 6, 200], [x - 4, 420], [x + 2, 560]], w + 6, '#06070a'); line(C, [[x + 2, -20], [x + 8, 200], [x - 2, 420], [x + 4, 560]], w, '#1c1a1e'); }
  PV.halo(C, L, 420, 0.95, '#ff8a34'); C.raw('<ellipse cx="60" cy="600" rx="260" ry="50" fill="#3a2212"/>');
  PV.flames(C, [[-46, -100, 130, 50, 12], [30, -78, 120, 50, -12], [-14, -94, 190, 62, 14], [16, -86, 160, 56, -10], [0, -90, 90, 60, 5]].map(([x, a, l, w, s], i) => ({ b: [66 + x, 568], a, L: l, w, s, ph: i * 1.7 }))); for (const q of [[[-20, 592], [60, 566], [150, 590]], [[10, 566], [80, 588], [166, 572]], [[-10, 606], [70, 598], [170, 606]]]) PV.fbar(C, q, 25, { pal: { base: '#3c2618', dark: '#0a0503', lite: '#7a4a28', edge: '#ffb060' }, t: 5, grain: 5 });
  const P = Z.door(C, [[196, -96], [1046, -24], [998, 706], [176, 690]], [-34, 6], { L, seed: 12, planks: 5, bands: [0.165, 0.93], rivets: 6, bw: 0.036, lite: '#ffc478', col: '#76502f' });
  Z.oldWood(C, P, { planks: 5, seed: 8 });
  const t = [], put = (x, y, s, l, fr, n) => { const p = P(x, y); t.push([p[0], p[1], s, l, fr, n]); };
  // plank by plank, no two alike, small ones squeezed in where there was still room
  for (const [x, y, s, l, fr, n] of [[0.035, 0.29, 78, -6, 0.02], [0.05, 0.415, 60, 7, 0.05], [0.03, 0.535, 88, -2, 0.1], [0.05, 0.665, 62, 10, 0.03], [0.035, 0.785, 76, -8, 0.24], [0.045, 0.88, 40, 4, 0.1, 4],
    [0.225, 0.275, 58, 8, 0.08], [0.24, 0.37, 74, -5, 0.02], [0.23, 0.475, 50, 3, 0.3], [0.23, 0.58, 84, -9, 0.06], [0.24, 0.7, 54, 4, 0.12], [0.225, 0.81, 76, 6, 0.02], [0.345, 0.475, 34, -12, 0.05, 3],
    [0.43, 0.265, 52, -5, 0.15], [0.425, 0.36, 44, 7, 0.05, 4], [0.425, 0.47, 46, -8, 0.1], [0.425, 0.6, 42, 6, 0.24], [0.425, 0.86, 58, -3, 0.06], [0.425, 0.73, 40, -8, 0.05],
    [0.635, 0.28, 70, 4, 0.05], [0.65, 0.385, 52, -8, 0.1], [0.635, 0.49, 72, 3, 0.02], [0.745, 0.385, 34, 10, 0.3, 4], [0.64, 0.6, 50, -5, 0.05], [0.64, 0.86, 56, 5, 0.08],
    [0.835, 0.285, 80, -5, 0.03], [0.85, 0.405, 50, 8, 0.2], [0.835, 0.51, 74, -3, 0.06], [0.845, 0.62, 48, 6, 0.1]]) put(x, y, s, l, fr, n || 5);
  Z.tallyMarks(C, t, { seed: 6, L });
  const tip = P(0.54, 0.69), top = P(0.56, 0.235); Q4.freshCut(C, top, tip, 25, { seed: 9 });
  const g = Z.add(tip, [212, 44]); W.sword(C, Z.L2(g, tip, 0.17), tip, { w: 19 });
  const R = W.him(C, {}, { at: [1330, 1000], scale: 2.0 }, { n: { to: g, len: 1.5, bend: -1, grip: 10, maxBend: 100 } }); R.top('n', ['upper', 'fore', 'hand'], true);
  Q4.coil(C, [tip[0] - 1, tip[1] - 12], 196, { R: 30, w: 19, turns: 2.2, pitch: 28, t0: 60 });
  // dust at the point
  for (let i = 0; i < 46; i++) { const k = Math.pow(r(), 0.7), x = tip[0] - 10 + (r() - 0.5) * 34 * (0.4 + k), y = tip[1] + 4 + k * 128; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + r() * 3)}" fill="${r() < 0.6 ? '#ffe6b0' : '#c8945c'}" opacity="${f(1 - k * 0.6)}"/>`); } PV.halo(C, [tip[0] - 8, tip[1] + 50], 56, 0.35, '#ffe0a8');
  for (let i = 0; i < 26; i++) PV.fleck(C, [30 + r() * 300, 60 + r() * 420], 1.6 + r() * 2.6, [(r() - 0.4), -1], 5, 0.9);
  return C.svg();
};
