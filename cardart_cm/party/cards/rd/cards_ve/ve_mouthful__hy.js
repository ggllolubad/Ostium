'use strict';
// Manna. In a stony waste at dawn white flakes come down out of a clear sky; where they touch an armed foe its courses come off with them, and flake after coloured flake flies over into the flat basket he holds out.
// Anchor: the basket. Layers: ravine -> foe -> white fall -> him -> basket back, heap, far fist, basket front, near hand -> the flight of coloured flakes.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_mouthful', { land: [640, 260] }), lit = '#ffe2b0'; H.stonyRavine(C, {}); const r = PV.rng11(11), CO = ['fire', 'frost', 'lightning', 'toxin', 'water', 'void'];
  for (let i = 0; i < 90; i++) { const z = 3 + r() * 6; H.wafer(C, [r() * 1120, 392 + Math.pow(r(), 1.2) * 214], z, r() * 24 - 12, 0.26, null, { seed: i }); }
  const F = B.foe(C, [206, 600], 476, 1, { bend: [-10, -8, -2, 0, -8], head: -10, L: [620, 260], lit, eyes: 'wide', seed: 5, far: null });
  C6.foeSword(C, F, F.sh(-1), [84, 372], [62, 270], -98, 176, 11); V.foeArm(C, F, F.sh(1), [300, 372], [352, 300], { open: true }, 0.72);
  const c = [676, 318], rx = 138, ry = 34, sc = 0.93, lt = { dx: 7, rim: lit };
  const R = M.monk(C, { torso: 7, head: 6 }, { at: [842, 304], scale: sc, mirror: true, lit: lt }, { n: { to: [c[0] + 104, c[1] + 26], open: true, view: 'back', point: 176, flip: false, thumb: [-0.9, 0.5], curls: [0.3, 0.34, 0.4, 0.46], bend: 1, drop: 40, len: 1.05 }, f: { to: [c[0] + 26, c[1] - 34], grip: 60, bend: -1, drop: 34, len: 1.1 } });
  R.shadow(842, 598, 120); C6.inked(C, () => R.draw(), { k: 1.1, tint: [1.04, 1, 0.94] });
  H.winnowBasket(C, c, rx, ry, 48, 'back');
  for (let i = 0; i < 70; i++) { const t = r() * 6.283, k = Math.sqrt(r()) * 0.84, y = Math.sin(t) * k; H.wafer(C, [c[0] + Math.cos(t) * k * rx, c[1] + 6 + y * ry * 0.8 - (1 - k) * 26], 11 + r() * 6, r() * 60 - 30, 0.42, r() < 0.6 ? CO[Math.floor(r() * 6)] : null, { seed: i + 40, glow: 0.4 }); }
  H.winnowBasket(C, c, rx, ry, 48, 'front');
  Object.assign(lt, { dx: 1.6, dy: 1.6, rim: '#d8b488' }); V.bright(C, 1.1, () => { R.top('n', ['hand']); });
  H.hooked(C, [c[0] + 26, c[1] - ry + 1], 3, 0.93, { col: '#b69378' });
  // the white fall over everything; over the foe it thickens
  for (let i = 0; i < 46; i++) { const x = r() * 1120, y = r() * 520; if (Math.hypot(x - 800, y - 150) < 150 || Math.hypot(x - 780, y - 330) < 90) continue; H.wafer(C, [x, y], 7 + r() * 7, r() * 180, 0.3 + r() * 0.5, null, { seed: i + 200 }); }
  for (let i = 0; i < 16; i++) H.wafer(C, [90 + r() * 260, 20 + r() * 110], 9 + r() * 6, r() * 180, 0.4 + r() * 0.4, null, { seed: i + 300 });
  const src = [[0, 25, 0.9], [0, 21, 0.6], [0, 17, 0.5], [0, 13, 0.8], [0, 23, 0], [0, 9, 0.7]];
  CO.forEach((co, j) => { const a = F.at(src[j][1], src[j][2]), e = [c[0] - 92 + j * 15, c[1] - 14], top = [a[0] + (e[0] - a[0]) * 0.55, Math.min(a[1], e[1]) - 120 + j * 22]; for (let i = 0; i < 13; i++) { const t = Math.pow((i + r() * 0.7) / 13, 1.2), u = 1 - t, p = [u * u * a[0] + 2 * u * t * top[0] + t * t * e[0], u * u * a[1] + 2 * u * t * top[1] + t * t * e[1]]; H.wafer(C, [p[0] + (r() - 0.5) * 26, p[1] + (r() - 0.5) * 26], 8 + r() * 6 + t * 3, r() * 180, 0.4 + r() * 0.5, co, { seed: i + j * 20 + 400 }); } });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
