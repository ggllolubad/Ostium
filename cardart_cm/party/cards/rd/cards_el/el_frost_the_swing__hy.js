'use strict';
// Numb (redraw 2026-12-22). A winter orchard at sundown. The foe, near and tall at the left, has its long sword half way down on him -> he is before it on one knee, his palm turned up at the arm -> frost has it: arm, fist and blade stand stiff in one crust of ice, icicles hanging, the swing stopped a foot over his head; behind it, at the left edge, the next one's axe arm has gone the same way.
// Anchor: the foe's arm line. Layers: orchard -> far foe, its ice -> foe, arm, whole sword (sword14) -> ice on the arm, and under the blade only -> him -> his breath of frost from palm to arm.
const Z = require('../parts_el21'), K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), Y = require('../parts_x2'), V = require('../parts_ve3'), X = require('../parts_el14'), { hy, f } = K;
const N22 = require('../parts_el23');
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => {
  const C = hy.card('el_frost_the_swing', { land: [560, 160], course: 'frost' }), L = [660, 286], lit = '#ffd8c4', O = V.orchard(C, {}); for (const z of [15, 11, 8.2, 6, 4.4]) for (const x of [-4.8, -1.9, 1.9, 4.8]) Z.snow21(C, O.P(x, z), 5.2 / z, Math.round(z * 10 + x)); Z.snow21(C, O.P(-4.6, 3.2), 5.2 / 3.2, 4);
  // a band of ice along a limb: pts its line, w half widths
  const band = (pts, w, o) => { const c = PV.curve(pts, (pts.length - 1) * 4), rows = []; for (let i = 0; i < c.length; i += o.step || 2) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], t = i / (c.length - 1), k = w[0] + (w[1] - w[0]) * t; rows.push([[c[i][0] + n[0] * k * 1.1, c[i][1] + n[1] * k * 1.1], [c[i][0] - n[0] * k, c[i][1] - n[1] * k]]); } return V.iceShell(C, rows, Object.assign({ cols: 3, crown: 12, cracks: 2, op: 0.6 }, o)); };
  { const x = 40, F = Y.foe(C, [[x, 466], [x + 2, 410], [x, 356], [x - 4, 306], [x - 4, 278]], 0.48, 1, { L, lit, seed: 8, head: 4, rimW: 2.6, glow: 0.2 }); F.axe([x + 10, 306], [x + 54, 280], [x + 62, 210], -74, 60, 38, 1, 28); band([[x + 60, 214], [x + 54, 278], [x + 16, 302]], [12, 16], { seed: 5, cols: 2, crown: 5, cracks: 0, op: 0.7 }); V.hang(C, [[x + 50, 294, 34, 8], [x + 30, 308, 22, 7]]); }
  Z.snow21(C, [44, 474], 1.25, 9);
  const F = Y.foe(C, [[170, 620], [176, 510], [192, 410], [222, 318], [246, 250]], 1.12, 1, { L, lit, eyes: 'open', seed: 5, head: 10, rimW: 4, glow: 0.2 });
  // the arm, the sword whole: pommel, wrapped grip through the fist, guard, bare blade, its bright edge down towards him
  const sh = [258, 332], el = [420, 286], wr = [446, 130], an = 8, u = [Math.cos(an / 57.3), Math.sin(an / 57.3)], B = (d, y = 0) => [wr[0] + u[0] * d - u[1] * y, wr[1] + u[1] * d + u[0] * y]; F.arm(sh, el, wr, null); X.sword14(C, wr, an, 334, 15); F.grip(wr, an);
  // the ice: on the arm it grows out of nothing at the shoulder and is thickest at the wrist; on the sword it hangs from the lower edge only
  V.hang(C, [[340, 344, 34, 10], [366, 338, 84, 18], [394, 330, 48, 13], [420, 318, 68, 16], ...[[72, 24, 9], [100, 62, 14], [134, 34, 10], [168, 78, 15], [204, 30, 9], [236, 46, 11], [264, 22, 8]].map(([d, l, w]) => [...B(d, 13), l, w])]);
  X.fadeIn(C, [306, 326], [388, 304], () => band([[300, 322], [330, 316], [370, 306], [416, 282], [434, 212], [442, 164]], [26, 27], { seed: 6, crown: 8, op: 0.5 }));
  for (const [d, w, h] of [[84, 24, 6], [122, 26, 7], [164, 28, 7.5], [206, 24, 6], [244, 26, 6], [276, 16, 4]]) M.rime(C, B(d, 12), w, h, { seed: d, fr: 0, a: an });
  M.rime(C, [430, 258], 26, 14, { seed: 7, fr: 0, a: -50 }); M.rime(C, [330, 312], 20, 8, { seed: 9, fr: 0, a: -14 });
  const sc = 1.0, R = N22.noWheel23(() => M.mage(C, { torso: 14, head: -26 }, { at: [944, 462], scale: sc, mirror: true, course: 'frost', bag: false, legs: { n: { k: [888, 590], a: [1020, 584] }, f: { a: [806, 578] } } }, { n: { to: [772, 340], open: true, bend: 1, len: 1.3, wrist: -34, spread: 0.7, curl: 0.05 }, f: { to: [838, 452], open: true, bend: 1, len: 1, curl: 0.5 } }));
  R.shadow(920, 606, 170); N22.kneelRobe23(C, (x, y) => [950 + x, 606 - y]); R.draw({ robe: false }); R.top('f', ['hand']); R.top('n'); R.eye(); R.veins('n'); { const h = R.wr_n, p = [h[0] - 26, h[1] - 26]; PV.halo(C, [620, 262], 150, 0.5, '#e4f6ff'); N30.loose30(C, [[p[0] - 6, p[1] + 4], [640, 274], [556, 262], [478, 226]], 36, { seed: 5, n: 48, z: 26, k0: 0.2 }); }
  return C.svg();
});
