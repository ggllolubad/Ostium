// World X, the Venom Spider, redrawn 2026-12-23. "It weaves between the spires and waits for the lightning to bring it food." It hangs head
// down on its own line, belly and fangs toward the company, one hind leg holding the line as a spider does, the front legs spread to
// drop. We see its left flank and some of its back: the great bag of a tail in velvet with copper arrow-heads down it, the waist, the
// hard shield with the legs set round its rim, the raised head with its eyes in two rows, the two stout jaws and their fangs.
// Behind it a few torn strands of its sheet, and what the storm brought: a swallow, burnt and wrapped, and a wasp's dry coat.
// Bones as before: thread > abdomen > body > legs n1-4 f1-4, chelicera n/f, palp n/f; web > prey. Drawn facing right.
'use strict';
const H = require('./kit_hiveA');
const { E, INK, T, F3, fr, rnd, kk, clipDraw } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const VL = ['#a9a3bd', '#5f5a70', '#3a3746', '#24222c', '#111015'], CO = ['#f3c492', '#b97b4c', '#80512f', '#4c3020', '#221610'];

function venomSpider() {
  const K = H.kit(1004, 1100, [450, 1070], 1, 1.25), { f } = K, GY = 1070, P = (q, m, tt, x) => K.shell(q, m, tt || T.chit, x), TH = [414, 194];
  const LN = [[[546, 560], [572, 548], [700, 462], [812, 540], [874, 690]], [[548, 600], [576, 600], [722, 604], [800, 740], [824, 880]], [[474, 664], [454, 684], [344, 742], [304, 862], [342, 952]], [[444, 574], [420, 562], [292, 470], [312, 312], [406, 176]]];
  const LF = [[[532, 548], [556, 534], [664, 408], [778, 424], [852, 512]], [[546, 582], [572, 576], [712, 540], [812, 618], [860, 732]], [[460, 646], [438, 654], [292, 656], [218, 770], [232, 876]], [[440, 556], [416, 542], [324, 396], [352, 262], [408, 140]]];
  const CHN = [548, 706], CHF = [530, 700], PLN = [570, 676], PLF = [552, 664], AB0 = [414, 194], PD = [452, 512];
  f.joint('thread', [412, 0], null).joint('abdomen', AB0, 'thread').joint('body', PD, 'abdomen'); LN.forEach((J, i) => f.joint('leg_n' + (i + 1), J[0], 'body')); LF.forEach((J, i) => f.joint('leg_f' + (i + 1), J[0], 'body'));
  f.joint('chelicera_f', CHF, 'body').joint('chelicera_n', CHN, 'body').joint('palp_n', PLN, 'body').joint('palp_f', PLF, 'body').joint('web', [140, 200], null).joint('prey', [168, 372], 'web');
  H.shadow(K, 500, GY + 1, 250, 9);
  const silk = (q, w = 2.6, op = 0.95) => { f.line(q, w + 1.6, '#2a2733', { op: 0.55 * op }); f.line(q, w, '#d6d2de', { op }); };

  // ---- what is left of the sheet: strands from somewhere above, slack rungs between them, glue in beads, one side torn loose
  f.bone('web');
  { const A = [[30, 0], [58, 130], [96, 260], [128, 352]], B = [[214, 0], [204, 130], [188, 262], [168, 372]], C = [[118, 0], [124, 120], [134, 250], [148, 360]]; for (const q of [A, B, C]) silk(q, 2.8); const at = (q, u) => { const k = u * (q.length - 1), i = Math.min(q.length - 2, Math.floor(k)); return lerp(q[i], q[i + 1], k - i); };
    for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.095, a = at(A, u), c = at(C, u + 0.02), b = at(B, u + 0.01), sg = 9 + 12 * (1 - u); if (i !== 3 && i !== 6) silk([a, add(lerp(a, c, 0.5), [0, sg * 0.7]), c], 1.8, 0.85); if (i !== 2) silk([c, add(lerp(c, b, 0.5), [0, sg * 0.7]), b], 1.8, 0.85); }
    for (const [p, l] of [[at(A, 0.4), 60], [at(A, 0.7), 44], [at(C, 0.26), 50]]) { silk([p, add(p, [-4, l * 0.5]), add(p, [3, l])], 1.8, 0.8); f.flat(ell(add(p, [3, l]), 2.6, 3.4, 0, 6), '#e6e2ee'); }
    for (let i = 0; i < 26; i++) { const p = at([A, B, C][i % 3], f.r()); f.flat(ell(p, 2.4, 3, 0, 6), '#efecf6', { stroke: '#2a2733', sw: 0.8 }); }
    // the wasp's coat, sucked dry
    { const F = fr(at(B, 0.36), 0.9, 0.86); H.wing(K, F.one([0, -8]), 3.7, 46, -1, { far: true, tears: [[0.6, 0.14]] }); H.lapped(K, F3.rib(F([[-14, 0], [-26, 3], [-40, 5], [-52, 3]]), [3, 9, 9, 2.4], 8), [0, 0.32, 0.58, 0.8, 1], { dv: -1, t: T.chitF, band: () => T.venF, hair: 0, pits: 3 }); P(F([[14, -6], [6, -12], [-6, -12], [-15, -3], [-12, 7], [2, 10], [13, 5]]), [F.e(-1, -1, 14, 11)], T.chitF); P(F([[13, -7], [20, -9], [24, 0], [20, 9], [13, 6]]), [F.e(18, 0, 6, 9)], T.chitF); for (const [x, y] of [[4, 8], [-4, 9], [-10, 6]]) f.line(F([[x, y], [x + 5, y + 9], [x - 3, y + 14]]), 3, INK); } }
  // ---- the swallow: wound tight but for its head, a burnt wing and the fork of the tail
  f.bone('prey');
  { const G = fr([168, 470], 0.06, 1), BL = ['#aeb6cc', '#5d6a8c', '#3a4460', '#262c40', '#13151e']; silk([[168, 372], [167, 388]], 3.4); silk([[128, 352], [150, 372], [166, 388]], 2.2);
    for (const [l, w] of [[[[-6, -62], [-16, -92], [-30, -116]], 9], [[[6, -62], [14, -92], [24, -118]], 9]]) { const c = F3.rib(G(l), [w * 0.7, w * 0.6, 1], 6); P([...c.edge(0, 1, 1, 6), ...c.edge(1, 0, -1, 6)], [{ p: G(l), r: [w, w, 3], h: 0.7 }], BL, { iw: 1.6, ih: 3 }); }
    for (let i = 5; i >= 0; i--) { const a = 1.5 + i * 0.13, l = 104 - i * 9, r = G.one([-20, -24 + i * 6]), c = F3.rib([r, add(r, rot([l * 0.55, 6], a)), add(r, rot([l, 0], a))], [5, 7.5, 1.6], 6); P([...c.edge(0, 1, 1, 8), ...c.edge(1, 0, -1, 8)], [{ p: kk(0, 1, 4).map(u => c.at(u).p), r: kk(0, 1, 4).map(u => c.at(u).w + 1), h: 0.5 }], BL, { iw: 1.6, ih: 2.8, after: () => { f.line(c.edge(0.02, 0.97, 0, 6), 1.6, BL[0], { op: 0.7 }); f.flat(c.band(0.72, 1.1, 1.3, -1.3, 4), '#120e12', { op: 0.8 }); } }); }
    P(G([[-10, 52], [-20, 66], [-18, 84], [-6, 94], [10, 90], [18, 76], [12, 56]]), [G.e(0, 74, 19, 20)], BL, { after: () => { f.flat(G([[-14, 82], [0, 78], [14, 82], [6, 96], [-10, 94]]), '#8a4a34', { op: 0.95 }); } }); P(G([[-6, 90], [4, 90], [2, 104, 1], [-3, 106, 1]]), [G.m([[-1, 90], [0, 105]], [6, 2])], T.horn, { iw: 1.5, ih: 2.4, o: { hatch: 0 } }); f.flat(G([[6, 72], [12, 70], [14, 75], [8, 77]]), '#d8d4dc', { stroke: INK, sw: 1.4 });
    const b = [[-4, -78], [-20, -62], [-32, -26], [-32, 14], [-22, 46], [-6, 62], [12, 60], [27, 38], [32, 4], [27, -36], [14, -66]], W = ['#fbf9ff', '#cfcadb', '#a29bb2', '#6d6680', '#393446']; K.solid(G(b), [G.m([[0, -60], [0, -10], [0, 40]], [20, 33, 26], 0.9)], W, { iw: 1.8, ih: 3.8, after: () => { for (let i = 0; i < 17; i++) { const y = -74 + i * 8.2, k = i % 2 ? 1 : -1; f.stroke(G([[-38, y - 8 * k], [0, y + 6], [38, y + 9 * k]]), 2.6, W[3], { op: 0.85 }); f.stroke(G([[-38, y - 8 * k - 3], [0, y + 3], [38, y + 9 * k - 3]]), 1.8, '#ffffff', { op: 0.8 }); } f.flat(G([[6, -30], [20, -22], [16, -6], [24, 8], [10, 16], [2, 2], [8, -10]]), '#1a1418', { op: 0.85 }); f.stroke(G([[12, -24], [12, -4], [14, 10]]), 4, '#5b6684', { op: 0.8 }); } }); K.burn(G.one([14, -20]), 1.9, 60, 3, 1); for (const q of [[-30, 20], [29, -20], [-24, -48]]) { const p = G.one(q); silk([p, add(p, [q[0] * 0.4, 12]), add(p, [q[0] * 0.3, 30])], 1.5, 0.8); } }

  // ---- far legs
  const WN = [50, 50, 48, 50]; [3, 2, 0, 1].forEach(i => { f.bone('leg_f' + (i + 1)); H.spiderLeg(K, LF[i], WN[i] * 0.86, { t: T.chitF, bk: T.copF, bend: i < 2 ? 8 : -8 }); });
  f.bone('palp_f'); H.spiderLeg(K, [PLF, add(PLF, [12, 4]), add(PLF, [54, 10]), add(PLF, [70, 48]), add(PLF, [66, 78])], 26, { t: T.chitF });

  // ---- the line: three threads laid together, off the spinners
  f.bone('thread'); silk([[411, 0], [413, 60], [414, 130], TH], 5); f.line([[409.6, 0], [412, 60], [412.6, 130], TH], 1.3, '#ffffff', { op: 0.9 });

  // ---- the tail: a deep bag, heavier toward its lower end, velvet with short pile; the spinners at its tip
  f.bone('abdomen');
  { for (const [x, y, a] of [[-12, 8, 1.9], [12, 10, 1.25], [0, 4, 1.57]]) { const p = add(TH, [x, y + 14]); H.len_(K, p, add(p, rot([-28, 0], a)), [9, 9, 7.6, 6, 4], VL, { hatch: 0 }); }
    const o = [[414, 206], [446, 214], [486, 244], [518, 296], [532, 356], [526, 420], [502, 474], [468, 506], [436, 510], [398, 492], [362, 450], [342, 392], [340, 330], [354, 270], [382, 222]], ax = [[416, 232], [436, 320], [446, 400], [452, 470]], M = [{ p: ax, r: [40, 84, 96, 58], h: 0.95 }], C = F3.rib([[404, 226], [402, 300], [414, 390], [438, 480]], [1, 1, 1, 1], 8);
    const lam = K.solid(o, M, VL, { ih: 5.4, o: { hl: 24, th: [0.97, 0.8, 0.47, 0.18] }, after: () => {
      // arrow-heads in copper down the middle of its back, broader toward the waist; two pairs of dents where the muscles hold
      for (let i = 0; i < 6; i++) { const u = 0.14 + i * 0.145, z = C.at(u), w = [20, 30, 40, 46, 42, 30][i], n = mul(z.n, z.n[0] > 0 ? 1 : -1), at = (x, y) => add(add(z.p, mul(n, x * w * (x > 0 ? 1.15 : 0.62))), mul(z.d, -y)); const q = [at(0, 20), at(0.5, 8), [...at(1.05, -12), 1], at(0.62, -8), at(0.24, 2), at(0, 6), at(-0.24, 2), at(-0.62, -8), [...at(-1.05, -12), 1], at(-0.5, 8)]; K.tones(q, M, CO); f.line([...q, q[0]].map(p => p.slice(0, 2)), 1.6, INK, { op: 0.7 }); }
      for (const [x, y] of [[372, 320], [458, 310], [384, 400], [482, 392]]) { f.stroke([[x - 9, y - 4], [x, y + 2], [x + 9, y - 1]], 7, VL[4], { op: 0.85 }); f.stroke([[x - 8, y + 3], [x + 1, y + 8], [x + 9, y + 5]], 3, VL[0], { op: 0.6 }); }
      f.stroke([[500, 280], [516, 340], [512, 404]], 14, '#d5cfe8', { op: 0.35 }); } });
    K.pelt(o, p => norm([(p[0] - 436) * 0.006, -1]), lam, VL, { len: 13, gap: 8.4, w: 2.4, skip: p => f.r() < 0.35 });
    K.fringe([[414, 206], [446, 214], [486, 244], [518, 296], [532, 356], [526, 420], [502, 474], [468, 506]], { len: 15, side: 1, gap: 2.8, lean: -0.5, clump: 5, col: ['#121018', '#24222c', '#24222c', '#8e87a4'] }); K.fringe([[414, 206], [382, 222], [354, 270], [340, 330], [342, 392], [362, 450], [398, 492], [436, 510]], { len: 15, side: -1, gap: 2.8, lean: 0.5, clump: 5, col: ['#121018', '#24222c', '#3a3746'] });
    clipDraw(f, o, () => K.burn([398, 226], 1.95, 250, 4.6, 2));
    for (const [x, y, r] of [[352, 418, 8], [366, 440, 15], [384, 458, 10], [388, 440, 6], [374, 462, 7]]) P([[-1, 0.2], [-0.7, -0.75], [0.1, -1], [0.95, -0.4], [0.9, 0.6], [-0.1, 0.95]].map(q => add([x, y], mul(q, r))), [{ c: [x, y], rx: r * 1.05, ry: r, h: r }], T.ven, { iw: 1.5, ih: 2.6, o: { hatch: 0 } }); }

  // ---- the waist and the shield
  f.bone('body');
  H.len_(K, [448, 498], [462, 536], [17, 15, 14, 16, 20], T.chitF, { hatch: 0 });
  { // the breast-plate and hips show past the shield on the belly side
    P([[480, 520], [532, 530], [572, 572], [584, 622], [566, 664], [520, 690], [476, 640]], [{ c: [528, 606], rx: 62, ry: 90, h: 34 }], T.chitF, { ih: 4 });
  [2, 3, 1, 0].forEach(i => { f.bone('leg_n' + (i + 1)); H.spiderLeg(K, LN[i], WN[i], { t: T.chit, bk: T.cop, bend: i < 2 ? 9 : -9 }); });
    f.bone('body');
    const o = [[452, 522], [490, 518], [524, 536], [546, 572], [552, 616], [556, 656], [548, 694], [528, 708], [502, 700], [482, 672], [452, 648], [426, 612], [420, 572], [430, 540]], M = [{ p: [[474, 566], [500, 630], [526, 684]], r: [58, 56, 34], h: 0.8 }, { c: [518, 662], rx: 40, ry: 44, h: 46 }];
    const lam = P(o, M, T.chit, { ih: 5, after: () => { for (const [x, y] of [[424, 566], [430, 612], [456, 650], [540, 560], [552, 604]]) { f.stroke([[482, 588], lerp([482, 588], [x, y], 0.5), [x, y]], 7, T.chit[4], { op: 0.7 }); f.stroke([[485, 592], add(lerp([482, 588], [x, y], 0.5), [2, 5]), add([x, y], [2, 6])], 2.6, T.chit[0], { op: 0.5 }); } f.stroke([[478, 572], [482, 588], [490, 604]], 9, T.chit[4], { op: 0.9 }); f.stroke([[452, 640], [482, 636], [510, 622], [548, 612]], 6, T.chit[4], { op: 0.7 }); f.stroke([[504, 536], [530, 562], [538, 600]], 9, '#f3f0ff', { op: 0.4 }); f.stroke([[520, 640], [542, 664], [544, 690]], 7, '#f3f0ff', { op: 0.45 }); } });
    K.pelt(o, p => norm([0.35, 1]), lam, T.chit, { len: 10, gap: 11, w: 2, skip: () => f.r() < 0.5 }); clipDraw(f, o, () => K.burn([462, 534], 1.1, 150, 4, 2));
    K.fringe([[430, 540], [420, 572], [426, 612], [452, 648], [482, 672]], { len: 13, side: -1, gap: 3.4, lean: 0.4 }); }
  // eyes: eight, black and wet, the front pair the largest
  // ---- jaws, hanging from the front of the head; fangs hinged under them
  const jaw = (bn, c, t, k) => { f.bone(bn); const F = fr(c, 0.0, k), P2 = (q, m, tt, x) => K.shell(F(q), m, tt, x), fg = F3.rib(F([[14, 84], [28, 108], [30, 136], [16, 164]]), [10 * k, 9 * k, 6 * k, 1], 8); const o = [...fg.edge(0, 1, 1, 12), ...fg.edge(1, 0, -1, 12)]; P(o, [{ p: kk(0, 1, 6).map(u => fg.at(u).p), r: kk(0, 1, 6).map(u => fg.at(u).w + 1), h: 1 }], ['#d3a07e', '#6f3f33', '#46282a', '#29191e', '#110c10'], { ih: 3.4, after: () => f.stroke(fg.edge(0.1, 0.9, 0.3, 8), 3, '#ffe6cf', { op: 0.85 }) });
    P2([[-22, -14], [4, -20], [26, -10], [38, 18], [40, 52], [32, 80], [16, 94], [2, 90], [-10, 66], [-20, 34], [-27, 6]], [F.m([[2, -6], [10, 34], [18, 76]], [27, 29, 18])], t, { ih: 4.6, after: () => { f.stroke(F([[20, 4], [28, 34], [26, 64]]), 9 * k, '#f3f0ff', { op: 0.5 }); f.stroke(F([[-12, 10], [-4, 44], [8, 76]]), 5, t[4], { op: 0.6 }); for (let i = 0; i < 50; i++) { const p = F.one([rnd(f, -18, 34), rnd(f, -8, 80)]); f.stroke([p, add(p, [1, 7]), add(p, [3, 13])], 2, f.r() < 0.6 ? t[4] : t[1], { op: 0.8 }); } } });
    for (let i = 0; i < 4; i++) { const p = F.one([4 + i * 8, 90 - i * 3]); f.flat([add(p, [-4, -3]), [...add(p, [0, 10]), 1], add(p, [4, -3])], '#1a141a', { stroke: INK, sw: 1.3 }); } K.fringe(F([[40, 40], [36, 74], [22, 92]]), { len: 12, side: -1, gap: 3, clump: 4 }); K.fringe(F([[-27, 6], [-18, 40], [-6, 70]]), { len: 10, side: 1, gap: 4, clump: 4 }); return fg.at(1).p; };
  jaw('chelicera_f', add(CHF, [12, 2]), T.chitF, 0.94); const ft = jaw('chelicera_n', CHN, T.chit, 1); H.venom(K, ft, 6.4, 22);
  f.bone('body');
  for (const [x, y, r] of [[556, 664, 6], [560, 682, 7.4], [548, 672, 5.6], [534, 660, 6.6], [545, 691, 10], [527, 694, 9], [519, 668, 6]]) { const p = [x, y]; f.flat(ell(add(p, [-0.5, 1.5]), r * 1.25, r * 1.2, 0, 10), T.chit[4]); f.flat(ell(p, r, r, 0, 10), '#0b0910', { stroke: INK, sw: 1.2 }); f.stroke([add(p, [-r * 0.6, r * 0.45]), add(p, [0, r * 0.72]), add(p, [r * 0.6, r * 0.4])], r * 0.34, '#7f9a4a', { op: 0.9 }); f.flat(ell(add(p, [r * 0.34, -r * 0.36]), r * 0.32, r * 0.25, 0, 6), '#ffffff'); }
  for (let i = 0; i < 16; i++) { const p = [rnd(f, 512, 560), rnd(f, 646, 662)]; f.stroke([p, add(p, [4, 9]), add(p, [10, 17])], 2.2, i % 3 ? INK : '#8e87a4'); }

  f.bone('palp_n'); H.spiderLeg(K, [PLN, add(PLN, [14, 2]), add(PLN, [62, 14]), add(PLN, [76, 58]), add(PLN, [68, 94])], 31, { t: T.chit, bk: T.cop });
  return f;
}
module.exports = { venomSpider, heroes: [{ key: 'venom_spider', name: 'Venom Spider', tier: 'large', w: 900, h: 1100, flip: true, build: venomSpider }] };
