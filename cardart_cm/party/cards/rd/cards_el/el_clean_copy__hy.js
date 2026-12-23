'use strict';
// Clean Copy (repair 2026-12-21; foe, bar and what is squeezed out redrawn by EG 2026-12-23; the picture is kept by the owner's word; EK, 23 Dec: whole chest, platen that presses, arms apart). A print shop, the great wooden press filling the picture: the foe lies caught on its bed under the platen,
// its hem and boots hanging over the bed's end, one hand straining against the platen's edge, one hanging down -> he hauls the bar round with his whole weight, the screw comes down -> the course is squeezed out under the platen on every side; clean printed sheets hang drying.
// Anchor: the platen's lower edge. Layers: shop, sheets -> press's back -> foe on the bed -> platen, screw, bar -> what is squeezed out -> him at the bar.
const X = require('../parts_el19'), { K, A, PV, M, E, E4, hy, f, smooth, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_clean_copy', { land: [420, 370], course }), cl = M.CC[course][3], c = E.printShop(C, {}), z = 1.95;
  C.raw('<path d="M-10,30Q150,48 300,30" stroke="#c8a878" stroke-width="4" fill="none"/>'); PV.halo(C, [134, 160], 190, 0.5, '#fff0cc'); E.proof(C, [34, 42], [222, 46], 236, { seed: 4 });
  E.printPress(C, c, {}); const y0 = c.P(0, 0.72, z + 0.1)[1], px = [-0.2, 0.62], pl0 = c.P(px[0], 1.06, z - 0.04), pr0 = c.P(px[1], 1.06, z - 0.04), ym = y0 - 46;
  // boots over the bed's end, then the robe that covers them
  for (const [x, y, a] of [[806, 512, 84], [780, 520, 98]]) C.g(`translate(${x},${y}) rotate(${a})`, G2 => { G2.raw('<path d="M-34,-13L10,-13Q26,-13 34,-30L48,-30Q54,-4 44,12L-34,13Z" fill="#14100e" stroke="#050403" stroke-width="4"/><path d="M40,-28Q46,-6 37,9" stroke="#6a5a48" stroke-width="2.6" fill="none"/>'); });
  const spine = [[796, ym + 128], [772, ym + 40], [640, ym + 12], [388, ym - 10], [300, ym - 26]], F = PV.cloak(C, { spine, k: 0.98, w: [44, 42, 42, 74, 42], face: 1, head: -24, L: [430, ym - 120], lit: cl, eyes: 'wide', seed: 6, glow: 0.34, hem: true, shadow: false });
  const col = F.col, arm = (s, e, w, o = {}) => PV.sleeve(C, s, e, w, 0.92, { col, rim: F.rim, op: 0.9, hand: 'open', drop: 0, ...o });
  // the far arm: up from behind his chest, its hand flat on the platen's end, pushing
  const aS = [408, ym - 34], aE = [350, ym - 140], aW = [446, ym - 112]; PV.sleeve(C, aS, aE, aW, 0.66, { col, rim: F.rim, op: 0.9, hand: null, drop: 0 });
  // his trunk, whole and black from the neck to the platen: the chest heaped up before its edge, the belly swelling out behind it
  C.raw(`<path d="${smooth([[300, ym - 32], [336, ym - 62], [386, ym - 76], [430, ym - 70], [456, ym - 40], [476, ym + 2], [560, ym + 10], [676, ym + 6], [700, ym - 6], [736, ym + 4], [770, ym + 40], [740, y0 + 16], [560, y0 + 19], [420, y0 + 18], [330, y0 + 14], [296, ym + 40]], true, 0.8)}" fill="${col}" stroke="#050302" stroke-width="3"/>`);
  for (const [q, w] of [[[[322, ym - 52], [350, ym - 68], [390, ym - 77], [430, ym - 71], [456, ym - 41], [470, ym - 8]], 3.6], [[[682, ym + 2], [700, ym - 6], [736, ym + 4], [768, ym + 38]], 3.6]]) X.ln(C, q, w, F.rim, 0.95);
  for (const q of [[[400, ym - 40], [426, ym - 10], [470, ym + 22]], [[372, ym - 30], [410, ym + 20], [476, ym + 44]], [[720, ym + 14], [690, ym + 28], [640, ym + 34]], [[744, ym + 34], [700, ym + 50], [630, ym + 54]]]) X.ln(C, q, 2.4, F.rim, 0.32);
  const bar = [858, 236], B = X.pressFront19(C, c, { barTo: bar, px, yf: 1.0, th: 0.235 }).hub; X.barHub(C, B, bar);
  PV.foeHand(C, [aW[0] - 2, aW[1]], X.U(24), 0.92, { type: 'open', col, rim: F.rim, op: 0.95, flip: false, lw: 2.6 }); // the hand on the platen's corner
  arm([370, ym + 22], [322, ym + 96], [350, ym + 166], { flip: true });
  X.pressed19(C, course, [pl0[0] + 2, pl0[1] + 18], [pr0[0] - 2, pr0[1] + 18], c.P(0, 0.72, z - 0.08)[1] + 34); E.eyes(C, F, 0.98);
  const g = [[bar[0] - 16, bar[1] - 1], [bar[0] - 80, bar[1] - 5]], R = him7(C, null, [], { torso: -10, head: -2 }, { p: [978, 596], k: 0.98, mirror: true, course, hipY: 276, dx: 8, legs: { n: -90, f: 84 }, lit: { rim: cl } }, { n: { to: g[0], grip: 94, bend: 1, len: 1.08 }, f: { to: g[1], grip: 94, bend: 1, len: 1.24 } }); R.shadow(978, 598, 170); R.farArm(); E.barEnd(C, c, bar); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
