// World XII, the Void Mammoth, redrawn (2026-12-23). "Its herd died out an age ago. It did not notice."
// An old bull, side on and walking: the domed head carried high on almost no neck, a peak of muscle over the shoulders, the back falling away
// to a low croup; four pillars of legs; tusks grown so long they have curled back on themselves; the trunk let down, its tip feeling ahead over
// the snow. An age of hair hangs from him in frozen skirts, tier over tier. He has not noticed that he is being taken away either: a clean
// round bite is gone from the back behind the hump, a greater one out of flank and skirts, right through him, the tundra standing in it; a third
// has only got as far as the dark. Two spears with stone points, their shafts snapped by men nobody remembers; a snow grouse's old nest in the
// hair of the crown. Near = his right side. Facing right.
// Bones: as before (trunk in three, a leg in three each), the tusks hang from the head.
'use strict';
const Q = require('./kit_silenceA');
const { E, INK, F, FF, FM, HIDE, BONE, HORN, HOOF, TH, cap, egg, ridge, cut, bump, solid, share, half, side, fur, hang, rind, rimeOn, needles, ice, ices, clipDraw, holed, rnd } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const GY = 1668, SK = ['#cfd1d4', '#a3a7ad', '#757b86', '#4b515e', '#2a2f3a'], IV = ['#fdf8ea', '#e6dcc4', '#b8ac94', '#7c7264', '#3f3a37'];
function voidMammoth() {
  const f = new Fig(Q.base(1207, 1700, { inkW: 2.6, inkHeavy: 6, wobble: 2.4 }));
  const L = { hf: [[560, 820], [650, 1120], [588, 1400], [600, 1560]], hn: [[420, 830], [520, 1130], [410, 1410], [418, 1560]], ff: [[1290, 780], [1336, 1080], [1400, 1370], [1420, 1556]], fn: [[1150, 780], [1106, 1086], [1130, 1380], [1124, 1560]] };
  f.floorY = GY - 6;
  f.joint('spine_1', [560, 780]).joint('spine_2', [860, 700], 'spine_1').joint('neck', [1240, 560], 'spine_2').joint('head', [1380, 560], 'neck').joint('tail', [214, 660], 'spine_1');
  f.joint('trunk_1', [1622, 800], 'head').joint('trunk_2', [1690, 1060], 'trunk_1').joint('trunk_3', [1672, 1330], 'trunk_2').joint('tusk_n', [1540, 860], 'head').joint('tusk_f', [1640, 830], 'head').joint('ear', [1330, 540], 'head');
  for (const [k, l] of Object.entries(L)) f.joint(`leg_${k}_1`, l[0], k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, l[1], `leg_${k}_1`).joint(`leg_${k}_3`, l[2], `leg_${k}_2`);
  const H1 = [[650, 468], 124], H2 = [[800, 1186], 176], H3 = [[1022, 566], 66], H = [H1, [...H2, 700]];   // back, flank, and a small one clean through the hump
  f.bone('root'); for (const [x, w] of [[600, 120], [420, 128], [1424, 126], [1126, 132]]) Q.press(f, x, GY + 1, w, { h: 9, s: 2, n: 9 });

  // ---- a leg: a pillar with a wrist or knee in it, a round flat foot with a row of nails, long hair down it to the nails
  const leg = (k, t) => { const l = L[k], h = k[0] === 'h', far = k[1] === 'f', b = [1, 2, 3].map(i => `leg_${k}_${i}`), A = l[3], sk = far ? SK.map(c => mix(c, '#1b212d', 0.35)) : SK;
    // the foot first: grey hide, creased, nails
    f.bone(b[2]); { const M = [cap([[A[0], A[1] - 60], [A[0], A[1] + 10], [A[0] + 10, GY - 30]], [84, 92, 112], 1), ...[0, 1, 2].map(i => cut([[A[0] - 100, A[1] + 14 + i * 26], [A[0], A[1] + 28 + i * 27], [A[0] + 110, A[1] + 12 + i * 26]], [7, 9, 7], 0.6))], I = solid(f, M, sk, { step: 5, pen: 1.7, hatch: 16, within: [(x, y) => GY - y], open: p => p[1] < A[1] - 20 });
      for (const [dx, w] of [[96, 20], [54, 27], [2, 30], [-52, 27]]) { const c = [A[0] + dx, GY - 2], q = [[-w, 0], [-w * 0.86, -26], [-w * 0.3, -40], [w * 0.4, -38], [w * 0.86, -22], [w, 0]].map(p => add(c, p)); f.part([[...q[0], 1], ...q.slice(1, 5), [...q[5], 1]], { fill: sk[1], shadow: sk[3], light: '#eef0f1', shade: 0.4, inkW: 2.2, inkHeavy: 4.4, hatch: false, cast: false }); f.line([add(c, [-w * 0.6, -12]), add(c, [0, -17]), add(c, [w * 0.6, -11])], 1.8, sk[3], { op: 0.8 }); f.line([add(c, [-w * 0.2, -33]), add(c, [w * 0.35, -31])], 3, '#ffffff', { op: 0.8 }); } }
    const r = h ? [210, 158, 116, 96, 84, 78, 80] : [190, 140, 112, 98, 88, 80, 82], x = h ? [bump(add(l[1], [26, 0]), 70, 80, 0, 26), bump(add(l[2], [-30, 0]), 44, 60, 0, 18)] : [bump(add(l[2], [16, 0]), 74, 80, 0, 24), bump(add(l[1], [-54, -10]), 60, 70, 0, 20)];
    const go = () => Q.leg(f, l, r, t, b, { f: x, k: 3, so: { step: 6.5, pen: 1.9, soft: 40 }, fur: { g: 25, len: 70, w: 17, edge: 26, quiet: 0.66, ink: 2.2, keep: () => 1, free: p => p[1] > 1000 && p[1] < A[1] - 20 }, open: p => p[1] < 1080 || p[1] > A[1] - 14, fade: far ? null : [[l[0][0], 760], [l[0][0], 1000]] });
    go();
    // the hair of the leg, in rings, thinning to the foot
    const c = y => { const s = y < l[1][1] ? [l[0], l[1]] : y < l[2][1] ? [l[1], l[2]] : [l[2], l[3]], u = (y - s[0][1]) / (s[1][1] - s[0][1]); return lerp(s[0], s[1], Math.max(0, Math.min(1, u)))[0]; };
    for (const [y, w, bn, n] of [[1180, 104, 1, 6], [1290, 90, 1, 6], [1400, 84, 2, 6], [1480, 78, 2, 7]]) { f.bone(b[bn]); const X = Array.from({ length: n }, (_, i) => -1 + 2 * (i + f.r()) / n).sort(() => f.r() - 0.5); for (const v of X) hang(f, c(y) + v * w, y + rnd(f, -24, 24) + Math.abs(v) * -10, rnd(f, 90, 156), rnd(f, 20, 40), t, { t: v > 0.2 ? 1 : v > -0.4 ? 1 + (f.r() < 0.5 ? 1 : 0) : 3, p: 0.25, sway: v * 0.1 }); }
  };
  leg('hf', FF); leg('ff', FF);

  // ---- tail: a rope with a tassel, frozen against him
  f.bone('tail'); { const I = solid(f, [cap([[250, 640], [188, 700], [160, 840], [164, 960]], [44, 34, 24, 18])], F, { step: 5, pen: 1.8, hatch: 0, open: p => p[0] > 226 }); fur(f, I, F, () => [-0.1, 1], { g: 20, len: 50, w: 12, edge: 24, quiet: 0.5 }); for (const [x, l, w] of [[150, 170, 30], [176, 190, 34], [164, 220, 40]]) hang(f, x, 930, l, w, F, { t: x < 160 ? 2 : 1 }); }

  // ---- the far side's skirts, seen under him
  const skirt = (bn, y0, amp, x0, x1, n, l0, l1, w0, w1, t, tn) => { f.bone(bn); holed(f, H, () => { const X = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.1 + f.r() * 0.8) / n).sort(() => f.r() - 0.5); for (const x of X) hang(f, x, y0(x) + rnd(f, -amp, amp), rnd(f, l0, l1) * (f.r() < 0.2 ? 0.6 : f.r() < 0.12 ? 1.25 : 1), f.r() < 0.3 ? w0 * rnd(f, 0.35, 0.6) : w0 + (w1 - w0) * f.r() ** 1.5, t, { t: tn(x), p: 0.3, sway: rnd(f, -0.14, 0.08) }); }); };
  skirt('spine_1', () => 1010, 20, 330, 860, 15, 220, 330, 40, 74, FF, () => 3); skirt('spine_2', () => 1010, 20, 860, 1330, 14, 220, 330, 40, 74, FF, () => 3);
  leg('hn', F);

  // ---- the body: croup, barrel, hump, down to the root of the neck
  const M = [egg([400, 800], 214, 250, 0.12, 200), cap([[420, 780], [780, 770], [1080, 700]], [226, 290, 340], 0.95), egg([1080, 640], 270, 350, 0.08, 290), egg([1200, 760], 210, 280, 0.1, 210), cap([[1120, 620], [1400, 590]], [270, 220], 0.95), egg([760, 920], 380, 170, 0, 150),
    bump([1070, 420], 230, 150, 0, 60), bump([1130, 780], 170, 230, 0.1, 50), bump([410, 800], 160, 200, 0.1, 50), cut([[930, 460], [900, 700], [940, 900]], [60, 90, 60], 0.42), cut([[1290, 420], [1300, 600], [1270, 800]], [50, 70, 50], 0.42), cut([[600, 620], [580, 780], [560, 940]], [50, 70, 50], 0.4)];
  const flow = p => { const s = Math.max(0, Math.min(1, (p[1] - 380) / 480)); return norm([(p[0] > 1080 ? (p[0] - 1080) * 0.0016 - 0.35 : -0.9) + 0.8 * s * (p[0] > 1080 ? 0.3 : 1), 0.4 + 0.75 * s]); };
  const cA = [860, 700], cB = [1250, 560]; let B;
  share(f, () => holed(f, [H2, H3], () => { const w = Q.bitten([H1]); B = solid(f, M, F, { step: 7.5, pen: 2.2, soft: 80, th: TH, hatch: 0, cast: true, within: w, open: p => p[1] > 960 || p[0] > 1500 }); fur(f, B, F, flow, { g: 30, len: 92, w: 22, edge: 34, quiet: 0.6, stray: 0.5, th: TH, ink: 2.6, eg: 22, free: p => Math.hypot(p[0] - H1[0][0], p[1] - H1[0][1]) > H1[1] + 12 }); Q.lip(f, B, H1[0], H1[1], 34, { a: 1.9 });
    Q.lip(f, B, H3[0], H3[1], 42, { a: 2.6 }); return B; }),
    [['spine_1', half(cA, [-1, 0], 90)], ['spine_2', [half(cA, [1, 0], 90), side(add(cB, [70, 0]), [-1, 0], 90)]], ['neck', half(cB, [1, 0], 90)]]);

  // ---- his own skirts, tier over tier, from the belly up
  const top = x => (x < 860 ? 820 : 820 - (x - 860) * 0.12), T1 = x => (x > 1000 ? (f.r() < 0.55 ? 1 : 2) : f.r() < 0.4 ? 1 : f.r() < 0.6 ? 2 : 3);
  for (const [bn, x0, x1] of [['spine_1', 232, 868], ['spine_2', 852, 1330]]) { const n = (x1 - x0) / 30;
    skirt(bn, x => 1000 - (x < 330 ? (330 - x) * 0.9 : 0), 34, x0 + 30, x1, Math.round(n * 0.86), 280, 420, 44, 88, F, x => Math.min(3, T1(x) + 1)); skirt(bn, x => 900 - (x < 330 ? (330 - x) * 0.6 : 0), 40, x0 + 14, x1, Math.round(n * 0.86), 260, 380, 40, 80, F, T1); skirt(bn, x => top(x), 44, x0, x1, Math.round(n * 0.8), 200, 330, 34, 66, F, x => Math.max(0, T1(x) - (f.r() < 0.6 ? 1 : 0))); }
  // the wall of the great hole: what is left of his thickness, black, on the side away from the light
  f.bone('spine_1'); { const [c, r] = H2, arc = (k0, k1, a0, a1, w) => { const O = [], I = []; for (let i = 0; i <= 26; i++) { const a = a0 + (a1 - a0) * i / 26, s = Math.sin(Math.PI * i / 26); O.push(add(c, mul([Math.cos(a), Math.sin(a)], r + 3))); I.push(add(c, mul([Math.cos(a), Math.sin(a)], r - w * Math.max(0, s) ** 0.8))); } return [...O, ...I.reverse()]; };
    const q = arc(0, 0, 2.55, 5.3, 46); f.flat(q, '#07070b', { stroke: INK, sw: 3 }); clipDraw(f, E.smooth(q), () => { for (let i = 0; i < 30; i++) { const a = rnd(f, 2.6, 5.2), d = [Math.cos(a), Math.sin(a)]; f.stroke([add(c, mul(d, r)), add(c, mul(d, r - 18)), add(c, mul(d, r - 40))], 4, i % 3 ? '#23242e' : '#4a4562', { op: 0.8 }); } }); f.line(Array.from({ length: 9 }, (_, i) => { const a = 3.0 + i * 0.12; return add(c, mul([Math.cos(a), Math.sin(a)], r - 34)); }), 2.6, '#8a78b4', { op: 0.55 });
    f.line(Array.from({ length: 40 }, (_, i) => { const a = 2.5 + i / 39 * 4.5; return add(c, mul([Math.cos(a), Math.sin(a)], r + 2)); }).filter(p => p[1] < 1236), 4.4, INK); }
  // drift lying along the back and hump
  f.bone('spine_1'); rimeOn(f, B, [262, 580], [486, 512], 40); f.bone('spine_2'); rimeOn(f, B, [900, 342], [1190, 326], 44); 
  // spears
  f.bone('spine_1'); const spear = (p, a, l, tn) => { const G = frame(p, a, 1); f.flat(G([[-14, -16], [10, -20], [22, -4], [8, 18], [-16, 14]]), '#26242e', { op: 0.85 }); f.line(G([[0, 0], [l, -4]]), 23, INK); f.line(G([[0, 0], [l, -4]]), 16, tn[2]); f.line(G([[6, -5], [l - 6, -8]]), 5, tn[0], { op: 0.9 }); for (let i = 0; i < 5; i++) f.line(G([[20 + i * l / 6, 3], [44 + i * l / 6, 5]]), 2, tn[4], { op: 0.8 }); f.part(G([[l - 8, -13, 1], [l + 26, -16, 1], [l + 8, -4, 1], [l + 38, 2, 1], [l + 4, 6, 1], [l + 16, 11, 1], [l - 8, 9, 1]]), { fill: tn[1], shadow: tn[3], light: tn[0], shade: 0.4, inkW: 2.2, inkHeavy: 4, hatch: false, cast: false }); for (const x of [14, 26, 38, 50]) f.line(G([[x, -13], [x + 5, 0], [x + 1, 13]]), 6, '#23242b'), f.line(G([[x, -12], [x + 5, 0], [x + 1, 12]]), 2.4, HIDE[1]); rind(f, G([[60, -13], [l * 0.6, -14], [l, -15]]), 17); for (const dy of [-10, 6, 20]) f.stroke([add(p, [-30, dy - 26]), add(p, [-10, dy - 8]), add(p, [2, dy + 20])], 13, F[dy > 0 ? 1 : 0]); };
  spear([430, 700], -2.5, 150, HORN); spear([520, 760], -2.15, 96, HORN);

  leg('fn', F);
  // the skirt of the shoulder comes down over the near foreleg's root
  skirt('spine_2', () => 850, 30, 1010, 1270, 10, 190, 300, 36, 66, F, x => (x > 1140 ? 0 : 1)); skirt('spine_2', () => 760, 30, 1000, 1280, 8, 150, 240, 30, 56, F, x => (x > 1120 ? 0 : 1));

  // ---- the far tusk: longer once; its point broken off and worn round again
  const tusk = (bone, c, r, t, o = {}) => { f.bone(bone); const C = Q.spline(c, 8), S = Q.arcLen(C), T = S[S.length - 1], n = 30, P = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n * (r.length - 1), a = Math.min(r.length - 2, Math.floor(u)); P.push(Q.at(C, S, T * i / n).p); R.push(r[a] + (r[a + 1] - r[a]) * (u - a)); }
    const I = solid(f, [cap(P, R, 1)], t, { step: 4.6, pen: 1.7, hatch: 15, th: [0.94, 0.7, 0.36, 0.1], noise: 0.05, cast: true }), q = (u, v) => { const a = Q.at(C, S, T * u), i = Math.min(n, Math.round(u * n)); return add(a.p, mul(a.n, v * R[i])); };
    clipDraw(f, I.d, () => { for (let k = 0; k < 9; k++) { const v = -0.8 + k * 0.2, a = f.r() * 0.5, b = a + 0.2 + f.r() * 0.35, s = []; for (let j = 0; j <= 8; j++) s.push(q(Math.min(1, a + (b - a) * j / 8), v)); f.stroke(s, 3.4, k % 2 ? t[3] : t[0], { op: 0.6 }); } for (let k = 0; k < 13; k++) { const u = 0.05 + k * 0.07 + f.r() * 0.03; f.line([q(u, -1.1), q(u + 0.012, 0), q(u, 1.1)], 2, t[3], { op: k < 5 ? 0.75 : 0.35 }); } const s = []; for (let j = 0; j <= 7; j++) s.push([...q(0.3 + j * 0.07, 0.1 + Math.sin(j * 2.1) * 0.12), 1]); f.stroke(s, 6, '#1d1a1a', { op: 0.85 }); f.flat([q(-0.02, -1.2), q(-0.02, 1.2), q(0.1, 1.2), q(0.13, 0.2), q(0.09, -0.5), q(0.11, -1.2)], '#3b3634', { op: 0.55 }); if (o.after) o.after(q); }); return { I, q }; };
  tusk('tusk_f', [[1640, 800], [1700, 1010], [1816, 1186], [1950, 1204], [2016, 1090], [2002, 980]], [54, 60, 56, 48, 40, 30], IV.map(c => mix(c, '#20242f', 0.34)), { after: q => { f.flat([q(0.965, -1.3), q(0.95, -0.2), q(0.975, 0.4), q(0.96, 1.3), q(1.1, 1.3), q(1.1, -1.3)], '#6d675e'); } });
  f.bone('tusk_f'); ices(f, [[1740, 1130], [1830, 1230], [1900, 1250]], 3, 40, 110, 22);

  // ---- trunk, in three, one outline: rings of creased hide under thin hair, two lips at the tip
  const TC = [[1610, 770], [1668, 930], [1696, 1080], [1690, 1230], [1668, 1360], [1680, 1480], [1744, 1548], [1830, 1540]], tr = [118, 98, 82, 70, 58, 46, 36, 27], TS = Q.spline(TC, 6), TL = Q.arcLen(TS), TT = TL[TL.length - 1], tq = (u, v) => { const a = Q.at(TS, TL, TT * u), x = u * (tr.length - 1), i = Math.min(tr.length - 2, Math.floor(x)), r = tr[i] + (tr[i + 1] - tr[i]) * (x - i); return add(a.p, mul(a.n, v * r)); };
  { const N = 34, P = Array.from({ length: N + 1 }, (_, i) => tq(i / N, 0)), R = P.map((_, i) => { const x = i / N * (tr.length - 1), a = Math.min(tr.length - 2, Math.floor(x)); return tr[a] + (tr[a + 1] - tr[a]) * (x - a); }), M = [cap(P, R, 1), cap([tq(0.96, -0.6), add(tq(1, -0.7), [28, -14])], [16, 9]), cap([tq(0.97, 0.5), add(tq(1, 0.5), [18, 6])], [15, 9]), ...Array.from({ length: 30 }, (_, i) => { const u = 0.08 + i * 0.03; return cut([tq(u - 0.008, -1.1), tq(u + 0.012, 0), tq(u - 0.004, 1.1)], [6, 8, 6], 0.55 + 0.35 * f.r()); })];
    const J1 = TC[2], J2 = TC[4], d1 = norm(sub(TC[3], TC[1])), d2 = norm(sub(TC[5], TC[3]));
    share(f, () => { const I = solid(f, M, F.map((c, i) => mix(c, SK[i], 0.72)), { step: 5, pen: 1.8, soft: 26, hatch: 14, th: [0.93, 0.68, 0.36, 0.1], cast: true, open: p => p[1] < 760 }); fur(f, I, F, p => [-0.15, 1], { g: 34, len: 74, w: 13, edge: 26, quiet: 0.8, stray: 0.5, ink: 2, keep: p => (p[1] < 1000 ? 0.9 : 0.42), free: p => p[1] < 1420 && f.r() < 0.5 }); f.bone && 0; return I; }, [['trunk_1', side(J1, mul(d1, -1), 88)], ['trunk_2', [side(J1, d1, 88), side(J2, mul(d2, -1), 62)]], ['trunk_3', side(J2, d2, 62)]]);
    f.bone('trunk_3'); f.flat([add(tq(1, -0.2), [2, 0]), add(tq(1, -0.5), [14, -4]), add(tq(1, 0.3), [14, 4])], '#0c0b10'); f.bone('trunk_2'); for (const [u, v] of [[0.44, 0.9], [0.5, 0.8], [0.56, 0.9]]) { const p = tq(u, v); hang(f, p[0], p[1], rnd(f, 60, 110), 18, F, { t: 2, p: 0.8 }); } f.bone('trunk_1'); for (const [u, v] of [[0.2, 0.8], [0.28, 0.85], [0.34, 0.8]]) { const p = tq(u, v); hang(f, p[0], p[1], rnd(f, 90, 150), 24, F, { t: 2 }); } }

  // ---- the head
  const HM = [egg([1440, 470], 190, 230, 0.05, 180), cap([[1470, 540], [1560, 700], [1606, 800]], [190, 150, 116], 1), egg([1430, 700], 150, 170, 0.2, 130), cap([[1400, 780], [1500, 900]], [110, 60], 0.8), bump([1450, 330], 130, 110, 0, 50), bump([1556, 560], 60, 46, 0.5, 26), bump([1450, 700], 110, 90, 0.3, 34), cut([[1520, 430], [1490, 540], [1510, 640]], [34, 48, 34], 0.6), cut([[1500, 660], [1540, 740], [1520, 840]], [26, 36, 26], 0.7), bump([1560, 800], 70, 70, 0.3, 26)];
  f.bone('head'); { for (const [x, y, l, w, t] of [[1360, 900, 200, 60, 2], [1420, 940, 230, 60, 3], [1470, 930, 180, 50, 2]]) hang(f, x, y, l, w, F, { t });
    let I; Q.fade(f, [1262, 742], [1366, 690], () => { I = solid(f, HM, F, { step: 6.5, pen: 2, soft: 50, th: TH, hatch: 0, cast: true, open: p => (p[0] < 1330 && p[1] > 500) || (p[0] > 1560 && p[1] > 800) }); const fl = p => (p[1] < 420 ? norm([(p[0] - 1440) * 0.006, 0.55]) : norm([p[0] > 1500 ? 0.42 : -0.35, 1])); fur(f, I, F, fl, { g: 23, len: 66, w: 16, edge: 24, quiet: 0.6, stray: 0.4, th: TH, ink: 2.3, eg: 18, free: p => p[0] > 1330 || p[1] < 480 }); });
    clipDraw(f, I.d, () => { // the eye: small in all that; heavy lids of bare hide, wrinkled, half shut
      const e = [1566, 618], G = frame(e, 0.5, 1.15); f.flat(G([[-54, -8], [-28, -34], [8, -38], [44, -16], [54, 14], [30, 36], [-10, 40], [-44, 24]]), SK[2]); f.flat(G([[-54, -8], [-28, -34], [8, -38], [30, -26], [0, -18], [-34, 8]]), SK[1]); for (const q of [[[-46, -12], [-16, -30], [26, -26]], [[-42, -2], [-14, -20], [24, -17]], [[-36, 22], [-4, 30], [30, 22]], [[-28, 32], [2, 38], [28, 30]], [[34, 0], [50, 8], [56, 20]]]) f.stroke(G(q), 4, SK[4], { op: 0.85 });
      f.flat(G([[-26, 4], [-10, -7], [10, -7], [26, 5], [10, 14], [-12, 14]]), '#0b0b10'); f.flat(G([[-10, 2], [0, -4], [12, 0], [12, 9], [-4, 11]]), '#3b3631'); f.flat(ell(G([[8, 0]])[0], 3.6, 3, 0, 7), '#eef3f5'); f.stroke(G([[-32, 4], [-10, -13], [14, -13], [32, 5]]), 9, '#17171e'); f.stroke(G([[-28, -8], [-6, -20], [18, -18]]), 5, SK[0]); for (let i = 0; i < 6; i++) f.stroke(G([[-16 + i * 8, -10], [-10 + i * 10, -22], [-2 + i * 11, -26]]), 3.4, i % 2 ? '#ffffff' : F[2]); f.stroke(G([[24, 14], [34, 44], [30, 96]]), 9, SK[4], { op: 0.7 }); f.stroke(G([[28, 20], [38, 48], [36, 90]]), 3, '#dfe7ea', { op: 0.9 }); });   // what it weeps is ice
    // the topknot: hair falling every way from the crown, the nest in it
    for (const [x, y, l, w, t, s] of [[1360, 300, 260, 54, 2, -0.3], [1400, 270, 290, 60, 1, -0.16], [1500, 270, 250, 54, 0, 0.26], [1540, 330, 220, 46, 1, 0.24], [1450, 256, 280, 64, 0, 0.02], [1480, 262, 210, 44, 1, 0.12], [1424, 262, 200, 44, 2, -0.06], [1330, 360, 260, 50, 3, -0.2]]) hang(f, x, y, l, w, F, { t, sway: s, p: 0.2 });
    { const c = [1448, 246]; for (let i = 0; i < 60; i++) { const a = rnd(f, -0.5, 3.6), r0 = rnd(f, 0.5, 1), p = add(c, [Math.cos(a) * 66 * r0, Math.sin(a) * 26 * r0]), d = rot([rnd(f, 24, 54), rnd(f, -6, 6)], rnd(f, -0.35, 0.35)); f.stroke([add(p, mul(d, -0.5)), add(p, [0, 3]), add(p, mul(d, 0.5))], rnd(f, 3.4, 6), INK); f.stroke([add(p, mul(d, -0.48)), add(p, [0, 2]), add(p, mul(d, 0.48))], rnd(f, 1.8, 3.4), ['#8f8779', '#5f594f', '#b9b0a0', '#3e3a36'][i % 4]); } f.flat([[1396, 236], [1420, 226], [1470, 224], [1500, 234], [1478, 244], [1424, 246]], '#15151b'); f.part(ell([1436, 232], 16, 12, -0.2, 12), { fill: '#c9c3b4', shadow: '#6b665c', light: '#fbf8ee', shade: 0.42, inkW: 2.2, inkHeavy: 3.6, hatch: false, cast: false }); f.part(ell([1464, 231], 15, 11.5, 0.25, 12), { fill: '#bdb7a9', shadow: '#6b665c', light: '#f4f0e6', shade: 0.42, inkW: 2.2, inkHeavy: 3.6, hatch: false, cast: false }); for (const [x, y] of [[1430, 230], [1440, 236], [1462, 228], [1470, 233]]) f.flat(ell([x, y], 2.6, 2, 0.3, 6), '#3b3733'); needles(f, [[1384, 244], [1396, 230], [1420, 238], [1480, 238], [1510, 234]], 20, { gap: 4, sw: 3.4 }); }
    rimeOn(f, I, [1520, 300], [1610, 470], 32); }

  // ---- the ear: small for his size, against the cold; a clean notch gone from it
  f.bone('ear'); { const w = Q.bitten([[[1296, 664], 34]]), I = solid(f, [egg([1330, 600], 62, 104, 0.22, 34), bump([1344, 580], 34, 70, 0.22, 12), cut([[1364, 510], [1318, 580], [1306, 660]], [10, 14, 10], 0.8)], F, { step: 5, pen: 1.8, soft: 12, hatch: 0, cast: true, within: w }); fur(f, I, F, () => [-0.4, 1], { g: 18, len: 44, w: 11, edge: 20, quiet: 0.5, ink: 2, free: p => Math.hypot(p[0] - 1296, p[1] - 664) > 42 }); Q.lip(f, I, [1296, 664], 34, 12, { a: 5.4 }); }

  // ---- the near tusk
  const N = tusk('tusk_n', [[1528, 866], [1556, 1040], [1660, 1270], [1830, 1370], [1970, 1270], [1990, 1090], [1900, 1010]], [60, 72, 68, 58, 44, 28, 9], IV);
  f.bone('tusk_n'); { rind(f, [0.32, 0.4, 0.5, 0.6].map(u => N.q(u, -0.95)), 24, {}); ices(f, [0.36, 0.42, 0.5, 0.56].map(u => N.q(u, 0.96)), 4, 40, 130, 24); }
  // hair of the lip over both sockets
  f.bone('head'); for (const [x, y, l, w, t] of [[1470, 790, 170, 46, 2], [1500, 780, 190, 54, 1], [1530, 786, 150, 40, 1], [1556, 770, 170, 50, 0], [1590, 780, 140, 44, 1], [1440, 800, 170, 46, 2]]) hang(f, x, y, l, w, F, { t, p: 0.3 });
  return Q.tidy(f);
}
module.exports = { voidMammoth, heroes: [{ key: 'void_mammoth', name: 'Void Mammoth', tier: 'elite', w: 2060, h: 1700, flip: true, build: voidMammoth }] };
