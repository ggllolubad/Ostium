// World XV, the Star-Lighter, redrawn (2026-12-23). "It lit the stars every evening. Most of them have gone out. It is doing its best." An old
// lamplighter with wings, which it keeps corded flat down its back so they do not catch. A little bent, all its weight on the leg by the pole,
// face lifted to the cage at the top, where the star is a cinder. The far hand has the pole high, the near one low; wicks, shears and tinder at the belt.
// 3D: faces right, chest a third to us; the pole stands on the ground in front of it, both hands closed round it.
'use strict';
const Q = require('./kit_skyB');
const { E, INK, H, sky, head, hand, fist, dense, clipDraw, split, side, GOLD, GOLDF, STONE, ROBE, MARB, PLUM, LEA, VIO, dk, skinOf, T, Z } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
function starLighter() {
  const K = sky(1533, 1000, [320, 970], 1, 1), { f, solid, gild, cyl, plate, wire } = K, GY = 970;
  const SK0 = ['#efe2d0', '#cbb9a7', '#9f8c84', '#695867', '#372c42'], SKIN = skinOf(SK0, '#8a5c68'), SF0 = dk(SK0, 0.32), HT = 106, HC = [392, 372], hA = -0.4, HF = frame(HC, hA, HT), h1 = p => HF([p])[0];
  const LIN = ['#d9d2c2', '#a49d97', '#756f74', '#4a4552', '#27232f'], LINF = dk(LIN, 0.34), IRON = T.iron;
  const Pv = [346, 652], SN = [306, 476], EN = [356, 588], WN = [462, 612], SF = [370, 466], EF = [452, 512], WF = [470, 410], HN = [330, 660], KN = [352, 800], AN = [318, 928], HF_ = [370, 656], KF = [426, 792], AF = [436, 926];
  Q.humanJoints(f, { P: Pv, T: [344, 620], N: [352, 440], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  const PX = 480, hook = [532, 108];
  f.joint('pole', WN, 'hand_n').joint('cage', hook, 'pole').joint('skirt', [346, 612], 'pelvis').joint('apron', [366, 616], 'pelvis').joint('wings', [300, 468], 'torso').joint('halo', [366, 306], 'head');

  // ================= the wings, folded hard and corded: near one over far one, tips crossing behind the calves
  K.foldWing([316, 474], [236, 420], [214, 930], 78, -1, ['wings', 'wings', 'wings'], { t: dk(PLUM, 0.44), char: 0.16, lack: [2] });
  K.foldWing([296, 474], [214, 446], [262, 900], 92, -1, ['wings', 'wings', 'wings'], { t: dk(PLUM, 0.06), char: 0.14, lack: [5] });
  K.burn([238, 560], 1.6, 150, 4, { bone: 'wings', dep: 3 });

  f.bone('halo'); K.halo([352, 292], 70, 21, -0.5, 10, [[2.7, 4.2, [-6, 2]], [4.45, 5.9, [6, -6]], [0.3, 1.1, [14, 2]]]);

  // ================= legs, thin and long-shinned; bare feet
  K.leg(HF_, KF, AF, 50, SF0, '_f', [418, GY - 2], [474, GY], [504, GY], { nail: SF0[2] }); K.leg(HN, KN, AN, 54, SK0, '_n', [298, GY - 2], [358, GY], [390, GY], { nail: SK0[2] });
  f.bone('shin_n'); K.burn([350, 850], 1.8, 70, 3.4, { bone: 'shin_n', dep: 2 });

  // ================= the smock: grey linen, girt, hanging to the knee, singed holes in it
  f.bone('skirt');
  { const o = [[296, 610], [346, 622], [398, 608], [412, 670], [438, 740], [456, 798, 1], [428, 796], [402, 812, 1], [378, 798], [356, 816, 1], [330, 800], [308, 812, 1], [284, 796], [266, 804, 1], [276, 730], [288, 664]];
    K.cloth(o, [{ p: [[346, 610], [350, 806]], r: [54, 88], h: 0.86 }], [[[[308, 624], [296, 710], [284, 800]], 11], [[[332, 628], [328, 710], [318, 804]], 12], [[[362, 628], [372, 710], [374, 802]], 11, -1, 0.8], [[[388, 618], [408, 710], [424, 798]], 12, -1]], LIN, { dust: [[250, 830], [268, 780], [350, 792], [450, 780], [460, 830]], dustC: '#4a4038', open: p => p[1] < 620, after: () => { for (const [x, y, r] of [[300, 742, 8], [322, 779, 3.4]]) { const q = Array.from({ length: 8 }, (_, i) => [...add([x, y], rot([r * K.R(0.7, 1.3), 0], i * 0.785)), 1]); f.flat(q.map(p => [...add([x, y], mul(sub(p, [x, y]), 1.7)), 1]), '#2a1f1c', { op: 0.6 }); f.flat(q, '#0d0a10'); } } }); }

  // ================= the trunk: stooped at the shoulders, the smock pulled across it, the crack running through cloth and all
  const TR = [[282, 450], [306, 430], [344, 424], [378, 434], [398, 460], [406, 504], [402, 560], [402, 622], [346, 632], [294, 622], [280, 570], [270, 516], [270, 478]];
  split(f, () => { K.cloth(TR, [{ p: [[336, 470], [340, 540], [346, 622]], r: [70, 66, 58], h: 0.86 }, { c: [370, 490], rx: 38, ry: 40, h: 9, add: true }], [[[[306, 470], [300, 540], [308, 616]], 9], [[[330, 480], [330, 540], [336, 616]], 9, 1, 0.8], [[[386, 480], [382, 540], [386, 612]], 8, -1]], LIN, { open: p => p[1] > 624 || p[1] < 436, after: () => { f.flat([[260, 440], [292, 440], [286, 540], [304, 640], [260, 640]], '#1b1724', { op: 0.42 }); for (const p of [[[300, 474], [324, 512], [340, 560]], [[312, 466], [350, 492], [392, 500]]]) f.stroke(p, 4, LIN[3], { op: 0.7 }); } }); }, [['torso', side([344, 616], [0, -1])], ['pelvis', side([344, 616], [0, 1])]]);
  // open neck of the smock: collarbones, and the crack that starts there
  f.bone('torso'); { const o = [[334, 428], [360, 428], [384, 440], [394, 470], [386, 498], [374, 516, 1], [358, 486], [342, 456]]; solid(o, [{ p: [[340, 440], [380, 500]], r: [30, 30], h: 0.7 }, { p: [[344, 448], [388, 450]], r: [5, 5], h: 1, add: true }, { p: [[366, 460], [376, 504]], r: [5, 4], h: 1, add: true, k: -1 }], SK0, { iw: 1.3, ih: 2.6 }); f.line([[336, 430], [342, 458], [359, 488], [374, 516]], 4, LIN[1]); f.line([[336, 430], [342, 458], [359, 488], [374, 516]], 1.2, INK); }
  K.rift([[382, 452], [372, 486], [378, 520], [362, 556], [366, 590], [352, 616]], 13, { t: LIN });

  // ================= the far arm, up to the pole: sleeve rolled above the elbow
  K.bare([SF, EF, WF], [23, 19, 15.5, 17, 8.8], SF0, ['upperarm_f', 'forearm_f'], { in: 1 });
  f.bone('upperarm_f'); { const o = [[350, 452], [374, 444], [396, 452], [430, 476], [446, 492], [436, 524, 1], [420, 522], [404, 512], [372, 500], [352, 484]]; K.cloth(o, [{ p: [[366, 472], [440, 510]], r: [27, 24], h: 1 }], [[[[384, 456], [396, 480], [396, 508]], 6]], LINF, { open: p => p[0] < 372 }); const r2 = [[424, 468], [440, 470], [454, 488], [450, 518], [436, 532], [422, 528], [418, 500]]; K.cloth(r2, [{ p: [[438, 474], [434, 526]], r: [15, 15], h: 1 }], [[[[430, 474], [428, 500], [428, 526]], 3.4], [[[444, 478], [441, 502], [438, 528]], 3.4, -1]], LINF, {}); }

  // ================= the apron: thick black hide, gilt along the edge, a bib on a strap over the shoulders
  f.bone('torso'); { const o = [[340, 512, 1], [366, 520], [398, 508, 1], [404, 560], [404, 622], [334, 630], [334, 566]]; solid(o, [{ p: [[370, 510], [370, 630]], r: [46, 50], h: 0.6 }], T.black, { o: { noise: 0.09 }, after: () => { f.stroke([[352, 530], [358, 570], [350, 620]], 4, T.black[4], { op: 0.7 }); K.burn([398, 530], 2.0, 70, 3.4, { in: null, dep: 2 }); } }); K.strap([[344, 514], [326, 480], [318, 440]], 8, LEA, { stitch: false }); K.strap([[394, 510], [392, 484], [380, 446]], 8, LEA, { stitch: false }); K.hemGilt([[337, 566], [343, 516], [368, 523], [396, 512], [402, 560], [402, 600]], 6); }
  K.rift([[378, 520], [364, 556], [367, 590], [354, 620]], 11, { t: T.black });
  f.bone('apron');
  { const o = [[334, 612], [368, 622], [406, 608], [418, 680], [436, 752], [446, 814, 1], [408, 826], [376, 828], [344, 820, 1], [338, 750], [334, 680]]; solid(o, [{ p: [[370, 610], [386, 824]], r: [44, 62], h: 0.72 }, { p: [[356, 630], [362, 720], [362, 820]], r: [5, 10, 12], h: 0.8, add: true }, { p: [[374, 630], [384, 720], [386, 820]], r: [5, 9, 12], h: 0.8, add: true, k: -1 }, { p: [[398, 626], [410, 720], [418, 816]], r: [5, 8, 10], h: 0.7, add: true }], T.black, { ih: 3.8, o: { noise: 0.1 }, after: () => { for (let i = 0; i < 16; i++) { const p = [K.R(336, 430), K.R(630, 820)]; f.line([p, add(p, [K.R(4, 14), K.R(-3, 5)])], 1, i % 3 ? T.black[1] : T.black[4], { op: 0.7 }); } K.flake([356, 770], 9, 0.4, { in: null, t: [T.black[1], T.black[1], T.black[2]] }); K.burn([412, 640], 1.6, 150, 4.6, { in: null, dep: 3 }); K.burn([344, 800], -1.1, 80, 3.4, { in: null, dep: 2 }); } }); K.hemGilt([[336, 640], [337, 690], [341, 750], [346, 815], [376, 823], [408, 821], [440, 811], [432, 752], [414, 680], [405, 628]], 6.6); }
  // the belt over it: tinderbox at the near side, a bag of wicks, the trimming shears in a loop
  f.bone('pelvis'); K.strap([[280, 612], [312, 622], [350, 627], [386, 622], [416, 608]], 15, LEA, { in: [[290, 590], [406, 590], [406, 650], [292, 650]], buckle: 0.66, metal: IRON, holes: [0.42, 0.5] });
  f.bone('skirt'); { plate([[294, 630], [324, 634], [324, 662], [294, 658]], LEA, { max: 6 }); f.line([[294, 641], [309, 648], [324, 645]], 2, INK); f.line([[294, 640], [309, 646.6], [324, 643.6]], 1, LEA[0]); K.rivets([309, 650], [309, 650], 1, 3, GOLD); f.line([[300, 658], [298, 672]], 2, INK); f.part([[292, 670], [304, 672], [305, 679], [292, 677]].map(p => [...p, 1]), { fill: IRON[1], shadow: IRON[4], light: IRON[0], shade: 0.4, inkW: 1.2, inkHeavy: 2, hatch: false, cast: false });
    const b = [[328, 636], [350, 638], [358, 660], [362, 690], [344, 702], [324, 694], [322, 664]]; for (let i = 0; i < 9; i++) { const x = 330 + i * 2.4, p = [[x, 646], [x + (i - 4) * 1.2, 630], [x + (i - 4) * 2.6 + K.R(-2, 2), 616 - (i % 3) * 4]]; f.line(p, 4.4, INK); f.line(p, 2.4, ['#e9dfc4', '#c5b797', '#9d8f78'][i % 3]); f.flat(ell(p[2], 1.9, 2.4, 0, 6), '#17121a'); } solid(b, [{ c: [342, 670], rx: 26, ry: 38, h: 18 }, { p: [[330, 642], [330, 690]], r: [4, 6], h: 0.9, add: true, k: -1 }], ['#c2ad86', '#8f7b5c', '#63533f', '#3c3128', '#201a19'], { weave: 0.3 }); f.line([[326, 645], [340, 650], [354, 646]], 3.4, INK); f.line([[326, 645], [340, 650], [354, 646]], 1.7, '#a08a5a');
    // shears: two bows, long blunt blades with the catch-box on one
    const s = frame([392, 640], 1.62, 1); f.line([[384, 618], [382, 634], [398, 636], [398, 618]], 4, INK); f.line([[384, 618], [382, 634], [398, 636], [398, 618]], 2.2, LEA[1]); for (const m of [-1, 1]) { const c = s(ell([-14, m * 7.4], 8, 6, m * 0.3, 14)); f.line([...c, c[0]], 5.4, INK); f.line([...c, c[0]], 2.8, IRON[1]); f.line(c.slice(8, 13), 1, IRON[0]); f.part(s([[-7, m * 5], [10, m * 0.4], [58, m * -1.4], [66, m * 1.6, 1], [40, m * 5.4], [10, m * 5.6]]), { fill: IRON[1], shadow: IRON[4], light: IRON[0], shade: 0.4, maxShade: 3, inkW: 1.3, inkHeavy: 2.2, hatch: false, cast: false }); } plate(s([[30, 3], [52, 3], [52, 14], [30, 14]]), IRON, { max: 3 }); K.rivets(s([[10, 0]])[0], s([[10, 0]])[0], 1, 2.6, T.brass); }

  // ================= the neck stretched up, the head back, looking at it
  f.bone('head');
  K.neck([[312, 460], [318, 426], [336, 388], [386, 408], [402, 432], [400, 456], [376, 474], [340, 476]], [360, 460], [372, 400], 27, 25, SK0, { jaw: 0.3, after: () => { f.stroke([[392, 428], [384, 446], [376, 462]], 3, SK0[4], { op: 0.6 }); } });
  const HR = ['#e6dfd2', '#b4aca8', '#827b84', '#524c5c', '#2a2633'];
  head(f, HF, SKIN, { relief: { step: 1.6, noise: 0.035 }, eye: 'open', white: '#ddd3c4', iris: '#6f5a92', gaunt: 0.75, wide: 0.0, brow: 1.0, browCol: '#a79f9a', age: 1.3, nose: [-0.004, 0.006], over: () => { K.crack(h1([0.03, 0.02]), 1.0, 60, 6, { in: null, t: SK0, dep: 2 }); K.crack(h1([0.14, 0.3]), -0.7, 40, 4, { in: null, t: SK0, dep: 1 }); f.stroke(HF([[0.1, 0.0], [0.17, 0.03], [0.25, 0.03]]), 2.2, SK0[3], { op: 0.7 }); } });
  { // a rim of thin white hair, cropped near the flame, longer behind; stubble along the jaw
    for (let i = 0; i < 70; i++) { const u = f.r(), a = -3.3 + u * 1.35, r = 0.86 + f.r() * 0.18, p = h1([-0.06 + Math.cos(a) * 0.42 * r, -0.08 + Math.sin(a) * 0.45 * r]); Q.lock(f, p, norm(rot([-0.75, 0.62 + u * -0.5], hA)), 15 + f.r() * 12, 5, (f.r() - 0.5) * 6, HR[[0, 1, 1, 2, 3][i % 5]], 1.2); }
    for (let i = 0; i < 26; i++) { const p = h1([-0.38 + f.r() * 0.2, -0.02 + f.r() * 0.3]); Q.lock(f, p, norm(rot([-0.5, 1], hA)), 20 + f.r() * 10, 5, 3, HR[1 + (i % 3)], 1.2); }
    for (let i = 0; i < 34; i++) { const t = i / 33, p = h1([-0.06 + t * 0.42, 0.3 + Math.sin(t * 2.7) * 0.15 + f.r() * 0.05]); f.line([p, add(p, rot([1, 5], hA * 0.6))], 1.1, i % 3 ? HR[1] : HR[3], { op: 0.8 }); } }
  // a skullcap of black hide against sparks
  { const c = HF([[-0.44, -0.14], [-0.46, -0.34], [-0.3, -0.52], [-0.02, -0.58], [0.2, -0.5], [0.27, -0.38], [0.1, -0.4], [-0.16, -0.34], [-0.34, -0.2]]); solid(c, [{ c: h1([-0.1, -0.22]), rx: 46, ry: 44, h: 34 }], LEA, { after: () => { f.line(HF([[-0.4, -0.2], [-0.2, -0.38], [0.06, -0.45], [0.24, -0.42]]), 1.2, LEA[0], { dash: '3 3' }); f.line(HF([[-0.12, -0.36], [-0.14, -0.46], [-0.1, -0.56]]), 1.5, LEA[4]); } }); }

  // ================= the cords round wings and chest
  f.bone('torso'); { const rg = K.region('torso'); clipDraw(f, rg, () => { for (const [y, d] of [[500, 6], [556, 4]]) Q.H.F3.rope(f, [[272, y], [300, y + 12], [336, y + 14]].map((p, i) => add(p, [0, -i * d * 0.5])), 6, { col: '#a08f6c' }); }); }
  f.bone('wings'); { const rg = K.region('wings'); clipDraw(f, rg, () => { for (const [y, x0, x1] of [[506, 190, 276], [562, 188, 278], [676, 192, 284], [780, 206, 282]]) { Q.H.F3.rope(f, [[x0 + 6, y + 2], [(x0 + x1) / 2, y + 9], [x1, y - 1]], 6.4, { col: '#a08f6c' }); Q.H.F3.rope(f, [[x0 + 8, y + 10], [(x0 + x1) / 2, y + 17], [x1, y + 8]], 6, { col: '#8b7a5a' }); } }); } { const k0 = [236, 690]; Q.H.F3.rope(f, [add(k0, [-9, -2]), add(k0, [-2, -10]), add(k0, [8, -4]), add(k0, [5, 6]), add(k0, [-6, 5])], 6, { col: '#a08f6c' }); Q.H.F3.rope(f, [add(k0, [2, 4]), add(k0, [6, 24]), add(k0, [2, 48])], 5, { col: '#a08f6c', fray: true }); }

  // ================= the pole: ash wood, ironshod, a socket and a crook at the top for the cage
  f.bone('pole');
  cyl([PX, 128], [PX, 944], 8, 8.6, T.oak, { o: { step: 1.8, hatch: 6, hl: 11 }, after: () => { for (let i = 0; i < 46; i++) { const p = [PX + K.R(-7, 7), K.R(130, 930)]; f.stroke([p, add(p, [K.R(-1.5, 1.5), K.R(16, 44)])], 1.2, i % 3 ? T.oak[4] : T.oak[0], { op: 0.7 }); } for (const y of [250, 540, 742]) f.flat(ell([PX + 1, y], 3.4, 6, 0.1, 8), T.oak[4], { op: 0.8 }); f.flat([[PX - 10, 124], [PX + 10, 124], [PX + 9, 190], [PX + 3, 214], [PX - 2, 196], [PX - 9, 222]], '#120d10', { op: 0.75 }); K.burn([PX, 640], -1.57, 210, 3.6, { in: null, dep: 2 }); } });
  cyl([PX, 926], [PX, 968], 10.5, 5.5, IRON); for (const y of [122, 150, 926]) cyl([PX, y], [PX, y + 9], 12, 12, IRON);
  { const cr = Q.spline([[PX, 128], [PX - 1, 96], [PX + 6, 62], [PX + 28, 46], [PX + 50, 56], [PX + 55, 82], [PX + 49, 96], [PX + 40, 92]], 7); wire(cr, 10, IRON); gild([[PX - 9, 60], [PX - 2, 44], [PX - 6, 24, 1], [PX + 4, 36], [PX + 10, 50], [PX + 4, 64]], [{ c: [PX + 1, 48], rx: 13, ry: 22, h: 8 }], IRON, { wear: 0, fine: 0 }); }

  // ================= the cage, hung from the crook, and in it the star: a black cinder with a thread of violet still moving in it
  f.bone('cage');
  { const X = hook[0], c = [X, 212], w = 46, y0 = 158, y1 = 262; wire([[X - 2, 92], [X - 7, 102], [X, 112], [X + 7, 102], [X + 2, 92]], 4, IRON); wire([[X, 112], [X, 132]], 5, IRON);
    Q.H.F3.glow(f, c, 74, 78, VIO.m, 0.26);
    const rib = (u, back) => { const p = [[X + u * w * 0.5, y0], [X + u * w * 1.04, y0 + 26], [X + u * w * 1.04, y1 - 26], [X + u * w * 0.55, y1]]; wire(p, back ? 3.4 : 5, back ? dk(IRON, 0.4) : IRON); }; for (const u of [-0.55, 0.05, 0.6]) rib(u, true); { const e = ell([X, y0 + 52], w * 1.05, 11, 0, 20); wire(e.slice(10, 21).concat([e[0]]), 3.4, dk(IRON, 0.4)); }
    // the cinder
    const o = [[X - 25, 214], [X - 27, 196, 1], [X - 12, 190], [X - 4, 177, 1], [X + 9, 185], [X + 25, 187, 1], [X + 24, 205], [X + 31, 217, 1], [X + 20, 228], [X + 12, 243, 1], [X - 3, 236], [X - 19, 240, 1], [X - 19, 226]]; solid(o, [{ c: [X, 212], rx: 34, ry: 34, h: 27 }, { p: [[X - 12, 196], [X + 4, 212], [X + 20, 206]], r: [6, 8, 5], h: 1, add: true, k: -1 }, { p: [[X - 16, 226], [X + 2, 218], [X + 8, 236]], r: [5, 6, 5], h: 1, add: true, k: -1 }], STONE, { after: () => { K.burn([X - 2, 210], -0.4, 44, 5, { in: null, dep: 3 }); K.burn([X - 2, 210], 2.5, 36, 4.6, { in: null, dep: 3 }); K.burn([X, 211], 1.3, 36, 4.2, { in: null, dep: 2 }); f.flat(ell([X - 1, 210], 3, 2.4, 0.3, 6), VIO.c); } }); for (const [dx, dy, r] of [[-34, 14, 3], [30, -14, 2.4], [6, -30, 2]]) f.flat([[X + dx - r, 212 + dy], [X + dx, 212 + dy - r], [X + dx + r, 212 + dy + 1], [X + dx, 212 + dy + r]].map(p => [...p, 1]), STONE[1], { stroke: INK, sw: 1.2 });
    { const e = ell([X, y0 + 52], w * 1.05, 11, 0, 20); wire(e.slice(0, 11), 5.4, IRON); } for (const u of [-0.98, -0.4, 0.32, 0.96]) rib(u); { const e = ell([X, y1 - 22], w * 1.02, 10, 0, 20); wire(e.slice(0, 11), 4.6, IRON); }
    // hood and foot: beaten iron, the hood pierced; a drip of old wax
    solid([[X - 34, y0 + 4], [X - 28, y0 - 8], [X - 12, y0 - 20], [X - 6, y0 - 30], [X + 6, y0 - 30], [X + 12, y0 - 20], [X + 28, y0 - 8], [X + 34, y0 + 4], [X + 20, y0 + 10], [X, y0 + 12], [X - 20, y0 + 10]], [{ p: [[X, y0 - 34], [X, y0 - 12], [X, y0 + 14]], r: [7, 18, 38], h: 0.9 }], IRON, { after: () => { for (const u of [-18, -6, 6, 18]) f.flat([[X + u - 2, y0 - 6], [X + u + 2, y0 - 6], [X + u * 1.2 + 2.6, y0 + 3], [X + u * 1.2 - 2.6, y0 + 3]].map(p => [...p, 1]), '#0b080d'); f.flat(ell([X - 22, y0 + 2], 9, 5, 0, 8), '#6e4a34', { op: 0.55 }); } }); f.line([[X - 35, y0 + 5], [X, y0 + 13], [X + 35, y0 + 5]], 5.4, INK); f.line([[X - 34, y0 + 4.6], [X, y0 + 12.4], [X + 34, y0 + 4.6]], 2.6, IRON[1]);
    solid([[X - 28, y1 - 4], [X, y1 + 2], [X + 28, y1 - 4], [X + 22, y1 + 9], [X + 6, y1 + 16], [X, y1 + 27, 1], [X - 6, y1 + 16], [X - 22, y1 + 9]], [{ c: [X, y1 + 2], rx: 32, ry: 18, h: 16 }], IRON); }

  // ================= hands: the far one high, the near arm across the body to the low hold
  f.bone('hand_f'); fist(f, WF, [PX, 392], Math.PI / 2, 37, skinOf(SF0));
  K.bare([SN, EN, WN], [28, 23, 17.5, 18.5, 9.4], SK0, ['upperarm_n', 'forearm_n'], { ih: 3.4 }); K.burn([446, 610], 3.3, 110, 5, { bone: 'forearm_n', dep: 3 }); K.burn([356, 566], -1.9, 50, 3.4, { bone: 'upperarm_n', dep: 2 });
  f.bone('upperarm_n'); { const o = [[272, 486], [280, 456], [302, 440], [328, 444], [346, 466], [356, 500], [366, 548], [352, 568, 1], [330, 572], [308, 562, 1], [290, 530]]; K.cloth(o, [{ p: [[306, 474], [336, 560]], r: [36, 32], h: 0.96 }], [[[[298, 460], [306, 510], [322, 562]], 7], [[[322, 462], [338, 506], [350, 556]], 7, -1], [[[286, 500], [306, 526], [340, 530]], 5, 1, 0.8]], LIN, { ih: 3.6, open: p => p[1] < 480 && p[0] > 322 }); const r2 = [[302, 548], [322, 556], [350, 552], [370, 538], [378, 556], [372, 574], [346, 588], [318, 588], [304, 572]]; K.cloth(r2, [{ p: [[306, 568], [340, 572], [374, 556]], r: [17, 18, 16], h: 1 }], [[[[308, 562], [336, 570], [370, 552]], 3.4], [[[310, 574], [338, 580], [370, 564]], 3.4]], LIN, { ih: 3.4, after: () => f.flat([[340, 590], [352, 570], [380, 560], [382, 590]], '#1b1216', { op: 0.5 }) }); }
  f.bone('hand_n'); fist(f, WN, [PX, 604], Math.PI / 2, 39, SKIN);

  f.bone('root'); f.flat([[190, 972], [280, 965], [480, 965], [560, 972], [470, 981], [290, 981]], '#0f0c18', { op: 0.42 });
  return H.tidy(f);
}
module.exports = { build: starLighter, heroes: [{ key: 'star_lighter', name: 'Star-Lighter', tier: 'human', w: 640, h: 1000, flip: true, build: starLighter }] };
