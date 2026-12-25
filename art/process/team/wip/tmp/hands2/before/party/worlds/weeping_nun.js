// World I, the Weeping Nun, redrawn (2026-12-22, to art/process/GRADING.md).
// "She weeps for the drowned. Her tears close their wounds." An infirmary sister, thin under wet wool: the habit is not a
// tube, it lies on her where the water has stuck it (back, hip, the eased far knee, the calf) and falls free where nothing
// holds it. Over it the infirmary's linen apron, with every height the water stood at printed on it in rust and salt.
//   Sides: she faces screen-right, her breast turned toward us; the near arm is her right. Head bowed deep, the back
//   rounding into it. Weight on the near leg, the far knee eased and carrying the apron. Near hand over the far one at the
//   waist, the far fingers folded back over it, the beads looped through; the tears fall from the chin and the tip of the
//   nose plumb on to those hands, run through the fingers and down the linen.
//   At the near hip, from the apron's tape: shears, a rolled bandage, a lint pouch.
//   The void took a slit out of the back of the skirt (worlds/unmade.js).
// Same bones and nearly the same pivots as before (world_I_c.js), so the caster motions play unchanged.
'use strict';
const D = require('./kit_drowned2');
const { K, E, INK, split, side, clip, curve, barrel, band, cel, blush, fold, crease, drop, weep, barnacles, mussel, weed, lock, FLESH, flesh, livid, vein, finger, bareFoot, wetGround } = D;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm, lp, Fig } = E;
const Q2 = require('./kit_foe2');

function weepingNun() {
  const f = new Fig(K.base(126, { light: [0.6, -0.8], shadowTint: '#141826', mud: '#16222a', grimeY: 740, wobble: 1.4 }));
  const BLK = '#282b35', BL = '#6c768c', LIN = '#b9b5a2';
  const HB = (o = {}) => Object.assign({ fill: BLK, shadow: '#0c0e16', light: BL, shade: 0.24, maxShade: 13, tex: 'weave126', texOp: 0.4, inkHeavy: 3.4, hi: 0.05 }, o);
  const LN = (o = {}) => Object.assign({ fill: LIN, shadow: '#565a68', light: '#dedac8', shade: 0.24, maxShade: 11, tex: 'weave126', texOp: 0.35, inkHeavy: 3 }, o);
  const SK = (o = {}) => flesh(f, Object.assign({ fill: '#b4b8b4', light: '#e2e5da' }, o));
  const B = (p, w, o) => fold(f, p, w, BLK, Object.assign({ l: BL, d: '#0b0d15', lit: 1.25 }, o)), W = (p, w, o) => fold(f, p, w, LIN, o);
  const P = [270, 474], T = [262, 430], N = [302, 320], SN = [262, 332], EN = [248, 414], WN = [306, 434], SF = [318, 352], EF = [340, 408], WF = [344, 438];
  const HN = [252, 478], KN = [256, 622], AN = [246, 752], HF = [292, 470], KF = [326, 612], AF = [326, 752];
  const HC = [331, 288], hA = 0.56, H = 90, hF = frame(HC, hA, H), h = p => hF([p])[0];
  f.joint('pelvis', P).joint('torso', T, 'pelvis').joint('head', N, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('veil', h([-0.35, -0.3]), 'head').joint('skirt', [266, 456], 'pelvis').joint('rosary', [341, 462], 'hand_n').joint('tears', h([0.2, 0.0]), 'head');

  f.bone('root'); wetGround(f, [262, 790], 176, 12, 0.55);
  // ---- her feet, bare, under the hem (she gave her shoes away); the legs above them are only for a skirt that swings
  bareFoot(f, [342, 700], [344, 752], 27, ['shin_f', 'foot_f'], SK({ fill: '#8d93a0' }), { s: 0.8 });
  bareFoot(f, [250, 700], AN, 28, ['shin_n', 'foot_n'], SK({ fill: '#7d8392' }), { s: 0.82, outer: true });

  // ---- far arm: a dark sleeve past the breast, and the far hand, cupped under the near one
  f.bone('upperarm_f'); f.part([[306, 342], [326, 346], [340, 370], [350, 396], [352, 418], [336, 426], [318, 412], [308, 380]], HB({ fill: '#20242f' }));
  f.bone('forearm_f'); { const d = f.part([[330, 396], [346, 396], [356, 414], [360, 432], [354, 446], [340, 462], [326, 456], [322, 424]], HB({ fill: '#20242f' })); clip(f, d, () => B([[336, 402], [346, 424], [340, 456]], 9)); }
  const HANDS = [336, 442];

  // ---- the habit: one garment from the nape to the wet ground, shared at the waist between trunk and skirt
  const GW = [[288, 318], [262, 324], [238, 346], [223, 380], [221, 416], [229, 446], [217, 476], [207, 512], [209, 552], [218, 598], [217, 648], [205, 700], [184, 744], [154, 776], [130, 790, 1], [172, 795], [206, 789], [232, 795], [258, 789], [284, 794], [308, 787], [334, 792], [358, 786], [380, 791, 1],
    [369, 758], [361, 716], [358, 672], [357, 634], [350, 606], [337, 574], [320, 538], [307, 506], [302, 480], [298, 458], [306, 438], [319, 410], [328, 382], [328, 358], [318, 338], [304, 322]];
  split(f, () => {
    const d = f.part(GW, HB({ maxShade: 18, inkHeavy: 4 }));
    clip(f, d, () => {
      cel(f, [[200, 480], [226, 470], [236, 520], [236, 590], [242, 650], [232, 720], [206, 800], [120, 800], [180, 720], [196, 620]], '#07080f', 0.6, 0.4);                 // the back, turned from the light
      cel(f, [[232, 330], [250, 356], [244, 400], [246, 440], [226, 440], [210, 400]], '#07080f', 0.55, 0.4);
      cel(f, [[300, 336], [318, 356], [318, 384], [304, 414], [292, 436], [286, 420], [298, 390], [302, 360]], BL, 0.34, 0);                                                    // the breastbone and the small breast under it
      cel(f, [[262, 492], [282, 508], [300, 548], [322, 590], [332, 616], [318, 624], [296, 590], [272, 546]], BL, 0.3, 0);                                                       // the far thigh, slick under the wool
      cel(f, [[240, 486], [254, 500], [258, 560], [262, 616], [254, 626], [244, 590], [236, 530]], BL, 0.34, 0); cel(f, [[246, 640], [258, 652], [258, 700], [250, 742], [242, 700]], BL, 0.28, 0); // near hip, thigh and shin
      B([[240, 452], [232, 492], [236, 546]], 12); B([[262, 458], [256, 484], [262, 516]], 9, { op: 0.8 }); B([[284, 462], [282, 484], [290, 508]], 8, { op: 0.8 });
      B([[222, 520], [246, 560], [262, 612]], 13, { op: 0.8 }); B([[220, 580], [240, 612], [262, 630]], 12); B([[214, 640], [236, 652], [262, 646]], 10, { op: 0.8 });                 // stuck to the back of the thigh, dragged at the knee
      B([[230, 640], [222, 700], [186, 784]], 22, { open: 1 }); B([[262, 650], [250, 716], [226, 792]], 20, { open: 1 }); B([[280, 640], [280, 716], [266, 792]], 18, { open: 1 }); B([[212, 690], [190, 740], [154, 784]], 15, { open: 1 }); B([[312, 690], [308, 740], [300, 790]], 16, { open: 1 }); B([[344, 690], [346, 740], [352, 788]], 14, { open: 1 });
      B([[238, 380], [262, 402], [292, 408]], 11, { op: 0.9 }); B([[234, 408], [256, 430], [290, 434]], 10, { op: 0.9 }); B([[316, 376], [302, 400], [286, 416]], 9, { op: 0.8 });
      // the wet climbing out of the hem: darker, with its salt line
      f.flat([[110, 770], [170, 752], [206, 762], [240, 750], [276, 760], [312, 748], [346, 756], [390, 744], [390, 810], [110, 810]], '#0a1118', { op: 0.5 }); f.stroke(curve([[150, 774], [180, 752], [208, 760], [240, 749], [276, 758], [312, 746], [346, 754], [366, 748]], 4), 2.6, '#8d97a0', { op: 0.4 });
      for (const e of [[[158, 782], [178, 774], [198, 780]], [[222, 784], [240, 776], [256, 780]], [[286, 782], [300, 774], [316, 778]], [[332, 780], [346, 772], [362, 778]]]) crease(f, e, 2.8, 0.7);
    });
  }, [['skirt', side([266, 424], [0, 1])], ['torso', side([266, 462], [0, -1])]]);
  f.bone('skirt'); D.unmade(f, [228, 676], 5, 15, 0.16);
  mussel(f, [176, 776], -0.4, 0.9); mussel(f, [188, 780], 0.2, 0.7); barnacles(f, [[206, 772, 4.6], [213, 776, 3.8], [199, 778, 3.6]]);

  // ---- the infirmary apron: tied at the waist, stretched over the eased knee, hanging plumb from it
  { const AP = [[262, 464], [282, 468], [303, 462], [309, 484], [313, 506], [326, 538], [343, 574], [357, 606], [364, 634], [366, 672], [370, 712, 1], [362, 706], [355, 716], [346, 708], [340, 728, 1], [334, 712], [322, 708], [312, 718], [303, 732, 1], [297, 716], [286, 710], [276, 716, 1], [276, 676], [272, 620], [264, 560], [259, 508]];
    f.flat(AP.map(p => add(p, [-6, 4])), '#05060b', { op: 0.45 }); const d = f.part(AP, LN());
    clip(f, d, () => {
      cel(f, [[250, 460], [274, 468], [276, 530], [290, 590], [300, 640], [298, 740], [262, 740], [262, 600]], '#4a4e5e', 0.5, 0.6); cel(f, [[298, 480], [308, 510], [334, 562], [350, 604], [346, 620], [324, 600], [304, 556], [294, 510]], '#efecdc', 0.5, 0);
      W([[276, 474], [284, 520], [310, 566]], 10, { op: 0.9 }); W([[296, 470], [300, 500], [312, 530]], 7, { op: 0.8 }); W([[272, 520], [292, 576], [336, 612]], 12); W([[278, 590], [306, 622], [348, 626]], 11); W([[284, 628], [310, 646], [350, 640]], 8, { op: 0.8 });
      W([[340, 640], [338, 680], [342, 724]], 13, { open: 1 }); W([[316, 648], [310, 690], [304, 728]], 14, { open: 1 }); W([[356, 634], [358, 676], [362, 712]], 9, { open: 1 }); W([[292, 640], [288, 684], [284, 716]], 11, { open: 1 });
      // tide lines, one above another, each a rust edge with the linen bleached under it; the wet from her hands running down
      for (const [y, a, o] of [[540, 5, 0.5], [618, 7, 0.6], [668, 5, 0.75], [694, 4, 0.8]]) { const l = curve([[250, y + 4], [270, y - a], [290, y + a * 0.6], [312, y - a * 0.5], [336, y + a * 0.7], [354, y - a], [376, y + 2]], 5); f.stroke(l, 3.4, '#7b5836', { op: o }); f.line(l.map(p => add(p, [0, -2])), 1, '#4f3522', { op: o * 0.7 }); f.stroke(l.map(p => add(p, [0, 5])), 5, '#e8e4d2', { op: o * 0.4 }); }
      f.flat([[240, 690], [290, 698], [340, 694], [380, 690], [380, 750], [240, 750]], '#3c4a4a', { op: 0.36 });
      f.flat([[316, 470], [334, 470], [338, 540], [350, 600], [352, 660], [344, 700], [338, 650], [332, 600], [322, 556], [312, 520]], '#39465a', { op: 0.42 });
      f.flat([[284, 548], [298, 540], [312, 552], [320, 572], [314, 586], [306, 574], [300, 590], [294, 570], [286, 566]], '#6b3a2a', { op: 0.4 }); for (const [x, y, l] of [[292, 556, 22], [299, 552, 30], [307, 560, 24]]) f.stroke([[x, y], [x + 4, y + l * 0.5], [x + 5, y + l]], 3.4, '#4a221a', { op: 0.42 });   // fingers wiped there once
    });
    f.line(curve([[280, 708], [288, 702], [298, 707], [306, 718], [314, 709], [324, 700], [334, 703], [341, 716], [348, 700], [356, 706], [364, 698]], 3), 0.9, '#5a5648', { op: 0.6, dash: '3 2.6' });
    // the tape: round the waist, its bow at the back with the ends hanging wet
    const tp = curve([[228, 448], [244, 458], [268, 464], [290, 463], [301, 456]], 5); f.line(tp, 9.4, INK); f.line(tp, 6.4, '#a9a48f'); f.line(tp.map(p => add(p, [0, -1.6])), 1.4, '#e6e2d0', { op: 0.75 }); f.line(tp.map(p => add(p, [0, 2.2])), 1.4, '#55586a', { op: 0.7 });
    for (const [pts, w] of [[[[232, 450], [218, 476], [214, 510], [208, 546]], 7], [[[234, 451], [230, 478], [232, 504], [228, 526]], 6.4]]) { const c = curve(pts, 5), b = band(c, c.map((_, i) => w * (0.7 + 0.3 * i / c.length))); f.part(b, LN({ fill: '#9d9886', maxShade: 3, inkW: 1.2, inkHeavy: 2, cast: false })); f.line(c.map(p => add(p, [1, 0])), 0.9, '#5d5a50', { op: 0.7 }); }
    f.part([[222, 440], [232, 438], [240, 448], [238, 458], [228, 460], [219, 452]], LN({ inkW: 1.3, inkHeavy: 2.2, cast: false })); crease(f, [[223, 446], [231, 449], [238, 455]], 2);
    // from the tape at her hip: shears on a cord, a rolled bandage in a loop, a lint pouch
    f.line([[258, 463], [258, 478], [257, 492]], 2.6, INK); f.line([[258, 463], [258, 478], [257, 492]], 1.2, '#a08f68');
    const sh = frame([257, 494], 0.06, 1), IR = (o = {}) => Object.assign({ fill: '#7a7e82', shadow: '#262a32', light: '#c9ced0', shade: 0.42, maxShade: 3, inkW: 1.2, inkHeavy: 1.9, cast: false, hatch: false }, o);
    for (const s of [-1, 1]) { const o = []; for (let i = 0; i < 13; i++) { const a = 0.3 + i / 12 * 5.7; o.push([s * 6.4 + Math.sin(a) * 5 * s, 6 - Math.cos(a) * 7.4]); } f.line(sh(o), 4.4, INK); f.line(sh(o), 2.2, '#8d9192'); }
    f.part(sh([[-4, 13], [1, 14], [4.6, 22], [5, 40], [2, 58, 1], [0, 40], [-2, 24]]), IR()); f.part(sh([[4, 13], [-1, 14], [-4.6, 22], [-4, 40], [-1, 56, 1], [1, 38], [2, 22]]), IR({ fill: '#686c72' })); f.rivet(sh([[0, 19]])[0], 1.8, '#a4a294'); f.flat(sh([[-3, 30], [3, 28], [3, 36], [-2, 38]]), '#8a4a26', { op: 0.55 });
    f.part([[232, 462], [252, 466], [253, 490], [247, 500], [234, 497], [229, 484]], { fill: '#4d3a2b', shadow: '#17100d', light: '#8b6c50', shade: 0.42, maxShade: 6, tex: 'mottle126', texOp: 0.4, inkW: 1.3, inkHeavy: 2.4 }); f.part([[231, 462], [252, 466], [252, 480], [241, 484], [230, 477]], { fill: '#5a4533', shadow: '#1d1410', light: '#9c7b5c', shade: 0.4, maxShade: 4, inkW: 1.2, inkHeavy: 2, cast: false }); f.flat([[238, 484], [244, 484], [243, 489], [239, 489]], '#a9a08a', { stroke: INK, sw: 1 });
    f.part([[242, 494], [252, 500], [250, 506], [240, 500]], LN({ inkW: 1, inkHeavy: 1.6, cast: false })); }

  // ---- head: the linen first (throat, breast, cheeks), the face in it, the bandeau over the brow
  f.bone('head');
  { const g = [...[[288, 322], [276, 340], [276, 362], [286, 380], [302, 390], [318, 386, 1], [324, 372], [330, 354]], h([0.34, 0.56]), h([0.1, 0.5]), h([-0.2, 0.2])]; const d = f.part(g, LN({ fill: '#aaa693' }));
    clip(f, d, () => { cel(f, [[270, 320], [292, 334], [300, 360], [298, 394], [262, 390]], '#4a4e5e', 0.55, 0.6); W([h([-0.1, 0.4]), [298, 344], [304, 376]], 9); W([h([0.16, 0.52]), [312, 350], [314, 378]], 8); W([h([-0.16, 0.24]), [286, 334], [288, 362]], 8); W([[288, 356], [304, 362], [322, 356]], 7, { op: 0.8 });
      for (const y of [366, 376]) f.stroke(curve([[272, y - 6], [288, y], [304, y + 5], [326, y - 1]], 4), 2.6, '#7b5836', { op: 0.6 }); }); }
  const wim = hF([[0.41, -0.25], [0.34, -0.4], [0.14, -0.5], [-0.12, -0.5], [-0.34, -0.36], [-0.42, -0.08], [-0.36, 0.22], [-0.2, 0.44], [0.02, 0.58], [0.24, 0.62], [0.38, 0.57], [0.395, 0.48], [0.3, 0.4], [0.2, 0.2], [0.2, -0.1]]), dw = f.part(wim, LN());
  clip(f, dw, () => { cel(f, hF([[-0.5, -0.2], [-0.24, -0.2], [-0.2, 0.1], [-0.08, 0.34], [0.1, 0.5], [0.4, 0.54], [0.4, 0.7], [-0.5, 0.7]]), '#4a4e5e', 0.5, 0.6); W(hF([[0.1, -0.48], [-0.12, -0.3], [-0.2, 0.0]]), 7); W(hF([[-0.3, 0.0], [-0.16, 0.26], [0.04, 0.46]]), 9); W(hF([[-0.36, -0.16], [-0.3, 0.1], [-0.16, 0.36]]), 7); W(hF([[-0.02, 0.36], [0.12, 0.5], [0.34, 0.53]]), 8); f.stroke(curve(hF([[-0.3, 0.3], [-0.08, 0.5], [0.2, 0.585], [0.38, 0.54]]), 4), 2.4, '#7b5836', { op: 0.55 }); });
  const face = [[0.36, -0.24], [0.375, -0.15], [0.345, -0.06], [0.36, 0.01], [0.415, 0.09], [0.432, 0.135], [0.405, 0.168], [0.358, 0.178], [0.362, 0.215], [0.388, 0.245], [0.372, 0.272], [0.386, 0.305], [0.362, 0.335], [0.366, 0.385], [0.352, 0.45], [0.28, 0.495], [0.16, 0.475], [0.03, 0.375], [-0.07, 0.2], [-0.1, 0.0], [-0.06, -0.18], [0.06, -0.27], [0.2, -0.29]];
  const df = f.part(hF(face), SK({ shade: 0.2, maxShade: 8, inkHeavy: 2.4, cast: false }));
  clip(f, df, () => {
    cel(f, hF([[-0.14, -0.3], [0.02, -0.26], [-0.02, -0.02], [0.02, 0.16], [0.12, 0.3], [0.2, 0.42], [0.36, 0.46], [0.3, 0.6], [-0.2, 0.5]]), '#5a5d76', 0.4, 0.4);                      // in the wimple's shade
    cel(f, hF([[0.14, 0.13], [0.24, 0.17], [0.27, 0.28], [0.24, 0.4], [0.14, 0.38], [0.08, 0.24]]), '#4a4d66', 0.5, 0.4);                                                                      // the cheek fallen in under its bone
    cel(f, hF([[0.12, -0.17], [0.26, -0.17], [0.35, -0.12], [0.34, -0.02], [0.24, 0.05], [0.12, 0.04], [0.06, -0.06]]), '#8a7488', 0.5, 0);                                                      // eyes red-raw with it
    cel(f, hF([[0.08, 0.06], [0.2, 0.07], [0.29, 0.1], [0.22, 0.14], [0.1, 0.12]]), '#eef0e4', 0.55, 0); cel(f, hF([[0.12, -0.27], [0.32, -0.26], [0.36, -0.17], [0.2, -0.2]]), '#eef0e4', 0.4, 0);
    f.stroke(hF([[0.3, 0.16], [0.24, 0.21], [0.22, 0.29], [0.235, 0.34]]), 2.6, '#2d2c40', { op: 0.7 });
  });
  f.stroke(hF([[0.35, -0.06], [0.34, 0.04], [0.32, 0.11]]), 2, '#3b3b52', { op: 0.6 }); f.stroke(hF([[0.315, 0.1], [0.295, 0.14], [0.32, 0.168], [0.36, 0.176]]), 2.2, INK, { op: 0.8 }); f.flat(hF([[0.345, 0.158], [0.372, 0.148], [0.395, 0.158], [0.375, 0.17]]), '#17151f');
  f.stroke(hF([[0.39, 0.06], [0.415, 0.11], [0.41, 0.135]]), 2.4, '#f4f5ea', { op: 0.8 });
  f.part(hF([[0.1, -0.07], [0.16, -0.115], [0.25, -0.115], [0.325, -0.065], [0.31, -0.015], [0.22, 0.012], [0.13, -0.005]]), SK({ fill: '#b9abb2', shadow: '#6a6078', light: '#e6dcda', inkW: 0, inkHeavy: 0, cast: false, shade: 0.36, maxShade: 4, hatch: false })); // the lid, swollen shut
  f.stroke(hF([[0.095, -0.045], [0.15, -0.002], [0.23, 0.014], [0.32, -0.02]]), 3, INK); for (const x of [0.17, 0.215, 0.26]) f.line(hF([[x, 0.01], [x + 0.012, 0.036]]), 1.1, INK, { op: 0.8 }); f.stroke(hF([[0.11, -0.085], [0.2, -0.115], [0.3, -0.075]]), 1.7, '#3b3b52', { op: 0.75 }); f.stroke(hF([[0.12, 0.05], [0.2, 0.068], [0.29, 0.045]]), 1.6, '#3b3b52', { op: 0.6 });
  f.stroke(hF([[0.05, -0.13], [0.15, -0.2], [0.26, -0.19], [0.355, -0.15]]), 2.8, '#33343a', { op: 0.9 }); f.stroke(hF([[0.32, -0.2], [0.335, -0.16], [0.325, -0.12]]), 1.7, '#3b3b52', { op: 0.6 });
  f.flat(hF([[0.26, 0.268], [0.32, 0.248], [0.388, 0.245], [0.374, 0.272], [0.32, 0.276]]), '#6f6a86', { op: 0.85 }); f.flat(hF([[0.265, 0.282], [0.32, 0.282], [0.378, 0.28], [0.384, 0.306], [0.34, 0.322], [0.29, 0.306]]), '#8d8ba4', { op: 0.85 }); f.stroke(hF([[0.235, 0.285], [0.28, 0.276], [0.33, 0.28], [0.38, 0.272]]), 2.4, INK); f.stroke(hF([[0.29, 0.345], [0.33, 0.35], [0.362, 0.338]]), 1.7, '#2d2c40', { op: 0.6 }); f.stroke(hF([[0.23, 0.285], [0.222, 0.31], [0.232, 0.33]]), 1.7, '#2d2c40', { op: 0.6 });
  { const bd = f.part(hF([[0.415, -0.26], [0.4, -0.18], [0.24, -0.205], [0.08, -0.19], [-0.05, -0.1], [-0.13, 0.04], [-0.18, -0.02], [-0.12, -0.2], [0.04, -0.33], [0.24, -0.36], [0.38, -0.33]]), LN({ fill: '#c6c2ae', maxShade: 5, inkHeavy: 2.2, cast: false })); clip(f, bd, () => { f.stroke(curve(hF([[0.4, -0.235], [0.24, -0.26], [0.08, -0.245], [-0.08, -0.13]]), 4), 2, '#7b5836', { op: 0.6 }); crease(f, hF([[0.2, -0.36], [0.16, -0.28], [0.17, -0.2]]), 1.8, 0.55); crease(f, hF([[-0.02, -0.28], [0.0, -0.2], [0.04, -0.17]]), 1.8, 0.55); }); }

  // ---- near arm: the shoulder's bone under the wet sleeve, the elbow, the wide cuff turned back for work
  f.bone('upperarm_n');
  { const U = [[276, 320], [256, 322], [239, 338], [230, 366], [227, 396], [230, 420], [242, 434], [262, 434], [276, 420], [281, 390], [284, 356], [284, 332]], d = f.part(U, HB({ maxShade: 9 }));
    clip(f, d, () => { cel(f, [[220, 340], [246, 350], [244, 390], [242, 436], [216, 436]], '#07080f', 0.55, 0.5); cel(f, [[258, 330], [272, 334], [276, 360], [268, 384], [258, 366]], BL, 0.42, 0); B([[280, 372], [262, 392], [234, 392]], 9); B([[280, 394], [262, 412], [236, 412]], 9); B([[270, 330], [256, 350], [248, 380]], 8, { op: 0.8 }); }); }
  f.bone('forearm_n');
  { const skA = [[262, 414], [288, 420], [308, 426], [311, 443], [292, 448], [266, 444]]; const d0 = f.part(skA, SK({ maxShade: 6, inkHeavy: 2.2 })); clip(f, d0, () => { cel(f, [[262, 434], [292, 440], [314, 438], [314, 454], [262, 454]], FLESH.d, 0.5, 0.5); f.line([[290, 426], [302, 430], [314, 432]], 1.1, '#3a3a52', { op: 0.6 }); blush(f, ell([303, 429], 5, 4, 0, 8), '#eef0e4', 0.8, 1.6); });
    const lin = [[292, 408], [298, 424], [296, 446], [292, 474], [284, 498, 1], [274, 480], [278, 446], [280, 418]]; f.part(lin, LN({ fill: '#7c7a78', shade: 0.5, maxShade: 9, inkHeavy: 2.2 }));   // inside of the sleeve
    const S = [[234, 402], [250, 402], [272, 404], [288, 406], [291, 424], [288, 446], [283, 470], [280, 500, 1], [266, 498], [252, 486, 1], [240, 462], [231, 432]], d = f.part(S, HB({ maxShade: 10 }));
    clip(f, d, () => { cel(f, [[226, 420], [248, 436], [262, 470], [272, 504], [226, 504]], '#07080f', 0.55, 0.5); cel(f, [[250, 404], [284, 408], [282, 424], [256, 418]], BL, 0.42, 0); B([[246, 408], [262, 442], [274, 494]], 12, { open: 1 }); B([[262, 410], [276, 438], [282, 470]], 9, { open: 1 }); B([[236, 420], [246, 452], [258, 486]], 9, { open: 1 }); });
    const cf = [[283, 405], [292, 406], [296, 424], [294, 448], [289, 474], [283, 501, 1], [275, 495], [279, 468], [283, 444], [285, 424]], dc = f.part(cf, LN({ maxShade: 5, inkHeavy: 2.4 })); clip(f, dc, () => { crease(f, [[292, 432], [287, 436], [284, 434]], 2, 0.6); crease(f, [[291, 460], [284, 462], [280, 459]], 2, 0.6); f.stroke(curve([[272, 482], [280, 486], [290, 480]], 3), 2.6, '#7b5836', { op: 0.6 }); }); f.line(curve([[284, 408], [285, 430], [281, 460], [277, 488]], 4), 0.9, '#5a5648', { op: 0.7, dash: '3 2.6' }); }

  f.bone('torso'); f.part([[296, 300], [306, 322], [300, 352], [276, 372], [246, 380], [232, 356], [244, 326], [270, 306]], HB({ fill: '#171923', shadow: '#080910', light: '#3a4152', cast: false }));
  // ---- the veil: wet black wool over the linen, stuck to the skull and the hollow of the nape, down over the shoulder
  f.bone('veil');
  { const V = [h([0.46, -0.24]), h([0.47, -0.36]), h([0.34, -0.55]), h([0.08, -0.66]), h([-0.22, -0.62]), h([-0.47, -0.42]), h([-0.58, -0.1]), h([-0.5, 0.2]), [276, 304], [252, 316], [228, 338], [211, 372], [204, 414], [205, 446], [198, 478, 1], [212, 471], [224, 478], [237, 490, 1], [242, 470], [252, 452], [260, 462, 1], [263, 434], [270, 404], [282, 372], [296, 350], h([-0.32, 0.4]), h([-0.355, 0.2]), h([-0.31, 0.0]), h([-0.22, -0.24]), h([-0.02, -0.4]), h([0.22, -0.41])];
    V[0][2] = 1; const d = f.part(V, HB({ fill: '#262a36', maxShade: 15, inkHeavy: 4 }));
    clip(f, d, () => {
      cel(f, hF([[0.36, -0.44], [0.12, -0.56], [-0.14, -0.54], [-0.32, -0.38], [-0.24, -0.34], [-0.04, -0.45], [0.2, -0.46]]), BL, 0.55, 0); cel(f, hF([[0.3, -0.5], [0.1, -0.6], [-0.1, -0.59], [0.08, -0.54]]), '#b9c6d6', 0.5, 0);           // light lying on the wet crown
      cel(f, [[200, 340], [226, 356], [224, 400], [222, 450], [228, 520], [180, 520]], '#07080f', 0.6, 0.5); cel(f, [h([-0.6, 0]), h([-0.42, 0.1]), [286, 318], [262, 330], [246, 316], [270, 296]], '#07080f', 0.6, 0.5);
      cel(f, [[262, 330], [250, 342], [240, 368], [236, 400], [246, 394], [254, 362]], BL, 0.4, 0);
      B([h([-0.3, -0.46]), h([-0.42, -0.16]), h([-0.38, 0.16]), [288, 326]], 11); B([h([-0.1, -0.52]), h([-0.28, -0.3]), h([-0.36, 0.0])], 9, { op: 0.8 }); B([[282, 314], [258, 346], [246, 396], [240, 480]], 13, { open: 1 }); B([[264, 316], [236, 348], [222, 400], [214, 484]], 13, { open: 1 }); B([[290, 342], [270, 378], [258, 424], [256, 466]], 11, { open: 1 });
      f.stroke(curve([[206, 458], [222, 462], [240, 468], [262, 442]], 4), 2.4, '#8d97a0', { op: 0.4 });
    });
    f.line(curve([h([0.45, -0.29]), h([0.24, -0.45]), h([-0.02, -0.44]), h([-0.25, -0.28]), h([-0.345, 0.0]), h([-0.39, 0.2]), h([-0.355, 0.41])], 4), 0.9, '#8d97ac', { op: 0.55, dash: '4 3' });
    for (const p of [[0.02, -0.41], [-0.27, -0.12]]) { const c = h(p); f.line([add(c, [-3, 3]), add(c, [4, -5])], 1.4, '#a9a690'); f.flat(ell(add(c, [4.6, -5.6]), 2, 2, 0, 8), '#c6bd96', { stroke: INK, sw: 1 }); }   // the pins that hold it
    barnacles(f, [[226, 344, 5.6], [236, 335, 4.8], [218, 356, 5], [229, 352, 4]]); drop(f, [198, 488], 1); drop(f, [237, 500], 1); }

  // ---- the hands, wrung: the far one shut and held low, its knuckles toward us and in the shade; the near one laid over it from
  // above, four fingers down across it with dark between them, the thumb along the top
  f.bone('hand_f'); { const HT = { c: '#8f96a6', d: '#565c78', l: '#b9c1cc', dd: '#2c2d44' }; f.part([[338, 440], [356, 440], [360, 454], [350, 464], [336, 458]], SK({ fill: HT.c, maxShade: 5, cast: false, inkHeavy: 2 })); Q2.hangFist(f, [351, 451], 2.72, 23, HT, { flip: true, nail: '#5f6c84' }); }
  f.bone('hand_n'); { const HT = { c: '#b9bdb8', d: '#6c7086', l: '#e8ebe0', dd: '#33344a' }, L = SK({ inkHeavy: 2 });
    [[[330, 445], [337, 456], [335, 468], 8.6], [[337, 441], [346, 452], [345, 466], 9], [[342, 435], [354, 446], [354, 460], 9], [[344, 429], [360, 438], [362, 451], 8.4]].forEach(([a, b, c, w]) => { f.line(curve([a, b, c], 4), w + 4, '#10111a', { op: 0.85 }); finger(f, [a, b, c], w, w * 0.8, L, { nail: 1 }); });
    const bk = [[300, 425], [316, 420], [332, 419], [345, 424], [350, 431], [346, 437], [343, 441], [337, 445], [331, 450], [320, 450], [308, 446], [299, 444]], d = f.part(bk, SK({ fill: HT.c, maxShade: 6, inkHeavy: 2.2 }));
    clip(f, d, () => { cel(f, [[298, 440], [318, 442], [332, 448], [330, 458], [298, 454]], HT.d, 0.55, 0.4); for (const q of [[331, 446], [338, 441], [344, 435], [346, 428]]) { f.stroke([[304, 434], lerp([304, 434], q, 0.6), q], 1.8, HT.l, { op: 0.5 }); f.flat(ell(q, 2.9, 2.2, 0.6, 8), '#eef0e4', { op: 0.5 }); f.line([add(q, [2, -3]), add(q, [3.4, 0]), add(q, [2, 3])], 1, INK, { op: 0.5 }); } for (const q of [[334, 442], [341, 437], [345, 431]]) f.stroke([lerp([306, 434], q, 0.35), q], 2, HT.d, { op: 0.75 }); vein(f, [308, 429], 0.05, 22); });
    finger(f, [[314, 424], [330, 414], [346, 415]], 9, 7, L, { nail: 1 });   // the thumb
    for (const p of [[332, 418], [357, 437]]) { for (const [dx, dy] of [[-8, -5], [-4, -10], [6, -9], [9, -4]]) f.stroke([p, add(p, [dx * 0.6, dy]), add(p, [dx, dy * 0.6])], 1.6, '#cfe4ea', { op: 0.85 }); f.flat(ell(p, 5, 1.8, 0, 9), '#cfe4ea', { op: 0.6 }); } }   // where the tears strike: on the hand, so that they stay with it

  // ---- the beads: boxwood gone black, looped over the fingers, a paternoster bead between tens, a plain bronze cross
  f.bone('rosary');
  { const run = (pts, big) => { const c = curve(pts, 14); let last = null; f.line(c, 1.2, '#2a2118'); c.forEach((p, i) => { if (last && E.len(sub(p, last)) < 7.6) return; last = p; const r = big.includes(i) ? 4.4 : 3.1; f.flat(ell(p, r, r, 0, 10), '#4a2f22', { stroke: INK, sw: 1.2 }); f.flat(ell(add(p, [r * 0.28, -r * 0.32]), r * 0.42, r * 0.34, 0, 7), '#b58a68', { op: 0.9 }); }); };
    run([[335, 466], [324, 490], [320, 520], [327, 548]], [14]); run([[347, 464], [349, 494], [342, 524], [330, 548]], [22]); run([[328, 552], [328, 572]], [0]);
    const x = [328, 578], BR = { fill: '#7a6a42', shadow: '#2a2416', light: '#c9b67e', shade: 0.42, maxShade: 2.4, inkW: 1.2, inkHeavy: 1.9, hatch: false, k: 0.2 };
    f.part([[-3, 0], [3, 0], [3, 11], [12, 11], [12, 17], [3, 17], [3.4, 36], [-3.4, 36], [-3, 17], [-12, 17], [-12, 11], [-3, 11]].map(p => add(x, p)), BR); f.line([[-1, 2], [-1, 34]].map(p => add(x, p)), 1, '#e0d09a', { op: 0.7 }); f.flat([[-8, 12], [-3, 12], [-3, 16], [-9, 16]].map(p => add(x, p)), '#4f7a68', { op: 0.6 }); f.flat([[-3, 26], [2, 25], [2, 33], [-3, 34]].map(p => add(x, p)), '#4f7a68', { op: 0.55 }); }

  // ---- the tears: down the cheek and the nose, off the face, plumb on to her hands, never stopping
  f.bone('tears');
  { const run = (pts, w) => { const c = curve(pts, 7), n = c.length - 1, ws = c.map((_, i) => Math.min(1, (n - i) / 7 + 0.12) * w * (0.7 + 0.3 * Math.sin(i * 1.1) + 0.25 * Math.sin(i * 0.43))); f.flat(band(c, ws.map(v => v + 2)), '#22323e', { op: 0.75 }); f.flat(band(c, ws), '#8fb6c8', { op: 0.92 }); f.flat(band(c.map(p => add(p, [w * 0.14, 0])), ws.map((v, i) => i % 7 < 5 ? v * 0.36 : 0.2)), '#eef8fa', { op: 0.95 }); return c[n]; };
    const a = run([h([0.2, 0.02]), h([0.24, 0.12]), h([0.255, 0.26]), h([0.27, 0.4]), h([0.29, 0.5]), add(h([0.29, 0.5]), [0, 30]), [add(h([0.29, 0.5]), [0, 0])[0], 404]], 3.6), b = run([h([0.31, 0.0]), h([0.36, 0.08]), h([0.425, 0.14]), add(h([0.43, 0.15]), [0, 26]), add(h([0.43, 0.15]), [0, 70]), [h([0.43, 0.15])[0], 418]], 3);
    for (const p of [a, b]) { drop(f, add(p, [0.4, 9]), 1); } }
  return f;
}
module.exports = { weepingNun, heroes: [{ key: 'weeping_nun', w: 600, h: 820, flip: true, build: weepingNun }] };
