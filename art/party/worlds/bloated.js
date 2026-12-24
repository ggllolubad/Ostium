// World I, the Bloated Corpse, redrawn (2026-12-22, art/process/GRADING.md).
// "Gas swells the dead until the skin will not hold." A burgher of the harbour town in his church clothes, a week under. He
// has one body: neck, shoulders, back and gut are a single skin blown tight, drawn as one outline, the gut being where it
// has gone furthest. His clothes were cut for a man half as big: the cote has burst down the front and down both seams, the
// laces across the shirt hold by threads, the coif's tapes and the wedding ring have sunk out of sight in the flesh.
// Sides (he faces right, breast turned to us): the near arm is his right, at the left of the drawing; it lies back over the
// swell and the hand is pressed to the gut, holding it shut. The far arm is shoved out in front by the bulk. Weight on the
// near leg; the far one is swung out round the belly, as a man walks who can no longer see his feet.
// Bones, names and parents as before. The gut (belly) is the same drawing as the trunk, cut out by a clip, so nothing shows
// where it moves. The hole is worlds/unmade.js, long and ragged under the far seam, never a ring.
'use strict';
const H5 = require('./kit_hand5');
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, hatch, open, flesh, cloth, leather, tube, hand, limb2, torn, tornTube, face, marbling, crab, runlet, threads, split, side } = D;
const { foeBase, chain, ragLimb } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;
const { fx, humanJoints } = KI;
const V = require('./kit_vessel2');

function bloatedCorpse() {
  const f = new Fig(foeBase(124, { shadowTint: '#283040', mud: '#1e2620', grimeY: 700 }));
  const X = fx(f), GY = 790, R = () => f.r();
  const skin = pal('#a3b0ac', { d: '#66728c', dd: '#343a58', l: '#dfe6da' }), far = pal('#8794a0', { d: '#4e5874', dd: '#2a3050', l: '#b9c4c4' });
  const cote = pal('#6a4a30', { d: '#3a2618', dd: '#1c120c', l: '#a07a50' }), lin = pal('#b0aa92', { d: '#6a6a68', dd: '#3a3a42', l: '#dcd6be' }), hose = pal('#4e5648', { d: '#2a302c', dd: '#141816', l: '#7e8670' }), hide = pal('#3c2c20', { d: '#1e1510', dd: '#0e0a08', l: '#7a5e42' });
  const vein = '#43457c', livid = '#5c4a74';
  const HC = [356, 237], hA = 0.06, H = 102;
  const P = [296, 616], T = [300, 560], N = [334, 286];
  const SN = [248, 352], EN = [202, 452], WN = [272, 520], SF = [434, 362], EF = [528, 424], WF = [552, 520];
  const HN = [246, 640], KN = [236, 706], AN = [240, 758], HF = [360, 648], KF = [398, 702], AF = [420, 752];
  humanJoints(f, { P, T, N, SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF });
  f.joint('belly', [372, 500], 'torso');

  X.puddle([330, 787], 190, 0.42);

  // ================================================================ legs: a thin man's legs under all that
  // hose of one leg, one outline hip to ankle shared by its bones, torn at the seam, its foot gone or shod
  const legCloth = (b1, b2, Hp, Kn, An, ws, p, dark) => {
    const u = norm(sub(Hp, Kn)), v = norm(sub(An, Kn));
    split(f, () => {
      const o = chain([Hp, lerp(Hp, Kn, 0.86), Kn, lerp(Kn, An, 0.16), An], [ws[0], ws[1] * 1.04, ws[1], ws[1] * 0.96, ws[2]], { bp: [[3, 0.22, 0.26, 0.2]], bq: [[1, 1, 0.12, 0.3], [0, 0.3, 0.08, 0.3]] }), hl = o.length / 2, tp = lp(Hp, Kn, 0, 0); o.push(add(tp, add(mul(u, 20), [ws[0] * 0.3, 0])), add(tp, mul(u, 27)), add(tp, add(mul(u, 20), [-ws[0] * 0.3, 0])));
      open(f, o, cloth(f, p, { maxShade: 12, cast: false, hi: 0 }), [[o.slice(9, hl), 3], [o.slice(hl, hl * 2 - 9), 2]]);
      clip(f, o, () => {
        for (const [t, a, b] of [[0.72, -1, 0.5], [0.9, -1, 0.7]]) V.fold(f, [lp(Hp, Kn, t - 0.1, a * ws[1] * 0.5), lp(Hp, Kn, t, 0), lp(Hp, Kn, t - 0.02, b * ws[1] * 0.5)], 5, p);
        for (const t of [0.12, 0.62, 0.76, 0.9]) V.fold(f, [lp(Kn, An, t - 0.04, -ws[2] * 0.6), lp(Kn, An, t + 0.03, 0), lp(Kn, An, t - 0.02, ws[2] * 0.6)], 4, p);
        plane(f, [lp(Kn, An, 0.1, -6), lp(Kn, An, 0.3, -11), lp(Kn, An, 0.6, -8), lp(Kn, An, 0.4, -2)], p.l, dark ? 0.2 : 0.38);
      });
    }, [[b1, side(Kn, u, 22)], [b2, side(Kn, v, 22)]]);
  };
  // far leg: swung out and forward, the hose worn through at the knee, the foot bare and swollen
  legCloth('thigh_f', 'shin_f', HF, KF, AF, [58, 38, 25], pal('#3c4338', { d: '#20261f', dd: '#0f1310', l: '#646c58' }), true);
  f.bone('shin_f'); { const Z = (t, k) => [...lp(KF, AF, t, k), 1], g = [Z(-0.2, -13), Z(0.02, -19), Z(0.2, -10), Z(0.44, -12), Z(0.24, 0), Z(0.12, 8), Z(0.02, 1), Z(-0.24, 3)]; f.part(g, flesh(f, far, { inkW: 1.1, inkHeavy: 1.8, cast: false })); threads(f, [g[0], g[2]], [g[7], g[4]], 3); }
  f.bone('foot_f'); K.bareLeg(f, [AF[0] - 4, AF[1] - 10], [AF[0], AF[1] - 2], 1, 47, 25, flesh(f, far, { cast: false, shade: 0.3 }), { swell: 1, nail: '#5a6080' });
  f.part(tube([[AF[0] - 15, AF[1] - 12], [AF[0], AF[1] - 7], [AF[0] + 14, AF[1] - 12]], [9, 10, 9]), cloth(f, hose, { inkW: 1.2, inkHeavy: 2, cast: false }));

  // ================================================================ far arm, pushed out in front, groping
  limb2(f, SF, EF, WF, [76, 68, 47, 54, 31], far, ['upperarm_f', 'forearm_f'], { after: ({ pu, pv, h }) => { for (const t of [0.72, 0.8]) f.stroke([pv(t, -h[3]), pv(t + 0.05, 0), pv(t, h[3])], 1.8, far.dd, { op: 0.6 }); marbling(f, pv(0.1, 4), 0.7, 16, vein, 1.6); } });
  f.bone('hand_f'); H5.re(f, () => hand(f, add(WF, [-1, -2]), 1.42, 70, far, { view: 'back', fat: 1.32, spread: 0.24, curls: [0.14, 0.18, 0.22, 0.3], cdir: 1, thumb: [-0.7, 0.5], sq: 0.9 }), () => H5.hand(f, add(WF, [-1, -2]), 1.42, 70, far, { view: 'palm', fat: 1.32, spread: 0.24, curls: [0.14, 0.18, 0.22, 0.3], cdir: 1, thumb: [-0.7, 0.5], sq: 0.9 }));
  // its sleeve: burst from the armhole down, the cuff a tight ring
  f.bone('upperarm_f'); { const g = tornTube(f, lerp(SF, EF, -0.05), lerp(SF, EF, 0.5), 84, 80, 19, { capK: 0.7 }), p = pal('#4a3322', { d: '#281a10', dd: '#140c08', l: '#75563a' }); f.part(g, cloth(f, p, { cast: false })); clip(f, g, () => { V.fold(f, [lp(SF, EF, 0.0, 34), lp(SF, EF, 0.22, 8), lp(SF, EF, 0.36, -26)], 8, p); V.fold(f, [lp(SF, EF, 0.3, 34), lp(SF, EF, 0.44, 8), lp(SF, EF, 0.6, -20)], 7, p); }); }

  // ================================================================ the one body
  const trunk = [[318, 268], [286, 280], [246, 300], [206, 330], [176, 372], [157, 424], [149, 478], [153, 530], [164, 576], [184, 616], [212, 640], [248, 652], [292, 658], [336, 668], [384, 680], [430, 680], [472, 664], [504, 634], [524, 592], [530, 544], [522, 494], [506, 448], [482, 406], [456, 368], [430, 336], [402, 306], [372, 284], [344, 272]];
  // the edge of the light: from the breast down round the drum of the gut, then back under it
  const term = [[352, 262], [330, 300], [322, 350], [330, 404], [330, 450], [318, 500], [322, 556], [348, 606], [392, 634], [440, 640], [486, 622], [530, 580]];
  const bodyUnder = [...term, [560, 640], [470, 720], [300, 720], [120, 660], [110, 420], [200, 280], [320, 240]];
  const drawTrunk = () => seeded(f, 77, () => {
    f.part(trunk, flesh(f, skin, { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, hi: 0, texOp: 0.12 }));
    clip(f, trunk, () => {
      plane(f, bodyUnder, skin.d, 0.82);
      plane(f, [[290, 250], [286, 330], [272, 420], [262, 510], [280, 590], [330, 640], [400, 664], [470, 656], [520, 616], [560, 640], [470, 730], [300, 730], [110, 680], [100, 400], [200, 260]], skin.dd, 0.3);
      // blood settled where it hangs lowest, its edge blotched
      plane(f, [[250, 600], [292, 612], [330, 640], [372, 652], [404, 648], [436, 658], [470, 646], [508, 612], [530, 600], [500, 690], [380, 700], [230, 680]], livid, 0.5);
      for (const [x, y, a, b] of [[356, 632, 16, 7], [420, 642, 13, 6], [470, 634, 14, 7], [300, 604, 12, 7]]) plane(f, ell([x, y], a, b, -0.2, 9), livid, 0.3);
      hatch(f, term.slice(3), [[210, 420], [196, 520], [220, 610], [300, 660], [400, 690], [500, 660], [548, 600]], 40, { op: 0.34, bow: -7, w: 1.3 });
      // reflected light under the overhang, from the wet floor
      plane(f, [[388, 668], [430, 669], [466, 654], [494, 632], [470, 660], [430, 676]], '#8fa4b8', 0.4);
      // drum-tight: the broad plane of light, a harder one in it, the wet glint
      plane(f, [[400, 440], [440, 424], [474, 440], [494, 478], [502, 530], [490, 566], [462, 560], [430, 516], [400, 470]], skin.l, 0.42);
      plane(f, [[428, 424], [456, 428], [478, 462], [488, 506], [474, 512], [450, 476]], skin.l, 0.6);
      plane(f, [[449, 430], [462, 440], [474, 464], [464, 458]], '#ffffff', 0.75); plane(f, [[478, 474], [484, 486], [485, 502], [479, 490]], '#ffffff', 0.6);
      // the skin giving: silver stretch marks bunched round the lower curve, following it
      for (let i = 0; i < 15; i++) { const a = -0.2 + i * 0.125, r = 1 + (i % 3) * 0.06, c = [404, 536], p = add(c, [Math.cos(a) * 104 * r, Math.sin(a) * 104 * r]), t = [Math.cos(a), Math.sin(a) * 1.0]; f.stroke([add(p, mul(t, -17)), add(p, [0, 0]), add(p, mul(t, 13))], 3, '#7d6f92', { op: 0.55 }); f.stroke([add(p, [2, -1.4]), add(add(p, [2, -1.4]), mul(t, 12))], 1.4, skin.l, { op: 0.6 }); }
      // marbling, from the groin and the flank upward, as it comes
      for (const [x, y, a, l] of [[352, 626, -1.2, 34], [404, 640, -1.5, 32], [452, 628, -1.9, 28], [336, 560, -0.5, 26], [500, 566, -2.4, 20], [352, 470, 0.2, 22]]) marbling(f, [x, y], a, l, vein, 2.3);
      // the navel, blown inside out: a knot of skin lit from above, creased across
      f.part([[486, 566], [497, 558], [509, 561], [513, 571], [506, 580], [493, 580]], flesh(f, skin, { inkW: 1, inkHeavy: 1.8, cast: false, hatch: false, shade: 0.35 })); f.line([[493, 574], [500, 569], [508, 571]], 1.4, INK, { op: 0.75 }); for (const q of [[[480, 560], [470, 552]], [[482, 582], [472, 590]], [[498, 586], [496, 598]]]) f.line(q, 1.2, skin.dd, { op: 0.6 });
      // where it has begun to go: a split in the tight skin low on the side, foul water weeping out of it
      f.flat([[416, 588], [424, 596], [434, 600], [446, 610, 1], [434, 608], [424, 606], [414, 598, 1]], '#241826'); f.line([[415, 587], [424, 594], [435, 598], [447, 609]], 1.5, skin.l, { op: 0.8 }); runlet(f, [[428, 608], [427, 624], [431, 644]], 3, 0.6); runlet(f, [[440, 610], [441, 628]], 2.2, 0.5);
      for (const [x, y, r] of [[374, 590, 6], [384, 600, 3.6], [470, 596, 4.4]]) { f.part(ell([x, y], r, r * 0.8, 0.2, 10), flesh(f, pal('#b9c0a4', { d: '#6a7280' }), { inkW: 0.9, inkHeavy: 1.5, cast: false, hatch: false })); f.flat(ell([x + r * 0.3, y - r * 0.3], r * 0.28, r * 0.2, 0, 6), '#fff', { op: 0.8 }); }
      // the breast of a fat man drowned: two heavy folds riding on the gut, the breastbone lost between them, the ribs long gone under
      plane(f, [[384, 292], [414, 312], [446, 350], [464, 384], [440, 400], [410, 392], [392, 350]], skin.l, 0.4); plane(f, [[404, 316], [430, 340], [448, 372], [432, 380], [412, 352]], skin.l, 0.45);
      plane(f, [[340, 414], [372, 420], [400, 408], [410, 416], [392, 432], [356, 436], [336, 430]], skin.d, 0.75); f.stroke([[336, 410], [366, 420], [394, 408], [406, 396]], 5, skin.dd, { op: 0.6 }); f.stroke([[338, 412], [368, 421], [394, 410], [404, 400]], 2, INK, { op: 0.7 }); f.stroke([[412, 408], [438, 410], [462, 396], [474, 386]], 5, skin.dd, { op: 0.55 }); f.stroke([[416, 410], [440, 411], [464, 397]], 2, INK, { op: 0.65 });
      f.stroke([[388, 300], [392, 340], [404, 384], [410, 404]], 4, skin.dd, { op: 0.4 }); f.stroke([[352, 292], [372, 302], [388, 300], [404, 306]], 4, skin.dd, { op: 0.5 });   // the line between; the pit of the throat
      f.part([[371, 384], [378, 381], [384, 385], [382, 392], [374, 393]], { fill: '#7a6480', shadow: '#4a3a58', light: '#a894a8', shade: 0.4, inkW: 0.8, inkHeavy: 1.2, cast: false, hatch: false }); f.part([[447, 372], [453, 370], [457, 375], [453, 380], [448, 378]], { fill: '#7a6480', shadow: '#4a3a58', light: '#a894a8', shade: 0.4, inkW: 0.8, inkHeavy: 1.2, cast: false, hatch: false });
      marbling(f, [366, 330], 1.1, 24, vein, 2); marbling(f, [430, 420], -1.9, 22, vein, 1.8); for (let i = 0; i < 9; i++) { const p = [384 + f.r() * 22, 322 + f.r() * 70]; f.line([p, add(p, [2 + f.r() * 3, 7])], 1, '#3c3a34', { op: 0.6 }); }
    });
    f.line(trunk.slice(13), 2, INK); f.line(trunk.slice(0, 15), 3.4, INK); f.line([[336, 668], [384, 680], [430, 680], [472, 664], [504, 634]], 3.4, INK);
  });
  f.bone('torso'); drawTrunk();

  // ---------------- his clothes, on the swell. The shirt has gone the way of the cote: burst from the collar down, a rag of it left
  // at each edge, so the skin runs from his throat over the breast to the gut without a break
  const ragN = torn(f, [[352, 284], [356, 330], [362, 384], [350, 436], [336, 486], [318, 520]], 17, [1, 0.15], { step: 17 }), ragF = torn(f, [[392, 300], [416, 334], [444, 378], [470, 420]], 13, [-0.9, 0.4], { step: 17 });
  const drawShirt = () => seeded(f, 55, () => {
    for (const [q, e] of [[[...ragN, [296, 520], [292, 420], [300, 320], [330, 268]], ragN], [[...ragF, [486, 418], [462, 366], [432, 330], [398, 296]], ragF]]) { f.part(q, cloth(f, lin, { maxShade: 9, inkW: 0, inkHeavy: 0, castOp: 0.5 })); clip(f, q, () => { plane(f, [[300, 270], [338, 300], [340, 440], [320, 520], [280, 520], [280, 280]], lin.d, 0.55); for (const [a, b, c] of [[[334, 306], [346, 322], [356, 346]], [[336, 384], [348, 396], [356, 420]], [[334, 430], [340, 446], [338, 474]], [[450, 382], [436, 376], [426, 362]], [[428, 344], [420, 340], [410, 332]]]) V.fold(f, [a, b, c], 6, lin); }); f.line(e, 1.9, INK); } });
  drawShirt();
  // the cote: near half and what is left of the far half, its front edges hauled apart
  const near = [[322, 266], [286, 278], [246, 298], [205, 328], [174, 371], [154, 424], [146, 478], [149, 526], [158, 560], [172, 566], [184, 578, 1], [198, 566], [214, 576], [226, 590, 1], [240, 572], [258, 574], [272, 588, 1], [284, 562], [300, 552], [312, 540, 1], [318, 512], [330, 470], [336, 420], [334, 366], [330, 312], [334, 282]];
  const farP = [[372, 282], [402, 302], [432, 334], [460, 368], [486, 406], [494, 424], [484, 434, 1], [474, 418], [460, 396], [440, 366], [414, 334], [388, 306]];
  f.part(farP, cloth(f, pal('#583c28', { d: '#2e1e14', dd: '#160e0a', l: '#8a6644' }), { inkW: 1.4, inkHeavy: 2.6, cast: false }));
  f.part(near, cloth(f, cote, { maxShade: 26 }));
  clip(f, near, () => {
    plane(f, [[298, 262], [322, 262], [328, 300], [330, 360], [330, 430], [318, 470], [306, 420], [300, 340]], cote.l, 0.4);
    // every fold runs from something that holds: the armhole, the last button, the belt
    V.fold(f, [[326, 322], [290, 336], [256, 338]], 9, cote); V.fold(f, [[332, 372], [292, 392], [262, 390]], 9, cote); V.fold(f, [[334, 420], [300, 446], [270, 452]], 10, cote); V.fold(f, [[322, 470], [292, 500], [262, 520]], 9, cote);
    V.fold(f, [[214, 336], [180, 420], [170, 520]], 9, cote, { grow: 0.4 }); V.fold(f, [[176, 400], [160, 470], [164, 548]], 7, cote);
    plane(f, [[146, 520], [220, 540], [300, 520], [320, 480], [330, 600], [140, 600]], '#33402c', 0.42);   // the tide line of the harbour
    f.line([[150, 516], [196, 534], [250, 536], [300, 514], [322, 482]], 1.2, '#9aa07e', { op: 0.45 });
    f.line([[325, 274], [322, 320], [326, 372], [328, 424], [320, 472], [308, 514]], 1.2, '#c8a87a', { op: 0.6, dash: '4 3' });   // the hem of the front edge
  });
  // lacing: three points still tied from edge to edge, the rest torn out of their eyelets
  for (const [a, b, held] of [[[331, 306], [392, 310], 1], [[334, 344], [424, 344], 0], [[335, 384], [450, 380], 0], [[334, 420], [470, 412], 0]]) {
    for (const z of [a, b]) f.flat(ell(z, 2.8, 2.4, 0, 8), '#0f0b0a');
    if (held) { const m = add(lerp(a, b, 0.5), [0, 5]); f.line([a, m, b], 4, INK); f.line([a, m, b], 2, '#c9b78c'); f.line([[a[0] + 2, a[1] - 1.5], add(m, [0, -1]), [b[0], b[1] - 1]], 0.8, '#efe2bd', { op: 0.8 }); }
    else { const t = add(a, [9, 15]), u = add(b, [-6, 14]); for (const [p, q] of [[a, t], [b, u]]) { f.line([p, lerp(add(p, [6 * Math.sign(q[0] - p[0]), 3]), q, 0.4), q], 3.4, INK); f.line([p, lerp(add(p, [6 * Math.sign(q[0] - p[0]), 3]), q, 0.4), q], 1.7, '#c9b78c'); } }
  }
  // the side seam gone from armpit to hem, the skin come through it like dough, its threads still counting the stitches
  { const L = [[262, 400], [246, 440], [240, 490], [246, 540], [256, 572]], G = [[268, 398], [282, 440], [284, 492], [276, 542], [264, 574]], g = [...L, ...G.slice().reverse()];
    f.part(g, flesh(f, skin, { inkW: 1.5, inkHeavy: 2.8, cast: false, maxShade: 14, shade: 0.4 })); clip(f, g, () => { plane(f, [[262, 420], [276, 440], [279, 490], [270, 520], [264, 480]], skin.l, 0.5); marbling(f, [258, 540], -1.3, 26, vein, 1.8); }); threads(f, L, G, 8); }
  X.voidHole([176, 412], 4.6, 17, 0.3);   // unmade: behind the shoulder, a rent and not a ring
  X.barnacles([[226, 318, 7], [240, 309, 5], [216, 330, 4.6], [252, 303, 4], [203, 342, 3.6]]); X.mussel([196, 354], 0.9, 1);

  // ================================================================ seat and belt: the strap has gone in so deep the flesh closes over it
  f.bone('pelvis');
  { const st = [[156, 572], [204, 592], [262, 604], [318, 620], [360, 640], [392, 668], [384, 690], [340, 694], [300, 690], [276, 676], [252, 690], [214, 672], [184, 640], [164, 606]];
    f.part(st, cloth(f, hose, { maxShade: 18 })); clip(f, st, () => { V.fold(f, [[196, 606], [214, 640], [240, 666]], 8, hose); V.fold(f, [[330, 636], [310, 660], [284, 676]], 8, hose); V.fold(f, [[258, 612], [256, 640], [264, 670]], 6, hose); });
    f.stroke([[275, 672], [272, 650], [266, 626]], 2.4, INK, { op: 0.8 });
    const bl = [[154, 562], [204, 580], [262, 592], [320, 606], [368, 626], [392, 648], [388, 658], [362, 640], [318, 622], [260, 607], [204, 595], [156, 578]]; f.part(bl, leather(f, hide, { inkW: 1.6, inkHeavy: 2.8, k: 0.8 })); f.line([[158, 567], [206, 584], [262, 596], [318, 610], [364, 630]], 1.2, hide.l, { op: 0.7 });
    for (const x of [0.2, 0.32, 0.44]) f.flat(ell(add(lerp([156, 570], [392, 654], x), [0, 4 + 10 * Math.sin(x * 3)]), 1.6, 1.6, 0, 6), '#0c0806');
    // the roll of flesh and cloth lapping over it
    f.part([[146, 536], [170, 556], [214, 572], [264, 582], [304, 588], [322, 598], [308, 606], [262, 598], [206, 584], [160, 568], [148, 554]], cloth(f, cote, { inkW: 0, inkHeavy: 0, cast: false, shade: 0.2 })); f.line([[150, 560], [206, 584], [262, 598], [308, 606], [322, 599]], 2.6, INK);
    // the purse on it, its mouth forced: his money is still there
    const q = [214, 600]; f.stroke([[204, 588], [208, 602]], 5, hide.dd); f.stroke([[226, 592], [226, 604]], 5, hide.dd);
    f.part([add(q, [-20, 4]), add(q, [0, -2]), add(q, [22, 5]), add(q, [29, 34]), add(q, [18, 52]), add(q, [-4, 55]), add(q, [-24, 44]), add(q, [-28, 24])], leather(f, pal('#5a3c26', { d: '#2c1c12', l: '#a27c52' }), { inkW: 1.5, inkHeavy: 2.8 }));
    crab(f, add(q, [4, 0]), 17, 0.12, { claws: [1] });   // and one has moved into his purse
    f.part([add(q, [-20, 4]), add(q, [0, 10]), add(q, [22, 5]), add(q, [20, 22]), add(q, [2, 28]), add(q, [-18, 20])], leather(f, pal('#6b4a2e', { d: '#38251a', l: '#b08a5c' }), { inkW: 1.3, inkHeavy: 2.2, cast: false })); f.rivet(add(q, [2, 22]), 3, '#8a7442'); for (const x of [-12, 13]) f.line([add(q, [x, 26]), add(q, [x * 1.1, 42])], 1.3, '#1c120c', { op: 0.7 }); }

  // ================================================================ near leg, all the weight on it; one shoe left
  legCloth('thigh_n', 'shin_n', HN, KN, AN, [66, 42, 27], hose, false);
  f.bone('thigh_n'); { const Z = (t, k) => [...lp(HN, KN, t, k), 1], g = [Z(0.3, 12), Z(0.52, 15), Z(0.9, 8), Z(0.66, 1), Z(0.5, -7), Z(0.42, 2)]; f.part(g, flesh(f, skin, { inkW: 1.2, inkHeavy: 2, cast: false })); threads(f, [g[5], g[3]], [g[0], g[1], g[2]], 4); }
  f.bone('shin_n'); { const o = tube([lp(KN, AN, 0.02, 24), lp(KN, AN, 0.1, 0), lp(KN, AN, 0.0, -24)], [9, 11, 9]); f.part(o, leather(f, pal('#7a3a2c', { d: '#3e1c18', l: '#b06a52' }), { inkW: 1.3, inkHeavy: 2.2, cast: false })); const k = lp(KN, AN, 0.1, -12); f.part([add(k, [-2, 2]), add(k, [8, 4]), add(k, [11, 24]), [...add(k, [5, 20]), 1], [...add(k, [1, 28]), 1]], cloth(f, pal('#7a3a2c', { d: '#3e1c18' }), { inkW: 1.1, inkHeavy: 1.8, cast: false })); }   // a garter, tied for church
  f.bone('foot_n');
  { const a = AN, sh = [[a[0] - 17, a[1] - 10], [a[0] - 21, a[1] + 8], [a[0] - 22, 782], [a[0] - 16, 790, 1], [a[0] + 14, 788], [a[0] + 34, 790], [a[0] + 60, 790, 1], [a[0] + 66, 783], [a[0] + 57, 773], [a[0] + 38, 767], [a[0] + 24, 760], [a[0] + 16, 748], [a[0] + 14, a[1] - 12], [a[0], a[1] - 7]];
    f.part(sh, leather(f, hide, { maxShade: 10 })); clip(f, sh, () => { plane(f, [[a[0] + 14, 752], [a[0] + 30, 765], [a[0] + 52, 773], [a[0] + 44, 777], [a[0] + 20, 770]], hide.l, 0.6); f.line([[a[0] - 24, 783], [a[0] + 14, 781], [a[0] + 40, 783], [a[0] + 68, 784]], 1.6, INK, { op: 0.8 }); for (const x of [26, 33]) f.line([[a[0] + x, 762], [a[0] + x - 3, 772], [a[0] + x - 1, 780]], 1.3, INK, { op: 0.6 }); });
    f.part(tube([[a[0] - 18, a[1] + 8], [a[0], a[1] + 13], [a[0] + 20, a[1] + 3]], [7, 7, 7]), leather(f, hide, { inkW: 1.1, inkHeavy: 1.8, cast: false })); f.rivet([a[0] + 12, a[1] + 8], 2.6, '#8a7442'); }

  // ================================================================ the gut again, on its own bone
  { const roll = [[286, 584], [300, 612], [322, 640], [354, 664], [392, 679], [430, 680]], cut = [[330, 446], [384, 436], [424, 422], [470, 410], [540, 440], [560, 560], [530, 660], [450, 700], ...roll.slice().reverse(), [280, 560], [300, 520], [326, 480]];
    f.bone('belly'); clip(f, cut, drawTrunk); f.stroke([[300, 612], [322, 640], [354, 664], [390, 679], [414, 681]], 3.6, INK);
    clip(f, [[336, 432], [384, 426], [424, 412], [480, 392], [520, 440], [400, 560], [330, 560], [320, 514], [331, 470]].map(q => [...q, 1]), drawShirt); crab(f, [420, 402], 16, -0.25); }   // one is at his shirt already

  // ================================================================ head: the neck gone, the coif a size too small
  f.bone('head');
  { const nk = [[312, 250], [336, 238], [384, 250], [400, 270], [402, 288], [390, 300], [360, 303], [326, 296], [306, 282], [304, 264]]; f.part(nk, flesh(f, skin, { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, hi: 0 }));
    clip(f, nk, () => { plane(f, [[296, 240], [340, 262], [352, 280], [350, 310], [290, 310]], skin.d, 0.85); plane(f, [[300, 262], [340, 278], [404, 272], [404, 282], [350, 292], [300, 276]], skin.dd, 0.5); f.stroke([[304, 270], [344, 285], [402, 276]], 2.4, INK, { op: 0.85 }); plane(f, [[366, 284], [396, 281], [398, 290], [372, 296]], skin.l, 0.5); plane(f, [[370, 262], [392, 264], [398, 272], [374, 275]], skin.l, 0.45); });
    f.line([[312, 250], [304, 264], [306, 282], [326, 296]], 2.6, INK); f.line([[392, 258], [401, 270], [402, 288], [390, 300]], 1.7, INK);
    // the shirt's neckband, buttoned under it once, gone in under the fat; its tab burst
    const bd = [[300, 282], [324, 297], [360, 306], [392, 302], [406, 294], [406, 301], [394, 311], [360, 316], [322, 307], [296, 291]]; f.part(bd, cloth(f, lin, { inkW: 1.4, inkHeavy: 2.4, cast: false, shade: 0.36 })); f.stitches([[300, 285], [322, 300], [360, 310], [396, 304]], '#5a564a', 1); f.rivet([384, 306], 3, '#a89a78'); }
  const T_ = face(f, HC, hA, H), { hf, P: FP, FL, LN, ST, clip: FC, wrap } = T_;
  // the face is a bladder: brow, cheek and jowl puffed until the features sit in the bottom of a fold
  const fc = [[-0.3, -0.36], [-0.08, -0.5], [0.16, -0.48], [0.29, -0.36], [0.34, -0.2], [0.325, -0.13], [0.33, -0.06], [0.375, 0.03], [0.385, 0.11], [0.36, 0.17], [0.37, 0.22], [0.36, 0.3], [0.33, 0.35], [0.345, 0.41], [0.31, 0.48], [0.2, 0.545], [0.04, 0.55], [-0.12, 0.49], [-0.26, 0.37], [-0.34, 0.2], [-0.36, -0.05]];
  FP(fc, { fill: skin.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, tex: 'mottle124', texOp: 0.12 });
  FC(fc, () => {
    const ed = [[0.0, -0.52], [0.05, -0.36], [0.02, -0.24], [0.06, -0.13], [0.0, -0.03], [-0.05, 0.1], [-0.03, 0.25], [0.04, 0.36], [0.14, 0.44], [0.3, 0.47]];
    FL([...ed, [0.3, 0.7], [-0.5, 0.7], [-0.6, -0.6]], skin.d, 0.88); FL([[-0.12, -0.5], [-0.14, -0.2], [-0.2, 0.1], [-0.14, 0.34], [0.02, 0.5], [0.0, 0.7], [-0.6, 0.6], [-0.6, -0.5]], skin.dd, 0.3);
    wrap(ed, [[-0.3, -0.5], [-0.36, -0.1], [-0.36, 0.2], [-0.16, 0.5], [0.16, 0.6]], 16, 0.36);
    FL([[0.1, -0.06], [0.22, -0.05], [0.3, 0.02], [0.32, 0.14], [0.24, 0.22], [0.12, 0.2], [0.05, 0.1]], skin.l, 0.55); FL([[0.17, -0.02], [0.27, 0.04], [0.27, 0.11], [0.18, 0.1]], '#ffffff', 0.35);   // the cheek, tight as the gut
    FL([[0.1, -0.44], [0.22, -0.42], [0.28, -0.3], [0.18, -0.27], [0.1, -0.32]], skin.l, 0.5);
    FL([[0.12, 0.4], [0.28, 0.38], [0.3, 0.44], [0.2, 0.5]], skin.l, 0.3);
    FL([[0.02, 0.2], [0.1, 0.27], [0.2, 0.36], [0.08, 0.37]], livid, 0.35);
    marbling(f, hf([[-0.1, 0.42]])[0], -1.1, 15, vein, 1.5); marbling(f, hf([[-0.06, -0.28]])[0], 0.7, 12, vein, 1.4);
  });
  // eyes: two swollen lids like a child's, wept shut, a slit of white in the near one
  FP([[0.03, -0.14], [0.08, -0.215], [0.17, -0.24], [0.25, -0.205], [0.275, -0.14], [0.2, -0.1], [0.1, -0.095]], { fill: mix(skin.c, livid, 0.35), shadow: skin.dd, light: skin.l, shade: 0.3, maxShade: 5, inkW: 1.1, inkHeavy: 1.6 });
  FL([[0.09, -0.21], [0.17, -0.226], [0.23, -0.195], [0.16, -0.18]], skin.l, 0.55); ST([[0.045, -0.128], [0.1, -0.115], [0.18, -0.112], [0.262, -0.142]], 2.6); FL([[0.12, -0.12], [0.18, -0.128], [0.225, -0.128], [0.18, -0.108]], '#dfe0cc');
  LN([[0.06, -0.075], [0.14, -0.05], [0.23, -0.07]], 1.3, INK, 0.6); ST([[0.3, -0.13], [0.318, -0.165], [0.336, -0.17]], 2.4); ST([[0.02, -0.245], [0.1, -0.29], [0.2, -0.285], [0.27, -0.25]], 3.6, '#4a4636'); ST([[0.3, -0.24], [0.33, -0.27]], 3, '#4a4636');
  // nose sunk between the cheeks, water running from it
  FP([[0.28, -0.13], [0.33, -0.1], [0.37, -0.02], [0.41, 0.05], [0.425, 0.1], [0.39, 0.135], [0.33, 0.14], [0.27, 0.13], [0.255, 0.085], [0.29, 0.04]], { fill: mix(skin.c, livid, 0.15), shadow: skin.d, shade: 0.34, maxShade: 5, inkW: 0, inkHeavy: 0 });
  LN([[0.325, -0.12], [0.37, -0.02], [0.41, 0.05], [0.425, 0.1], [0.39, 0.135], [0.34, 0.14]], 2.3); LN([[0.285, 0.05], [0.258, 0.09], [0.275, 0.13], [0.305, 0.135]], 1.6, INK, 0.85); FL([[0.32, 0.128], [0.35, 0.115], [0.385, 0.12], [0.36, 0.136]], '#160e14');
  // the mouth forced open by the tongue
  FL([[0.17, 0.26], [0.24, 0.215], [0.32, 0.205], [0.375, 0.22], [0.385, 0.26], [0.36, 0.33], [0.3, 0.355], [0.22, 0.34]], '#1c1018');
  FP([[0.21, 0.29], [0.28, 0.25], [0.37, 0.245], [0.425, 0.28], [0.43, 0.335], [0.39, 0.365], [0.31, 0.355], [0.24, 0.335]], { fill: '#6d4a68', shadow: '#36223e', light: '#a888a0', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.4 }); LN([[0.27, 0.295], [0.33, 0.29], [0.395, 0.305]], 1.2, '#2a1830', 0.8); FL([[0.32, 0.262], [0.375, 0.262], [0.39, 0.28], [0.33, 0.275]], '#e2d0e0', 0.7);
  ST([[0.15, 0.275], [0.21, 0.225], [0.3, 0.2], [0.375, 0.215]], 4.6, '#54608a'); ST([[0.2, 0.345], [0.27, 0.372], [0.35, 0.366]], 4.4, '#54608a'); LN([[0.145, 0.27], [0.21, 0.215], [0.3, 0.19], [0.38, 0.207]], 1.3, INK, 0.7); LN([[0.2, 0.392], [0.27, 0.41], [0.33, 0.4]], 1.4, INK, 0.6);
  runlet(f, hf([[0.4, 0.36], [0.4, 0.42], [0.39, 0.5]]), 2.6, 0.7); runlet(f, hf([[0.345, 0.138], [0.352, 0.17], [0.348, 0.2]]), 1.8, 0.6);
  LN([[0.22, 0.13], [0.15, 0.2], [0.12, 0.27]], 1.5, INK, 0.6); LN([[0.04, 0.46], [0.16, 0.5], [0.28, 0.485]], 1.6, INK, 0.65);
  // the outline of the face, heavy under the jowl
  LN([[0.16, -0.48], [0.29, -0.36], [0.34, -0.2], [0.325, -0.13]], 2.2); LN([[0.37, 0.4], [0.345, 0.42], [0.31, 0.48], [0.2, 0.545], [0.04, 0.55], [-0.12, 0.49], [-0.26, 0.37]], 3.2);
  // the coif: sodden linen, stretched on the skull, its seam down the crown, its tapes cut out of sight in the jowl
  { const cf = [[0.27, -0.395], [0.24, -0.52], [0.06, -0.61], [-0.18, -0.62], [-0.38, -0.52], [-0.5, -0.32], [-0.52, -0.06], [-0.47, 0.2], [-0.38, 0.38], [-0.28, 0.42], [-0.2, 0.34], [-0.16, 0.2], [-0.15, 0.04], [-0.1, -0.12], [0.0, -0.24], [0.12, -0.33]];
    FP(cf, Object.assign(cloth(f, lin), { inkW: 1.8, inkHeavy: 3.2, maxShade: 14, shade: 0.34 }));
    FC(cf, () => { for (const [a, w] of [[[[0.1, -0.35], [-0.08, -0.42], [-0.3, -0.36]], 7], [[[-0.06, -0.18], [-0.24, -0.22], [-0.44, -0.14]], 7], [[[-0.14, 0.06], [-0.28, 0.06], [-0.46, 0.1]], 6], [[[-0.17, 0.26], [-0.28, 0.22], [-0.42, 0.26]], 5]]) V.fold(f, hf(a), w, lin); FL([[0.02, -0.56], [0.2, -0.5], [0.22, -0.42], [0.08, -0.44], [-0.1, -0.52]], lin.l, 0.6); LN([[0.25, -0.44], [0.05, -0.53], [-0.2, -0.52], [-0.4, -0.36], [-0.48, -0.1]], 1.2, '#4a463c', 0.7); FL([[-0.5, 0.05], [-0.3, 0.12], [-0.2, 0.4], [-0.5, 0.45]], '#5f6e50', 0.4); });
    LN([[0.27, -0.385], [0.12, -0.315], [0.01, -0.225], [-0.085, -0.11], [-0.135, 0.04], [-0.145, 0.2], [-0.185, 0.35]], 1.2, '#e6dfc6', 0.8);
    // hair escaping, stuck to the brow
    for (const [a, b, c] of [[[0.1, -0.33], [0.14, -0.28], [0.13, -0.24]], [[0.02, -0.25], [0.06, -0.18], [0.03, -0.12]], [[0.2, -0.37], [0.23, -0.33], [0.22, -0.3]]]) ST([a, b, c], 3, '#3e3a2c');
    ST([[-0.2, 0.33], [-0.06, 0.43], [0.1, 0.475]], 3.4, INK); ST([[-0.19, 0.335], [-0.1, 0.41], [0.0, 0.45]], 1.8, lin.l);   // the tape going under
    const q = hf([[0.15, 0.52]])[0]; for (const [dx, dy, e] of [[-5, 20, -9], [7, 24, 11]]) { f.line([q, add(q, [dx, dy * 0.5]), add(q, [e, dy])], 4, INK); f.line([q, add(q, [dx, dy * 0.5]), add(q, [e, dy])], 2.2, lin.c); } f.part(ell(q, 5, 4, 0.2, 9), cloth(f, lin, { inkW: 1.2, inkHeavy: 2, cast: false })); }
  X.drip(add(hf([[-0.4, 0.44]])[0], [0, 6]));

  // ================================================================ near arm: over the swell, the hand holding the gut together
  limb2(f, SN, EN, WN, [76, 68, 48, 54, 31], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => { for (const t of [0.8, 0.88]) f.stroke([pv(t, -h[4] * 1.2), pv(t + 0.05, 0), pv(t, h[4] * 1.2)], 1.8, skin.dd, { op: 0.6 }); marbling(f, pv(0.06, 6), 0.9, 20, vein, 1.8); marbling(f, pv(0.7, -4), 0.3, 12, vein, 1.4); plane(f, [pv(0.1, h[3] * 0.4), pv(0.4, h[3] * 0.6), pv(0.7, h[3] * 0.5), pv(0.6, h[3] * 1.2), pv(0.1, h[3] * 1.2)], livid, 0.3); } });
  f.bone('hand_n'); hand(f, add(WN, [-3, -2]), 0.16, 68, skin, { view: 'back', fat: 1.34, spread: 0.3, curls: [0.04, 0.05, 0.08, 0.14], thumb: [-0.95, 0.5] });
  { const r = K.E.frame(WN, 0.16, 1), z = p => add(add(WN, [-3, -2]), rot(p, 0.16)); f.line([z([39, 3]), z([42, 7]), z([40, 13])], 3.4, INK); f.line([z([39, 3]), z([42, 7]), z([40, 13])], 1.9, '#b08c3e'); }   // the wedding ring, sunk to its rim
  // what is left of the sleeve: split down the outside and rolled up on itself
  f.bone('upperarm_n'); { const g = tornTube(f, lerp(SN, EN, -0.26), lerp(SN, EN, 0.6), 84, 80, 20, { capK: 0.6 }); f.part(g, cloth(f, cote, { inkW: 1.6, inkHeavy: 3 }));
    clip(f, g, () => { V.fold(f, [lp(SN, EN, -0.1, -38), lp(SN, EN, 0.12, -10), lp(SN, EN, 0.24, 30)], 9, cote); V.fold(f, [lp(SN, EN, 0.2, -40), lp(SN, EN, 0.38, -10), lp(SN, EN, 0.5, 30)], 9, cote); plane(f, [lp(SN, EN, -0.24, 2), lp(SN, EN, -0.1, -36), lp(SN, EN, 0.3, -40), lp(SN, EN, 0.6, -38), lp(SN, EN, 0.34, -24), lp(SN, EN, 0.0, -18)], cote.l, 0.38); });
    const L = [lp(SN, EN, 0.02, 22), lp(SN, EN, 0.24, 30), lp(SN, EN, 0.6, 33)], G = [lp(SN, EN, 0.02, 18), lp(SN, EN, 0.24, 6), lp(SN, EN, 0.62, 4)], b = [...L, ...G.slice().reverse()]; f.part(b, flesh(f, skin, { inkW: 1.3, inkHeavy: 2.3, cast: false })); threads(f, L, G, 5); }
  return f;
}
module.exports = { bloatedCorpse, heroes: [{ key: 'bloated_corpse', name: 'Bloated Corpse', tier: 'human', w: 600, h: 820, flip: true, build: bloatedCorpse }] };
