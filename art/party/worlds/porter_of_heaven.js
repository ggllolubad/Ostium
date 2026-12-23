// World XV, the Porter of Heaven, redrawn (2026-12-23). "It kept the gate. The gate is gone. It still has the key." A doorkeeper built like a
// door: short neck, square jaw shut for good, weight level on both feet. The key lies in the groove it has worn on the near shoulder, bow in
// front in the fist, bit standing up behind. On the far forearm, a piece of the gate: one sees his arm through its bars. Gilt skin over black,
// split along the jaw and brow; in the brow's split an eye. The near wing went at the root; the far one hangs shut down his back.
// 3D: he faces right, chest a third to us, so his near shoulder is to the left, the grille in front to the right.
'use strict';
const Q = require('./kit_skyB');
const { E, INK, sky, head, hand, fist, dense, clipDraw, split, side, GOLD, GOLDF, STONE, ROBE, PLUM, LEA, VIO, dk, skinOf, T, Z } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
function porter() {
  const K = sky(1531, 900, [380, 870], 1, 1.12), { f, solid, gild, cyl, plate, wire } = K, GY = 870;
  const SKG = skinOf(GOLD, '#7a4a30'), H = 122, HC = [452, 208], HF = frame(HC, 0.12, H);
  const Pv = [380, 520], SN = [318, 322], EN = [366, 466], WN = [462, 398], SF = [462, 318], EF = [528, 436], WF = [612, 398], HN = [342, 532], KN = [348, 694], AN = [318, 826], HF_ = [424, 530], KF = [462, 692], AF = [482, 822];
  Q.humanJoints(f, { P: Pv, T: [382, 478], N: [424, 276], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  const MAIL = dk(GOLD, 0.24, '#2a1c16'), kc = [474, 396], ka = Math.atan2(-122, -158), kF = frame(kc, ka, 1), k1 = p => kF([p])[0];
  f.joint('key', WN, 'hand_n').joint('shield', EF, 'forearm_f').joint('skirt', [381, 474], 'pelvis').joint('halo', [430, 140], 'head').joint('stump', [300, 326], 'torso').joint('wing_f_1', [352, 320], 'torso').joint('wing_f_2', [232, 268], 'wing_f_1').joint('wing_f_3', [226, 330], 'wing_f_2');

  // ================= behind him: the wing that is left, shut
  K.foldWing([356, 322], [228, 262], [128, 806], 118, -1, ['wing_f_1', 'wing_f_2', 'wing_f_3'], { t: dk(PLUM, 0.24), lack: [3], char: 0.12 });
  K.burn([214, 380], 1.75, 170, 4, { in: K.region('wing_f_2') || null, dep: 2 });
  f.bone('halo'); K.halo([436, 112], 92, 25, -0.16, 13, [[2.75, 4.0, [-12, 2]], [4.3, 6.1, [6, -8]], [0.55, 1.5, [22, 0]]]);
  f.bone('stump'); K.stump([318, 336], [254, 284], 27, PLUM);

  // ================= legs: gilt, thick, planted; sandals scorched to the foot
  const legg = (h, k, a, w, t, sfx, dirB) => { K.tube([h, k, lerp(k, a, 0.3)], [w * 0.62, w * 0.58, w * 0.42, w * 0.42, w * 0.4], t, ['thigh' + sfx, 'shin' + sfx], { folds: 0, weave: 0 });
    const he = [a[0] - 24, GY - 1], b = [a[0] + 44, GY + 1], tt = [a[0] + 78, GY]; f.bone('shin' + sfx); Q.bareShin(f, k, a, he, b, tt, w * 0.82, t, ['shin' + sfx, 'foot' + sfx], { nail: t[1], after: (at, ft) => { K.crack(at(0.2, 0.1), 1.5, 90, 5, { in: null, t, dep: 2 }); K.flake(at(0.5, -0.2), 11, 1.4, { in: null, t }); 
      // the straps lie on the skin and go round it: cut off at the leg's own edge
      const L2 = t === GOLD ? LEA : dk(LEA, 0.3), st = (P, w2) => { f.line(P.map(p => add(p, [1, 3])), w2 + 3, INK, { op: 0.7 }); f.line(P, w2 + 2.6, INK); f.line(P, w2, L2[2]); f.line(P.map(p => add(p, [0.4, -w2 * 0.28])), w2 * 0.26, L2[0], { op: 0.8 }); f.line(P.map(p => add(p, [0, w2 * 0.3])), w2 * 0.24, L2[3]); };
      st([at(0.6, -0.8), at(0.7, -0.1), at(0.63, 0.7)], 8); st([at(0.8, -0.7), at(0.89, 0), at(0.82, 0.7)], 8); st([at(0.63, 0.7), at(0.76, 0.02), at(0.8, -0.7)], 6);
      st([ft(-0.06, 0.3), ft(0.16, 0.22), ft(0.36, 0.2), ft(0.5, 0.36)], 8); st([ft(0.52, -0.08), ft(0.58, 0.08), ft(0.7, 0.3)], 10); } });
    // the sandal: a thick sole, a strap over the toes, one round the heel, two crossed up the ankle
    f.bone('foot' + sfx); plate([[he[0] - 5, GY - 5], [b[0], GY - 3], [tt[0] + 5, GY - 4], [tt[0] + 6, GY + 6], [he[0] - 6, GY + 6]], LEA, { max: 4, soft: false }); };
  legg(HF_, KF, AF, 74, GOLDF, '_f'); legg(HN, KN, AN, 80, GOLD, '_n');

  // ================= the warden's tabard under the mail: black, split at the side, the key worked on its front
  f.bone('skirt');
  { const back = [[300, 540], [330, 560], [400, 560], [470, 540], [496, 660], [500, 716], [440, 726], [360, 724], [280, 716]]; solid(back, [{ p: [[390, 540], [392, 730]], r: [92, 112], h: 0.6 }], dk(ROBE, 0.5), {});
    const o = [[288, 536], [340, 548], [400, 550], [474, 536], [486, 600], [500, 664], [516, 728], [494, 742, 1], [472, 730], [452, 746, 1], [420, 738], [398, 752, 1], [368, 740], [346, 752, 1], [318, 736], [290, 746, 1], [262, 728], [272, 660], [282, 596]];
    K.cloth(o, [{ p: [[384, 540], [388, 740]], r: [96, 126], h: 0.82 }], [[[[300, 556], [292, 640], [284, 736]], 15], [[[330, 560], [330, 650], [326, 744]], 16, 1], [[[372, 560], [380, 650], [384, 748]], 14, -1, 0.6], [[[446, 556], [462, 640], [474, 736]], 15, -1], [[[470, 552], [488, 640], [506, 730]], 10, -1]], ROBE, { ih: 4, dust: [[250, 760], [262, 712], [380, 722], [520, 710], [530, 760]], after: () => {
      // couched gold: a key, ward upward, half its thread gone; the cloth's own folds carry it
      const G = (P, w) => { f.line(P, w + 2, '#0c0a11', { op: 0.8 }); f.line(P, w, GOLD[2], { dash: `${w * 1.6} ${w * 0.35}` }); for (const v of [-0.32, 0.32]) f.line(P.map(p => add(p, [v * w, -v * w * 0.4])), 1, GOLD[v > 0 ? 0 : 3], { op: 0.7 }); };
      G([[414, 626], [420, 662], [424, 706]], 7); G([...ell([411, 604], 15, 19, -0.1, 14), ell([411, 604], 15, 19, -0.1, 14)[0]], 6); G([[423, 700], [440, 698], [441, 684], [452, 683]], 6); G([[422, 684], [434, 682]], 5); f.flat([[402, 640], [430, 636], [434, 650], [406, 652]], '#15121b', { op: 0.55 }); K.burn([300, 600], 1.3, 120, 4.4, { in: null, dep: 3 }); K.burn([480, 700], -2.2, 70, 3, { in: null, dep: 2 }); } });
    K.hemGilt([[264, 720], [290, 736], [318, 727], [346, 742], [368, 731], [398, 742], [420, 729], [452, 737], [472, 721], [494, 733], [513, 720]], 9); }

  // ================= the trunk: a barrel in gilt mail, short, its edge dagged at the hip
  const TR = [[268, 330], [286, 290], [330, 272], [390, 268], [446, 276], [482, 300], [496, 340], [500, 400], [494, 456], [494, 510], [500, 560, 1], [480, 556], [466, 574, 1], [444, 564], [424, 580, 1], [400, 568], [378, 582, 1], [354, 568], [332, 578, 1], [312, 562], [292, 566, 1], [276, 548], [272, 500], [266, 450], [258, 390]];
  split(f, () => { const M = [{ p: [[384, 330], [384, 420], [386, 560]], r: [112, 118, 116], h: 0.86 }, { c: [438, 350], rx: 62, ry: 56, h: 17, add: true }, { c: [342, 356], rx: 58, ry: 56, h: 13, add: true }, { p: [[398, 330], [404, 400]], r: [11, 14], h: 0.9, add: true, k: -1 }, { c: [410, 462], rx: 80, ry: 52, h: 16, add: true }, { p: [[262, 508], [390, 524], [500, 506]], r: [12, 13, 12], h: 0.9, add: true, k: -1 }];
    solid(TR, M, GOLD, { ih: 4.4, open: p => p[1] < 296 && p[0] > 330 && p[0] < 450, o: { hatch: 0, noise: 0.06, th: [0.94, 0.8, 0.52, 0.22] }, after: (d, lam) => { f.flat([[240, 260], [520, 260], [520, 600], [240, 600]], '#2a1c14', { op: 0.32 }); K.mail(TR, lam, MAIL, { g: 9.4, bend: x => -0.0011 * (x - 392) * (x - 392) + 12 }); 
      f.flat([[300, 300], [262, 330], [250, 480], [280, 600], [330, 600], [316, 500], [340, 420]], '#0e0a14', { op: 0.42 });  f.flat([[450, 280], [430, 330], [452, 400], [470, 404], [480, 330]], '#0e0a14', { op: 0.4 }); f.stroke([[266, 526], [384, 538], [500, 524]], 12, '#0e0a14', { op: 0.6 }); K.burn([330, 330], 1.0, 170, 5, { in: null, dep: 3 }); f.flat([[250, 300], [286, 300], [280, 420], [292, 600], [240, 600]], '#0e0a14', { op: 0.45 }); } }); }, [['torso', side([384, 534], [0, -1])], ['pelvis', side([384, 492], [0, 1])]]);
  // the belt, and on it: the ring of lesser keys, the padlock hanging open
  f.bone('pelvis'); K.strap([[254, 500], [310, 516], [384, 522], [452, 516], [506, 498]], 24, LEA, { in: [[266, 460], [498, 460], [494, 520], [496, 560], [270, 560], [271, 500]], buckle: 0.78, metal: GOLD, holes: [0.52, 0.58, 0.64] });
  f.bone('skirt'); { wire([[326, 528], [320, 536], [322, 546]], 4, T.iron); const rc = [322, 560], ring = ell(rc, 13, 17, 0, 16); wire([...ring, ring[0]], 4, T.iron); [[0.2, 62, 0], [-0.14, 74, 1], [-0.44, 58, 2], [0.5, 50, 1]].forEach(([a, l, k], i) => { const q = frame(add(rc, rot([0, 15], a * 0.8)), a + 1.571, 1), t = [GOLD, T.iron, T.brass][k]; wire([...q(ell([4, 0], 7, 5.4, 0, 9)), q(ell([4, 0], 7, 5.4, 0, 9))[0]], 3.2, t); wire(q([[11, 0], [l - 4, 0]]), 4, t); f.part(q([[l - 14, 1, 1], [l - 2, 1, 1], [l - 2, 14 + i, 1], [l - 7, 14 + i, 1], [l - 7, 8, 1], [l - 10, 8, 1], [l - 10, 12, 1], [l - 14, 12, 1]]), { fill: t[1], shadow: t[4], light: t[0], shade: 0.4, maxShade: 3, inkW: 1.5, inkHeavy: 2.4, hatch: false, cast: false }); }); }
  { const c = [276, 580]; wire([[270, 520], [266, 536], [270, 552]], 4.4, T.iron); wire([[262, 580], [258, 556], [268, 543], [281, 548], [284, 562]], 6, T.iron); gild([[254, 578], [290, 574], [298, 596], [292, 618], [272, 626], [254, 616], [250, 596]], [{ c: [274, 598], rx: 30, ry: 32, h: 16 }], GOLD, { wear: 2, wk: 0.7 }); f.flat([[269, 590], [277, 589], [278, 597], [276, 609, 1], [271, 609, 1], [269, 598]], '#0a070c'); f.line([[258, 584], [288, 580]], 1.4, GOLD[3]); }

  // ================= the far arm, seen through the piece of gate strapped to it
  K.bare([SF, EF, WF], [40, 34, 28, 30, 21], GOLDF, ['upperarm_f', 'forearm_f'], { in: 1 });
  f.bone('torso'); { const o = [[446, 288], [474, 292], [500, 316], [520, 352], [516, 372, 1], [500, 370], [486, 386, 1], [470, 378], [454, 388, 1], [440, 350]]; solid(o, [{ p: [[462, 310], [492, 372]], r: [38, 36], h: 1 }], GOLD, { open: p => p[0] < 458, o: { hatch: 0 }, after: (d, lam) => { f.flat([[430, 280], [530, 280], [530, 400], [430, 400]], '#2a1c14', { op: 0.36 }); K.mail(o, lam, GOLDF, { g: 9, bend: x => (x - 470) * 0.2 }); } }); }
  f.bone('shield'); for (const q of [0.3, 0.68]) { const c = lerp(EF, WF, q), d = norm(sub(WF, EF)), n = [-d[1], d[0]]; K.strap([add(c, mul(n, -33)), add(c, mul(d, 7)), add(c, mul(n, 33))], 15, LEA, { stitch: false }); }
  const gx = [556, 590, 626, 662, 696], sl = -0.1, gy = (x, y) => y + (x - 620) * sl, top = [232, 214, 196, 250, 262], bot = [604, 616, 622, 618, 596];
  const spear = (x, y, k) => gild([[x - 5, y + 8], [x - 13, y - 10], [x - 5, y - 26], [x, y - 46, 1], [x + 5, y - 26], [x + 13, y - 10], [x + 5, y + 8]].map(p => [x + (p[0] - x) * k, y + (p[1] - y) * k, ...p.slice(2)]), [{ p: [[x, y + 10], [x, y - 40 * k]], r: [11 * k, 5 * k], h: 0.9 }], GOLD, { wear: 1, fine: 1, wk: 0.6 });
  f.bone('shield');
  { const bar = i => { const x = gx[i], a = [x, gy(x, top[i])], b = [x + (i - 2) * 1.5, gy(x, bot[i])]; if (i === 3) { cyl([x, gy(x, 344)], b, 7, 7, GOLD); const j = [x, gy(x, 344)]; f.flat([[j[0] - 8, j[1] + 4], [j[0] - 5, j[1] - 9], [j[0], j[1] - 2], [j[0] + 4, j[1] - 13], [j[0] + 8, j[1] + 3]].map(p => [...p, 1]), GOLD[3], { stroke: INK, sw: 1.6 }); } else { gild([[a[0] - 7, a[1], 1], [a[0] + 7, a[1], 1], [b[0] + 7, b[1], 1], [b[0] - 7, b[1], 1]], [{ p: [add(a, [0, -20]), add(b, [0, 20])], r: [8, 8], h: 1 }], GOLD, { wear: 6, fine: 3, wk: 0.8, o: { step: 1.8, soft: 4, hatch: 6, hl: 8 } }); spear(a[0], a[1], i === 2 ? 1.25 : 1); cyl([a[0], a[1] + 3], [a[0], a[1] + 11], 10, 10, GOLD); } f.part([[b[0] - 7, b[1] - 2], [b[0] + 7, b[1] - 2], [b[0] + 8, b[1] + 8], [b[0], b[1] + 22, 1], [b[0] - 8, b[1] + 8]], { fill: GOLD[2], shadow: GOLD[4], light: GOLD[0], shade: 0.4, maxShade: 5, inkW: 1.6, inkHeavy: 3, hatch: false, cast: false }); };
    // the smith's scrolls between the rails, one pair sprung
    const scr = (x, y, m, k = 1) => wire([[x + m * 2, y - 52 * k], [x + m * 13, y - 42 * k], [x + m * 14, y - 28 * k], [x + m * 6, y - 24 * k], [x + m * 5, y - 32 * k], [x + m * 10, y - 34 * k]].concat([]), 4.4), body = (x, y, m) => wire([[x + m * 2, y - 50], [x + m * 3, y - 10], [x + m * 13, y + 10], [x + m * 14, y + 28], [x + m * 6, y + 30], [x + m * 6, y + 21]], 4.4);
    for (const [i, y] of [[0, 520], [1, 516], [2, 512]]) { const x = (gx[i] + gx[i + 1]) / 2; body(x - 2, gy(x, y), 1); body(x + 2, gy(x, y), -1); } for (const [i, y] of [[0, 312], [1, 304]]) { const x = (gx[i] + gx[i + 1]) / 2; scr(x, gy(x, y + 24), 1); scr(x, gy(x, y + 24), -1); }
    for (const i of [0, 1, 2, 3, 4]) bar(i);
    for (const [y, x0, x1] of [[276, 544, 640], [344, 542, 712], [470, 542, 708], [572, 540, 700]]) { const tw = y === 276; gild([[x0, gy(x0, y - 7), 1], [x1, gy(x1, y - 7), 1], ...(tw ? [[x1 + 9, gy(x1, y - 3), 1], [x1 + 2, gy(x1, y + 1), 1], [x1 + 12, gy(x1, y + 7), 1]] : [[x1, gy(x1, y + 7), 1]]), [x0, gy(x0, y + 7), 1]], [{ p: [[x0 - 9, gy(x0, y)], [x1 + 9, gy(x1, y)]], r: [9, 9], h: 0.8 }], GOLD, { wear: 4, fine: 2, wk: 0.8, o: { step: 1.8, soft: 4, hatch: 6, hl: 8 } }); for (const x of gx) if (x < x1 && x > x0) K.rivets([x, gy(x, y)], [x, gy(x, y)], 1, 3.6, GOLD); }
    K.burn([626, 250], 1.5, 130, 3.4, { dep: 2 }); K.burn([690, 470], 2.2, 90, 3, { dep: 2 }); }
  // the hand shut on a bar of it
  f.bone('hand_f'); fist(f, WF, [628, gy(628, 398)], Math.PI / 2, 47, skinOf(dk(GOLD, 0.2)));

  // ================= head and neck: no neck to speak of
  f.bone('head');
  const NK = [[366, 300], [380, 262], [398, 218], [450, 236], [490, 262], [488, 292], [470, 316], [430, 330], [390, 324]]; K.neck(NK, [424, 304], [446, 236], 50, 46, GOLD, { jaw: 0.55, after: () => { K.crack([476, 292], -2.5, 70, 4.4, { in: null }); K.crack([392, 306], -1.0, 60, 4, { in: null }); K.crack([430, 322], -1.7, 50, 4, { in: null, dep: 1 }); } });
  const J = (o1) => o1;
  head(f, HF, SKG, { relief: { step: 1.7, noise: 0.05, tones: GOLD }, eye: 'narrow', white: '#e6dcc0', iris: '#5a3f82', gaunt: 0, wide: 1.5, brow: 0.9, browCol: null, age: 0.8, nose: [-0.018, -0.012], look: { inkHeavy: 3.4, inkW: 1.8 }, over: () => {
    const h1 = p => HF([p])[0]; K.crack(h1([-0.2, 0.06]), 0.9, 74, 6, { in: null, dep: 2 }); K.crack(h1([0.3, 0.52]), 3.6, 60, 5, { in: null, dep: 2 }); K.crack(h1([0.215, -0.3]), -1.75, 50, 9, { in: null, dep: 1 }); K.crack(h1([0.24, -0.32]), 1.35, 34, 8, { in: null, dep: 1 }); K.crack(h1([0.05, -0.36]), 2.9, 40, 4, { in: null, dep: 1 }); K.flake(h1([-0.06, 0.2]), 13, 0.8, { in: null }); K.flake(h1([0.1, 0.44]), 9, 0.2, { in: null }); K.flake(h1([-0.1, -0.2]), 8, 1.0, { in: null }); } });
  { const h1 = p => HF([p])[0]; // the third eye: in the split of the brow, set upright, lidded with leaf
    const e = frame(h1([0.225, -0.315]), 1.35, 1); f.flat(e([[-26, 3, 1], [-13, -5, 1], [-9, -10, 1], [2, -8, 1], [9, -10, 1], [17, -3, 1], [27, 1, 1], [14, 5, 1], [8, 9, 1], [-3, 7, 1], [-11, 9, 1]]), '#0a070d'); f.part(e([[-12, 0, 1], [-5, -6], [6, -5.6], [12, 0, 1], [5, 5.6], [-5, 5]]), { fill: '#ddd3c6', shadow: '#837488', light: '#fff9ec', shade: 0.35, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: false }); f.flat(e(ell([1, -0.4], 4.4, 5, 0, 12)), VIO.m, { stroke: INK, sw: 1.4 }); f.flat(e(ell([1, -0.6], 2, 3.2, 0, 8)), '#07040b'); f.flat(e(ell([-0.6, -2.6], 1.3, 1.1, 0, 6)), '#fff'); f.line(e([[-13, 0], [-5, -6.8], [6, -6.4], [13, 0]]), 2.4, INK);
    // cropped hair, burnt to bristle on the strike's side
    const hc = ['#6c5a4c', '#41352f', '#2a2221', '#191417']; for (let i = 0; i < 120; i++) { const u = f.r(), a = -2.95 + u * 1.95, r = 0.8 + f.r() * 0.22, p = h1([-0.045 + Math.cos(a) * 0.43 * r, -0.08 + Math.sin(a) * 0.46 * r]), q = Math.cos(a) * 0.43 * r; if (q > 0.16 && f.r() < 0.7) continue; Q.lock(f, p, norm(add(rot([Math.cos(a), Math.sin(a)], 0.12), [-1.1, 0.3])), 9 + f.r() * 5, 4.4, (f.r() - 0.5) * 4, hc[Math.min(3, (i % 3) + (u < 0.35 ? 1 : 0))], 1.2); }
    for (let i = 0; i < 34; i++) { const p = h1([-0.4 + f.r() * 0.2, -0.14 + f.r() * 0.36]); Q.lock(f, p, norm([-0.5, 0.9]), 13, 4.6, 2, hc[1 + (i % 3)], 1.2); } }

  // ================= the key: longer than his arm. Shaft on the shoulder, bow in front, the bit's wards standing up behind
  f.bone('key');
  { const y = v => v; // the bow: a trefoil of forged loops round the stop of the shaft
    const cs = [[-92, 0, 27], [-66, 33, 24], [-66, -33, 24]]; for (const [x, v, r] of cs) K.ring(k1([x, v]), r, 18, GOLD, { a0: ka + (v ? Math.sign(v) * -2.1 : 0) });
    gild([k1([-60, -13]), k1([-34, -12]), k1([-34, 12]), k1([-60, 13]), k1([-74, 0])], [{ c: k1([-54, 0]), rx: 20, ry: 16, h: 12 }], GOLD, { wear: 1, fine: 1 });
    // the shaft, with its collars
    gild([[...k1([-40, 9.5]), 1], [...k1([338, 9]), 1], [...k1([338, -9]), 1], [...k1([-40, -9.5]), 1]], [{ p: [k1([-60, 0]), k1([360, 0])], r: [10.5, 10], h: 1 }], GOLD, { wear: 13, fine: 8, wk: 1, o: { step: 1.9, soft: 4, hatch: 7, hl: 10 } });
    for (const [x, r] of [[-30, 16], [-18, 13], [44, 13], [214, 14], [226, 12]]) cyl(k1([x - 5, 0]), k1([x + 5, 0]), r, r, GOLD); cyl(k1([334, 0]), k1([350, 0]), 13, 11, GOLD, { bulge: 0.6 });
    // the bit: a slab a hand thick, its wards cut clean through
    const B = (v, d = [0, 0]) => v.map(p => [...add(k1([p[0], -p[1] * -1]), d), 1]), bo = [[238, 6], [238, 96], [262, 96], [262, 72], [274, 72], [274, 108], [300, 108], [300, 82], [312, 82], [312, 104], [332, 104], [332, 6]], th = mul(f.L, -9);
    f.part(B(bo, [7, 9]), { fill: GOLD[3], shadow: GOLD[4], light: GOLD[2], shade: 0.4, inkW: 2, inkHeavy: 4.4, hatch: false, cast: false }); const front = B(bo); gild(front, [{ p: [k1([285, -20]), k1([285, 130])], r: [90, 90], h: 0.3 }, { p: [k1([240, 0]), k1([240, 110])], r: [5, 5], h: 1, add: true }, { p: [k1([330, 0]), k1([330, 110])], r: [5, 5], h: 1, add: true }], GOLD, { k: 0.3, wear: 6, fine: 5, ih: 4, strike: [[k1([300, 108]), ka - 1.4, 70, 7]] });
    for (const c of [[[256, 24], [280, 24], [280, 34], [268, 34], [268, 54], [256, 54]], [[296, 22], [316, 22], [316, 62], [304, 62], [304, 40], [296, 40]]]) { const q = B(c); f.flat(q.map(p => [...add(p, mul(f.L, -2.4)), 1]), GOLD[0], { op: 0.8 }); f.flat(q, '#0b080d', { stroke: INK, sw: 1.6 }); clipDraw(f, 'M' + q.map(p => p[0] + ',' + p[1]).join('L') + 'Z', () => f.line([...q, q[0]].map(p => [...add(p, mul(f.L, 2.4)), 1]), 5, GOLD[3], { straight: true })); }
    f.line(B([[246, 14], [246, 88]]), 1.8, GOLD[3], { straight: true }); f.line(B([[324, 14], [324, 96]]), 1.8, GOLD[3], { straight: true });
    K.burn(k1([150, 0]), ka, 170, 4.4, { dep: 3 }); K.burn(k1([-70, 30]), ka + 2, 60, 3, { dep: 2 }); }
  // the chain from the bow to his belt
  f.bone('key'); K.chain([k1([-112, -8]), [566, 508], [540, 552], [500, 548], [474, 524]], 7.6, T.brass);

  // ================= the near arm: gilt mail to the biceps, the arm burnt from the shoulder down; fist round the shaft
  K.bare([SN, EN, WN], [54, 46, 38, 37, 25], GOLD, ['upperarm_n', 'forearm_n'], { ih: 4, after: () => { } });
  // the biceps and the arm behind it are one round limb: the black furrow between them read as a loose wedge of gold (2026-12-23)
  f.bone('upperarm_n'); f.stroke([[343, 386], [349, 414], [359, 442]], 19, GOLD[2], { op: 0.92 }); f.stroke([[338, 388], [345, 416], [355, 444]], 8, GOLD[1], { op: 0.55 }); f.stroke([[318, 392], [328, 420], [343, 452]], 17, GOLD[3], { op: 0.95 }); for (let i = 0; i < 9; i++) f.line([[316 + i * 3.4, 398 + i * 6.4], [330 + i * 3.2, 394 + i * 6.2]], 1.5, INK, { op: 0.5 });
  K.burn([322, 392], 1.1, 60, 4.6, { bone: 'upperarm_n', dep: 1 }); f.bone('forearm_n'); K.crack([398, 468], -0.7, 60, 5, {}); K.flake([432, 440], 9, -0.6, {}); K.flake([352, 440], 10, 1, { bone: 'upperarm_n' });
  f.bone('upperarm_n'); { const o = [[258, 330], [266, 296], [292, 274], [322, 268], [354, 280], [374, 306], [382, 344], [384, 372, 1], [366, 372], [352, 390, 1], [332, 382], [314, 396, 1], [296, 384], [276, 390, 1], [264, 366]]; solid(o, [{ p: [[314, 320], [326, 392]], r: [58, 54], h: 0.95 }], GOLD, { ih: 4.4, open: p => p[0] > 350 && p[1] < 330, o: { hatch: 0, noise: 0.05, th: [0.94, 0.78, 0.5, 0.2] }, after: (d, lam) => { f.flat([[240, 250], [400, 250], [400, 400], [240, 400]], '#2a1c14', { op: 0.3 }); K.mail(o, lam, MAIL, { g: 9.4, bend: x => -0.0032 * (x - 322) * (x - 322) + 10 });  K.burn([318, 300], 1.4, 90, 5, { in: null, dep: 3 }); } }); }
  f.bone('hand_n'); fist(f, WN, k1([6, 0]), ka, 54, SKG);

  f.bone('root'); f.flat([[210, 872], [330, 864], [520, 864], [610, 872], [500, 884], [300, 884]], '#0f0c18', { op: 0.42 });
  return Q.H.tidy(f);
}
module.exports = { build: porter, heroes: [{ key: 'porter_of_heaven', name: 'Porter of Heaven', tier: 'human', w: 760, h: 900, flip: true, build: porter }] };
