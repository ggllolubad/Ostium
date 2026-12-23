// World XI, the Patroness, redrawn (2026-12-23). "She paid for the spire so she could watch the stars stop. She is getting her money's
// worth." A heavy-jawed woman of fifty in the best velvet in three counties, frozen as she turned to look: weight on the back foot,
// belly forward as fashion wants it, the glass laid to her eye and levelled at the company, the near fist on her hip.
// 3D: she faces right, chest turned to us. The far arm holds the glass from below; its bag sleeve falls plumb from the wrist. The near
// elbow stands back and out; its sleeve hangs from the forearm like a bell, open at the wrist, edged with fur, dagged. Belt high under
// the bust, pipes of velvet from it to the floor, the train dragged round behind. Two padded horns in a brass net, a veil at the back.
// Bones as before: the man; spyglass (hand_f), sleeve_n (upperarm_n), sleeve_f (forearm_f), train, skirt, chatelaine (pelvis), headdress (head).
'use strict';
const Q = require('./kit_spireB');
const { E, INK, T, SK, Z, make, head, fist, dense, clipDraw, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

function patroness() {
  const K = make(1125, 820, [330, 790], 1, 1), { f, solid, cyl, plate, rivets, snow, hoar, ice, burn, tube, shoe } = K, GY = 790;
  const VL = ['#e6eff3', '#aebfcb', '#778c9d', '#485b6e', '#243140'], LN = ['#8a7f92', '#5b5367', '#3d394a', '#272633', '#14141d'], FR = ['#eef1f1', '#c3c4c2', '#8f8e90', '#5a5a63', '#33343e'], LI = ['#f8faf9', '#d5dcdf', '#a4b0b9', '#6d7b8a', '#3e4a5a'], GV = ['#b89f86', '#7f6957', '#57473e', '#37302f', '#1c1a1d'], dk = (t, k) => t.map(c => mix(c, '#0d1018', k));
  const ST = [SK.h, SK.l, SK.b, SK.s, SK.d];
  const Pv = [306, 470], SN = [284, 308], EN = [184, 402], WN = [262, 452], SF = [352, 304], EF = [438, 356], WF = [492, 240], HN = [276, 474], KN = [262, 620], AN = [246, 752], HF_ = [334, 472], KF = [350, 622], AF = [372, 752], HC = [340, 206], H = 102, HF = frame(HC, 0.03, H);
  Q.humanJoints(f, { P: Pv, T: [308, 440], N: [320, 272], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  f.joint('spyglass', WF, 'hand_f').joint('sleeve_n', lerp(SN, EN, 0.7), 'upperarm_n').joint('sleeve_f', lerp(EF, WF, 0.1), 'forearm_f').joint('train', [250, 640], 'pelvis').joint('skirt', [308, 392], 'pelvis').joint('headdress', HF([[-0.04, -0.4]])[0], 'head').joint('chatelaine', [330, 396], 'pelvis');
  const burnt = (l, a, w) => burn(l, a, w, 3.4, 3);

  // ================= the train, dragged round and frozen where it lay
  f.bone('train');
  { const o = [[258, 480], [236, 580], [196, 672], [136, 726], [70, 752], [26, 766], [10, 788, 1], [90, 794], [190, 795], [300, 792], [330, 700], [310, 560]], F_ = [[[262, 540], [226, 676], [60, 776]], [[274, 560], [246, 700], [116, 788]], [[286, 580], [264, 720], [186, 792]]];
    solid(o, [{ p: [[290, 500], [262, 660], [120, 790]], r: [50, 80, 54], h: 0.7 }, ...F_.flatMap(q => [{ p: q, r: [7, 14, 15], h: 0.95, add: true }, { p: q.map((p, i) => add(p, [14, 10 - i * 2])), r: [5, 10, 10], h: 0.95, add: true, k: -1 }])], VL, { weave: 0.1, after: () => { K.weave(o, [-0.6, 0.5], VL, 0.5); f.flat([[0, 776], [120, 780], [320, 770], [320, 800], [0, 800]], '#2b2f38', { op: 0.4 }); } });
    K.fur([[22, 782], [90, 788], [180, 789], [262, 788]], 15, FR); hoar([[40, 762], [110, 734], [180, 684], [228, 600]], 12, [0.3, 1], { n: 0.9 }); snow([[60, 755], [110, 738], [146, 716]], 6); }

  // ================= legs under it (they are seen only when she steps)
  tube([HF_, KF, AF], [28, 26, 22, 18, 13], dk(LI, 0.4), ['thigh_f', 'shin_f'], { folds: 0.4 }); shoe(AF, GY, 64, 14, 6, dk(GV, 0.25), 'foot_f');
  tube([HN, KN, AN], [30, 27, 23, 18, 13], dk(LI, 0.15), ['thigh_n', 'shin_n'], { folds: 0.4 }); shoe(AN, GY, 60, 14, 6, GV, 'foot_n');

  // ================= the far arm, raised under the glass
  K.arm([SF, EF, WF], [34, 30, 27, 22, 16], dk(VL, 0.32), ['upperarm_f', 'forearm_f']);
  f.bone('sleeve_f');
  { const t = dk(VL, 0.3), o = [[470, 262], [500, 262], [514, 300], [518, 380], [516, 470], [520, 534, 1], [508, 516], [496, 548, 1], [484, 520], [468, 552, 1], [456, 520], [440, 544, 1], [428, 510], [420, 440], [416, 372], [428, 346]];
    f.part([[484, 256], [508, 262], [520, 300], [526, 400], [524, 520], [510, 510], [506, 380], [500, 300]], { fill: LN[2], shadow: LN[4], light: LN[1], shade: 0.3, inkW: 1.2, inkHeavy: 2.4, hatch: false, cast: false });
    solid(o, [{ p: [[470, 270], [466, 400], [470, 540]], r: [34, 52, 54], h: 0.75 }, { p: [[492, 290], [494, 400], [494, 530]], r: [7, 10, 11], h: 1, add: true }, { p: [[474, 300], [474, 420], [474, 530]], r: [7, 11, 12], h: 1, add: true, k: -1 }, { p: [[452, 340], [450, 430], [452, 530]], r: [7, 10, 11], h: 1, add: true }, { p: [[434, 370], [434, 440], [436, 520]], r: [6, 8, 8], h: 1, add: true, k: -1 }], t, { weave: 0.1, open: p => p[1] < 340 && p[0] < 470, after: () => K.weave(o, [0, 1], t, 0.5) });
    K.fur([[500, 262], [514, 310], [518, 420], [516, 514]], 12, dk(FR, 0.12)); ice([[422, 520], [440, 540], [468, 548], [496, 544], [518, 530]], 8, 14, 60); hoar([[522, 290], [524, 400], [520, 500]], 10, [-0.4, 0.8]); }

  // ================= the glass: three brass draws and a barrel in shagreen, her cheek against the cup
  f.bone('spyglass');
  { const y = 199, br = T.brass, cy = (x0, x1, r0, r1, t = br, x = {}) => cyl([x0, y - (x0 - 380) * 0.02], [x1, y - (x1 - 380) * 0.02], r0, r1, t, Object.assign({ o: { step: 1.6, soft: 6, hatch: 7, hl: 10 } }, x));
    cy(388, 436, 8, 8.5); cy(430, 500, 11, 11.5); cy(494, 574, 14.5, 15.5); cy(566, 672, 18, 20, GV, { after: () => { for (let i = 0; i < 90; i++) { const p = [568 + f.r() * 100, y - 25 + f.r() * 42]; f.flat(ell(p, 1.7, 1.4, 0, 6), i % 3 ? GV[4] : GV[1], { op: 0.7 }); } } });
    for (const [x, r, w] of [[434, 13, 7], [500, 17, 8], [570, 22, 10], [622, 22, 5], [668, 25, 9]]) cy(x - w / 2, x + w / 2, r, r); cy(672, 716, 24, 28); cy(712, 722, 31, 31);
    // the cup at her eye; engraved scale; the object glass seen on edge, blind
    cy(376, 392, 13, 9.5, T.black); for (let i = 0; i < 9; i++) f.line([[442 + i * 5.4, y - 8], [442 + i * 5.4, y - (i % 3 ? 4 : 0)]], 0.9, br[4], { op: 0.8 }); f.part([[720, 162], [726, 160], [731, 192], [728, 223], [722, 224]], { fill: '#cfe0e8', shadow: '#7892a4', light: '#ffffff', shade: 0.4, inkW: 1.2, inkHeavy: 2.4, hatch: false, cast: false });
    f.stroke([[684, 172], [700, 170], [712, 169]], 3, '#fff6da', { op: 0.75 }); snow([[572, 176], [606, 175], [640, 174], [664, 172]], 5); snow([[676, 168], [700, 166], [718, 163]], 5); ice([[572, 216], [640, 216], [716, 222]], 8, 10, 42); ice([[440, 210], [492, 210]], 3, 6, 20); hoar([[716, 164], [724, 192], [718, 222]], 9, [-0.8, 0.4]);
    burn([560, 205], 2.95, 120, 3, 2); }
  f.bone('hand_f'); { const G5 = { h: GV[0], l: GV[1], b: GV[2], s: GV[3], d: GV[4] }; f.bone('forearm_f'); solid([[474, 236], [504, 244], [500, 268], [468, 262]], [{ p: [[490, 230], [484, 280]], r: [17, 18], h: 1 }], VL, { iw: 1.2, ih: 2.4 }); K.fur([[470, 262], [484, 267], [502, 264]], 9, FR);
    f.bone('hand_f'); fist(f, [492, 242], [512, 204], Math.PI - 0.06, 33, G5, { over: (d, G) => { for (const u of [-0.39, -0.13, 0.13]) f.line(G([[u - 0.1, 0.24], [u + 0.1, 0.24]]), 4.4, T.brass[1]); } });
    { const r = [507, 222]; f.flat(ell(r, 4, 3.4, 0, 8), T.brass[0], { stroke: INK, sw: 1.2 }); } burn([500, 214], 1.6, 74, 3, { dep: 2, in: null }); }

  // ================= the skirts: a cone of velvet in pipes, eased over the far knee
  f.bone('skirt');
  { const o = [[258, 384], [306, 394], [358, 380], [374, 440], [390, 520], [412, 620], [440, 710], [476, 786, 1], [410, 794], [330, 796], [232, 794], [212, 786, 1], [216, 690], [226, 580], [240, 470]], P5 = [[270, 236], [288, 282], [306, 332], [326, 386], [344, 436]];
    solid(o, [{ p: [[308, 380], [318, 560], [336, 800]], r: [56, 88, 134], h: 0.82 }, { c: [372, 600], rx: 40, ry: 90, h: 16, add: true, a: -0.2 }, ...P5.flatMap(([a, b], i) => [{ p: [[a, 404], [(a + b) / 2 + 2, 560], [b, 792]], r: [5, 10 + i % 2 * 3, 17], h: 1, add: true }, { p: [[a + 9, 404], [(a + b) / 2 + 20, 560], [b + 26, 792]], r: [4, 8, 13], h: 1.05, add: true, k: -1 }])], VL, { weave: 0.1, open: p => p[1] < 398, after: () => { K.weave(o, [0.05, 1], VL, 0.6);
      f.flat([[200, 420], [262, 440], [290, 470], [296, 560], [294, 650], [282, 680], [200, 700]], VL[4], { op: 0.42 }); f.flat([[200, 440], [250, 450], [280, 490], [284, 600], [274, 660], [200, 690]], VL[4], { op: 0.35 });
      // crushed pile, a wine stain, the wet climbing from the hem
      for (let i = 0; i < 34; i++) { const x = 236 + f.r() * 200, y = 430 + f.r() * 320; f.stroke([[x, y], [x + 3 + f.r() * 5, y + 12], [x + 2, y + 26 + f.r() * 20]], 2 + f.r() * 2.4, i % 2 ? VL[0] : VL[4], { op: 0.3 }); } f.flat([[204, 752], [260, 744], [320, 756], [390, 742], [480, 760], [480, 800], [200, 800]], '#262b36', { op: 0.24 }); f.flat([[204, 772], [270, 766], [340, 774], [420, 764], [480, 776], [480, 800], [200, 800]], '#262b36', { op: 0.3 }); f.flat([[296, 640], [312, 632], [326, 644], [322, 690], [314, 722], [308, 690], [298, 668]], '#4a3340', { op: 0.5 }); } });
    K.fur([[216, 786], [290, 790], [372, 789], [470, 784]], 17, FR); hoar([[380, 440], [402, 560], [440, 700], [466, 770]], 13, [-0.5, 0.7], { n: 1.1 }); }

  // ================= the bodice: laced close, an open fur collar, the shift under it
  f.bone('torso');
  { const o = [[262, 392], [250, 356], [252, 322], [268, 296], [300, 280], [334, 278], [360, 292], [378, 322], [380, 352], [368, 380], [358, 390], [308, 402]];
    solid(o, [{ p: [[312, 310], [310, 392]], r: [66, 54], h: 0.95 }, { c: [348, 340], rx: 32, ry: 30, h: 17, add: true }, { c: [304, 344], rx: 34, ry: 32, h: 15, add: true }, { p: [[328, 320], [328, 390]], r: [6, 7], h: 0.8, add: true, k: -1 }, ...[[270, 262, 286], [284, 276, 298], [344, 356, 348]].map(([a, b, c]) => ({ p: [[a, 384], [b, 366], [c, 346]], r: [4, 5, 3], h: 0.9, add: true, k: -1 }))], VL, { weave: 0.1, open: p => p[1] > 384, after: () => { K.weave(o, [0, 1], VL, 0.6); f.stroke([[250, 340], [262, 360], [268, 392]], 14, VL[4], { op: 0.35 }); } });
    // shift and throat in the opening
    f.part([[312, 282], [348, 286], [346, 318], [334, 338, 1], [318, 316]], { fill: LI[1], shadow: LI[3], light: LI[0], shade: 0.4, maxShade: 8, inkW: 1.1, inkHeavy: 2.2, hatch: false, cast: false }); for (let i = 0; i < 4; i++) f.line([[320 + i * 7, 292 + i], [326 + i * 3, 326]], 0.9, LI[3], { op: 0.7 });
    f.line([[326, 330], [322, 346], [334, 358], [324, 370]], 2, T.leather[4]); for (const y of [340, 354, 368]) f.line([[318, y], [338, y - 1]], 1.4, T.brass[1]);
    // the girdle: leather, brass plaques, each struck with a star
    const g = K.strap([[240, 384], [276, 396], [312, 401], [346, 394], [378, 378]], 24, T.leather, { in: [[256, 370], [262, 366], [364, 362], [360, 376], [366, 410], [250, 414]], stitch: false });
    for (let i = 0; i < 7; i++) { const j = Math.round((0.13 + i * 0.125) * (g.C.length - 1)), c = g.C[j], a = Math.atan2(-g.N[j][0], g.N[j][1]), w = [6, 8, 9.4, 10, 9.6, 8, 5][i], G = frame(c, a, 1); plate(G([[-w, -9], [w, -9], [w, 9], [-w, 9]]), T.brass, { max: 3, iw: 1.1, ih: 2.2 }); f.line(G([[-w * 0.5, 0], [w * 0.5, 0]]), 1.5, T.brass[4]); f.line(G([[0, -5], [0, 5]]), 1.5, T.brass[4]); f.line(G([[-w * 0.35, -3.6], [w * 0.35, 3.6]]), 1.1, T.brass[4]); f.line(G([[-w * 0.35, 3.6], [w * 0.35, -3.6]]), 1.1, T.brass[4]); }
    K.fur([[264, 304], [286, 288], [306, 286], [322, 312], [331, 340]], 20, FR); K.fur([[352, 282], [366, 300], [352, 324], [336, 344]], 15, dk(FR, 0.12)); snow([[262, 298], [282, 282], [304, 278]], 7); hoar([[364, 286], [380, 318], [380, 350]], 11, [-0.5, 0.7]); }

  // ================= what hangs from the girdle: keys, pomander, purse
  f.bone('chatelaine');
  { const h = [330, 398]; plate([[322, 392], [340, 390], [341, 404], [331, 412], [322, 405]], T.brass, { max: 3, iw: 1.1, ih: 2.2 }); K.chain([[330, 408], [331, 460], [330, 512]], 4.4, T.brass); K.chain([[336, 406], [341, 436], [341, 462]], 3.6, T.brass);
    { const r = ell([330, 519], 7, 7.5, 0, 14); f.line([...r, r[0]], 4.6, INK); f.line([...r, r[0]], 2.4, T.brass[1]); } for (const [dx, l, a, k] of [[-5, 44, 0.12, 0], [5, 38, -0.14, 1], [0, 54, -0.01, 2]]) { const b = [330 + dx, 524], G = frame(b, a, 1), t = k === 1 ? T.iron : T.brass; f.line(G([[0, 0], [0, l]]), 6, INK); f.line(G([[0, 0], [0, l]]), 3.2, t[1]); plate(G([[1, l - 12], [11, l - 12], [11, l - 8], [7, l - 8], [7, l - 5], [11, l - 5], [11, l], [1, l]]), t, { max: 2, iw: 1, ih: 1.8 }); const e = ell(G([[0, -1]])[0], 5, 5.4, 0, 10); f.line([...e, e[0]], 4, INK); f.line([...e, e[0]], 2, t[1]); } ice([[326, 574], [334, 576]], 2, 8, 24);
    solid([[330, 466], [341, 460], [353, 467], [356, 480], [349, 491], [337, 492], [328, 483]], [{ c: [342, 477], rx: 17, ry: 18, h: 15 }], T.brass, { o: { step: 1.6, soft: 3, hatch: 6, hl: 8 }, after: () => { f.line([[328, 478], [342, 482], [356, 477]], 1.8, T.brass[4]); for (const [x, y] of [[335, 471], [343, 470], [350, 473], [337, 487], [346, 488]]) f.flat([[x - 1.8, y], [x, y - 2.4], [x + 1.8, y], [x, y + 2.4]], '#16100a'); } });
    f.line([[276, 398], [272, 416]], 6, INK); f.line([[276, 398], [272, 416]], 3, T.leather[1]); solid([[262, 414], [284, 414], [282, 424], [300, 446], [302, 474], [286, 490], [262, 490], [248, 474], [250, 446], [266, 424]], [{ c: [275, 460], rx: 29, ry: 34, h: 24 }, { p: [[268, 420], [262, 450], [262, 486]], r: [3, 5, 5], h: 1, add: true, k: -1 }, { p: [[279, 420], [284, 450], [284, 486]], r: [3, 5, 5], h: 1, add: true, k: -1 }], ['#c9a2a0', '#8b5a5f', '#5f3b45', '#3d2631', '#20151d'], { weave: 0.1, after: () => { f.stroke([[250, 470], [276, 480], [302, 468]], 3.4, T.brass[1], { op: 0.85 }); } }); f.line([[263, 420], [274, 424], [285, 419]], 4.4, INK); f.line([[263, 420], [274, 424], [285, 419]], 2.2, T.brass[1]); for (const x of [258, 276, 293]) { f.line([[x, 488], [x, 502]], 3.4, T.brass[1]); f.line([[x - 1.6, 494], [x - 1.8, 504]], 1.2, INK); } }

  // ================= the head: neck in its folds, a heavy jaw, a mouth drawn in on its opinion, one eye shut to the glass
  f.bone('head');
  // the veil behind
  { const o = [...HF([[-0.12, -0.5], [-0.4, -0.42], [-0.5, -0.1]]), [272, 240], [252, 292], [244, 336, 1], [258, 326], [270, 346, 1], [284, 322], [298, 330, 1], [304, 290], [312, 250]]; solid(o, [{ p: [HF([[-0.2, -0.3]])[0], [288, 250], [272, 340]], r: [30, 32, 30], h: 0.8 }, { p: [HF([[-0.36, -0.3]])[0], [276, 256], [262, 330]], r: [4, 6, 7], h: 1, add: true }, { p: [HF([[-0.26, -0.3]])[0], [292, 256], [278, 330]], r: [4, 6, 7], h: 1, add: true, k: -1 }], LI, { weave: 0.3, after: () => K.weave(o, [-0.2, 1], LI, 0.6) }); ice([[246, 330], [270, 342], [296, 326]], 4, 10, 36); hoar([[288, 200], [262, 262], [250, 320]], 9, [0.4, 1]); }
  K.neck([[278, 296], [292, 264], [298, 236], [304, 214], [352, 228], [360, 252], [362, 278], [352, 298], [316, 304]], [324, 292], [324, 236], 30, 28, ST, { jaw: 0.1, after: () => { for (const y of [262, 274]) { f.stroke([[300, y + 2], [326, y + 9], [358, y + 1]], 3.4, SK.s, { op: 0.8 }); f.stroke([[304, y + 7], [328, y + 13], [356, y + 6]], 2, SK.h, { op: 0.6 }); } } });
  { const c = [[308, 292], [328, 297], [352, 290]]; for (let i = 0; i < 8; i++) { const p = Q.spline(c, 8)[1 + i * 2]; if (p) f.part(ell(p, 3.2, 3.2, 0, 8), { fill: '#dfe5e4', shadow: '#7f8c96', light: '#ffffff', shade: 0.4, inkW: 0.9, inkHeavy: 1.6, hatch: false, cast: false }); } }   // pearls
  head(f, HF, Object.assign({}, SK, { lip: '#8a4f5c' }), { relief: { step: 1.6, hatch: 9, hop: 0.3, th: [0.9, 0.66, 0.26, 0.04] }, eye: 'shut', gaunt: 0, brow: 0.35, browCol: '#8b8688', age: 1.0, nose: [0.005, -0.005], wide: 1.0, open: 0, ear: false, over: () => { f.flat(ell(HF([[0.15, 0.14]])[0], 14, 11, 0, 10), '#a8707c', { op: 0.4 }); for (const q of [[[0.3, 0.2], [0.33, 0.25], [0.31, 0.3]], [[0.355, 0.2], [0.37, 0.235]], [[0.345, 0.32], [0.365, 0.3]], [[0.29, 0.32], [0.31, 0.3]]]) f.line(HF(q), 1.3, INK, { op: 0.7 }); f.stroke(HF([[0.04, 0.42], [0.18, 0.5], [0.3, 0.5]]), 5, SK.s, { op: 0.75 }); burn(HF([[0.38, -0.12]])[0], 2.75, 40, 1.8, 1); } });
  // the lid screwed up against the cup, the cheek pushed into it; a patch on the cheek; rime
  f.stroke(HF([[0.1, 0.02], [0.2, 0.05], [0.3, 0.02]]), 3, SK.h, { op: 0.8 }); for (const q of [[[0.09, -0.07], [0.03, -0.1], [-0.02, -0.09]], [[0.09, -0.05], [0.03, -0.045], [-0.02, -0.02]], [[0.1, -0.03], [0.05, 0.0], [0.01, 0.04]]]) f.stroke(HF(q), 1.6, INK, { op: 0.7 }); f.flat(ell(HF([[0.06, 0.2]])[0], 1.9, 1.9, 0, 8), '#17131a');
  hoar(HF([[0.34, -0.36], [0.36, -0.2]]), 6, [-0.6, 0.8]); hoar(HF([[0.4, 0.42], [0.3, 0.52], [0.12, 0.54]]), 8, [0.1, 1]); ice(HF([[0.18, 0.54], [0.36, 0.52]]), 3, 8, 26);

  // ================= the headdress: a stuffed roll, two horns, all in brass net
  f.bone('headdress');
  { const net = (q, n, k = 1) => { for (const s of [1, -1]) for (let i = -2; i < n; i++) { const L = []; for (let j = 0; j <= 8; j++) { const v = -1 + j / 4, u = (i + (s > 0 ? j / 8 : 1 - j / 8) * 2) / n; if (u >= 0 && u <= 1) L.push(q(u, Math.sin(v * 1.45))); } if (L.length > 1) { f.line(L.map(p => add(p, [0.6, 1.4])), 2.4, INK, { op: 0.55 }); f.line(L, 1.5, T.brass[1]); } } for (let i = 0; i < n; i++) for (const v of [-0.5, 0.02, 0.55]) { const p = q((i + (v > 0 && v < 0.1 ? 0.5 : 0)) / n, v); f.flat(ell(p, 1.8, 1.8, 0, 7), T.brass[0]); } }, HD = ['#a9bccb', '#6b8197', '#475b70', '#2f3e50', '#1a2430'];
    const horn = (C, w, t, n) => { const q = K.rib(C, w, t, { o: { step: 1.7, soft: 8, hatch: 7, hl: 11 }, after: (q) => net(q, n) }); return q; };
    const fr = horn(HF([[0.06, -0.46], [0.3, -0.52], [0.56, -0.66], [0.7, -0.92], [0.68, -1.22]]), [36, 38, 34, 28, 20], dk(HD, 0.3), 9);
    // the caul over the ear
    const c = HF([[-0.02, -0.34], [0.06, -0.2], [0.05, 0.0], [-0.06, 0.12], [-0.24, 0.12], [-0.38, 0.0], [-0.42, -0.2], [-0.34, -0.38], [-0.16, -0.44]]), cc = HF([[-0.17, -0.16]])[0]; solid(c, [{ c: cc, rx: 27, ry: 31, h: 24 }], HD, { o: { step: 1.6, soft: 5, hatch: 6, hl: 9 }, after: () => { for (const s of [1, -1]) for (let i = -4; i < 5; i++) { const L = []; for (let j = 0; j <= 8; j++) { const t = -1 + j / 4, x = (i * 0.3 + s * t * 0.8); if (Math.hypot(x, t) < 1.05) L.push(add(cc, [Math.sin(x * 1.2) * 27, Math.sin(t * 1.3) * 30])); } if (L.length > 1) { f.line(L.map(p => add(p, [0.6, 1.4])), 2.4, INK, { op: 0.5 }); f.line(L, 1.5, T.brass[1]); } } } });
    const nr = horn(HF([[-0.02, -0.42], [-0.26, -0.5], [-0.56, -0.62], [-0.76, -0.88], [-0.74, -1.24]]), [38, 42, 38, 31, 22], HD, 10);
    // the roll at the brow, its jewel; brass caps on the horns
    const rl = K.rib(HF([[-0.26, -0.33], [-0.02, -0.42], [0.2, -0.45], [0.37, -0.37]]), [14, 21, 21, 14], VL, { o: { step: 1.6, soft: 6, hatch: 6, hl: 9 }, after: q => { for (let i = 1; i < 8; i++) { f.stroke([q(i / 8, 1), q(i / 8 + 0.03, 0), q(i / 8 + 0.05, -1)], 3, VL[3], { op: 0.75 }); f.line([q(i / 8 + 0.02, 0.8), q(i / 8 + 0.05, 0)], 1.4, VL[0], { op: 0.7 }); } } });
    { const p = rl(0.72, 0); plate([add(p, [-7, 0]), add(p, [0, -9]), add(p, [7, 0]), add(p, [0, 9])], T.brass, { max: 2, iw: 1.1, ih: 2.2 }); f.part([add(p, [-3.6, 0]), add(p, [0, -4.8]), add(p, [3.6, 0]), add(p, [0, 4.8])], { fill: '#7a2f3c', shadow: '#2e1018', light: '#d98a94', shade: 0.4, inkW: 0.9, hatch: false, cast: false }); }
    for (const q of [fr, nr]) { const g = [q(0.93, 1.25), q(0.99, 1.2), q(1.03, 0.6), q(1.045, 0), q(1.03, -0.6), q(0.99, -1.2), q(0.93, -1.25)]; solid(g, [{ p: [q(0.9, 0), q(1.02, 0)], r: [13, 11], h: 1 }], T.brass, { iw: 1.2, ih: 2.6, o: { step: 1.5, soft: 3, hatch: 6, hl: 8 } }); }
    snow([nr(0.98, 1.15), nr(1.05, 0), nr(0.98, -1.15)].sort((a, b) => a[0] - b[0]), 6); snow([fr(0.98, 1.15), fr(1.05, 0), fr(0.98, -1.15)].sort((a, b) => a[0] - b[0]), 5); snow([nr(0.3, 1), nr(0.44, 1), nr(0.58, 1)].map((p, i) => [nr(0.3 + i * 0.14, -1), p].sort((a, b) => a[1] - b[1])[0]).sort((a, b) => a[0] - b[0]), 6);
    const lowr = (q, u) => [q(u, 1), q(u, -1)].sort((a, b) => b[1] - a[1])[0]; ice([lowr(nr, 0.3), lowr(nr, 0.42), lowr(nr, 0.56)].sort((a, b) => a[0] - b[0]), 5, 10, 38); ice([lowr(fr, 0.34), lowr(fr, 0.48), lowr(fr, 0.6)].sort((a, b) => a[0] - b[0]), 4, 10, 34); burn(nr(0.62, 0), -2.0, 60, 2.6, 2); }

  // ================= the near arm: the puffed head of the sleeve, the bell of it hanging from the forearm, the fist on her hip
  f.bone('sleeve_n');
  { // the lining first, seen where the mouth opens at the wrist
    f.part([[252, 440], [276, 456], [284, 500], [284, 580], [278, 632], [262, 620], [262, 520]], { fill: LN[2], shadow: LN[4], light: LN[1], shade: 0.34, inkW: 1.3, inkHeavy: 2.6, hatch: false, cast: false }); for (let i = 0; i < 4; i++) f.stroke([[268 + i * 3, 470], [270 + i * 3, 540], [268 + i * 3, 616]], 2, LN[4], { op: 0.6 });
    const o = [[180, 378], [206, 402], [240, 424], [266, 440], [274, 480], [274, 560], [272, 628], [276, 652, 1], [262, 636], [250, 668, 1], [236, 642], [220, 676, 1], [206, 644], [190, 672, 1], [176, 636], [160, 652, 1], [156, 600], [152, 520], [152, 440], [160, 396]], fo = [[[176, 420], [168, 520], [170, 650]], [[204, 430], [198, 540], [204, 650]], [[236, 446], [232, 550], [238, 650]]];
    solid(o, [{ p: [[206, 420], [212, 540], [216, 670]], r: [50, 62, 68], h: 0.72 }, { p: [[176, 396], [216, 430], [262, 456]], r: [22, 24, 20], h: 0.7, add: true }, ...fo.flatMap(q => [{ p: q, r: [6, 11, 14], h: 1, add: true }, { p: q.map(p => add(p, [16, 6])), r: [5, 9, 11], h: 1.05, add: true, k: -1 }])], VL, { weave: 0.1, open: p => p[1] < 430 && p[0] > 176 && p[0] < 250, after: () => { K.weave(o, [0, 1], VL, 0.6); for (let i = 0; i < 16; i++) { const x = 160 + f.r() * 104, y = 450 + f.r() * 160; f.stroke([[x, y], [x + 4, y + 14], [x + 2, y + 34]], 2.4, i % 2 ? VL[0] : VL[4], { op: 0.3 }); } } });
    K.fur([[262, 438], [274, 470], [275, 550], [273, 634]], 14, FR); ice([[160, 648], [190, 668], [220, 672], [250, 664], [274, 648]], 10, 16, 76); hoar([[156, 420], [154, 520], [158, 620]], 10, [0.5, 0.8], { n: 0.8 }); }
  { const P3 = [SN, EN, WN]; K.arm(P3, [37, 33, 29, 23, 16], VL, ['upperarm_n', 'forearm_n'], { in: -1, seam: true, folds: 1.15, m: [{ c: add(SN, [-10, 6]), rx: 36, ry: 34, h: 14, add: true }], after: () => { for (let i = 0; i < 5; i++) f.stroke([[262 + i * 8, 288 + i * 3], [252 + i * 9, 304 + i * 4], [246 + i * 10, 324 + i * 3]], 2, VL[4], { op: 0.5 }); } });
    f.bone('forearm_n'); solid([[238, 420], [262, 436], [278, 448], [268, 472], [248, 464], [226, 448]], [{ p: [[232, 434], [272, 460]], r: [18, 17], h: 1 }], LI, { iw: 1.2, ih: 2.4, after: () => { for (let i = 0; i < 4; i++) f.line([[240 + i * 9, 424 + i * 5], [232 + i * 10, 446 + i * 6]], 1.1, LI[3]); } }); f.bone('upperarm_n'); snow([[250, 292], [272, 276], [298, 278]], 6); hoar([[178, 386], [214, 340], [252, 296]], 10, [0.3, 1]); }
  f.bone('hand_n'); { const G5 = { h: GV[0], l: GV[1], b: GV[2], s: GV[3], d: GV[4] }; fist(f, [264, 454], [294, 462], 1.35, 33, G5, { over: (d, G) => { for (const [u, c] of [[-0.39, T.brass], [0.13, T.brass], [0.39, T.brass]]) { f.line(G([[u - 0.12, 0.2], [u + 0.12, 0.2]]), 4.6, INK); f.line(G([[u - 0.11, 0.2], [u + 0.11, 0.2]]), 2.8, c[1]); } } }); }
  f.bone('root'); f.flat([[10, 791], [200, 785], [440, 786], [500, 791], [340, 799], [80, 798]], '#141a26', { op: 0.42 });
  return f;
}
module.exports = { heroes: [{ key: 'the_patroness', name: 'The Patroness', tier: 'human', w: 900, h: 820, flip: true, build: patroness }] };
