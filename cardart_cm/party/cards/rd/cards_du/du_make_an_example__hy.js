'use strict';
// Gibbet (batch du-H, 2026-12-22). A crossroads at first light, seen low. The iron frame on its post is empty, its door standing open, a crow on the arm above it -> he waits beside it, his weight on the great sword -> far down the road three foes have come into the light, and stopped.
// Nobody is near the frame; it hangs on a forged swivel, no chain. Anchor: the open frame. Layers: sky, road -> foes -> post, frame, crow -> sword -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_make_an_example', { land: [520, 240] }), L = [905, 440], lit = '#ffc890'; H.crossRoads(C);
  const F = (x, y, k, face, o) => { const q = (a, b) => [x + a * k, y - b * k]; return [Y.foe(C, [q(8, 0), q(6, 110), q(2, 220), q(-6, 320), q(-10, 372)], k, face, Object.assign({ L, lit, eyes: 'wide', glow: 0.3, rimW: 3.4, alw: 2.6 }, o)), q]; };
  { const [M, q] = F(1042, 526, 0.36, -1, { seed: 9, head: 2 }); M.axe(q(40, 310), q(98, 240), q(96, 160), 84, 40, 32, -1, 44); M.arm(q(-40, 300), q(-76, 226), q(-56, 146), 'fist'); }
  { const [M, q] = F(930, 512, 0.34, -1, { seed: 5, head: -6 }); M.sword(q(38, 304), q(102, 246), q(108, 170), 80, 62, 6); M.arm(q(-36, 300), q(-86, 226), q(-70, 146), 'fist'); }
  { const [M, q] = F(800, 552, 0.42, -1, { seed: 3, head: 4 }); M.cleaver(q(-36, 306), q(-112, 262), q(-122, 346), -98, -1, 1.05); M.arm(q(44, 304), q(110, 266), q(166, 290), 'open', true); }
  H.gibbetPost(C, 112, 590, 106, 570); H.gibbetFrame(C, [506, 130], 316, 64); H.carrionCrow(C, [512, 88], 0.86, -1);
  const o = { at: [262, 350], scale: 0.76, hide: ['rapier', 'dagger'] }, tip = [420, 594], pm = [360, 270], a = U.ang(pm, tip), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], k = 0.86, g = [pm[0] + u[0] * 112 * k, pm[1] + u[1] * 112 * k], T = Math.hypot(tip[0] - g[0], tip[1] - g[1]); U.feetShadow(C, [222, 300], 598, 0.9);
  const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 10, sash: 6 }, o, { n: [pm[0] + u[0] * 34, pm[1] + u[1] * 34], f: [pm[0] - 1, pm[1] - 6], feet: { n: [304, 562], f: [214, 564] } });
  H.heading(C, g, a, T, { k, w: 22 }); K.lit(C, () => R.draw(), { dx: 6, dy: 2, rim: '#ffd4a0' }); H.heading(C, g, a, T, { k, part: 'hilt' }); R.top(['hand_n', 'hand_f']); H.tuft(C, tip); return C.svg(); };
