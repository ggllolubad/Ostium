'use strict';
// Gibbet (batch du-H, 2026-12-22; second staging, the director's: no foes). A crossroads at first light, seen low. The iron frame on its post is empty, shut and rusted, a crow on the arm above it -> he waits beside it, his weight on the great sword -> on the road three weapons lie where they were dropped, and the tracks that came this far turn round and go back.
// The frame hangs on a forged swivel, no chain. Anchor: the shut frame. Layers: sky, road -> tracks, weapons -> post, frame, crow -> sword -> him.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_make_an_example', { land: [520, 240] }); H.crossRoads(C);
  H.bootPrints(C, [[874, 484, 0.42, 118], [850, 498, 0.5, 118], [838, 514, 0.6, 118], [806, 530, 0.72, 118], [792, 550, 0.84, 112], [812, 566, 0.9, 10], [858, 556, 0.86, -50], [872, 536, 0.74, -66], [900, 520, 0.62, -64], [908, 502, 0.52, -70], [924, 488, 0.42, -76], [968, 500, 0.52, 66], [974, 520, 0.64, 70], [1008, 532, 0.72, 20], [1036, 518, 0.64, -100], [1014, 500, 0.52, -116]]);
  H.droppedAxe(C, [752, 556], 10, 0.86); H.droppedSword(C, [912, 576], -20, 0.86); H.droppedCleaver(C, [1024, 568], 20, 0.8);
  H.gibbetPost(C, 112, 590, 106, 584); H.rustFrame(C, [524, 130], 316, 66); H.carrionCrow(C, [512, 88], 0.86, -1);
  const o = { at: [262, 350], scale: 0.76, rot: 2, hide: ['rapier', 'dagger'] }, tip = [420, 594], pm = [360, 270], a = U.ang(pm, tip), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], k = 0.86, g = [pm[0] + u[0] * 112 * k, pm[1] + u[1] * 112 * k], T = Math.hypot(tip[0] - g[0], tip[1] - g[1]); U.feetShadow(C, [222, 300], 598, 0.9);
  const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 10, sash: 6 }, o, { n: [pm[0] + u[0] * 34, pm[1] + u[1] * 34], f: [pm[0] - 1, pm[1] - 6], feet: { n: [304, 562], f: [214, 564] } });
  H.heading(C, g, a, T, { k, w: 22 }); K.lit(C, () => R.draw(), { dx: 6, dy: 2, rim: '#ffd4a0' }); H.heading(C, g, a, T, { k, part: 'hilt' }); H.foreLight(C, R, 'n'); R.top(['hand_f']); H.tuft(C, tip); return C.svg(); };
