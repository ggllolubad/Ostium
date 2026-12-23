// World XV, the Rift Hound, redrawn (2026-12-23). "It comes through the tears in the sky. Things that should not be followed it."
// A coursing hound of the kind that runs by sight, so it has grown eyes to do it with: no two alike, and not all of them a dog's. Its body is
// night with weight in it: ribs, haunch and tendon are there, and stars go on inside. It came through the painted vault of heaven, and a rag
// of that vault, dusk-violet with its gilt stars, still hangs over its shoulders as a caul hangs on a calf. Its edges have not finished
// arriving: along the back and hocks they come away in shreds.
// Facing right, near side to us: croup, tucked loin, deep keel, long neck held low and level, head turned a little to us. Standing on three
// feet; the near forepaw is lifted and folded, about to be put down. Far legs behind the trunk. Bones as before.
'use strict';
const S = require('./kit_skyA');
const { E, INK, TN, VIO, cap, egg, folds, solid, clipDraw, half, share, rnd, ridge, cut, bump, eye, shred, rimlit, stars, vburn } = S;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const GY = 1068, V = ['#a58ae6', '#46356f', '#1f1737', '#0d0918', '#040206'], VF = ['#5d4a92', '#2a2049', '#140f26', '#090612', '#030205'], SKY = ['#d9d0ee', '#9d92c4', '#665b90', '#3f365f', '#1f1933'];
const TH = [0.985, 0.9, 0.66, 0.33];
function hound() {
  const f = new Fig(S.base(1504, 1100, { inkW: 1.8, inkHeavy: 4 }));
  const L = { hn: [[330, 672], [436, 796], [292, 912], [322, 1036]], hf: [[356, 668], [500, 786], [396, 906], [442, 1034]], fn: [[716, 742], [664, 846], [788, 888], [742, 976]], ff: [[690, 742], [650, 850], [668, 952], [664, 1038]] };
  f.joint('spine_1', [330, 650]).joint('spine_2', [540, 650], 'spine_1').joint('neck', [728, 640], 'spine_2').joint('head', [868, 640], 'neck').joint('jaw', [890, 690], 'head').joint('tail_1', [270, 640], 'spine_1').joint('tail_2', [136, 646], 'tail_1');
  for (const k of ['fn', 'ff', 'hn', 'hf']) f.joint(`leg_${k}_1`, L[k][0], k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, L[k][1], `leg_${k}_1`).joint(`leg_${k}_3`, L[k][2], `leg_${k}_2`);
  // the floor: its shadow, and the slits its claws have opened in it
  f.bone('root'); S.footing(f, [500, GY + 4], 330, { ry: 10, chips: 0 }); for (const [x, l] of [[352, 46], [474, 40], [700, 44]]) { f.flat([[x - l, GY + 3, 1], [x - l * 0.3, GY - 2], [x + l * 0.5, GY - 1], [x + l * 1.2, GY + 4, 1], [x + l * 0.3, GY + 8], [x - l * 0.5, GY + 8]], '#040206', { stroke: VIO.d, sw: 2.4 }); f.line([[x - l * 0.7, GY + 7], [x, GY + 9], [x + l * 0.8, GY + 6]], 1.6, VIO.l, { op: 0.8 }); }
  // ---- a leg: hip or shoulder, long bones, a rope of tendon, a long hare foot on hooked claws
  const leg = (k, r, t, far, x = []) => { const [A, B, C, D] = L[k], b = [1, 2, 3].map(i => `leg_${k}_${i}`), u = norm(sub(B, A)), v = norm(sub(C, B)), w = norm(sub(D, C)), m1 = norm(add(u, v)), m2 = norm(add(v, w)), up = k === 'fn', fa = up ? 1.75 : 0.08, F = frame(add(D, up ? [2, 8] : [6, GY - 14 - D[1]]), fa, 1), s = far ? 0.93 : 1;
    const toes = [0, 1, 2, 3].map(i => { const y = up ? (i - 1.5) * 9 : -i * 3.4, x0 = up ? 10 : 4 + i * 11; return F([[x0 - 12, y - 7], [x0 + 14 * s, y - (up ? 2 : 6)], [x0 + 30 * s, y + (up ? 3 : 5)]]); });
    // it comes undone at the back of the hock and wrist
    f.bone(b[2]); const nb = [-Math.abs(w[1]), w[0] * 0.3]; const sh0 = f.r() * 0.3; for (const [q, ll, ww, bb] of [[0.04 + sh0, 40, 13, 0.8], [0.3 + sh0, 24, 9, 0.7]]) { const p = add(lerp(C, D, q), mul(nb, r[4] * 0.62)); shred(f, p, Math.PI - 0.15 - q, ll * rnd(f, 0.8, 1.2), ww, { b: bb, lit: far ? VIO.d : VIO.m }); }
    for (const T of toes) { const a = Math.atan2(T[2][1] - T[1][1], T[2][0] - T[1][0]); S.claw(f, add(T[2], rot([-3, up ? 0 : -1], a)), a + (up ? 0.3 : -0.12), 27 * s, 9 * s, 1); }
    const M = [cap([A, lerp(A, B, 0.5), B], [r[0], r[1], r[2]], 1), cap([B, lerp(B, C, 0.4), C], [r[2] * 0.96, r[3], r[4]], 1), cap([C, lerp(C, D, 0.55), D], [r[4] * 0.95, r[5], r[6]], 1), ...toes.map(T => cap(T, [10 * s, 10.5 * s, 8 * s], 1)), cap([D, F([[8, -4]])[0]], [r[6], 13 * s], 1), ...x];
    share(f, () => { const I = solid(f, M, t, { step: 2.8, pen: 1.1, soft: 15, th: TH, hatch: 8, within: up ? [] : [(x, y) => GY + 1 - y], open: p => E.len(sub(p, A)) < r[0] * 1.02 }); stars(f, I.d, I.bb, 34); if (!far) rimlit(f, I, { w: 2.8, keep: p => E.len(sub(p, A)) > r[0] }); else rimlit(f, I, { w: 2.2, col: VIO.d, hot: VIO.m, keep: p => E.len(sub(p, A)) > r[0] });
      for (const T of toes) f.stroke([add(T[1], [-6, -7]), add(T[1], [2, -8]), add(T[2], [-4, -5])], 2, far ? VIO.d : VIO.m, { op: 0.9 }); return I; }, [[b[0], half(B, mul(m1, -1), r[2])], [b[1], [half(B, m1, r[2]), half(C, mul(m2, -1), r[4])]], [b[2], half(C, m2, r[4])]]);
  };
  leg('hf', [70, 54, 36, 24, 17, 14, 15], VF, true, [bump(add(L.hf[2], [-7, -2]), 13, 15, 0.2, 9)]);
  leg('ff', [46, 36, 26, 21, 18, 14, 15], VF, true);
  // ---- tail: a whip of a thing; past its middle it is only shreds of itself
  { const T = [[300, 640], [232, 622], [166, 640], [112, 600], [92, 520], [128, 452]], R = [30, 20, 15, 11.5, 8, 2.5], C = half([140, 634], [1, 0.15], 13), D = half([140, 634], [-1, -0.15], 13); f.bone('tail_2'); for (const [u, a, l, w] of [[[104, 574], 3.9, 66, 13], [[94, 536], 4.1, 38, 8], [[100, 498], 4.4, 74, 14], [[118, 470], 5.4, 46, 9], [[124, 458], 4.75, 88, 13], [[126, 612], 3.5, 34, 8]]) shred(f, u, a, l, w, { b: 0.35 });
    share(f, () => { const I = solid(f, [cap(S.spline(T, 5), S.spline(T, 5).map((_, i, A) => { const t = i / (A.length - 1) * 5, j = Math.min(4, Math.floor(t)); return R[j] + (R[j + 1] - R[j]) * (t - j); }), 1)], V, { step: 2.4, pen: 1, soft: 6, th: TH, hatch: 7, open: p => p[0] > 284 }); rimlit(f, I, { w: 2.4, keep: p => p[0] < 270 }); }, [['tail_1', C], ['tail_2', D]]);
    f.bone('tail_2'); for (const p of [[150, 404], [166, 372], [120, 384]]) f.flat(S.jag(f, p, rnd(f, 3, 6), 6), '#050308', { stroke: VIO.m, sw: 1.2 }); }
  // ---- the trunk, one form from the croup to behind the ears
  const M = [egg([338, 676], 82, 80, 0.3, 72), cap([[330, 640], [450, 612], [580, 624]], [58, 50, 66], 1), egg([636, 706], 142, 112, 0.22, 98), egg([726, 716], 74, 84, 0.1, 70), cap([[690, 650], [784, 626], [876, 634]], [88, 60, 46], 1),
    bump([688, 690], 46, 92, 0.42, 26), bump([344, 690], 64, 78, 0.35, 18), cut([[618, 610], [640, 690], [648, 790]], [16, 22, 16], 0.6), ridge([[604, 600], [700, 580], [780, 580]], [13, 14, 9], 0.7), cut([[720, 640], [790, 646], [860, 656]], [8, 11, 7], 0.8), ridge([[730, 664], [800, 668], [866, 676]], [8, 10, 8], 0.7),
    ...[0, 1, 2, 3, 4, 5].flatMap(i => [ridge([[600 - i * 27, 640 + i * 3], [574 - i * 24, 704], [592 - i * 24, 776 - i * 15]], [5, 7.5, 5], 0.8)]), ...[0, 1, 2, 3, 4, 5].map(i => bump([370 + i * 34, 594 - Math.sin(i / 5 * 3.1) * 12 + i * 1], 12, 9, -0.1, 5)), cut([[400, 660], [420, 720], [396, 770]], [14, 20, 14], 0.5)];
  const c1 = [548, 650], c2 = [772, 650], dn = norm([0.74, -0.67]); let B;
  // belly's edge coming away
  f.bone('spine_2'); for (const [x, y, l, w, b] of [[604, 804, 70, 16, 0.4], [626, 808, 36, 9, 0.3], [552, 780, 44, 11, 0.5], [676, 806, 30, 9, 0.2]]) shred(f, [x, y], 2.1, l, w, { b, lit: VIO.m });
  // hackles first: they stand behind the ridge of the back
  for (const [bone, n, x0, x1, y0, y1, l0, l1] of [['spine_1', 9, 318, 530, 596, 566, 46, 96], ['spine_2', 7, 556, 730, 564, 560, 40, 90], ['neck', 7, 752, 862, 566, 580, 40, 78]]) { f.bone(bone); for (let i = n - 1; i >= 0; i--) { const t = (i + f.r() * 0.6) / n; shred(f, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 9], -2.5 - 0.35 * f.r(), rnd(f, l0, l1) * (i % 3 ? 0.6 : 1), rnd(f, 10, 22), { b: 0.28 + f.r() * 0.42, lw: 1.8 }); } }
  share(f, () => { B = solid(f, M, V, { step: 3, pen: 1.15, soft: 24, th: TH, hatch: 8.5, cast: true, open: p => p[0] > 868 }); stars(f, B.d, B.bb, 240, { k: 1.15, keep: p => B.lam(...p) < 0.6 }); rimlit(f, B, { w: 3.4, keep: p => p[0] < 868 });
    clipDraw(f, B.d, () => { for (const [p, a, l] of [[[600, 640], 1.9, 90], [[420, 630], 2.2, 60]]) vburn(f, p, a, l, 3, { scorch: false, dark: '#0a0612' }); }); return B; }, [['spine_1', half(c1, [-1, 0], 34)], ['spine_2', [half(c1, [1, 0], 34), half(c2, mul(dn, -1), 30)]], ['neck', half(c2, dn, 30)]]);
  // ---- near hind
  leg('hn', [80, 62, 40, 27, 19, 15.5, 16], V, false, [bump(add(L.hn[2], [-8, -2]), 14, 17, 0.2, 11), ridge([lerp(L.hn[1], L.hn[2], 0.45), add(L.hn[2], [-10, -8])], [7, 8], 0.9), cut([[392, 700], [404, 770], [396, 810]], [10, 14, 9], 0.6), ridge([[300, 690], [350, 780], [420, 812]], [10, 12, 8], 0.6)]);
  leg('fn', [54, 42, 29, 24, 20, 15.5, 16], V, false, [ridge([[690, 770], [668, 830]], [11, 9], 0.8), bump(add(L.fn[1], [-14, 6]), 17, 15, 0.3, 11), ridge([lerp(L.fn[1], L.fn[2], 0.1), lerp(L.fn[1], L.fn[2], 0.85)], [8, 5], 0.8), bump(L.fn[2], 17, 17, 0, 8)]);
  // ---- the caul: a rag of heaven's painted vault, over the withers and down the near side; torn along three edges, stiff with paint
  f.bone('spine_2'); { const top = [[528, 640], [538, 606], [566, 580], [600, 564], [652, 555], [706, 557], [752, 566]], edge = [[752, 566], [796, 562], [776, 592], [812, 622], [778, 634], [790, 682], [752, 688], [772, 744], [736, 728], [742, 790], [708, 752], [700, 812], [688, 878], [672, 800], [662, 752], [640, 806], [626, 738], [604, 716], [574, 776], [566, 712], [544, 690], [492, 716], [522, 666], [528, 640]], W = [...top.slice(1), ...S.rag(f, edge, 6, 13).slice(1)];
    const I = solid(f, [cap([[560, 616], [660, 590], [790, 606]], [50, 54, 46], 0.9), cap([[590, 650], [690, 680], [740, 660]], [100, 104, 70], 0.55), cap([[690, 700], [690, 860]], [50, 30], 0.5), ...folds([[[[694, 562], [676, 640], [682, 740], [690, 870]], 10, 1.2, { open: 1 }], [[[744, 572], [728, 650], [738, 760]], 8, 1.1, { open: 1 }], [[[640, 562], [616, 650], [636, 780]], 10, 1.2, { open: 1 }], [[[590, 574], [560, 640], [512, 706]], 9, 1.1, { open: 1 }], [[[668, 560], [656, 610], [662, 670]], 6, 0.9], [[[716, 562], [706, 620], [712, 700]], 6, 0.9], [[[612, 566], [592, 620], [588, 740]], 6, 0.9]], f.L)], SKY, { step: 2.7, pen: 1.1, soft: 14, th: [0.97, 0.84, 0.56, 0.24], within: [W], cast: true, hatch: 8.5,
      after: () => { for (let i = 0; i < 60; i++) { const p = [500 + f.r() * 300, 560 + f.r() * 300], l = 8 + f.r() * 26; f.stroke([p, add(p, [l * 0.1, l * 0.5]), add(p, [-l * 0.06, l])], 1 + f.r() * 3, SKY[i % 4 ? 3 : 1], { op: 0.35 }); }   // the brush it was laid on with
        for (const [x, y, r, a, n] of [[606, 634, 15, 0.2, 6], [652, 612, 8, 0.7, 5], [704, 636, 17, 0.1, 6], [660, 694, 13, 0.5, 5], [730, 698, 9, 0.9, 6], [560, 668, 9, 0.4, 5], [618, 706, 7, 0, 5], [696, 768, 11, 0.6, 6], [748, 606, 9, 0.3, 5], [686, 822, 7, 0.8, 5], [768, 646, 6, 0, 5], [580, 604, 6, 1, 5]]) S.gstar(f, [x, y], r, a, n);
        for (let i = 0; i < 9; i++) S.crackle(f, [500 + f.r() * 280, 570 + f.r() * 230], f.r() * 6, 20 + f.r() * 40, 1.1, { lit: SKY[0], col: SKY[4], lop: 0.35 }); } }); S.edges && 0; }
  // ---- the head, long as a borzoi's. jaw first, hung open a hand's breadth
  const HF = frame([884, 652], 0.2, 1), h = p => HF([p])[0], HT = { step: 2.2, pen: 1, soft: 9, th: TH, hatch: 6.4 };
  f.bone('head'); f.flat(HF([[10, 14], [60, 16], [150, 24], [146, 40], [70, 58], [14, 48]]), '#12070f'); f.flat(HF([[20, 22], [80, 26], [140, 28], [120, 40], [60, 50], [20, 44]]), '#3b1c3c');
  f.bone('jaw'); { f.flat(HF([[14, 42], [60, 44], [110, 46], [138, 52], [120, 60], [60, 62], [20, 58]]), '#6b3a68', { stroke: INK, sw: 1.4 }); f.stroke(HF([[30, 47], [70, 47], [114, 50]]), 4, '#a676a0', { op: 0.8 });
    for (const [x, l, w] of [[136, 26, 7], [122, 12, 6], [106, 15, 7], [90, 13, 7], [72, 17, 8.5], [54, 13, 8]]) f.flat(HF([[x - w * 0.6, 60, 1], [x - w * 0.2, 60 - l * 0.6], [x + 2, 60 - l, 1], [x + w * 0.5, 60 - l * 0.4], [x + w * 0.6, 60, 1]]), '#e6dfe6', { stroke: INK, sw: 1.3 });
    const I = solid(f, [cap(HF([[-6, 40], [40, 66], [96, 66], [142, 62]]), [22, 17, 11, 7.5], 1), ridge(HF([[30, 58], [90, 57], [140, 55]]), [5, 4.5, 4], 0.9)], V, Object.assign({}, HT, { open: p => E.len(sub(p, h([-6, 40]))) < 21 })); rimlit(f, I, { w: 2.2, dir: [0.3, -0.9], keep: p => E.len(sub(p, h([-6, 40]))) > 24 }); rimlit(f, I, { w: 1.8, dir: [0.4, 0.9], col: VIO.d, hot: VIO.m }); for (const [x, l, w] of [[56, 40, 11], [70, 22, 7], [28, 30, 10]]) shred(f, h([x, 78]), 2.2, l, w, { b: 0.35, lit: VIO.m }); }
  f.bone('head');
  // ears: laid back, one split
  { const I = solid(f, [cap(HF([[-26, -34], [-62, -62], [-104, -72]]), [17, 15, 4], 0.7)], VF, HT); rimlit(f, I, { w: 2.2, col: VIO.d, hot: VIO.m }); }
  const I = solid(f, [egg(h([0, 0]), 50, 45, 0.2, 42), cap(HF([[8, 4], [70, 8], [126, 14], [156, 18]]), [36, 22, 16.5, 13], 1), bump(h([162, 12]), 13, 11, 0.2, 9), ridge(HF([[12, -26], [44, -16], [70, -10]]), [11, 10, 7], 0.9), ridge(HF([[2, 20], [40, 24], [74, 24]]), [10, 10, 7], 0.7), cut(HF([[30, 2], [62, 8], [92, 10]]), [10, 11, 7], 0.8), cut(HF([[-24, -8], [-8, 20], [-14, 44]]), [8, 11, 8], 0.6), cut(HF([[74, 24], [112, 29], [146, 30]]), [4, 4, 4], 0.9), ridge(HF([[60, -4], [100, 2], [140, 4]]), [6, 5, 5], 0.5),
    ...[0, 1, 2, 3].map(i => cut(HF([[84 + i * 13, 2], [80 + i * 13, 12], [88 + i * 13, 20]]), [2.4, 3, 2.2], 0.9))], V, Object.assign({}, HT, { cast: true, open: p => { const q = rot(sub(p, [884, 652]), -0.2); return q[0] < -28 && q[1] > -26; } }));
  stars(f, I.d, I.bb, 26, { keep: p => I.lam(...p) < 0.6 }); rimlit(f, I, { w: 2.6, keep: p => rot(sub(p, [884, 652]), -0.2)[0] > -36 });
  // lip, gum and upper teeth: long ones in front, a carnassial behind
  f.flat(HF([[26, 27], [80, 30], [130, 33], [160, 31], [158, 37], [128, 40], [78, 38], [28, 36]]), '#5c3059', { stroke: INK, sw: 1.3 }); f.stroke(HF([[40, 31], [90, 33.5], [150, 34]]), 2, '#a676a0', { op: 0.75 });
  for (const [x, l, w, b] of [[154, 14, 6, 1], [144, 30, 9, -3], [130, 12, 6, 0], [116, 15, 7.5, -1], [100, 13, 7.5, -1], [82, 19, 10, -2], [62, 15, 9, -1], [44, 11, 8, 0]]) { f.flat(HF([[x - w * 0.6, 35, 1], [x - w * 0.4, 35 + l * 0.5], [x + b, 35 + l, 1], [x + w * 0.4, 35 + l * 0.45], [x + w * 0.6, 35, 1]]), '#efe8ee', { stroke: INK, sw: 1.3 }); f.line(HF([[x - w * 0.2, 37], [x - w * 0.1 + b * 0.5, 35 + l * 0.6]]), 1.4, '#9d8fae', { op: 0.8 }); }
  f.stroke(HF([[52, 44], [54, 62], [51, 84], [52, 108]]), 1.7, '#d9ccf2', { op: 0.7 });
  f.flat(HF([[158, 2], [170, 4], [174, 12], [168, 20], [158, 18]]), '#0a0710', { stroke: INK, sw: 1.4 }); f.flat(HF([[163, 10], [170, 9], [169, 15]]), '#000'); f.stroke(HF([[158, 2], [166, 2], [172, 7]]), 2.2, VIO.l);
  { const J = solid(f, [cap(HF([[-14, -36], [-50, -54], [-96, -50]]), [20, 18, 4], 0.8), cut(HF([[-18, -34], [-50, -48], [-84, -49]]), [8, 9, 3], 0.9)], V, Object.assign({}, HT, { cast: true })); rimlit(f, J, { w: 2.4 }); f.flat(HF([[-60, -66, 1], [-54, -52], [-66, -48, 1], [-72, -60, 1]]), '#706f6c00'); }
  // ---- the eyes: the dog's own first, then the others, in the order they came
  const lid = ['#a48bd6', '#5b4691', '#2b2047', '#140e24', '#060409'], EY = (p, r, a, o) => eye(f, h(p), r, 0.2 + a, Object.assign({ lid, thick: 0.36 }, o));
  EY([40, -7], 20, 0.1, { open: 0.85, look: [0.5, 0.1], iris: ['#3b2208', '#c98f2c', '#ffe39a'], pupil: 'slit', size: 0.62, white: ['#efe2cc', '#c4b0a8', '#806f86', '#3b2f4a'], lash: 'none' });
  EY([12, -14], 12, -0.25, { open: 0.7, look: [0.2, -0.5], iris: ['#1d1030', '#7b4cc2', '#d8b8ff'], pupil: 'round', dil: 0.6 });
  EY([74, 4], 8.5, 0.35, { open: 0.95, look: [0.7, 0.3], iris: ['#20303a', '#8fb4c4', '#eefaff'], pupil: 'round', dil: 0.3, size: 0.46, lash: 'none' });
  EY([20, 12], 9.5, 0.3, { open: 0.5, look: [-0.5, 0.2], iris: ['#2c1a10', '#7a5232', '#c99a68'], pupil: 'round', lash: 'both', weep: [[0.2, 20]] });
  EY([-12, -2], 10.5, -0.1, { open: 0.02, lash: 'up' });
  EY([56, -20], 6.5, 0.1, { open: 0.8, look: [0.4, -0.6], iris: ['#3a1020', '#a83a5c', '#ff9ab4'], pupil: 'bar', lash: 'none' });
  EY([-20, 22], 7, 0.5, { open: 0.9, look: [0, 0.4], pupil: 'none', blank: false, white: ['#f7f2ff', '#cbbfe2', '#8d80ac', '#4f4470'], lash: 'none', veins: 3 });
  EY([97, 12], 5, 0.2, { open: 0.75, look: [0.8, 0], iris: ['#1d1030', '#8e5ad6', '#e8d2ff'], pupil: 'star', lash: 'none', veins: 2 });
  f.bone('neck'); eye(f, [806, 636], 11, -0.35, { lid, open: 0.55, look: [-0.7, 0.2], iris: ['#0e2a24', '#4f9a84', '#b7f0dc'], pupil: 'split', lash: 'up' }); eye(f, [838, 664], 6.5, 0.4, { lid, open: 0.75, look: [0.6, 0], iris: ['#3b2208', '#b9822a', '#ffe39a'], pupil: 'round', lash: 'none' });
  return S.tidy(f);
}
module.exports = { build: hound, heroes: [{ key: 'rift_hound', name: 'Rift Hound', tier: 'large', w: 1080, h: 1100, flip: true, build: hound }] };
