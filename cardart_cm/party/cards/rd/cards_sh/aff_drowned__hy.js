'use strict';
// Drowning (SC, 2026-12-23). A side chapel of the sunken cathedral, the sea up to its altar. The Bulwark stands in it to the waist and props himself on the altar slab, a hand at his breast -> he coughs, and it is not his breath that comes: clear seawater drives out through the slit and the breaths of his helm, with a live fish in it -> it falls back into the sea he stands in.
// Close. Anchor: the slit of the helm. Layers: chapel, sea -> altar -> him, cut at the waterline -> fingers over the slab -> near hand -> water, fish -> rings, foam, drops.
const K = require('../r2kit'), W = require('../parts_bw'), PG = require('../parts_grip'), X = require('../parts_sh3'), { H, G } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_drowned', { land: [700, 330] }), c = X.seaChapel(C), rim = '#c8f8e0', wl = 508;
  c.box(0.62, 2.2, -0.2, 0.18, 1.72, 2.5, '#7c9484'); c.box(0.54, 2.3, 0.18, 0.27, 1.64, 2.6, '#a8c0ac'); { const p = (x, y) => c.P(x, y, 1.64); G.line(C, [p(0.54, 0.268), p(2.3, 0.268)], 3, '#e8fff0', 0.6); G.line(C, [p(0.54, 0.2), p(2.3, 0.2)], 2.4, '#0a1814', 0.6); for (const x of [0.78, 1.22]) { const at = (t, y) => c.P(x + t * 0.36, y, 1.72); C.raw(`<path d="${X.PL([at(0, -0.12), at(0, 0.08), at(0.25, 0.14), at(0.5, 0.155), at(0.75, 0.14), at(1, 0.08), at(1, -0.12)])}" fill="#2c4038" stroke="#050a08" stroke-width="3.4"/>`); } }
  H.barnacles(C, [c.P(0.66, 0.0, 1.7), c.P(0.76, -0.02, 1.7)], 17, { seed: 4, n: 6 }); H.barnacles(C, [c.P(1.12, 0.0, 1.7), c.P(1.2, -0.02, 1.7)], 14, { seed: 8, n: 5 }); H.strands(C, [c.P(0.94, 0.2, 1.64), c.P(1.16, 0.2, 1.64)], 46, { n: 7, w: 8, seed: 5 });
  { const y = c.wy(1.72); X.rect(C, 760, y - 4, 380, 200, X.lin(C, [0, y - 4], [0, y + 60], [[0, '#0e362e', 0], [0.2, '#0e362e', 0.95], [1, '#0a2a24', 1]])); H.ripples(C, [770, 1120, y, 612], 26, { seed: 9 }); }
  G.shade(C, 372, wl + 6, 230, 20, 0.6); H.rings(C, [372, wl + 4], 176, 0.16, 3, { w: 4, seed: 5 });
  const gp = [936, c.P(0, 0.27, 1.64)[1]], R = W.him(C, { torso: 22, head: 10 }, { at: [350, 546], scale: 1.5, lit: { dx: 5, dy: 4, rim } }, { n: { to: [508, 372], open: true, spread: 0.5, bend: 1, wrist: -34 }, f: { to: [gp[0] - 4, gp[1] - 10], grip: 90, len: 1.3, bend: 1 } });
  X.clip(C, `M-10,-10H1130V${wl}H560Q372,${wl + 26} 190,${wl}H-10Z`, () => R.draw());
  PG.overEdge(C, gp, 90, 1.6, { lit: '#e0f8e8' });
  H.rings(C, [372, wl + 2], 182, 0.16, 2, { w: 4.4, seed: 7, front: true });
  // the sea comes out of him: the slit, the breaths, under the bevor
  X.spew(C, [640, 268], [624, 294], [9, 5], wl + 4, { seed: 6, n: 46, w: 2.8 });
  G.path(C, 'M618,188L664,216L656,238L612,212Z', '#0a1614'); X.spew(C, [664, 216], [634, 214], [13, 1], wl + 12, { seed: 8, n: 130, w: 3.6, spread: 0.16 });
  H.rings(C, [742, wl + 14], 66, 0.18, 2, { w: 3.4, seed: 12 }); H.fish(C, [770, 312], 62, 112, { bend: 26, col: '#7c98a8' }); H.droplets(C, [752, 300], 16, 54, -60, 40, { seed: 9 });
  return C.svg(); };
