'use strict';
// Riptide (repair 2026-12-22; him, foe and wave redrawn by EG 2026-12-23; EK, 23 Dec: both fists at breast height and above, the water pulled up to them from the wave). A beach at night under the moon: he stands to the shins in the surf and hauls the water in like a net, both fists full of it, his whole weight against it -> the undertow has the foe by the legs ->
// they go out from under it and it is dragged down the sand toward him, one hand clawed into the beach, one flung up.
// Anchor: his two fists; the foe's hem. Layers: sky, sea, sand -> foe -> shallows -> far arm and what it holds -> him -> what the near fist holds -> the low wave over the foe's legs and round his shins -> near fist.
const X = require('../parts_el19'), { K, A, PV, M, E3, E4, E9, hy, f, smooth, him7, lerp } = X;
module.exports = (course = 'water') => {
  const C = hy.card('el_draw_the_tide', { land: [560, 440], course }), r = PV.rng11(5); E4.nightSurf(C, {});
  PV.halo(C, [330, 400], 330, 0.4, '#a8c4d4');
  const F = PV.cloak(C, { spine: [[592, 540], [490, 522], [390, 482], [312, 410], [276, 356]], w: [96, 100, 102, 98, 52], k: 0.9, face: 1, head: -6, L: [760, 200], lit: '#c8dcec', eyes: 'wide', seed: 6, glow: 0.3, hem: false, shadow: false, far: { sh: [344, 408], el: [424, 372], wr: [462, 296], hand: 'open' } }); (C._foes = C._foes || []).push(F.outline);
  PV.sleeve(C, [284, 430], [196, 482], [130, 560], 0.92, { col: F.col, rim: F.rim, op: 0.9, hand: 'open', drop: 0 });
  // furrows its hand leaves in the sand
  for (const d of [-16, 0, 15]) C.raw(`<path d="M${70 + d},${596 + d * 0.4}Q${96 + d},${592 + d * 0.4} ${122 + d},${584 + d * 0.4}" stroke="#1a1814" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  // the shallows, running back off the sand
  const sw = [[520, 622], [540, 570], [590, 520], [680, 494], [780, 484], [900, 478], [1140, 470], [1140, 640], [500, 640]]; C.raw(`<path d="${smooth(sw, true, 0.6)}" fill="${X.grad(C, [[0, '#2c7088'], [1, '#0e3040']])}" opacity="0.94"/>`); for (let i = 0; i < 40; i++) { const x = 620 + r() * 500, y = 496 + r() * 100, w = 24 + r() * 70; C.raw(`<path d="M${f(x)},${f(y)}q${f(w / 2)},${r() < 0.5 ? 5 : -5} ${f(w)},-2" stroke="${r() < 0.55 ? '#a8dcec' : '#0a2430'}" stroke-width="2.2" fill="none" opacity="0.6"/>`); } A.foamEdge(C, sw.slice(0, 6), [5, 9, 12, 10, 8, 5], { seed: 6, spread: 30, n: 130 });
  const p = [958, 612], R = him7(C, null, [], { torso: -26, head: 22 }, { p, k: 0.98, mirror: true, course, hipY: 278, dx: 22, legs: { n: -104, f: 84 }, lit: { rim: '#bfe4f4' } }, { n: { to: [812, 262], grip: 150, bend: 1, len: 1.1 }, f: { to: [782, 182], grip: 156, bend: 1, len: 1.24 } });
  const f1 = [R.wr_n[0] - 10, R.wr_n[1] + 4], f2 = [R.wr_f[0] - 10, R.wr_f[1] + 4];
  // the drawn water: two folds of the sea's skin, gathered in his fists, spreading out to lap round the foe's legs
  const fold = (h, end, w, sd) => { const q = [h, lerp(h, end, 0.2), [lerp(h, end, 0.5)[0], lerp(h, end, 0.5)[1] + 10], [lerp(h, end, 0.8)[0], lerp(h, end, 0.8)[1] + 12], end], n = q.length, d = q.map((_, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), W = [9, 0.4 * w, 0.75 * w, w, w * 1.15]; X.waterFold13(C, q.map((v, i) => [v[0] - d[i][0] * W[i], v[1] - d[i][1] * W[i]]), q.map((v, i) => [v[0] + d[i][0] * W[i], v[1] + d[i][1] * W[i]]), { seed: sd }); };
  R.shadow(p[0], p[1] - 10, 170); R.farArm(); { const up = [f2, lerp(f2, [516, 486], 0.5), [516, 486]], lo = [f1, lerp(f1, [600, 556], 0.5), [600, 556]]; C.raw('<g opacity="0.8">'); X.waterFold13(C, [up[0], [up[1][0] + 22, up[1][1] + 14], up[2]], [lo[0], [lo[1][0] - 26, lo[1][1] - 14], lo[2]], { seed: 14 }); C.raw('</g>'); } fold(f2, [516, 486], 50, 6); R.top('f', ['hand']); R.draw({ far: false, near: false }); fold(f1, [586, 546], 40, 9);
  // one low wave: out of the sea behind him, round his shins, up over the foe's legs, its lip falling this side of them
  const wv = [[1140, 556], [1040, 566], [940, 572], [830, 564], [740, 540], [660, 500], [596, 470], [536, 462], [490, 484], [472, 526], [482, 570], [530, 604], [640, 622], [820, 630], [1140, 632]], wd = smooth(wv, true, 0.75);
  M.warp(C, () => { C.raw(`<path d="${wd}" fill="${X.grad(C, [[0, '#6cb4cc'], [0.4, '#2a7088'], [1, '#0f3444']])}" opacity="0.93" stroke="#0a2430" stroke-width="3"/>`); X.clip(C, wd, () => { for (let i = 0; i < 26; i++) { const v = r(), u0 = r() * 0.6, u1 = Math.min(1, u0 + 0.2 + r() * 0.4), at = u => { const x = 1130 - u * 640, top = PV.curve(wv.slice(0, 9), 60)[Math.min(60, Math.round(u * 60))]; return [top[0], top[1] + 8 + v * (616 - top[1])]; }; C.raw(`<path d="${smooth(Array.from({ length: 6 }, (_, j) => at(u0 + (u1 - u0) * j / 5)), false)}" stroke="${i % 3 === 1 ? '#0a2834' : i % 3 ? '#8cd0e4' : '#e4f8fd'}" stroke-width="${f(1.6 + r() * 3)}" fill="none" stroke-linecap="round" opacity="0.7"/>`); } }); }, { freq: '0.02', scale: 12, seed: 5 });
  A.foamEdge(C, wv.slice(4, 11), [3, 7, 11, 14, 14, 12, 9], { seed: 7, sd: -1, spread: 34, n: 210 }); A.foamEdge(C, [[482, 574], [530, 604], [620, 616], [720, 618]], [9, 15, 11, 4], { seed: 9, spread: 30, n: 110 });
  A.foamEdge(C, [[824, 572], [880, 582], [960, 584], [1040, 580], [1090, 570]], [4, 10, 8, 11, 4], { seed: 12, spread: 24, n: 130 });
  for (let i = 0; i < 26; i++) PV.bead(C, [450 + r() * 210, 396 + r() * 90], 1.8 + r() * r() * 6, [-0.5, 0.8], { long: 1.6 });
  R.top('n'); R.eye(); R.veins('n'); E3.eyes(C, F, 0.9);
  return C.svg();
};
