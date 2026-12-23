// World XII, the Silence Stag, redrawn (2026-12-23). "It makes no sound when it runs. It makes no sound when it kills."
// A bull reindeer of the herds, gone back to the snow: broad, short-legged, a hump of muscle over the withers, the neck carried low under a
// mane that has frozen into ropes. The head is let down and the antlers brought to bear; the far foreleg is set out in front to take the shock,
// the near one is under him, both hocks bent: the breath before a charge, and no breath shows. The clan's bell still hangs at his throat. Its
// clapper is gone. On the brow tines, what is left of the last man who did not hear him: a strip of parka, a cord of beads, old blood, black.
// Skeleton (near = his right side, toward us): shoulder point low at the chest's front, elbow against the ribs, wrist, short cannon, broad
// crescent hooves with dew claws on the snow; hip, stifle at the belly's edge, hock behind, cannon down and forward. Facing right.
// Same bones as before.
'use strict';
const Q = require('./kit_silenceA');
const { E, INK, F, FF, FM, HIDE, BONE, HORN, HOOF, IRON, GUM, BLOOD, TH, cap, egg, ridge, cut, bump, solid, share, half, fur, hang, rind, rimeOn, needles, icicle, icicles, clipDraw, rnd } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const GY = 1068;
function silenceStag() {
  const f = new Fig(Q.base(1213, 1100, { inkW: 1.9, inkHeavy: 4.2, wobble: 1.6 }));
  const L = { hf: [[270, 610], [368, 752], [296, 876], [330, 1000]], hn: [[214, 616], [316, 762], [206, 884], [236, 1006]], ff: [[656, 676], [640, 786], [704, 898], [728, 1002]], fn: [[616, 676], [586, 792], [606, 912], [596, 1008]] };
  f.floorY = GY - 2;
  f.joint('spine_1', [300, 600]).joint('spine_2', [430, 600], 'spine_1').joint('neck', [596, 566], 'spine_2').joint('head', [722, 572], 'neck').joint('tail', [128, 548], 'spine_1');
  const HF = frame([722, 572], 0.94, 200), one = p => HF([p])[0], BN = one([0.02, -0.09]), BF = one([0.1, -0.12]);
  f.joint('antler_n', BN, 'head').joint('antler_f', BF, 'head').joint('ear', one([-0.02, 0.0]), 'head');
  for (const [k, l] of Object.entries(L)) f.joint(`leg_${k}_1`, l[0], k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, l[1], `leg_${k}_1`).joint(`leg_${k}_3`, l[2], `leg_${k}_2`);
  f.bone('root'); for (const [x, w] of [[356, 44], [262, 46], [752, 44], [622, 46]]) Q.press(f, x, GY + 1, w);

  // ---- hoof: two broad claws splayed on the snow, dew claws behind, hair frozen over the coronet
  const hoof = (bone, D, dx, t, far) => { f.bone(bone); const X = (x, y) => [D[0] + dx + x, GY - y], cl = far ? HOOF.map(c => mix(c, '#14161d', 0.3)) : HOOF;
    for (const s of [0, 1]) f.part([X(-16 + s * 3, 14), X(-8 + s * 3, 24), X(-18 + s * 3, 6), X(-24 + s * 3, 0), X(-26 + s * 3, 7)], { fill: cl[2], shadow: cl[4], light: cl[0], shade: 0.4, inkW: 1.5, inkHeavy: 2.6, hatch: false, cast: false });
    const claw = (o, tn, a) => { const I = solid(f, [cap(o, a, 0.9)], tn, { step: 2.2, pen: 0.8, hatch: 0, within: [(x, y) => GY - y] }); clipDraw(f, I.d, () => { for (let i = 0; i < 3; i++) f.line([X(-8, 12 + i * 7), X(22, 10 + i * 7), X(50, 2 + i * 6)], 1.2, i % 2 ? tn[4] : tn[1], { op: 0.6 }); }); };
    claw([X(10, 22), X(30, 14), X(50, 7)], cl.map(c => mix(c, '#0c0d12', 0.35)), [16, 15, 8]); claw([X(-2, 20), X(18, 13), X(36, 5)], cl, [18, 16, 8]);
    const M = [cap([[D[0], D[1] - 8], X(-2, 32), X(4, 22)], [12.5, 14, 14.5], 1)], I = solid(f, M, t, { step: 2.4, pen: 0.9, hatch: 0, open: p => p[1] < D[1] + 6 }); fur(f, I, t, () => norm([0.35, 1]), { g: 7, len: 12, w: 4, edge: 6, quiet: 0.45, free: p => p[1] > D[1] + 14 }); };
  const rL = { f: [66, 42, 32, 28, 21, 12.5, 14], h: [98, 70, 46, 29, 22, 13.5, 15] };
  const legs = (k, t, o) => { const l = L[k], h = k[0] === 'h', u = norm(sub(l[2], l[1])), n = [-u[1], u[0]], C = l[2]; hoof(`leg_${k}_3`, l[3], h ? 22 : 24, t, k[1] === 'f');
    const x = h ? [ridge([lerp(l[1], l[2], 0.45), add(C, [-15, -4])], [7, 9], 1), bump(add(C, [-10, 2]), 17, 20, 0.3, 11), cut([add(lerp(l[1], C, 0.5), mul(n, -10)), add(C, [-2, -20])], [6, 8], 0.8), ridge([add(C, [4, 16]), lerp(C, l[3], 0.9)], [6, 5], 0.8)]
      : [bump(add(C, [6, 0]), 19, 22, 0, 9), ridge([lerp(l[1], C, 0.1), lerp(l[1], C, 0.7)], [13, 9], 0.7), cut([add(C, [-13, 12]), lerp(add(C, [-13, 0]), add(l[3], [-10, 0]), 0.9)], [5, 5], 0.8), bump(add(l[1], [-22, -4]), 20, 24, 0, 12)];
    return Q.leg(f, l, h ? rL.h : rL.f, t, [`leg_${k}_1`, `leg_${k}_2`, `leg_${k}_3`], Object.assign({ f: x }, o)); };
  legs('hf', FF, { open: p => p[1] < 690 || p[1] > 996 }); legs('ff', FF, { open: p => p[1] < 700 || p[1] > 994 });
  f.bone('leg_hf_1'); for (const [x, y, l, w] of [[330, 770, 40, 11], [304, 830, 34, 9]]) hang(f, x, y, l, w, FF, { t: 2 });

  // ---- the tail: short, a flag of hair, clamped
  f.bone('tail'); { const I = solid(f, [cap([[142, 540], [104, 548], [84, 584]], [26, 24, 11])], F, { step: 2.6, hatch: 0, open: p => p[0] > 132 }); fur(f, I, F, () => norm([-0.35, 1]), { g: 9, len: 30, w: 8, edge: 20, quiet: 0.4 }); icicle(f, 82, 594, 26, 7); }

  // ---- the body, rump to jowl
  const M = [egg([216, 600], 102, 96, 0.25, 92), cap([[214, 590], [390, 612], [576, 604]], [94, 104, 116], 0.95), egg([410, 654], 188, 88, -0.04, 82), egg([590, 640], 104, 136, -0.12, 104), cap([[566, 560], [640, 566], [716, 578]], [104, 84, 62], 0.98), egg([666, 622], 66, 82, -0.5, 60),
    bump([536, 520], 94, 56, 0.05, 30), bump([586, 640], 72, 104, 0.12, 24), bump([210, 618], 76, 84, 0.2, 20), bump([168, 542], 44, 32, -0.6, 12), cut([[300, 548], [312, 640], [292, 716]], [30, 42, 28], 0.4), cut([[492, 540], [494, 640], [510, 724]], [24, 34, 24], 0.42), ...[0, 1, 2, 3, 4].map(i => ridge([[346 + i * 32, 572 + i * 3], [334 + i * 33, 634], [352 + i * 30, 698 - i * 3]], [6, 9, 6], 0.55))];
  const flow = p => { const x = p[0], s = Math.max(0, Math.min(1, (p[1] - 510) / 190)); return x > 640 ? norm([-0.55, 0.8]) : norm([-0.95 + 0.66 * s, 0.26 + 0.8 * s]); };
  // the mane and belly hair hang behind the body's edge as well as before it
  const OL = Q.outlineOf(M, { soft: 34, step: 6 }), bot = x => { const l = OL.filter(p => Math.abs(p[0] - x) < 7).map(p => p[1]); return (l.length ? Math.max(...l) : 740); };
  const row = (bone, x0, x1, n, l0, l1, w, t, up = 18) => { f.bone(bone); const X = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + f.r() * 0.8) / n).sort(() => f.r() - 0.5); X.forEach((x, i) => hang(f, x, bot(x) - up, rnd(f, l0, l1), w * rnd(f, 0.7, 1.35), t, { t: f.r() < 0.45 ? 1 : f.r() < 0.6 ? 2 : 3, p: bone === 'neck' ? 0.22 : 0.4 })); };
  row('spine_1', 262, 424, 13, 22, 70, 15, FM); row('spine_2', 430, 560, 11, 20, 60, 15, FM); row('neck', 604, 726, 24, 80, 200, 22, FM, 34); row('neck', 640, 724, 12, 60, 150, 19, F, 40);
  const cA = [430, 610], cB = [592, 570], dB = norm([1, 0.12]); let body;
  const B = share(f, () => { const I = solid(f, M, F, { step: 3.4, pen: 1.15, soft: 34, th: TH, hatch: 0, cast: true, open: p => p[0] > 700 && p[1] > 520 }); fur(f, I, F, flow, { g: 14, len: 36, w: 9, edge: 15, quiet: 0.6, stray: 0.5, th: TH, ink: 1.5, eg: 11 });
    clipDraw(f, I.d, () => { // old teeth: three healed rakes over the haunch where the hair never came back, and a snare's bald ring is not here: only what hunts deer
      for (const [x, y, k] of [[226, 560, 1], [250, 566, 0.7]]) { const q = [[x, y], [x + 26 * k, y + 30 * k], [x + 44 * k, y + 74 * k]]; f.stroke(q.map(p => add(p, [-2, 2])), 8, '#58606e', { op: 0.6 }); f.stroke(q, 5, '#c7c3c6'); f.stroke(q, 1.8, '#6d6470', { op: 0.9 }); } }); body = I; return I; }, [['spine_1', half(cA, [-1, 0], 34)], ['spine_2', [half(cA, [1, 0], 34), Q.side(add(cB, mul(dB, 34)), mul(dB, -1), 34)]], ['neck', half(cB, dB, 34)]]);
  f.bone('spine_1'); rimeOn(f, body, [190, 520], [420, 520], 15); f.bone('spine_2'); rimeOn(f, body, [436, 516], [584, 470], 17); f.bone('neck'); rimeOn(f, body, [600, 470], [690, 514], 15);

  // ---- near hind and near fore, growing out of the body
  legs('hn', F, { fade: [[250, 560], [252, 650]], open: p => p[1] < 700 || p[1] > 1000, free: p => p[1] > 690 }); f.bone('leg_hn_1'); for (const [x, y, l, w] of [[282, 792, 44, 13], [258, 812, 56, 13], [304, 780, 30, 10]]) hang(f, x, y, l, w, F, { t: 2 }); f.bone('leg_hn_2'); for (const [x, y, l] of [[204, 896, 34], [194, 884, 22]]) hang(f, x, y, l, 10, F, { t: 2 });
  legs('fn', F, { fade: [[612, 650], [606, 730]], open: p => p[1] < 760 || p[1] > 1002, free: p => p[1] > 760 }); f.bone('leg_fn_1'); for (const [x, y, l, w] of [[562, 800, 46, 13], [580, 814, 34, 11]]) hang(f, x, y, l, w, F, { t: 2 }); f.bone('leg_fn_2'); hang(f, 592, 900, 26, 9, F, { t: 2 });

  // ---- the far antler, behind the head
  const antler = (bone, B0, beam, r, tines, t, near, o = {}) => { f.bone(bone); const beamS = Q.spline([B0, ...beam], 5), n = beamS.length, rr = beamS.map((_, i) => { const u = i / (n - 1) * (r.length - 1), a = Math.min(r.length - 2, Math.floor(u)); return r[a] + (r[a + 1] - r[a]) * (u - a); });
    const T_ = tines.map(q => ({ p: Q.spline(q.p, 4), r: q.r })), M = [cap(beamS, rr, 1), ...T_.map(q => { const m = q.p.length; return cap(q.p, q.p.map((_, i) => { const u = i / (m - 1) * (q.r.length - 1), a = Math.min(q.r.length - 2, Math.floor(u)); return q.r[a] + (q.r[a + 1] - q.r[a]) * (u - a); }), 1); }), egg(B0, r[0] * 1.5, r[0] * 1.1, 0.5, r[0] * 1.3), ...(o.palm || []).map(([c, a, b, g]) => egg(c, a, b, g, b * 0.7))];
    const I = solid(f, M, t, { step: 2.3, pen: 0.85, soft: 7, hatch: 6, th: [0.9, 0.7, 0.4, 0.12], noise: 0.06, cast: near });
    for (const d of I.all) clipDraw(f, I.d, () => {}); clipDraw(f, I.d, () => { // pearling and gutters along the beam, tips polished then blackened
      for (let k = 0; k < 5; k++) { const v = -0.7 + k * 0.35, s = []; for (let i = Math.floor(n * 0.02) + k; i < n * 0.86; i += 3) { const a = beamS[Math.max(0, i - 1)], b = beamS[Math.min(n - 1, i + 1)], d = norm(sub(b, a)); s.push(add(beamS[i], mul([-d[1], d[0]], v * rr[i] + Math.sin(i * 0.9 + k) * 0.8))); } f.line(s, 1.2, k % 2 ? t[4] : t[1], { op: k % 2 ? 0.5 : 0.4 }); }
      for (const q of T_) { const m = q.p.length, e = q.p[m - 1], b = q.p[Math.max(0, m - 5)]; if (q.b) f.stroke([lerp(b, e, -0.2), lerp(b, e, 0.5), e], 14, '#1b1214', { op: 0.8 }); } });
    // where the wind packed: rime on the weather side of the beam and tines, ice hanging from their undersides
    for (const q of [beamS.filter((_, i) => i > n * 0.12), ...T_.map(q => q.p)]) { const e = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = norm(sub(b, a)); let m = [-d[1], d[0]]; if (m[0] * 0.7 - m[1] * 0.7 < 0) m = mul(m, -1); return add(p, mul(m, q === beamS ? 7 : 4)); }); if (e.length > 4) needles(f, e, near ? 11 : 8, { gap: 2.6, sw: 2 }); }
    return { I, T_ }; };
  const FARH = HORN.map(c => mix(c, '#20242f', 0.34));
  antler('antler_f', BF, [add(BF, [10, -34]), [772, 420], [772, 306], [804, 200], [862, 128]], [13, 12, 10, 9, 8, 4], [
    { p: [add(BF, [6, -10]), [806, 494], [846, 500], [874, 528]], r: [9, 8, 7, 3] }, { p: [[828, 494], [858, 476], [884, 484]], r: [6, 5, 2.4] },
    { p: [[776, 440], [818, 408], [846, 366], [852, 330]], r: [8, 7, 5, 2.4] }, { p: [[830, 392], [862, 384], [884, 362]], r: [5, 4.4, 2] },
    { p: [[772, 316], [752, 290], [742, 256]], r: [6, 5, 2.2] }, { p: [[790, 226], [782, 178], [796, 140]], r: [7, 5, 2.2] }, { p: [[824, 170], [822, 124], [838, 92]], r: [7, 5, 2.2] }, { p: [[852, 138], [880, 140], [892, 122]], r: [5, 4, 2] }], FARH, false, { palm: [[[832, 164], 22, 12, -0.8], [[846, 498], 22, 10, 0.2]] });
  f.bone('antler_f'); icicles(f, [[812, 502], [866, 520]], 3, 14, 36, 7); icicles(f, [[800, 426], [840, 388]], 2, 12, 30, 6);

  // ---- the head
  f.bone('head'); { const M = [egg(one([0.17, 0.09]), 46, 40, 0.94, 38), cap(HF([[0.2, 0.06], [0.52, 0.055], [0.88, 0.07]]), [34, 28, 26], 1), cap(HF([[0.2, 0.22], [0.54, 0.17], [0.86, 0.15]]), [25, 16, 14], 0.95), egg(one([0.92, 0.085]), 27, 29, 0.94, 22), bump(one([0.3, 0.13]), 26, 22, 0.94, 8), ridge(HF([[0.22, -0.02], [0.36, -0.015], [0.46, 0.0]]), [9, 9, 6], 1), ridge(HF([[0.4, -0.04], [0.8, -0.02]]), [8, 8], 0.6), cut(HF([[0.36, 0.13], [0.56, 0.11], [0.78, 0.1]]), [6, 7, 5], 0.8), bump(one([0.93, 0.03]), 14, 10, 0.94, 6), cut(HF([[0.28, 0.28], [0.44, 0.21]]), [6, 5], 0.6)];
    const flowH = p => norm(add(rot([-1, 0.12], 0.94), [0, 0.25]));
    const I = solid(f, M, F, { step: 2.4, pen: 0.95, soft: 14, th: TH, hatch: 0, cast: true, open: p => E.len(sub(p, one([-0.05, 0.12]))) < 30 }); fur(f, I, F, flowH, { g: 8, len: 17, w: 5, edge: 6, quiet: 0.62, th: TH, ink: 1.2, free: p => p[1] < 650 });
    clipDraw(f, I.d, () => {
      f.stroke(HF([[1.03, 0.145], [0.9, 0.16], [0.76, 0.165], [0.66, 0.185]]), 4.6, INK); f.stroke(HF([[1.0, 0.17], [0.86, 0.19], [0.74, 0.195]]), 2, F[3], { op: 0.9 });   // the shut mouth
      f.flat(HF([[0.86, 0.0], [0.96, 0.0], [1.06, 0.05], [1.06, 0.14], [0.94, 0.13], [0.87, 0.07]]), '#77808b', { op: 0.45 });
      f.flat(HF([[0.9, 0.03], [0.945, 0.012], [0.985, 0.03], [0.985, 0.07], [0.955, 0.075], [0.94, 0.05]]), '#0c0c11'); f.stroke(HF([[0.88, 0.035], [0.94, -0.004], [1.0, 0.03]]), 2.6, F[0], { op: 0.9 }); f.stroke(HF([[0.985, 0.075], [1.0, 0.11], [0.99, 0.145]]), 2.4, INK, { op: 0.8 });
      for (let i = 0; i < 8; i++) f.stroke(HF([[0.14 + i * 0.04, 0.3 - i * 0.012], [0.17 + i * 0.04, 0.25 - i * 0.01], [0.2 + i * 0.04, 0.215]]), 1.6, INK, { op: 0.55 }); });
    // the eye: long, dark, half shut, no light in it but one glint; the tear gutter below its corner
    { const e = one([0.335, 0.055]), G = frame(e, 0.86, 1); f.flat(G([[-15, 2], [-8, -4], [3, -5], [12, -1], [16, 4], [5, 6], [-7, 6]]), '#0d0d12'); f.flat(G([[-8, 1.6], [-3, -2], [5, -2], [10, 2], [2, 4.4], [-5, 4]]), '#25262d'); f.flat(G([[-4, 0], [6, 0], [4, 3], [-3, 3]]), '#07070a'); f.flat(ell(G([[4.4, -2]])[0], 1.8, 1.4, 0, 6), '#f4f8f9'); f.stroke(G([[-17, 1], [-7, -6.5], [5, -7.5], [16, 2]]), 4, '#111218'); f.stroke(G([[-13, -6], [-2, -11.5], [10, -8]]), 3.4, F[1]); f.stroke(G([[13, 4], [21, 7], [27, 6]]), 2.6, '#16171e', { op: 0.85 }); f.stroke(G([[-10, 11], [1, 12.5], [11, 9]]), 1.8, F[3], { op: 0.9 }); }
    // beard under the jaw and the ropes of the throat, a rind on the bridge
    for (const [x, y, l, w] of [[0.3, 0.32, 46, 11], [0.2, 0.36, 70, 13], [0.42, 0.27, 28, 9], [0.1, 0.34, 58, 12]]) { const p = one([x, y]); hang(f, p[0], p[1] - 4, l, w, F, { t: 2 }); }
    rimeOn(f, I, one([0.3, -0.06]), one([0.86, -0.02]), 9); icicles(f, HF([[0.96, 0.2], [0.8, 0.22]]), 3, 8, 24, 5); }

  // ---- the bell strap: hide, over the neck behind the jaw, the bell plumb at the throat, its mouth empty
  f.bone('neck'); { const s = [[656, 452], [634, 520], [632, 590], [644, 648], [664, 692]], C = Q.spline(s, 6); clipDraw(f, body.d, () => { f.line(C.map(p => add(p, [-2, 3])), 19, '#10131b', { op: 0.35 }); f.line(C, 17, INK); f.line(C, 13, HIDE[3]); f.line(C.map(p => add(p, [3, -1])), 5, HIDE[1], { op: 0.85 }); f.line(C, 1.3, '#15161c', { dash: '4 4', op: 0.8 }); });
    const b = [666, 706], G = frame(b, 0.02, 1); f.line([[656, 690], [662, 704], [670, 704], [674, 692]], 6, INK); f.line([[656, 690], [662, 704], [670, 704], [674, 692]], 3, IRON[1]);
    const o = G([[-13, 0], [-5, -6], [6, -6], [14, 0], [19, 26], [26, 50], [28, 56], [-27, 56], [-24, 50], [-18, 26]]); const d = solid(f, [cap([G([[0, 4]])[0], G([[0, 52]])[0]], [14, 27], 0.8)], IRON, { step: 2.2, pen: 0.9, hatch: 5, within: [o] }); clipDraw(f, d.d, () => { f.line(G([[-26, 44], [0, 48], [27, 44]]), 2, INK, { op: 0.7 }); f.line(G([[-26, 41], [0, 45], [27, 41]]), 1.4, IRON[0], { op: 0.7 }); f.flat(G([[-14, 6], [-6, 4], [-10, 40], [-19, 44]]), '#5b4a42', { op: 0.35 }); f.line(G([[8, 12], [5, 26], [10, 36]]), 1.8, INK); });
    f.flat(ell(G([[0, 56]])[0], 26, 5.4, 0.02, 16), '#07070a', { stroke: INK, sw: 1.8 }); f.line(G([[-18, 58], [0, 61], [18, 58]]), 1.2, IRON[1], { op: 0.7 }); needles(f, G([[-10, -4], [6, -6], [14, 2], [20, 28]]), 9, { gap: 2.4 }); icicles(f, G([[-22, 60], [22, 60]]), 3, 8, 26, 5);
    for (const [x, y, l, w] of [[622, 520, 60, 12], [634, 500, 48, 11], [620, 600, 74, 13], [650, 660, 44, 11]]) hang(f, x, y, l, w, F, { t: 1, p: 0 }); }

  // ---- the near antler
  const A = antler('antler_n', BN, [add(BN, [-6, -36]), [706, 440], [684, 330], [696, 214], [752, 122]], [16, 15, 12.5, 11, 10, 5], [
    { p: [add(BN, [4, -12]), [782, 520], [832, 536], [868, 578]], r: [11, 10, 9, 3.4], b: 1 }, { p: [[806, 526], [846, 512], [880, 530]], r: [8, 7, 2.6], b: 1 }, { p: [[824, 534], [838, 566], [838, 594]], r: [7, 5.6, 2.4], b: 1 },
    { p: [[712, 466], [752, 432], [780, 388], [784, 344]], r: [10, 9, 6.4, 2.6] }, { p: [[762, 418], [798, 412], [824, 388]], r: [7, 5.6, 2.4] },
    { p: [[686, 338], [656, 314], [640, 276]], r: [8, 6, 2.6] }, { p: [[690, 256], [660, 214], [652, 166]], r: [8, 6, 2.6] }, { p: [[712, 176], [694, 126], [700, 80]], r: [9, 6.4, 2.6] }, { p: [[738, 140], [744, 92], [764, 58]], r: [8, 6, 2.4] }, { p: [[744, 130], [784, 124], [808, 98]], r: [7, 5, 2.2] }], HORN, true, { palm: [[[716, 172], 30, 15, -1.05], [[832, 532], 32, 14, 0.35], [[762, 416], 20, 10, -0.8]] });
  f.bone('antler_n'); for (const e of [[868, 578], [880, 530], [838, 594]]) { const b = lerp(e, [800, 530], 0.42); f.stroke([b, lerp(b, e, 0.5), e], 11, '#231315', { op: 0.9 }); f.stroke([lerp(b, e, 0.1), lerp(b, e, 0.6)].concat([e]), 3, '#6a3a38', { op: 0.8 }); }
  icicles(f, [[790, 536], [822, 546]], 2, 14, 30, 7); icicles(f, [[728, 462], [762, 432]], 3, 14, 40, 7); icicles(f, [[660, 324], [676, 340]], 1, 20, 34, 7);
  // the strip of parka, hooked on the brow tine, and its cord of beads
  { const T_ = HIDE, o = [[822, 536], [850, 548], [856, 590], [850, 640], [858, 684, 1], [846, 672, 1], [842, 704, 1], [832, 680, 1], [822, 696, 1], [820, 650], [814, 590]], M = [cap([[838, 540], [836, 610], [838, 700]], [22, 24, 22], 0.6), ...Q.folds([[[[828, 552], [832, 600], [826, 660]], 4, 1], [[[846, 556], [844, 610], [848, 660]], 4, 1]], f.L)]; const I = solid(f, M, T_, { step: 2.3, pen: 0.9, within: [o], soft: 6, hatch: 6, cast: true }); clipDraw(f, I.d, () => { for (const y of [640, 650]) f.line([[812, y], [834, y + 5], [860, y - 2]], 4, '#15161c'); for (let i = 0; i < 5; i++) f.flat(ell([818 + i * 9, 646 + (i % 2) * 2], 2, 2, 0, 6), '#f1ede2'); f.flat([[814, 536], [852, 544], [852, 572], [846, 590, 1], [842, 580, 1], [838, 616, 1], [833, 588, 1], [829, 602, 1], [824, 584, 1], [818, 594]], '#2f191c', { op: 0.8 }); f.stroke([[838, 590], [837, 622], [840, 648]], 4, '#2f191c', { op: 0.75 }); }); for (let i = 0; i < 9; i++) f.line([[816 + i * 4.6, 676 + (i % 3) * 5], [815 + i * 4.8, 690 + (i % 4) * 5]], 1.3, HIDE[2]);
    Q.beads(f, [[846, 552], [866, 590], [864, 640], [868, 668]], [[0.3, 4.4], [0.42, 4.4, '#1b1c23'], [0.54, 4.6], [0.66, 4.4, '#1b1c23'], [0.78, 4.8], [0.92, 6]]); }

  // ---- the ear, laid back
  f.bone('ear'); { const e = one([-0.01, 0.04]), I = solid(f, [cap([add(e, [6, 4]), add(e, [-24, -8]), add(e, [-52, -8])], [12, 15, 3], 0.8), cut([add(e, [-4, -2]), add(e, [-26, -10]), add(e, [-42, -9])], [5, 8, 4], 1.1)], F, { step: 2.2, pen: 0.9, soft: 5, hatch: 0, cast: true }); fur(f, I, F, () => [-1, -0.05], { g: 7, len: 16, w: 5, edge: 10, quiet: 0.45 }); clipDraw(f, I.d, () => f.stroke([add(e, [-6, -2]), add(e, [-26, -10]), add(e, [-42, -9])], 7, F[4], { op: 0.8 })); }
  return Q.tidy(f);
}
module.exports = { silenceStag, heroes: [{ key: 'silence_stag', name: 'Silence Stag', tier: 'large', w: 900, h: 1100, flip: true, build: silenceStag }] };
