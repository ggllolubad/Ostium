'use strict';
// Handbell (hx-c K, 2026-12-22). A chapel's stone porch by night, snow in the arch. One bare wrapped arm from the frame's top swings a big polished handbell, seen from just under its lip -> the clapper is hard against its wall, the sound goes out -> the bell's bright side throws back three foes on the snow, gold on gold and bent with its curve: they flinch, hands to their hoods.
// Anchor: the bell. Layers: porch, arch, snow -> sound -> bell (reflection inside it), clapper -> her arm, fist round the handle.
const K = require('../r2kit'), PV = require('../parts_pv'), H = require('../parts_hx3'), Z = require('../parts_hx5'), W6 = require('../parts_bw6'), Z7 = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('handbell', { land: [480, 380] }), a = 24, D2 = Math.PI / 180; Z.snowPorch(C, { ar: [748, 1090, 300, 86] }); PV.halo(C, [430, 330], 420, 0.5, '#c8a0e0');
  const c = [446, 446], W0 = 262, L = 292;
  for (const [an, rs] of [[176, [300, 344, 388]]]) H.clang(C, c, an, 19, rs, { w: 8, col: '#f0dcf8', sq: 1 });
  // her arm's glow first, behind everything
  const g0 = Z7.bellGrip(c, L, a, 0.44, 0.6), ar = PV.limb(C, 'hexweaver', 'n', g0, 171, 2.1, { pose: { forearm_n: 104 }, up: true }); ar.draw(); W6.snowfall(C, 70, { seed: 6 });
  const B = Z.handBig(C, c, W0, L, a, { e: 0.34, ball: 178, hl: 0.6, fn: (Q, G) => {
    const S = (x0, y0, x1, y1, n = 14) => Array.from({ length: n + 1 }, (_, i) => Q(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n));
    C.raw(`<path d="${smooth([...S(-1, 0.3, 1, 0.3), ...S(1, 0, -1, 0)], true, 0.5)}" fill="${G([[0, '#6a4c28'], [0.3, '#fff0c4'], [0.6, '#e8c890'], [1, '#7a5a34']])}" opacity="0.95"/>`);
    C.raw(`<path d="${smooth([...S(-1, 0.3, 1, 0.3), ...S(1, 0.8, -1, 0.8)], true, 0.5)}" fill="${G([[0, '#3a2210'], [0.3, '#d89c50'], [0.55, '#b87c3c'], [1, '#4a2c14']])}" opacity="0.9"/>`);
    Z.goldShade(C, Q, -0.55, 0.12, 0.64, 0.25, { op: 0.95, lean: -0.22, arms: [[[-0.5, 0.52], [-0.94, 0.6], [-0.5, 0.8]]] });
    Z.goldShade(C, Q, 0.02, 0.12, 0.68, 0.26, { op: 0.95, lean: 0.24, arms: [[[-0.5, 0.52], [-0.96, 0.62], [-0.48, 0.82]], [[0.5, 0.52], [0.96, 0.62], [0.5, 0.8]]] });
    Z.goldShade(C, Q, 0.6, 0.12, 0.64, 0.25, { op: 0.95, lean: 0.2, face: -1, arms: [[[0.5, 0.52], [0.94, 0.6], [0.5, 0.8]]] });
  } });
  Z.ding(C, B.hit, 60, [120, 268], 8);
  Z7.noHalo(C, () => ar.draw());
  return C.svg();
};
