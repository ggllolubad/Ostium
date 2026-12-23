'use strict';
// Mercy Stroke (batch du-H, 2026-12-22). A field when the battle is over. The foe lies on its back in the grass, past saving -> he has gone down on one knee beside its shoulder -> one hand on the hilt, the other on his knee, the narrow blade upright over its heart -> they look at each other; the crows wait.
// Anchor: the point over the heart. Layers: field, wreck, crows -> foe -> blade -> him.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_mercy_stroke', { land: [650, 420] }), L = [820, 260], lit = '#ffdca8'; H.afterField(C);
  H.lyingFoe(C, { L, lit }); const g = [588, 300], a = 72, Lb = 176; H.estoc(C, g, a, Lb, 'blade');
  const o = { at: [306, 426], scale: 0.98, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [150, 390], 604);
  const R = U.fit(C, 'duelist', { torso: 41, head: 4, cape: 14, sash: 10 }, o, { n: g, f: [398, 440], feet: { n: [384, 562], f: [116, 568] }, heel: { f: 50 } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffe0b0' }); H.estoc(C, g, a, Lb, 'hilt'); H.foreLight(C, R, 'n', 0.98); H.grassFront(C); return C.svg(); };
