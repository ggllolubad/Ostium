// The abbey keepers out in the yard (Cole, 2026-12-05: the abbey rebuild; each keeper stands outside beside their own
// door, doing something). Same people as worlds/keepers.js, redrawn for the night yard: lit warm from their own doorway
// on the side they face, cool moonlight rimming the other side, breath in the cold. Facing right, toward their door.
// Human tier canvas 600 x 820, ground line 790. Render with render_rig.js worlds/keepers_yard <key>.
'use strict';
const KK = require('./kit_keepers');
const { K, E, B, INK, P, KB, T, HB, SC, SKN, elb, split, side, ropeBelt, keyRing, badgeOn, restHand, tableHand, penHand, hoseLegs, bootRig, waistSplit, folds, hemWear, patch, rubric } = KK;
const { chain, ring } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, Fig } = E;
const W = K.TIERS.human[0], H_ = K.TIERS.human[1];
// the yard's light: warm key from the door they face, cold blue shadow, a moonlit rim on the far side
const YB = (seed, o = {}) => KB(seed, Object.assign({ light: [0.6, -0.8], keyTint: '#ffcf90', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 700 }, o));
const breath = (f, p, dir = [1, -0.15]) => { // a slow cloud of breath in the cold, soft-edged
  for (const [k, rx, ry, op] of [[0.4, 6, 4, 0.42], [1.2, 10, 6, 0.3], [2.3, 14, 8.5, 0.18], [3.6, 18, 10, 0.09]]) KK.glow(f, add(p, mul(dir, k * 9)), rx, ry, '#e6eef4', op);
};

// ------------------------------------------------------------------ BROTHER FENN, THE ALMONER, in the yard
// Round and pleased with himself, out beside his stall in the cold, taking stock: the day ledger open on his near
// forearm, the quill in his far hand pointing it at the crates as he counts them under his breath. Better wool than
// anyone's, fur at the cuffs; the fat purse and the counting board at the belt; his spectacles on his nose for once, on
// their cord; the seal ring; an ink-stained thumb. Glossy tonsure, ruddy round face, double chin.
function fennYard() {
  const f = new Fig(YB(1705));
  const H = 98;
  const habit = '#5c4838', habitD = '#46362a', skin = '#d29a80', skinS = '#8a4a40', fur = '#7a6450', furD = '#3e3226';
  const furCuff = (c, a, r) => {
    const pts = []; for (let i = 0; i < 22; i++) { const t = Math.PI * 2 * i / 22, k = 1 + (f.r() - 0.5) * 0.22; pts.push(add(c, rot([Math.cos(t) * r * 0.5 * k, Math.sin(t) * r * k], a))); }
    f.part(pts, { fill: fur, shadow: furD, tex: T(f, 'mottle'), texOp: 0.6, shade: 0.45, inkW: 1.1, inkHeavy: 1.6 });
    f.flat(ell(add(c, rot([r * 0.1, 0], a)), r * 0.28, r * 0.72, a, 12), furD, { op: 0.55 });
    for (let i = 0; i < 26; i++) { const t = Math.PI * 2 * i / 26, q = add(c, rot([Math.cos(t) * r * 0.5, Math.sin(t) * r], a)), o2 = rot([Math.cos(t) * 1.6, Math.sin(t) * 2.2], a + (f.r() - 0.5) * 0.8); f.line([add(q, mul(o2, -1.2)), add(q, o2)], 1, i % 3 ? mix(fur, '#d8ccb8', 0.25) : furD, { op: 0.6 }); }
  };
  const N = [318, 304], HC = [358, 250], hA = 0.1;   // head a little down and forward: reading the crates against the page
  const SN = [278, 330], EN = [294, 428], WN = [356, 448];
  const SF = [354, 320], EF = [404, 390], WF = [458, 362];
  const WB = [300, 504], dW = E.norm([-0.2, 1]), AF = [338, 758], AN = [252, 762];
  // ---- skeleton
  f.joint('pelvis', [292, 520]).joint('torso', WB, 'pelvis').joint('head', N, 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [262, 316], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('ledger', [392, 430], 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_f', [322, 530], 'pelvis').joint('shin_f', [330, 646], 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', [262, 530], 'pelvis').joint('shin_n', [256, 648], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('purse', [252, 500], 'pelvis').joint('beads', [290, 512], 'pelvis');

  // ---- back panel of the scapular; far upper arm behind the chest
  f.bone('robe_back');
  f.part([[264, 312], [236, 340], [220, 440], [214, 560], [208, 700], [218, 742], [230, 736], [236, 700], [242, 560], [248, 440], [272, 340]], SC(f));
  f.bone('upperarm_f');
  f.part(chain([add(SF, [-4, -8]), lerp(SF, EF, 0.4), EF], [30, 54, 52]), HB(f, { fill: habitD }));
  folds(f, [[lp(SF, EF, 0.3, -10), lp(SF, EF, 0.7, -14)]], 1.6);
  // ---- legs and shoes: a firm stance, weight back on the near foot
  hoseLegs(f, [['_f', [322, 530], [330, 646], AF], ['_n', [262, 530], [256, 648], AN]], { tw: 50, kw: 42, aw: 36 });
  bootRig(f, AF, '_f', 52, '#3a2a1c', { shaft: 0.6, tex: T(f, 'mottle'), texOp: 0.3 });
  bootRig(f, AN, '_n', 52, '#32241a', { shaft: 0.6, tex: T(f, 'mottle'), texOp: 0.3 });
  // ---- habit: barrel chest, round belly, the belt riding under it; good dark wool; cut at the belt
  const hab = [[314, 302], [342, 306], [366, 320], [386, 352], [398, 402], [402, 452], [394, 498], [376, 530], [376, 600], [384, 680], [394, 744, 1],
    [366, 752], [338, 742, 1], [306, 752], [278, 742, 1], [250, 750], [222, 742, 1], [220, 680], [222, 600], [226, 540], [226, 500], [220, 440], [224, 380], [238, 336], [264, 312], [290, 304]];
  waistSplit(f, () => f.part(hab, HB(f, { fill: habit, texOp: 0.4 })), WB, 'skirt', 'torso', dW);
  f.bone('skirt');
  folds(f, [[[236, 560], [232, 650], [230, 742]], [[268, 560], [266, 660], [270, 746]], [[364, 560], [372, 650], [382, 742]], [[318, 600], [322, 700], [326, 748]]], 2);
  folds(f, [[[296, 560], [292, 640]], [[340, 640], [346, 720]]], 1.3);
  hemWear(f, 222, 394, 746, { h: 46, op: 0.2 });
  // mud splashed up the hem from the yard
  for (let i = 0; i < 14; i++) f.flat(ell([228 + f.r() * 160, 724 + f.r() * 20], 2 + f.r() * 3, 1.4 + f.r() * 2, f.r(), 6), '#2a2014', { op: 0.5 });
  f.bone('torso');
  f.stroke([[388, 380], [396, 430], [390, 480]], 2); f.stroke([[240, 360], [232, 420], [232, 480]], 2);
  f.line([[300, 330], [340, 324]], 1, mix(habit, '#fff', 0.3), { op: 0.4 });
  // scapular front over the belly, cut at the belt
  waistSplit(f, () => f.part([[302, 306], [336, 306], [356, 322], [368, 380], [368, 450], [360, 510], [356, 600], [360, 700], [362, 744, 1], [324, 746, 1], [322, 700], [320, 600], [324, 510], [328, 450], [326, 380], [310, 330]], SC(f)), WB, 'skirt', 'torso', dW);
  f.bone('skirt');
  f.line([[340, 520], [344, 640], [350, 740]], 1.2, P.scapL, { op: 0.6 });
  f.bone('torso');
  f.stroke([[354, 380], [362, 430], [356, 480]], 1.6, P.scapL);
  // the spectacles' cord round the neck (the spectacles themselves are on his nose)
  f.line([[300, 312], [304, 340]], 1, '#2a2018'); f.line([[338, 312], [342, 336]], 1, '#2a2018');
  // rope belt under the belly; the fat purse and the counting board on the near hip; badge; keys
  ropeBelt(f, [224, 490], [386, 522], 11, { sag: 3, knot: 0.8, ends: [[-2, 40, -2], [4, 54, 2]] });
  f.bone('purse');
  f.line([[254, 494], [250, 516]], 2.4, '#2a1c12'); f.line([[262, 496], [264, 516]], 2.4, '#2a1c12');
  f.part([[240, 518], [272, 514], [284, 540], [282, 574], [262, 588], [238, 582], [228, 556], [232, 530]], { fill: '#5a3a22', shadow: '#2a1810', tex: T(f, 'mottle'), texOp: 0.55, shade: 0.4 });
  f.part([[238, 514], [276, 510], [278, 522], [240, 526]], { fill: '#4a2e1a', inkW: 1.2, cast: false });
  for (const x of [246, 256, 266]) f.line([[x, 514], [x + 1, 526]], 1, INK, { op: 0.6 });
  f.line([[244, 540], [256, 566], [272, 572]], 1, mix('#5a3a22', '#fff', 0.3), { op: 0.5 });
  f.part(ell([256, 548], 5, 4, 0, 8), { fill: P.lead, inkW: 0.9, cast: false });
  f.bone('beads');
  f.line([[292, 510], [294, 530]], 1.6, '#2a1c12');
  f.part([[280, 530, 1], [318, 528, 1], [320, 586, 1], [282, 588, 1]], { fill: P.oak, tex: T(f, 'wood'), inkW: 1.3 });
  f.part([[285, 535, 1], [314, 533, 1], [315, 582, 1], [287, 583, 1]], { fill: '#2a1c12', inkW: 0.8, cast: false, hatch: false });
  for (let r = 0; r < 4; r++) { const y = 542 + r * 11; f.line([[286, y], [315, y - 1]], 1, '#8a8a86'); for (let k = 0; k < 4; k++) { const x = 290 + k * 5 + (k > 1 ? 7 - r * 2 : 0); f.part(ell([x, y - 0.5 * k / 4], 2.6, 3.4, 0, 8), { fill: '#d8ccb0', shade: 0.4, inkW: 0.8, cast: false, hatch: false }); } }
  f.bone('pelvis');
  keyRing(f, [334, 522], 11, [[-0.25, 32, 4.4], [0.05, 38, 5], [0.3, 30, 4]], { drop: 16 });
  badgeOn(f, [312, 514], [316, 540], 9);
  // ---- near arm, first its sleeve under the ledger, then the hand that carries it
  split(f, () => f.part(chain([add(SN, [4, -12]), lerp(SN, EN, 0.45), EN, WN], [30, 58, 60, 52], { bp: [[2, 0.5, 0.3, 0.25]] }), HB(f, { fill: habit })), [['upperarm_n', side(EN, mul(elb(SN, EN, WN), -1), 26)], ['forearm_n', side(EN, elb(SN, EN, WN), 26)]]);
  f.bone('upperarm_n');
  folds(f, [[lp(SN, EN, 0.2, 12), lp(SN, EN, 0.55, 4), lp(SN, EN, 0.85, 14)]], 1.8);
  f.bone('forearm_n');
  folds(f, [[lp(EN, WN, 0.15, 18), lp(EN, WN, 0.5, 22), lp(EN, WN, 0.8, 20)]], 1.8);
  furCuff(lerp(EN, WN, 0.94), Math.atan2(WN[1] - EN[1], WN[0] - EN[0]), 27);
  f.bone('hand_n');
  restHand(f, add(WN, [-2, 0]), -0.12, 30, skin, { sq: 0.7, fw: 1.35, curl: 0.55, shadow: skinS, tex: T(f, 'mottle'), texOp: 0.4, ring: '#7c7c76' }); // under the ledger's spine, fingers curled up round its board
  // ---- the day ledger, open on his near forearm, tilted up to him: the boards, the page block, two pages of entries
  f.bone('ledger');
  const L0 = [334, 448], L1 = [388, 438], L2 = [448, 420], dv = [6, -26]; // near edge: left corner, spine, right corner; dv: up the page
  f.part([[L0[0] - 4, L0[1] + 6, 1], [L1[0], L1[1] + 8, 1], [L2[0] + 4, L2[1] + 4, 1], [L2[0] + 4, L2[1] - 2], [L1[0], L1[1] + 2], [L0[0] - 4, L0[1]]], { fill: '#4a2a1c', shadow: '#1e100a', shade: 0.4, inkW: 1.2, cast: false }); // the boards' edge below
  const pgL = [L0, L1, add(L1, dv), add(L0, add(dv, [-2, 2]))], pgR = [L1, L2, add(L2, add(dv, [2, 2])), add(L1, dv)];
  f.part(pgL.map(q => [q[0], q[1], 1]), { fill: '#e2d8be', shadow: '#a89a78', shade: 0.25, inkW: 1.1, inkHeavy: 1.3, cast: false, hatch: false });
  f.part(pgR.map(q => [q[0], q[1], 1]), { fill: '#e8dec6', shadow: '#a89a78', shade: 0.2, inkW: 1.1, inkHeavy: 1.3, cast: false, hatch: false });
  f.line([L1, add(L1, dv)], 1.4, '#8a7a5a'); // the gutter
  for (let i = 0; i < 6; i++) { const t = 0.16 + i * 0.13;
    f.line([add(lerp(L0, L1, 0.1), mul(dv, t)), add(lerp(L0, L1, 0.9), mul(dv, t))], 0.9, i === 3 ? rubric : '#2a2420', { op: 0.75, dash: i % 2 ? '4 1.5' : '6 2' });
    f.line([add(lerp(L1, L2, 0.08), mul(dv, t)), add(lerp(L1, L2, i === 4 ? 0.5 : 0.9), mul(dv, t))], 0.9, i === 1 ? rubric : '#2a2420', { op: 0.75, dash: i % 2 ? '5 1.5' : '3 2' }); }
  // tally strokes in the margin, the newest still wet
  for (let k = 0; k < 7; k++) { const a = add(lerp(L1, L2, 0.66 + k * 0.035), mul(dv, 0.72)); f.line([a, add(a, [1, 7])], 1.1, k === 6 ? '#141010' : '#3a3028', { op: 0.85 }); }
  f.line([add(lerp(L1, L2, 0.65), mul(dv, 0.82)), add(lerp(L1, L2, 0.84), mul(dv, 0.6))], 1.1, '#3a3028', { op: 0.85 }); // the gate across five
  f.stroke([lerp(L0, L1, 0.6), add(lerp(L0, L1, 0.62), [2, 22]), add(lerp(L0, L1, 0.58), [-2, 40])], 3.2, rubric); // ribbon marker
  f.flat([add(L0, [6, -6]), add(L1, [-4, -4]), add(L1, [-4, -12]), add(L0, [6, -14])], '#1a120a', { op: 0.08 }); // the shadow of his own hand on the page
  // the thumb over the page's near edge, holding it down in the wind
  f.bone('hand_n');
  f.part(limb(add(L0, [10, 14]), add(L0, [24, -2]), 15, 12, { steps: 5 }), SKN(f, skin, { shadow: skinS, inkW: 1.1 }));
  f.flat(ell(add(L0, [23, -1]), 4, 3, -0.6, 8), '#3a3040', { op: 0.85 }); // the ink-stained thumbnail
  // ---- far arm: the forearm raised, fur cuff, the quill held out toward the stock as he counts
  f.bone('forearm_f');
  f.part(chain([lerp(SF, EF, 0.6), EF, WF], [52, 52, 44], { bq: [[1, 0.6, 0.3, 0.25]] }), HB(f, { fill: habitD }));
  folds(f, [[lp(EF, WF, 0.2, -16), lp(EF, WF, 0.6, -18)]], 1.6);
  furCuff(lerp(EF, WF, 0.9), Math.atan2(WF[1] - EF[1], WF[0] - EF[0]), 25);
  f.bone('hand_f');
  penHand(f, add(WF, [2, 0]), [512, 336], 26, skin, { qAng: -2.75, qLen: 2.9, vane: 0.42, qW: 2.2, qCol: '#b8ac94', shadow: skinS, tex: T(f, 'mottle'), texOp: 0.4 });
  // ---- head: glossy tonsure, ruddy round face, double chin; spectacles on his nose; lips moving on the count
  f.bone('head');
  f.part(limb(N, add(HC, [-8, 32]), 56, 52), SKN(f, skin, { shadow: skinS }));
  f.bone('torso');
  f.part([[278, 318], [300, 300], [334, 298], [358, 310], [356, 326], [326, 330], [292, 330]], HB(f, { fill: habitD, k: 0.85 })); // cowl
  f.stroke([[292, 314], [318, 318], [344, 314]], 1.6);
  f.part([[266, 322], [252, 300], [262, 280], [286, 276], [300, 296], [290, 318]], HB(f, { fill: habitD, k: 0.9, cast: false })); // the hood lying back on his shoulders
  folds(f, [[[264, 300], [276, 312]], [[272, 286], [284, 300]]], 1.4);
  f.bone('head');
  const hf0 = frame(HC, hA, H);
  f.part(hf0([[0.3, 0.46], [0.27, 0.6], [0.16, 0.7], [0.0, 0.72], [-0.16, 0.66], [-0.3, 0.5], [-0.26, 0.3], [0.0, 0.42]]), SKN(f, skin, { shadow: '#5e4034', hatch: false, inkW: 1.2, inkHeavy: 1.6 }));
  f.line(hf0([[0.24, 0.62], [0.1, 0.68], [-0.06, 0.66]]), 1, mix(skin, '#000', 0.45), { op: 0.5 });
  const hf = B.head(f, HC, H, hA, {
    skin, jaw: 1.34, chin: 0.0, nose: 0.98, hook: -0.25, mouth: 'set', squint: 0.5, browDown: 0.08, lips: true, faceShade: 0.75, jawShade: 0.3, faceHatch: false, glint: true,
    hairCol: '#6a5a4a', browCol: '#5a4a3a', browW: 0.04,
    hairBack: [[-0.3, -0.34], [-0.45, -0.16], [-0.47, 0.08], [-0.4, 0.24], [-0.3, 0.16]],
    hair: [[-0.44, 0.16], [-0.47, -0.1], [-0.42, -0.3], [-0.3, -0.37], [-0.16, -0.37], [-0.15, -0.31], [-0.26, -0.22], [-0.3, -0.08], [-0.3, 0.1], [-0.36, 0.2]],
  });
  f.line(hf([[0.08, 0.5], [0.2, 0.53], [0.29, 0.49]]), 1.1, mix(skin, '#000', 0.5), { op: 0.6 });
  f.flat(hf(ell([0.14, 0.12], 0.12, 0.09, 0.2, 12)), mix(skin, '#fff', 0.25), { op: 0.25 });
  f.flat(hf(ell([0.12, 0.12], 0.1, 0.07, 0, 10)), '#c0504a', { op: 0.36 }); // cheeks red with the cold
  f.flat(hf(ell([0.36, 0.1], 0.06, 0.045, 0, 8)), '#c0504a', { op: 0.42 }); // and the nose
  f.line(hf([[0.17, -0.02], [0.2, 0.02]]), 0.9, INK, { op: 0.5 });
  f.line(hf([[0.06, -0.18], [0.12, -0.21], [0.18, -0.19]]), 0.9, INK, { op: 0.5 }); // a counting frown
  f.part(hf([[-0.3, -0.34], [-0.12, -0.39], [0.08, -0.41], [0.28, -0.36], [0.29, -0.3], [0.2, -0.32], [0.1, -0.29], [0.0, -0.32], [-0.12, -0.3], [-0.24, -0.26]]), { fill: '#6a5a4a', tex: T(f, 'mottle'), texOp: 0.4, inkW: 0.9, inkHeavy: 0.8, cast: false, shade: 0.3 });
  KK.glow(f, hf([[-0.06, -0.49]])[0], H * 0.14, H * 0.05, '#ffe8c8', 0.55); // the crown catching the door's light
  f.line(hf([[-0.36, -0.36], [-0.44, -0.16], [-0.44, 0.06]]), 1.6, '#b8c8e8', { op: 0.55 }); // and the moon on the back of the head
  // spectacles on his nose: two iron-rimmed rounds riveted at the bridge, the cord running back to the cowl
  const l1 = hf([[0.15, -0.04]])[0], l2 = hf([[0.32, -0.045]])[0];
  ring(f, l1, 7.5, 7, 1.7, '#2a2622', { ang: hA }); ring(f, l2, 3.8, 6.4, 1.5, '#2a2622', { ang: hA });
  f.flat(ell(l1, 6.4, 6, hA, 12), '#f0e8d8', { op: 0.2 }); f.line([add(l1, [-4, -4]), add(l1, [0, -6])], 1, '#fff', { op: 0.7 });
  f.line([add(l1, rot([7.5, 0], hA)), add(l2, rot([-3.8, -1], hA))], 1.6, '#2a2622');
  f.line([add(l1, rot([-7.5, 0], hA)), hf([[-0.12, 0.02]])[0], [302, 316]], 0.9, '#2a2018', { op: 0.8 });
  // breath in the cold, from the moving lips
  breath(f, hf([[0.4, 0.27]])[0], [1, -0.05]);
  return f;
}

// ------------------------------------------------------------------ MOTHER HILD, THE SMITH, in the yard
// Her own figure (dirAC2.js smith: the hammer on her shoulder, the tongs holding a bar still glowing from the fire, the
// apron, the keys), redrawn in the yard's light: the forge mouth beside her warm on the side she faces, the moon cool
// on her back, her breath in the cold.
function hildYard(room = false) {
  const D = require('../dirAC2'), h = Object.values(D).flat().find(q => q && q.key === 'smith');
  Fig.forceOpts = room ? { light: [0.7, -0.55], keyTint: '#ffb060', shadowTint: '#241414', rim: '#ff9a50', rimDir: [1, -0.3], grimeY: 690 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 690 };
  try { const f = h.build(); if (!room) breath(f, [354, 306], [1, -0.08]); KK.glow(f, [500, 590], 70, 50, '#ff9a40', room ? 0.4 : 0.3); return f; } finally { Fig.forceOpts = null; }
}
// Hild inside her smithy: the same, lit from the forge behind her, mirrored to face back toward it across the anvil
const hildRoom = () => hildYard(true);

// ------------------------------------------------------------------ GODRIC, THE CELLARER, in the yard and in his cellar
// His own figure (worlds/keepers.js godric: the tally post he counts on with his one good finger, the candles hugged to
// his chest, the great ring of keys), relit: in the yard warm from the store's open doors, the moon on his back, breath
// in the cold; in the cellar under the lantern, mirrored to face across to his barrels.
function godricLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'godric');
  Fig.forceOpts = room ? { light: [0.5, -0.85], keyTint: '#ffcf8a', shadowTint: '#22161a', rim: null, grimeY: 640 }
    : { light: [-0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [1, -0.25], grimeY: 640 };
  try { const f = h.build(); if (!room) breath(f, [356, 300], [1, 0.1]); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ SISTER WENNA, THE INFIRMARER, in the yard and the ward
// Her own figure (worlds/keepers.js wenna: leaning her weight on the table on two straight arms, sleeves pinned up, the
// stained apron, the plague mask and the bone saw at her belt), relit: in the yard at the trestle where she sorts the day's
// herbs by her door, warm from the ward's windows, the moon on her back, her breath; in the ward by the brazier's light.
function wennaLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'wenna');
  Fig.forceOpts = room ? { light: [0.55, -0.8], keyTint: '#ffc888', shadowTint: '#221618', rim: '#8fa4d0', rimDir: [-1, -0.3], grimeY: 660 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 660 };
  try { const f = h.build(); if (!room) breath(f, [414, 268], [1, 0.08]); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ THE HOSTELLER, in the yard and in his hall
// His own figure (worlds/keepers.js hosteller: the guest book under his arm, the lantern held out on its ring), relit:
// in the yard at his porch, the moon on his back and his own lantern warm on his front, his breath; in the hall by the hearth.
function hostellerLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'hosteller');
  Fig.forceOpts = room ? { light: [0.55, -0.8], keyTint: '#ffc888', shadowTint: '#221618', rim: '#ff9a50', rimDir: [-1, -0.3], grimeY: 640 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 640 };
  try { const f = h.build(); if (!room) breath(f, [418, 246], [1, 0.05]); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ BROTHER LUCAN, THE ARMARIUS, in the yard and the scriptorium
// His own figure (worlds/keepers.js lucan: stooped over the slanted desk, pen on the Codex, the stopped watch on the
// desk's cupboard), relit: in the yard at the desk he has carried out under the lantern by his door, the lantern warm on
// his face and page, the moon on his back, his breath; inside by the candles of his desk and the iron corona overhead.
function lucanLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'lucan');
  Fig.forceOpts = room ? { light: [0.6, -0.8], keyTint: '#ffcf8a', shadowTint: '#201818', rim: '#8fa4d0', rimDir: [-1, -0.3], grimeY: 690 }
    : { light: [0.65, -0.75], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 690 };
  try { const f = h.build(); if (!room) breath(f, [404, 300], [1, 0.2]); KK.glow(f, [470, 300], 90, 70, '#ffb060', room ? 0.3 : 0.35); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ SISTER IDE, THE SACRISTAN, in the yard and the sacristy
// Her own figure (worlds/keepers.js ide: the relic case under her bare hand, the sanctus bell held silent, the band over
// her eyes, frost on her breath), relit: in the yard at the case she sets out under the pentice by her door for those who
// come to see the Teeth, the votive candles warm below her, the moon cold on her back; inside by the candles on the
// credence and the red of the sanctuary lamp.
function ideLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'ide');
  Fig.forceOpts = room ? { light: [0.6, -0.7], keyTint: '#ffcf9a', shadowTint: '#241820', rim: '#c86a5a', rimDir: [-1, -0.2], grimeY: 720 }
    : { light: [0.6, -0.6], keyTint: '#ffc888', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 720 };
  try { const f = h.build(); KK.glow(f, [440, 560], 110, 80, '#ffb060', room ? 0.22 : 0.3); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ PRIOR ALDRIC, in the yard and the chapter house
// His own figure (worlds/keepers.js aldric: the ledger of the dead under his folded gloved hands, the master keys, the
// lectern with the order's charter beside him), relit: in the yard at the lectern by the chapter house porch, the porch's
// light warm on him, the moon on his back, his breath; inside by the hoop of candles round the column.
function aldricLit(room) {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'aldric');
  Fig.forceOpts = room ? { light: [0.55, -0.8], keyTint: '#ffcf9a', shadowTint: '#1e1a22', rim: '#8fa4d0', rimDir: [-1, -0.3], grimeY: 730 }
    : { light: [0.6, -0.75], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 730 };
  try { const f = h.build(); if (!room) breath(f, [452, 262], [1, 0.05]); return f; } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ THE ABBOT, at his vigil in the church
// His own figure (worlds/keepers.js abbot: kneeling at the rail, seen from behind, the bandaged ear turned to the sealed
// door), relit by the doors: the candles round his knees warm below, the cold light of the sealed door's cracks on his
// back and hood.
function abbotLit() {
  const D = require('./keepers'), h = D.heroes.find(q => q.key === 'abbot');
  Fig.forceOpts = { light: [0.7, -0.5], keyTint: '#ffcf9a', shadowTint: '#1a1e2a', rim: '#9ac8ff', rimDir: [1, -0.6], grimeY: 700 };
  try { return h.build(); } finally { Fig.forceOpts = null; }
}

// ------------------------------------------------------------------ TRAVELLERS AT THE GUESTHOUSE TABLE (seated, side on)
// The ones waiting to be taken on (Cole, 2026-12-05: at the keepers' quality, not cut-outs). Seated on the bench facing
// right toward the board: seat 0.46 m, board 0.76 m (325 px/m: seat y 640, board y 543, the bench at x 300). Bones:
// 'legs' (under the board, drawn before it) and everything else (over it). Variants: the old pilgrim with his
// scallop-shell hat and cup; a hooded traveller, cup in hand; a bearded soldier in a jerkin over mail, forearms on the
// board; a young man asleep, his head down on his folded arms.
function seatedTraveller(v) {
  const f = new Fig(KB(1800 + v * 7, { light: [0.5, -0.85], keyTint: '#ffcf90', shadowTint: '#221618', rim: '#ff9a50', rimDir: [-1, -0.3], grimeY: 2000 }));
  const V = [
    { cloak: '#5a4a32', tunic: '#6a5a44', skin: '#c08a6c', hair: '#c8c4b8', beard: 'full', beardCol: '#d8d4cc', age: true, hat: 'pilgrim', hand: 'cup', H: 90 },
    { cloak: '#3e5034', tunic: '#5a4a3a', skin: '#d0a084', hair: '#3a2a1e', beard: null, hood: true, hand: 'cup', H: 88 },
    { cloak: '#5a2e24', tunic: '#5a3e26', skin: '#b07a5e', hair: '#2a2018', beard: 'short', beardCol: '#2a2018', mail: true, hand: 'flat', H: 94 },
    { cloak: '#3a3e4e', tunic: '#4a4036', skin: '#d8a888', hair: '#8a6a3a', beard: null, sleep: true, H: 88 },
    // brothers at the scriptorium's carrels (interior_scriptorium.js): a black-habited one writing, a grey old one reading
    { cloak: '#2e2c34', tunic: '#2e2c34', skin: '#c89a7c', hair: '#4a3a2a', beard: null, hood: true, hand: 'pen', H: 88 },
    { cloak: '#5e5c56', tunic: '#5e5c56', skin: '#b8866a', hair: '#9a948a', beard: null, age: true, hood: true, hand: 'flat', H: 90 },
  ][v];
  const look = (c, o = {}) => Object.assign({ fill: c, tex: T(f, 'weave'), texOp: 0.5 }, o);
  const sleep = !!V.sleep, SEAT = 640, TOP = 543;
  // ---- legs (under the board): far leg, then near; thigh along the bench, shin down, boot
  f.bone('legs');
  f.joint('legs', [300, 630]);
  for (const [dx, dy, c] of [[-10, -6, mix(V.tunic, '#000', 0.35)], [0, 0, V.tunic]]) {
    const hip = [300 + dx, 628 + dy], knee = [415 + dx, 632 + dy], ank = [420 + dx, 762];
    f.part(chain([hip, knee, ank], [58, 46, 36]), look(c, { tex: T(f, 'mottle') }));
    f.part([[ank[0] - 22, 742], [ank[0] + 20, 744], [ank[0] + 54, 772], [ank[0] + 60, 790, 1], [ank[0] - 26, 790, 1], [ank[0] - 26, 760]], { fill: dx ? '#24180f' : '#3a2818', shade: 0.45, hi: 0.15, inkW: 1.4, inkHeavy: 2.4 });
    f.line([[ank[0] - 20, 752], [ank[0] + 18, 754]], 2, '#14100c', { op: 0.6 }); }
  // ---- the body
  f.bone('body');
  f.joint('body', [300, 620]);
  const bend = V.hand === 'pen' || V.hand === 'flat' && V.hood, lean = sleep ? 60 : bend ? 30 : 8, N = [318 + lean, sleep ? 470 : bend ? 410 : 398], HC = sleep ? [470, 492] : bend ? [368 + lean * 0.3, 366] : [346 + lean * 0.3, 346], hA = sleep ? 1.15 : bend ? 0.42 : 0.12;   // the brothers bent to the page
  const SN = [N[0] - 6, N[1] + 22], SF = [N[0] + 14, N[1] + 14];
  const EN = sleep ? [512, 540] : [372 + lean * 0.3, 520], WN = sleep ? [432, 534] : (V.hand === 'flat' ? [470, 535] : [452, 530]);
  const EF = sleep ? [440, 540] : [390, 510], WF = sleep ? [540, 530] : [478, 526];
  // the far arm behind the body
  f.part(chain([SF, EF, WF], [38, 34, 28]), look(mix(V.cloak, '#000', 0.3)));
  if (!sleep) tableHand(f, add(WF, [4, 10]), 0, 40, mix(V.skin, '#000', 0.2), { thumbNear: false, fw: 1.1, shadow: '#6a3a2e', tex: T(f, 'mottle'), texOp: 0.4 });
  // tunic under the cloak, the cloak over the shoulders and down the back to the bench, spreading
  const torso = [[N[0] - 30, N[1] + 6], [N[0] + 28, N[1] + 4], [N[0] + 46, N[1] + 60], [N[0] + 48 - lean * 0.4, 560], [340, 618], [262, 628], [252, 560], [N[0] - 46, N[1] + 70]];
  f.part(torso, look(V.tunic));
  if (V.mail) { f.part([[N[0] + 18, N[1] + 30], [N[0] + 48, N[1] + 60], [N[0] + 46, 560], [N[0] + 20, 556]], { fill: '#5a5e68', tex: T(f, 'mail'), texOp: 0.9, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false }); f.part([[N[0] - 28, N[1] + 8], [N[0] + 26, N[1] + 6], [N[0] + 36, 560], [N[0] - 30, 580]], look('#6a4a2e', { tex: T(f, 'mottle'), texOp: 0.5 })); f.line([[N[0] - 10, N[1] + 30], [N[0] + 4, 560]], 1.6, '#2a1a10'); }
  const cloak = [[N[0] - 36, N[1] - 4], [N[0] + 14, N[1] - 10], [N[0] + 30, N[1] + 20], [N[0] - 6, N[1] + 70], [N[0] - 30, 560], [258, 630], [236, 700], [214, 730, 1], [196, 690], [208, 580], [N[0] - 64, N[1] + 70]];
  f.part(cloak, look(V.cloak));
  folds(f, [[[N[0] - 30, N[1] + 40], [240, 600], [222, 700]], [[N[0] - 10, N[1] + 50], [262, 610]], [[N[0] - 48, N[1] + 70], [214, 640]]], 1.8);
  ropeBelt(f, [256, 584], [N[0] + 46 - lean * 0.4, 578], 9, { sag: 2, knot: 0.7, ends: [[0, 30, 0]] });
  // the near arm over everything: shoulder, sleeve, forearm on the board
  f.part(chain([SN, EN, WN], [44, 40, 32], { bp: [[1, 0.3, 0.15, 0.25]] }), look(mix(V.cloak, '#000', 0.08)));
  folds(f, [[lp(SN, EN, 0.3, 10), lp(SN, EN, 0.75, 6)], [lp(EN, WN, 0.3, 8), lp(EN, WN, 0.7, 8)]], 1.6);
  // ---- the head: hair, face (B.head), beard; hood or hat; or face down on the arms
  const hf = B.head(f, HC, V.H, hA, { skin: V.skin, jaw: 1.1, chin: 0.02, nose: 1.02, mouth: 'set', squint: sleep ? 1 : 0.25, browDown: -0.03, lips: !sleep, faceShade: 0.6, jawShade: 0.3, faceHatch: false, age: V.age,
    beard: V.beard, beardCol: V.beardCol, hairCol: V.hair, browCol: mix(V.hair, '#000', 0.2), browW: 0.04,
    hairBack: [[-0.3, -0.38], [-0.46, -0.16], [-0.48, 0.1], [-0.4, 0.26], [-0.3, 0.16]],
    hair: [[-0.44, 0.16], [-0.48, -0.12], [-0.42, -0.34], [-0.22, -0.48], [0.08, -0.5], [0.26, -0.42], [0.22, -0.34], [0.0, -0.36], [-0.24, -0.24], [-0.3, -0.06], [-0.32, 0.12], [-0.38, 0.2]] });
  if (V.hood) { const hd = hf([[-0.52, 0.42], [-0.58, 0.0], [-0.46, -0.42], [-0.16, -0.62], [0.2, -0.6], [0.4, -0.4], [0.34, -0.32], [0.12, -0.46], [-0.14, -0.46], [-0.3, -0.24], [-0.26, 0.14], [-0.14, 0.52], [-0.36, 0.66]]);
    f.part(hd, look(mix(V.cloak, '#000', 0.06)));
    f.flat(hf([[0.34, -0.32], [0.12, -0.46], [-0.14, -0.44], [0.1, -0.2], [0.32, -0.18]]), '#140c0a', { op: 0.5 });
    f.line(hf([[0.4, -0.4], [0.14, -0.5], [-0.14, -0.48], [-0.3, -0.26]]), 1.8, '#ffc078', { op: 0.6 }); }
  if (V.hat === 'pilgrim') { f.part(hf([[-0.75, -0.3], [-0.2, -0.46], [0.5, -0.4], [0.82, -0.28], [0.6, -0.2], [0.0, -0.28], [-0.6, -0.18]]), look('#4a3a28', { tex: T(f, 'mottle') }));
    f.part(hf([[-0.32, -0.36], [-0.28, -0.7], [0.0, -0.8], [0.26, -0.7], [0.3, -0.38]]), look('#4a3a28', { tex: T(f, 'mottle') }));
    const sc = hf([[0.0, -0.56]])[0]; f.part(ell(sc, 9, 8, 0, 10), { fill: '#e8dcc0', shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false }); for (let k = -2; k <= 2; k++) f.line([add(sc, [k * 3, 6]), add(sc, [k * 2, -5])], 0.8, '#8a7a5a'); }
  if (sleep) { // the folded arms under the head: the far forearm across, the near one over it
    f.part(chain([[452, 528], [540, 524]], [30, 28]), look(mix(V.cloak, '#000', 0.2))); }
  // the hand and what it holds
  if (!sleep) { if (V.hand === 'cup') { const c = add(WN, [28, -2]); f.part([[c[0] - 13, c[1] - 30], [c[0] + 13, c[1] - 30], [c[0] + 11, c[1] + 8, 1], [c[0] - 11, c[1] + 8, 1]], { fill: v ? '#7a6a52' : '#8a8478', shade: 0.45, hi: 0.2, inkW: 1.3, inkHeavy: 2, cast: false }); f.part(ell([c[0], c[1] - 30], 13, 4, 0, 10), { fill: '#3a2414', inkW: 1, inkHeavy: 0, cast: false, hatch: false });
      restHand(f, add(WN, [10, -4]), 0, 30, V.skin, { sq: 0.7, fw: 1.2, curl: 0.7, shadow: '#7a4a3a', tex: T(f, 'mottle'), texOp: 0.4 }); }
    else if (V.hand === 'pen') penHand(f, add(WN, [2, 4]), add(WN, [40, 16]), 22, V.skin, { tips: '#2a2420', shadow: '#7a4a3a', tex: T(f, 'mottle'), texOp: 0.4 });
    else tableHand(f, add(WN, [4, 8]), 0, 42, V.skin, { thumbNear: true, fw: 1.2, shadow: '#7a4a3a', tex: T(f, 'mottle'), texOp: 0.4 }); }
  else f.part(ell([548, 522], 15, 11, 0, 12), SKN(f, V.skin, { shadow: '#7a4a3a' }));
  return f;
}

// ------------------------------------------------------------------ BROTHER FENN AT HIS COUNTER (the Almonry inside)
// The same man indoors, behind the counter that runs across the Almonry: leaning his weight on it, his near hand flat
// on the day ledger, the quill in the other poised over the next line, and his head come up to whoever has just walked
// in, looking at them over his spectacles with the shop-keeper's half smile. Lit by the lantern hanging over the counter
// (warm from above, on the side toward the room), the moon from the side window a cool edge on the other. Drawn facing
// right and mirrored (flip) so he faces the room and the ledger, which lies to his right as the player sees him.
// Bones: everything above the counter's far edge is body (torso, head, upper arms); the forearms and hands lie over the
// counter's top and are drawn over it (interior.js composes body.png clipped at that edge, arms.png over it).
function fennCounter() {
  const f = new Fig(YB(1709, { light: [0.45, -0.9], keyTint: '#ffd49a', shadowTint: '#24161a', rim: '#8fa4d0', rimDir: [-1, -0.2], grimeY: 2000 }));
  const H = 98;
  const habit = '#5c4838', habitD = '#46362a', skin = '#d29a80', skinS = '#8a4a40', fur = '#7a6450', furD = '#3e3226';
  const furCuff = (c, a, r) => {
    const pts = []; for (let i = 0; i < 22; i++) { const t = Math.PI * 2 * i / 22, k = 1 + (f.r() - 0.5) * 0.22; pts.push(add(c, rot([Math.cos(t) * r * 0.5 * k, Math.sin(t) * r * k], a))); }
    f.part(pts, { fill: fur, shadow: furD, tex: T(f, 'mottle'), texOp: 0.6, shade: 0.45, inkW: 1.1, inkHeavy: 1.6 });
    f.flat(ell(add(c, rot([r * 0.1, 0], a)), r * 0.28, r * 0.72, a, 12), furD, { op: 0.55 });
    for (let i = 0; i < 26; i++) { const t = Math.PI * 2 * i / 26, q = add(c, rot([Math.cos(t) * r * 0.5, Math.sin(t) * r], a)), o2 = rot([Math.cos(t) * 1.6, Math.sin(t) * 2.2], a + (f.r() - 0.5) * 0.8); f.line([add(q, mul(o2, -1.2)), add(q, o2)], 1, i % 3 ? mix(fur, '#d8ccb8', 0.25) : furD, { op: 0.6 }); }
  };
  const N = [326, 306], HC = [356, 258], hA = -0.1;   // head lifted from the page to the visitor
  const SN = [266, 344], EN = [292, 470], WN = [368, 500];
  const SF = [380, 336], EF = [404, 452], WF = [476, 468];
  f.joint('torso', [310, 540]).joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  // the habit from the shoulders down past the counter: a barrel of a man leaning forward on his arms
  f.bone('torso');
  const hab = [[318, 300], [348, 304], [374, 318], [396, 352], [410, 404], [416, 462], [414, 540], [404, 620], [226, 620], [216, 540], [214, 470], [220, 404], [232, 356], [258, 318], [290, 304]];
  f.part(hab, HB(f, { fill: habit, texOp: 0.4 }));
  f.stroke([[400, 380], [410, 440], [408, 500]], 2); f.stroke([[238, 370], [228, 430], [226, 500]], 2);
  f.part([[308, 308], [338, 308], [358, 324], [370, 380], [374, 450], [374, 620], [330, 620], [330, 450], [326, 380], [314, 330]], SC(f));
  f.stroke([[356, 390], [364, 440], [360, 500]], 1.6, P.scapL);
  folds(f, [[[250, 420], [262, 470], [268, 520]], [[392, 470], [396, 540]]], 1.6);
  // the purse and keys hang below the counter; only the belt's rope shows above it where his belly leans
  ropeBelt(f, [220, 532], [412, 548], 11, { sag: 3, knot: 0.6, ends: [[-2, 30, -2], [4, 40, 2]] });
  f.line([[304, 314], [308, 344]], 1, '#2a2018'); f.line([[342, 314], [346, 340]], 1, '#2a2018');
  // cowl and the hood lying back on his shoulders
  f.part([[284, 320], [306, 302], [340, 300], [366, 312], [364, 330], [332, 334], [298, 334]], HB(f, { fill: habitD, k: 0.85 }));
  f.stroke([[298, 318], [324, 322], [350, 318]], 1.6);
  // ---- head: glossy tonsure, the ruddy round face, double chin, looking up over the spectacles with a half smile
  f.bone('head');
  f.part(limb(N, add(HC, [-8, 32]), 56, 52), SKN(f, skin, { shadow: '#b07058', hatch: false, shade: 0.25 }));
  const hf0 = frame(HC, hA, H);
  f.part(hf0([[0.3, 0.46], [0.27, 0.56], [0.14, 0.62], [0.0, 0.62], [-0.16, 0.56], [-0.26, 0.4], [0.0, 0.44]]), SKN(f, mix(skin, '#fff0e0', 0.08), { shadow: '#b8785e', hatch: false, shade: 0.2, inkW: 1, inkHeavy: 1.2 }));   // the double chin, lit from above
  f.line(hf0([[0.24, 0.56], [0.1, 0.6], [-0.06, 0.58]]), 1, mix(skin, '#000', 0.4), { op: 0.45 });
  const hf = B.head(f, HC, H, hA, {
    skin, jaw: 1.34, chin: 0.0, nose: 0.98, hook: -0.25, mouth: 'smirk', squint: 0.28, browDown: -0.04, lips: true, faceShade: 0.32, jawShade: 0.18, faceHatch: false, glint: true, age: true,
    hairCol: '#6a5a4a', browCol: '#5a4a3a', browW: 0.04,
    hairBack: [[-0.3, -0.34], [-0.45, -0.16], [-0.47, 0.08], [-0.4, 0.24], [-0.3, 0.16]],
    hair: [[-0.44, 0.16], [-0.47, -0.1], [-0.42, -0.3], [-0.3, -0.37], [-0.16, -0.37], [-0.15, -0.31], [-0.26, -0.22], [-0.3, -0.08], [-0.3, 0.1], [-0.36, 0.2]],
  });
  f.line(hf([[0.2, 0.22], [0.26, 0.25], [0.31, 0.235]]), 1, mix(skin, '#000', 0.5), { op: 0.55 });   // the smile's crease
  f.flat(hf(ell([0.14, 0.12], 0.12, 0.09, 0.2, 12)), mix(skin, '#fff', 0.25), { op: 0.25 });
  f.flat(hf(ell([0.12, 0.14], 0.1, 0.07, 0, 10)), '#c0504a', { op: 0.3 });
  f.flat(hf(ell([0.36, 0.1], 0.06, 0.045, 0, 8)), '#c0504a', { op: 0.34 });
  f.line(hf([[0.06, -0.22], [0.12, -0.25], [0.19, -0.23]]), 0.9, INK, { op: 0.45 });   // brows up: who's this, then
  f.part(hf([[-0.3, -0.34], [-0.12, -0.39], [0.08, -0.41], [0.28, -0.36], [0.29, -0.3], [0.2, -0.32], [0.1, -0.29], [0.0, -0.32], [-0.12, -0.3], [-0.24, -0.26]]), { fill: '#6a5a4a', tex: T(f, 'mottle'), texOp: 0.4, inkW: 0.9, inkHeavy: 0.8, cast: false, shade: 0.3 });
  KK.glow(f, hf([[-0.02, -0.5]])[0], H * 0.16, H * 0.06, '#ffe0b0', 0.6);   // the lantern on his crown
  // spectacles low on the nose, so he looks over them
  const l1 = hf([[0.15, 0.03]])[0], l2 = hf([[0.32, 0.025]])[0];
  ring(f, l1, 7.5, 6.4, 1.7, '#2a2622', { ang: hA }); ring(f, l2, 3.8, 5.8, 1.5, '#2a2622', { ang: hA });
  f.flat(ell(l1, 6.4, 5.4, hA, 12), '#f0e8d8', { op: 0.2 }); f.line([add(l1, [-4, -3]), add(l1, [0, -5])], 1, '#fff', { op: 0.7 });
  f.line([add(l1, rot([7.5, 0], hA)), add(l2, rot([-3.8, -1], hA))], 1.6, '#2a2622');
  f.line([add(l1, rot([-7.5, 0], hA)), hf([[-0.12, 0.06]])[0], [306, 318]], 0.9, '#2a2018', { op: 0.8 });
  // ---- the arms, each one sleeve from the shoulder to the fur cuff: down the side to the elbow on the counter's top,
  // then the forearm laid along it toward the room; creases where the sleeve bunches at the bend
  const arm = (S, E2, Wr, ws, fill, k) => {
    f.part(chain([S, lerp(S, E2, 0.5), E2, lerp(E2, Wr, 0.5), Wr], ws, { bp: [[1, 0.9, 0.18, 0.3]] }), HB(f, { fill }));
    f.part(ell(add(E2, [-4, 4]), ws[2] * 0.5, ws[2] * 0.42, 0.3, 14), HB(f, { fill: mix(fill, '#000', 0.08), cast: false, inkW: 0, inkHeavy: 0 }));   // the elbow's round under the cloth
    folds(f, [[lp(S, E2, 0.3, k * 10), lp(S, E2, 0.75, k * 6)], [lp(E2, Wr, 0.15, k * 14), lp(E2, Wr, 0.5, k * 16), lp(E2, Wr, 0.85, k * 14)]], 1.8);
    for (let n = 0; n < 3; n++) f.stroke([add(E2, rot([-18, 0], -0.9 + n * 0.5)), add(E2, rot([-4, 0], -0.9 + n * 0.5))], 2, INK);   // bunching at the bend
  };
  f.bone('arm_f');
  arm(add(SF, [-6, -8]), EF, WF, [34, 54, 58, 50, 44], habitD, -1);
  furCuff(lerp(EF, WF, 0.92), Math.atan2(WF[1] - EF[1], WF[0] - EF[0]), 24);
  f.bone('hand_f');
  penHand(f, add(WF, [2, 0]), [516, 488], 26, skin, { qAng: -2.2, qLen: 2.7, vane: 0.42, qW: 2.2, qCol: '#b8ac94', shadow: skinS, tex: T(f, 'mottle'), texOp: 0.4 });
  f.bone('arm_n');
  arm(add(SN, [4, -12]), EN, WN, [32, 60, 64, 56, 48], habit, 1);
  furCuff(lerp(EN, WN, 0.94), Math.atan2(WN[1] - EN[1], WN[0] - EN[0]), 27);
  f.bone('hand_n');
  tableHand(f, add(WN, [6, 2]), 0.05, 62, skin, { fw: 1.35, thumbTip: '#3a3040', shadow: skinS, tex: T(f, 'mottle'), texOp: 0.4 });
  return f;
}

module.exports = {
  heroes: [
    { key: 'fenn', name: 'Brother Fenn, the Almoner (yard)', tier: 'human', w: W, h: H_, build: fennYard },
    { key: 'hild', name: 'Mother Hild, the Smith (yard)', tier: 'human', w: W, h: H_, build: hildYard },
    { key: 'hild_room', name: 'Mother Hild in her smithy', tier: 'human', w: W, h: H_, build: hildRoom, flip: true },
    { key: 'godric', name: 'Godric, the Cellarer (yard)', tier: 'human', w: W, h: H_, build: () => godricLit(false) },
    { key: 'godric_room', name: 'Godric in his cellar', tier: 'human', w: W, h: H_, build: () => godricLit(true), flip: true },
    { key: 'wenna', name: 'Sister Wenna, the Infirmarer (yard)', tier: 'human', w: W, h: H_, build: () => wennaLit(false) },
    { key: 'wenna_room', name: 'Sister Wenna in her ward', tier: 'human', w: W, h: H_, build: () => wennaLit(true) },
    { key: 'hosteller', name: 'The Hosteller (yard)', tier: 'human', w: W, h: H_, build: () => hostellerLit(false) },
    { key: 'hosteller_room', name: 'The Hosteller in his hall', tier: 'human', w: W, h: H_, build: () => hostellerLit(true), flip: true },
    ...[0, 1, 2, 3, 4, 5].map(v => ({ key: 'traveller' + v, name: v > 3 ? 'A brother at his carrel' : 'A traveller at the guesthouse table', tier: 'human', w: W, h: H_, build: () => seatedTraveller(v) })),
    { key: 'lucan', name: 'Brother Lucan, the Armarius (yard)', tier: 'human', w: W, h: H_, build: () => lucanLit(false) },
    { key: 'lucan_room', name: 'Brother Lucan in the scriptorium', tier: 'human', w: W, h: H_, build: () => lucanLit(true) },
    { key: 'ide', name: 'Sister Ide, the Sacristan (yard)', tier: 'human', w: W, h: H_, build: () => ideLit(false) },
    { key: 'ide_room', name: 'Sister Ide in the sacristy', tier: 'human', w: W, h: H_, build: () => ideLit(true) },
    { key: 'aldric', name: 'Prior Aldric (yard)', tier: 'human', w: W, h: H_, build: () => aldricLit(false) },
    { key: 'aldric_room', name: 'Prior Aldric in the chapter house', tier: 'human', w: W, h: H_, build: () => aldricLit(true) },
    { key: 'abbot_room', name: 'The Abbot at his vigil in the church', tier: 'human', w: W, h: H_, build: abbotLit },
    { key: 'fenn_counter', name: 'Brother Fenn at his counter (the Almonry inside)', tier: 'human', w: W, h: H_, build: fennCounter, flip: true },
  ],
};
