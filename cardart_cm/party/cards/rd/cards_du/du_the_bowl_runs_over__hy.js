'use strict';
// Brimful (repair 2026-12-22). The bleeding of every foe has filled the stone chalice to the brim -> the duelist lifts it high in a toast, his fingers closed round its stem -> it runs over: blood goes over the near lip, down the outside of the bowl, on down the stem and over his fingers, and falls in drops.
// Anchor: his fist on the stem. Layers: him -> chalice, set from his wrist -> fingers over the stem -> runs, drops.
const K = require('../r2kit'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), LV = require('../parts_lvd'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_bowl_runs_over', { land: [560, 200] }); LV.vineyardFarm(C);
  const o = { at: [352, 478], scale: 1.08, hide: ['rapier', 'dagger', 'hand_n'] };
  const R = U.fit(C, 'duelist', { torso: -8, head: -14, cape: -12, sash: 6 }, o, { n: [512, 236], f: [276, 440], feet: { n: [452, 756], f: [236, 760] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' });
  const w = R.J('hand_n'), k = 1.06, p = [w[0] + 58 * k, w[1] - 8], S = F7.stoneCup(C, p, 1.02); LV.rough(C, () => F7.wrapGlove(C, p, -90, k, -1, { half: 15 }));
  // over the near lip and down: two that hang under the bowl, one that goes on down the stem and over his fingers
  for (const [d, end, wd] of [[128, 0.98, 6], [62, 0.92, 5], [40, 0.6, 4]]) { const r = S.rim(d), x = r[0] - p[0], y = p[1] + S.under(x) * 1.02 * end + (1 - end) * -150; U.runs(C, [[r[0], r[1] + 4, y - r[1], wd]], { seed: Math.round(d) }); }
  { const r = S.rim(98); U.runs(C, [[r[0], r[1] + 4, 104, 7, 6]], { seed: 9 }); U.runs(C, [[r[0] + 8, r[1] + 96, p[1] - r[1] - 78, 6, 4]], { seed: 4 }); }
  for (const [x, y, z] of [[-59, 92, 3.4], [12, 92, 4.4], [12, 150, 3.4], [11, 246, 3]]) require('../parts_fix1').bloodDrops(C, [[p[0] + x, p[1] + y, z * 1.5]]); return C.svg();
};
