// World X, the Brood Mother, redrawn 2026-12-23. "The spiders' queen. Her back crawls with young." A wolf-spider as broad as a cart, low on
// eight planted legs, side on and seen a little from above, jaws toward the company. Her tail is a great sagging bag, and its whole back
// is young: some hundreds, each a spider with its own legs, piled two and three deep and holding on by her hair, so that what one sees is
// a crust of small bodies with green on them; stragglers run down her legs, over her shield, along the ground. Behind and below hang the
// egg bags she drags with her, lashed on with silk; one has torn, and they are coming out.
// Bones as before: body > abdomen > brood, eggs; legs n1-4 f1-4; chelicera n/f, palp n/f. Drawn facing right.
'use strict';
const H = require('./kit_hiveA');
const { E, INK, T, F3, fr, rnd, kk, clipDraw } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const VL = ['#a49eb6', '#59546a', '#353240', '#211f28', '#100f14'], VG = ['#cfd694', '#8b9a4c', '#5b6a34', '#374420', '#1a2112'];

// one of the young: c its place, a its heading, s its length. lod 0: a few strokes, 1: a body with joints and a light on it
function young(f, c, a, s, o = {}) {
  const F = (x, y) => add(c, rot([x * s, y * s], a)), col = o.col || '#3b3748', lit = o.lit || '#8f89a6', w = Math.max(1.1, s * 0.09), ink = '#131118';
  for (let i = 0; i < 4; i++) for (const m of [-1, 1]) { const b = [0.75, 0.25, -0.3, -0.85][i] + rnd(f, -0.15, 0.15), k = F(0.16 + Math.sin(b) * 0.42, m * (0.3 + 0.14 * f.r())), e = F(0.16 + Math.sin(b) * (0.8 + 0.2 * f.r()), m * (0.5 + 0.2 * f.r())), r = F(0.14 + b * 0.12, m * 0.1); f.line([r, k, e], w * 1.5, ink, { straight: true }); if (s > 15) f.line([r, k], w * 0.7, lit, { straight: true, op: 0.6 }); }
  const ab = ell(F(-0.2, 0), s * 0.26, s * 0.2, a, 9), ce = ell(F(0.17, 0), s * 0.17, s * 0.13, a, 8); f.flat(ab, col, { stroke: ink, sw: Math.max(1, w * 0.9) }); f.flat(ce, col, { stroke: ink, sw: Math.max(1, w * 0.9) });
  const L = mul(f.L, s * 0.07); f.flat(ell(add(F(-0.2, 0), L), s * 0.13, s * 0.08, a, 7), lit, { op: 0.9 }); if (o.green) { f.flat(ell(F(-0.3, 0), s * 0.1, s * 0.07, a, 6), '#8b9a4c'); f.flat(ell(F(-0.1, 0), s * 0.05, s * 0.06, a, 6), '#8b9a4c'); }
}
function broodMother() {
  const K = H.kit(1002, 1400, [550, 1370], 1, 1.5), { f } = K, GY = 1370, P = (q, m, tt, x) => K.shell(q, m, tt || T.chit, x);
  const PC = [690, 1150], PD = [566, 1146];
  const LN = [[[786, 1172], [812, 1196], [918, 1010], [998, 1230], [1066, 1364]], [[748, 1194], [770, 1222], [846, 1032], [900, 1244], [944, 1368]], [[694, 1206], [690, 1234], [590, 1076], [528, 1262], [470, 1368]], [[652, 1196], [632, 1220], [456, 1040], [372, 1244], [272, 1366]]];
  const LF = [[[776, 1150], [800, 1156], [880, 952], [976, 1140], [1030, 1340]], [[738, 1168], [756, 1176], [806, 966], [852, 1160], [888, 1344]], [[684, 1180], [676, 1190], [634, 1000], [566, 1190], [540, 1344]], [[646, 1172], [630, 1180], [520, 978], [410, 1170], [340, 1346]]];
  f.joint('body', PC, null).joint('abdomen', PD, 'body').joint('brood', [330, 940], 'abdomen').joint('eggs', [280, 1260], 'abdomen'); LN.forEach((J, i) => f.joint('leg_n' + (i + 1), J[0], 'body')); LF.forEach((J, i) => f.joint('leg_f' + (i + 1), J[0], 'body'));
  const CHN = [820, 1162], CHF = [838, 1154]; f.joint('chelicera_f', CHF, 'body').joint('chelicera_n', CHN, 'body').joint('palp_n', [822, 1188], 'body').joint('palp_f', [840, 1132], 'body');
  H.shadow(K, 530, GY + 1, 520, 15);
  const col = i => [['#3b3748', '#8f89a6'], ['#2b2834', '#6d6782'], ['#4a4558', '#b0aac4'], ['#33303c', '#7f7996'], ['#454b34', '#a3ae6e']][i % 5], kid = (c, a, s, g) => { const q = col(Math.floor(f.r() * 5)); young(f, c, a, s, { col: q[0], lit: q[1], green: g ?? f.r() < 0.6 }); };

  [3, 2, 1, 0].forEach(i => { f.bone('leg_f' + (i + 1)); H.spiderLeg(K, LF[i], 58, { t: T.chitF, bk: T.venF, bend: i < 2 ? 12 : -12, tb: i < 2 ? -10 : 10 }); });
  f.bone('palp_f'); H.spiderLeg(K, [[838, 1136], [854, 1138], [912, 1110], [940, 1170], [936, 1220]], 34, { t: T.chitF });

  // ================ the tail
  f.bone('abdomen');
  const o = [[588, 1146], [572, 1094], [532, 1030], [468, 978], [380, 946], [286, 942], [190, 966], [112, 1018], [64, 1092], [48, 1170], [66, 1246], [120, 1302], [204, 1332], [304, 1334], [400, 1312], [484, 1268], [548, 1214]], M = [{ p: [[540, 1140], [430, 1130], [300, 1138], [170, 1156]], r: [90, 170, 196, 130], h: 0.86 }];
  for (const [y, a] of [[1150, 3.5], [1176, 3.25]]) { const R = H.len_(K, [64, y], add([64, y], rot([56, 0], a)), [15, 15, 13, 11, 8], T.chitF, { hatch: 0 }); K.fringe(R.edge(0.1, 1, 1, 6), { len: 9, side: 1, gap: 3 }); K.fringe(R.edge(0.1, 1, -1, 6), { len: 9, side: -1, gap: 3 }); }
  const lam = K.solid(o, M, VL, { ih: 6.4, o: { hl: 34, hatch: 14, th: [0.97, 0.8, 0.47, 0.18] }, after: () => {
    // green along the flank: slashes that follow its swell, and a sagging fold over the belly
    for (let i = 0; i < 7; i++) { const x = 500 - i * 62, y = 1196 + Math.sin(i * 0.52) * 26, q = [[x + 24, y - 34], [x + 8, y - 6], [x - 14, y + 22], [x - 30, y + 30], [x - 24, y + 10], [x - 4, y - 14]]; K.tones(q, M, VG); f.line([...q, q[0]], 1.8, INK, { op: 0.7 }); }
    f.stroke([[560, 1206], [440, 1284], [300, 1306], [150, 1290], [84, 1236]], 9, VL[4], { op: 0.7 }); f.stroke([[540, 1226], [430, 1294], [300, 1316], [160, 1302]], 4, VL[1], { op: 0.6 }); for (let i = 0; i < 9; i++) { const x = 150 + i * 42; f.stroke([[x, 1252], [x + 6, 1280], [x + 2, 1306]], 4, VL[4], { op: 0.45 }); } } });
  K.pelt(o, p => norm([-1, (p[1] - 1130) * 0.0035]), lam, VL, { len: 17, gap: 9.4, w: 2.6, skip: p => p[1] < 1090 || f.r() < 0.3 });
  K.fringe([[588, 1146], [548, 1214], [484, 1268], [400, 1312], [304, 1334], [204, 1332], [120, 1302], [66, 1246], [48, 1170], [64, 1092]], { len: 19, side: 1, gap: 2.6, lean: 0.5, clump: 6, col: ['#121018', '#24222c', '#24222c', '#7a7490'] });
  clipDraw(f, o, () => K.burn([548, 1120], 2.6, 330, 6.5, 3));
  for (const [x, y, r] of [[452, 1262, 15], [474, 1244, 9], [432, 1274, 11], [470, 1266, 7], [120, 1250, 13], [106, 1228, 8], [138, 1264, 8]]) P([[-1, 0.2], [-0.7, -0.75], [0.1, -1], [0.95, -0.4], [0.9, 0.6], [-0.1, 0.95]].map(q => add([x, y], mul(q, r))), [{ c: [x, y], rx: r * 1.05, ry: r, h: r }], T.ven, { iw: 1.7, ih: 3, o: { hatch: 0 } });

  // ================ the egg bags, slung under and behind on silk: woven, pear-shaped, no two of a size, one torn
  f.bone('eggs');
  { const S = ['#fbf8f0', '#d6cfc4', '#aaa197', '#746c6a', '#3d373b'], silk = (q, w) => { f.line(q, w + 2, '#2a2733', { op: 0.7 }); f.line(q, w, '#d9d5dc'); };
    const bag = (c, a, rx, ry, torn) => { const G = fr(c, a, 1), q = G([[0, -ry * 1.3], [rx * 0.36, -ry * 0.98], [rx * 0.86, -ry * 0.4], [rx, ry * 0.2], [rx * 0.7, ry * 0.82], [rx * 0.1, ry], [-rx * 0.6, ry * 0.84], [-rx, ry * 0.22], [-rx * 0.84, -ry * 0.42], [-rx * 0.34, -ry]]); for (const x of [-0.5, 0.1, 0.6]) silk([G.one([x * rx * 0.5, -ry * 1.1]), add(G.one([x * rx, -ry * 1.1]), [-10 * x, -46]), add(G.one([x * rx * 1.4, -ry * 1.1]), [-20 * x, -96])], 2.6);
      K.solid(q, [G.e(0, 0.06 * ry, rx * 1.04, ry * 1.06, 0, rx * 0.9)], S, { ih: 4.6, iw: 2, after: () => { for (let i = 0; i < 15; i++) { const y = -ry * 1.1 + i * ry * 0.15, k = i % 2 ? 1 : -1; f.stroke(G([[-rx * 1.1, y - 9 * k], [-rx * 0.2, y + 7], [rx * 1.1, y + 10 * k]]), 2.6, S[3], { op: 0.65 }); f.stroke(G([[-rx * 1.1, y - 9 * k - 4], [-rx * 0.2, y + 3], [rx * 1.1, y + 10 * k - 4]]), 2, '#ffffff', { op: 0.7 }); } for (let i = 0; i < 12; i++) { const p = G.one([rnd(f, -0.6, 0.7) * rx, rnd(f, -0.4, 0.8) * ry]); f.flat(ell(add(p, [2, 3]), 8, 6, 0, 8), S[3], { op: 0.45 }); f.flat(ell(add(p, [1, -1]), 6, 4.6, 0, 8), '#ffffff', { op: 0.4 }); }
        if (torn) { const t = G([[-20, -34, 1], [-6, -24], [2, -30, 1], [12, -10], [30, -4, 1], [28, 18], [40, 34, 1], [26, 48], [8, 58, 1], [-4, 46], [-14, 50, 1], [-16, 28], [-28, 18, 1], [-18, 2], [-26, -14, 1]]); f.flat(t, '#1a141a', { stroke: INK, sw: 2.4 }); clipDraw(f, t, () => { for (let i = 0; i < 26; i++) kid(G.one([rnd(f, -20, 34), rnd(f, -24, 52)]), rnd(f, 0, 6), rnd(f, 15, 21)); }); f.stroke(G([[-20, -36], [0, -28], [14, -12], [32, -4]]), 5, '#ffffff', { op: 0.9 }); for (const z of [[2, -30], [30, -4], [40, 34], [-28, 18], [-14, 50]]) { const p = G.one(z); f.line([p, add(p, [rnd(f, -8, 8), 9]), add(p, [rnd(f, -10, 10), 20])], 1.8, '#ece8ea'); } } } });
      for (const [x, y, l] of [[-0.7, 0.6, 20], [0.3, 0.96, 26], [0.8, 0.5, 16]]) { const p = G.one([x * rx, y * ry]); f.line([p, add(p, [3, l * 0.5]), add(p, [-1, l])], 1.6, '#d9d5dc'); } };
    bag([96, 1236], 0.3, 40, 50); bag([356, 1312], -0.1, 40, 44); bag([226, 1280], 0.08, 74, 80, true);
    for (const [x, y, a, s] of [[236, 1336, 1.4, 24], [254, 1352, 0.6, 26], [212, 1350, 2.2, 23], [276, 1332, 0.4, 22], [226, 1320, 1.7, 22], [300, 1300, -0.4, 24], [170, 1330, 2.6, 25]]) kid([x, y], a, s, true); }

  // ================ the young. Deep ones first, dark and small, then the crust in rows from tail to waist, then the ones on top
  f.bone('brood');
  { const top = F3.rib([[84, 1090], [124, 1020], [204, 966], [300, 940], [396, 946], [482, 984], [548, 1046], [580, 1110]], [30, 36, 42, 46, 46, 42, 34, 22], 12), depth = (u, k) => add(top.at(u).p, [(300 - top.at(u).p[0]) * 0.32 * k, k * (112 + 40 * Math.sin(u * Math.PI))]);
    { const e = kk(0.02, 0.98, 40).map(u => add(top.at(u).p, [0, -rnd(f, 2, 24)])), g = kk(0.98, 0.02, 40).map((u, i) => add(depth(u, rnd(f, 0.72, 1.06)), [0, 0])); f.flat([...e, ...g], '#17151d', { op: 0.96 }); }
    for (let i = 0; i < 190; i++) { const u = rnd(f, 0.02, 0.98), k = rnd(f, 0, 1.05); young(f, depth(u, k), rnd(f, 0, 6.28), rnd(f, 15, 22), { col: '#26232e', lit: '#4a465a', green: f.r() < 0.4 }); }
    const L = []; for (let i = 0; i < 230; i++) { const u = rnd(f, 0.0, 1), k = Math.pow(f.r(), 0.8) * 1.1; L.push([depth(u, k), k]); } L.sort((a, b) => b[1] - a[1]); for (const [p, k] of L) { const s = rnd(f, 23, 35) * (1.08 - k * 0.15); if (k < 0.42 && p[0] > 170) { const q = [['#5b566c', '#c9c3dc'], ['#4a4558', '#b0aac4'], ['#5d6640', '#c6cf8c'], ['#514c60', '#bcb6d0']][Math.floor(f.r() * 4)]; young(f, p, rnd(f, 0, 6.28), s, { col: q[0], lit: q[1], green: f.r() < 0.5 }); } else kid(p, rnd(f, 0, 6.28), s); }
    for (let i = 0; i < 46; i++) { const u = rnd(f, 0.03, 0.97), z = top.at(u); kid(add(z.p, [rnd(f, -6, 6), -rnd(f, 8, 26)]), Math.atan2(z.d[1], z.d[0]) + (f.r() < 0.5 ? 0 : Math.PI) + rnd(f, -0.6, 0.6), rnd(f, 24, 36)); }
    // three stand up off the heap, feeling the air
    for (const u of [0.2, 0.47, 0.74]) { const p = add(top.at(u).p, [0, -34]); kid(p, -1.3 + rnd(f, -0.5, 0.5), 38, true); } }
  f.bone('abdomen'); for (const [x, y, a] of [[420, 1132, 1.9], [474, 1150, 0.7], [360, 1156, 2.6], [250, 1170, 1.4], [170, 1176, 2.2], [512, 1120, 0.2], [310, 1190, 1.7], [120, 1160, 2.8]]) kid([x, y], a, rnd(f, 22, 28), true);

  // ================ waist, breast, near legs, then the shield over their roots
  f.bone('body'); H.len_(K, [556, 1140], [630, 1148], [24, 22, 22, 26, 34], T.chitF, { hatch: 0 });
  P([[630, 1160], [700, 1184], [790, 1180], [824, 1192], [800, 1222], [740, 1240], [680, 1236], [636, 1206]], [{ c: [730, 1196], rx: 106, ry: 48, h: 40 }], T.chitF, { ih: 5 });
  [3, 2, 1, 0].forEach(i => { f.bone('leg_n' + (i + 1)); H.spiderLeg(K, LN[i], 66, { t: T.chit, bk: T.ven, bend: i < 2 ? 14 : -14, tb: i < 2 ? -12 : 12 }); });
  for (const [b, i, u, a] of [['leg_n1', 0, 0.45, 2.1], ['leg_n4', 3, 0.5, -2.2], ['leg_n4', 3, 0.72, -2.5], ['leg_n3', 2, 0.6, -1.9]]) { f.bone(b); kid(add(lerp(LN[i][1], LN[i][2], u), [0, -14]), a, 26, true); }
  f.bone('body');
  { const s = [[604, 1150], [612, 1106], [648, 1076], [700, 1064], [756, 1070], [800, 1088], [836, 1106], [858, 1130], [856, 1162], [836, 1182], [790, 1190], [730, 1202], [668, 1200], [622, 1182]], ms = [{ p: [[660, 1144], [740, 1142], [820, 1144]], r: [74, 68, 42], h: 0.8 }, { c: [820, 1140], rx: 48, ry: 48, h: 48 }];
    const l2 = P(s, ms, T.chit, { ih: 6, after: () => { for (const e of [[652, 1092], [716, 1078], [640, 1180], [706, 1192], [770, 1184]]) { f.stroke([[694, 1132], lerp([694, 1132], e, 0.5), e], 8, T.chit[4], { op: 0.7 }); f.stroke([[698, 1136], add(lerp([694, 1132], e, 0.5), [3, 6]), add(e, [3, 6])], 3, T.chit[0], { op: 0.5 }); } f.stroke([[676, 1130], [696, 1132], [716, 1132]], 11, T.chit[4], { op: 0.9 }); f.stroke([[776, 1084], [764, 1130], [774, 1184]], 8, T.chit[4], { op: 0.7 }); f.stroke([[784, 1088], [772, 1130], [782, 1180]], 3, T.chit[0], { op: 0.55 }); for (const q of [[[634, 1112], [656, 1096], [684, 1088], [676, 1096], [688, 1100], [662, 1106], [648, 1118]], [[694, 1090], [726, 1084], [760, 1088], [742, 1093], [748, 1099], [716, 1097], [704, 1102]]]) { K.tones(q, ms, VG); f.line([...q, q[0]], 1.8, INK, { op: 0.7 }); } f.stroke([[790, 1096], [828, 1110], [848, 1132]], 10, '#f3f0ff', { op: 0.5 }); f.stroke([[652, 1084], [700, 1074], [742, 1076]], 6, '#f3f0ff', { op: 0.4 }); } });
    K.pelt(s, p => norm([1, (p[1] - 1130) * 0.006]), l2, T.chit, { len: 13, gap: 12, w: 2.2, skip: () => f.r() < 0.5 }); K.fringe([[604, 1150], [612, 1106], [648, 1076], [700, 1064], [756, 1070], [800, 1088]], { len: 15, side: 1, gap: 3.4, lean: 0.4 }); clipDraw(f, s, () => K.burn([640, 1112], 0.42, 190, 5, 2));
    for (const [x, y, a] of [[640, 1070, 0.3], [668, 1084, 2.8], [626, 1100, 1.2], [604, 1112, -0.4], [706, 1064, 0.1]]) kid([x, y], a, 28, true); }

  // ================ jaws, eyes, feelers
  const jaw = (bn, c, t, k) => { f.bone(bn); const F = fr(c, -0.12, k * 0.88), fg = F3.rib(F([[30, 118], [50, 146], [50, 184], [26, 214]]), [14 * k, 13 * k, 8 * k, 1.4], 8), q = [...fg.edge(0, 1, 1, 12), ...fg.edge(1, 0, -1, 12)]; P(q, [{ p: kk(0, 1, 6).map(u => fg.at(u).p), r: kk(0, 1, 6).map(u => fg.at(u).w + 1), h: 1 }], ['#d3a07e', '#6f3f33', '#46282a', '#29191e', '#110c10'], { ih: 4, after: () => f.stroke(fg.edge(0.1, 0.9, 0.3, 8), 4, '#ffe6cf', { op: 0.85 }) });
    P(F([[-26, -10], [6, -26], [38, -12], [56, 22], [62, 66], [54, 106], [36, 126], [14, 124], [-4, 98], [-18, 56], [-32, 16]]), [F.m([[8, -6], [20, 44], [32, 104]], [36, 40, 26])], t, { ih: 5.4, after: () => { f.stroke(F([[32, 6], [44, 44], [42, 84]]), 12 * k, '#f3f0ff', { op: 0.45 }); f.stroke(F([[-14, 18], [2, 64], [18, 106]]), 7, t[4], { op: 0.6 }); K.tones(F([[6, 26], [26, 24], [34, 44], [22, 58], [8, 48]]), [F.m([[8, -6], [20, 44], [32, 104]], [36, 40, 26])], VG); for (let i = 0; i < 80; i++) { const p = F.one([rnd(f, -22, 52), rnd(f, -14, 108)]); f.stroke([p, add(p, [2, 9]), add(p, [5, 17])], 2.4, f.r() < 0.6 ? t[4] : t[1], { op: 0.8 }); } } });
    for (let i = 0; i < 4; i++) { const p = F.one([12 + i * 12, 121 - i * 4]); f.flat([add(p, [-6, -4]), [...add(p, [0, 14]), 1], add(p, [6, -4])], '#1a141a', { stroke: INK, sw: 1.6 }); } K.fringe(F([[62, 60], [56, 100], [38, 124]]), { len: 14, side: -1, gap: 3, clump: 4 }); K.fringe(F([[-32, 16], [-18, 56], [-2, 98]]), { len: 12, side: 1, gap: 4, clump: 4 }); return fg.at(1).p; };
  jaw('chelicera_f', CHF, T.chitF, 0.94); const tp = jaw('chelicera_n', CHN, T.chit, 1); H.venom(K, tp, 8, 26);
  f.bone('body'); for (const [x, y, r] of [[806, 1106, 11], [832, 1116, 8], [846, 1132, 14], [824, 1136, 13], [852, 1156, 8], [838, 1160, 7.4], [822, 1160, 7], [808, 1154, 6.4]]) { const p = [x, y]; f.flat(ell(add(p, [-0.6, 2]), r * 1.28, r * 1.2, 0, 11), T.chit[4]); f.flat(ell(p, r, r, 0, 12), '#0b0910', { stroke: INK, sw: 1.5 }); f.stroke([add(p, [-r * 0.6, r * 0.42]), add(p, [0, r * 0.72]), add(p, [r * 0.6, r * 0.38])], r * 0.34, '#7f9a4a', { op: 0.9 }); f.flat(ell(add(p, [r * 0.34, -r * 0.36]), r * 0.3, r * 0.24, 0, 6), '#ffffff'); }
  for (let i = 0; i < 30; i++) { const p = [rnd(f, 790, 852), rnd(f, 1092, 1112) + (i % 3) * 3]; f.stroke([p, add(p, [6, -8]), add(p, [15, -14])], 2.6, i % 3 ? INK : '#8e87a4'); }
  f.bone('palp_n'); H.spiderLeg(K, [[822, 1188], [842, 1204], [914, 1200], [946, 1254], [932, 1308]], 38, { t: T.chit, bk: T.ven });

  // ================ on the ground: the ones that fell or were first down
  f.bone('root'); for (const [x, y, a, s] of [[492, 1368, 0.5, 27], [560, 1379, -0.3, 22], [606, 1362, 1.0, 30], [668, 1377, 0.1, 24], [716, 1364, -0.7, 26], [780, 1379, 0.2, 31], [836, 1368, 0.9, 21], [1012, 1377, -0.4, 27], [412, 1376, 2.4, 24], [178, 1375, 3.4, 27], [118, 1366, 2.6, 21], [60, 1377, 3.0, 24]]) kid([x, y], a, s, true);
  return f;
}
module.exports = { young, broodMother, heroes: [{ key: 'brood_mother', name: 'Brood Mother', tier: 'elite', w: 1100, h: 1400, flip: true, build: broodMother }] };
