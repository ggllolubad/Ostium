'use strict';
// Pallor (helper G, 2026-12-22). A marble stair by moonlight. The foe has bled out -> it has gone the grey of candle wax, hood, hands and all, propped against the stair post -> all its red has gone down the steps. He stands below, quiet, the point let down.
// Anchor: the red on the white steps under the wax-grey foe. Layers: stair, window -> post -> blood -> foe -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_bled_pale', { land: [700, 470] }), L = [560, 60], lit = '#e4eeff'; const { st } = T.marbleStair(C, {});
  { const N = Y.foe(C, [[1000, 206], [1000, 170], [998, 134], [992, 104], [986, 88]], 0.27, -1, { L, lit, eyes: 'wide', seed: 6, head: 16, rimW: 2.6, glow: 0.12 }); N.axe([1008, 108], [1034, 126], [1036, 92], -96, 34, 26, 1, 40); }
  T.cheekWall(C, 950, 286); T.newel(C, 916, 490, 214, 42);
  T.stairBlood(C, st, [[3, 600, 800, [[640, 9, 0.8], [700, 26, 1.1]]], [2, 520, 800, [[556, 8, 0.6], [610, 34, 1.1], [690, 7, 0.45]]], [1, 440, 770, [[482, 7, 0.9], [566, 44, 1.12], [668, 9, 0.7], [716, 6, 0.4]]], [0, 400, 800, [[500, 50, 1.1], [640, 12, 1.1]]]]);
  require('../parts_hx').steelCleaver(C, [612, 322], [-0.995, 0.06], 1, 0.74, {});
  T.waxFoe(C, 876, 418, 1.08);
  U.feetShadow(C, [], 0);
  const g = [406, 318], a = 57, o = { at: [262, 452], scale: 1.12, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 0, head: 6, cape: 6, sash: 4 }, o, { n: g, f: [196, 420], feet: { n: [300, 770], f: [212, 760] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 6, rim: '#dce8ff' });
  const B = U.rapier(C, g, a, 200, { k: 1.6 }); T.smear(C, B.at, 0.45, 1, 1.6); R.top(['hand_n']);
  return C.svg();
};
