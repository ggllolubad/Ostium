'use strict';
// Break the Circle (restaged 2026-12-23). A low brick cellar lit by a ward: a wide chalk ring on the flags, a shell of light standing on it, a foe upright inside. At the left the hunter, whole, leans into it and grinds the ring open with his front boot -> chalk scuffed away in streaks and dust, the ring gapes there -> the shell splits from that gap upward and its light runs out over the floor -> the foe starts back, one arm thrown up, axe in the other hand.
// 3D: camera low (0.8 m); ring round [0.8, 2.3], radius 1; he and the foe on one floor, of one height, about five hundred px apart. Layers: cellar -> ring, scuff, light -> shell, foe -> him, bow in the near hand held low behind him -> chalk dust.
const K = require('../r2kit'), VZ = require('../parts_vez'), PV = require('../parts_pv'), Y = require('../parts_x2'), Z = require('../parts_pv3'), G = require('../parts_pv4'), U = require('../parts_du2'), V = require('../parts_pv5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_break_the_circle', { land: [720, 420] }), lit = '#b8dcff', c = VZ.lowCellar(C), F = (x, z) => c.P(x, 0, z), O = [0.8, 2.3], R0 = 1; PV.halo(C, F(...O), 460, 0.8, '#4c9cf4');
  const pt = Z.chalkRing(C, F, O, R0, [146, 196]), gap = pt(168, 0.96), mid = F(...O);
  PV.wardStream(C, [[gap[0] + 70, gap[1] - 4], [gap[0] - 10, gap[1] + 24], [gap[0] - 90, gap[1] + 64], [gap[0] - 200, gap[1] + 120], [gap[0] - 330, gap[1] + 170]], 26, 70, { seed: 6, strands: 6, op: 0.85 });
  Z.chalkSmear(C, [[[gap[0] + 20, gap[1] + 16], [gap[0] - 150, gap[1] + 34], 26], [[gap[0] + 6, gap[1] - 2], [gap[0] - 130, gap[1] + 8], 18], [[gap[0] + 40, gap[1] + 34], [gap[0] - 90, gap[1] + 62], 22]], { seed: 5 });
  const E = [848, 262], rx = 226, ry = 246; V.dropRaw(C, 'stroke-width="2.6"', () => PV.wardEgg(C, E, rx, ry, { open: [128, 196], seed: 8, cracks: 7, op: 0.85 }));
  const fx = 868, fy = F(1.15, 2.35)[1]; C.raw(`<ellipse cx="${fx}" cy="${f(fy + 4)}" rx="112" ry="13" fill="#000" opacity="0.85" filter="url(#soft)"/>`);
  const M = Y.foe(C, [[fx - 8, fy], [fx - 4, fy - 74], [fx + 2, fy - 150], [fx + 16, fy - 222], [fx + 30, fy - 262]], 0.68, -1, { L: [620, 440], lit, eyes: 'wide', seed: 5, head: -6, rimW: 3.8 }), sh = M.at(24, 0.5), sb = M.at(24, -0.5);
  M.arm(sh, [fx - 100, fy - 246], [fx - 78, fy - 326], 'open'); M.axe(sb, [fx + 98, fy - 160], [fx + 138, fy - 222], -50, 78, 52, -1, 56);
  PV.wardPlates(C, [[gap[0] + 74, gap[1] - 70, 14], [gap[0] + 48, gap[1] - 132, 12], [gap[0] + 84, gap[1] - 176, 10], [gap[0] + 40, gap[1] - 40, 9], [gap[0] + 22, gap[1] - 96, 8], [gap[0] + 60, gap[1] - 212, 8]], { seed: 4 });
  // him: weight on the front boot, back leg long behind
  const s = 0.73, at = [360, 311], T = U.fit(C, 'pursuivant', { torso: 20, head: 0 }, { at, scale: s }, { feet: { f: [gap[0] - 6, gap[1] - 3], n: [228, 507] } });
  const bh = [243, 274], a = 124 * Math.PI / 180, dir = [Math.cos(a), Math.sin(a)], X = G.bow(C, { butt: [bh[0] - dir[0] * 58, bh[1] - dir[1] * 58], dir }, { s: 0.66, cant: 40, state: 'loosed', span: 1.05 });
  for (const [x, y, w] of [[gap[0] - 14, gap[1] + 8, 70], [238, 526, 66]]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${w}" ry="9" fill="#000" opacity="0.65" filter="url(#soft)"/>`);
  const H = X.hold(1.2); G.man(C, T.pose, { at, scale: s, lit: { dx: -5, dy: 4, rim: lit } }, { f: { to: [506, 206], hand: 'open', grip: -80 }, n: { stock: H, hand: 'cradle' }, mid: h => { h.back('f'); h.arm('f'); h.hand('f'); h.back('n'); h.card(() => X.back()); h.arm('n'); h.card(() => X.front()); h.hand('n'); } }).put();
  // chalk dust round the boot
  for (const [x, y, q] of [[14, 10, 10], [44, -4, 9], [-40, 14, 9], [70, 12, 7], [-74, 20, 7], [30, 24, 10]]) C.raw(`<circle cx="${f(gap[0] + x)}" cy="${f(gap[1] + y)}" r="${q * 2}" fill="#e4f2ff" opacity="0.4" filter="url(#soft)"/>`);
  PV.log('circle', JSON.stringify([gap, mid, fy]));
  return C.svg();
};
