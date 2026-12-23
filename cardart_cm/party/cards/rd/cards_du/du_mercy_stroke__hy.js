'use strict';
// Mercy Stroke (batch du-H, 2026-12-22). A field when the battle is over. The foe lies on its back in the grass, past saving -> he has gone down on one knee beside its shoulder -> one hand on the hilt, the other braced on his knee, the narrow blade upright over its heart -> they look at each other; the crows wait.
// Anchor: the point over the heart. Layers: field, wreck, crows -> foe -> blade -> him.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_mercy_stroke', { land: [650, 420] }), L = [820, 260], lit = '#ffdca8'; H.afterField(C);
  const F = H.fallenFoe(C, 618, 502, { L, lit }), p = F.heart, a = 72, g = [606, 306], Lb = (p[1] - g[1]) / Math.sin(a * U.D2), g1 = [p[0] - Math.cos(a * U.D2) * Lb, g[1]]; H.sunk(C, [p[0], p[1] + 1], a); H.sunkBlade(C, g1, a, Lb, p);
  const o = { at: [356, 434], scale: 0.98, rot: 2, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [170, 410], 604);
  const R = U.fit(C, 'duelist', { torso: 37, head: 4, cape: 14, sash: 10 }, o, { n: g1, f: [474, 444], feet: { n: [414, 562], f: [140, 568] }, heel: { f: 50 } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffe0b0' }); H.foreLight(C, R, 'f', ['hand_f']); H.estoc(C, g1, a, Lb, 'hilt'); H.foreLight(C, R, 'n'); H.grassFront(C); return C.svg(); };
