'use strict';
// Step Through (SA, 2026-12-22). The hall of a burnt manor at first light. A charred door in the left wall; the Duelist has driven his sword's hilt through its rotten boards -> the hole is torn open round him, raw wood bright in the char -> he steps over what is left of the bottom boards into the hall, fist and hilt first, splinters flying before him; back leg and cape are still on the far side.
// Whole figure. Anchor: the door's plane (x = xw of the cam). Layers: hall, door -> dark behind the hole, him seen through it -> torn edge -> him this side of the plane -> bits.
const K = require('../r2kit'), U = require('../parts_du2'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('step_through', { land: [520, 260] }), c = G.burntHall(C), z = 2.24, s = c.s(z) * 1.8 / 633, x0 = c.P(c.xw, 0, z)[0], fy = c.P(0, 0, z)[1];
  const hd = G.burntDoor(C, c, [[1, 0.62, 1.52], [2, 0.44, 1.86], [3, 0.4, 1.9], [4, 0.5, 1.72], [5, 1.0, 1.34]], { seed: 9, even: true });
  if (process.env.DBG) console.log(x0, fy, s, hd); const hip = [x0 + 40, fy - 304 * s], g = [x0 + 214, fy - 452 * s];
  const R = U.fit(C, 'duelist', { torso: 16, head: 2, cape: 6, sash: 18 }, { at: hip, scale: s, hide: ['rapier', 'dagger'] }, { n: g, f: [x0 + 122, fy - 380 * s], feet: { n: [x0 - 80, fy - 66 * s], f: [x0 + 176, fy - 47 * s] }, heel: { n: 24 } }), lit = { dx: -6, dy: 5, rim: '#ffe8cc', solid: 1 };
  const sw = p => U.rapier(C, g, -44, 284, { part: p, k: 1.05 });
  const back = () => G.halo(C, 0, () => { sw('blade'); R.draw(); sw('hilt'); R.top(['hand_n']); }), all = () => G.halo(C, 0, () => { sw('blade'); K.lit(C, () => R.draw(), lit); sw('hilt'); R.top(['hand_n']); });
  G.clip(C, hd, back); G.shade(C, x0 + 188, fy - 7, 84, 10, 0.75); G.clip(C, `M314,-40H1200V700H${x0 + 60}V446L${x0 + 26},410L${x0},404V230H314Z`, all);
  for (const [x, y, a, l, w, k] of [[664, 128, -28, 120, 34, 1], [800, 232, 16, 150, 38, 2], [668, 300, -58, 84, 26, 3], [906, 116, 40, 70, 22, 4], [612, 398, 34, 78, 24, 6], [1010, 236, 66, 52, 17, 7], [812, 372, -30, 66, 20, 8]]) G.boardBit(C, [x, y], a, l, w, { seed: k, kind: k % 3 === 2 ? (k === 2 ? 0 : 1) : k % 3 });
  const r = G.rng(6); for (let i = 0; i < 46; i++) { const t = 0.15 + r() * 0.85, a = (r() - 0.5) * 1.5, p = [x0 + 220 + Math.cos(a) * 560 * t, fy - 440 * s + Math.sin(a) * 420 * t], l = 6 + r() * 16; G.line(C, [p, [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], 2 + r() * 2.4, i % 3 ? '#e8b878' : '#2a1c14', 0.95); }
  return C.svg(); };
