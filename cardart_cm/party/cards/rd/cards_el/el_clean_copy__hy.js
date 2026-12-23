'use strict';
// Clean Copy (repair 2026-12-21; foe, bar and what is squeezed out redrawn by EG 2026-12-23; the picture is kept by the owner's word). A print shop, the great wooden press filling the picture: the foe lies caught on its bed under the platen,
// its hem and boots hanging over the bed's end, one hand straining against the platen's edge, one hanging down -> he hauls the bar round with his whole weight, the screw comes down -> the course is squeezed out under the platen on every side; clean printed sheets hang drying.
// Anchor: the platen's lower edge. Layers: shop, sheets -> press's back -> foe on the bed -> platen, screw, bar -> what is squeezed out -> him at the bar.
const X = require('../parts_el13'), { K, A, PV, M, E, E4, hy, f, smooth, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_clean_copy', { land: [420, 370], course }), cl = M.CC[course][3], c = E.printShop(C, {}), z = 1.95;
  C.raw('<path d="M-10,30Q150,48 300,30" stroke="#c8a878" stroke-width="4" fill="none"/>'); PV.halo(C, [134, 160], 190, 0.5, '#fff0cc'); E.proof(C, [34, 42], [222, 46], 236, { seed: 4 });
  E.printPress(C, c, {}); const y0 = c.P(0, 0.72, z + 0.1)[1], px = [-0.2, 0.62], pl0 = c.P(px[0], 1.06, z - 0.04), pr0 = c.P(px[1], 1.06, z - 0.04), ym = y0 - 46;
  // boots over the bed's end, then the robe that covers them
  for (const [x, y, a] of [[806, 512, 84], [780, 520, 98]]) C.g(`translate(${x},${y}) rotate(${a})`, G2 => { G2.raw('<path d="M-34,-13L10,-13Q26,-13 34,-30L48,-30Q54,-4 44,12L-34,13Z" fill="#14100e" stroke="#050403" stroke-width="4"/><path d="M40,-28Q46,-6 37,9" stroke="#6a5a48" stroke-width="2.6" fill="none"/>'); });
  const spine = [[796, ym + 128], [772, ym + 40], [640, ym + 12], [388, ym - 10], [300, ym - 26]], F = PV.cloak(C, { spine, k: 0.98, w: [44, 42, 42, 74, 42], face: 1, head: -24, L: [430, ym - 120], lit: cl, eyes: 'wide', seed: 6, glow: 0.34, hem: true, shadow: false });
  T18(C, course, F, [404, ym - 8], 30, () => M.take(C, course, F, { c: [404, ym - 8], r: 40 }, { k: 0.5 }), { bolt: false, burn: 0 }); const arm = (s, e, w, flip) => PV.sleeve(C, s, e, w, 0.98, { col: F.col, rim: F.rim, op: 0.9, hand: 'open', drop: 0, flip });
  arm([362, ym + 14], [330, ym + 92], [352, ym + 164], true);
  const bar = [858, 236], B = E.printPress(C, c, { part: 'front', barTo: bar, px }).hub; X.barHub(C, B, bar);
  // the cloth swells up at the platen's edge; the hand that strains against it
  C.raw(`<path d="${smooth([[pl0[0] - 4, pl0[1] + 46], [pl0[0] - 24, pl0[1] + 14], [pl0[0] - 18, pl0[1] - 6], [pl0[0] - 2, pl0[1] - 10], [pl0[0] + 10, pl0[1] + 2], [pl0[0] + 16, pl0[1] + 14], [pl0[0] + 24, pl0[1] + 44]], false)}" fill="#0c0807" stroke="${cl}" stroke-width="3" stroke-opacity="0.7"/>`);
  arm([350, ym - 36], [312, ym - 104], [396, ym - 112], false);
  X.pressed13(C, course, [pl0[0] + 2, pl0[1] + 6], [pr0[0] - 2, pr0[1] + 6], c.P(0, 0.72, z - 0.08)[1] + 34); E.eyes(C, F, 0.98);
  const g = [[bar[0] - 16, bar[1] - 1], [bar[0] - 80, bar[1] - 5]], R = him7(C, null, [], { torso: -10, head: -2 }, { p: [978, 596], k: 0.98, mirror: true, course, hipY: 276, dx: 8, legs: { n: -90, f: 84 }, lit: { rim: cl } }, { n: { to: g[0], grip: 94, bend: 1, len: 1.08 }, f: { to: g[1], grip: 94, bend: 1, len: 1.24 } }); R.shadow(978, 598, 170); R.farArm(); E.barEnd(C, c, bar); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
