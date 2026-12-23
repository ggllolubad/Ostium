'use strict';
// Jugular (helper G, 2026-12-22). A limewashed dairy in the morning. His blade has come up short and hard under the edge of the foe's hood -> it has opened the side of the neck -> blood fans right up the white wall and into the milk, the foe's hand clapped to the place.
// Anchor: the blade's point on the neck; the fan behind it. Layers: dairy, pans -> fan on the wall -> foe, cleaver -> cut, jets -> hand -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_arterial_cut', { land: [440, 320] }), L = [820, 120], lit = '#fff0c4'; const sh = T.dairy(C);
  T.milkPan(C, [118, sh + 4], 104, 58, { red: [[-0.3, 0.2, 7], [0.15, -0.3, 5], [0.42, 0.4, 8]] }); T.milkPan(C, [640, sh + 4], 92, 54, { red: [] });
  T.wallFan(C, [430, 326], -184, -104, 90, 430, { n: 420, big: 8, runs: 12, seed: 5 });
  const M = Y.foe(C, [[352, 900], [360, 720], [380, 560], [402, 430], [430, 336]], 1.24, 1, { L, lit, eyes: 'wide', seed: 4, head: -10, rimW: 5, glow: 0.12 });
  M.cleaver([486, 462], [520, 610], [604, 560], 20, 1, 0.95);
  T3.tornSheet(C, [424, 322], [404, 356], [[318, 40], [214, 60], [120, 130], [70, 220], [60, 300]], { eyes: M.eyesAt, seed: 6 });
  const o = { at: [936, 672], scale: 1.45, mirror: true, hide: ['rapier', 'dagger'] }, g = [806, 486], p = [428, 350], a = U.ang(g, p), len = Math.hypot(p[0] - g[0], p[1] - g[1]);
  U.rent(C, [[470, 366], [444, 350], [404, 342]], 12, [[0.25, 60, 6], [0.5, 120, 8]]);
  M.arm([342, 470], [214, 500], [336, 412], 'open', true);
  T3.thinRun(C, [[372, 392], [366, 420], [368, 446]], 6); T3.thinRun(C, [[398, 380], [402, 410], [398, 434]], 5);
  const R = U.fit(C, 'duelist', { torso: 12, head: 2, cape: 34, sash: 20 }, o, { n: g, f: [1080, 540] }); K.lit(C, () => R.draw(), { dx: -6, dy: 6, rim: '#fff0c4' });
  const B = U.rapier(C, g, a, len + 14, { k: 1.75 }); T.smear(C, B.at, 0.66, 1, 1.75); R.top(['hand_n']);
  return C.svg();
};
