'use strict';
// Passing Bell (hx-b2 2026-12-22). A roofed market lane by night, stalls shut, lanterns lit. She comes walking down it from the right swinging a bronze hand-bell, clapper hard against its lip -> the sound rolls out from its mouth and takes them each where they stand: the nearest is bent over double with its hands to its hood, one behind reels back against a stall, one far down the lane sinks, one flees.
// Anchor: the bell. Layers: lane -> far foes -> mid -> sound -> near foe -> her -> bell -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('passing_bell', { land: [420, 300] }), lit = '#ffd8a0', L = [430, 120], c = H.marketStreet(C);
  const at = (x, z) => [c.P(x, 0, z), c.s(z) * 1.72 / 330];   // foot and size of a standing foe
  // two more down the street, apart from each other, both hands clapped to the hood, both looking at the bell
  const HS = require('../parts_hxs');
  { const [p, k] = at(1.06, 7.2), q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 90 * k); const M = Y.foe(C, [q(0, 0), q(0, -96), q(4, -180), q(10, -248), q(16, -292)], k, 1, { L, lit, eyes: 'wide', seed: 9, rimW: 2.2, alw: 2.2, head: -4 }); HS.overEars(C, M, q(-28, -210), q(46, -210)); }
  { const [p, k] = at(-0.5, 4.7), q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 90 * k); const M = Y.foe(C, [q(14, 0), q(6, -96), q(-4, -184), q(-20, -258), q(-34, -302)], k, 1, { L, lit, eyes: 'wide', head: -8, seed: 6, rimW: 2.8, alw: 2.8 }); HS.overEars(C, M, q(-66, -214), q(12, -222)); }
 H.hangLamp(C, c.P(0, 2.2, 3.2), 1, c.P(0, 2.66, 3.2)[1]);
  const o = { at: [926, 402], scale: 1.12, mirror: true, hide: ['pin', 'poppet'] }, fs = [716, 266], a = 52; H.shade(C, 934, 600, 170);
  const R = U.fit(C, 'hexweaver', { torso: 8, head: 2, skirt: 22 }, o, { n: fs, f: [874, 372], feet: { n: [824, 588], f: [1034, 578] } });
  const dir = [-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], h = [fs[0] + dir[0] * 58, fs[1] + dir[1] * 58], m = [h[0] + dir[0] * 166, h[1] + dir[1] * 166];
  H.clang(C, m, 186, 44, [120, 172, 226, 282]);
  { const M = Y.foe(C, [[116, 670], [108, 580], [112, 500], [146, 434], [188, 386]], 0.94, 1, { L: [560, 300], lit, eyes: 'wide', seed: 5, head: 16, rimW: 4 }); M.arm([128, 458], [190, 536], [172, 420], 'open', true); }
  K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const B = X.greatBell(C, h, 166, 94, a, { e: 0.26, lx: -1, col: '#9a7034' }); H.clip(C, smooth(Array.from({ length: 24 }, (_, i) => { const g = i / 24 * 6.2832; return B.Q(Math.cos(g) * 94 * 0.88, 166 + Math.sin(g) * 94 * 0.26 * 0.88); }), true, 1), () => B.clap(B.Q(-26, 160), 18, 0.35)); B.rim();
  A.tube(C, [[fs[0] - dir[0] * 40, fs[1] - dir[1] * 40], fs, h], 22, 17, { col: '#7a4e30', dark: '#20100a', lite: '#e8b078', w: 5, lx: 1 }); R.top(['hand_n']);
  return C.svg();
};
