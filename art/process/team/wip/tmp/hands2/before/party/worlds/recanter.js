// World XIII, the Recanter, redrawn (2026-12-23). "He recanted, and was spared the fire. He must wear the coat until he dies. He has not died."
// The court's penitent as the court dressed him: a dun pasteboard cone, painted by the yard and crushed by nine hundred years of doorways; the
// coat of shame, two sackcloth panels over a ragged shift, a red saltire on each and the flames painted head down, for the spared; a halter with a knot for
// every stroke of the lash; the candle. He watches it, bent over it, as if it were the one thing that might still go out. His face is bare: that was the point.
// Sides: faces right, his right side to us. Weight on the straight far leg behind; the near foot feels forward. Both hands round the candle, the far one above.
// Behind to front: far leg, far arm, near leg, shift, back panel, front panel, girdle, placard, halter, head, hat, candle, hands, near arm.
// Bones, parents as before; rosary (on the near hand) is new, so it hangs.
'use strict';
const K = require('./kit_pyreB');
const { B, Y, Q, T, VH, G, W3, F2, F3, E, INK, pal, clip, split, side, rnd, form, fo } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 970;
// a flame brushed on cloth or board, its tip at p + dir: black body, a red line down one side, the paint cracked off in flakes
function brushed(f, p, w, tip, ground) { const d = sub(tip, p), l = E.len(d), u = mul(d, 1 / l), n = [-u[1], u[0]], X = (t, v) => add(add(p, mul(u, l * t)), mul(n, v * w)), s = f.r() < 0.5 ? 1 : -1, q = [X(-0.04, -0.52), X(0.16, -0.66), X(0.4, -0.3 + 0.2 * s), X(0.7, 0.16 * s), [...X(1, 0.42 * s), 1], X(0.72, 0.42 * s + 0.12), X(0.44, 0.34 + 0.12 * s), X(0.18, 0.6), X(-0.04, 0.52)];
  f.flat(q.map(z => { const c = X(0.4, 0), e = add(c, mul(sub(z, c), 1.0)); return [...add(e, mul(norm(sub(z, c)), 3.4)), z[2] || 0]; }), Y.C.rubric, { op: 0.9 }); f.flat(q, '#1c161a', { op: 0.96 }); for (let i = 0; i < l / 9; i++) f.flat(ell(X(rnd(f, 0, 0.7), rnd(f, -0.4, 0.4)), rnd(f, 0.8, 2.4), rnd(f, 0.6, 1.6), rnd(f, 0, 3), 6), ground, { op: 0.85 }); f.stroke([X(0.05, -0.2), X(0.35, 0), X(0.6, 0.16 * s)], 1.4, '#4b4045', { op: 0.8 }); }
function recanter() {
  const f = K.fig(1324, GY), FL = K.FLof(f), sk = T.skin, skF = T.skinF;
  const sh = pal('#77716d', { d: '#474248', dd: '#232027', l: '#aca59c' }), shF = pal('#514c4d', { d: '#302c32', dd: '#19171c', l: '#777069' }), tb = pal('#94835d', { d: '#574a39', dd: '#2a2320', l: '#c8b688' }), tbB = pal('#75674c', { d: '#443a30', dd: '#221d1c', l: '#a19070' }), pb = pal('#8f774e', { d: '#554330', dd: '#2a201b', l: '#c6ab78' });
  const PV = [238, 652], TO = [240, 628], N = [292, 476], HC = [340, 432], H = 96, HA = 0.3;
  const SN = [256, 512], EN = [294, 632], WN = [410, 588], SF = [312, 504], EF = [370, 604], WF = [424, 538];
  const HN = [256, 660], KN = [304, 804], AN = [330, 926], HF = [222, 660], KF = [204, 810], AF = [186, 932];
  const CB = [446, 604], CT = [440, 476], ca = Math.atan2(CT[1] - CB[1], CT[0] - CB[0]), cat = t => lerp(CB, CT, t);
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('candle', cat(0.2), 'hand_n').joint('hat', add(HC, [-4, -36]), 'head').joint('skirt', TO, 'pelvis').joint('noose_tail', [318, 512], 'torso').joint('placard', [206, 640], 'pelvis').joint('rosary', [402, 598], 'hand_n');

  f.bone('root'); Y.floor(f, [262, GY - 3], 156, 10, { drifts: 3, bits: 10 }); for (const [x, y, r] of [[446, GY - 1, 7], [462, GY + 2, 3.6], [430, GY + 2, 3]]) f.flat(ell([x, y], r * 1.4, r * 0.42, 0, 10), '#120e14', { stroke: INK, sw: 1 });

  const scab = (q, r) => { FL(B.wob(f, ell(q, r * 1.5, r * 1.2, 0.2, 9), 2), '#5b2f30', 0.55); FL(B.wob(f, ell(q, r, r * 0.8, 0.2, 8), 1.4), '#36191b', 0.95); f.stroke([add(q, [-r * 0.5, -r * 0.3]), add(q, [r * 0.4, -r * 0.4])], 1.6, '#96605a', { op: 0.9 }); };
  // ================= the far leg: straight, everything he weighs is on it
  K.leg(f, HF, KF, AF, [66, 56, 42, 42, 25], skF, ['thigh_f', 'shin_f', 'foot_f'], { foot: { s: 0.94 } }); f.bone('shin_f'); scab([214, 806], 7); K.crack(f, [206, 850], 1.4, 34, 1.5);

  // ================= the far arm
  F3.limb2(f, SF, EF, WF, [48, 42, 31, 33, 20], skF, ['upperarm_f', 'forearm_f'], {}); F3.sleeve(f, SF, EF, lerp(EF, WF, 0.16), [62, 56, 50, 48, 46], shF, ['upperarm_f', 'forearm_f'], { full: 0.9 });
  f.bone('forearm_f'); K.crack(f, lerp(EF, WF, 0.4), -0.9, 32, 1.6);

  // ================= the near leg: bent, the toes only trying the floor
  K.leg(f, HN, KN, AN, [72, 60, 44, 45, 26], sk, ['thigh_n', 'shin_n', 'foot_n'], { foot: { s: 1 } });
  f.bone('shin_n'); scab([318, 800], 8); scab([310, 818], 5); K.char(f, [[322, 846], [334, 850], [338, 876], [330, 894], [318, 884], [314, 862]], [[[326, 852], [328, 888]]], { rag: 0.6, crust: { size: 8 } }); f.bone('foot_n'); K.hole(f, [368, 946], 5, 4, 0.3);

  // ================= the shift under the coat, to the knee
  f.bone('skirt');
  { const hm = B.hem(f, [[348, 778], [300, 794], [240, 792], [178, 798]], 15, [-0.03, 1]), g = [[296, 624], [240, 632], [194, 624], [184, 700], ...hm.slice().reverse(), [340, 740], [318, 680]];
    form(f, g, B.CL(f, sh, { inkHeavy: 4.2, maxShade: 12 }), () => { FL([[160, 820], [178, 700], [190, 620], [226, 620], [220, 720], [214, 820]], sh.dd, 0.6); FL([[214, 820], [220, 720], [232, 640], [256, 640], [250, 740], [250, 820]], sh.d, 0.6); for (const [l, w] of [[[[232, 640], [232, 720], [228, 792]], 12], [[[252, 640], [258, 720], [256, 790]], 11]]) fo(f, l, w, sh, { open: 1 }); FL([[160, 770], [250, 764], [360, 756], [360, 820], [160, 820]], '#1b171c', 0.5); }); K.scorch(f, g, hm, 11, { hot: 0.25 }); }
  // ================= trunk of the shift
  f.bone('torso'); { const g = [[296, 474], [256, 470], [220, 492], [198, 534], [190, 590], [192, 640], [242, 650], [298, 640], [318, 590], [330, 540], [324, 500]]; form(f, g, B.CL(f, sh, { inkHeavy: 4, maxShade: 12 }), () => { FL([[180, 650], [190, 540], [220, 488], [250, 474], [246, 560], [240, 650]], sh.dd, 0.55); FL([[246, 560], [262, 500], [280, 520], [270, 650], [240, 650]], sh.d, 0.5); }); }

  // ================= the coat of shame: a panel behind, a panel before, sewn only at the shoulders. Each turns with the body it hangs on
  const waist = [['torso', side([250, 634], [0, -1])], ['skirt', side([250, 634], [0, 1])]];
  { const hm = B.hem(f, [[214, 772], [182, 780], [148, 770]], 16, [-0.06, 1]), g = [[284, 474], [254, 466], [218, 484], [192, 526], [180, 580], [178, 636], [168, 700], ...hm.slice().reverse(), [222, 700], [226, 636], [230, 560], [248, 506], [276, 490]];
    split(f, () => { form(f, g, B.CL(f, tbB, { inkHeavy: 4.4, maxShade: 12 }), () => { FL([[130, 800], [170, 640], [180, 560], [214, 488], [240, 474], [212, 560], [200, 640], [186, 800]], tbB.dd, 0.55); FL([[186, 800], [200, 640], [212, 560], [236, 480], [250, 480], [230, 560], [226, 640], [216, 800]], tbB.d, 0.4); for (const [a, b] of [[[162, 660], [220, 748]], [[222, 660], [158, 752]]]) { f.stroke([a, lerp(a, b, 0.5), b], 17, Y.C.rubric, { op: 0.8 }); f.stroke([add(a, [2, -5]), add(lerp(a, b, 0.5), [2, -5]), add(b, [2, -5])], 3, '#c4614a', { op: 0.5 }); } for (const [l, w] of [[[[206, 510], [192, 580], [192, 630]], 11], [[[196, 646], [184, 710], [172, 776]], 12]]) fo(f, l, w, tbB); FL([[130, 748], [220, 744], [224, 800], [130, 800]], '#17131a', 0.55); }); }, waist);
    f.bone('skirt'); K.scorch(f, g, hm, 13, { hot: 0.5 }); Y.creep(f, [[150, 780], [166, 784], [182, 782]], 15, 5, {}); }
  { const hm = B.hem(f, [[384, 762], [350, 782], [310, 786], [270, 776]], 17, [0.03, 1]), g = [[272, 478], [304, 484], [326, 500], [336, 532], [334, 580], [320, 634], [342, 690], [366, 734], ...hm.slice(1), [262, 720], [258, 640], [264, 570], [262, 516]];
    split(f, () => { form(f, g, B.CL(f, tb, { inkHeavy: 4.4, maxShade: 12, tex: 'weave' + f.o.seed, texOp: 0.6 }), () => {
      FL([[250, 800], [254, 640], [262, 480], [282, 482], [280, 560], [278, 640], [288, 800]], tb.d, 0.75); FL([[250, 800], [254, 640], [262, 480], [268, 480], [266, 640], [270, 800]], tb.dd, 0.5); FL([[306, 500], [328, 520], [328, 576], [312, 620], [302, 560]], tb.l, 0.42); FL([[318, 650], [336, 690], [368, 748], [350, 760], [322, 700]], tb.l, 0.42);
      // the saltire: two strokes of a wide brush, dry at their ends, laid across chest and thigh alike
      const br = (a, b, w) => { const m = add(lerp(a, b, 0.5), [2, 3]), n = norm(sub(b, a)), v = [-n[1], n[0]]; f.stroke([a, m, b], w, Y.C.rubric, { op: 0.92 }); for (const o of [-0.34, -0.1, 0.16, 0.38]) { f.stroke([add(a, add(mul(v, o * w), mul(n, rnd(f, -12, -2)))), add(m, mul(v, o * w)), add(b, add(mul(v, o * w), mul(n, rnd(f, 2, 14))))], 3.4, o < 0 ? '#b9503c' : '#6d1a16', { op: 0.7 }); } };
      br([268, 650], [356, 728], 15); br([330, 646], [270, 732], 15); br([274, 520], [326, 608], 15); br([326, 516], [272, 612], 15); for (let i = 0; i < 46; i++) FL(ell([rnd(f, 268, 366), rnd(f, 510, 770)], rnd(f, 1, 4), rnd(f, 0.8, 2), rnd(f, 0, 3), 6), tb.c, 0.8);
      for (const [x, y, w, tx, ty] of [[278, 742, 13, 274, 784], [302, 746, 14, 306, 792], [328, 744, 14, 326, 788], [354, 738, 13, 364, 780]]) brushed(f, [x, y - 4], w, [tx, ty], tb.c); f.stroke([[262, 738], [310, 742], [374, 730]], 6, '#1c161a', { op: 0.94 }); f.stroke([[262, 731], [310, 735], [370, 724]], 3, Y.C.rubric, { op: 0.9 });
      for (const [l, w] of [[[[290, 500], [286, 560], [288, 626]], 10], [[[322, 540], [306, 590], [296, 628]], 10], [[[284, 646], [290, 710], [288, 780]], 12], [[[304, 646], [326, 710], [334, 780]], 12], [[[316, 650], [346, 706], [362, 764]], 9]]) fo(f, l, w, tb, { op: 0.8 }); FL([[250, 764], [310, 768], [390, 744], [400, 800], [250, 800]], '#17131a', 0.45); }); }, waist);
    f.bone('skirt'); K.scorch(f, g, hm, 13, { hot: 0.5 }); Y.creep(f, [[352, 786], [368, 778], [382, 768]], 17, 6, {}); Y.creep(f, [[272, 784], [286, 788], [300, 790]], 12, 4, {});
    f.bone('torso'); for (const [a, b] of [[[270, 480], [262, 498]], [[284, 476], [278, 492]]]) f.line([a, b], 1.8, '#d8ccac'); }
  // the girdle: hemp, twice round, its ends down the far side of the hip
  f.bone('pelvis'); { const l = [[180, 628], [222, 642], [276, 642], [320, 628]]; f.stroke(l.map(q => add(q, [0, 9])), 10, '#0d0a0d', { op: 0.45 }); F2.rope(f, l, 8.4, '#93815c'); F2.rope(f, l.map(q => add(q, [0, 9])), 7.8, '#7f6e50'); F2.rope(f, [[300, 640], [308, 666], [304, 698], [308, 726]], 6.4, '#7f6e50', { fray: true }); B.knot(f, [299, 640], 8, '#93815c', 0); }
  // the sentence, on a board at his hip
  f.bone('placard'); { const p = [206, 640], c = [200, 712]; for (const x of [-22, 24]) K.cord(f, [add(p, [0, 0]), lerp(p, add(c, [x, -20]), 0.5), add(c, [x, -20])], 2.4, '#8a7860'); B.knot(f, p, 4.4, '#8a7860', 0); K.placard(f, c, -0.05, 74, 56, { w: 1.7, rows: 5, st: 0.036 }); for (const x of [-22, 24]) f.flat(ell(add(c, [x, -18]), 2.6, 2.4, 0, 7), INK); }

  // ================= the head, bowed; the neck comes forward out of the coat like a tortoise's
  f.bone('head');
  const { hf, h, v, k } = K.face(f, [286, 492], 40, HC, H, HA, { lid: 0.8, gaunt: 1, age: 0.9, chin: -0.01, brow: 0.004, nose: { l: 0.018, h: 0.01, b: 0.004, d: 0.012 }, mouth: 'slack', browCol: '#4a4144', browW: 0.6, browLift: 1.6, look: [0.8, 1.6], iris: '#7b7a70' });
  FL(hf([[0.17, 0.296], [0.2, 0.282], [0.26, 0.276], [0.312, 0.28], [0.3, 0.302], [0.25, 0.31], [0.2, 0.306]]), '#1a0f12'); f.stroke(hf([[0.2, 0.318], [0.25, 0.324], [0.3, 0.314]]), 3.4, mix(v.lip, v.light, 0.1), { op: 0.95 }); f.line(hf([[0.225, 0.284], [0.25, 0.281], [0.275, 0.282]]), 2, '#a5977c');
  FL(hf([[-0.1, 0.06], [0.02, 0.16], [0.09, 0.3], [0.02, 0.36], [-0.12, 0.24]]), '#2a2028', 0.3); Q.crop(f, hf, '#3f383c', { k, n: 260, op: 0.42 }); Q.stubble(f, hf, '#3a3234', { k, n: 150, op: 0.6 }); Q.ear(f, hf, v, k);
  K.char(f, hf([[-0.05, 0.13], [0.03, 0.14], [0.06, 0.22], [0.02, 0.3], [-0.05, 0.28], [-0.09, 0.2]]), [hf([[-0.02, 0.16], [0.0, 0.26]])], { rag: 0.5, crust: { size: 7 } }); K.crack(f, h([-0.02, 0.12]), -1.7, 20, 1.4, 0);
  // the halter: a loop round the neck, a knot for each stroke
  f.bone('torso'); { const l = [[262, 480], [272, 504], [296, 516], [320, 508], [326, 496]]; F2.rope(f, l, 8.6, '#93815c'); }
  f.bone('noose_tail'); { const l = [[318, 510], [324, 556], [320, 604], [322, 628]]; F2.rope(f, l, 7.6, '#93815c', { fray: true }); for (const [x, y] of [[318, 511], [324, 552], [321, 592]]) { form(f, B.wob(f, ell([x, y], 7.6, 6.6, 0.3, 10), 1.4), { fill: '#93815c', shadow: '#4a3e30', light: '#cdb98a', shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }, () => { f.line([[x - 7, y + 2], [x, y - 2], [x + 7, y + 1]], 1.6, '#30261e'); f.line([[x - 5, y - 4], [x + 2, y + 5]], 1.3, '#30261e', { op: 0.8 }); }); } }

  // ================= the cone: pasteboard, one glued seam, its point knocked over; flames upside down on it, too
  f.bone('hat');
  { const X = (x, y, z) => { const b = Math.max(0, -y - 1.3) * 0.16; return [x + b * b * 1.6 + 0.02, y, z]; }, o = [X(-0.475, -0.09), X(-0.44, -0.4), X(-0.345, -0.86), X(-0.27, -1.2), X(-0.225, -1.32), X(-0.18, -1.62), X(-0.09, -1.98), X(-0.03, -2.16), [0.2, -2.42, 1], [0.24, -2.36, 1], [0.16, -2.1], X(0.06, -1.94), X(0.1, -1.6), X(0.15, -1.3), X(0.13, -1.18), X(0.21, -0.84), X(0.29, -0.52), X(0.335, -0.27), X(0.2, -0.17), X(-0.06, -0.08), X(-0.3, -0.05)];
    form(f, hf(o), { fill: pb.c, shadow: pb.d, light: pb.l, shade: 0.24, maxShade: 14, inkW: 1.9, inkHeavy: 4.2, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.4 }, () => {
      FL(hf([[-0.6, 0], [-0.5, -0.6], [-0.3, -1.4], [-0.1, -2.2], [0.02, -2.2], [-0.12, -1.4], [-0.2, -0.7], [-0.24, 0]]), pb.d, 0.75); FL(hf([[-0.6, 0], [-0.5, -0.6], [-0.3, -1.4], [-0.1, -2.1], [-0.05, -2.1], [-0.22, -1.4], [-0.34, -0.7], [-0.4, 0]]), pb.dd, 0.55); FL(hf([[0.06, -0.3], [0.24, -0.34], [0.12, -0.9], [0.05, -1.3], [0.02, -0.9]]), pb.l, 0.45); FL(hf([[0.0, -1.44], [0.1, -1.4], [0.04, -1.84], [-0.02, -1.9]]), pb.l, 0.4);
      for (const [y, l, w, b] of [[-1.62, 0.3, 0.075, 0.05], [-1.6, 0.36, 0.075, -0.07]]) brushed(f, h([b + 0.0, y]), w * H, h([b * 1.6 + 0.02, y + l]), pb.c); f.stroke(hf([[-0.18, -1.63], [0.0, -1.6], [0.12, -1.65]]), 5, '#1c161a'); f.stroke(hf([[-0.2, -1.69], [0.0, -1.66], [0.12, -1.71]]), 3, Y.C.rubric);
      for (const [x, tx, l, w] of [[-0.24, -0.29, 0.5, 0.125], [-0.03, -0.03, 0.62, 0.14], [0.15, 0.2, 0.46, 0.1]]) brushed(f, h([x, -0.94 + (x + 0.1) * -0.08]), w * H, h([tx, -0.94 + l]), pb.c); f.stroke(hf([[-0.36, -0.93], [-0.06, -0.92], [0.22, -0.99]]), 6, '#1c161a'); f.stroke(hf([[-0.36, -1.0], [-0.06, -0.99], [0.2, -1.06]]), 3.4, Y.C.rubric);
      // where it has been crushed and pushed straight again
      f.stroke(hf([[-0.28, -1.24], [-0.1, -1.18], [0.02, -1.24], [0.16, -1.2]]), 4.4, pb.dd, { op: 0.8 }); f.stroke(hf([[-0.24, -1.21], [-0.1, -1.15], [0.02, -1.2], [0.15, -1.17]]), 2.6, pb.l, { op: 0.6 }); f.stroke(hf([[-0.06, -2.02], [0.06, -2.1], [0.12, -2.06]]), 4, pb.dd, { op: 0.85 }); f.line(hf([[-0.06, -0.1], [-0.05, -0.8], [-0.04, -1.5], [0.02, -2.1]]), 1.6, pb.dd, { op: 0.9 }); f.line(hf([[-0.045, -0.1], [-0.035, -0.8], [-0.025, -1.5]]), 1.2, pb.l, { op: 0.6 }); for (const y of [-0.24, -0.46, -0.7, -1.02, -1.36]) f.line(hf([[-0.09, y], [-0.01, y - 0.02]]), 1.7, '#cbbd97');
      for (let i = 0; i < 40; i++) FL(ell(h([rnd(f, -0.44, 0.3), -Math.pow(f.r(), 1.4) * 2.1]), rnd(f, 1, 4), rnd(f, 0.8, 2.4), 0, 6), i % 3 ? '#2b2220' : '#b09a70', 0.4); });
    f.line(hf([[-0.46, -0.08], [-0.3, -0.045], [-0.06, -0.075], [0.2, -0.165], [0.34, -0.265]]), 2.2, pb.l, { op: 0.75 }); Y.hem(f, hf([[0.15, -2.1], [0.2, -2.3], [0.22, -2.4]]), 12, { dir: [-0.6, 0.6], hot: 0.6 }); Y.fire(f, [h([0.18, -2.3]), h([0.22, -2.4])], 24, { n: 3, w: 5, licks: 1, ash: 4, glow: 0, s: 0.8 });
    // the tape that ties it on, under his jaw
    f.line(hf([[-0.12, -0.08], [-0.13, 0.14], [-0.06, 0.36], [0.06, 0.47]]), 5, INK); f.line(hf([[-0.12, -0.08], [-0.13, 0.14], [-0.06, 0.36], [0.06, 0.47]]), 2.8, '#a59a88'); }

  // ================= the candle: as thick as his wrist, black wax, black fire
  f.bone('candle');
    f.line([add(CT, [1, -2]), add(CT, [2, -12])], 3, INK); Y.fire(f, [add(CT, [-5, 3]), add(CT, [7, 3])], 94, { n: 4, w: 9, lean: -8, licks: 2, ash: 5, glow: 0, s: 0.9 });
  { const w = 14, R = W3.rib([CB, cat(0.5), CT], [w, w * 0.98, w * 0.94], 8), wx = pal('#332c36', { d: '#1c1820', dd: '#0d0b10', l: '#6a6070' }); form(f, [...R.edge(0, 1, 1, 12), add(CT, [-3, -5]), add(CT, [6, -2]), ...R.edge(0, 1, -1, 12).reverse()], { fill: wx.c, shadow: wx.d, light: wx.l, shade: 0.3, maxShade: 6, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => { const s = R.at(0.5).n[0] > 0 ? 1 : -1; f.flat(R.band(0, 1.1, -s * 0.1, -s * 1.3), wx.dd, { op: 0.7 }); f.flat(R.band(0.02, 0.96, s * 0.4, s * 0.72), wx.l, { op: 0.75 }); f.line(R.edge(0.1, 0.9, s * 0.62, 8), 1.6, '#b7abc0', { op: 0.8 }); });
    for (const [t, vv, l, ww] of [[1, -0.85, 46, 5], [1, 0.1, 30, 4.4], [1, 0.8, 60, 5], [0.98, 0.46, 20, 4]]) { const p = R.on(t, vv), q = [[p[0] - ww, p[1] - 3], [p[0] - ww * 0.6, p[1] + l * 0.5], [p[0] - ww * 0.8, p[1] + l * 0.86], [p[0], p[1] + l + ww], [p[0] + ww * 0.8, p[1] + l * 0.86], [p[0] + ww * 0.5, p[1] + l * 0.5], [p[0] + ww, p[1] - 3]]; f.flat(q, '#28222b', { stroke: INK, sw: 1.3 }); f.line([[p[0] + ww * 0.3, p[1]], [p[0] + ww * 0.24, p[1] + l * 0.8]], 1.4, '#8c8096', { op: 0.85 }); }
    for (const [x, y] of [[444, 618], [447, 652]]) { f.flat([[x - 3, y], [x, y - 7, 1], [x + 3, y], [x, y + 4]], '#1a151d', { stroke: INK, sw: 1 }); } }
  f.bone('hand_f'); { const C = cat(0.6); F2.grip(f, C, ca, WF, 40, B.SK(f, skF, { inkW: 1.5 }), { tone: skF, wrist: 11, nail: '#4a4148', bar: () => { const R = W3.rib([add(C, rot([-24, 0], ca)), add(C, rot([22, 0], ca))], [14, 13.8], 4), s = R.at(0.5).n[0] > 0 ? 1 : -1; f.flat(R.band(0, 1, 1, -1, 4), '#332c36'); f.flat(R.band(0, 1, -s * 0.1, -s, 4), '#0d0b10', { op: 0.7 }); f.flat(R.band(0, 1, s * 0.4, s * 0.72, 4), '#6a6070', { op: 0.75 }); for (const z of [1, -1]) f.line(R.edge(0, 1, z, 4), 2, INK); } }); K.crack(f, add(C, [4, -8]), 1.4, 20, 1.3, 0); }

  // ================= the near arm, the wax running down over it
  F3.limb2(f, SN, EN, WN, [54, 48, 34, 38, 23], sk, ['upperarm_n', 'forearm_n'], {});
  f.bone('forearm_n'); { const X = (t, u) => lp(EN, WN, t, u); K.char(f, [X(0.5, -13), X(0.72, -12), X(0.94, -9), X(0.9, 3), X(0.7, 1), X(0.56, -2)], [[X(0.55, -8), X(0.9, -5)]], { rag: 0.6, crust: { size: 8.5 } }); K.hole(f, X(0.36, 2), 6, 5.4, -0.3); K.hole(f, X(0.62, 9), 3.8, 3.4, 0); K.crack(f, X(0.2, -6), -0.3, 24, 1.5); }
  F3.sleeve(f, SN, EN, lerp(EN, WN, 0.14), [70, 64, 56, 54, 50], sh, ['upperarm_n', 'forearm_n'], { full: 0.8 }); f.bone('forearm_n'); { const R = W3.rib([lerp(EN, WN, 0.02), lerp(EN, WN, 0.2)], [27, 28], 5); const e = K.cuff(f, R, sh, { rag: true }); B.threads(f, [[...e[Math.floor(e.length * 0.6)], 14], [...e[Math.floor(e.length * 0.8)], 10]], '#aca59c'); }
  f.bone('upperarm_n'); B.patch(f, [262, 572], 0.3, 12, 13, tb);
  // his beads
  f.bone('rosary'); Y.beads(f, [[402, 602], [394, 628], [396, 658], [406, 676], [412, 652], [410, 622], [406, 604]], 4.6, 19, { col: '#6b4a34' }); Y.cross(f, [404, 680], 0.06, 17, { c: '#6b4a34', l: '#a57c58' });
  f.bone('hand_n'); { const C = cat(0.2); B.grasp(f, C, ca, WN, 45, sk, { ts: 1 }); Y.beads(f, [[396, 580], [403, 590], [404, 602]], 4.4, 4, { col: '#6b4a34' });
    // wax over the knuckles
    f.flat([[434, 566], [446, 562], [458, 568], [462, 582], [456, 592], [452, 584], [446, 600], [441, 586], [436, 590], [434, 578]], '#28222b', { stroke: INK, sw: 1.4 }); f.line([[440, 568], [450, 568], [456, 576]], 1.6, '#8c8096', { op: 0.9 }); }
  return W3.tidy(f);
}
module.exports = { build: recanter, brushed, heroes: [{ key: 'recanter', name: 'Recanter', tier: 'human', w: 600, h: 1000, flip: true, build: recanter }] };
