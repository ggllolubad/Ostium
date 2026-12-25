// World XII, the Lead Dog, redrawn (2026-12-23). "It still leads the team. The team is behind it somewhere."
// A big old sledge dog leaning into the breast strap with everything it has: shoulders down below the hips, neck low, the near foreleg reaching,
// the far one under the chest and thrusting, hind claws dug in. The tail is clamped forward over the back as such dogs carry it. The harness is
// real: a breast strap round the base of the neck, two traces drawn back along the ribs, a girth behind the elbows, and where they meet over the
// croup a toggle, from which the braided line runs back, dead straight, to a clean cut in the air. Its near ear went the same way.
// Skeleton (near = its right side): shoulder point low at the breast, elbow at the ribs, wrist, short pastern, toes; hip, stifle at the flank,
// hock well back and off the ground. Booties of hide on two feet only; ice balled in the toes of the others. Facing right. Bones as before.
'use strict';
const Q = require('./kit_silenceA');
const { E, INK, F, FF, FM, HIDE, HIDEF, BLACK, BONE, HOOF, GUM, TH, cap, egg, ridge, cut, bump, solid, share, half, side, fur, hang, rind, rimeOn, needles, ice, ices, clipDraw, rnd } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const GY = 1068, LE = ['#bdb6ab', '#857f78', '#57534f', '#36343a', '#1b1b21'];
function leadDog() {
  const f = new Fig(Q.base(1231, 1100, { inkW: 1.9, inkHeavy: 4.2, wobble: 1.6 }));
  const L = { hf: [[462, 748], [556, 872], [462, 962], [488, 1034]], hn: [[430, 756], [508, 890], [364, 968], [370, 1040]], ff: [[764, 806], [738, 914], [700, 1006], [692, 1040]], fn: [[806, 812], [812, 926], [912, 990], [946, 1030]] };
  f.floorY = GY - 2;
  f.joint('spine_1', [450, 740]).joint('spine_2', [620, 760], 'spine_1').joint('neck', [806, 776], 'spine_2').joint('head', [884, 796], 'neck');
  const S = 186, HF = frame([896, 780], 0.4, S), one = p => HF([p])[0];
  f.joint('jaw', one([0.26, 0.24]), 'head').joint('ear', one([0.06, -0.1]), 'head').joint('tail', [384, 694], 'spine_1').joint('line', [404, 690], 'spine_1');
  for (const [k, l] of Object.entries(L)) f.joint(`leg_${k}_1`, l[0], k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, l[1], `leg_${k}_1`).joint(`leg_${k}_3`, l[2], `leg_${k}_2`);
  f.bone('root'); for (const [x, w] of [[514, 44], [398, 48], [712, 40], [980, 46]]) Q.press(f, x, GY + 1, w, { n: 9 });

  // ---- a paw: four toes, each round in itself, blunt claws driven in; or a bootie of hide drawn tight at the wrist
  const paw = (k, dx, a, t, far) => { const D = L[k][3], b = `leg_${k}_3`; f.bone(b); const c = [D[0] + dx, GY - 18], G = frame(c, a, 1), M = [cap([D, lerp(D, c, 0.5), G([[-6, 0]])[0]], [18, 21, 22], 1), ...[0, 1, 2, 3].map(i => egg(G([[8 + i * 12, 3 - (i === 1 || i === 2 ? 3 : 0)]])[0], 17, 14.5, a + 0.3, 14)), ...[0, 1, 2].map(i => cut(G([[14 + i * 12, -12], [19 + i * 12, 12]]), [3, 4], 1))];
    const I = solid(f, M, t, { step: 2.4, pen: 0.95, soft: 6, hatch: 0, th: TH, within: [(x, y) => GY - y], open: p => p[1] < D[1] + 4 }); fur(f, I, t, () => norm([0.55, 0.8]), { g: 8, len: 15, w: 4.6, edge: 6, quiet: 0.6, ink: 1.2, free: p => p[1] < c[1] + 4 && p[1] > D[1] + 6 });
    for (let i = 0; i < 4; i++) { const p = G([[20 + i * 12.5, 8 - (i === 1 || i === 2 ? 2 : 0)]])[0]; f.part([add(p, [-4, -4]), add(p, [5, -4]), [...add(p, [15, 9]), 1], add(p, [4, 6]), add(p, [-4, 4])], { fill: far ? '#23242c' : '#34363f', shadow: '#0f1015', light: '#8b8f9a', shade: 0.4, inkW: 1.2, inkHeavy: 2, hatch: false, cast: false }); }
    for (const x of [6, 22, 40]) Q.floe(f, [c[0] + x, GY - 5], 6 + f.r() * 5, 5, { sw: 1.2, needles: false }); };
  const boot = (k, dx, t) => { const D = L[k][3], C = L[k][2]; f.bone(`leg_${k}_3`); const X = (x, y) => [D[0] + dx + x, GY - y], M = [cap([lerp(C, D, 0.35), D, X(-4, 20)], [19, 22, 24], 1), egg(X(16, 17), 37, 18, 0.02, 20), ...Q.folds([[[X(-24, 40), X(0, 34), X(18, 42)], 3.4, 1], [[X(-26, 26), X(-6, 22), X(10, 32)], 3.4, 1], [[X(14, 34), X(24, 22), X(20, 6)], 3.4, 1], [[X(32, 30), X(40, 18), X(36, 6)], 3, 0.9]], f.L)];
    const I = solid(f, M, t, { step: 2.3, pen: 0.95, soft: 8, hatch: 7, within: [(x, y) => GY - y], open: () => false }); clipDraw(f, I.d, () => { f.line([X(-28, 6), X(10, 4), X(56, 8)], 1.4, INK, { dash: '4 3', op: 0.8 }); f.flat([X(30, 0), X(38, 12), X(56, 10), X(60, 0)], t[4], { op: 0.5 }); });
    const w = lerp(C, D, 0.62), d = norm(sub(D, C)), n = [-d[1], d[0]]; for (const s of [-3, 5]) { const q = [add(w, add(mul(n, 23), mul(d, s))), add(w, add(mul(n, 0), mul(d, s + 4))), add(w, add(mul(n, -23), mul(d, s)))]; f.line(q, 6, INK); f.line(q, 3.2, BLACK[2]); f.line(q.map(p => add(p, [0.8, -0.9])), 1.2, '#a9a7a4'); } const kn = add(w, mul(n, 8)); f.line([kn, add(kn, [-8, 14]), add(kn, [-6, 26])], 4, INK); f.line([kn, add(kn, [-8, 14]), add(kn, [-6, 26])], 2, BLACK[1]); f.line([kn, add(kn, [5, 12]), add(kn, [9, 20])], 4, INK); f.line([kn, add(kn, [5, 12]), add(kn, [9, 20])], 2, BLACK[1]); needles(f, [X(10, 38), X(30, 32), X(50, 20)], 8, { gap: 2.6 }); };
  const legs = (k, t, o = {}) => { const l = L[k], h = k[0] === 'h', C = l[2], r = h ? [86, 64, 43, 27, 20, 16, 17] : [56, 42, 32, 26, 21, 18, 17], u = norm(sub(C, l[1])), n = [-u[1], u[0]];
    const x = h ? [bump(add(C, [-8, -1]), 16, 18, 0.3, 10), ridge([lerp(l[1], C, 0.5), add(C, [-10, -8])], [7, 8], 0.9), cut([add(lerp(l[1], C, 0.5), mul(n, -9)), add(C, [2, -16])], [5, 6], 0.8)] : [bump(C, 18, 19, 0, 8), bump(add(l[1], [-18, -2]), 18, 22, 0, 12), ridge([lerp(l[1], C, 0.15), lerp(l[1], C, 0.75)], [11, 7], 0.7)];
    return Q.leg(f, l, r, t, [`leg_${k}_1`, `leg_${k}_2`, `leg_${k}_3`], Object.assign({ f: x, so: { step: 2.7, soft: 16 }, fur: { g: 10, len: 23, w: 6, edge: 10, quiet: 0.6 } }, o)); };
  legs('hf', FF, { open: p => p[1] < 830 || p[1] > 1006 }); boot('hf', 12, HIDEF); legs('ff', FF, { open: p => p[1] < 850 || p[1] > 1006 });
  boot('ff', 14, HIDEF);

  // ---- the line first, for it passes behind the tail: two strands of hide laid together, and then nothing
  f.bone('line'); { const A = [402, 692], B = [44, 634], d = norm(sub(B, A)), n = [-d[1], d[0]], N = 40, LN = E.len(sub(B, A)), at = (u, v) => add(add(A, mul(d, u * LN)), mul(n, v)); f.line([A, B], 17, INK, { straight: true }); f.line([A, B], 12, LE[2], { straight: true });
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, w = 0.6 / N; f.flat([at(u - w, 5.6), at(u - w * 0.2, 5.8), at(u + w * 1.4, -5.2), at(u + w * 0.5, -5.8)], i % 2 ? LE[1] : LE[0]); f.line([at(u - w * 1.05, 5.8), at(u + w * 0.45, -6)], 1.7, INK, { op: 0.9 }); } f.line([at(0, 5), at(1, 5)], 2.4, LE[4], { op: 0.7 });
    f.flat([at(0.994, -8.4), at(1.004, -8), at(1.008, 0), at(1.004, 8), at(0.994, 8.4)].map(p => [...p, 1]), '#07070b'); for (const v of [-3.4, 0.6, 4]) f.flat(ell(at(1.004, v), 1.6, 1.8, 0, 6), '#6a6478'); // cut square: the ends of the strands
    rind(f, [at(0.94, 6), at(0.6, 6.4), at(0.2, 6.4)], 9); ices(f, [at(0.12, -5), at(0.5, -5), at(0.86, -5)], 7, 10, 44, 7); }

  // ---- the trunk
  const M = [egg([434, 752], 92, 86, 0.25, 78), cap([[420, 748], [560, 762], [700, 780]], [78, 84, 104], 0.96), egg([690, 806], 146, 108, 0.1, 98), egg([800, 812], 84, 98, 0.1, 80), cap([[770, 770], [840, 776], [902, 792]], [98, 88, 70], 1), bump([754, 716], 80, 44, 0.12, 22), bump([786, 806], 62, 84, 0.15, 22), bump([432, 762], 70, 74, 0.2, 18), cut([[540, 700], [552, 770], [540, 830]], [24, 34, 24], 0.42), cut([[704, 716], [704, 800], [724, 880]], [20, 30, 20], 0.42), ...[0, 1, 2, 3].map(i => ridge([[586 + i * 26, 742 + i * 2], [574 + i * 27, 796], [592 + i * 25, 850]], [6, 8, 6], 0.5))];
  const flow = p => { const s = Math.max(0, Math.min(1, (p[1] - 690) / 160)); return p[0] > 800 ? norm([-0.62, 0.6 + 0.3 * s]) : norm([-0.95 + 0.62 * s, 0.22 + 0.8 * s]); };
  const OL = Q.outlineOf(M, { soft: 28, step: 6 }), bot = x => { const l = OL.filter(p => Math.abs(p[0] - x) < 7).map(p => p[1]); return l.length ? Math.max(...l) : 880; };
  const row = (bone, x0, x1, n, l0, l1, w, t, up = 18, sw = 0) => { f.bone(bone); const X = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + f.r() * 0.8) / n).sort(() => f.r() - 0.5); for (const x of X) hang(f, x, bot(x) - up, rnd(f, l0, l1), w * rnd(f, 0.6, 1.3), t, { t: f.r() < 0.35 ? 1 : f.r() < 0.6 ? 2 : 3, sway: sw, p: 0.45 }); };
  row('spine_1', 498, 612, 9, 24, 58, 13, FM); row('spine_2', 620, 790, 14, 26, 72, 15, FM); row('neck', 806, 890, 11, 40, 92, 17, FM, 24, -0.1);
  const cA = [620, 770], cB = [820, 782], dB = norm([1, 0.2]); let B;
  share(f, () => { B = solid(f, M, F, { step: 3, pen: 1.1, soft: 28, th: TH, hatch: 0, cast: true, open: p => p[0] > 872 }); fur(f, B, F, flow, { g: 13, len: 38, w: 8.5, edge: 17, quiet: 0.58, stray: 0.5, th: TH, ink: 1.5, eg: 11 });
    clipDraw(f, B.d, () => { // the old bite over the shoulder: two bowed rows of pits and the seam between, hair grown back thin
      for (const [x, y, a] of [[742, 742, 0.3], [790, 768, 0.4]]) { const G = frame([x, y], a, 1); for (let i = 0; i < 4; i++) { const p = G([[-20 + i * 13, -6 + Math.abs(i - 1.5) * 6]])[0]; f.stroke([add(p, [-4, -7]), p, add(p, [2, 8])], 7, '#5c6470', { op: 0.75 }); f.stroke([add(p, [-3, -6]), p, add(p, [2, 7])], 3.4, '#c9c1c3'); f.stroke([add(p, [-1, -4]), add(p, [1, 5])].concat([add(p, [2, 8])]), 1.4, '#6a5d66'); } } }); return B; },
    [['spine_1', half(cA, [-1, 0], 30)], ['spine_2', [half(cA, [1, 0], 30), side(add(cB, mul(dB, 26)), mul(dB, -1), 30)]], ['neck', half(cB, dB, 30)]]);
  f.bone('spine_1'); rimeOn(f, B, [410, 672], [600, 682], 14); f.bone('spine_2'); rimeOn(f, B, [636, 684], [800, 680], 15); f.bone('neck'); rimeOn(f, B, [826, 690], [886, 722], 13);

  // ---- tail: a plume laid forward over the loins, its hair falling both ways from the curl
  f.bone('tail'); { const c = [[392, 706], [346, 646], [346, 566], [400, 516], [470, 524], [506, 578]], TS = Q.spline(c, 6), A = Q.arcLen(TS), T = A[A.length - 1], n = 24, r = [24, 32, 38, 40, 34, 14], P = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n * 5, a = Math.min(4, Math.floor(u)); P.push(Q.at(TS, A, T * i / n).p); R.push(r[a] + (r[a + 1] - r[a]) * (u - a)); }
    const fl = p => { let b = 0, m = 1e9; P.forEach((q, i) => { const d = E.len(sub(q, p)); if (d < m) { m = d; b = i; } }); const d = norm(sub(P[Math.min(n, b + 1)], P[Math.max(0, b - 1)])), o = norm(sub(p, P[b])); return norm(add(add(mul(d, 0.75), mul(o, 0.7)), [0, 0.3])); };
    for (const [i, l, w, s] of [[23, 62, 20, 0.1], [21, 74, 22, 0.05], [19, 66, 20, 0], [17, 58, 20, -0.05], [15, 50, 18, -0.1]]) hang(f, P[i][0], P[i][1] + 14, l, w, F, { t: i > 18 ? 1 : 2, sway: s });
    const I = solid(f, [cap(P, R, 1)], F, { step: 2.8, pen: 1.1, soft: 8, hatch: 0, th: TH, cast: true, open: p => p[1] > 690 }); fur(f, I, F, fl, { g: 12, len: 44, w: 9, edge: 34, quiet: 0.5, stray: 0.4, th: TH, ink: 1.5, eg: 9 }); rimeOn(f, I, [352, 548], [464, 494], 15); }

  // ---- near hind
  paw('hn', 32, 0.02, F, false); legs('hn', F, { fade: [[444, 690], [450, 790]], open: p => p[1] < 846 || p[1] > 1032, free: p => p[1] > 830 }); f.bone('leg_hn_1'); for (const [x, y, l, w] of [[392, 836, 62, 15], [410, 862, 70, 15], [376, 806, 50, 13], [440, 890, 54, 13], [480, 916, 40, 12]]) hang(f, x, y, l, w, F, { t: x < 400 ? 2 : 1, sway: -0.1, on: x > 390 }); f.bone('leg_hn_2'); hang(f, 366, 978, 26, 9, F, { t: 2 });

  // ---- near fore, reaching
  paw('fn', 34, 0.02, F, false); legs('fn', F, { fade: [[804, 772], [808, 856]], open: p => p[1] < 890 || (p[0] > 924 && p[1] > 1010), free: p => p[1] > 880 }); f.bone('leg_fn_1'); for (const [x, y, l, w] of [[784, 926, 46, 13], [796, 944, 40, 12], [770, 906, 36, 11]]) hang(f, x, y, l, w, F, { t: 2, on: true }); f.bone('leg_fn_2'); for (const [x, y, l] of [[840, 966, 30], [870, 984, 26]]) hang(f, x, y, l, 10, F, { t: 2 });

  // ---- harness
  const strap = (bone, q, w, o = {}) => { f.bone(bone); if (o.round) return clipDraw(f, B.d, () => strap(bone, q, w, Object.assign({}, o, { round: false }))); const C = Q.spline(q, 6), LT = o.t || LE; f.line(C.map(p => add(p, [-2, 5])), w + 4, '#10131b', { op: 0.32 }); f.line(C, w + 4, INK); f.line(C, w, LT[2]); f.line(C.map(p => add(p, mul(f.L, w * 0.22))), w * 0.42, LT[1]); f.line(C.map(p => add(p, mul(f.L, w * 0.38))), w * 0.14, LT[0], { op: 0.9 }); f.line(C.map(p => add(p, mul(f.L, -w * 0.32))), w * 0.24, LT[3], { op: 0.9 }); for (const s of [0.3, -0.3]) f.line(C.map((p, i) => { const d = norm(sub(C[Math.min(C.length - 1, i + 1)], C[Math.max(0, i - 1)])); return add(p, mul([-d[1], d[0]], s * w)); }), 1.1, '#d8d3c7', { dash: '3.4 3.4', op: 0.75 }); for (let i = 3; i < C.length - 2; i += 5) f.line([add(C[i], [-w * 0.2, -w * 0.42]), add(C[i], [0, 0]), add(C[i], [-w * 0.16, w * 0.42])], 1.2, INK, { op: 0.5 });
    for (const t of o.tuft || []) { const p = C[Math.floor(t * (C.length - 1))]; for (const dx of [-7, 1, 8]) f.stroke([add(p, [dx - 3, -w * 0.95]), add(p, [dx, -w * 0.2]), add(p, [dx - 2, w * 0.35])], 6.4, F[dx > 0 ? 0 : 1]); } };
  const toggle = (p, a, s = 1) => { const G = frame(p, a, s); f.part(G([[-19, -4], [-8, -5.6], [8, -5.6], [19, -4], [21, 0], [19, 4.4], [7, 6], [-7, 6], [-19, 4.4], [-21, 0]]), { fill: BONE[1], shadow: BONE[3], light: '#ffffff', shade: 0.42, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: true }); for (const x of [-3, 3]) f.line(G([[x, -7], [x + 1, 0], [x, 7]]), 2, '#26262c'); f.line(G([[-15, -1.6], [-7, -2.6]]), 1.6, '#fff'); f.line(G([[10, 1], [17, 1.4]]), 1.1, BONE[3]); };
  strap('spine_2', [[668, 664], [650, 730], [652, 820], [682, 894], [716, 934]], 15, { round: true, tuft: [0.2] });   // girth
  strap('spine_1', [[404, 690], [470, 720], [560, 752], [634, 776]], 19, { tuft: [0.55] }); strap('spine_2', [[618, 771], [690, 794], [770, 822], [846, 850]], 19, { tuft: [0.45] });   // the near trace
  strap('neck', [[800, 664], [836, 730], [852, 796], [860, 846], [880, 880], [912, 906]], 25, { round: true, t: ['#efeae0', '#c0b9ae', '#837d77', '#4a474b', '#212127'], tuft: [0.12, 0.5] });   // the breast strap, worn bright
  f.bone('spine_2'); toggle([652, 782], 1.2, 1); f.bone('neck'); toggle([852, 850], 0.25, 1.1); f.bone('spine_1'); toggle([406, 690], -1.2, 1.1);
  // a chewing rag frozen in the girth; somebody's sleeve once
  f.bone('spine_2'); { const o = [[640, 834], [664, 826], [676, 850], [672, 886], [682, 920, 1], [668, 908, 1], [664, 936, 1], [652, 912, 1], [642, 926, 1], [640, 880]], I = solid(f, [cap([[656, 828], [656, 880], [664, 934]], [20, 20, 18], 0.6), ...Q.folds([[[[648, 836], [652, 870], [646, 912]], 3.4, 1], [[[664, 836], [662, 872], [670, 906]], 3.4, 1]], f.L)], HIDE, { step: 2.3, pen: 0.9, within: [o], soft: 5, hatch: 6, cast: true }); clipDraw(f, I.d, () => { for (const y of [862, 870]) f.line([[636, y], [656, y + 3], [682, y - 2]], 2.4, '#1a1b22'); }); ice(f, 664, 930, 26, 7); strap('spine_2', [[646, 812], [651, 826], [664, 842]], 14); }

  // ---- the far ear, pricked back, seen past the skull
  f.bone('ear'); { const G = HF, I = solid(f, [cap(G([[0.14, -0.1], [0.05, -0.28], [-0.05, -0.42]]), [21, 17, 4], 0.8)], FF, { step: 2.3, pen: 0.95, soft: 5, hatch: 0 }); fur(f, I, FF, () => [-0.6, -0.8], { g: 8, len: 18, w: 5, edge: 9, quiet: 0.4 }); clipDraw(f, I.d, () => f.stroke(G([[0.14, -0.14], [0.06, -0.27], [-0.01, -0.36]]), 11, '#2b303b', { op: 0.85 })); }

  // ---- the jaw, hanging in a pant with no sound in it
  f.bone('jaw'); { const h = one([0.26, 0.24]), jF = p => HF(p).map(q => { const r = add(h, rot(sub(q, h), 0.16)); return r; });
    f.flat([...HF([[0.3, 0.16], [0.6, 0.2], [0.88, 0.22]]), ...jF([[0.86, 0.34], [0.6, 0.36], [0.34, 0.34]])], '#0b0b10');
    solid(f, [cap(jF([[0.42, 0.3], [0.66, 0.315], [0.84, 0.3]]), [11, 11, 7], 0.9)], ['#a7a5ae', '#7c7985', '#54525f', '#35343f', '#1c1c24'], { step: 2, pen: 0.8, hatch: 5 }); // the tongue, grey
    const I = solid(f, [cap(jF([[0.24, 0.32], [0.56, 0.385], [0.83, 0.37]]), [17, 13, 8.5], 1), bump(jF([[0.84, 0.36]])[0], 10, 9, 0.4, 5)], F, { step: 2.3, pen: 0.95, soft: 8, hatch: 0, th: TH, within: [Q.reg(jF([[0.1, 0.24], [0.4, 0.315], [0.9, 0.325], [1.0, 0.33], [1.0, 0.6], [0.1, 0.6]].map(p => [...p, 1])))], open: p => p[0] < one([0.36, 0.3])[0] }); fur(f, I, F, () => rot([-0.8, 0.6], 0.3), { g: 8, len: 17, w: 4.8, edge: 10, quiet: 0.5, ink: 1.2, free: p => p[1] > jF([[0.5, 0.36]])[0][1] });
    f.stroke(jF([[0.34, 0.31], [0.6, 0.325], [0.9, 0.325]]), 6.4, GUM[3]); f.stroke(jF([[0.4, 0.302], [0.62, 0.317], [0.86, 0.317]]), 1.8, GUM[0], { op: 0.8 });
    const T_ = (x, l, w) => { const G = p => jF(p.map(([a, b]) => [x + a, 0.325 - b])); f.flat([...G([[-w, 0]]), ...G([[-w * 0.6, l * 0.5]]), [...G([[-w * 0.4, l]])[0], 1], ...G([[w * 0.5, l * 0.5]]), ...G([[w, 0]])], BONE[0], { stroke: INK, sw: 1.3 }); }; for (const [x, l, w] of [[0.5, 0.035, 0.022], [0.57, 0.04, 0.022], [0.64, 0.034, 0.02], [0.79, 0.105, 0.024], [0.855, 0.03, 0.012], [0.88, 0.026, 0.01]]) T_(x, l, w);
    for (const [x, y, l, w] of [[0.5, 0.42, 34, 10], [0.6, 0.42, 46, 11], [0.7, 0.42, 38, 10], [0.8, 0.4, 52, 10], [0.4, 0.4, 40, 12]]) { const p = jF([[x, y]])[0]; hang(f, p[0], p[1], l, w, F, { t: 1, p: 0.8, sway: -0.06 }); } }   // the frost beard

  // ---- the head: a broad wedge; the near ear gone at the skull, clean
  f.bone('head'); { const EC = one([-0.02, -0.17]), M = [egg(one([0.2, 0.03]), 58, 50, 0.4, 48), egg(one([0.16, 0.2]), 48, 40, 0.5, 38), cap(HF([[0.32, 0.07], [0.6, 0.105], [0.9, 0.125]]), [34, 23, 16.5], 1), egg(one([0.03, -0.09]), 28, 30, 0.4, 24), bump(one([0.36, -0.04]), 20, 13, 0.5, 9), ridge(HF([[0.44, 0.02], [0.7, 0.05], [0.92, 0.07]]), [8, 8, 7], 0.7), cut(HF([[0.44, 0.11], [0.56, 0.16], [0.7, 0.15]]), [8, 8, 5], 0.6), bump(one([0.84, 0.17]), 17, 11, 0.4, 6), cut(HF([[0.46, -0.05], [0.42, 0.02], [0.42, 0.08]]), [6, 8, 6], 0.6)];
    const lp = [[0.99, 0.185], [0.9, 0.22], [0.74, 0.205], [0.58, 0.225], [0.44, 0.27], [0.34, 0.29]];
    const I = solid(f, M, F, { step: 2.4, pen: 1, soft: 12, th: TH, hatch: 0, cast: true, within: [Q.reg(HF([[-0.5, -0.5], [1.2, -0.5], [1.2, 0.18], ...lp, [0.26, 0.34], [0.2, 0.6], [-0.5, 0.6]].map(p => [...p, 1]))), ...Q.bitten([[EC, 21]])], open: p => p[0] < one([0.1, 0.2])[0] && p[1] > one([0, 0.0])[1] + 6 });
    fur(f, I, F, p => { const u = (p[0] - 896) / S; return u > 0.45 ? rot([-1, 0.08], 0.4) : norm([-0.9, p[1] > one([0.2, 0.1])[1] ? 0.7 : 0.05]); }, { g: 8.5, len: 20, w: 5.4, edge: 10, quiet: 0.6, th: TH, ink: 1.25, free: p => p[0] < one([0.36, 0])[0] && E.len(sub(p, EC)) > 27 });
    Q.lip(f, I, EC, 21, 7, { a: 1.6 });
    clipDraw(f, I.d, () => { for (const p of [[0.72, 0.15], [0.78, 0.17], [0.84, 0.16], [0.76, 0.13], [0.82, 0.13]]) f.flat(ell(one(p), 1.7, 1.5, 0, 6), '#20222b', { op: 0.85 }); f.flat(HF([[0.5, 0.0], [0.72, 0.04], [0.94, 0.05], [0.94, 0.08], [0.7, 0.08], [0.5, 0.06]]), '#ffffff', { op: 0.55 }); });
    f.stroke(HF(lp), 7, GUM[3]); f.stroke(HF(lp.map(p => [p[0], p[1] - 0.012])), 2, GUM[0], { op: 0.75 });
    const T_ = (x, y, l, w) => { f.flat(HF([[x - w, y - 0.01], [x + w, y - 0.01], [x + w * 0.4, y + l * 0.55], [x - w * 0.5, y + l, 1], [x - w * 0.9, y + l * 0.5]]), BONE[0], { stroke: INK, sw: 1.3 }); f.flat(HF([[x - w, y], [x, y], [x - w * 0.4, y + l * 0.9], [x - w * 0.8, y + l * 0.5]]), BONE[2], { op: 0.7 }); }; for (const [x, y, l, w] of [[0.5, 0.25, 0.035, 0.022], [0.575, 0.232, 0.045, 0.024], [0.65, 0.218, 0.035, 0.02], [0.845, 0.218, 0.12, 0.026], [0.91, 0.216, 0.035, 0.012], [0.945, 0.206, 0.03, 0.011]]) T_(x, y, l, w);
    { const n = f.part(HF([[0.93, 0.045], [1.0, 0.045], [1.045, 0.085], [1.04, 0.14], [1.0, 0.175], [0.96, 0.15], [0.935, 0.1]]), { fill: '#262730', shadow: '#0c0c11', light: '#7d818e', shade: 0.35, maxShade: 6, inkW: 1.6, inkHeavy: 3, hatch: false, cast: false }); clipDraw(f, n, () => f.stroke(HF([[0.96, 0.055], [1.01, 0.065], [1.03, 0.095]]), 3, '#b3b8c4')); f.flat(HF([[0.985, 0.1], [1.015, 0.095], [1.025, 0.12], [1.0, 0.14]]), '#050507'); f.stroke(HF([[1.0, 0.17], [0.985, 0.19], [0.975, 0.205]]), 2.4, INK); }
    // the eye: slanted, narrowed against the glare, a pale ring of a sledge dog's eye with hardly a pupil; it looks ahead
    { const e = one([0.43, 0.03]), G = frame(e, 0.62, 1.12); f.flat(G([[-14, 3], [-6, -4.4], [4, -5], [13, 1], [7, 5.4], [-5, 6]]), '#0b0b10'); f.flat(G([[-6, 2], [-1, -1], [6, -1], [9, 2.4], [4, 4.6], [-3, 4.8]]), '#7d8790'); f.flat(ell(G([[2.8, 0.6]])[0], 2.2, 2.4, 0.6, 8), '#07070a'); f.flat(ell(G([[4.2, -1.6]])[0], 1.2, 1, 0, 5), '#ffffff'); f.stroke(G([[-18, 2], [-7, -5], [5, -5.6], [16, 2.4]]), 6.4, '#101117'); f.stroke(G([[-16, -4], [-4, -13], [10, -9]]), 4, F[0]); f.stroke(G([[12, 2], [19, 6], [24, 5]]), 3, '#14151b'); f.stroke(G([[-8, 9.4], [1, 10.4], [10, 8]]), 2, F[3], { op: 0.9 }); }
    for (const [a, b] of [[[0.76, 0.14], [0.52, 0.16]], [[0.74, 0.17], [0.5, 0.22]]]) { const A = one(a), Z = one(b); f.line([A, add(lerp(A, Z, 0.5), [2, -4]), Z], 1.3, '#23252e', { op: 0.85 }); f.line([A, add(lerp(A, Z, 0.5), [2.6, -5.2]), Z], 1.5, '#ffffff', { op: 0.9 }); }
    rimeOn(f, I, one([0.3, -0.18]), one([0.88, 0.03]), 9); needles(f, HF([[0.62, 0.21], [0.8, 0.2], [0.95, 0.18]]), 8, { gap: 2.4, dir: [0.1, 1] }); for (const [x, y, l, w] of [[0.16, 0.36, 60, 16], [0.06, 0.34, 70, 17], [0.26, 0.34, 44, 13], [-0.03, 0.28, 64, 16]]) { const p = one([x, y]); hang(f, p[0], p[1], l, w, F, { t: 1, sway: -0.16 }); } }
  // a bead of bone on the collar thong, under the ruff
  f.bone('neck'); Q.beads(f, [[868, 872], [874, 894], [872, 914]], [[0.75, 9]], { w: 2.6 });
  return Q.tidy(f);
}
module.exports = { leadDog, heroes: [{ key: 'lead_dog', name: 'Lead Dog', tier: 'large', w: 1100, h: 1100, flip: true, build: leadDog }] };
