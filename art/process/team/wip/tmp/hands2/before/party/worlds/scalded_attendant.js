// World III, the Scalded Attendant, redrawn (2026-12-23, art/process/GRADING.md). "It still brings towels. Its skin comes away on them."
// A bath servant at his work: bent from the hips in the bow he was trained to, elbows in, the folded towel lying across both palms. His
// linen is soaked and sticks to back and thigh. Skin boiled white; it has come off his cheek, off his forearm and both shins in sheets,
// and the last of it lies on the towel.
// Sides: faces right, his right side to us. Palms are up, so his near thumb is toward us, over the towel. Behind to front: far arm and
// hand, far leg, near leg, neck, tunic, skirt, cord and what hangs from it, head, near arm, towel, its loose end, near thumb.
'use strict';
const D = require('./kit_bathsB');
const { V, SK, man, skull, foot, K, KI, E, INK, pal, clip, plane, open, flesh, cloth, leather, tube, limb2, torn, runlet, R, LINEN, BRONZE, HIDE, RED, body, crease, sore, peel, blister, steam, capSleeve, trayHand, hair, rope } = D;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;

function scaldedAttendant() {
  const f = new Fig(K.foeBase(303, { shadowTint: '#3a2030', mud: '#2a221e', grimeY: 760 }));
  const GY = 790, sk = SK.pale(), far = SK.far(), lin = LINEN, linF = pal('#8f877c', { d: '#57504e', dd: '#312c30', l: '#b8b0a2' }), HR = pal('#3d2f28', { d: '#231a18', dd: '#120c0c', l: '#7a6252' });
  const H = 96, HC = [386, 284], hA = 0.3, hf = E.frame(HC, hA, H), h1 = q => hf([q])[0], N = [344, 334], B = q => q.map(z => [z[0] + 0.13 * (480 - z[1]), z[1], z[2]]);   // B: the bow, leaning the trunk over the hips
  const SN = [308, 358], EN = [306, 472], WN = [402, 470], SF = [362, 370], EF = [390, 458], WF = [482, 470], HN = [258, 514], KN = [270, 644], AN = [240, 750], HF = [288, 512], KF = [316, 642], AF = [296, 752];
  f.joint('pelvis', [266, 500]).joint('torso', [269, 480], 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('towel', [440, 462], 'hand_n').joint('towel_end', [424, 474], 'towel').joint('skirt', [268, 482], 'pelvis');
  f.bone('root'); f.flat(ell([290, 789], 128, 10, 0, 20), '#2b2a2e', { op: 0.42 });

  // ================================================================ far arm and legs
  f.bone('hand_f'); trayHand(f, WF, -0.04, 58, far, { part: 'under' });
  limb2(f, SF, EF, WF, [44, 38, 27, 29, 19], far, ['upperarm_f', 'forearm_f']);
  capSleeve(f, SF, EF, 58, 0.62, linF, 'upperarm_f');
  const leg = (z, H0, Kn, A, p, ws) => { f.bone('foot_' + z); foot(f, A, 0.92, p, GY); limb2(f, H0, Kn, A, ws, p, ['thigh_' + z, 'shin_' + z], { leg: true }); };
  leg('f', HF, KF, AF, far, [70, 58, 42, 42, 23]);
  leg('n', HN, KN, AN, sk, [78, 64, 45, 46, 25]);
  f.bone('shin_n'); sore(f, [lp(KN, AN, 0.2, -8), lp(KN, AN, 0.3, -17), lp(KN, AN, 0.52, -14), lp(KN, AN, 0.6, -2), lp(KN, AN, 0.46, 5), lp(KN, AN, 0.3, 2)], sk); peel(f, lp(KN, AN, 0.57, 3), lp(KN, AN, 0.56, -11), 34, sk, { lean: -3 });
  f.bone('shin_f'); sore(f, [lp(KF, AF, 0.12, -6), lp(KF, AF, 0.2, -16), lp(KF, AF, 0.34, -10), lp(KF, AF, 0.3, 2)], far);

  // ================================================================ neck, tunic
  f.bone('torso');
  const chest = B([[318, 316], [296, 334], [300, 378], [340, 392], [366, 372], [362, 342], [346, 322]]); f.part(chest, flesh(f, sk, { inkW: 0, inkHeavy: 0, cast: false, maxShade: 9 })); f.stroke(B([[322, 352], [340, 348], [358, 352]]), 3, sk.dd, { op: 0.6 }); f.stroke(B([[322, 347], [340, 343], [356, 347]]), 2.4, sk.l, { op: 0.7 });
  const t = B([[306, 326], [282, 334], [262, 354], [250, 394], [238, 440], [232, 480], [240, 512], [300, 520], [338, 500], [344, 456], [358, 418], [370, 386], [372, 356], [360, 340], [354, 354], [340, 368], [324, 362], [314, 344]]);
  f.part(t, cloth(f, lin, { maxShade: 24 })); clip(f, t, () => { plane(f, B([[346, 372], [364, 364], [362, 392], [346, 432], [334, 470], [320, 478], [330, 420]]), lin.l, 0.5); plane(f, B([[262, 352], [286, 372], [280, 430], [268, 500], [226, 520], [226, 420]]), lin.d, 0.35);
    // the cloth hangs from two shoulders and is caught at the waist: swags across the breast, drags to the cord
    for (const [q, w] of [[[[318, 352], [326, 384], [352, 396]], 8], [[[308, 362], [312, 410], [342, 432]], 10], [[[296, 380], [296, 430], [320, 474]], 10], [[[270, 372], [262, 430], [262, 484]], 11], [[[334, 416], [324, 452], [322, 488]], 8], [[[282, 440], [282, 466], [290, 490]], 8]]) V.fold(f, B(q), w, lin, { open: true });
    // stuck to his ribs where it is wettest, the skin showing through
    plane(f, B([[302, 388], [330, 398], [334, 430], [314, 452], [298, 430]]), '#c99a90', 0.3); });
  f.line(B([[306, 326], [314, 344], [324, 362], [340, 368], [354, 354], [360, 340]]), 3, lin.l); f.line(B([[304, 330], [312, 348], [323, 366], [340, 372], [357, 358]]), 1.3, lin.dd, { op: 0.8 });
  // ================================================================ skirt of the tunic: over the back hip, stuck to the near thigh, hem wet and torn
  f.bone('skirt');
  { const hem = torn(f, [[212, 604], [240, 616], [268, 614], [300, 622], [334, 606]], 13, [0, 1], { step: 17 }), q = [[236, 476], [226, 512], [216, 560], ...hem, [346, 566], [348, 520], [338, 478]]; f.part(q, cloth(f, lin, { maxShade: 24 }));
    clip(f, q, () => { plane(f, [[262, 500], [288, 498], [304, 540], [306, 596], [280, 606], [268, 560]], lin.l, 0.5); plane(f, [[204, 500], [236, 500], [234, 560], [228, 630], [200, 630]], lin.dd, 0.45); plane(f, [[200, 588], [350, 584], [350, 640], [200, 640]], '#6a5a50', 0.35); plane(f, [[272, 552], [294, 552], [298, 594], [280, 600]], '#c99a90', 0.35);
      for (const [a, w] of [[[[248, 480], [236, 540], [230, 612]], 13], [[[268, 484], [252, 540], [256, 616]], 11], [[[300, 484], [312, 540], [312, 616]], 13], [[[322, 484], [334, 530], [332, 606]], 11], [[[286, 486], [296, 512], [300, 536]], 7]]) V.fold(f, a, w, lin, { open: true, grow: 0.7 }); });
    for (const x of [228, 262, 318]) runlet(f, [[x, 616], [x + 1, 630], [x - 1, 640]], 2, 0.6); }
  // cord, strigil, oil flask
  f.bone('pelvis');
  rope(f, [[234, 478], [256, 488], [286, 491], [316, 487], [340, 476]], 8); rope(f, [[300, 488], [304, 512], [298, 538]], 6, undefined, { fray: true }); f.part(ell([302, 489], 9, 7.5, 0.3, 10), leather(f, pal('#85754f'), { inkW: 1.3, inkHeavy: 2.2 })); f.stroke([[297, 484], [303, 489], [306, 495]], 2, INK, { op: 0.7 });
  { const s = tube([[250, 484], [246, 520], [238, 552], [222, 566], [206, 556]], [8, 9, 11, 11, 6]); f.part(s, leather(f, BRONZE, { inkW: 1.4, inkHeavy: 2.4, castOp: 0.5 })); f.stroke([[248, 500], [243, 532], [232, 553], [218, 560]], 3, BRONZE.l, { op: 0.8 }); f.stroke([[244, 508], [240, 536]], 2, BRONZE.dd, { op: 0.7 });
    f.line([[268, 488], [266, 508], [268, 520]], 2.4, '#4a3524'); const b = [[262, 520], [275, 520], [276, 530], [286, 542], [286, 558], [276, 568], [262, 568], [253, 556], [254, 540], [262, 530]]; f.part(b, leather(f, BRONZE, { inkW: 1.4, inkHeavy: 2.6, castOp: 0.5 })); f.stroke([[279, 540], [280, 552], [274, 561]], 3.4, '#f0d49a', { op: 0.8 }); f.line([[262, 530], [269, 532], [276, 530]], 1.4, INK); }

  // ================================================================ head, lowered
  f.bone('head');
  { const n = tube([[332, 356], h1([-0.16, 0.14])], [50, 42]); f.part(n, flesh(f, sk, { shade: 0.42, maxShade: 14, inkW: 1.5, inkHeavy: 2.6, castOp: 0.3 })); f.stroke([h1([-0.12, 0.26]), [350, 334], [354, 350]], 3, sk.dd, { op: 0.6 }); f.stroke([h1([-0.02, 0.36]), [362, 340], [366, 350]], 2.4, sk.l, { op: 0.6 }); }
  skull(f, HC, hA, H, sk); const T = man(f, HC, hA, H, sk, { nose: 0.35, lid: 0.64, look: [0.5, 0.9], mouth: 'shut', age: 0.3, hollow: 0.55, jaw: 0.25, brow: [-0.235, -0.19], browC: '#4a382e', iris: '#66706a', lip: '#a4605c' }), { FL, LN, ST, P: FP } = T;
  LN([[0.155, 0.275], [0.135, 0.262], [0.13, 0.245]], 1.8);   // the small fixed smile
  // the cheek that came off
  { const q = [[-0.1, 0.0], [0.0, -0.02], [0.1, 0.03], [0.15, 0.11], [0.13, 0.22], [0.08, 0.32], [0.0, 0.35], [-0.06, 0.26], [-0.12, 0.14]]; sore(f, hf(q), sk, { dir: [0.45, 0.9], amp: 2.4, flakes: 3 }); peel(f, h1([-0.03, 0.31]), h1([0.1, 0.32]), 27, sk, { taper: 0.6 }); }
  hair(f, hf, [[0.27, -0.37], [0.22, -0.5], [0.04, -0.57], [-0.2, -0.56], [-0.42, -0.42], [-0.52, -0.16], [-0.5, 0.06], [-0.4, 0.2], [-0.33, 0.12], [-0.27, -0.02], [-0.21, -0.16], [-0.12, -0.26], [0.02, -0.33], [0.1, -0.31], [0.16, -0.36], [0.2, -0.31]], HR, [[[0.2, -0.4], [0.06, -0.5], [-0.14, -0.52]], [[0.1, -0.36], [-0.08, -0.44], [-0.3, -0.42]], [[0.0, -0.33], [-0.18, -0.36], [-0.4, -0.26]], [[-0.12, -0.26], [-0.28, -0.26], [-0.46, -0.1]], [[-0.22, -0.14], [-0.34, -0.12], [-0.47, 0.04]], [[-0.27, 0.0], [-0.36, 0.0], [-0.44, 0.12]]]);
  for (const [a, b] of [[[0.2, -0.34], [0.235, -0.24]], [[0.09, -0.32], [0.1, -0.23]]]) ST([a, lerp(a, b, 0.5), b], 3.6, HR.dd);
  runlet(f, [h1([0.26, -0.22]), h1([0.285, -0.14])], 1.8, 0.7);

  // ================================================================ near arm, towel, hand
  limb2(f, SN, EN, WN, [50, 44, 31, 34, 21], sk, ['upperarm_n', 'forearm_n']);
  f.bone('forearm_n'); sore(f, [lp(EN, WN, 0.2, 6), lp(EN, WN, 0.34, -4), lp(EN, WN, 0.6, -3), lp(EN, WN, 0.72, 5), lp(EN, WN, 0.56, 13), lp(EN, WN, 0.32, 15)], sk); peel(f, lp(EN, WN, 0.27, 15), lp(EN, WN, 0.6, 13), 48, sk, { lean: -4 });
  capSleeve(f, SN, EN, 66, 0.58, lin, 'upperarm_n');
  f.bone('towel');
  { const T1 = lin, tw = pal('#c4b9a4', { d: '#857a6e', dd: '#4e4544', l: '#f4ecda' });
    // folded in three, seen a little from above: the top face, then the three rolled edges toward us; it sags off the fingertips
    const top = [[414, 446], [440, 428], [500, 422], [556, 430], [546, 446], [500, 442], [452, 446]]; f.part(top, cloth(f, tw, { maxShade: 5, inkW: 1.5, inkHeavy: 2.4 })); clip(f, top, () => { plane(f, [[440, 432], [500, 426], [548, 432], [520, 438], [460, 442]], tw.l, 0.7); plane(f, [[470, 426], [500, 422], [530, 428], [522, 444], [486, 442]], '#b8655c', 0.6); });
    for (let i = 2; i >= 0; i--) { const y = 446 + i * 10.5, x0 = 412 + [0, 4, 1][i], x1 = 548 - [0, 7, 3][i], q = tube([[x0, y + 3], [x0 + 40, y + 1], [470, y - 1], [510, y - 1.5], [x1, y + 3]], [11, 12.5, 12.5, 12.5, 10]); f.part(q, cloth(f, tw, { maxShade: 5, inkW: 1.5, inkHeavy: 2.6, castOp: 0.5 })); clip(f, q, () => { plane(f, [[x0, y - 3], [470, y - 6], [x1, y - 3], [x1, y], [470, y - 2.5], [x0, y]], tw.l, 0.7); for (let k = 0; k < 5; k++) { const x = R(f, x0 + 10, x1 - 14); f.stroke([[x, y - 5], [x + 3, y], [x + 1, y + 6]], 2, tw.dd, { op: 0.5 }); } if (i < 2) plane(f, [[478, y - 8], [508, y - 8], [512, y + 8], [484, y + 8]], '#b8655c', 0.5); }); }
    // what came away on it: a sheet of his own skin, stuck flat, one corner run over the edge
    { const s = D.jag(f, [[452, 436], [474, 428], [506, 426], [534, 431], [528, 440], [500, 442], [470, 444]], 3); f.part(s, flesh(f, sk, { fill: mix(sk.c, sk.l, 0.3), inkW: 1, inkHeavy: 1.8, hatch: false, maxShade: 3, cast: false, k: 0.7 })); clip(f, E.smooth(s, true, 0.7), () => { for (const q of [[[460, 437], [482, 432], [510, 435]], [[478, 440], [500, 436], [528, 434]], [[486, 428], [500, 431], [506, 440]]]) { f.stroke(q, 2.4, sk.d, { op: 0.6 }); f.stroke(q.map(z => add(z, [0, -2.2])), 1.8, '#fff6ea', { op: 0.7 }); } }); peel(f, [474, 442], [506, 441], 46, sk, { taper: 0.2, lean: 3, long: 0 }); } }
  f.bone('towel_end');
  { const tw = pal('#c4b9a4', { d: '#857a6e', dd: '#4e4544', l: '#f4ecda' }), q = [[404, 470], [440, 472], [444, 520], [441, 566], [446, 598], ...torn(f, [[446, 606], [424, 610], [402, 606]], 7, [0, 1], { step: 8 }), [398, 566], [401, 520]]; f.part(q, cloth(f, tw, { maxShade: 9 })); clip(f, q, () => { for (const [a, w] of [[[[412, 474], [410, 530], [408, 612]], 8], [[[428, 474], [426, 540], [430, 612]], 8]]) V.fold(f, a, w, tw, { open: true }); plane(f, [[436, 476], [442, 520], [438, 580], [432, 580], [434, 520]], tw.l, 0.7);
      // the temple's border: two woven lines and a running wave between them
      f.line([[396, 573], [420, 577], [448, 574]], 2.2, '#4e6474'); f.line([[396, 593], [420, 597], [448, 594]], 2.2, '#4e6474'); for (let i = 0; i < 5; i++) { const x = 401 + i * 9.4; f.line([[x, 590], [x + 2.4, 582], [x + 6.4, 581], [x + 6.8, 586], [x + 4.4, 587]], 1.5, '#4e6474'); } D.stain(f, [[404, 506], [420, 496], [432, 512], [426, 530], [430, 548], [412, 556], [400, 538]], '#a8574e', 0.42); });
    for (const x of [406, 422, 438]) runlet(f, [[x, 612], [x, 624], [x + 1, 632]], 1.8, 0.7); }
  f.bone('hand_n'); trayHand(f, WN, -0.02, 66, sk);
  // wrist, heel of the hand and root of the thumb in one: no line crosses from one into the next
  { const q = [[382, 459], [398, 460], [410, 456], [424, 452], [432, 456], [430, 466], [436, 474], [428, 484], [410, 483], [396, 481], [382, 480]]; f.part(q, flesh(f, sk, { inkW: 0, inkHeavy: 0, cast: false, hatch: false, shade: 0.3, maxShade: 5 })); f.line(q.slice(0, 4), 1.7, INK); f.line(q.slice(7), 2.4, INK); f.stroke([[392, 474], [410, 474], [426, 470]], 3.4, sk.d, { op: 0.5 }); f.stroke([[400, 464], [416, 461], [428, 458]], 3, sk.l, { op: 0.7 }); f.line([[398, 465], [401, 471], [399, 477]], 1.1, sk.dd, { op: 0.6 }); }
  f.bone('torso'); steam(f, [296, 350], 170, 46, 0.6, -10);
  return f;
}
module.exports = { scaldedAttendant, heroes: [{ key: 'scalded_attendant', name: 'Scalded Attendant', tier: 'human', w: 600, h: 820, flip: true, build: scaldedAttendant }] };
