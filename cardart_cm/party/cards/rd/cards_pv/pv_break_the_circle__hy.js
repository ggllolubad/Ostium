'use strict';
// Break the Circle (pv-b1, 2026-12-22). A low brick cellar lit only by a ward: two chalk rings on the flags with a foe inside them. Seen from the floor, close to his legs: he has set his boot on the ring and grinds it out -> the chalk is dragged away in streaks, the ring stands open -> its light runs out through the gap over the flags, and the foe within starts up.
// Anchor: the boot in the gap. Layers: cellar -> ring, smear -> shell, foe -> light running out -> his legs, boot -> dust.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), V = require('../parts_pv5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_break_the_circle', { land: [640, 420] }), lit = '#b8dcff', c = Z.brickCellar(C), F = (x, z) => c.P(x, 0, z), O = [0.72, 2.7], R0 = 1.05; PV.halo(C, F(...O), 420, 0.8, '#4c9cf4');
  const pt = Z.chalkRing(C, F, O, R0, [112, 160]), gap = pt(136, 1), mid = F(...O);
  V.dropRaw(C, 'stroke-width="2.6"', () => PV.wardEgg(C, [mid[0] + 24, mid[1] - 162], 222, 252, { open: [70, 137], seed: 8, cracks: 5, op: 0.8 })); PV.wardPlates(C, [[590, 470, 12], [566, 432, 10], [632, 486, 10], [544, 474, 8], [592, 424, 8]], { seed: 4 });
  C.raw('<ellipse cx="800" cy="494" rx="190" ry="20" fill="#000" opacity="0.85" filter="url(#soft)"/><ellipse cx="800" cy="492" rx="150" ry="11" fill="#000" opacity="0.9"/>');
  PV.wardStream(C, [[722, 470], [650, 500], [600, 540], [520, 584], [430, 640]], 46, 74, { seed: 6, strands: 6, op: 0.9 });
  // the foe, as big as he is at this depth: starts back from the gap, knees bent, bowed under the shell
  const M = Y.foe(C, [[800, 492], [802, 446], [806, 366], [792, 296], [756, 246]], 0.95, -1, { w: [162, 132, 98, 82, 42], folds: 7, L: [600, 480], lit, eyes: 'wide', seed: 5, head: -20, rimW: 4 }), sh = M.at(24, 0.5), sb = M.at(23, -0.5); M.arm(sb, [912, 386], [922, 290], 'open', true); M.arm(sh, [682, 384], [628, 296], 'open');
  PV.log('circle', JSON.stringify([gap, mid]));
  // the ring rubbed out, and its light running away over the flags
  Z.chalkSmear(C, [[[640, 540], [470, 566], 40], [[610, 500], [440, 520], 34], [[566, 470], [420, 484], 22]], { seed: 5 });
  const s = 1.3, o = { at: [306, 134], scale: s }, R = Z.him(C, { torso: 6, head: 6 }, o, { n: [262, 76], f: [384, 70], feet: { f: [gap[0] - 46, gap[1] - 32], n: [170, 536] } }, { lit, dx: -5 }); C.raw(`<ellipse cx="${f(gap[0] - 20)}" cy="${f(gap[1] + 6)}" rx="96" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`); R.put({ hide: ['crossbow', 'forearm_f', 'hand_f'] }); P9.akimbo(C, [[506, -70], [464, -10], [404, 74]], [380, 93], 1.02, lit);
  for (const [x, y, q] of [[590, 520, 7], [640, 506, 5], [560, 528, 6], [672, 516, 4], [520, 530, 5], [612, 530, 8]]) C.raw(`<circle cx="${x}" cy="${y}" r="${q * 2.4}" fill="#e4f2ff" opacity="0.4" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${q * 0.4}" fill="#fff"/>`);
  return C.svg();
};
