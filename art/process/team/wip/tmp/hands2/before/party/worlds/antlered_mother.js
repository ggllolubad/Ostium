// World XIV, the Antlered Mother, redrawn (2026-12-23). A ruler. "The garden's heart: a great stag grown through with fungus and eyes. She is the
// garden now." The white hind of the fey garden, twice the height of a man at the shoulder, antlered though a doe. She stands quite still with
// her head up. Her side has opened from the shoulder to the hip, without blood, and the garden is inside: shelves, roses, eyes, and the fawn she was
// carrying, asleep in it. Below the knee she is bark; her hooves have put down roots, and the roots have come up again behind her and
// are climbing toward the sky. The antlers are bone, hung with moss and dead roses; a tooth as big as a skull is wedged in the fork of the near one.
// Her face is gentle. There are too many eyes in it and they are a woman's. Built facing right, near legs = right. Bones as before.
// Layers: roots behind, far antler, far legs, tail, barrel with the opened side, neck and garland, near legs, roots in front, jaw, head, ear, near antler, tooth.
'use strict';
const B = require('./kit_gardenB');
const { garden } = require('./kit_garden3');
const { W3, F2, E, INK, pal, clip, rnd, G } = B;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm } = E;
const W = 1600, H = 1600, GY = 1562;

function antleredMother() {
  const f = B.fig(1409, { groundY: GY, inkW: 2.4, inkHeavy: 5 }, 1.3), Gd = garden(f, { seed: 1409, GY }), FC = B.FC;
  const coat = pal('#c6bfb0', { d: '#8b8281', dd: '#494149', l: '#efe9da' }), far = pal('#8d8685', { d: '#5f585c', dd: '#363038', l: '#b1a9a3' }), hoof = pal('#3a3234', { d: '#231d20', dd: '#110d10', l: '#81757a' });
  const bark = pal('#4a3e3e', { d: '#2a2226', dd: '#120e11', l: '#8a7a76' }), bone = pal('#b3a688', { d: '#74665a', dd: '#352b2c', l: '#e8dcbc' }), boneF = pal('#7f7567', { d: '#544a48', dd: '#2a2325', l: '#a99c86' });
  const PI = '#40353c';
  const D = B.hart(f, { u: 7.7, x0: 232, texOp: 0.12, gy: GY, pal: coat, far, hoof, pen: 1.5, tk: 0.92, gaunt: 0.45, ribs: 0.35, nap: 520, legNap: 200, neckNap: 240, sh: { hn: -4, hf: 9, fn: 4, ff: -9 },
    crest: [[82, 97], [91, 101], [101, 110], [108, 121], [115, 130]], under: [[108, 66], [112, 76], [117, 88], [122, 101], [127, 113]], neckAt: [100, 86], neckFade: [[90, 90], [102, 90]], cr0: 5 });
  const { U, Q, LG, FL } = D;
  const HP = U(119.5, 126), hA = 0.52, HL = 312, HF = frame(HP, hA, HL), Pn = HF([[0.12, -0.19]])[0], Pf = HF([[0.23, -0.2]])[0];
  D.joints();
  f.joint('head', HP, 'neck').joint('jaw', HF([[0.24, 0.16]])[0], 'head').joint('ear', HF([[0, -0.06]])[0], 'head').joint('antler_n', Pn, 'head').joint('antler_f', Pf, 'head').joint('tooth', add(Pn, [48, -160]), 'antler_n').joint('roots', [900, GY], null);
  const EY = { lid: '#c9b3b0', lidD: '#5d4650', lidL: '#f0dcd2' }, iris = ['#6f7a4a', '#7a5f86', '#8a7038', '#5d6f7d'];
  // moss that hangs: threads, longer in the middle of a bunch
  const mossy = (p, w, l, n) => B.hair(f, Array.from({ length: n }, (_, i) => add(p, [(i / (n - 1) - 0.5) * w + rnd(f, -3, 3), rnd(f, -3, 5)])), () => Math.PI / 2, q => l * (1.1 - Math.abs(q[0] - p[0]) / w * 1.1), () => pal(['#4a4a3a', '#5a5846', '#403f36'][Math.floor(f.r() * 3)], { d: '#33332b', dd: '#17170f', l: '#8f8b72' }), { w: 0.13, sw: 1.5, mess: 0.16 });
  const bud = (p, a, s, c) => { const q = frame(p, a, s); f.part(q([[-4, -5], [8, -8], [20, -4], [28, 0, 1], [20, 4], [8, 8], [-4, 5]]), { fill: c, shadow: mix(c, '#3a2a44', 0.6), light: mix(c, '#fff', 0.5), shade: 0.42, inkW: 1.8, inkHeavy: 3, cast: false, hatch: false }); f.part(q([[-8, -6], [2, -7], [9, -3], [4, 0], [9, 4], [2, 7], [-8, 6]]), { fill: '#5b6040', shadow: '#24281a', light: '#959a68', shade: 0.4, inkW: 1.6, inkHeavy: 2.6, cast: false, hatch: false }); };
  const root = (pts, w, o = {}) => W3.strand(f, pts, w, Object.assign({ col: '#372c2e', dk: '#120d10', lt: '#83716f' }, o));

  // =========== behind her: the roots have come up again and climb, thinning, budding at the ends
  f.bone('roots');
  const back = [
    [[[330, 1560], [240, 1440], [130, 1260], [90, 1060], [150, 880], [130, 700], [60, 560]], [40, 42, 36, 29, 22, 14, 3]],
    [[[420, 1560], [350, 1380], [210, 1180], [230, 960], [330, 760], [330, 560], [420, 400], [400, 270]], [38, 40, 36, 32, 27, 20, 12, 3]],
    [[[150, 880], [70, 830], [40, 740]], [15, 10, 2]], [[[318, 620], [240, 520], [240, 400], [180, 320]], [15, 12, 8, 2]], [[[420, 400], [520, 330], [600, 340]], [10, 7, 2]],
    [[[1240, 1560], [1330, 1420], [1430, 1280], [1440, 1120], [1520, 1000], [1500, 860]], [38, 40, 33, 25, 15, 3]], [[[1440, 1130], [1370, 1040], [1390, 950]], [15, 10, 2]], [[[1420, 1300], [1510, 1240], [1570, 1250]], [15, 10, 2]],
    [[[760, 1560], [700, 1420], [640, 1300], [700, 1160], [690, 1000]], [30, 30, 25, 17, 3]], [[[900, 1560], [960, 1440], [920, 1300], [860, 1180], [900, 1000]], [28, 28, 23, 14, 3]]];
  const BR = back.slice().reverse().map(([p, w]) => root(p, w)); void BR;
  for (const [x, y, a, s, c] of [[60, 556, -2.0, 1.2, '#b98a98'], [398, 266, -1.7, 1.3, '#9a8cb0'], [40, 736, -2, 1, '#c2b67c'], [178, 316, -2.2, 1.1, '#b98a98'], [604, 340, 0, 1.1, '#c2b67c'], [1498, 856, -1.8, 1.2, '#b98a98'], [1392, 946, -1.4, 1, '#c2b67c'], [1572, 1250, 0.1, 1, '#9a8cb0'], [332, 700, -0.5, 1, '#c2b67c'], [689, 996, -1.7, 1, '#b98a98'], [903, 996, -1.4, 1, '#c2b67c'], [216, 1060, 2.8, 1, '#b98a98']]) bud([x, y], a, s, c);
  for (const [x, y, r, a, i] of [[214, 1140, 24, -1.2, 0], [322, 810, 18, -1.1, 1], [118, 1010, 17, -1.6, 2], [1424, 1200, 19, -1.2, 1]]) B.eyeH(f, [x, y], r, a, { c: iris[i], lid: '#4a3d40', lidD: '#141013', lidL: '#8f7f80', k: 0.85 });
  for (const [x, y, a, s, c] of [[196, 1230, 2.9, 46, 'yel'], [206, 1270, 2.8, 36, 'pink'], [262, 900, 3.0, 40, 'lilac'], [1470, 1170, 0.2, 42, 'pink'], [1476, 1206, 0.4, 34, 'yel']]) B.fan(f, [x, y], a, s, 1, { c: FC[c], sq: 0.8 });

  // =========== an antler. beams: [points from the burr, half widths]
  const AK = 1.3, antler = (b, P0, pl, L) => { f.bone(b); return B.growth(f, L.slice().reverse().map(([p, w]) => ({ pts: p.map(q => add(P0, mul(q, AK))), w: w.map((v, i) => v * 1.18 * (i || w[0] > 24 ? 1 : 1.5)), end: false })), pl, { ink: 2.6, grain: 60, cast: b === 'antler_n', gl: 2.4, gw: 1.8 }); };
  const burr = (P0, pl, s) => B.burr(f, P0, pl, s);
  // ---- the far one
  antler('antler_f', Pf, boneF, [
    [[[0, 10], [4, -80], [-30, -170], [-20, -270], [50, -350], [70, -410]], [26, 24, 22, 18, 12, 3]], [[[2, -40], [80, -80], [130, -170]], [17, 14, 3]], [[[-24, -150], [60, -210], [84, -300]], [16, 13, 3]], [[[-14, -290], [-60, -350], [-60, -410]], [14, 10, 3]], [[[50, -350], [110, -370], [140, -410]], [10, 7, 2]]]);
  burr(Pf, boneF, 0.9); mossy(add(Pf, [90, -258]), 60, 62, 9); mossy(add(Pf, [-27, -340]), 46, 70, 8);
  for (const [x, y, a, s, c] of [[-46, -190, 2.8, 36, 'lilac'], [94, -96, 0.6, 30, 'pink']]) B.fan(f, add(Pf, [x, y]), a, s, 1, { c: FC[c].map(q => mix(q, '#2a2030', 0.25)), sq: 0.8 });

  D.hind('hf'); D.fore('ff');
  // below the knee and the hock the hide gives way to bark; its edge is ragged and goes up in tongues
  const barked = (k, dark) => { const L = LG(k), x = k[0] === 'h' ? 7.2 : 91.4, y0 = k[0] === 'h' ? 28 : 26, hw = 3.6, e = [], n = 9; for (let i = 0; i <= n; i++) e.push([...L(x - hw - 0.6 + (2 * hw + 1.2) * i / n, y0 + (i % 2 ? rnd(f, 1, 6) : rnd(f, -3, -1))), i % 2]); f.bone(`leg_${k}_3`); const q = [...e, L(x + hw - 0.3, 18), L(x + hw + 1.4, 12), L(x + hw + 0.8, 7.6), L(x - hw - 0.4, 7.6), L(x - hw + 0.1, 13), L(x - hw + 0.8, 19)], p = dark ? pal(bark.d, { d: '#1d1719', dd: bark.dd, l: bark.c }) : bark;
    B.form(f, q, { fill: p.c, shadow: p.d, light: p.l, shade: 0.4, maxShade: 14, inkW: 2.2, inkHeavy: 4.6, hatch: false, cast: false }, () => { for (let i = 0; i < 40; i++) { const xx = x + rnd(f, -hw, hw), y = rnd(f, 6, y0 + 4), l = rnd(f, 3, 9); f.stroke([L(xx, y), L(xx + rnd(f, -0.4, 0.4), y + l * 0.5), L(xx + rnd(f, -0.5, 0.5), y + l)], rnd(f, 2, 5), i % 3 ? p.dd : p.l, { op: i % 3 ? 0.85 : 0.5 }); } }); };
  barked('hf', true); barked('ff', true);

  // ---- the scut
  f.bone('tail'); { const t = Q([[4, 92], [-1, 93], [-6, 89], [-8.4, 81], [-8, 73], [-5, 66, 1], [-3, 73], [0.6, 82]]); B.form(f, t, { fill: coat.c, shadow: coat.d, light: coat.l, shade: 0.2, maxShade: 12, inkW: 2.6, inkHeavy: 5, hatch: false }, () => D.nap(t, () => 1.9, 40, coat, 0.6)); D.locks([[-2, 90], [-6, 83], [-6.4, 74], [-5, 69]], 9, 1.9, 38, coat, { ink: PI }); }

  // =========== the barrel
  D.body((Q, FL) => {
    f.stroke(Q([[4, 93], [20, 97], [42, 94], [60, 93], [84, 100]]), 22, coat.d, { op: 0.45 });
    for (const [x, y, a, b, c] of [[24, 86, 7, 5, '#a99a95'], [76, 62, 8, 4, '#a08f90'], [34, 70, 5, 5, '#a99a95'], [80, 90, 5, 4, '#a99a95']]) { f.flat(B.wob(f, Q(ell([x, y], a, b, 0.2, 14)), 22), c, { op: 0.5 }); for (let i = 0; i < 14; i++) f.flat(B.wob(f, ell(U(x + rnd(f, -a, a), y + rnd(f, -b, b)), rnd(f, 2, 6), rnd(f, 2, 5), 0, 6), 3), '#6a5a60', { op: 0.5 }); } });
  f.bone('spine_1'); D.locks([[24, 65.6], [38, 63.4], [54, 59]], 12, 2.5, 40, coat, { ink: PI, rev: true }); D.locks([[14, 97], [30, 98.4], [44, 94.8], [54, 93.8]], 14, 3.0, 30, coat, { ink: PI, w: 0.3 });
  f.bone('spine_2'); D.locks([[56, 58.6], [70, 55.4], [84, 54.8]], 12, 2.5, 46, coat, { ink: PI, rev: true }); D.locks([[60, 94.4], [72, 96.6], [84, 100]], 12, 2.95, 34, coat, { ink: PI, w: 0.3 });

  // ---- her side. One long opening; each half of the spine carries its half
  const TR = Q([[84, 84], [76, 75], [66, 69.4], [54, 70], [44, 75], [36, 84]]), TW = [4, 54, 92, 92, 60, 4], cutM = U(56, 76);
  let R0; B.split(f, () => { f.r = E.rng(77); R0 = B.tear(f, TR, TW, coat, R => {
      // the dark, ribs behind, stems going up through it
      f.flat(R.band(0, 1, 0.7, -0.9), '#1a1015', { op: 0.8 }); for (let i = 0; i < 9; i++) { const u = 0.14 + i * 0.09, p = [R.on(u, 1.3), R.on(u - 0.012, 0), R.on(u + 0.01, -1.3)]; f.line(p, 17, INK); f.line(p, 12, '#8f8371'); f.line(p.map(z => add(z, [3, 0])), 3.4, '#d6caac', { op: 0.8 }); f.line(p.map(z => add(z, [-4, 0])), 3, '#3f3434', { op: 0.8 }); } }, { lip: 13 }); }, [['spine_1', B.side(cutM, [-1, 0.06], 60)], ['spine_2', B.side(cutM, [1, -0.06], 60)]]);
  const on = (u, v) => R0.on(u, v), half = u => f.bone(u > 0.56 ? 'spine_1' : 'spine_2');
  // what grows in it: shelves along the lower lip lapped like tiles, large in the middle; roses; the upper lip smaller
  const lowS = R0.at(0.5).n[1] > 0 ? 1 : -1, down = Math.PI / 2;
  for (const [u, v, s, c, a] of [[0.9, 0.7, 50, 'yel', 0.5], [0.8, 0.5, 74, 'lilac', 0.35], [0.7, 0.62, 92, 'pink', 0.2], [0.18, 0.6, 52, 'lilac', -0.4], [0.28, 0.5, 78, 'yel', -0.3], [0.38, 0.6, 96, 'pink', -0.14], [0.6, 0.66, 88, 'yel', 0.1], [0.5, 0.74, 98, 'lilac', 0], [0.74, 1.0, 60, 'yel', 0.25], [0.44, 1.06, 66, 'yel', -0.05], [0.31, 0.96, 54, 'pink', -0.3], [0.62, 1.1, 56, 'pink', 0.1]]) { half(u); B.fan(f, on(u, v * lowS), down + a, s, 1.04, { c: FC[c], sq: rnd(f, 0.72, 0.9), cast: v < 0.72 }); }
  for (const [u, v, s, c, a] of [[0.12, -0.7, 34, 'pink', -1.2], [0.9, -0.5, 38, 'lilac', 2.6]]) { half(u); B.fan(f, on(u, v * lowS), a, s, 1, { c: FC[c], sq: 0.8 }); }
  // the fawn, curled asleep, its head on its folded leg; white like her
  f.bone('spine_2'); { const c = add(on(0.42, -0.16 * lowS), [-6, 0]), F = frame(c, 0.24, 1.18), fw = pal('#d3c6b6', { d: '#9a8783', dd: '#574850', l: '#f5ecdd' }), LK = { fill: fw.c, shadow: fw.d, light: fw.l, shade: 0.2, maxShade: 12, inkW: 2.2, inkHeavy: 4.4, hatch: false };
    B.form(f, F([[-170, 40], [-160, -30], [-110, -68], [-50, -64], [-10, -30], [0, 30], [-40, 62], [-120, 66]]), LK, () => { f.flat(F([[-180, 10], [-90, 20], [0, 10], [0, 80], [-180, 80]]), fw.d, { op: 0.75 }); for (const [x, y] of [[-120, -30], [-96, -44], [-70, -36], [-90, -14], [-118, 0], [-60, -8]]) f.flat(ell(F([[x, y]])[0], 8, 6, 0.3, 8), fw.l, { op: 0.9 }); D.nap(F([[-170, 40], [-110, -68], [0, 30], [-120, 66]]), () => 2.6, 40, fw, 0.4, 0.6); });
    B.form(f, F([[-60, 40], [10, 34], [80, 44], [84, 58], [70, 64], [0, 60], [-60, 68]]), LK, () => f.flat(F([[-70, 54], [90, 54], [90, 80], [-70, 80]]), fw.d, { op: 0.8 })); f.flat(F([[72, 44], [92, 48], [96, 60], [74, 64]]), '#4a3f42', { stroke: INK, sw: 2 });
    B.form(f, F([[-46, -22, 0], [-80, -50], [-112, -52], [-128, -40, 1], [-104, -26], [-70, -8], [-46, -2]]), LK, () => f.flat(F([[-60, -24], [-90, -38], [-120, -40], [-90, -24]]), '#8f5f66', { op: 0.75 }));
    B.form(f, F([[-60, -4], [-48, -34], [-16, -44], [16, -34], [44, -12], [72, 2], [84, 14], [82, 28], [66, 34], [30, 34], [-6, 38], [-40, 32]]), LK, () => { f.flat(F([[-70, 14], [-20, 14], [30, 18], [90, 24], [90, 50], [-70, 50]]), fw.d, { op: 0.75 }); f.flat(F([[-20, -40], [14, -30], [44, -8], [20, -10], [-16, -24]]), fw.l, { op: 0.8 }); f.flat(F([[70, -4], [90, 10], [84, 32], [70, 24]]), '#5d4a50', { op: 0.85 }); f.stroke(F([[82, 24], [66, 25], [48, 22]]), 3.4, INK); D.nap(F([[-60, -4], [16, -40], [80, 20], [-20, 36]]), () => 3.2, 26, fw, 0.45, 0.5); });
    f.stroke(F([[-12, -6], [2, 2], [18, 0]]), 5.4, INK); for (const x of [-4, 4, 12]) f.line(F([[x, 0], [x + 4, 9]]), 2, INK); f.stroke(F([[-14, -14], [2, -8], [16, -8]]), 3, fw.dd, { op: 0.6 }); B.bloom(f, F([[-30, -22]])[0], 20, 13, { n: 9, k: 1.3 }); }
  for (const [u, v, r, c, a, sq] of [[0.24, -0.3, 34, '#a8788a', 0.3, 0.9], [0.18, 0.12, 27, '#86799c', 1.2, 0.8], [0.66, -0.34, 42, '#86799c', 0.8, 0.86], [0.74, -0.06, 34, '#aa9d64', 2, 0.8], [0.6, 0.1, 36, '#a8788a', 1.6, 0.86], [0.83, -0.1, 27, '#a8788a', 0.4, 0.86], [0.52, 0.36, 28, '#8f6470', 2.6, 0.8]]) { half(u); for (const t of [2.4, 0.5]) Gd.leaf(add(on(u, v * lowS), rot([r * 0.7, 0], a + t)), a + t, r * 0.9, '#4e5638'); Gd.rose(on(u, v * lowS), r, c, a, { sq }); }
  // eyes, dozens, in the shelves and between them, waking at different times
  for (const [u, v, r, a, k, i] of [[0.36, 0.86, 21, -0.2, 1, 0], [0.5, 1.02, 25, 0.1, 0.8, 1], [0.66, 0.9, 21, 0.3, 1, 2], [0.27, 0.72, 14, -0.4, 0.45, 3], [0.8, 0.74, 17, 0.5, 0.8, 0], [0.58, 0.86, 13, 0, 0.4, 2], [0.43, 0.7, 14, -0.1, 0.7, 2], [0.88, 0.22, 13, 0.7, 0.7, 1], [0.7, 0.34, 15, 0.3, 0.5, 3], [0.1, 0.1, 12, -0.7, 0.8, 0], [0.31, -0.62, 14, -0.2, 0.9, 2], [0.56, -0.62, 17, 0.1, 0.9, 0], [0.77, -0.5, 13, 0.5, 0.5, 1]]) { half(u); B.eyeH(f, on(u, v * lowS), r, a, Object.assign({ c: iris[i], k }, EY)); }
  // more of it on the croup, where the hide is only just opening
  f.bone('spine_1'); for (const [x, y, a, s, c] of [[14, 97, -2.2, 46, 'lilac'], [20, 98.6, -1.8, 60, 'pink'], [27, 99, -1.4, 48, 'yel'], [33, 97.8, -1.2, 32, 'pink']]) B.fan(f, U(x, y), a, s, 1, { c: FC[c], sq: 0.8, th: 0.1 }); mossy(U(23, 96), 90, 50, 12);

  // =========== neck
  D.neck((X, FL) => { f.stroke([X(0.04, 0.05), X(0.5, 0.05), X(1, 0.06)], 20, coat.d, { op: 0.5 }); for (let i = 0; i < 5; i++) f.stroke([X(0.3 + i * 0.13, 0.95), X(0.33 + i * 0.13, 0.6), X(0.28 + i * 0.13, 0.36)], 9, coat.dd, { op: 0.35 }); });
  D.locks([[107, 66], [111, 76], [116, 88], [121, 100], [125, 109]], 26, 1.65, 62, coat, { ink: PI, rev: true, jx: 8 }); D.locks([[103, 72], [106, 84], [111, 96], [117, 108]], 18, 1.9, 56, coat, { ink: PI, jx: 14 }); D.locks([[84, 98], [92, 102], [101, 111], [108, 122], [114, 130]], 22, 2.3, 40, coat, { ink: PI, w: 0.3 });
  // the garland they crowned her with, roses gone brown on their wire, and what it turned into
  { const c0 = Q([[96, 103], [101, 90], [110, 80], [118, 82]]), S = F2.spline(c0, 8); f.line(S.map(p => add(p, [-3, 6])), 14, '#0d090b', { op: 0.4 }); f.line(S, 12, INK); f.line(S, 7, '#4e5638'); const n = 11; for (let i = 0; i < n; i++) { const p = S[Math.round((i + 0.3) / n * (S.length - 1))]; for (const a of [rnd(f, 0, 6), rnd(f, 0, 6)]) Gd.leaf(add(p, rot([12, 0], a)), a, rnd(f, 24, 36), i % 2 ? '#4e5638' : '#6b6038'); } for (let i = 0; i < n; i++) { const p = S[Math.round((i + 0.3) / n * (S.length - 1))]; Gd.rose(add(p, [rnd(f, -5, 5), rnd(f, -4, 6)]), rnd(f, 19, 29), ['#7d5a58', '#a8788a', '#6d5648', '#86799c', '#8f7a52'][i % 5], f.r() * 6, { sq: rnd(f, 0.75, 0.95) }); } B.eyeH(f, add(S[Math.round(S.length * 0.55)], [2, 26]), 17, 0.2, Object.assign({ c: iris[0] }, EY)); mossy(add(S[Math.round(S.length * 0.75)], [0, 20]), 70, 90, 12); }
  B.bloom(f, U(108, 104), 26, 20, { n: 14, k: 1.4 }); for (const [x, y, r, a, k, i] of [[111, 112, 15, 0.9, 0.9, 1], [105, 97, 11, 0.6, 0.5, 2]]) B.eyeH(f, U(x, y), r, a, Object.assign({ c: iris[i], k }, EY));

  D.hind('hn'); f.bone('leg_hn_1'); D.locks([[1, 86], [-0.6, 78], [-0.4, 70], [2.4, 62]], 14, 1.75, 36, coat, { ink: PI, jx: 8 }); { const L = LG('hn'); for (const [x, y, a, s, c] of [[33, 77, 0.2, 40, 'yel'], [34, 72, 0.4, 50, 'pink'], [33.4, 66, 0.6, 38, 'lilac']]) B.fan(f, L(x, y), a, s, 1, { c: FC[c], sq: 0.8 }); B.eyeH(f, L(27, 73), 16, -0.9, Object.assign({ c: iris[2], k: 0.8 }, EY)); B.eyeH(f, L(22, 80), 11, -0.7, Object.assign({ c: iris[1], k: 0.5 }, EY)); B.bloom(f, L(15, 72), 28, 20, { n: 13, k: 1.4 }); f.bone('leg_hn_2'); D.locks([[0, 42.5], [3.6, 47], [4, 55]], 7, 2.0, 34, coat, { ink: PI }); B.cords(f, [[[L(27, 58), L(18, 48), L(10, 41), L(6, 36)], 8]]); }
  D.fore('fn'); { const M = LG('fn'); f.bone('leg_fn_1'); for (const [x, y, a, s, c] of [[104, 82, 0.1, 36, 'pink'], [105, 77, 0.3, 46, 'yel'], [104, 71, 0.5, 34, 'lilac']]) B.fan(f, M(x, y), a, s, 1, { c: FC[c], sq: 0.8 }); B.eyeH(f, M(98.6, 76), 15, 0.5, Object.assign({ c: iris[3], k: 0.8 }, EY)); B.bloom(f, M(94, 82), 24, 18, { n: 12, k: 1.4 }); f.bone('leg_fn_2'); B.cords(f, [[[M(88, 57), M(92, 46), M(91.6, 34)], 8]]); D.locks([[82, 58], [84, 53], [86.4, 47]], 7, 1.9, 36, coat, { ink: PI }); }
  barked('hn'); barked('fn');

  // =========== the roots in front: from under each hoof, along the ground, and up round the shins
  f.bone('roots');
  for (const [k, sx] of [['hf', 1], ['ff', 1], ['hn', 1], ['fn', 1]]) { const L = LG(k), x = k[0] === 'h' ? 8 : 92, dim = k[1] === 'f'; void sx; const c = L(x, 1.4), z = dim ? 0.7 : 1;
    for (const [p, w] of [[[[-14, -16], [-60, -14], [-120, 0], [-180, -8], [-220, 6]], [6, 20, 14, 8, 2]], [[[34, -14], [90, -14], [150, 2], [210, -4]], [6, 19, 11, 2]], [[[0, -4], [30, 8], [90, 14], [150, 10]], [6, 17, 10, 2]], [[[-30, -6], [-60, 10], [-110, 12]], [6, 14, 2]]]) root(p.map(q => add(c, mul(q, z))), w.map(v => v * z), { col: dim ? '#271e21' : '#372c2e' }); }
  // two that climb the near legs, and hold the hide apart
  for (const [k, l] of [['hn', [[14, 0], [10.6, 8], [3.6, 14], [4.4, 20], [10, 25], [9.6, 32], [3.6, 38]]], ['fn', [[98, 0], [95.6, 8], [88.4, 14], [88.4, 20], [94.6, 25], [95, 31], [88, 37]]]]) { const L = LG(k); f.bone(`leg_${k}_3`); root(l.map(q => L(...q)), [15, 13, 11, 10, 9, 7, 2], { knots: 0 }); bud(L(...l[6]), -2.2, 1, '#b98a98'); }
  f.bone('roots'); B.loam(f, [720, GY + 4], 660, 24, { n: 44, k: 1.6, petals: 40, grass: 50 });
  { const T = [[300, 1552, 0.6, '#aa9d64'], [330, 1558, 0.42, '#c9b98a'], [1180, 1554, 0.62, '#a8788a'], [1212, 1560, 0.44, '#b99aa6'], [640, 1560, 0.5, '#86799c'], [668, 1564, 0.36, '#9a8cb0']]; for (const [x, y, s, c] of T) W3.toadstool(f, [x, y], rnd(f, -0.2, 0.2), s * 1.5, c); }

  // =========== the head
  D.head(HP, hA, HL, { jaw: -0.075, muzzle: '#8f7a7c',
    inFace: (HF, q) => { q([[0.2, -0.15], [0.4, -0.13], [0.48, -0.02], [0.36, 0.05], [0.22, 0.03], [0.17, -0.07]], '#94827f', 0.75); q([[0.02, 0.1], [0.2, 0.14], [0.3, 0.24], [0.1, 0.24]], '#94827f', 0.5); },
    eye: (HF, q, k) => { const E1 = (x, y, r, a, o) => B.eyeH(f, HF([[x, y]])[0], r * k, hA + a, Object.assign({ lid: coat.c, lidD: '#5d5058', lidL: coat.l }, o));
      E1(0.31, -0.05, 21, 0.08, { c: '#6b6a4a', k: 0.6, look: [0.5, 0.3] }); E1(0.52, -0.062, 11, 0.06, { c: '#7a5f86', k: 0.7 }); E1(0.655, -0.05, 7.5, 0.0, { c: '#8a7038', k: 0.5, lash: false }); E1(0.14, 0.05, 13, 0.36, { c: '#5d6f7d', k: 0.8, look: [-0.6, 0] }); E1(0.34, 0.115, 9.5, 0.2, { c: '#6f7a4a', k: 0.35 }); E1(0.165, -0.145, 9, -0.1, { c: '#7a5f86', k: 0.6 });
      // tears: they have run long enough to stain
      for (const l of [[[0.37, -0.02], [0.44, 0.03], [0.47, 0.1]], [[0.17, 0.1], [0.2, 0.16], [0.19, 0.23]]]) { f.stroke(HF(l), 8 * k, '#7d6a70', { op: 0.6 }); f.stroke(HF(l), 3 * k, '#cfc4b4', { op: 0.7 }); } } });
  f.bone('head'); B.cords(f, [[HF([[0.2, -0.18], [0.36, -0.165], [0.54, -0.105], [0.72, -0.08]]), 7]], { col: '#eee6d8', dk: '#6b5a5e' }); D.nap(HF([[0.02, -0.12], [0.2, -0.2], [0.2, -0.1], [0.02, 0]]), () => hA + 2.6, 24, coat, 0.6, 0.7);
  f.bone('ear'); { const p = HF([[-0.01, -0.05]])[0]; D.ear(p, 2.5, 176, coat, { cup: true, hw: 0.22, cast: true }); const F = frame(p, 2.5, 176); B.hair(f, F([[0.02, 0.12], [0.05, -0.12], [0.1, 0.06], [0.16, -0.02], [0.2, 0.14]]), () => 2.5, () => 46, () => coat, { sw: 2, ink: PI }); B.fan(f, F([[0.72, 0.08]])[0], 1.5, 24, 1, { c: FC.pink, sq: 0.8 }); }

  // =========== the near antler: the great one, its tines still sharp
  const N = [[[[0, 12], [-14, -70], [-70, -150], [-120, -240], [-110, -330], [-50, -395]], [33, 31, 30, 27, 20, 4]], [[[-6, -40], [70, -70], [122, -150], [120, -230]], [22, 19, 13, 3]], [[[-52, -120], [30, -180], [70, -270], [60, -350]], [22, 19, 13, 3]], [[[-112, -210], [-60, -290], [-10, -330], [6, -400]], [18, 14, 10, 3]], [[[-116, -230], [-200, -260], [-270, -330], [-280, -405]], [22, 18, 12, 3]], [[[-112, -320], [-170, -370], [-180, -415]], [13, 9, 3]], [[[-206, -262], [-280, -262], [-340, -310]], [12, 9, 2]], [[[120, -158], [168, -190], [190, -250]], [10, 7, 2]]];
  antler('antler_n', Pn, bone, N); burr(Pn, bone, 1.02);
  // velvet, still coming off in strips
  for (const [x, y, l, a] of [[-150, -246, 70, 0.1], [40, -190, 54, -0.1], [-96, -300, 60, 0.05]]) { const p = add(Pn, mul([x, y], AK)), q = v => v.map(z => add(p, rot(z, a))); f.flat(q([[-9, -8], [9, -6], [8, l * 0.4], [11, l * 0.8, 1], [3, l * 0.66], [-3, l, 1], [-8, l * 0.5]]), '#6b3f42', { stroke: INK, sw: 2.2 }); f.stroke(q([[4, 0], [3, l * 0.3], [5, l * 0.6]]), 3.4, '#a4686a', { op: 0.75 }); }
  for (const [x, y, w, l, n] of [[-60, -140, 70, 120, 14], [-230, -286, 70, 100, 12], [96, -110, 56, 84, 10], [-6, -300, 50, 74, 8], [-112, -330, 50, 60, 8]]) mossy(add(Pn, mul([x, y], AK)), w * 1.2, l * 1.2, n);
  for (const [x, y, a, s, c] of [[-130, -200, 2.7, 58, 'pink'], [-112, -166, 2.6, 46, 'yel'], [-140, -232, 2.9, 40, 'lilac'], [66, -52, 1.0, 40, 'lilac'], [-250, -322, -1.8, 34, 'yel'], [-88, -368, 2.9, 32, 'pink']]) B.fan(f, add(Pn, mul([x, y], AK)), a, s * 1.25, 1, { c: FC[c], sq: 0.82 });
  for (const [x, y, r, c, a] of [[-34, -104, 30, '#a8788a', 0.4], [-68, -92, 22, '#86799c', 1.8], [-196, -262, 26, '#7d5a58', 0.9]]) { const p = add(Pn, mul([x, y], AK)); for (const t of [0.4, 2.6, 4.4]) Gd.leaf(add(p, rot([r * 0.7, 0], t + a)), t + a, r, '#4e5638'); Gd.rose(p, r, c, a); }
  for (const [x, y, r, a, k, i] of [[-100, -262, 19, -1.9, 1, 0], [-22, -62, 15, -1.6, 0.8, 1], [40, -186, 13, -0.9, 0.7, 2], [-178, -248, 13, 0.3, 0.5, 3]]) B.eyeH(f, add(Pn, mul([x, y], AK)), r * 1.15, a, Object.assign({ c: iris[i], k }, { lid: '#a3957c', lidD: '#352b2c', lidL: '#e8dcbc' }));

  // =========== the Tooth, driven into the fork between the brow tine and the one above it, grown fast there
  f.bone('tooth'); { const c = add(Pn, [50, -166]), F = frame(c, 0.22, 1.2), iv = pal('#d8c79c', { d: '#94805e', dd: '#4a3b30', l: '#fbf2d4' });
    B.form(f, F([[-40, -38], [-26, -54], [-8, -44], [8, -56], [28, -52], [44, -34], [46, -8], [36, 10], [32, 42], [22, 74, 1], [12, 62], [6, 28], [-4, 26], [-12, 60], [-22, 78, 1], [-34, 50], [-34, 12], [-46, -10]]), { fill: iv.c, shadow: iv.d, light: iv.l, shade: 0.4, maxShade: 20, inkW: 2.8, inkHeavy: 5.6, hatch: false, cast: true }, () => { f.flat(F([[-50, -20], [-20, -8], [10, -6], [50, -16], [50, 90], [-50, 90]]), iv.d, { op: 0.55 }); f.flat(F([[-50, 8], [50, 4], [50, 90], [-50, 90]]), '#7a6446', { op: 0.5 }); f.stroke(F([[-26, -52], [-14, -30], [-20, -10]]), 5, iv.dd, { op: 0.7 }); f.stroke(F([[8, -54], [6, -32], [16, -14]]), 5, iv.dd, { op: 0.7 }); f.flat(F([[14, -46], [32, -40], [38, -20], [24, -24]]), '#fffbe8', { op: 0.9 }); f.line(F([[-30, -20], [-16, 2], [-24, 24], [-16, 44]]), 2.2, INK, { op: 0.8 }); f.line(F([[-16, 2], [-2, 6]]), 1.8, INK, { op: 0.7 }); });
    f.bone('antler_n'); B.cords(f, [[F([[-60, 10], [-20, 18], [20, 10], [60, 16]]), 9], [F([[-56, -14], [-20, -4], [18, -12], [54, -8]]), 7], [F([[-40, 40], [0, 34], [44, 38]]), 7]], { col: '#d9cdbd' }); B.bloom(f, F([[-34, 20]])[0], 20, 12, { n: 9, k: 1.2 }); }
  // spore, coming down
  f.bone('root'); for (let i = 0; i < 90; i++) { const p = [rnd(f, 260, 1560), rnd(f, 60, 1400)]; f.flat(ell(p, rnd(f, 1.8, 4), rnd(f, 1.6, 3.4), 0, 6), i % 3 ? '#d2c693' : '#c29aa6', { op: 0.55 }); }
  return W3.tidy(f);
}
module.exports = { build: antleredMother, heroes: [{ key: 'antlered_mother', name: 'The Antlered Mother', tier: 'ruler', w: W, h: H, flip: true, build: antleredMother }] };
