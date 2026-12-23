'use strict';
// Lift. At the foot of an avalanche the Bulwark is down on one knee, white with ice; he braces himself and heaves him up by the arm, and the ice goes from the plates along that arm into his own two hands.
// Anchor: his two fists on the Bulwark's forearm. Layers: slope, heap -> door in the snow -> Bulwark -> frost on him -> him -> ice along the arm -> fists.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), EL = require('../parts_el2'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), C6 = require('../parts_ve6'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_lift', { land: [560, 260] }), lit = '#fff4dc'; D.slideFoot(C, {});
  // his door, thrown down in the heap
  W.doorAt(C, [96, 400], -16, 0.62, { lit: { rim: lit } }); D.snowBlock(C, [84, 578], 210, 118, { seed: 14 }); D.snowBlock(C, [172, 536], 90, 54, { seed: 15, a: 6 });
  const at = [340, 452], fist = [560, 108], Bw = W.him(C, { torso: 14, head: -14 }, { at, scale: 0.86, feet: { n: [224, 556], f: [452, 540] }, lit: { rim: lit } }, { f: { to: fist, grip: -66, len: 1.56, bend: 1 }, n: { to: [424, 412], len: 1.3, bend: 1 } });
  V.shade(C, 328, 584, 190, 14, 0.4); const el = Bw.el_f || Bw.El?.f || [500, 330], g = Math.atan2(fist[1] - el[1], fist[0] - el[0]) * 180 / Math.PI, fa = lerp(el, fist, 0.64), fb = lerp(el, fist, 0.34);
  FX1.crisp(C, () => { Bw.draw({ far: false }); Bw.top('f', ['upper', 'fore', 'hand']); }, { k: 1.1, tint: [1, 1, 1] }); // the mail skirt's far side fills the gap under the raised thigh; the thigh wears its plate
  V.P(C, 'M424,466L464,460L446,520L430,498Z', '#2c2622', C6.ST(3)); C6.thighPlate(C, [[425, 432], [466, 426], [472, 442], [462, 463], [426, 470]]);
  FX1.mailThigh(C, [[304, 446], [300, 486], [306, 522], [318, 550]], [[386, 450], [388, 486], [380, 520], [366, 546]], [[[[272, 444], [274, 484], [292, 526]], 20], [[[408, 470], [406, 504], [416, 542]], 12]]);
  // the crust the slide left on him: along every upper edge, icicles where water ran down and froze
  for (const [q, t, h, z] of [[[[334, 206], [358, 200], [386, 194]], 9, [], 3], [[[392, 184], [430, 181], [468, 188]], 10, [], 5], [[[330, 254], [350, 243], [376, 246], [394, 262], [402, 284]], 13, [], 7], [[[336, 312], [356, 317], [380, 323]], 7, [[0.2, 22, 5], [0.55, 34, 6], [0.85, 18, 4.4]], 4], [[[346, 388], [376, 390], [404, 392], [436, 392]], 11, [], 9], [[[318, 418], [336, 424], [352, 425]], 7, [[0.25, 26, 5], [0.7, 38, 6]], 6], [[[362, 446], [388, 450], [420, 454]], 8, [[0.15, 24, 5], [0.45, 40, 6.4], [0.82, 28, 5]], 8], [[[262, 404], [284, 400], [304, 410]], 10, [], 2], [[[428, 432], [450, 428], [466, 424]], 9, [], 12], [[[470, 414], [494, 406], [518, 412]], 11, [], 13], [[[208, 548], [240, 545], [276, 548], [312, 553]], 13, [], 14], [[[458, 538], [480, 556], [508, 572]], 9, [], 15]]) C6.iceCrust(C, q, t, { hang: h, seed: z });
  const R = M.monk(C, { torso: -14, head: 6 }, { at: [690, 362], scale: 0.86, mirror: true, lit: { rim: lit }, legs: { n: { a: [796, 560] }, f: { a: [594, 556] } } }, { f: { to: fa, grip: g, len: 1.12, bend: 1, drop: 12 }, n: { to: fb, grip: g, len: 1.12, bend: 1, drop: 14 } });
  R.shadow(800, 584, 80); R.shadow(598, 580, 80); FX1.crisp(C, () => R.draw()); Bw.top('f', ['hand']); R.veins('n', 'frost');
  // the same crust now creeps over his hands and up his own forearm
  { const w = R.wr_n, e = R.me_n, u = M.lerp(w, e, 0.95); C6.iceCrust(C, [[fb[0] - 6, fb[1] - 17], [w[0] - 2, w[1] - 13], M.lerp(w, e, 0.5).map((v, i) => i ? v - 14 : v), [u[0], u[1] - 15]], 9, { seed: 21 }); C6.iceCrust(C, [[fa[0] - 2, fa[1] - 18], [fa[0] + 16, fa[1] - 16], [fa[0] + 34, fa[1] - 10]], 7, { seed: 23 }); }
  PV.halo(C, [fa[0], fa[1] + 20], 90, 0.4, '#c8ecff');
  for (const [x, y, gg, l, w, sd] of [[508, 236, -20, 24, 14, 3], [530, 196, 40, 30, 17, 5], [472, 214, 10, 20, 12, 7], [634, 176, -50, 26, 15, 9], [590, 330, 70, 24, 13, 11], [524, 330, 20, 18, 10, 13]]) EL.chunk(C, [x, y], gg, l, w, { seed: sd });
  return C.svg(); };
