// World II, the Fen Hag, redrawn (2026-12-23). "She knows the safe path through the fen. She does not share it." A wise-woman out on the moss at
// night, bent to it from the hips as people are who have looked for footing all their lives. Boards tied under her feet so that she does not
// sink. The pole goes in first, notched where it once went too deep. In the far hand, held out as if to show it: what the bog is, a fistful,
// running through her fingers. Horn lantern at the back of the hip, so that her own shadow falls ahead and nobody behind can use it.
// Built facing right, her right side near. Near hand on the pole; pole stands in the mud ahead of her. Weight on the near leg, knees bent.
// Layers: far arm and its mud, legs and boards, trunk, skirt, bag, neck and face, pole, near arm, hood and shawl over the shoulder, lantern.
'use strict';
const M = require('./kit_mire3');
const { C, G, W3, E, INK, F2, F3, V2, pal, clip, split, side, form, CL, LE, SK, rags, rnd } = M;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
function fenHag() { const f = M.fig(222, { groundY: GY }); draw(f); return W3.tidy(f); }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => V2.fold(f, l, w, c, o), S = C.fen, SF_ = C.fenF, W = C.wool, WD = C.woolD;
  const SH = pal('#5b5a40', { d: '#363627', dd: '#1a1a14', l: '#8d8b66' }), HO = pal('#4f4031', { d: '#30271f', dd: '#171311', l: '#806b52' });   // the shawl: weld-green gone brown; the hood
  const PV = [222, 528], TO = [232, 500], N = [364, 402], SN = [304, 414], EN = [350, 522], WN = [464, 490], GR = [494, 480], SF = [346, 430], EF = [404, 540], WF = [496, 566];
  const HN = [226, 540], KN = [292, 640], AN = [240, 744], HF_ = [244, 540], KF = [334, 632], AF = [336, 742];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('pole', GR, 'hand_n');
  f.joint('thigh_f', HF_, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('lantern', [186, 520], 'pelvis').joint('bag', [292, 530], 'pelvis').joint('shawl', [330, 392], 'torso').joint('skirt', [234, 520], 'pelvis');
  f.bone('root'); M.ground(f, [310, GY - 3], 210, 10, { sedge: [[116, 46, 7], [500, 34, 5], [524, 22, 4]] });

  // ================= the far arm: a rolled sleeve, a bare forearm, and the handful
  F3.limb2(f, SF, EF, WF, [50, 44, 33, 36, 22], SF_, ['upperarm_f', 'forearm_f'], {});
  f.bone('upperarm_f'); { const a = add(SF, [-4, -8]), b = lerp(SF, EF, 0.9), T = F2.tube([a, lerp(a, b, 0.5), b], [62, 66, 58], { curve: true }); form(f, T.poly, CL(f, WD), () => { F2.shadeForm(f, T, T.normal(1)[0] > 0 ? 1 : -1, WD, { edge: 0.3 }); fo(T.run(0.6, 1.9, 0.2), 10, WD); fo([T.at(1.7, -0.9), T.at(1.5, 0), T.at(1.2, 0.8)], 9, WD); }); const r = [T.at(1.9, 1.06), T.at(2, 0.4), T.at(2.0, -0.4), T.at(1.9, -1.06)]; f.line(r, 17, INK); f.line(r, 13, WD.c); f.line(r.map(q => add(q, [1, -3])), 3, WD.l, { op: 0.6 }); }
  M.soak(f, 'forearm_f', lp(EF, WF, 0.4), lp(EF, WF, 1), 34, 22, pal('#5c5140', { d: '#383126', dd: '#191612', l: '#8b7d62' }));
  f.bone('hand_f'); { const HD = pal('#5c5140', { d: '#383126', dd: '#191612', l: '#8b7d62' });
    const pm = add(WF, rot([48, -4], -0.12)); // the palm is up: fingers curl over the front of the lump
    M.hand(f, WF, 0.02, 84, HD, { view: 'palm', fl: 1, curls: [-0.5, -0.56, -0.62, -0.7], cdir: 1, spread: 0.1, sq: 0.62, thumb: null, nail: 0.07, nailC: '#4a4234' });
    // peat, squeezed: black, wet, a white root and a leech in it, going down in ropes
    G.drips(f, [[528, 578, 62, 6], [545, 578, 38, 5], [512, 580, 28, 4], [557, 570, 88, 5]], { col: M.MUDC }); const l = [[506, 566], [510, 546], [526, 532], [546, 530], [562, 540], [570, 556], [564, 574], [546, 584], [522, 584]];
    form(f, l, { fill: M.MUDC.c, shadow: M.MUDC.dd, light: M.MUDC.l, shade: 0.35, inkW: 1.7, inkHeavy: 3.2, cast: false, hatch: false }, () => { FL([[526, 536], [546, 534], [560, 544], [548, 550], [530, 548]], M.MUDC.l, 0.5); for (const [x, y] of [[532, 540], [548, 538], [556, 552]]) f.stroke([[x - 5, y + 1], [x, y - 1.4], [x + 5, y]], 2, M.MUDC.h, { op: 0.9 }); f.stroke([[512, 560], [530, 566], [548, 560], [566, 566]], 2.4, M.MUDC.dd, { op: 0.8 }); });
    f.stroke([[540, 534], [552, 522], [548, 512]], 3.4, INK); f.stroke([[540, 534], [552, 522], [548, 513]], 1.7, '#c9b88e'); M.caps(f, [], {});
    for (const [x0, y0, x1, y1] of [[546, 588, 566, 572], [556, 580, 578, 560], [530, 592, 552, 582]]) f.part(F3.tube([[x0 - 14, y0 - 1], [x0, y0], [x1, y1 - 2], [x1 + 1, y1 - 12]], [12, 12.4, 11, 8]), SK(f, HD, { inkW: 1.2, inkHeavy: 2.2, cast: false }));
    f.part(F3.tube([[498, 556], [510, 544], [524, 540], [536, 544]], [15, 14, 12, 9]), SK(f, HD, { inkW: 1.2, inkHeavy: 2.2, cast: false })); }

  // ================= legs: linen windings, black to the shin; boards tied on with withies
  const leg = (s, H_, K_, A, P, L) => { F3.limb2(f, H_, K_, A, [70, 58, 44, 46, 28], P, ['thigh_' + s, 'shin_' + s], { leg: true }); f.bone('shin_' + s); G.windings(f, lp(K_, A, 0.12), lp(K_, A, 1.02), 50, 34, 6, L); clip(f, [lp(K_, A, 0.2, 40), lp(K_, A, 0.2, -40), lp(K_, A, 1.1, -40), lp(K_, A, 1.1, 40)], () => {});
    f.bone('foot_' + s); M.board(f, [A[0] + 26, GY - 15], 152, 13, C.wood); const F = z => z.map(v => [A[0] + v[0], GY - 15 + v[1], v[2]]), P2 = C.leather, sh = F([[-16, -44], [18, -46], [24, -32], [50, -22], [70, -10], [72, 0, 1], [-24, 0, 1], [-26, -20]]);
    form(f, sh, LE(f, P2, { inkHeavy: 3.2, cast: false }), () => { FL(F([[-30, -50], [-4, -50], [0, -20], [40, -8], [80, -4], [80, 6], [-30, 6]]), P2.d, 0.8); FL(F([[-30, -30], [-14, -30], [-8, -8], [80, -3], [80, 6], [-30, 6]]), P2.dd, 0.5); fo(F([[16, -40], [4, -30], [-12, -32]]), 7, P2); f.stroke(F([[26, -30], [46, -20], [62, -10]]), 4, P2.l, { op: 0.6 }); for (let i = 0; i < 4; i++) f.line(F([[52 + i * 5, -18 + i * 3], [50 + i * 5, -10 + i * 2]]), 1.3, INK, { op: 0.7 }); M.mudIn(f, F([[-30, -20], [10, -16], [44, -12], [80, -6]]), GY, { k: 0.7 }); });
    for (const l of [F([[-16, 6], [0, -14], [20, -42]]), F([[34, 6], [22, -14], [-4, -38]]), F([[44, 6], [52, -8], [58, -19]])]) { f.line(l, 7, INK); f.line(l, 4.2, '#8f7b52'); f.line(l.map(q => add(q, [0.8, -0.6])), 1.3, '#c9b586', { op: 0.8 }); } };
  leg('f', HF_, KF, AF, SF_, pal('#7c7259', { d: '#4b4537', dd: '#26231d', l: '#a59a7a' })); leg('n', HN, KN, AN, S, C.linen);

  // ================= the trunk: bent over from the hips, one long back
  f.bone('torso');
  { const g = [[372, 366], [340, 348], [300, 346], [258, 372], [222, 424], [196, 486], [184, 530], [206, 552], [262, 556], [304, 540], [326, 504], [352, 470], [380, 440], [388, 404]];
    form(f, g, CL(f, W, { inkHeavy: 4, maxShade: 12 }), () => { FL([[170, 560], [180, 480], [220, 400], [266, 360], [272, 400], [236, 470], [224, 560]], W.dd, 0.55); FL([[290, 350], [340, 352], [372, 370], [350, 396], [300, 390]], W.l, 0.42); fo([[352, 450], [300, 480], [262, 540]], 13, W); fo([[330, 480], [292, 506], [272, 548]], 11, W); fo([[270, 420], [240, 470], [218, 530]], 13, W); FL([[330, 460], [380, 430], [330, 520], [290, 550], [280, 530]], W.dd, 0.5); }); }
  // ================= the skirt: soaked to the knee, pushed out by it; a sackcloth apron
  f.bone('skirt');
  { const hem = rags(f, [[352, 692], [306, 706], [256, 700], [208, 712], [166, 698]], 13, [0.02, 1], 21), k = [[188, 512], [246, 530], [306, 516], [326, 552], [352, 604], [364, 640], ...hem, [156, 640], [160, 580], [174, 540]];
    form(f, k, CL(f, WD, { inkHeavy: 4, maxShade: 12 }), () => { FL([[140, 500], [204, 520], [196, 600], [204, 720], [140, 720]], WD.dd, 0.55); FL([[296, 540], [326, 566], [352, 622], [346, 650], [316, 630], [290, 580]], WD.l, 0.42); FL([[330, 650], [360, 650], [352, 720], [310, 720]], WD.dd, 0.5);
      fo([[290, 530], [330, 592], [342, 650]], 12, WD); for (const [l, w] of [[[[336, 640], [326, 670], [330, 712]], 13], [[[262, 536], [274, 610], [286, 712]], 15], [[[232, 534], [232, 620], [240, 716]], 15], [[[206, 530], [194, 620], [192, 716]], 14], [[[190, 530], [172, 620], [168, 700]], 11]]) fo(l, w, WD, { open: 1, grow: 0.8 }); M.mudIn(f, [[140, 668], [200, 680], [270, 664], [370, 672]], 740, { op: 0.66 }); });
    const ap = [[262, 520], [308, 512], [330, 552], [354, 606], [362, 640], ...rags(f, [[354, 672], [322, 684], [284, 672]], 10, [0, 1], 15), [274, 610]]; form(f, ap, CL(f, C.sack, { inkHeavy: 3.4, texOp: 0.3 }), () => { const P = C.sack; FL([[250, 510], [280, 516], [292, 600], [298, 690], [260, 690]], P.d, 0.8); FL([[310, 540], [342, 600], [354, 636], [334, 640], [306, 580]], P.l, 0.4); fo([[300, 524], [322, 590], [340, 640]], 10, P); fo([[282, 526], [298, 600], [308, 676]], 11, P, { open: 1 }); fo([[336, 640], [334, 660], [340, 684]], 9, P, { open: 1 }); FL([[300, 612], [330, 618], [344, 650], [320, 672], [296, 650]], '#3d3420', 0.5); FL([[310, 566], [324, 574], [320, 592], [308, 586]], '#4a4a24', 0.5); M.mudIn(f, [[270, 660], [310, 656], [366, 650]], 720, { op: 0.6 }); }); }
  // the rope belt
  f.bone('pelvis'); F2.rope(f, [[187, 514], [214, 524], [246, 530], [280, 526], [307, 515]], 10, '#85744d');
  // ================= the bag of herbs, and what drips out of it
  f.bone('bag');
  { const o = [288, 528]; M.blade(f, [[284, 556], [272, 536], [252, 522]], 9, '#6f7038'); M.blade(f, [[290, 556], [288, 530], [296, 508]], 8, '#81783e'); M.blade(f, [[300, 556], [312, 536], [330, 530]], 9, '#5f6a36'); M.reed(f, [[296, 556], [304, 532], [306, 506]], 3, { nodes: 2 }); f.line([[272, 528], [270, 556]], 4.6, INK); f.line([[272, 528], [270, 556]], 2.4, '#a08d66'); f.line([[304, 522], [312, 552]], 4.6, INK); f.line([[304, 522], [312, 552]], 2.4, '#a08d66');
    form(f, [[262, 552], [290, 560], [316, 548], [330, 580], [330, 606], [312, 624], [286, 628], [262, 618], [252, 594], [254, 570]], LE(f, C.leather, { inkHeavy: 3.6, maxShade: 11 }), () => { const P = C.leather; FL([[246, 550], [276, 560], [272, 600], [290, 640], [246, 640]], P.dd, 0.55); FL([[300, 562], [318, 566], [324, 594], [308, 600]], P.l, 0.45); fo([[290, 562], [286, 590], [296, 622]], 8, P); fo([[272, 560], [266, 584], [270, 610]], 7, P); FL([[262, 608], [290, 600], [326, 604], [320, 640], [260, 640]], '#2d3018', 0.7); f.stitches([[262, 572], [290, 580], [322, 570]], '#a78d5c', 1.5); });
    const l = [[260, 553], [290, 562], [318, 549]]; f.line(l, 8, INK); f.line(l, 4.6, C.leather.c); f.line(l.map(q => add(q, [0, -1.4])), 1.4, C.leather.l); M.ooze(f, [[284, 626, 26, 4], [298, 625, 44, 4.6], [310, 622, 16, 3.4]]); }

  // ================= neck, face
  f.bone('head');
  form(f, [[352, 384], [384, 372], [412, 394], [404, 428], [380, 442], [350, 426]], SK(f, SF_, { cast: false }), () => { FL([[346, 380], [376, 376], [380, 440], [346, 440]], SF_.dd, 0.5); for (const l of [[[378, 384], [380, 408], [374, 436]], [[394, 390], [392, 412], [384, 434]]]) fo(l, 7, SF_); });
  const HC = [408, 372], H = 108, hA = 0.2, hF = frame(HC, hA, H), h = p => hF([p])[0];
  F2.head(f, hF, S, { gaunt: 0.9, old: 1, lid: 0.62, eye: '#b9b48f', pupil: '#23220f', ear: false, mouth: 'shut', browCol: '#8b887a', browW: 3.4, lip: '#7b5a48', out: { brow: [0.42, -0.12], nas: [0.375, -0.05], bridge: [0.45, 0.035], tip: [0.525, 0.15], under: [0.485, 0.195], sept: [0.405, 0.195], ulip: [0.405, 0.24], mouth: [0.36, 0.272], llip: [0.39, 0.31], dip: [0.35, 0.35], chin: [0.425, 0.42], chin2: [0.375, 0.495], jaw: [0.19, 0.48] },
    under: (L, Q) => { Q([[-0.5, -0.6], [0.06, -0.5], [0.1, -0.2], [0.03, 0.1], [0.08, 0.36], [0.2, 0.6], [-0.5, 0.6]], S.dd, 0.6); for (const l of [[[0.15, 0.2], [0.21, 0.3], [0.19, 0.43]], [[0.09, 0.14], [0.12, 0.26], [0.1, 0.38]], [[0.26, 0.04], [0.2, 0.08], [0.13, 0.07]]]) L(l, 2.6, S.dd, 0.7); Q([[0.46, 0.08], [0.5, 0.14], [0.48, 0.16], [0.44, 0.12]], '#ece4c8', 0.7); } });
  // the smile: she knows something; three teeth know it with her
  f.stroke(hF([[0.245, 0.248], [0.3, 0.283], [0.392, 0.27]]), 4.4, '#1b120e'); f.stroke(hF([[0.225, 0.215], [0.236, 0.25], [0.262, 0.262]]), 2.6, INK, { op: 0.8 }); for (const [x, l] of [[0.33, 0.026], [0.367, 0.034]]) f.flat(hF([[x - 0.012, 0.268], [x + 0.012, 0.266], [x + 0.008, 0.268 + l], [x - 0.006, 0.268 + l]]), '#b8a468', { stroke: INK, sw: 1 });
  { const w = h([0.3, 0.12]); f.flat(ell(w, 2.8, 2.3, 0, 8), '#7d6c4d'); f.flat(ell(add(w, [0.7, -0.8]), 1.1, 0.8, 0, 6), '#d8ccab'); }
  // hair, white-grey, stuck to her with the wet
  M.lank(f, [[[0.04, -0.4], [0.06, -0.14], [0.02, 0.22]], [[0.1, -0.44], [0.12, -0.24], [0.07, 0.0]], [[-0.02, -0.3], [0.0, 0.1], [0.04, 0.5]], [[0.17, -0.44], [0.19, -0.3], [0.15, -0.16]]].map(r => hF(r)), 11, pal('#9a978a', { d: '#66645c', dd: '#34332f', l: '#d9d6c6' }));

  // ================= the pole: ash, notched, rag-tied, iron-shod; set in the mud ahead of her
  f.bone('pole'); const PT = [478, 206], PB = [508, 788];
  { const T = F2.tube([PT, [484, 310], [495, 500], PB], [14, 16, 17, 16], { curve: true }), P = C.wood;
    for (const t of [F2.tube([[480, 216], [492, 192], [494, 168], [506, 150]], [13, 9, 7, 3.4], { curve: true }), F2.tube([[479, 220], [472, 192], [458, 176]], [14, 10, 8], { curve: true })]) form(f, t.poly, { fill: P.c, shadow: P.d, light: P.l, shade: 0.35, inkW: 1.6, inkHeavy: 3, hatch: false, cast: false }, () => { FL(t.band(0, 2, 0.1, 1), P.dd, 0.5); }); f.flat(ell([457, 175], 3.6, 5, 0.9, 8), '#a88f63', { stroke: INK, sw: 1.4 });
    form(f, [...T.poly.slice(0, T.S.length), ...T.poly.slice(T.S.length)], { fill: P.c, shadow: P.d, light: P.l, shade: 0.3, inkW: 1.7, inkHeavy: 3.4, hatch: false }, () => { const lit = T.normal(1)[0] > 0 ? 1 : -1; FL(T.band(0, 3, -lit * 0.1, -lit), P.dd, 0.55); f.line(T.run(0, 3, lit * 0.5, 20), 2.6, P.l, { op: 0.6 }); for (let i = 0; i < 26; i++) { const t = rnd(f, 0, 2.9), v = rnd(f, -0.8, 0.8); f.stroke([T.at(t, v), T.at(t + 0.06, v), T.at(t + 0.13, v)], 1.7, i % 2 ? P.dd : P.l, { op: 0.6 }); } for (let i = 0; i < 8; i++) { const t = 2.05 + i * 0.085; f.line([T.at(t, lit * 1.1), T.at(t + 0.004, lit * (i % 4 === 3 ? -0.4 : 0.2))], 2.4, INK); } FL(T.band(2.62, 3.05, -1.2, 1.2), M.MUDC.c, 0.92); FL(T.band(2.62, 3.05, lit * 0.2, lit * 0.7), M.MUDC.l, 0.5); });
    // rags for the places people went in, one above another; a twine of frog bones
    M.rag(f, [482, 262], 16, -0.05, pal('#7c4a30', { d: '#48291d', dd: '#201411', l: '#b07650' }), 46, 5); M.rag(f, [486, 300], 16, -0.05, pal('#857a5c', { d: '#524a38', dd: '#28241c', l: '#b8ab84' }), 34, -5); M.rag(f, [489, 334], 16.4, -0.05, pal('#4d5a4a', { d: '#2e372f', dd: '#161b18', l: '#7d8b74' }), 26, 4);
    f.line([[471, 236], [480, 241], [490, 236]], 4.6, INK); f.line([[471, 236], [480, 241], [490, 236]], 2.4, '#a08d66'); M.bone(f, [468, 250], 22, 1.75, 5, { str: 13 }); M.bone(f, [460, 258], 16, 1.4, 4.4, { str: 21 }); }

  // ================= the near arm: a wide soaked sleeve to the elbow, the forearm bare, the hand round the pole
  F3.limb2(f, SN, EN, WN, [58, 50, 37, 41, 25], S, ['upperarm_n', 'forearm_n'], {});
  f.bone('hand_n'); F2.grip(f, GR, -1.65, WN, 33, SK(f, S), { back: true, tone: S, wrist: 12.5 }); M.over(f, 'hand_n', [lp(EN, WN, 0.74), lp(EN, WN, 0.9), WN, lerp(WN, GR, 0.36)], [30, 26, 25.4, 29], S);
  { const WS = lerp(EN, WN, 0.42); F3.sleeve(f, add(SN, [-4, -10]), EN, WS, [84, 78, 64, 58, 50], W, ['upperarm_n', 'forearm_n'], { full: 0.7, texOp: 0.2 }); f.bone('forearm_n'); const T = F2.tube([lerp(EN, WN, 0.33), lerp(EN, WN, 0.43), lerp(EN, WN, 0.53)], [54, 58, 55], {}); form(f, T.poly, CL(f, W, { inkHeavy: 3.4, texOp: 0.2 }), () => { const l = T.normal(1)[1] < 0 ? 1 : -1; FL(T.band(-0.1, 2.1, -l * 0.1, -l * 1.1), W.dd, 0.55); FL(T.band(-0.1, 2.1, l * 0.4, l * 0.85), W.l, 0.45); for (const [a, b, c] of [[0.2, 1, 0.5], [1.2, 0.7, 1.7]]) fo([T.at(a, -0.9), T.at(b, 0), T.at(c, 0.9)], 7, W); }); }

  // ================= the shawl over hump, shoulder and head: two layers, checked once, fringed
  f.bone('shawl');
  { const low = rags(f, [[372, 452], [344, 474], [306, 484], [262, 470], [222, 478], [190, 462]], 10, [0, 1], 12), a = [[388, 414], [384, 436], ...low, [200, 424], [230, 380], [266, 346], [306, 326], [350, 332], [380, 356]];
    form(f, a, CL(f, SH, { inkHeavy: 4.2, maxShade: 14, texOp: 0.22 }), () => { const e0 = [[200, 424], [266, 346], [306, 326], [350, 332], [388, 380]], e1 = [[190, 470], [250, 474], [306, 484], [350, 472], [384, 440]]; M.stripes(f, e0, e1, [[0.52, 1], [0.62, 0.4], [0.8, 1.2], [0.9, 0.4]], '#2c2a1c', 5); M.stripes(f, e0, e1, [[0.57, 0.5]], '#9a7f46', 4);
      FL([[180, 480], [190, 424], [236, 366], [268, 350], [266, 400], [240, 440], [236, 490]], SH.dd, 0.55); FL([[290, 330], [344, 332], [372, 356], [352, 372], [306, 362]], SH.l, 0.45); for (const [l, w] of [[[[362, 372], [330, 400], [318, 430], [320, 478]], 14], [[[336, 352], [280, 372], [244, 412], [232, 470]], 12], [[[374, 396], [354, 424], [350, 466]], 11], [[[310, 366], [288, 398], [280, 430]], 10], [[[262, 416], [262, 446], [270, 472]], 9]]) fo(l, w, SH, { open: 1 }); });
    M.fringe(f, low.filter((_, i) => i % 2 === 0).map(q => q.slice(0, 2)), 21, SH, 6.4);
    M.moss(f, [[224, 392], [244, 366], [270, 346], [298, 330]], 9, { hang: 15 }); M.caps(f, [[262, 350, -0.4, 0.4], [280, 340, 0.05, 0.54]], { c: 1 });
    M.frog(f, [268, 478], 44, 0.06); M.bone(f, [306, 494], 22, 1.5, 5, { str: 10 }); M.bone(f, [318, 490], 16, 1.75, 4.4, { str: 10 }); }
  // the hood: the shawl's end thrown over the head and wound once round the neck
  f.bone('head');
  { const o = hF([[0.36, -0.4], [0.33, -0.54], [0.14, -0.63], [-0.06, -0.62], [-0.3, -0.62], [-0.5, -0.46], [-0.56, -0.2], [-0.52, 0.04], [-0.56, 0.3], [-0.5, 0.52], [-0.2, 0.7], [0.08, 0.7], [0.1, 0.52], [-0.0, 0.24], [0.0, -0.04], [0.07, -0.26], [0.2, -0.38]]);
    form(f, o, CL(f, HO, { inkHeavy: 4.2, maxShade: 12, texOp: 0.24 }), () => { FL(hF([[-0.7, -0.5], [-0.42, -0.4], [-0.32, 0.0], [-0.2, 0.36], [0.0, 0.7], [-0.7, 0.7]]), HO.dd, 0.6); FL(hF([[-0.1, -0.62], [0.12, -0.6], [0.28, -0.48], [0.1, -0.42], [-0.12, -0.46]]), HO.l, 0.5); FL(hF([[0.2, -0.4], [0.08, -0.26], [0.0, -0.04], [0.0, 0.24], [0.08, 0.5], [0.0, 0.5], [-0.1, 0.26], [-0.1, -0.06], [0.0, -0.3], [0.12, -0.44]]), HO.l, 0.35);
      for (const [l, w] of [[[[0.3, -0.52], [0.0, -0.56], [-0.3, -0.42], [-0.46, -0.1], [-0.44, 0.3]], 11], [[[0.12, -0.34], [-0.14, -0.3], [-0.3, -0.06], [-0.32, 0.24], [-0.24, 0.52]], 13], [[[-0.02, -0.02], [-0.12, 0.1], [-0.16, 0.36], [-0.06, 0.6]], 11], [[[-0.4, -0.5], [-0.24, -0.46], [-0.12, -0.52]], 6]]) fo(hF(l), w, HO, { open: 1 }); f.stitches(hF([[0.32, -0.5], [0.16, -0.42], [0.05, -0.28], [-0.04, -0.04], [-0.04, 0.24], [0.04, 0.5]]), '#a08a5e', 1.5); });
    f.stroke(hF([[0.37, -0.42], [0.2, -0.38], [0.07, -0.26], [0.0, -0.04], [0.0, 0.24], [0.09, 0.5]]), 4.2, INK); }

  // ================= the lantern, behind her hip
  f.bone('lantern'); f.line([[190, 516], [184, 532], [182, 548]], 5.4, INK); f.line([[190, 516], [184, 532], [182, 548]], 2.8, '#a08d66'); M.horn(f, [182, 544], 78, { aura: 0.95, glow: 0.4, pen: 1 });
}
module.exports = { fenHag, heroes: [{ key: 'fen_hag', name: 'Fen Hag', tier: 'human', w: 600, h: 820, flip: true, build: fenHag }] };
