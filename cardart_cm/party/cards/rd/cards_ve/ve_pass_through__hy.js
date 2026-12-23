'use strict';
// Pass Through. On a snowed footbridge he has the shivering Elementalist by the hand: the frost on her runs up his arm, across his breast under the skin, and leaves the other hand as a spear of ice in a foe.
// Anchor: his two hands. Layers: wood, bridge -> Elementalist, frost on her -> foe -> him -> frost through him -> spear, his palm -> broken ice.
const K = require('../r2kit'), PV = require('../parts_pv'), E2 = require('../parts_el2'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), D = require('../parts_ve7'), H = require('../parts_ve8'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_pass_through', { land: [860, 270] }), G = H.snowBridge(C, {}), lit = '#e8f4ff', y = 540;
  const h = [330, 356], pf = [676, 246], hit = [898, 292];
  // the Elementalist, bent and hugging herself, one hand given to him
  V.shade(C, 178, y + 4, 110, 12, 0.4); const g = E2.mage(C, { torso: 12, head: 14 }, { at: [172, y - 296 * 0.8], scale: 0.8, course: 'frost', lit: { rim: lit, solid: 1 } }, { f: { to: [h[0] + 22, h[1] + 14], open: true, spread: 0.4, curl: 0.35, bend: 1, len: 1.15 }, n: { to: [246, 262], bend: 1, grip: -40 } });
  C6.inked(C, () => g.draw(), { k: 1.05 }); E4.onFig(C, () => g.draw(), () => { D.frostPlates(C, [[150, 112, 26], [122, 150, 26], [192, 108, 18], [104, 196, 20], [280, 92, 16], [250, 100, 12], [84, 342, 24], [116, 338, 18], [120, 500, 22], [160, 512, 20], [204, 506, 22], [250, 512, 20], [280, 500, 16], [214, 244, 13], [300, 326, 12]]); }, { op: 0.9, blend: 'normal' });
  E4.onFig(C, () => g.draw(), () => C.raw('<rect x="0" y="0" width="420" height="600" fill="#f2fbff"/>'), { op: 1, blend: 'normal', edge: [6, 14] });
  const F = B.foe(C, [962, y + 14], 452, -1, { bend: [-6, 0, 6, 20, 34], head: -12, L: [640, 240], lit, eyes: 'wide', seed: 5, far: null }); V.axe(C, F, F.sh(-1), [1052, 270], [1066, 176], -70, 74, 72, -1, 58, 14); V.foeArm(C, F, F.sh(1), [900, 214], [850, 146], { open: true }, 0.7);
  const lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: 9, head: 4 }, { at: [508, y - 256 * 0.88], scale: 0.88, lit: lt, legs: { n: { a: [424, y - 14] }, f: { a: [610, y - 10] } } }, { n: { to: h, grip: -120, view: 'back', bend: -1, drop: 34, len: 1.04 }, f: { to: pf, open: true, view: 'palm', point: -60, bend: 1, drop: 34, spread: 0.18, len: 1.04 } });
  R.shadow(424, y + 12, 80); R.shadow(612, y + 14, 80); C6.inked(C, () => R.draw(), { k: 1.12, w: 4 });
  const way = PV.curve([h, R.wr_n, lerp(R.wr_n, R.el_n, 0.6), R.el_n, lerp(R.el_n, R.sh_n, 0.7), R.breast(), lerp(R.sh_f, R.el_f, 0.5), R.el_f, R.wr_f, pf], 44), r = PV.rng11(5); for (let i = 0; i < 44; i += 5) PV.halo(C, way[i], 46, 0.4, '#a8e0ff');
  const nr = (a, b, z, o) => way.filter((_, i) => i >= a && i <= b).flatMap(p => [0, 1].map(() => [p[0] + (r() - 0.5) * o, p[1] + (r() - 0.5) * o, z * (0.5 + r() * 0.8)]));
  E4.onFig(C, () => R.draw(), () => { D.frostPlates(C, [...nr(5, 15, 17, 34), ...nr(16, 19, 10, 40), ...nr(28, 39, 13, 24)], { seed: 6 }); }, { op: 0.95, blend: 'normal' });
  H.frostRun(C, way.filter((_, i) => i >= 3 && i <= 41), 3, { side: 20, glow: 0.9 });
  R.veins('n', 'frost', 1); R.veins('f', 'frost', 1); lt.dx = 2; lt.dy = 2; V.bright(C, 1.12, () => R.top('n', ['hand']));
  B.noWash(C, () => { H.iceSpear(C, [pf[0] + 26, pf[1] + 2], [hit[0] + 26, hit[1] + 5], 25, {}); }); H.iceBreak(C, [hit[0] - 2, hit[1]], 62, 180, { n: 9 });
  E4.onFig(C, () => { V.P(C, K.smooth(F.outline, true, 0.7), '#fff'); }, () => D.frostPlates(C, [[912, 292, 34], [924, 336, 22], [920, 250, 22]], { seed: 7 }), { op: 0.95, blend: 'normal' });
  D.flakes(C, 60, 5, 0.8); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
