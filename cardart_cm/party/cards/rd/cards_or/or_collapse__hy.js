'use strict';
// Collapse (or-b1 redraw, 2026-12-22). Under an observatory's dome, the shutter open on the stars. She crushes a bead of void between her palms -> in the same moment a black hole opens at the foe's own breast -> its hood is dragged down, an arm is in to the elbow, the hem comes up off the floor in long pulled strips.
// Anchor: the hole. Layers: dome -> telescope -> her -> hole's back -> foe -> strips -> hole -> bead.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_collapse', { land: [800, 390] }), h = [800, 392], lit = '#e0d0ff'; N.observatory(C); N.telescope(C, [404, 380], [496, 70], 58, [474, 540]);
  const o = { at: [160, 524], scale: 1.32 }, R = O.orac(C, 'oracle', { torso: 8, head: 4 }, o, { n: [286, 440], f: [322, 352], open: 'nf', wn: -40, wf: 50, sp: 0.3, cu: 0.35 }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: '#d8c8ff' });
  N.blackHole(C, [334, 404], 20, 'back', { seed: 6 }); N.blackHole(C, [334, 404], 20, 'front', { seed: 6 }); K.lit(C, () => R.topN());
  N.blackHole(C, h, 60, 'back');
  const M = Y.foe(C, [[930, 640], [964, 530], [956, 430], [912, 336], [850, 262]], 1.14, -1, { L: h, lit, eyes: 'wide', seed: 5, head: 12, rimW: 4.4, glow: 0.2, shadow: false });
  M.arm([940, 350], [1050, 320], [1072, 196], 'open');
  // folds of the breast and mantle dragged round to the hole, then the skirts, up off the floor and in
  for (const q of [[[960, 350], [900, 340], [842, 366]], [[980, 440], [910, 420], [850, 402]], [[880, 300], [850, 326], [826, 350]]]) { X.line(C, q, 7, '#000', 0.8); X.line(C, q.map(e => [e[0], e[1] - 5]), 2.6, lit, 0.55); }
  M.arm([890, 362], [928, 452], [824, 414], null);
  N.gathered(C, h, 60, [[836, 412], [880, 470], [960, 540], [1010, 622], [900, 618], [800, 598], [716, 604], [640, 566], [676, 500], [718, 440], [752, 404]], { rim: lit, col: '#0d0a10' });
  { const r = PV.rng11(5); for (let i = 0; i < 11; i++) { const a = 2.0 + r() * 2.2, k = 120 + r() * 130, x = h[0] + Math.cos(a) * k, y = h[1] + Math.sin(a) * k * 0.9, t = a + 1.3, s = 7 + r() * 13, Q = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; C.raw(`<path d="${smooth([Q(-s, s * 0.1), Q(-s * 0.4, -s * (0.2 + r() * 0.3)), Q(s * 0.3, -s * 0.2), Q(s * 1.2, -s * 0.3), Q(s * 0.4, s * (0.1 + r() * 0.3)), Q(-s * 0.3, s * 0.4)], true, 0.7)}" fill="#0d0a10" stroke="${lit}" stroke-width="2.2"/>`); } }
  N.blackHole(C, h, 60, 'front');
  return C.svg();
};
