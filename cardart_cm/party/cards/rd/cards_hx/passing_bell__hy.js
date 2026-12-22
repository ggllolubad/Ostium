'use strict';
// Passing Bell (hx-b2 2026-12-22). A roofed market lane by night, stalls shut, lanterns lit. She comes walking down it from the right swinging a bronze hand-bell, clapper hard against its lip -> the sound rolls out from its mouth and takes them each where they stand: the nearest is bent over double with its hands to its hood, one behind reels back against a stall, one far down the lane sinks, one flees.
// Anchor: the bell. Layers: lane -> far foes -> mid -> sound -> near foe -> her -> bell -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('passing_bell', { land: [420, 300] }), lit = '#ffd8a0', L = [430, 120], c = H.marketStreet(C);
  const at = (x, z) => [c.P(x, 0, z), c.s(z) * 1.72 / 330];   // foot and size of a standing foe
  { const [p, k] = at(1.42, 7.0), M = Y.foe(C, [[p[0], p[1]], [p[0] + 2, p[1] - 90 * k], [p[0] + 8 * k, p[1] - 170 * k], [p[0] + 26 * k, p[1] - 230 * k], [p[0] + 44 * k, p[1] - 256 * k]], k, 1, { L, lit, eyes: 'wide', seed: 9, rimW: 2, alw: 2 }); M.arm([p[0] + 30 * k, p[1] - 220 * k], [p[0] + 90 * k, p[1] - 200 * k], [p[0] + 92 * k, p[1] - 280 * k], 'open'); }
  { const [p, k] = at(0.02, 5.0), q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 90 * k); const M = Y.foe(C, [q(20, 0), q(8, -96), q(-10, -186), q(-44, -262), q(-74, -298)], k, 1, { L, lit, eyes: 'wide', head: -14, seed: 6, rimW: 2.6, alw: 2.6 }); M.arm(q(20, -250), q(70, -196), q(66, -276), 'open'); M.arm(q(-96, -236), q(-160, -190), q(-196, -236), 'open', true); }
  H.hangLamp(C, c.P(0, 2.2, 6.3), 0.5, c.P(0, 2.66, 6.3)[1]); H.hangLamp(C, c.P(0, 2.2, 3.2), 1, c.P(0, 2.66, 3.2)[1]);
  const o = { at: [926, 402], scale: 1.12, mirror: true, hide: ['pin', 'poppet'] }, fs = [716, 266], a = 52; H.shade(C, 934, 600, 170);
  const R = U.fit(C, 'hexweaver', { torso: 8, head: 2, skirt: 22 }, o, { n: fs, f: [874, 372], feet: { n: [824, 588], f: [1034, 578] } });
  const dir = [-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], h = [fs[0] + dir[0] * 58, fs[1] + dir[1] * 58], m = [h[0] + dir[0] * 166, h[1] + dir[1] * 166];
  H.clang(C, m, 186, 44, [120, 172, 226, 282]);
  { const M = Y.foe(C, [[116, 670], [108, 580], [112, 500], [146, 434], [188, 386]], 0.94, 1, { L: [560, 300], lit, eyes: 'wide', seed: 5, head: 16, rimW: 4 }); M.arm([128, 458], [190, 536], [172, 420], 'open', true); }
  K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const B = X.greatBell(C, h, 166, 94, a, { e: 0.26, lx: -1, col: '#9a7034' }); B.clap(B.Q(-50, 178), 20, 0.12); B.rim();
  A.tube(C, [[fs[0] - dir[0] * 40, fs[1] - dir[1] * 40], fs, h], 22, 17, { col: '#7a4e30', dark: '#20100a', lite: '#e8b078', w: 5, lx: 1 }); R.top(['hand_n']);
  return C.svg();
};
