// World X, the Galvanic Beetle, redrawn 2026-12-23. "It stores lightning in its shell." A rhinoceros beetle the size of a calf, low and
// broad, side on and a little from above so that both wing cases show with the seam between them. Everything in it is a plate: the scoop of
// a head with the long horn, the great smooth hood of the chest with its own short horn leaning to meet it, the little three-cornered
// shield, then the two domed cases, grooved lengthwise, lapping over a ringed belly fringed with rust-red hair. The strike came in at the
// horn: its tip is glass, the fern has run back over hood and cases, and the seam down its back has run and set in beads of copper,
// so it will never fly again. Venom has rotted one groove through. Bones as before: body > head, leg_n1..3, leg_f1..3. Drawn facing right.
'use strict';
const H = require('./kit_hiveA');
const { E, INK, T, F3, fr, rnd, kk, clipDraw, spline, arcLen, at } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;

function galvanicBeetle() {
  const K = H.kit(1006, 1100, [300, 1070], 0.92, 1.35), { f } = K, GY = 1070, t = T.cop, P = (q, m, tt, x) => K.shell(q, m, tt || t, x), HAIR = ['#7a4a2c', '#a8683c', '#54301f', '#c98a54'];
  const LN = [[[690, 936], [706, 962], [792, 950], [820, 1024], [876, 1064]], [[560, 958], [574, 984], [664, 950], [690, 1036], [744, 1066]], [[420, 966], [400, 990], [310, 950], [274, 1032], [206, 1066]]];
  const LF = [[[722, 916], [742, 934], [826, 880], [868, 986], [914, 1050]], [[590, 936], [612, 952], [708, 908], [752, 1016], [800, 1052]], [[380, 944], [352, 958], [252, 912], [212, 1010], [150, 1050]]];
  f.joint('body', [450, 900], null).joint('head', [740, 896], 'body'); LN.forEach((J, i) => f.joint('leg_n' + (i + 1), J[0], 'body')); LF.forEach((J, i) => f.joint('leg_f' + (i + 1), J[0], 'body'));
  H.shadow(K, 500, GY + 1, 390, 13);
  LF.forEach((J, i) => { f.bone('leg_f' + (i + 1)); H.leg(K, J, 36, { t: T.copF, hair: 8, spines: 3, ss: i ? 1 : -1, tw: 1.1 }); });

  // ================ the head and its horn
  f.bone('head');
  { const hn = F3.rib([[788, 884], [828, 868], [866, 818], [878, 736], [854, 656], [812, 602]], [27, 28, 25, 19, 13, 4], 10);
    // jaws and beard under it
    P([[812, 936], [848, 936], [872, 948], [878, 962], [854, 964], [822, 958]], [{ c: [842, 948], rx: 36, ry: 15, h: 12 }], T.horn, { ih: 3 }); K.fringe([[778, 954], [808, 962], [842, 964], [868, 962]], { len: 20, side: -1, gap: 3.4, col: HAIR, clump: 6 });
    // feeler: elbowed, ending in a fan of leaves
    H.feeler(K, [[812, 928], [848, 968], [868, 982], [886, 984]], 12, { t, n: 5 }); for (let i = 0; i < 4; i++) { const a = -0.55 + i * 0.32, q = fr([886, 983], a, 1); K.solid(q([[0, -3], [14, -5], [27, -4], [31, 1], [26, 5], [10, 4]]), [q.m([[0, 0], [28, 0]], [4, 5])], t, { iw: 1.3, ih: 2.2, o: { hatch: 0 } }); }
    // the scoop: a flat shovel with a raised rim
    P([[740, 872], [772, 862], [812, 872], [848, 896], [874, 922], [882, 936], [862, 944], [818, 942], [772, 946], [742, 936]], [{ c: [798, 908], rx: 86, ry: 44, h: 32, a: 0.3 }], t, { ih: 4.4, after: () => { f.stroke([[806, 882], [842, 902], [872, 930]], 7, '#ffe2c4', { op: 0.55 }); f.stroke([[764, 926], [818, 932], [868, 936]], 6, t[4], { op: 0.7 }); } });
    // the horn: one long curve, ridged at the root, forked by the strike, its end run to glass
    const o = [...hn.edge(0, 0.97, -1, 26), [...add(hn.at(1).p, mul(hn.at(1).d, 8)), 1], ...hn.edge(0.97, 0, 1, 26)], us = kk(0, 1, 10); K.shell(o, [{ p: us.map(u => hn.at(u).p), r: us.map(u => hn.at(u).w + 1), h: 1 }], t, { ih: 4.6, after: () => { for (let i = 0; i < 9; i++) { const u = 0.06 + i * 0.05; f.stroke([hn.on(u, -1), hn.on(u + 0.02, -0.2), hn.on(u, 0.9)], 4.4 - i * 0.25, t[4], { op: 0.7 }); f.stroke([hn.on(u + 0.016, -0.8), hn.on(u + 0.034, -0.2), hn.on(u + 0.02, 0.4)], 2.6, t[0], { op: 0.55 }); }
      f.flat(hn.band(0.78, 1.04, 1.4, -1.4, 10), '#1a1420', { op: 0.8 }); f.stroke(hn.edge(0.8, 0.97, -0.3, 6), 4, '#e9e2fb', { op: 0.85 }); f.stroke(hn.edge(0.76, 0.93, 0.4, 6), 2.6, H.V.m, { op: 0.8 }); K.wear(() => hn.on(rnd(f, 0, 0.75), rnd(f, -0.8, 0.8)), 50, t); } });
    clipDraw(f, hn.band(0, 1, 0.94, -0.94, 26), () => K.burn(hn.on(0.8, 0), Math.atan2(-hn.at(0.7).d[1], -hn.at(0.7).d[0]), 210, 4.4, 2)); f.stroke([hn.on(0.96, 0.9), hn.on(0.88, 1.25), hn.on(0.8, 1.2)], 9, INK); f.stroke([hn.on(0.95, 1), hn.on(0.88, 1.2), hn.on(0.81, 1.15)], 5, '#6a5c8c'); f.stroke([hn.on(0.93, 1.2), hn.on(0.87, 1.4)], 2.2, '#f3eeff');
    // the eye, low on the side of the head behind the horn's foot, a ridge of the scoop running across it
    { const q = fr([800, 925], 0.12, 1); H.eye(K, q([[-17, -3], [-9, -13], [6, -13], [17, -5], [15, 7], [2, 13], [-12, 10]]), [q.e(0, 0, 18, 14, 0, 14)], q, { gap: 4, t: ['#fffaf0', '#e0b98c', '#96603f', '#4a2a28', '#160e12'] }); f.line(q([[-18, -2], [-11, 9], [2, 14], [14, 8], [18, -3]]), 2.4, t[1] || '#a07a60', { op: 0.9 }); { const e5 = q([[-9, -6], [-5, -8.4], [-1, -7], [-4, -3.6]]); f.flat(e5, '#fffaf0'); } P(q([[-26, -8], [-10, -21], [10, -21], [26, -10], [40, 3], [24, -3], [8, -12], [-8, -12]]), [q.m([[-22, -6], [0, -13], [30, 0]], [6, 7, 5])], t, { iw: 1.5, ih: 3, o: { hatch: 0 } }); }
    for (const [u, v] of [[0.42, 0.9], [0.5, 0.95], [0.3, 0.9]]) f.flat([hn.on(u - 0.02, v * 0.9), hn.on(u + 0.02, v + 0.45), hn.on(u + 0.035, v * 0.85)], t[3], { stroke: INK, sw: 1.8 }); }

  // ================ under the shell: the ringed belly, then the breast between the legs, hair standing out of every joint
  f.bone('body');
  P([[150, 926], [128, 948], [140, 974], [190, 990], [300, 1002], [440, 1004], [600, 992], [706, 966], [730, 930], [560, 900], [300, 900]], [{ p: [[150, 950], [300, 948], [560, 944], [716, 934]], r: [34, 58, 58, 40], h: 1 }], T.copF, { ih: 4.4, after: () => { for (let i = 0; i < 6; i++) { const x = 176 + i * 40, q = [[x, 940], [x + 8, 970], [x + 2, 1006]]; f.stroke(q.map(p => add(p, [5, 0])), 7, T.copF[4], { op: 0.8 }); f.line(q, 2, INK); f.line(q.map(p => add(p, [-3, 0])), 1.8, T.copF[0], { op: 0.7 }); } for (const x of [470, 610]) { f.stroke([[x, 940], [x - 10, 975], [x + 6, 1008]], 5, T.copF[4], { op: 0.9 }); } } });
  K.fringe([[150, 978], [230, 994], [330, 1002], [440, 1005], [560, 997], [680, 975]], { len: 19, side: -1, gap: 3.6, col: HAIR, clump: 7 });

  // the near legs come out from under the shell's edge
  LN.forEach((J, i) => { f.bone('leg_n' + (i + 1)); H.leg(K, J, 46, { t, hair: 9, spines: i ? 4 : 5, ss: i === 2 ? 1 : -1, tw: 1.15, spurs: 1 }); });
  // the hind knee, welded
  f.bone('leg_n3'); { const p = LN[2][2]; K.solid([add(p, [-26, 2]), add(p, [-20, -13]), add(p, [-6, -12]), add(p, [4, -22]), add(p, [20, -14]), add(p, [19, 0]), add(p, [27, 12]), add(p, [12, 22]), add(p, [0, 15]), add(p, [-14, 21])], [{ c: add(p, [-8, 2]), rx: 18, ry: 16, h: 13 }, { c: add(p, [9, -4]), rx: 16, ry: 18, h: 14 }, { c: add(p, [13, 9]), rx: 14, ry: 12, h: 11 }], ['#ffe0b4', '#d59a63', '#9a6239', '#5a3722', '#2a1911'], { iw: 1.8, ih: 3.4, o: { hatch: 0 } }); K.burn(add(p, [-4, 8]), 2.0, 40, 3, 0); }
  f.bone('body');

  // ================ the wing cases. Far one behind, its edge just over the seam; the near one a dome from seam to rim
  const top = spline([[560, 762], [500, 726], [420, 706], [330, 706], [240, 728], [170, 776], [122, 846], [104, 910]], 5), low = spline([[590, 932], [520, 952], [430, 962], [330, 962], [240, 952], [170, 938], [124, 922], [104, 910]], 5);
  P([[560, 764], [540, 728], [470, 690], [390, 680], [300, 686], [220, 712], [160, 756], [132, 800], [150, 806], [240, 742], [330, 716], [420, 716], [500, 736]], [{ p: [[560, 780], [420, 740], [300, 745], [150, 850]], r: [56, 64, 64, 60], h: 0.9 }], T.copF, { ih: 4 });
  const el = [[584, 790], [564, 764], [530, 744], [500, 727], [420, 707], [330, 706], [240, 728], [170, 776], [124, 842], [98, 900], [100, 916, 1], [124, 930], [176, 948], [240, 958], [330, 968], [430, 968], [520, 958], [588, 936], [604, 890], [602, 836]];
  const TS = arcLen(top), BS = arcLen(low), Et = (u, v) => { const a = at(top, TS, u * TS[TS.length - 1]).p, b = at(low, BS, u * BS[BS.length - 1]).p, w = Math.sin(v * Math.PI / 2) * 0.35 + v * 0.65; return add(lerp(a, b, w), [0, 0]); };
  P(el, [{ p: [[560, 862], [440, 850], [310, 852], [190, 878]], r: [104, 122, 122, 84], h: 0.86 }], t, { ih: 5.4, o: { hop: 0.3, hl: 30, th: [0.965, 0.8, 0.5, 0.2] }, after: () => {
    // the grooves: eight, each a dark line with a lit lip and a row of pits, bending in to the point of the shell
    for (let j = 1; j < 9; j++) { const v = j / 9, L1 = kk(0.0, 0.94, 22).map(u => Et(u, v)); f.line(L1, 2.8, t[4], { op: 0.8 }); f.line(L1.map(p => add(p, [0.8, 3.2])), 1.7, j < 6 ? t[0] : t[1], { op: j < 5 ? 0.6 : 0.4 }); for (let i = 1; i < 46; i++) { const p = Et(i / 48, v - 0.012); f.flat(ell(p, 2.3, 1.7, 0.1, 6), t[4], { op: 0.75 }); } }
    // a long light over the shoulder of the dome, broken by each groove; the callus at its front corner
    for (let j = 1; j < 4; j++) f.stroke(kk(0.1 + j * 0.03, 0.42 - j * 0.03, 6).map(u => Et(u, (j + 0.45) / 9)), 8 - j, '#fff0dd', { op: 0.75 }); f.stroke(kk(0.56, 0.7, 5).map(u => Et(u, 0.17)), 6, '#fff0dd', { op: 0.55 });
    f.flat([Et(0.0, 0.3), Et(0.07, 0.28), Et(0.1, 0.42), Et(0.06, 0.54), Et(0.0, 0.52)], t[1], { op: 0.55 }); f.stroke([Et(0.02, 0.32), Et(0.07, 0.33), Et(0.085, 0.42)], 5, '#fff0dd', { op: 0.7 }); f.stroke([Et(0.1, 0.44), Et(0.07, 0.56), Et(0.01, 0.56)], 5, t[4], { op: 0.6 });
    // dents and old scars
    for (const [u, v, l] of [[0.42, 0.52, 34], [0.24, 0.7, 26], [0.66, 0.4, 24]]) { const p = Et(u, v); f.stroke([add(p, [-l, 4]), add(p, [0, -7]), add(p, [l, 0])], 9, t[4], { op: 0.55 }); f.stroke([add(p, [-l * 0.8, 9]), add(p, [0, 3]), add(p, [l * 0.8, 7])], 3.4, t[0], { op: 0.6 }); }
    f.scratches(Et(0.3, 0.6), 80, 14, '#e8c6a4', 1.4, 0.2); f.scratches(Et(0.6, 0.55), 60, 10, '#e8c6a4', 1.3, 0.3);
    f.stroke(kk(0.05, 0.9, 12).map(u => Et(u, 0.95)), 7, '#9a86a8', { op: 0.4 }); } });
  // its thickness: the rolled rim along the lower edge
  { const a = kk(0.0, 1, 22).map(u => add(Et(u, 1), [0, 2])), b = a.map((p, i) => add(p, [0, 15 - i * 0.35])); P([...a, ...b.slice().reverse()], [{ p: a.map(p => add(p, [0, 6])), r: a.map(() => 10), h: 1 }], T.copF, { iw: 1.6, ih: 3.4, o: { hatch: 0 } }); f.stroke(a.slice(1, 14).map(p => add(p, [0, 5])), 3.4, t[0], { op: 0.6 }); K.fringe(b.filter((_, i) => i % 2 === 0).reverse(), { len: 11, side: 1, gap: 7, col: HAIR, clump: 3 }); }
  // the rotten groove: the shell eaten through along it, ragged, green in the depth, two threads of growth out of it
  { const v = 0.6, q = []; for (let i = 0; i <= 14; i++) { const e = Math.sin(i / 14 * Math.PI); q.push(Et(0.48 + i * 0.017, v - 0.004 - e * rnd(f, 0.02, 0.055))); } for (let i = 14; i >= 0; i--) { const e = Math.sin(i / 14 * Math.PI); q.push(Et(0.48 + i * 0.017, v + 0.004 + e * rnd(f, 0.02, 0.075))); } f.flat(q.map((p, i) => add(p, i < 15 ? [0, -5] : [0, 6])), T.ven[3], { op: 0.8 }); f.flat(q, '#120d0c', { stroke: INK, sw: 2 }); clipDraw(f, q, () => { f.stroke([Et(0.5, v + 0.05), Et(0.6, v + 0.08), Et(0.7, v + 0.04)], 12, T.ven[3]); f.stroke([Et(0.54, v + 0.05), Et(0.62, v + 0.075), Et(0.68, v + 0.05)], 5, T.ven[2], { op: 0.8 }); }); for (const [x, y] of [[0.47, 0.02], [0.73, -0.02], [0.75, 0.03]]) { const p = Et(x, v + y); f.flat([add(p, [-9, 0]), add(p, [-2, -4]), add(p, [10, 0]), add(p, [0, 4])], '#1c1712', { op: 0.9 }); }
    for (const [u, l, dx] of [[0.55, 58, -20], [0.6, 40, 8], [0.64, 72, -34]]) { const p = Et(u, v + 0.01), e = add(p, [dx, -l]), S = F3.rib([p, add(p, [dx * 0.1, -l * 0.55]), e], [3.6, 2.8, 2.4], 6); K.solid([...S.edge(0, 1, 1, 8), ...S.edge(1, 0, -1, 8)], [{ p: [p, e], r: [4, 3], h: 1 }], T.ven, { iw: 1.4, ih: 2.4, o: { hatch: 0 } }); K.solid([add(e, [-6, 6]), add(e, [-7, -5]), add(e, [-1, -15]), add(e, [6, -7]), add(e, [6, 5])], [{ c: add(e, [0, -4]), rx: 8, ry: 12, h: 8 }], T.ven, { iw: 1.4, ih: 2.6, o: { hatch: 0 } }); } }
  // the seam: copper that ran and set, in beads, from the shield to the shell's end
  { const N = 46, A = [], B = [], W = []; let h = 6; for (let i = 0; i <= N; i++) { const u = 0.01 + 0.95 * i / N, p = Et(u, 0), d = norm(sub(Et(Math.min(1, u + 0.01), 0), Et(Math.max(0, u - 0.01), 0))), n = [d[1], -d[0]]; h += rnd(f, -3.4, 3.4); h = Math.max(2.5, Math.min(11, h)); if (f.r() < 0.12) h = f.r() < 0.5 ? 2.5 : 13; const e = Math.min(1, i / 2, (N - i) / 4); A.push(add(p, mul(n, h * e))); B.push(add(p, mul(n, -3 - rnd(f, 0, 5) * e))); W.push(p); }
    K.solid([...A, ...B.reverse()], [{ p: W.filter((_, i) => i % 3 === 0), r: W.filter((_, i) => i % 3 === 0).map(() => 10), h: 1 }], ['#f8d3a4', '#b9804f', '#7f5033', '#49301f', '#21150f'], { iw: 1.8, ih: 3.4, o: { hatch: 0 }, after: () => { for (let i = 2; i < N - 4; i += 3) if (f.r() < 0.75) f.stroke([add(A[i], [0, 4]), add(A[i + 1], [0, 3.4]), add(A[i + 2], [0, 4])], 2.6, '#fff0d4', { op: 0.85 }); } });
    for (const [u0, l] of [[0.22, 0.1], [0.46, 0.16], [0.74, 0.1]]) { const L1 = [Et(u0, 0.01), Et(u0 + 0.008, l * 0.6), Et(u0 + 0.004, l)]; f.stroke(L1, 12, INK); f.stroke(L1, 8, '#b9794a'); f.stroke(L1.map(p => add(p, [1.4, 0])), 2.6, '#ffe0b4', { op: 0.9 }); f.flat(ell(L1[2], 4.6, 6.4, 0, 8), '#b9794a', { stroke: INK, sw: 1.6 }); } }
  clipDraw(f, el, () => { K.burn(Et(0.02, 0.2), 2.95, 330, 5, 2); K.burn(Et(0.62, 0.3), 2.5, 120, 3.4, 1); });

  // ================ the hood of the chest, over the front of the cases; hair packed in the joint
  K.fringe([[602, 776], [614, 830], [614, 890], [596, 940]], { len: 22, side: -1, gap: 3, col: HAIR, clump: 7 });
  { const pr = [[594, 786], [612, 744], [648, 718], [690, 716], [726, 738], [752, 782], [766, 840], [766, 888], [752, 924], [716, 950], [660, 962], [612, 954], [594, 928], [604, 880], [606, 830]];
    // its horn first: it leans forward to meet the other
    { const h2 = F3.rib([[660, 746], [688, 700], [722, 660], [764, 640]], [30, 22, 14, 4], 8), o = [...h2.edge(0, 0.96, 1, 14), [...add(h2.at(1).p, mul(h2.at(1).d, 6)), 1], ...h2.edge(0.96, 0, -1, 14)]; P(o, [{ p: kk(0, 1, 6).map(u => h2.at(u).p), r: kk(0, 1, 6).map(u => h2.at(u).w + 1), h: 1 }], t, { ih: 4.4, after: () => { f.stroke(h2.edge(0.2, 0.8, 0.4, 8), 4, '#fff0dd', { op: 0.7 }); f.flat(h2.band(0.84, 1.05, 1.3, -1.3, 6), '#1a1014', { op: 0.7 }); for (let i = 0; i < 4; i++) f.stroke([h2.on(0.1 + i * 0.08, 1), h2.on(0.13 + i * 0.08, 0), h2.on(0.1 + i * 0.08, -1)], 3.4, t[4], { op: 0.6 }); } }); }
    P(pr, [{ c: [686, 842], rx: 98, ry: 128, h: 84 }, { c: [662, 766], rx: 54, ry: 40, h: 60 }], t, { ih: 5.6, o: { hop: 0.3, hl: 26, th: [0.965, 0.8, 0.5, 0.2] }, after: () => {
      f.stroke([[664, 744], [712, 750], [742, 790], [754, 838]], 15, '#fff0dd', { op: 0.6 }); f.stroke([[648, 760], [690, 768], [716, 796]], 7, '#fff0dd', { op: 0.55 });
      f.stroke([[628, 900], [672, 916], [730, 910]], 14, t[4], { op: 0.6 }); f.stroke([[634, 912], [676, 928], [728, 922]], 4, t[1], { op: 0.7 });   // the fold along its side
      f.stroke([[616, 758], [622, 830], [620, 890], [608, 938]], 7, t[4], { op: 0.75 }); f.stroke([[626, 760], [632, 830], [630, 890], [618, 940]], 3.4, t[0], { op: 0.65 });   // the bead along its rear edge
      for (const l of [[[700, 800], [722, 830], [718, 866]], [[650, 860], [664, 880], [690, 886]]]) { f.stroke(l, 6, t[4], { op: 0.55 }); f.stroke(l.map(p => add(p, [4, 3])), 2.4, t[0], { op: 0.6 }); }
      K.wear(() => [rnd(f, 610, 770), rnd(f, 740, 950)], 170, t); f.scratches([680, 850], 70, 12, '#e8c6a4', 1.4, 0.5); f.stroke([[640, 948], [710, 940], [756, 908]], 5, '#9a86a8', { op: 0.5 }); } });
    clipDraw(f, pr, () => K.burn([766, 856], 3.45, 190, 4.6, 2)); }
  // the little shield between the cases
  P([[600, 768], [576, 760], [552, 772], [566, 790], [592, 798]], [{ c: [580, 778], rx: 28, ry: 20, h: 14 }], t, { iw: 1.6, ih: 3.4, o: { hatch: 0 } });
  // blisters where the venom sits, along the rim, no two alike
  for (const [x, y, r] of [[196, 948, 9], [214, 954, 12], [236, 958, 7], [178, 942, 6], [402, 966, 8], [418, 968, 11]]) { K.solid([[x - r, y + r * 0.3], [x - r * 0.7, y - r * 0.7], [x + r * 0.1, y - r], [x + r, y - r * 0.3], [x + r * 0.8, y + r * 0.7], [x - r * 0.2, y + r * 0.9]], [{ c: [x, y], rx: r * 1.05, ry: r, h: r }], T.ven, { iw: 1.4, ih: 2.4, o: { hatch: 0 } }); }

  return f;
}
module.exports = { galvanicBeetle, heroes: [{ key: 'galvanic_beetle', name: 'Galvanic Beetle', tier: 'large', w: 900, h: 1100, flip: true, build: galvanicBeetle }] };
