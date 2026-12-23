'use strict';
// Found Wanting (batch du-H, 2026-12-22). The town weigh-house. The great beam scale stands taller than a man, a board pan on iron stirrups at each end -> an armed foe stands in one -> the headsman's sword lies alone in the other, and goes down to the floor; the foe goes up. The Duelist waits by his sword and watches.
// Anchor: the tilted beam. Layers: hall, bales -> post -> beam -> pan and foe -> pan and sword -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_found_wanting', { land: [330, 250] }), L = [560, 60], lit = '#ffe0a8'; H.weighHouse(C);
  H.hungCloth(C, 442, 90, 104, 200); H.ironWeight(C, [92, 582], 50, 3); H.ironWeight(C, [196, 592], 38, 2); H.ironWeight(C, [340, 584], 56, 4);
  const B = H.beamScale(C, [520, 598], { h: 512, arm: 292, tilt: 12.5 }), D = 372, w = 268;
  const pl = H.boardPan(C, B.L, D, w, { part: 'back' }), F = pl.floor, k = 0.6, q = (x, y) => [F[0] + x * k, F[1] - y * k];
  const M = Y.foe(C, [q(6, -4), q(4, 110), q(4, 220), q(-6, 320), q(-6, 376)], k, 1, { L, lit, eyes: 'wide', glow: 0.26, rimW: 4, seed: 5, head: 10, shadow: false });
  M.cleaver(q(-50, 304), q(-134, 270), q(-150, 372), -98, -1, 1.15); M.arm(q(42, 300), q(118, 262), q(146, 330), 'open', true); H.boardPan(C, B.L, D, w, { part: 'front' });
  const pr = H.boardPan(C, B.R, D, w, { part: 'back' }), G = pr.floor; H.ell(C, G[0] + 62, G[1] - 2, 46, 6, '#000', 0.7, 'filter="url(#soft)"'); H.heading(C, [G[0] - 46, G[1] - 196], 62, 214, { k: 0.95, w: 23 }); H.boardPan(C, B.R, D, w, { part: 'front' });
  const o = { at: [1020, 362], scale: 0.74, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [994, 1046], 602, 0.8);
  const R = U.fit(C, 'duelist', { torso: -2, head: -14, cape: 4 }, o, { n: [986, 262], f: [1062, 326], feet: { n: [990, 566], f: [1052, 570] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: '#ffe6b8' }); return C.svg(); };
