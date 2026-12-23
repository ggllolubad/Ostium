'use strict';
// Lift. At the foot of an avalanche the Bulwark is down on one knee, white with ice; he leans back and heaves him up, wrist to wrist, his other hand under the Bulwark's elbow, and the ice creeps from the plates along that arm to his own.
// Anchor: the clasp: his bare fist round the steel wrist, the steel hand over his forearm (parts_vez wristClasp). The Bulwark gives his NEAR arm, across his chest; his far fist props on the raised knee. Layers: slope, heap -> door in the snow -> Bulwark -> frost on him -> steel palm -> him -> his hand -> steel fingers -> ice.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), EL = require('../parts_el2'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), C6 = require('../parts_ve6'), X = require('../parts_fxb'), Y = require('../parts_vez'), { hy } = K, { lerp } = M;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_lift', { land: [560, 260] }), lit = '#fff4dc'; D.slideFoot(C, {});
  // his door, thrown down in the heap
  W.doorAt(C, [96, 400], -16, 0.62, { lit: { rim: lit } }); D.snowBlock(C, [84, 578], 210, 118, { seed: 14 }); D.snowBlock(C, [172, 536], 90, 54, { seed: 15, a: 6 });
  C.raw('<g transform="translate(46,0)">');
  const at = [340, 452], G = [536, 226], Bw = W.him(C, { torso: 10, head: -14 }, { at, scale: 0.86, feet: { n: [224, 556], f: [452, 540] }, hide: ['skirt', 'pelvis'], lit: { rim: lit } }, { n: { to: G, len: 1.42, bend: 1 }, f: { to: [482, 404], len: 1.36, bend: 1, grip: 20 } });
  // his raised arm is the near one: it leaves the near shoulder and crosses in front of his chest, elbow low
  const el = Bw.el_n, gB = Math.atan2(G[1] - el[1], G[0] - el[0]) * 180 / Math.PI, T = { k: 1.06, tint: [1, 1, 1] }, st = fn => FX1.crisp(C, () => K.lit(C, fn, { rim: '#e8eef0', dx: -3, dy: 3, solid: 1 }), T); V.shade(C, 328, 584, 190, 14, 0.4);
  FX1.crisp(C, () => Bw.draw({ near: false }), { k: 1.1, tint: [1, 1, 1] }); // the mail skirt's far side fills the gap under the raised thigh; the thigh wears its plate
  V.P(C, 'M424,466L464,460L446,520L430,498Z', '#2c2622', C6.ST(3)); C6.thighPlate(C, [[425, 432], [466, 426], [472, 442], [462, 463], [426, 470]]);
  // the mail falls from the belt over both thighs: down to the knee on the ground, and over the raised one
  FX1.crisp(C, () => X.mailDrape(C, [[266, 436], [300, 442], [350, 448], [404, 446], [440, 430], [472, 426], [488, 442], [484, 466], [464, 480], [436, 490], [420, 516], [404, 536], [382, 542], [362, 560], [336, 563], [310, 555], [288, 552], [274, 528], [266, 486]], [[[298, 450], [292, 500], [300, 548]], [[322, 470], [336, 520], [340, 556]], [[368, 460], [390, 496], [392, 534]], [[424, 446], [452, 458], [474, 466]]], { lit: '#a8a294', dx: 1.5 }), { k: 0.94, tint: [1, 1, 1.02] });
  { const ch = C.id_(); C.def(`<clipPath id="ch${ch}"><path d="M455,300H600V520H440V420Z"/></clipPath>`); C.raw(`<g clip-path="url(#ch${ch})">`); FX1.crisp(C, () => Bw.top('f', ['fore', 'hand'], true), { k: 0.96, tint: [1, 1, 1] }); C.raw('</g>'); }
  // the crust the slide left on him: along every upper edge, icicles where water ran down and froze
  for (const [q, t, h, z] of [[[[334, 206], [358, 200], [386, 194]], 9, [], 3], [[[392, 184], [430, 181], [468, 188]], 10, [], 5], [[[346, 388], [376, 390], [404, 392], [436, 392]], 11, [], 9], [[[318, 418], [336, 424], [352, 425]], 7, [[0.25, 26, 5], [0.7, 38, 6]], 6], [[[362, 446], [388, 450], [420, 454]], 8, [[0.15, 24, 5], [0.45, 40, 6.4], [0.82, 28, 5]], 8], [[[262, 404], [284, 400], [304, 410]], 10, [], 2], [[[428, 432], [450, 428], [466, 424]], 9, [], 12], [[[496, 418], [510, 416], [526, 424]], 9, [], 13], [[[208, 548], [240, 545], [276, 548], [312, 553]], 13, [], 14], [[[458, 538], [480, 556], [508, 572]], 9, [], 15]]) C6.iceCrust(C, q, t, { hang: h, seed: z });
  const R = M.monk(C, { torso: -12, head: 6 }, { at: [684, 362], scale: 0.86, mirror: true, lit: { rim: lit }, legs: { n: { a: [788, 560] }, f: { a: [590, 556] } } }, { n: { to: G, grip: gB, view: 'back', len: 1.16, bend: 1, drop: 26, roll: 0.16, hand: 92 }, f: { to: [el[0] + 2, el[1] + 26], flat: true, point: 186, cup: 0.5, len: 1.4, bend: 1, drop: 22 } }), fa = R.fa_n + 180;
  FX1.crisp(C, () => Bw.top('n', ['upper', 'fore'], true), { k: 1.1, tint: [1, 1, 1] }); st(() => Y.wristClasp(C, G, gB, fa, 0.92, 'hand'));
  // the crust on that arm: on the shoulder plate, along the upper arm with the water that froze under it, over the vambrace
  C6.iceCrust(C, [[334, 252], [350, 240], [374, 238], [394, 246]], 12, { seed: 7, hang: [] }); C6.iceCrust(C, [[414, 262], [434, 271], [456, 281]], 8, { seed: 22, hang: [] }); C6.iceCrust(C, [[490, 270], [500, 256], [508, 244]], 7, { seed: 23, hang: [] });
  R.shadow(792, 584, 80); R.shadow(594, 580, 80); FX1.crisp(C, () => R.draw()); Y.wristClasp(C, G, gB, fa, 0.92, 'tips');
  C.raw('</g>');
  for (const [x, y, gg, l, w, sd] of [[508, 236, -20, 24, 14, 3], [530, 196, 40, 30, 17, 5], [634, 176, -50, 26, 15, 9], [600, 378, 70, 24, 13, 11], [530, 366, 20, 18, 10, 13]]) EL.splinter(C, [x, y], gg, l * 1.2, w, { seed: sd });
  return C.svg(); });

