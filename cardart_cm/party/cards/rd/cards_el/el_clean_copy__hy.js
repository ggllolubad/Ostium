'use strict';
// Clean Copy (repair 2026-12-21; foe, bar and what is squeezed out redrawn by EG 2026-12-23; the picture is kept by the owner's word; EK, 23 Dec: whole chest, platen that presses, arms apart). A print shop, the great wooden press filling the picture: the foe lies on his back on its bed under the platen, head lifted,
// knees drawn up and boots kicking at the bed's end, one hand straining against the platen's edge, one hanging down -> he hauls the bar round with his whole weight, the screw comes down -> the course is squeezed out under the platen on every side; clean printed sheets hang drying.
// Anchor: the platen's lower edge. Layers: shop, sheets -> press's back -> foe on the bed -> platen, screw, bar -> what is squeezed out -> him at the bar.
const X = require('../parts_el19'), { K, A, PV, M, E, E4, hy, f, smooth, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_clean_copy', { land: [420, 370], course }), cl = M.CC[course][3], c = E.printShop(C, {}), z = 1.95;
  C.raw('<path d="M-10,30Q150,48 300,30" stroke="#c8a878" stroke-width="4" fill="none"/>'); PV.halo(C, [134, 160], 190, 0.5, '#fff0cc'); E.proof(C, [34, 42], [222, 46], 236, { seed: 4 });
  E.printPress(C, c, {}); const y0 = c.P(0, 0.72, z + 0.1)[1], px = [-0.2, 0.62], pl0 = c.P(px[0], 1.06, z - 0.04), pr0 = c.P(px[1], 1.06, z - 0.04), ym = y0 - 46;
  // on his back: far leg kicked out, then the body from the lifted head to the hips, the near knee drawn up
  PV.sleeve(C, [430, 372], [398, 286], [446, 304], 0.66, { col: '#0c0807', rim: cl, op: 0.8, hand: null, drop: 0 });
  const spine = [[640, 404], [540, 402], [452, 396], [376, 372], [334, 318]], F = PV.cloak(C, { spine, k: 0.86, w: [40, 42, 44, 66, 44], face: 1, head: 22, L: [430, ym - 120], lit: cl, eyes: 'wide', seed: 6, glow: 0.34, hem: false, shadow: false }), col = F.col; (C._foes = C._foes || []).push(F.outline);
  X.legIn19(C, [676, 408], [772, 340], [824, 402], col, F.rim, { hem: 0.5, r0: 34, rk: 28, r1: 32 });
  C.raw(`<path d="${smooth([[430, 362], [470, 356], [600, 360], [680, 362], [716, 384], [722, 432], [640, 442], [520, 444], [420, 442], [360, 438], [340, 416], [372, 388]], true, 0.8)}" fill="${col}"/>`);
  X.legIn19(C, [664, 402], [730, 322], [790, 434], col, F.rim, { hem: 0.62 });
  for (const q of [[[404, 386], [440, 408], [500, 420]], [[388, 404], [430, 426], [500, 434]], [[700, 392], [676, 414], [640, 424]]]) X.ln(C, q, 2.4, F.rim, 0.36); X.ln(C, [[350, 428], [380, 439], [440, 443]], 3, F.rim, 0.6);
  const bar = [858, 236], B = X.pressFront19(C, c, { barTo: bar, px, yf: 1.0, th: 0.235 }).hub; X.barHub(C, B, bar);
  // far arm: from the shoulder up and over, the hand flat against the platen's end; near arm over the bench's edge
  { const w0 = [446, 304]; PV.foeHand(C, [w0[0] - 2, w0[1]], X.U(28), 0.86, { type: 'open', col, rim: F.rim, op: 0.95, flip: false, lw: 2.6 }); }
  PV.sleeve(C, [382, 404], [338, 470], [362, 536], 0.84, { col, rim: F.rim, op: 0.9, hand: 'open', drop: 0, flip: true });
  X.pressed19(C, course, [pl0[0] + 2, pl0[1] + 18], [pr0[0] - 2, pr0[1] + 18], c.P(0, 0.72, z - 0.08)[1] + 34); E.eyes(C, F, 0.86);
  const g = [[bar[0] - 16, bar[1] - 1], [bar[0] - 80, bar[1] - 5]], R = him7(C, null, [], { torso: -10, head: -2 }, { p: [978, 596], k: 0.98, mirror: true, course, hipY: 276, dx: 8, legs: { n: -90, f: 84 }, lit: { rim: cl } }, { n: { to: g[0], grip: 94, bend: 1, len: 1.08 }, f: { to: g[1], grip: 94, bend: 1, len: 1.24 } }); R.shadow(978, 598, 170); R.farArm(); E.barEnd(C, c, bar); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
