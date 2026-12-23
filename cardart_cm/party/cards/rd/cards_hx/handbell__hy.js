'use strict';
// Handbell (hx-c K, 2026-12-22). A chapel's stone porch by night, snow in the arch. One bare wrapped arm from the frame's top swings a big polished handbell, seen from just under its lip -> the clapper is hard against its wall, the sound goes out -> the bell's bright side throws back three foes on the snow, gold on gold and bent with its curve: they flinch, hands to their hoods.
// Anchor: the bell. Layers: porch, arch, snow -> sound -> bell (reflection inside it), clapper -> her arm, fist round the handle.
const K = require('../r2kit'), PV = require('../parts_pv'), H = require('../parts_hx3'), Z = require('../parts_hx5'), W6 = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('handbell', { land: [480, 380] }), a = 24, D2 = Math.PI / 180; Z.snowPorch(C, { ar: [748, 1090, 300, 86] }); PV.halo(C, [430, 330], 420, 0.5, '#c8a0e0');
  const c = [446, 446], W0 = 262, L = 292;
  for (const [an, rs] of [[176, [300, 344, 388]]]) H.clang(C, c, an, 19, rs, { w: 8, col: '#f0dcf8', sq: 1 });
  const B = Z.handBig(C, c, W0, L, a, { e: 0.34, ball: 178, hl: 0.6, fn: (Q, G) => {
    const S = (x0, y0, x1, y1, n = 14) => Array.from({ length: n + 1 }, (_, i) => Q(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n));
    C.raw(`<path d="${smooth([...S(-1, 0.3, 1, 0.3), ...S(1, 0, -1, 0)], true, 0.5)}" fill="${G([[0, '#6a4c28'], [0.3, '#fff0c4'], [0.6, '#e8c890'], [1, '#7a5a34']])}" opacity="0.95"/>`);
    C.raw(`<path d="${smooth([...S(-1, 0.3, 1, 0.3), ...S(1, 0.8, -1, 0.8)], true, 0.5)}" fill="${G([[0, '#3a2210'], [0.3, '#d89c50'], [0.55, '#b87c3c'], [1, '#4a2c14']])}" opacity="0.9"/>`);
    Z.goldShade(C, Q, -0.56, 0.12, 0.62, 0.22, { op: 0.92, lean: -0.3, arms: [[[-0.5, 0.56], [-1.1, 0.54], [-0.6, 0.8]], [[0.5, 0.56], [1.0, 0.64], [1.1, 0.84]]] });
    Z.goldShade(C, Q, 0.02, 0.12, 0.66, 0.22, { op: 0.92, lean: 0.3, arms: [[[-0.5, 0.56], [-1.05, 0.52], [-0.62, 0.8]], [[0.5, 0.56], [1.05, 0.52], [0.66, 0.8]]] });
    Z.goldShade(C, Q, 0.58, 0.12, 0.62, 0.22, { op: 0.92, lean: 0.3, face: -1, arms: [[[-0.5, 0.56], [-1.05, 0.62], [-1.2, 0.82]], [[0.5, 0.56], [1.0, 0.56], [0.6, 0.8]]] });
  } });
  Z.ding(C, B.hit, 60, [120, 268], 8);
  const g = B.g(0.44), ar = PV.limb(C, 'hexweaver', 'n', g, 171, 2.1, { pose: { forearm_n: 104 }, up: true }); ar.draw();
  W6.snowfall(C, 70, { seed: 6 });
  return C.svg();
};
