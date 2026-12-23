// World IV, the Pit Boy, redrawn 2026-12-23. "He carried ore up the stairs on his back from the age of seven. He is still seven."
// One big shape first: a sack of brimstone as long as he is, lying down the slope of his back, and a small boy folded under it,
// one hand on his knee, the other over his shoulder on the sack's twisted neck, looking up from under it. The ore is alight in the
// holes: what it touched, shoulder and nape, is burnt to char. A man's shirt cut down, a man's breeches cut off and roped in.
// Bones, parents and canvas as before (sack on the torso).
'use strict';
const N = require('./kit_pits2');
const D3 = require('./kit_flesh3');
const FX = require('./kit_foefix');
const { G, F3, K, E, B, INK, T, T2, V2, cloth, clipDraw, face, neck, crop, digit, plate, cord, split, side, SUL, CHAR, SKIN, flesh, add, sub, lerp, rot, mix, ell, norm } = N;
const GY = 790;
function pitBoy() {
  const f = N.fig(425), sk = Object.assign({}, SKIN, { skin: '#bf9d82', light: '#e6caa8' }), fl = flesh({ c: '#bb997e' }), flF = flesh({ d: '#523a36', l: '#a88a72' }); flF.c = '#8f7260';
  const PV = [258, 616], NK = [370, 566], HC = [414, 596], H = 88, hA = 0.16;
  const SN = [340, 588], EN = [362, 652], WN = [352, 700], SF = [366, 566], EF = [430, 540], WF = [414, 482];
  const HN = [268, 632], KN = [346, 704], AN = [322, 768], HF = [246, 628], KF = [242, 706], AF = [186, 764];
  f.joint('pelvis', PV).joint('torso', [272, 604], 'pelvis').joint('head', NK, 'torso').joint('sack', [312, 540], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  const shirt = V2.dye('#7d7462', { d: '#453d34', dd: '#26201c', l: '#b8ad92' }), br = V2.dye('#5a4c3c', { d: '#33291f', dd: '#1a1410', l: '#8f7c60' }), brF = V2.dye('#43382d', { d: '#271f19', dd: '#130e0b', l: '#6a5b48' }), jute = V2.dye('#7a6644', { d: '#443622', dd: '#231a10', l: '#b69c6a' });

  f.bone('root'); N.shadow(f, 262, GY - 4, 150, 9); N.strew(f, 380, 470, GY - 2, 7); N.strew(f, 70, 150, GY - 2, 5);
  // ---- the far leg, thrust back, the heel off the ground
  F3.limb2(f, HF, KF, AF, [34, 32, 25, 27, 15], flF, ['thigh_f', 'shin_f'], { leg: true });
  f.bone('foot_f'); B.bareFoot(f, [AF[0], 768], 1, 36, flF.c, { shadow: flF.d, tex: T(f, 'mottle') });
  { const hem = lerp(KF, AF, 0.3); G.leg(f, HF, KF, hem, [46, 42, 36], brF, ['thigh_f', 'shin_f'], { slump: false }); f.bone('shin_f'); const v = norm(sub(AF, KF)), n = [-v[1], v[0]], X = (a, b) => add(hem, [v[0] * a + n[0] * b, v[1] * a + n[1] * b]); cloth(f, [X(-9, -19), X(4, -20, 1), X(10, -11), X(3, -4), X(12, 3), X(5, 10), X(11, 18), X(-4, 20), X(-10, 10), X(-8, -6)], brF, { look: { maxShade: 5 } }); }
  // ---- the trunk: a man's shirt hacked short. The back is flat under the load, the cloth hangs plumb from chest and belly
  split(f, () => cloth(f, [[384, 548], [396, 566], [392, 590], [380, 610], [370, 634], [364, 658], [356, 678, 1], [346, 664], [336, 684, 1], [326, 666], [314, 678, 1], [302, 658], [288, 662], [264, 652], [240, 646], [226, 628], [228, 604], [246, 584], [290, 564], [340, 548]], shirt, { look: { maxShade: 14 } }, h => {
    h.dark([[220, 560], [400, 520], [400, 566], [340, 580], [270, 604], [224, 630]], 0.55); h.F([[372, 580], [362, 620], [354, 676]], 12, { open: 1 }); h.F([[346, 578], [340, 620], [336, 682]], 12, { open: 1, op: 0.9 }); h.F([[318, 584], [314, 624], [314, 676]], 11, { open: 1, op: 0.9 }); h.F([[288, 594], [290, 624], [298, 656]], 10, { open: 1, op: 0.8 }); h.F([[256, 610], [272, 632], [296, 644]], 9, { grow: 0, op: 0.8 });
    h.lit([[376, 588], [388, 582], [380, 612], [368, 640], [362, 634]], 0.34); h.lit([[330, 600], [336, 598], [330, 640], [324, 640]], 0.26); for (let i = 0; i < 40; i++) f.flat(ell([240 + f.r() * 150, 580 + f.r() * 90], 1 + f.r() * 3.6, 0.8 + f.r() * 2, f.r(), 6), i % 4 ? '#2a221c' : SUL.d, { op: 0.4 }); }), [['torso', side([274, 606], [1, 0.1])], ['pelvis', side([274, 606], [-1, -0.1])]]);
  // ---- hips, near leg: breeches roped at the waist, cut off below the knee
  F3.limb2(f, HN, KN, AN, [38, 36, 28, 31, 17], fl, ['thigh_n', 'shin_n'], { leg: true });
  f.bone('foot_n'); B.bareFoot(f, AN, 1, 40, mix(fl.c, '#5a4436', 0.2), { shadow: fl.d, tex: T(f, 'mottle') });
  f.bone('foot_n'); for (const l of [[[318, 786], [326, 782], [332, 785]], [[336, 788], [343, 783]]]) f.line(l, 1.4, '#5a2c22', { op: 0.9 });
  f.bone('pelvis'); cloth(f, [[226, 612], [240, 598], [262, 594], [284, 600], [296, 622], [296, 650], [280, 668], [252, 672], [230, 658], [220, 636]], br, { look: { maxShade: 10 } }, h => { h.F([[240, 606], [250, 636], [278, 660]], 10, { op: 0.8 }); h.F([[226, 640], [246, 654], [272, 662]], 8, { grow: 0, op: 0.8 }); h.dark([[216, 620], [236, 640], [262, 672], [220, 680]], 0.5); });
  { const hem = lerp(KN, AN, 0.36); G.leg(f, HN, KN, hem, [54, 48, 42], br, ['thigh_n', 'shin_n'], { slump: false }); f.bone('shin_n'); const v = norm(sub(AN, KN)), n = [-v[1], v[0]], X = (a, b, c) => [...add(hem, [v[0] * a + n[0] * b, v[1] * a + n[1] * b]), c]; cloth(f, [X(-10, -21), X(4, -23), X(12, -14, 1), X(3, -7), X(14, 1, 1), X(5, 8), X(12, 16, 1), X(1, 23), X(-10, 21), X(-7, 4)], br, { look: { maxShade: 6 } }, h => { h.F([X(-8, -8), X(2, -10), X(10, -13)], 6); h.F([X(-8, 8), X(2, 4), X(11, 2)], 6); }); T2.patch(f, lerp(HN, KN, 0.62), 0.74, 24, 22, '#74624a', {}); }
  cord(f, [[232, 598], [250, 606], [272, 606], [292, 598]], 4.4, '#97804e', { knot: [274, 607], bone: 'pelvis' });
  { f.bone('pelvis'); f.line([[276, 608], [282, 622], [284, 632]], 3.2, INK); f.line([[276, 608], [282, 622], [284, 632]], 1.4, '#97804e'); f.part([[277, 631], [291, 629], [293, 650], [279, 652]].map(q => [...q, 1]), { fill: '#8a6c42', light: '#d8b47c', shade: 0.38, tex: T(f, 'wood'), texOp: 0.5, inkW: 1.3, inkHeavy: 2.2 }); for (const y of [636, 640, 644, 648]) f.line([[279.5, y], [285, y - 0.8]], 1.5, '#24170e'); }   // the count token: four notches

  // ---- the head: big for the body, a cropped scalp, the lids nearly shut against the smoke
  // he is about seven: a great round forehead over everything, the eyes halfway down the skull and too large, a button of a nose, all cheek, hardly a chin. No line of age anywhere,
  // only soot. (Not the kit's face: that one is a man's however it is squeezed.)
  f.bone('head'); const v = Object.assign({}, sk, { gaunt: 0, age: 0, lid: 0.4, browCol: '#4a382a' });
  neck(f, [366, 572], [HC[0] - 4, HC[1] - 4], H, hA, Object.assign({}, v, { gaunt: 0.1 }), 25);
  f.raw(`<g transform="translate(${HC[0]} ${HC[1]}) rotate(9) scale(1.08 0.98) rotate(-9) translate(${-HC[0]} ${-HC[1]})">`);
  const hf = E.frame(HC, hA, H), k = H / 98, FL = (q, c, op = 1) => f.flat(hf(q), c, { op }), LN = (q, w, c = INK, op = 1) => f.line(hf(q), w * k, c, { op }), ST = (q, w, c = INK, op = 1) => f.stroke(hf(q), w * k, c, { op });
  { const fc = [[-0.46, 0.06], [-0.5, -0.16], [-0.4, -0.42], [-0.16, -0.56], [0.1, -0.55], [0.27, -0.45], [0.345, -0.3], [0.35, -0.16], [0.318, -0.05], [0.3, 0.02], [0.315, 0.1], [0.31, 0.17], [0.292, 0.205], [0.3, 0.25], [0.284, 0.29], [0.282, 0.335], [0.24, 0.375], [0.16, 0.385], [0.06, 0.36], [-0.06, 0.3], [-0.16, 0.2], [-0.28, 0.16]], P = hf(fc);
    const dp = f.part(P, { fill: fl.c, light: fl.l, shadow: fl.d, shade: 0, hi: 0, tex: T(f, 'mottle'), texOp: 0.12, inkW: 0, inkHeavy: 0 });
    clipDraw(f, dp, () => { FL([[0.02, -0.6], [0.04, -0.3], [0.0, -0.08], [-0.02, 0.06], [0.05, 0.17], [0.1, 0.27], [0.18, 0.35], [0.26, 0.4], [-0.6, 0.6], [-0.7, -0.6]], fl.d, 0.62); FL([[-0.16, -0.6], [-0.16, -0.2], [-0.14, 0.06], [-0.04, 0.2], [0.05, 0.31], [0.14, 0.4], [-0.6, 0.6], [-0.7, -0.6]], fl.dd, 0.36);
      FL([[0.1, 0.12], [0.18, 0.095], [0.25, 0.12], [0.26, 0.18], [0.2, 0.22], [0.12, 0.2]], fl.l, 0.62); FL([[0.12, -0.36], [0.24, -0.38], [0.31, -0.28], [0.31, -0.17], [0.2, -0.16], [0.12, -0.24]], fl.l, 0.5); FL([[0.17, 0.33], [0.24, 0.32], [0.25, 0.355], [0.19, 0.365]], fl.l, 0.5);
      FL([[0.09, 0.13], [0.2, 0.13], [0.24, 0.19], [0.17, 0.225], [0.1, 0.2]], '#b4604e', 0.3); for (let i = 0; i < 34; i++) FL(ell([0.0 + f.r() * 0.3, -0.2 + f.r() * 0.55], 0.004 + f.r() * 0.012, 0.004 + f.r() * 0.008, 0, 5), '#2a201c', 0.4); });
    LN(fc.slice(6, 10), 1.9); LN(fc.slice(12, 17), 1.9); LN(fc.slice(15), 2.9);
    // the eyes: big and dark under heavy lids, looking up at whoever is in the way; red-rimmed from the fume
    FL([[0.05, 0.03], [0.08, -0.06], [0.17, -0.085], [0.25, -0.045], [0.262, 0.03], [0.2, 0.085], [0.1, 0.085]], '#5a3630', 0.5); const eb = [[0.072, 0.026], [0.108, -0.026], [0.165, -0.04], [0.222, -0.022], [0.246, 0.024], [0.2, 0.056], [0.122, 0.056]]; FL(eb, '#b3a58c'); clipDraw(f, N.smooth(hf(eb), true), () => { FL(ell([0.178, 0.006], 0.047, 0.05, 0, 14), '#2a1c12'); FL(ell([0.178, 0.008], 0.037, 0.04, 0, 12), '#5c4420'); FL(ell([0.18, 0.004], 0.02, 0.022, 0, 10), '#0a0706'); FL([[0.05, -0.06], [0.26, -0.06], [0.25, 0.0], [0.165, -0.018], [0.08, 0.012]], '#1c1210', 0.5); }); FL(ell([0.194, -0.012], 0.009, 0.009, 0, 7), '#fff6e0');
    FL([[0.06, 0.02], [0.09, -0.052], [0.165, -0.072], [0.236, -0.046], [0.252, 0.014], [0.222, -0.02], [0.165, -0.036], [0.108, -0.022]], mix(fl.c, fl.d, 0.45)); ST([[0.056, 0.03], [0.108, -0.026], [0.165, -0.042], [0.222, -0.022], [0.256, 0.022]], 3.6); LN([[0.08, 0.034], [0.122, 0.06], [0.2, 0.06], [0.24, 0.032]], 1.6, '#8a3f34'); LN([[0.09, 0.09], [0.14, 0.108], [0.2, 0.102]], 1.2, '#4a2c2a', 0.5);
    FL([[0.29, -0.02], [0.32, -0.035], [0.325, 0.02], [0.3, 0.04]], '#c9bca2'); FL(ell([0.314, 0.004], 0.014, 0.03, 0, 9), '#2a1c12'); ST([[0.284, -0.014], [0.304, -0.042], [0.335, -0.034]], 2.8);
    ST([[0.07, -0.115], [0.14, -0.155], [0.225, -0.165]], 3, '#4a382a', 0.85); ST([[0.292, -0.155], [0.33, -0.135]], 2.6, '#4a382a', 0.85);   // brows up at the middle
    // nose: a button; mouth: small, open a little, the lower lip split
    FL([[0.262, 0.09], [0.3, 0.05], [0.345, 0.085], [0.366, 0.12], [0.352, 0.15], [0.31, 0.16], [0.268, 0.146]], fl.c); FL([[0.262, 0.12], [0.31, 0.135], [0.35, 0.14], [0.312, 0.16], [0.268, 0.148]], fl.d, 0.75); FL([[0.32, 0.075], [0.346, 0.1], [0.342, 0.118], [0.32, 0.105]], fl.l, 0.8); LN([[0.305, 0.03], [0.342, 0.08], [0.367, 0.12], [0.352, 0.15], [0.318, 0.16]], 1.8); LN([[0.272, 0.1], [0.258, 0.128], [0.274, 0.15], [0.296, 0.15]], 1.3, INK, 0.8); FL(ell([0.312, 0.15], 0.014, 0.007, 0.1, 7), '#1c0e0c');
    FL([[0.2, 0.248], [0.25, 0.226], [0.292, 0.222], [0.306, 0.238], [0.296, 0.262], [0.286, 0.29], [0.24, 0.292]], '#a0605a'); FL([[0.212, 0.248], [0.26, 0.238], [0.3, 0.24], [0.288, 0.26], [0.245, 0.263]], '#2c1410'); FL([[0.262, 0.239], [0.284, 0.238], [0.282, 0.25], [0.264, 0.251]], '#cfc2a0'); LN([[0.19, 0.25], [0.25, 0.232], [0.3, 0.234]], 1.5); LN([[0.228, 0.3], [0.262, 0.31], [0.286, 0.3]], 1.2, INK, 0.6); LN([[0.262, 0.268], [0.264, 0.288]], 1.2, '#4a1c18'); }
  N.ear(f, hf, v, k * 1.25);
  N.locks(f, hf, [[0.3, -0.4], [0.2, -0.5], [0.02, -0.57], [-0.2, -0.56], [-0.38, -0.42], [-0.46, -0.16]], [[0.335, -0.2], [0.25, -0.16], [0.1, -0.16], [-0.08, -0.12], [-0.24, 0.02], [-0.38, 0.22]], 26, '#4e3a28', { k, w: 0.075, jit: 0.45, curl: 0.16, cross: 0.12, ink: [[0.33, -0.34], [0.26, -0.46], [0.1, -0.56], [-0.1, -0.6], [-0.32, -0.53], [-0.46, -0.34], [-0.5, -0.1], [-0.44, 0.12]] });
  N.locks(f, hf, [[0.02, -0.55], [-0.16, -0.58], [-0.34, -0.46]], [[-0.02, -0.72], [-0.22, -0.72], [-0.46, -0.56]], 6, '#4e3a28', { k, w: 0.07, jit: 0.4, curl: 0.3, ground: false });
  // soot rubbed in, a clean run down it from the eye, brimstone dried at nostril and lip
  FL([[-0.16, 0.04], [0.02, 0.08], [0.09, 0.2], [0.1, 0.3], [0.04, 0.33], [-0.06, 0.27], [-0.12, 0.16]], '#2a201c', 0.22); FL([[0.12, -0.3], [0.25, -0.3], [0.27, -0.22], [0.14, -0.22]], '#2a201c', 0.26); ST([[0.14, 0.075], [0.15, 0.14], [0.135, 0.22], [0.14, 0.27]], 2.6, fl.l, 0.85);
  ST([[0.312, 0.165], [0.312, 0.2], [0.304, 0.22]], 2.6, SUL.c, 0.8); for (const [x, y, z] of [[0.314, 0.176, 1.4], [0.206, 0.262, 1.3]]) N.lump(f, ...hf([[x, y]])[0], z, 0, SUL); f.raw('</g>');

  // ---- the sack: gathered at the neck, bellied with lumps, the far end heavy and drooping past his hips
  f.bone('sack');
  const SK = [[398, 500], [386, 480], [366, 466], [346, 446], [320, 440], [298, 424], [266, 424], [240, 408], [208, 416], [180, 408], [152, 424], [126, 432], [108, 458], [90, 484], [90, 520], [80, 552], [90, 588], [104, 618], [118, 634], [136, 626], [160, 608], [192, 608], [226, 594], [264, 588], [304, 572], [340, 564], [374, 546], [396, 524]];
  cloth(f, SK, jute, { look: { tex: T(f, 'weave'), texOp: 0.8, maxShade: 34, inkHeavy: 4.4 } }, h => {
    h.dark([[70, 560], [130, 584], [200, 572], [280, 552], [350, 528], [400, 506], [400, 590], [240, 630], [90, 660]], 0.5);
    // the lumps inside: each a lit cap and a shade that turns round it, no two alike, big at the bottom of the sack
    const push = (x, y, r, a, q = 1) => { const X = (u, w) => add([x, y], rot([u * r, w * r * q], a)); f.flat([X(-0.5, -0.4), X(-0.1, -0.84), [...X(0.5, -0.86), 1], X(0.94, -0.3), [...X(0.42, -0.12), 1], X(0.0, -0.3)], jute.l, { op: 0.4 }); f.flat([X(-0.98, 0.06), [...X(-0.62, 0.56), 1], X(0.02, 0.7), [...X(0.7, 0.42), 1], X(0.98, -0.12), X(1.08, 0.36), X(0.5, 1.02), X(-0.4, 1.0), X(-1.06, 0.5)], jute.dd, { op: 0.46 }); f.stroke([X(-0.86, 0.24), X(-0.56, 0.62), X(0.06, 0.76)], 2.2, INK, { op: 0.45 }); };
    push(134, 556, 40, 0.5, 0.9); push(122, 474, 22, 0.2); push(182, 450, 34, -0.2, 0.8); push(196, 552, 24, 0.1); push(250, 446, 19, 0.3); push(290, 474, 33, -0.15, 0.72); push(262, 536, 30, 0.2, 0.8); push(106, 600, 15, 0.4); push(340, 486, 15, 0.1); push(330, 536, 13, -0.3); push(222, 500, 14, 0.6);
    // cloth pulled tight from the neck and between the lumps
    for (const [l, w] of [[[[396, 508], [350, 490], [300, 486], [250, 474]], 11], [[[394, 498], [352, 470], [310, 452]], 9], [[[390, 520], [340, 540], [280, 548], [210, 560]], 10], [[[152, 428], [150, 480], [146, 540]], 9], [[[206, 420], [208, 470], [204, 540]], 8], [[[100, 480], [140, 510], [152, 560]], 8], [[[90, 590], [120, 570], [150, 590]], 8]]) h.F(l, w, { op: 0.65, grow: 0.3 });
    f.line([[116, 462], [150, 440], [186, 424], [232, 420], [276, 436], [320, 450]], 1.3, jute.dd, { op: 0.8, dash: '5 3' });   // the seam, resewn
    for (let i = 0; i < 60; i++) f.flat(ell([100 + f.r() * 280, 440 + f.r() * 150], 1 + f.r() * 4, 1 + f.r() * 2, f.r() * 3, 6), i % 2 ? SUL.c : '#1c140c', { op: 0.32 }); });
  // where the ore has worn through: long rips along the weave, the lumps shouldering out of them, some of them alight
  const rip = (P, ore) => { f.flat(P.map(q => q), '#170d09', { stroke: INK, sw: 2 }); for (const l of ore) N.lump(f, ...l); for (let i = 0; i < P.length; i++) { const q = P[i], z = P[(i + 1) % P.length], m = lerp(q, z, 0.3 + f.r() * 0.4), d = norm(sub(z, q)); if (f.r() < 0.75) f.line([m, add(m, [d[1] * -4 + (f.r() - 0.5) * 6, d[0] * 4 + (f.r() - 0.5) * 6])], 1.3, jute.l, { op: 0.85 }); } };
  rip([[372, 512, 1], [350, 520], [338, 530, 1], [318, 534], [300, 548, 1], [276, 556], [262, 568, 1], [284, 572], [306, 564, 1], [322, 562], [346, 552, 1], [360, 536], [380, 526, 1]], [[284, 562, 9, 0.8], [302, 554, 11, 1, SUL], [324, 548, 13, 1], [346, 536, 11, 0.9, SUL], [364, 524, 8, 0.8]]);
  rip([[100, 484, 1], [112, 500], [108, 516, 1], [122, 530], [120, 548, 1], [108, 536], [98, 520, 1], [92, 502]], [[104, 502, 8, 0, SUL], [112, 520, 10, 0.9], [116, 538, 6, 0.7]]);
  N.druse(f, [196, 410], -1.6, 22, 5); N.druse(f, [84, 566], 3.0, 15, 4);
  // the neck of the sack, wrung and tied, its mouth a ruff above the fist
  cloth(f, [[388, 492], [400, 482], [412, 466], [416, 446], [428, 430, 1], [436, 442], [448, 436, 1], [448, 452], [460, 456, 1], [446, 470], [430, 484], [416, 500], [404, 512], [394, 508]], jute, { look: { maxShade: 8, texOp: 0.6 } }, h => { h.F([[398, 502], [416, 476], [430, 440]], 7, { grow: 0 }); h.F([[406, 506], [426, 482], [446, 448]], 7, { grow: 0 }); h.F([[394, 494], [410, 472], [420, 450]], 6, { grow: 0 }); });
  for (const o of [0, 5]) { const l = [[396 + o, 486 - o], [406 + o, 494 - o], [412 + o, 504 - o]]; f.line(l, 4.4, INK); f.line(l, 2.2, '#a08a5a'); }

  // ---- the shoulder the load rides on: a leather pad burnt through, the skin under it charred
  f.bone('torso'); { const rg = [[398, 548], [404, 562], [392, 578], [372, 592], [350, 606], [328, 606], [314, 594], [316, 576], [336, 560], [366, 546]]; f.part([[402, 542], [410, 560], [398, 580], [376, 598], [352, 612], [326, 614], [306, 600], [308, 576], [330, 556], [366, 540]], { fill: '#4a3424', light: '#8a6a46', shade: 0.4, maxShade: 7, tex: T(f, 'mottle'), texOp: 0.5, inkW: 1.5, inkHeavy: 3 }); N.sear(f, rg, [[396, 556], [366, 566], [336, 584], [322, 592]], { size: 10, reach: 13 }); f.stitches([[404, 562], [392, 580], [372, 596], [350, 608], [328, 609], [313, 598]], '#b0905e', 0.9); }
  // ---- the far arm, back over his shoulder to the neck of the sack
  F3.limb2(f, SF, EF, WF, [30, 28, 21, 23, 14], flF, ['upperarm_f', 'forearm_f'], {});
  f.bone('upperarm_f'); cloth(f, [[352, 558], [370, 548], [392, 540], [410, 536, 1], [406, 546], [414, 552, 1], [404, 560], [396, 566], [376, 578], [358, 578]], V2.dye(shirt.d), { look: { maxShade: 6 } }, h => h.F([[366, 554], [384, 556], [402, 550]], 6));
  f.bone('hand_f'); B.grip(f, [410, 480], EF, Math.atan2(-34, 30), 18, mix(fl.c, '#6a4a40', 0.16), { shadow: fl.d, tex: T(f, 'mottle'), texOp: 0.4, maxBend: 60, quiet: true });

  // ---- the near arm, propped on his knee; the shoulder's char runs down into it and stops where the sleeve was
  FX.limbR(f, SN, EN, WN, [30, 26, 20, 21, 13.5], fl, ['upperarm_n', 'forearm_n'], {});
  f.bone('upperarm_n'); N.sear(f, [[326, 582], [346, 574], [360, 586], [364, 606], [368, 628], [360, 634], [356, 622], [350, 632], [342, 616], [332, 606]], [[340, 584], [350, 604], [356, 620]], { size: 8, reach: 9, hot: 0.95 });
  cloth(f, [[322, 578], [338, 568], [356, 572], [368, 588], [372, 606], [376, 618, 1], [366, 612], [362, 624, 1], [354, 612], [346, 622, 1], [342, 606], [330, 602]], shirt, { look: { maxShade: 7 } }, h => { h.F([[336, 574], [348, 592], [362, 618]], 8, { open: 1 }); h.lit([[346, 576], [358, 582], [366, 600], [356, 598]], 0.34); f.flat([[326, 574], [342, 570], [346, 586], [336, 598], [324, 594]], '#1c120e', { op: 0.6 }); });
  // the hand set on the knee to hold him up: heel of it on top, fingers down over the cap, thumb inside
  f.bone('hand_n'); f.flat([[334, 708], [350, 700], [376, 712], [382, 738], [366, 744], [348, 728]], '#140c08', { op: 0.5 }); D3.hand(f, [352, 700], 0.96, 47, fl, { view: 'back', fl: 1, spread: 0.12, curls: [0.3, 0.26, 0.3, 0.4], cdir: 1, thumb: [-0.75, 0.3], nailC: '#6a4a38' });
  // the near knee swollen: skin tight and shining through the torn cloth
  f.bone('shin_n'); for (const [x, y, r] of [[334, 716, 4.2], [328, 726, 3.2], [339, 729, 2.6]]) N.blister(f, x, y, r);
  f.bone('sack'); N.smoke(f, [322, 532], 120, 14, 2); G.aura(f, [324, 548], 56, 0.34); G.aura(f, [112, 520], 26, 0.26);
  return f;
}
const HOTc = '#d97a24';
module.exports = { heroes: [{ key: 'pit_boy', name: 'Pit Boy', tier: 'small', w: 600, h: 820, flip: true, build: pitBoy }] };
