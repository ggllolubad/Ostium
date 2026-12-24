// World I, the Drowned Choirboy, redrawn (2026-12-22, art/process/GRADING.md).
// "He has been singing since the water came in." A boy of nine or ten in the cathedral choir, stood where he was told to stand,
// feet together, chin up, the big choir-book open on his arm. He is not hurt and he is not angry. The sea has bleached him and
// swollen the book to twice its size, so its leaves stand up in waves and it will never shut. The only wrong thing is his
// mouth: there is nothing in it at all. What comes out of it is not a sound; the square black notes come off the page of the
// air in front of him, each a small piece of nothing, and the cracks of it have started across his cheeks.
// Sides (he faces right, breast turned to us): near arm, his right, comes across under the book and carries it, thumb over the
// foot of the leaves; far arm behind, its fingers over the far edge. The book leans back toward his eyes, so we see down onto
// both pages: the nearer page is on the right.
// Behind to front: legs, far arm, cassock, surplice, ruff, head, book, far fingers, near arm in its wide sleeve.
'use strict';
const H5 = require('./kit_hand5');
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, hatch, open, flesh, cloth, leather, tube, hand, limb2, sleeve, torn, face, marbling, runlet, split, side } = D;
const { foeBase } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;
const { fx, humanJoints } = KI;
const V = require('./kit_vessel2');

function drownedChoirboy() {
  const f = new Fig(foeBase(127, { shadowTint: '#262a3a', mud: '#1a2220', grimeY: 724 }));
  const X = fx(f), GY = 790;
  const skin = pal('#bccaca', { d: '#6a7a9c', dd: '#363f62', l: '#f2f5ea' }), far = pal('#99a8b0', { d: '#54627f', dd: '#2c3452', l: '#ccd6d2' }), sp = pal('#aeae9e', { d: '#666c78', dd: '#383d4c', l: '#e6e3d0' }), spF = pal('#83857f', { d: '#4a4f5c', dd: '#2a2e3b', l: '#aeae9f' });
  const cs = pal('#2c2c38', { d: '#16161f', dd: '#0a0a10', l: '#5c6076' }), hide = pal('#4c3424', { d: '#271a13', dd: '#120c09', l: '#8c6846' }), page = pal('#c9bc94', { d: '#7f7660', dd: '#474337', l: '#efe6c6' }), hair = pal('#4a3f2e', { d: '#292318', dd: '#14110c', l: '#8a7a58' });
  const H = 68, HC = [305, 451], hA = -0.14, N = [292, 490], P = [292, 604], T = [292, 572];
  const hF0 = E.frame(HC, hA, H);
  const SN = [266, 516], EN = [246, 592], WN = [322, 634], SF = [322, 512], EF = [318, 584], WF = [340, 588];
  const HN = [280, 612], KN = [278, 692], AN = [272, 758], HF = [306, 610], KF = [308, 690], AF = [314, 756];
  humanJoints(f, { P, T, N, SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF });
  f.joint('hymnal', WN, 'hand_n').joint('surplice', [292, 520], 'torso');

  // ================================================================ legs in wet black hose, buckled shoes, side by side
  const leg = (b, h, k, a, p, x) => { f.bone(b[0]); f.part(tube([h, k], [30, 24]), cloth(f, p, { cast: false, inkHeavy: 2.4 })); f.bone(b[1]); f.part(tube([lerp(h, k, 0.94), lerp(k, a, 0.4), a], [23, 23, 17]), cloth(f, p, { cast: false, inkHeavy: 2.4 })); V.fold(f, [add(a, [-9, -8]), add(a, [0, -4]), add(a, [9, -10])], 4, p);
    f.bone(b[2]); const [u, v] = a, sh = [[u - 11, v - 2], [u - 14, v + 10], [u - 15, 784], [u - 11, 790, 1], [u + 10, 789], [u + 24, 790], [u + 42, 790, 1], [u + 47, 784], [u + 41, 776], [u + 27, 771], [u + 14, 764], [u + 10, v - 2]]; f.part(sh, leather(f, x, { maxShade: 7, inkHeavy: 2.6 })); clip(f, sh, () => { plane(f, [[u + 10, 765], [u + 26, 772], [u + 38, 777], [u + 28, 780], [u + 12, 775]], x.l, 0.55); f.line([[u - 16, 784], [u + 12, 783], [u + 48, 785]], 1.5, INK, { op: 0.85 }); });
    f.part(tube([[u - 9, v + 7], [u + 4, v + 9], [u + 16, v + 5]], [6, 6, 6]), leather(f, x, { inkW: 1, inkHeavy: 1.7, cast: false })); f.rivet([u + 10, v + 7], 2.3, '#8a8a78'); };
  leg(['thigh_f', 'shin_f', 'foot_f'], HF, KF, AF, pal('#22222b', { d: '#101016', dd: '#08080c', l: '#444858' }), pal('#251e19', { d: '#120e0c', dd: '#080606', l: '#55483a' }));
  leg(['thigh_n', 'shin_n', 'foot_n'], HN, KN, AN, cs, pal('#33291f', { d: '#19130f', dd: '#0c0908', l: '#75624a' }));

  // ================================================================ far arm, behind the book
  sleeve(f, SF, EF, WF, [40, 38, 34, 32, 22], spF, ['upperarm_f', 'forearm_f'], { full: 0.5 });

  // ================================================================ cassock below, narrow, soaked black
  f.bone('pelvis');
  { const hem = torn(f, [[254, 752], [276, 758], [300, 756], [322, 758], [338, 750]], 7, [0, 1], { step: 16 }), c = [[262, 610], [256, 660], [252, 710], ...hem, [336, 710], [332, 660], [326, 610]];
    f.part(c, cloth(f, cs, { maxShade: 12 })); clip(f, c, () => { plane(f, [[304, 660], [320, 664], [324, 720], [322, 760], [306, 760]], cs.l, 0.4); for (const [q, w] of [[[[270, 668], [264, 714], [262, 760]], 9], [[[290, 664], [288, 714], [282, 762]], 9], [[[318, 664], [324, 714], [328, 760]], 7]]) V.fold(f, q, w, cs, { open: true }); plane(f, [[240, 736], [290, 742], [350, 734], [350, 770], [240, 770]], '#26342f', 0.55); });
    for (let i = 0; i < 4; i++) f.rivet([302 + i * 0.6, 706 + i * 13], 2.1, '#6a6e7c'); }

  // ================================================================ surplice: a bell of wet linen from a gathered yoke
  f.bone('torso');
  { const c = [[276, 494], [262, 502], [254, 520], [254, 560], [256, 612], [326, 612], [334, 560], [334, 522], [326, 502], [308, 494]]; f.part(c, cloth(f, sp, { inkW: 0, inkHeavy: 0 })); }
  f.bone('surplice');
  { const hem = torn(f, [[226, 700], [250, 709], [278, 706], [304, 711], [330, 705], [352, 696]], 12, [0, 1], { step: 19 }), s = [[278, 492], [262, 500], [252, 518], [250, 550], [244, 590], [236, 640], [228, 680], ...hem, [350, 672], [344, 630], [338, 586], [336, 546], [334, 520], [326, 502], [308, 492]];
    f.part(s, cloth(f, sp, { maxShade: 17, castOp: 0.5 }));
    clip(f, s, () => {
      plane(f, [[308, 500], [328, 508], [334, 548], [338, 600], [342, 660], [342, 700], [318, 700], [320, 620], [312, 560]], sp.l, 0.4);
      for (const [q, w] of [[[[272, 516], [260, 580], [250, 640], [246, 706]], 10], [[[288, 520], [280, 590], [272, 650], [274, 708]], 11], [[[304, 520], [304, 590], [298, 650], [302, 708]], 9], [[[320, 518], [324, 590], [324, 650], [330, 700]], 8]]) V.fold(f, q, w, sp, { grow: 0.8, open: true });
      for (const x of [268, 277, 286, 295, 304, 313, 322]) f.stroke([[x, 512], [x + (x - 295) * 0.06, 520], [x + (x - 295) * 0.1, 532]], 2.2, INK, { op: 0.65 });   // gathered into the yoke
      f.line([[256, 512], [276, 517], [296, 518], [316, 516], [332, 511]], 1.4, INK, { op: 0.75 }); f.stitches([[256, 508], [276, 513], [296, 514], [316, 512], [332, 507]], '#6a6656', 0.9);
      plane(f, [[210, 672], [250, 664], [290, 674], [330, 664], [360, 668], [360, 730], [210, 730]], '#64725c', 0.45); f.line([[226, 670], [252, 663], [290, 673], [330, 663], [350, 666]], 1.2, '#dcd8b8', { op: 0.6 }); plane(f, [[210, 690], [260, 684], [310, 692], [360, 684], [360, 730], [210, 730]], '#3c4a40', 0.4);
    });
    f.stroke([[258, 556], [248, 600], [252, 640], [244, 676]], 6.5, INK); f.stroke([[258, 556], [248, 600], [252, 640], [244, 675]], 4.4, '#2c3420'); f.line([[256, 566], [249, 600], [252, 634]], 1.1, '#748050', { op: 0.8 });   // a ribbon of weed he has not picked off
    for (const q of [[252, 720], [316, 724]]) X.drip(q); }

  // ================================================================ neck and ruff: starch gone, the pleats hang like gills
  f.bone('head');
  { const n = E.limb([289, 508], hF0([[-0.1, 0.16]])[0], 29, 31); f.part(n, flesh(f, skin, { shade: 0.45, maxShade: 9, cast: false })); }
  { const top = [[270, 484], [282, 490], [298, 492], [314, 488], [324, 480]], bot = [[258, 500], [276, 512], [298, 515], [320, 510], [336, 497]], n = 11, at = (p, t) => { const k = Math.max(0, Math.min(p.length - 1.001, t * (p.length - 1))), i = Math.floor(k); return lerp(p[i], p[i + 1], k - i); };
    f.part([...top, ...bot.slice().reverse()], cloth(f, spF, { inkW: 1.4, inkHeavy: 2.4 }));
    for (let i = 0; i < n; i++) { const a = at(top, i / n), b = at(top, (i + 0.86) / n), c = at(bot, (i + 0.95) / n), d = at(bot, (i - 0.05) / n), sag = 3 + 2.5 * f.r(); f.part([a, b, add(c, [0.5, sag * 0.5]), add(lerp(c, d, 0.5), [0, sag + 2]), add(d, [-0.5, sag * 0.5])], cloth(f, sp, { inkW: 1.1, inkHeavy: 1.9, cast: false, hatch: false, shade: 0.4, maxShade: 4, tex: null })); f.stroke([lerp(a, b, 0.75), lerp(b, c, 0.55), add(lerp(c, d, 0.25), [0, sag])], 2.4, sp.dd, { op: 0.6 }); }
    f.line(top, 1.8, INK); }

  // ================================================================ head
  const F = face(f, HC, hA, H), { hf, P: FP, FL, LN, ST, clip: FC, wrap } = F;
  const fc = [[-0.32, -0.28], [-0.14, -0.46], [0.12, -0.49], [0.27, -0.4], [0.335, -0.24], [0.335, -0.16], [0.306, -0.09], [0.312, -0.02], [0.335, 0.06], [0.328, 0.14], [0.335, 0.18], [0.325, 0.26], [0.322, 0.37], [0.316, 0.42], [0.27, 0.47], [0.17, 0.48], [0.04, 0.42], [-0.08, 0.33], [-0.2, 0.18], [-0.28, 0.04], [-0.36, -0.12]];
  FP(fc, { fill: skin.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0 });
  FC(fc, () => { const ed = [[0.0, -0.52], [0.04, -0.4], [0.0, -0.29], [0.045, -0.17], [-0.01, -0.06], [-0.03, 0.06], [0.02, 0.18], [0.05, 0.29], [0.1, 0.38], [0.2, 0.44]];
    FL([...ed, [0.2, 0.6], [-0.6, 0.6], [-0.6, -0.6]], skin.d, 0.85); FL([[-0.14, -0.5], [-0.15, -0.2], [-0.16, 0.04], [-0.08, 0.24], [0.02, 0.38], [0.1, 0.6], [-0.6, 0.6], [-0.6, -0.6]], skin.dd, 0.3); wrap(ed, [[-0.3, -0.4], [-0.36, -0.12], [-0.24, 0.14], [-0.06, 0.36], [0.12, 0.5]], 11, 0.36);
    FL([[0.05, -0.02], [0.17, -0.01], [0.26, 0.05], [0.25, 0.14], [0.15, 0.17], [0.06, 0.1]], skin.l, 0.65); FL([[0.08, -0.43], [0.22, -0.4], [0.29, -0.28], [0.2, -0.24], [0.08, -0.28]], skin.l, 0.6); FL([[0.2, 0.42], [0.29, 0.4], [0.29, 0.44], [0.22, 0.46]], skin.l, 0.6); marbling(f, hf([[-0.12, 0.26]])[0], -1.0, 9, '#4c5688', 1.2); });
  // eyes lifted to where the choirmaster stood
  FL([[0.04, -0.1], [0.08, -0.19], [0.17, -0.21], [0.25, -0.18], [0.265, -0.08], [0.18, -0.02], [0.08, -0.03]], skin.d, 0.6);
  const ey = [[0.066, -0.085], [0.1, -0.14], [0.16, -0.158], [0.22, -0.135], [0.244, -0.085], [0.19, -0.05], [0.12, -0.05]]; FL(ey, '#eceee2');
  FC(ey, () => { FL(ell([0.182, -0.122], 0.044, 0.046, 0, 12), '#54687a'); FL(ell([0.182, -0.122], 0.034, 0.036, 0, 12), '#9fb4be'); FL(ell([0.184, -0.124], 0.016, 0.019, 0, 9), '#26323e'); FL([[0.05, -0.19], [0.26, -0.19], [0.24, -0.124], [0.16, -0.138], [0.1, -0.118]], '#2c3050', 0.45); });
  ST([[0.05, -0.075], [0.075, -0.1], [0.105, -0.143], [0.16, -0.163], [0.222, -0.138], [0.25, -0.086]], 3.4); LN([[0.07, -0.13], [0.11, -0.182], [0.17, -0.194], [0.23, -0.172]], 1.3, INK, 0.7); LN([[0.08, -0.07], [0.13, -0.042], [0.19, -0.042], [0.238, -0.078]], 1.4, INK, 0.75);
  FL([[0.305, -0.12], [0.325, -0.13], [0.332, -0.08], [0.31, -0.066]], '#eceee2'); ST([[0.292, -0.11], [0.315, -0.146], [0.34, -0.14]], 2.8);
  ST([[0.02, -0.21], [0.09, -0.262], [0.17, -0.285], [0.245, -0.275]], 3.8, hair.d); ST([[0.285, -0.272], [0.315, -0.265], [0.338, -0.236]], 3, hair.d);
  runlet(f, hf([[0.14, -0.035], [0.145, 0.04], [0.12, 0.12]]), 1.8, 0.7);
  // a boy's nose, short and turned up
  FP([[0.285, -0.09], [0.315, -0.08], [0.345, -0.01], [0.388, 0.045], [0.39, 0.075], [0.36, 0.1], [0.32, 0.108], [0.28, 0.1], [0.268, 0.07], [0.292, 0.03]], { fill: skin.c, shadow: skin.d, light: skin.l, shade: 0.32, maxShade: 3, inkW: 0, inkHeavy: 0 });
  LN([[0.315, -0.09], [0.345, -0.01], [0.388, 0.045], [0.39, 0.075], [0.36, 0.1], [0.325, 0.106]], 2.3); LN([[0.285, 0.048], [0.267, 0.075], [0.28, 0.1], [0.305, 0.104]], 1.5, INK, 0.8); FL([[0.314, 0.1], [0.336, 0.088], [0.362, 0.093], [0.34, 0.105]], '#20141c');
  // the mouth: open as he was taught, a tall O; no teeth, no tongue, nothing. Its far lip has a cold violet edge, and it cracks
  const mo = [[0.19, 0.27], [0.205, 0.215], [0.25, 0.19], [0.3, 0.185], [0.33, 0.21], [0.336, 0.27], [0.33, 0.34], [0.3, 0.375], [0.25, 0.372], [0.205, 0.335]];
  FL(mo.map(q => add([0.263, 0.28], mul(sub(q, [0.263, 0.28]), 1.2))), '#5d6a94', 0.95); FL([[0.23, 0.17], [0.3, 0.158], [0.338, 0.18], [0.34, 0.2], [0.29, 0.19], [0.24, 0.198]], '#8893b6', 0.7); FL([[0.21, 0.375], [0.26, 0.395], [0.31, 0.392], [0.29, 0.408], [0.24, 0.404]], '#98a4c4', 0.7);
  FL(mo, '#040207'); LN([[0.322, 0.225], [0.328, 0.28], [0.32, 0.335]], 1.5, '#8f64cc', 0.8); LN(mo.concat([mo[0]]), 1.7, INK);
  LN([[0.17, 0.26], [0.185, 0.2], [0.24, 0.165], [0.3, 0.152], [0.338, 0.17]], 1.3, INK, 0.7); LN([[0.18, 0.36], [0.23, 0.41], [0.29, 0.415], [0.325, 0.39]], 1.4, INK, 0.7);
  for (const q of [[[0.19, 0.25], [0.13, 0.225], [0.09, 0.24], [0.03, 0.2]], [[0.195, 0.32], [0.14, 0.33], [0.1, 0.31], [0.05, 0.335]], [[0.21, 0.36], [0.17, 0.4], [0.13, 0.4]], [[0.21, 0.205], [0.17, 0.15], [0.175, 0.11]], [[0.1, 0.235], [0.08, 0.27]]]) { LN(q, 2.1, '#0c0710', 0.95); LN(q.slice(0, 3), 0.9, '#8f64cc', 0.8); }
  LN([[0.12, -0.49], [0.27, -0.4], [0.335, -0.24], [0.335, -0.16], [0.31, -0.095]], 2.4); LN([[0.334, 0.12], [0.338, 0.17]], 2.2); LN([[0.33, 0.37], [0.316, 0.42], [0.27, 0.47], [0.17, 0.48], [0.04, 0.42], [-0.08, 0.33], [-0.2, 0.18]], 1.9);
  // ear, and hair cut round a bowl by somebody's mother
  { const c = [[0.29, -0.345], [0.27, -0.46], [0.12, -0.585], [-0.12, -0.62], [-0.34, -0.53], [-0.48, -0.32], [-0.5, -0.08], [-0.44, 0.1], [-0.36, 0.19], [-0.27, 0.16], [-0.235, 0.02], [-0.15, -0.02], [-0.09, -0.08], [-0.06, -0.2], [0.0, -0.27], [0.08, -0.3], [0.16, -0.31], [0.23, -0.325]];
    FP(c, { fill: hair.c, shadow: hair.dd, light: hair.l, shade: 0.4, maxShade: 10, inkW: 1.7, inkHeavy: 3 });
    FC(c, () => { for (const [q, w] of [[[[-0.1, -0.56], [0.06, -0.5], [0.16, -0.4], [0.2, -0.31]], 5], [[[-0.14, -0.56], [-0.02, -0.46], [0.05, -0.38], [0.08, -0.28]], 5], [[[-0.2, -0.54], [-0.12, -0.42], [-0.06, -0.3], [-0.06, -0.18]], 5], [[[-0.28, -0.52], [-0.24, -0.36], [-0.17, -0.2], [-0.15, -0.02]], 5], [[[-0.36, -0.46], [-0.36, -0.26], [-0.3, -0.06], [-0.28, 0.14]], 5]]) { ST(q, w, hair.l, 0.5); LN(q.map(z => [z[0] - 0.035, z[1] + 0.02]), 1.5, INK, 0.85); LN(q.map(z => [z[0] + 0.03, z[1] - 0.01]), 1.1, INK, 0.6); } });
    for (const q of [[[0.2, -0.36], [0.24, -0.3], [0.235, -0.25]], [[0.07, -0.33], [0.1, -0.27], [0.085, -0.22]], [[-0.07, -0.22], [-0.055, -0.12], [-0.08, -0.04]]]) ST(q, 3.4, hair.d);
    FP([[-0.13, -0.05], [-0.17, -0.09], [-0.22, -0.07], [-0.235, 0.0], [-0.215, 0.07], [-0.17, 0.12], [-0.135, 0.1], [-0.13, 0.03]], { fill: skin.c, shadow: skin.d, light: skin.l, shade: 0.4, maxShade: 3, inkW: 1.4, inkHeavy: 2.2 }); LN([[-0.15, -0.04], [-0.19, -0.045], [-0.2, 0.02], [-0.17, 0.07]], 1.3, INK, 0.75); }
  // the song: square notes on nothing, coming away from his mouth and going up, each with a cold edge
  { const m = hf([[0.36, 0.27]])[0]; [[10, 2, 4, 0.1], [22, -7, 5, -0.2], [30, 6, 3.4, 0.4], [38, -20, 6, 0.15], [52, -9, 4.4, -0.35], [56, -34, 5.4, 0.3], [70, -24, 3.6, -0.1], [72, -48, 4.4, 0.5], [44, 12, 2.8, 0.2]].forEach(([x, y, s, a], i) => { const G = E.frame(add(m, [x, y]), a, s), q = i % 3 === 1 ? [[-1, -0.9, 1], [1.05, -0.8, 1], [0.95, 0.95, 1], [0.95, 3.6, 1], [0.55, 3.6, 1], [0.6, 0.95, 1], [-1.05, 0.85, 1]] : i % 3 === 2 ? [[0, -1.2, 1], [1.1, 0, 1], [0.1, 1.2, 1], [-1.1, 0.1, 1]] : [[-1, -0.95, 1], [0.9, -1.05, 1], [1.05, 0.9, 1], [-0.95, 1, 1]]; f.flat(G(q), '#050308', { stroke: '#2a1c3c', sw: 1 }); f.line(G([[0.8, -0.8], [0.9, 0.6]]), 1.2, '#9a6fd6', { op: 0.85, straight: true }); f.line(G([[-1.4, 0.4], [-2.6, 0.7]]), 1, '#1a1022', { op: 0.5, straight: true }); }); }

  // ================================================================ the book: a choir book, drowned
  f.bone('hand_n'); hand(f, WN, 0.02, 60, skin, { view: 'back', spread: 0.16, curls: [0.1, 0.12, 0.16, 0.22], cdir: -1, thumb: null, fl: -1 });   // laid flat under the boards
  f.bone('hymnal');
  { const b0 = [308, 612], b1 = [350, 624], b2 = [398, 616], up = [33, -66], ex = [9, 15], tp = (p, k = 1) => add(p, mul(up, k)), dn = (p, k = 1) => add(p, mul(ex, k));
    // boards under it all
    f.part([[...add(dn(b0), [-6, 1]), 1], add(dn(b1), [2, 4]), [...add(dn(b2), [7, 1]), 1], [...add(dn(tp(b2, 1.06)), [6, 0]), 1], add(dn(tp(b1, 1.08)), [2, 0]), [...add(dn(tp(b0, 1.06)), [-5, 0]), 1]], leather(f, hide, { inkW: 1.7, inkHeavy: 3.2, maxShade: 6 }));
    for (const c of [add(dn(b2), [1, -4]), add(dn(tp(b2)), [1, 6])]) f.part([add(c, [-6, -6]), add(c, [6, -7]), add(c, [7, 6]), add(c, [-5, 7])], { fill: '#6e7a62', shadow: '#2c3630', light: '#aebb9a', shade: 0.4, sharp: true, inkW: 1.2, inkHeavy: 1.9, cast: false, hatch: false });
    // the leaves: a thick swollen block, its foot and its side in waves, standing off the spine in two humps
    const hump = (a, b, h) => [a, add(lerp(a, b, 0.22), [0, -h * 0.72]), add(lerp(a, b, 0.5), [0, -h]), add(lerp(a, b, 0.8), [0, -h * 0.7]), b];
    const pg = (a, b, h, far) => { const lo = hump(a, b, h), hi = hump(tp(a), tp(b), h * 0.9), L = (u, v) => add(lerp(lerp(a, b, u), lerp(tp(a), tp(b), u), v), [0, -h * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * 0.95]);
      const blk = [...lo, dn(b, 0.86), add(dn(lerp(a, b, 0.5), 0.86), [0, 2]), dn(a, 0.86)]; f.part(blk, cloth(f, page, { inkW: 1.4, inkHeavy: 2.4, cast: false, tex: null, maxShade: 6 })); clip(f, blk, () => { for (let i = 1; i < 8; i++) { const t = i / 8; f.line(lo.map((q, k) => add(lerp(q, dn(lerp(a, b, k / 4), 0.9), t), [0, Math.sin(k * 2.2 + i * 1.7) * 2.2])), i % 3 ? 1 : 1.6, i % 3 ? page.d : page.dd, { op: 0.85 }); } });
      const sheet = [...lo, ...hi.slice().reverse()]; f.part(sheet, cloth(f, far ? pal('#a99d7c', { d: '#6c6552', dd: '#3c392f', l: '#d3c9a6' }) : page, { inkW: 1.5, inkHeavy: 2.5, cast: false, tex: null, shade: 0.18, hatch: false }));
      clip(f, sheet, () => { 
        plane(f, [L(0.72, 0), L(1.02, 0), L(1.02, 1), L(0.72, 1)], far ? page.dd : page.d, 0.5); plane(f, [L(0.24, 0), L(0.5, 0), L(0.5, 1), L(0.24, 1)], page.l, far ? 0.25 : 0.5); plane(f, [L(-0.02, 0), L(0.1, 0), L(0.1, 1), L(-0.02, 1)], page.dd, 0.4);
        // four-line staves in red, square notes in black, a painted initial, all of it run and stained
        for (let s = 0; s < 3; s++) { const v0 = 0.8 - s * 0.27; for (let k = 0; k < 4; k++) f.line([0.1, 0.3, 0.5, 0.7, 0.92].map(u => L(u, v0 - k * 0.038)), 1.1, '#8a3428', { op: 0.75 }); for (let k = 0; k < 6; k++) { const u = 0.2 + k * 0.125, c = L(u, v0 - 0.02 - ((k * 7 + s * 3 + (far ? 2 : 0)) % 4) * 0.032); f.flat([add(c, [-2.4, -1.8]), add(c, [2.2, -2.2]), add(c, [2.4, 1.6]), add(c, [-2.2, 2])], '#15100e', { op: 0.92 }); if ((k + s) % 3 === 0) f.line([add(c, [2, 0]), add(c, [2, 7])], 1.1, '#15100e'); } f.line([0.2, 0.34, 0.5, 0.64, 0.8].map(u => L(u, v0 - 0.165)), 1.3, '#2a211a', { op: 0.6, dash: '3 2' }); }
        if (!far) { const c = L(0.17, 0.77); f.part([add(c, [-6, -7]), add(c, [6, -8]), add(c, [7, 6]), add(c, [-5, 7])], { fill: '#7a2e26', shadow: '#401612', light: '#b8604c', shade: 0.3, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); f.line([add(c, [-2, 3]), add(c, [-1, -4]), add(c, [3, -4]), add(c, [3, 3])], 1.7, '#a88c48'); }
        plane(f, [L(0.4, -0.05), L(0.62, 0.12), L(0.9, 0.2), L(1.1, 0.1), L(1.1, -0.1)], '#5e6a4c', 0.5); plane(f, [L(0.0, 0.86), L(0.3, 0.9), L(0.44, 1.05), L(0, 1.1)], '#6e6a48', 0.45); });
      return L; };
    const L1 = pg(b0, b1, 9, true), L2 = pg(b1, b2, 13, false);
    f.stroke([b1, lerp(b1, tp(b1), 0.5), tp(b1)], 4, INK, { op: 0.9 });
    // leaves that have come up and will not lie down
    for (const [u, k, h] of [[0.86, 0.55, 15], [0.62, 0.8, 12]]) { const a = L2(u, 0.02), b = L2(u, 0.98), t = [k * 18, -h]; const q = [a, add(lerp(a, b, 0.5), [2, -3]), b, add(b, t), add(add(lerp(a, b, 0.55), t), [4, -5]), add(a, mul(t, 0.8))]; f.part(q, cloth(f, page, { inkW: 1.3, inkHeavy: 2.2, cast: true, tex: null, hatch: false, shade: 0.3, maxShade: 5 })); f.stroke([add(a, [3, -3]), add(lerp(a, b, 0.5), [6, -8]), add(b, [6, -5])], 2.6, page.d, { op: 0.7 }); }
    // ribbons, and the water still coming out of it
    for (const [x, c, l] of [[-2, '#7a2e2a', 34], [4, '#3c5a68', 27]]) { const s = add(dn(b1, 0.9), [x, 0]), q = [s, add(s, [x * 0.6, l * 0.5]), add(s, [x * 1.2 - 2, l])]; f.line(q, 5, INK); f.line(q, 3, c); }
    runlet(f, [dn(b2, 0.9), add(dn(b2), [0, 12]), add(dn(b2), [-1, 26])], 2.4, 0.7); X.drip(add(dn(b2), [-1, 40])); runlet(f, [add(dn(b0), [16, 2]), add(dn(b0), [16, 16])], 2, 0.7); X.drip(add(dn(b0), [16, 28]), 0.8);
    f.stroke([L2(0.98, 0.5), add(L2(0.98, 0.5), [12, 10]), add(L2(0.98, 0.5), [9, 34]), add(L2(0.98, 0.5), [13, 54])], 5, INK); f.stroke([L2(0.98, 0.5), add(L2(0.98, 0.5), [12, 10]), add(L2(0.98, 0.5), [9, 34]), add(L2(0.98, 0.5), [13, 53])], 3, '#2c3420');
    X.barnacles([[...add(dn(tp(b2, 0.5)), [4, 0]), 4], [...add(dn(tp(b2, 0.38)), [3, 0]), 3]]); }
  // far fingers over the edge of the far page
  f.bone('hand_f'); H5.re(f, () => { for (let i = 0; i < 4; i++) { const a = [324 + i * 6.6, 590 - i * 12.4], l = [8, 11, 10, 7][i]; f.part(tube([add(a, [-9, 0]), add(a, [-1, -1]), add(a, [l * 0.6, 0]), add(a, [l, 1.6])], [8.6, 9, 8.4, 6.8]), flesh(f, pal('#a9b8be', { d: '#5c6c8c', l: '#dce5df' }), { inkW: 1.1, inkHeavy: 1.9, cast: true, hatch: false, shade: 0.36, maxShade: 3 })); f.flat(ell(add(a, [l + 0.8, 1.6]), 2.5, 2, 0.2, 7), '#5c688e'); f.line([add(a, [-2, -5]), add(a, [0, -2]), add(a, [-1, 1])], 0.9, INK, { op: 0.5 }); } }, () => {
    // the back of the hand stands behind the boards, only its edge and the row of knuckles show beside the leaves; from there the fingers come over
    const hp = pal('#8496a8', { d: '#46567a', dd: '#262d46', l: '#b7c6cc' }), hn = [[342, 630], [326, 636], [315, 622], [311, 604], [312, 588], [316, 573], [322, 560], [329, 548], [337, 544], [346, 547], [348, 556], [340, 580], [335, 604]];   // it narrows to the wrist and goes down behind the near sleeve
    f.part(hn, flesh(f, hp, { inkW: 1.2, inkHeavy: 2.4, cast: true, hatch: false, shade: 0.42, maxShade: 6 })); f.flat([[343, 631], [325, 637], [315, 621], [313, 611], [330, 606], [339, 611]], '#1a2138', { op: 0.55 }); for (let i = 0; i < 3; i++) f.stroke([[314 + i * 6.6, 588 - i * 12.4], [320 + i * 6.6, 586 - i * 12.4]], 2, hp.d, { op: 0.7 });
    for (let i = 0; i < 4; i++) { const a = [324 + i * 6.6, 590 - i * 12.4], l = [8, 11, 10, 7][i], w = [8.6, 9.2, 9.2, 8.2][i];
      const q = [[-9, -w * 0.32], [-6.4, -w * 0.52], [-1, -w * 0.52 - 0.8], [l * 0.6, -w * 0.45], [l + 1.4, -w * 0.3 + 1.4], [l + 3.6, 2], [l + 1.4, w * 0.36 + 1.6], [l * 0.6, w * 0.46], [-1, w * 0.46 - 0.6], [-6.4, w * 0.46], [-9.4, w * 0.24]].map(z => add(a, z));
      f.part(q, flesh(f, hp, { inkW: 1.1, inkHeavy: 1.9, cast: true, hatch: false, shade: 0.36, maxShade: 3 })); f.flat(ell(add(a, [-5, -1]), 2.6, 2.4, 0, 8), hp.l, { op: 0.7 }); f.flat(ell(add(a, [l + 0.8, 1.6]), 2.5, 2, 0.2, 7), '#5c688e'); f.line([add(a, [0, -5]), add(a, [2, -1]), add(a, [0.6, 3.4])], 0.9, INK, { op: 0.5 }); } });

  // ================================================================ near arm: the wide sleeve hangs from it like a wet sail; the hand under the book
  f.bone('hand_n'); { const G = E.frame(WN, 0.05, 1);   // the thumb, over the foot of the leaves
    f.part(tube(G([[-4, -4], [6, -13], [17, -20], [25, -24]]), [13, 12, 10, 7]), flesh(f, skin, { cast: true, inkW: 1.2, inkHeavy: 2.1, hatch: false, maxShade: 3.4 })); f.flat(G(ell([24, -23.4], 3, 2.3, -0.5, 7)), '#56608a'); f.line(G([[13, -21], [16, -18], [18, -15]]), 1, INK, { op: 0.55 }); }
  f.bone('forearm_n'); f.part(tube([lerp(EN, WN, 0.5), WN], [18, 15]), cloth(f, cs, { cast: false, inkHeavy: 2.4 })); for (const t of [0.8, 0.88, 0.96]) f.rivet(lp(EN, WN, t, -5), 1.7, '#6a6e7c');
  { // the arm first: shoulder, elbow hung at his side, forearm coming forward and a little up; the cloth lies on it, is dragged into
    // the crook, and what is left over hangs off the underside of the forearm to the mouth of the sleeve
    const u = norm(sub(SN, EN)), v = norm(sub(WN, EN)), hang = [[238, 604], [250, 622], [264, 646], [280, 668], [291, 676, 1], [302, 664], [312, 644], [316, 628], [311, 616]];
    const o = [[255, 500], [246, 510], [242, 526], [241, 546], [236, 566], [231, 584], [231, 597], ...hang, [297, 607], [282, 596], [274, 584, 1], [280, 566], [285, 546], [286, 526], [281, 510], [270, 500]];
    // inside of the mouth, dark, seen under the wrist
    split(f, () => {
      f.part([[302, 614], [314, 617], [319, 630], [314, 650], [303, 668], [292, 677], [292, 652], [297, 630]], cloth(f, spF, { cast: false, inkW: 1.3, inkHeavy: 2, shade: 0.5 })); plane(f, [[305, 618], [314, 624], [311, 646], [299, 666], [299, 638]], '#23262f', 0.8);
      f.part(o, cloth(f, sp, { maxShade: 9, castOp: 0.5, inkW: 0, inkHeavy: 0 }));
      clip(f, o, () => {
        // upper arm: a round limb under wet linen, lit down its front, in shade behind
        plane(f, [[232, 520], [250, 520], [248, 552], [242, 582], [232, 604], [220, 600]], sp.d, 0.6); hatch(f, [[250, 518], [247, 552], [240, 586]], [[240, 520], [238, 552], [230, 588]], 11, { op: 0.4, bow: 2 }); plane(f, [[266, 508], [279, 516], [281, 542], [275, 566], [265, 558], [262, 530]], sp.l, 0.6);
        // drags from the armhole and into the crook
        for (const [q, w] of [[[[278, 516], [264, 528], [248, 532]], 5], [[[284, 544], [266, 552], [244, 552]], 5.5], [[[276, 580], [262, 574], [240, 570]], 6], [[[275, 585], [258, 588], [234, 588]], 6]]) V.fold(f, q, w, sp);
        plane(f, [[232, 582], [242, 584], [246, 596], [238, 604], [230, 598]], sp.l, 0.55); f.stroke([[238, 578], [247, 590], [246, 602]], 2.2, sp.dd, { op: 0.7 });   // the elbow's point, cloth tight on it
        // forearm: a second round limb, its top edge lit, its own shadow thrown on the slack that hangs from it
        plane(f, [[276, 590], [290, 603], [311, 614], [309, 622], [288, 614], [268, 602]], sp.l, 0.65); f.stroke([[244, 606], [268, 616], [292, 627], [314, 634]], 7, sp.d, { op: 0.8 }); f.stroke([[246, 609], [270, 620], [294, 631], [313, 637]], 2, INK, { op: 0.7 });
        for (const [q, w] of [[[[262, 616], [270, 636], [283, 664]], 7], [[[280, 624], [286, 642], [292, 668]], 7], [[[299, 632], [301, 646], [299, 664]], 5.5]]) V.fold(f, q, w, sp, { grow: 0.7 });
        plane(f, [[256, 640], [280, 646], [320, 640], [320, 690], [260, 690]], '#64725c', 0.5); });
      f.line(o.slice(0, 7), 2.6, INK); f.line(o.slice(6, 12), 2.8, INK); f.line(o.slice(11, 16), 1.7, INK); f.line(o.slice(15, 18), 1.7, INK); f.line(o.slice(17), 1.8, INK); f.stroke([[274, 584], [264, 588], [254, 594]], 3, INK, { op: 0.85 }); f.stitches([[290, 670], [299, 658], [307, 642], [311, 629], [307, 618]], '#6a6656', 0.9);
    }, [['upperarm_n', side(EN, u, 26)], ['forearm_n', side(EN, v, 26)]]); }
  X.drip([291, 688]);
  f.bone('root'); X.puddle([298, 788], 92, 0.42);
  return f;
}
module.exports = { drownedChoirboy, heroes: [{ key: 'drowned_choirboy', name: 'Drowned Choirboy', tier: 'small', w: 600, h: 820, flip: true, build: drownedChoirboy }] };
