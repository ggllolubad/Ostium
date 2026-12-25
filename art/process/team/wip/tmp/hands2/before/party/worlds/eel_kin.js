// World I, the Eel-kin Biter, redrawn (2026-12-22; the first foe drawn to art/process/GRADING.md).
// "They feed by latching on and not letting go." A harbour boy who dived for coins under the piers. The eel has come up
// through him from behind: one unbroken body runs from a finned tail, through a boy's hips and ribs, along a neck that
// has no nape left, into a moray's head. No ball for a skull, no joint between neck and head: the outline is drawn once
// and shared out to the bones. What is left of the boy is what he wore and how he stands: torn breeches on a rope belt,
// half a shirt, the coins he brought up on a cord, a boy's ear, wet hair, long fingers with skin grown between them. A
// fish hook has torn his lip and still trails its line.
// Stalking: the far hand reaching ahead, the near elbow cocked behind, the near thigh folded under to spring.
// Same bones as before (tail and rump ride on the pelvis), so the beast motions play unchanged. Built facing right.
'use strict';
const K = require('../kit');
const KI = require('./kit_I_c');
const { E, INK, foeBase, chain, ragLimb } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig } = E;
const { PAL, fx, spline, clipDraw } = KI;
const { split, side } = require('../dirAC');
const D = require('./kit_flesh_dA');   // limb2: a limb with a shoulder, muscle and bone in one outline (2026-12-23: the joints read as pegs on sticks)
const GY = 790;

function eelKin() {
  const f = new Fig(foeBase(121, { shadowTint: '#161c2c', mud: '#1a2420', grimeY: 735 }));
  const X = fx(f), R = f.r.bind(f);
  const skin = '#3b4a5e', skinL = '#7d93ac', skinS = '#141b28', wet = '#c2d6ea', belly = '#b9b7a4', bellyS = '#585a68', cloth = '#6a5f48', linen = '#a9a794';
  const SK = (o = {}) => Object.assign({ fill: skin, shadow: skinS, shade: 0.34, maxShade: 20, tex: 'mottle121', texOp: 0.4, light: mix(skin, '#a8c0d8', 0.4) }, o);
  const NEAR = (o = {}) => SK(Object.assign({ fill: '#4b5d75', light: '#93abc6', shade: 0.3 }, o));
  const FAR = (o = {}) => SK(Object.assign({ fill: '#2b3647', light: '#4c5f78', shade: 0.4 }, o));
  const n_ = a => E.norm(a);

  // ---- the body's centre line, tail to skull, and its half widths
  const ctrl = [[34, 716], [70, 748], [114, 736], [146, 696], [178, 650], [224, 614], [276, 597], [328, 606], [372, 634], [412, 652], [446, 658]];
  const hw = [2, 9, 14, 21, 33, 29, 35, 36, 27, 24, 27];
  const C = [], W = [];
  for (let i = 0; i < ctrl.length - 1; i++) { const seg = spline([ctrl[Math.max(0, i - 1)], ctrl[i], ctrl[i + 1], ctrl[Math.min(ctrl.length - 1, i + 2)]], 5); // the middle span only
    const a = seg.findIndex(p => Math.hypot(p[0] - ctrl[i][0], p[1] - ctrl[i][1]) < 0.6), b0 = seg.findIndex((p, k) => k > a && Math.hypot(p[0] - ctrl[i + 1][0], p[1] - ctrl[i + 1][1]) < 5.2), s = seg.slice(Math.max(0, a), b0 < 0 ? undefined : b0 + 1);
    s.forEach((p, k) => { const t = k / s.length, u = t * t * (3 - 2 * t); C.push(p); W.push(hw[i] + (hw[i + 1] - hw[i]) * u); }); }
  C.push(ctrl[ctrl.length - 1]); W.push(hw[hw.length - 1]);
  const N = C.map((p, i) => { const d = n_(sub(C[Math.min(C.length - 1, i + 2)], C[Math.max(0, i - 2)])); return [d[1], -d[0]]; }); // up out of the back
  const near = p => { let b = 0, bd = 1e9; C.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const on = (i, v) => add(C[i], mul(N[i], W[i] * v)); // v: 1 the back's edge, -1 the belly's edge
  const at = (x, v) => on(near([x, 0, 0].length ? C.reduce((b, c, i) => c[0] > 110 && Math.abs(c[0] - x) < Math.abs(C[b][0] - x) ? i : b, 20) : 0), v);

  // ---- landmarks
  const P = [190, 646], T = [252, 612], NK = [366, 634], HD = [430, 656];
  const hF = frame([462, 660], 0.13, 60), hinge = hF([[0.06, 0.2]])[0];
  const SN = [336, 630], EN = [322, 706], WN = [394, 760], SF = [354, 634], EF = [408, 694], WF = [478, 757];
  const HN = [192, 658], KN = [262, 700], AN = [190, 752], HF = [214, 654], KF = [286, 690], AF = [256, 754];
  f.joint('pelvis', P).joint('spine_1', T, 'pelvis').joint('neck', NK, 'spine_1').joint('head', HD, 'neck').joint('jaw', hinge, 'head');
  f.joint('leg_fn_1', SN, 'spine_1').joint('leg_fn_2', EN, 'leg_fn_1').joint('leg_fn_3', WN, 'leg_fn_2');
  f.joint('leg_ff_1', SF, 'spine_1').joint('leg_ff_2', EF, 'leg_ff_1').joint('leg_ff_3', WF, 'leg_ff_2');
  f.joint('leg_hn_1', HN, 'pelvis').joint('leg_hn_2', KN, 'leg_hn_1').joint('leg_hn_3', AN, 'leg_hn_2');
  f.joint('leg_hf_1', HF, 'pelvis').joint('leg_hf_2', KF, 'leg_hf_1').joint('leg_hf_3', AF, 'leg_hf_2');
  const cutAt = p => { const i = near(p), d = n_(sub(C[Math.min(C.length - 1, i + 3)], C[Math.max(0, i - 3)])); return [mul(d, -1), d, W[i] * 0.9]; };
  const cP = cutAt(T), cN = cutAt(NK), cH = cutAt(HD);
  const BONES = [['pelvis', side(T, cP[0], cP[2])], ['spine_1', [side(T, cP[1], cP[2]), side(NK, cN[0], cN[2])]], ['neck', [side(NK, cN[1], cN[2]), side(HD, cH[0], cH[2])]], ['head', side(HD, cH[1], cH[2])]];

  // ---- a webbed hand (or foot) set down on the floor: the back of the hand rising to the knuckles, four long fingers
  // fanned over the stones, each arched at its middle joint and hooked at the tip, dark skin stretched between them
  const paw = (w, s, look, o = {}) => {
    const foot = !!o.foot, kn = add([w[0], GY], [s * (foot ? 0.86 : 0.56), -s * (foot ? 0.2 : 0.24)]);
    const Lf = foot ? [0.62, 0.74, 0.7, 0.56] : [0.98, 1.2, 1.12, 0.84], F = [];
    for (let i = 0; i < 4; i++) { const u = i / 3, k0 = add(kn, [-s * 0.2 * u + s * 0.05, s * (0.02 + 0.15 * u)]), L = s * Lf[i], drop = GY - 5 + u * 9 - k0[1];
      F.push([k0, add(k0, [L * 0.42, -s * 0.13 + drop * 0.12]), add(k0, [L * 0.8, drop * 0.62]), add(k0, [L, drop])]); }
    for (let i = 0; i < 3; i++) { const a = F[i], b = F[i + 1]; f.flat([a[0], a[1], lerp(a[2], a[3], 0.2), add(lerp(lerp(a[1], a[2], 0.5), lerp(b[1], b[2], 0.5), 0.5), [1, 3]), lerp(b[2], b[3], 0.15), b[1], b[0]], mix(look.fill, '#0b0f18', 0.5), { op: 0.92 });
      f.line([lerp(a[2], a[3], 0.2), add(lerp(lerp(a[1], a[2], 0.5), lerp(b[1], b[2], 0.5), 0.5), [1, 3]), lerp(b[2], b[3], 0.15)], 1, mix(look.fill, '#fff', 0.25), { op: 0.55 }); }
    for (let i = 0; i < 4; i++) { const q = F[i], b = s * (foot ? 0.15 : 0.125);
      f.part(chain(q, [b * 1.15, b * 1.12, b * 0.86, b * 0.55], { bp: [[1, 0, 0.3, 0.12], [2, 0, 0.2, 0.1]], steps: 5 }), Object.assign({}, look, { inkW: 1, inkHeavy: 1.6, cast: false, shade: 0.34, maxShade: 3, hatch: false, k: 0.9 }));
      f.stroke([add(q[3], [-2, -2.4]), add(q[3], [s * 0.09, 0]), add(q[3], [s * 0.15, s * 0.07])], s * 0.085, '#d0cbb4'); f.line([add(q[3], [-1, -3]), add(q[3], [s * 0.09, -0.6]), add(q[3], [s * 0.15, s * 0.07])], 0.9, INK, { op: 0.8 });
      f.line([add(q[1], [-b * 0.3, -b * 0.35]), add(q[1], [b * 0.3, -b * 0.3])], 1.1, wet, { op: 0.55 }); }
    const top = w[1] - 4, back = foot
      ? [[w[0] - s * 0.25, top - 5], [w[0] - s * 0.25, w[1] + (GY - w[1]) * 0.25], [w[0] - s * 0.27, w[1] + (GY - w[1]) * 0.45], [w[0] - s * 0.17, w[1] + (GY - w[1]) * 0.62], [w[0] + s * 0.14, w[1] + (GY - w[1]) * 0.6]]   // the heel off the ground
      : [[w[0] - s * 0.22, top - 4], [w[0] - s * 0.19, w[1] + s * 0.2], [w[0] - s * 0.12, GY - s * 0.14], [w[0] - s * 0.01, GY - 1], [w[0] + s * 0.2, GY - s * 0.05]];  // the heel of the palm on it
    f.part([...back, add(kn, [-s * 0.08, s * 0.24]), add(kn, [s * 0.09, s * 0.11]), add(kn, [s * 0.1, -s * 0.05]), add(kn, [-s * 0.08, -s * 0.12]), [w[0] + s * 0.3, w[1] + (GY - w[1]) * (foot ? 0.36 : 0.42)], [w[0] + s * 0.22, w[1] + s * 0.06], [w[0] + s * (foot ? 0.23 : 0.21), top - 5]], Object.assign({}, look, { cast: false, k: 0.85, inkW: 1.2, inkHeavy: 1.9, shade: 0.22, maxShade: 6, hatch: false }));
    for (let i = 0; i < 3; i++) f.line([add(w, [s * (0.0 + i * 0.05), s * 0.12]), lerp(w, F[i][0], 0.6), add(F[i][0], [-2, -1])], 0.9, INK, { op: 0.42 }); // tendons fanning to the knuckles
    f.stroke([add(w, [s * 0.12, 0]), add(kn, [-s * 0.05, -s * 0.14])], 1.8, wet, { op: 0.4 });
    if (!foot) { const th = [add(w, [s * 0.02, s * 0.3]), add(w, [s * 0.3, s * 0.66]), [w[0] + s * 0.52, GY + 4]]; f.part(chain(th, [s * 0.2, s * 0.15, s * 0.08], { steps: 5 }), Object.assign({}, look, { inkW: 1.1, inkHeavy: 1.7, cast: false, shade: 0.4 })); f.stroke([add(th[2], [-2, -2]), add(th[2], [s * 0.12, 2])], s * 0.08, '#d0cbb4'); }
  };
  // a limb drawn as one outline over its middle joint, shared between its two bones
  const cut = (J, a, b, r) => [side(J, n_(sub(a, J)), r), side(J, n_(sub(b, J)), r)];
  const limb3 = (b1, b2, A, J, B2, ws, look, leg, after) => { const c = look.fill, p = D.pal(c, { d: mix(c, '#0e1424', 0.55), dd: mix(c, '#070a14', 0.8), l: mix(c, '#a9c4dc', 0.5) });
    D.limb2(f, A, J, B2, ws, p, [b1, b2], { leg, texOp: 0.3 }); if (after) { const q = cut(J, A, B2, ws[2] * 0.8); split(f, after, [[b1, q[0]], [b2, q[1]]]); } };

  X.puddle([286, 787], 215, 0.35);

  // ---- the fin, behind everything: from between his shoulders to the tip of the tail, torn, its rays showing
  const i0 = near([356, 620]), fin = i => { const t = i / i0, h = i < 24 ? 9 + i * 0.55 : 22 - 9 * Math.max(0, (t - 0.45) / 0.55); return h * (0.82 + 0.18 * Math.sin(i * 0.9)) * (i > i0 - 5 ? (i0 - i) / 5 : 1); };
  const tears = new Set([13, 27, 28, 44, 57, 58]);
  split(f, () => {
    const top = []; for (let i = 0; i <= i0; i++) top.push(tears.has(i) ? [...on(i, 1.05), 1] : [...add(on(i, 1), mul(add(N[i], [-0.28, 0]), Math.max(0, fin(i)))), i % 3 === 0 ? 1 : 0]);
    const low = []; for (let i = i0; i >= 0; i--) low.push(on(i, 0.5));
    f.part([...top, ...low], { fill: '#2c3344', shadow: '#10141f', light: '#5d6c84', shade: 0.3, tex: 'mottle121', texOp: 0.3, inkW: 1.3, inkHeavy: 2 });
    for (let i = 2; i < i0; i += 3) if (!tears.has(i)) f.line([on(i, 0.9), add(on(i, 1), mul(add(N[i], [-0.28, 0]), Math.max(0, fin(i)) * 0.93))], 1.1, '#8b9ab0', { op: 0.6 });
    for (let i = 3; i < 26; i += 3) f.line([on(i, -0.9), add(on(i, -1), mul(add(N[i], [0.3, 0]), -7))], 1, '#8b9ab0', { op: 0.4 });
  }, BONES.slice(0, 3));
  // the under-fin of the tail
  f.bone('pelvis'); { const a = [], b = []; for (let i = 0; i < 27; i++) { a.push([...add(on(i, -1), mul(add(N[i], [0.3, 0]), -(3 + 10 * Math.sin(Math.min(1, i / 26) * Math.PI)))), i % 3 === 0 ? 1 : 0]); b.push(on(i, -0.4)); } f.part([...a, ...b.reverse()], { fill: '#2c3344', shadow: '#10141f', shade: 0.35, inkW: 1.2, inkHeavy: 1.8, cast: false }); }

  // ---- far limbs, in the body's shade
  limb3('leg_hf_1', 'leg_hf_2', HF, KF, AF, [56, 50, 31, 36, 19], FAR(), true);
  f.bone('leg_hf_3'); paw(AF, 40, FAR(), { foot: true });
  limb3('leg_ff_1', 'leg_ff_2', SF, EF, WF, [40, 34, 22, 29, 16], FAR(), false, () => { f.line([lp(EF, WF, 0.2, 3), lp(EF, WF, 0.9, 2)], 1, INK, { op: 0.4 }); });
  f.bone('leg_ff_3'); paw(WF, 42, FAR());

  // ---- the one body: tail, rump, ribs, neck, skull
  const skull = [[-0.3, -0.5], [0.02, -0.6], [0.36, -0.53], [0.66, -0.38], [0.98, -0.29], [1.34, -0.25], [1.62, -0.18], [1.76, -0.05], [1.73, 0.06], [1.58, 0.12], [1.3, 0.085], [0.95, 0.07], [0.6, 0.085], [0.3, 0.14], [0.08, 0.2]];
  const throat = [[-0.02, 0.36], [-0.26, 0.47]];
  const last = C.length - 3, outline = [...C.slice(0, last).map((_, i) => on(i, 1)).filter((_, i) => i % 2 === 0), ...hF(skull), ...hF(throat), ...C.slice(0, last).map((_, i) => on(i, -1)).filter((_, i) => i % 2 === 0).reverse()];
  const band = (a, b, v0, v1, st = 2) => { const p = [], q = []; for (let i = a; i <= b; i += st) { p.push(on(i, typeof v0 === 'function' ? v0(i) : v0)); q.push(on(i, typeof v1 === 'function' ? v1(i) : v1)); } return [...p, ...q.reverse()]; };
  split(f, () => {
    f.part(outline, SK({ maxShade: 26 }));
    clipDraw(f, E.smooth(outline), () => {
      // the pale belly, its edge breaking up into the dark of the flank; hatched, not a stripe
      const e = i => -0.34 + 0.1 * Math.sin(i * 0.8) + 0.06 * Math.sin(i * 2.3);
      const e2 = i => e(i) - 0.75 * Math.pow(Math.max(0, 1 - (i - 16) / 26), 1.5) - 0.7 * Math.pow(Math.max(0, 1 - (last - i) / 12), 1.4);
      f.part(band(18, last, e2, -1.3), { fill: belly, shadow: bellyS, shade: 0.45, maxShade: 13, light: '#d6d3bd', tex: 'mottle121', texOp: 0.45, inkW: 0, cast: false });
      for (let i = 20; i < last; i += 2) f.line([on(i, e2(i) + 0.16), on(i + 1, e2(i) - 0.14)], 1.3, skin, { op: 0.75 });
      for (let i = 34; i < last - 8; i += 3) f.line([on(i, -0.55), on(i + 1, -0.8), on(i, -1)], 0.9, bellyS, { op: 0.6 }); // creases across the belly
      // an eel's marbling: small pale broken flecks along the back, thinning toward the ribs
      for (let k = 0; k < 74; k++) { const i = 4 + Math.floor(R() * (last - 6)), v = 0.82 - R() * R() * 1.0, a = R() * 3, s = 1.6 + R() * 3; f.flat(ell(on(i, v), s * 1.5, s * 0.7, a, 7), k % 4 ? '#93a4b0' : '#1a2230', { op: k % 4 ? 0.3 : 0.5 }); }
      // the lateral line
      f.line(C.slice(8, last).map((_, i) => on(i + 8, 0.12 + 0.03 * Math.sin(i))).filter((_, i) => i % 3 === 0), 1.1, '#8ea2b6', { op: 0.4, });
    });
    // ribs pressing through: each a shadowed hollow with a lit edge, curving round the barrel of his chest
    const a = near([252, 600]), b = near([332, 606]);
    for (let k = 0; k < 6; k++) { const i = a + Math.round((b - a) * (k + 0.3) / 6), sw = 3 - k * 0.12, q = v => on(Math.max(0, Math.min(C.length - 1, i - Math.round((1 - v) * 3.4))), v);
      f.stroke([q(0.5), q(0.1), q(-0.28), q(-0.52)], sw + 1.4, '#0f1522', { op: 0.85 }); f.stroke([add(q(0.46), [4, 0]), add(q(0.08), [4.6, 0]), add(q(-0.26), [4.4, 0])], 1.8, skinL, { op: 0.6 }); }
    // the shoulder blade, a flat bone sliding under the skin
    f.part([on(near([312, 604]), 0.86), on(near([344, 612]), 0.82), on(near([350, 618]), 0.2), on(near([330, 606]), -0.12), on(near([318, 604]), 0.3)], SK({ fill: mix(skin, skinL, 0.22), inkW: 0.9, inkHeavy: 1.8, cast: false, shade: 0.3, hatch: false }));
    // the wet running light along the back, broken so it reads as water and not as a rim
    for (const [x0, x1, v, w] of [[150, 178, 0.72, 3], [196, 236, 0.76, 3.4], [256, 300, 0.78, 3.6], [352, 384, 0.72, 3], [392, 432, 0.7, 3.2]]) { const i = near(C.reduce((q, c) => c[0] > 120 && Math.abs(c[0] - x0) < Math.abs(q[0] - x0) ? c : q, C[40])), j = near(C.reduce((q, c) => c[0] > 120 && Math.abs(c[0] - x1) < Math.abs(q[0] - x1) ? c : q, C[40])); const s = []; for (let k = i; k <= j; k += 2) s.push(on(k, v)); if (s.length > 2) f.stroke(s, w, wet, { op: 0.55 }); }
    // neck: loose folds behind the jaw, the round gill hole of a moray with its frayed lip
    for (let k = 0; k < 4; k++) { const i = near([388 + k * 11, 648]); f.line([on(i, 0.35 - k * 0.05), on(i - 1, -0.1), on(i, -0.6)], 1.2, INK, { op: 0.45 }); }
    { const g = near([398, 648]); f.flat(ell(on(g, -0.2), 5.6, 7.4, 0.5, 9), '#07090f'); f.line([add(on(g, -0.2), [4, -7]), add(on(g, -0.2), [7, 0]), add(on(g, -0.2), [3, 8])], 1.6, skinL, { op: 0.7 }); }
    // the skull: a hump of muscle behind the eye, the brow a boy's, creases of the lip drawn back
    f.line(hF([[-0.2, -0.36], [0.06, -0.3], [0.24, -0.06], [0.2, 0.14]]), 1.5, INK, { op: 0.5 }); // the jaw muscle's front edge
    f.stroke(hF([[-0.22, -0.42], [0.08, -0.5], [0.34, -0.44]]), 3.4, wet, { op: 0.5 }); f.stroke(hF([[0.94, -0.22], [1.24, -0.19], [1.5, -0.14]]), 2.6, wet, { op: 0.55 });
    f.part(hF([[0.42, -0.36], [0.62, -0.38], [0.86, -0.28], [0.92, -0.18], [0.7, -0.12], [0.48, -0.16]]), SK({ fill: mix(skin, skinS, 0.35), inkW: 0, cast: false, hatch: false })); // the hollow of the eye
    f.flat(hF([[0.44, -0.2], [0.58, -0.33], [0.8, -0.3], [0.92, -0.18], [0.72, -0.1], [0.54, -0.11]]), '#0b0f18', { op: 0.6 }); // sunk in its hollow
    f.flat(hF([[0.54, -0.195], [0.64, -0.235], [0.77, -0.225], [0.83, -0.18], [0.69, -0.155]]), '#8e9684'); // a boy's eye, half shut and filmed over
    f.flat(hF(ell([0.715, -0.193], 0.042, 0.036, 0, 10)), '#4c574f'); f.flat(hF(ell([0.722, -0.19], 0.016, 0.026, 0, 7)), '#0c1014'); f.flat(hF(ell([0.69, -0.208], 0.012, 0.01, 0, 6)), '#e6ece2');
    f.part(hF([[0.46, -0.2], [0.58, -0.31], [0.76, -0.31], [0.88, -0.2], [0.84, -0.185], [0.76, -0.228], [0.64, -0.24], [0.53, -0.19]]), SK({ fill: mix(skin, skinS, 0.15), inkW: 0.9, inkHeavy: 1.2, cast: false, hatch: false, shade: 0.3 })); // the heavy lid
    f.line(hF([[0.5, -0.185], [0.63, -0.24], [0.77, -0.23], [0.86, -0.175]]), 2, INK); f.stroke(hF([[0.36, -0.32], [0.58, -0.42], [0.88, -0.29]]), 4.4, '#111724'); f.line(hF([[0.52, -0.14], [0.69, -0.115], [0.84, -0.145]]), 1.1, INK, { op: 0.6 }); f.line(hF([[0.5, -0.09], [0.68, -0.06], [0.86, -0.1]]), 1, skinL, { op: 0.45 });
    f.part(chain(hF([[1.52, -0.2], [1.58, -0.33], [1.66, -0.37]]), [6, 5, 4], { steps: 4 }), SK({ inkW: 1, inkHeavy: 1.4, cast: false })); // tube nostril
    f.flat(hF(ell([1.3, -0.2], 0.035, 0.022, 0.2, 7)), '#06080e');
    for (const [x, y] of [[1.02, -0.1], [1.16, -0.09], [1.3, -0.07], [1.44, -0.05], [1.58, -0.03]]) f.flat(hF(ell([x, y], 0.018, 0.018, 0, 6)), '#0a0d15', { op: 0.85 }); // pores along the lip
    f.line(hF([[0.3, 0.06], [0.7, 0.0], [1.1, -0.01], [1.5, 0.03], [1.68, 0.02]]), 1.2, INK, { op: 0.5 }); // the lip's fold
    f.part(hF([[-0.34, -0.18], [-0.26, -0.33], [-0.12, -0.32], [-0.08, -0.18], [-0.16, -0.04], [-0.27, -0.03]]), SK({ fill: '#66758a', inkW: 1.2, inkHeavy: 1.8, cast: false, shade: 0.4 })); f.line(hF([[-0.27, -0.12], [-0.23, -0.24], [-0.15, -0.23], [-0.18, -0.1]]), 1.1, INK, { op: 0.7 }); // his own ear
  }, BONES);

  // ---- hair: what is left of it, plastered down the neck in ropes, dripping
  f.bone('head');
  for (const [a, l, w] of [[[-0.02, -0.57], 46, 5.5], [[-0.16, -0.54], 58, 6.5], [[0.12, -0.57], 34, 4.5], [[-0.26, -0.5], 50, 5]]) { const p = hF([a])[0]; f.stroke([p, add(p, [-l * 0.42, 2]), add(p, [-l * 0.8, 13]), add(p, [-l, 27])], w + 1.6, INK); f.stroke([p, add(p, [-l * 0.42, 2]), add(p, [-l * 0.8, 13]), add(p, [-l, 26])], w, '#28291f'); f.line([add(p, [-4, 1]), add(p, [-l * 0.5, 4]), add(p, [-l * 0.82, 14])], 0.9, '#7c8272', { op: 0.6 }); }

  // ---- upper teeth: glassy, hooked back toward the throat, no two the same length, rooted in dark gum
  const fang = (F, x, y, h, dir, lean) => { const r = h * 0.17 + 0.012, p = [[x - r, y], [x + r, y - 0.004], [x + r * 0.35 - lean * 0.4, y + dir * h * 0.6], [x - lean, y + dir * h, 1], [x - r * 0.9 - lean * 0.35, y + dir * h * 0.5]]; f.flat(F(p), '#ded9c2'); f.line(F([p[1], p[2], p[3]]), 1, INK, { op: 0.85 }); f.line(F([p[0], p[4], p[3]]), 1.2, INK, { op: 0.9 }); f.flat(F([[x - r, y], [x + r, y], [x, y + dir * h * 0.22]]), '#7a5a5c', { op: 0.55 }); };
  f.part(hF([[0.2, 0.15], [0.6, 0.075], [1.0, 0.055], [1.4, 0.08], [1.66, 0.09], [1.6, 0.135], [1.3, 0.12], [0.95, 0.105], [0.6, 0.125], [0.26, 0.19]]), { fill: '#6d4b52', shadow: '#2c1a22', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); // gum
  for (const [x, h] of [[0.42, 0.1], [0.56, 0.16], [0.68, 0.12], [0.82, 0.2], [0.96, 0.13], [1.08, 0.23], [1.21, 0.14], [1.33, 0.27], [1.46, 0.17], [1.57, 0.22]]) fang(hF, x, 0.112 - 0.012 * Math.sin(x * 3), h, 1, h * 0.38);
  // the hook through his lip and the line he snapped
  { const h0 = hF([[1.5, 0.0]])[0]; f.line([add(h0, [0, -5]), add(h0, [2, 6]), add(h0, [9, 12]), add(h0, [14, 5]), add(h0, [12, 1])], 3.2, INK); f.line([add(h0, [0, -5]), add(h0, [2, 6]), add(h0, [9, 12]), add(h0, [14, 5]), add(h0, [12, 1])], 1.6, '#a9a296'); f.line([add(h0, [0, -5]), add(h0, [7, -24]), add(h0, [26, -16]), add(h0, [32, 18]), add(h0, [27, 52])], 1, '#c7c4b4', { op: 0.8 }); f.flat(ell(add(h0, [0, 2]), 3.4, 2.4, 0.4, 8), '#5a1512'); f.stroke([add(h0, [0, 3]), add(h0, [-1, 12])], 2, '#5a1512', { op: 0.8 }); }

  // ---- the lower jaw, hinged wide; between the jaws only the room shows
  f.bone('jaw');
  const jF = p => hF(p).map(q => add(hinge, rot(sub(q, hinge), 0.5)));
  f.part(jF([[0.24, 0.17], [0.6, 0.2], [1.0, 0.2], [1.4, 0.16], [1.54, 0.15], [1.52, 0.22], [1.3, 0.27], [0.9, 0.3], [0.5, 0.3], [0.2, 0.27]]), { fill: '#7d565c', shadow: '#301c24', shade: 0.4, inkW: 1, cast: false, hatch: false, tex: 'mottle121', texOp: 0.4 }); // the lining, wet
  f.stroke(jF([[0.36, 0.23], [0.8, 0.245], [1.2, 0.225]]), 2.2, '#c99a98', { op: 0.6 });
  f.part(jF([[-0.12, 0.14], [0.1, 0.22], [0.5, 0.27], [0.95, 0.265], [1.36, 0.215], [1.58, 0.17], [1.66, 0.22], [1.6, 0.32], [1.34, 0.4], [0.95, 0.46], [0.5, 0.5], [0.12, 0.5], [-0.16, 0.42], [-0.26, 0.26]]), SK({ fill: '#46566c', maxShade: 17 }));
  clipDraw(f, E.smooth(jF([[-0.12, 0.14], [0.1, 0.22], [0.5, 0.27], [0.95, 0.265], [1.36, 0.215], [1.58, 0.17], [1.66, 0.22], [1.6, 0.32], [1.34, 0.4], [0.95, 0.46], [0.5, 0.5], [0.12, 0.5], [-0.16, 0.42], [-0.26, 0.26]])), () => { f.part(jF([[-0.3, 0.42], [0.2, 0.4], [0.7, 0.39], [1.2, 0.34], [1.66, 0.27], [1.66, 0.6], [-0.3, 0.7]]), { fill: belly, shadow: bellyS, shade: 0.4, maxShade: 9, inkW: 0, cast: false, tex: 'mottle121', texOp: 0.4 }); for (let i = 0; i < 9; i++) f.line(jF([[0.1 + i * 0.16, 0.37], [0.06 + i * 0.16, 0.47]]), 1, skin, { op: 0.6 }); });
  f.stroke(jF([[0.3, 0.3], [0.8, 0.31], [1.3, 0.265]]), 2.2, wet, { op: 0.5 });
  for (const [x, h] of [[0.5, 0.11], [0.64, 0.17], [0.78, 0.12], [0.9, 0.21], [1.03, 0.14], [1.15, 0.25], [1.28, 0.15], [1.4, 0.22], [1.51, 0.16]]) fang(jF, x, 0.262 - 0.06 * Math.max(0, x - 1), h, -1, h * 0.36);
  f.stroke([jF([[1.46, 0.36]])[0], add(jF([[1.46, 0.36]])[0], [2, 17])], 2, '#a9c6d4', { op: 0.7 }); X.drip(add(jF([[1.46, 0.36]])[0], [2, 24])); X.drip(add(jF([[0.96, 0.5]])[0], [0, 14]), 0.8);
  f.part([jF([[0.74, 0.24]])[0], jF([[0.92, 0.22]])[0], add(jF([[0.95, 0.4]])[0], [3, 8]), [...add(jF([[0.88, 0.4]])[0], [0, 24]), 1], add(jF([[0.82, 0.4]])[0], [-3, 11]), [...add(jF([[0.76, 0.4]])[0], [-6, 18]), 1]], { fill: '#7c3a34', shadow: '#3a1614', tex: 'weave121', texOp: 0.5, inkW: 1.1, inkHeavy: 1.6, cast: false }); // a rag of someone's sleeve caught in the teeth

  // ---- the boy's shirt: half of it, wrung round the shoulders, its front hanging in strips
  f.bone('spine_1');
  { const i1 = near([322, 604]), i2 = near([362, 628]), a = on(i1, 1.06), b = on(i2, 1.1), c = on(i2, -0.5), d = on(i2, -1.12), e = on(i1, -1.1), g = on(i1, 0);
    const LN = (o = {}) => Object.assign({ fill: linen, shadow: '#4e4f54', light: '#d2cfb8', shade: 0.36, maxShade: 16, tex: 'weave121', texOp: 0.45 }, o);
    f.part([add(a, [-10, 2]), a, b, add(b, [5, 12]), c, d, [...add(d, [-3, 30]), 1], add(d, [-9, 12]), [...add(d, [-15, 40]), 1], add(d, [-21, 13]), [...add(e, [6, 24]), 1], add(e, [0, 4]), [...add(g, [-14, 6]), 1], add(g, [-5, -10])], LN());
    for (const [p, q, r] of [[a, g, e], [lerp(a, b, 0.45), lerp(g, c, 0.5), lerp(e, d, 0.5)], [lerp(a, b, 0.8), lerp(g, c, 0.85), lerp(e, d, 0.85)]]) { f.stroke([add(p, [2, 6]), add(q, [-3, 0]), add(r, [0, 4])], 2.6, '#55565a', { op: 0.75 }); f.line([add(p, [6, 7]), add(q, [1, 0]), add(r, [4, 2])], 1.1, '#e4e1cc', { op: 0.6 }); }
    f.part([add(b, [-7, -3]), add(b, [6, 3]), add(c, [9, -6]), add(d, [6, 1]), add(d, [-4, 5]), add(c, [-1, 0])], LN({ fill: '#b8b59f', inkW: 1.1, inkHeavy: 1.9, cast: false })); // the neckband
    for (let k = 0; k < 6; k++) { const q = lerp(add(b, [0, 4]), add(d, [1, -2]), (k + 0.5) / 6); f.line([add(q, [-3 + k * 0.8, -2]), add(q, [3 + k * 0.8, 1])], 1, '#5d5a4c', { op: 0.7 }); }
    f.flat(ell(lerp(g, c, 0.4), 7, 5, 0.6, 9), '#6d5a3a', { op: 0.35 }); f.flat(ell(add(lerp(e, d, 0.4), [0, 6]), 8, 5, 0.2, 9), '#37463a', { op: 0.45 }); }
  // his takings on a cord: pierced coins, green with the sea, hanging plumb from the neck
  f.bone('neck');
  { const i = near([384, 644]), t = on(i, 1.0), m = on(i, -0.1), u = on(i, -1.0), z = add(u, [2, 15]); f.line([t, add(m, [5, 0]), u, z], 3, INK); f.line([t, add(m, [5, 0]), u, z], 1.5, '#8d7c58');
    for (const [d, r, c] of [[[-6, 5], 6.4, '#6f8a74'], [[7, 7], 7, '#8a7a4e'], [[0, 16], 7.6, '#7c927c']]) { const p = add(z, d); f.line([z, p], 1.2, '#8d7c58'); f.part(ell(p, r * 0.82, r, 0.2, 14), { fill: c, light: '#c4cfae', shadow: '#2c3a30', shade: 0.45, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false }); f.flat([add(p, [-1.7, -2.6]), add(p, [1.5, -2.8]), add(p, [1.7, 0.4]), add(p, [-1.4, 0.5])], '#171c18'); f.line([add(p, [-r * 0.5, r * 0.4]), add(p, [0, r * 0.66]), add(p, [r * 0.45, r * 0.4])], 0.9, '#e2e8c8', { op: 0.55 }); } }

  // ---- breeches over the rump: rope belt, a patch, the seat gone where the tail came through
  f.bone('pelvis');
  { const a = near([164, 670]), b = near([222, 616]), CL = (o = {}) => Object.assign({ fill: cloth, shadow: '#29251c', light: '#9c8e6c', shade: 0.4, maxShade: 18, tex: 'weave121', texOp: 0.55 }, o), p = [], q = [];
    for (let i = a; i <= b; i += 2) { p.push(on(i, 1.09)); q.push(on(i, -1.12)); }
    const seat = [[...on(a - 3, 0.62), 1], on(a + 1, 0.3), [...on(a - 4, 0.0), 1], on(a + 1, -0.3), [...on(a - 3, -0.75), 1]];
    f.part([...p, ...q.slice().reverse(), ...seat.reverse()], CL());
    for (const [x, v0, v1] of [[4, 0.9, -0.2], [10, 0.6, -0.7], [16, 0.9, 0.0], [21, 0.4, -0.9]]) { const i = Math.min(b, a + x); f.stroke([on(i, v0), on(i - 1, (v0 + v1) / 2), on(i + 1, v1)], 2.4, '#2a261c', { op: 0.75 }); f.line([add(on(i, v0), [3, 1]), add(on(i - 1, (v0 + v1) / 2), [3, 1])], 1, '#b3a47e', { op: 0.55 }); }
    const pc = on(a + 9, 0.42), pa = 0.55, pf = pts => pts.map(u => add(pc, rot(u, -pa))); f.part(pf([[-11, -9, 1], [10, -10, 1], [12, 8, 1], [-10, 10, 1]]), CL({ fill: '#4d5148', light: '#7f8474', inkW: 1.1, inkHeavy: 1.6, cast: false })); for (const [x, y, dx, dy] of [[-9, -9, 0, -4], [-2, -10, 0, -4], [6, -10, 0, -4], [11, -4, 4, 0], [12, 4, 4, 0], [6, 9, 0, 4], [-3, 10, 0, 4], [-10, 5, -4, 0], [-11, -3, -4, 0]]) f.line(pf([[x, y - dy * 0.4], [x + dx, y + dy]]), 1.2, '#c9bd98', { op: 0.8 });
    // the belt: laid rope, its strands slanting, knotted at the hip with a long tail
    const rp = []; for (let v = 1.14; v >= -1.16; v -= 0.23) rp.push(on(b, v)); f.stroke(rp, 13, INK); f.line(rp, 9.5, '#8a774f'); for (let k = 0; k < rp.length - 1; k++) { const u = lerp(rp[k], rp[k + 1], 0.5); f.line([add(u, [-5, -2.6]), add(u, [4.6, 3])], 1.3, '#3c3120', { op: 0.85 }); f.line([add(u, [-3.4, -4]), add(u, [2, -0.6])], 1.1, '#c9b483', { op: 0.6 }); }
    const kt = on(b, 0.15); f.part([add(kt, [-9, -5]), add(kt, [2, -9]), add(kt, [10, -2]), add(kt, [7, 8]), add(kt, [-5, 9])], { fill: '#8a774f', shadow: '#33291a', light: '#c9b483', shade: 0.45, inkW: 1.3, inkHeavy: 2.2, tex: 'hatch121', texOp: 0.35 }); f.line([add(kt, [-6, 2]), add(kt, [1, -4]), add(kt, [7, 1])], 1.4, '#3c3120');
    for (const [dx, l] of [[-2, 40], [6, 29]]) { const s = [add(kt, [dx, 6]), add(kt, [dx + 2, 6 + l * 0.5]), add(kt, [dx - 1, 6 + l])]; f.stroke(s, 7, INK); f.line(s, 3.6, '#8a774f'); for (let k = 1; k < 6; k++) { const u = lerp(s[0], s[2], k / 6); f.line([add(u, [-2, -1]), add(u, [2.4, 1.4])], 1, '#3c3120', { op: 0.8 }); } for (const g of [-3, 0, 3]) f.line([s[2], add(s[2], [g, 7])], 1.1, '#a8946a'); }
    X.mussel(add(on(b, -0.55), [-5, 0]), 0.7, 0.5); }
  X.voidHole(on(near([240, 604]), 0.0), 4.4, 12, 0.35);   // unmade: under the last rib
  X.barnacles([[...on(near([146, 696]), 0.35), 4.6], [...on(near([140, 704]), 0.05), 3.6], [...on(near([152, 690]), -0.1), 3], [...on(near([112, 736]), 0.2), 3.4]]);

  // ---- near hind leg: thigh folded forward under the ribs, a bony knee, a long shin back to the lifted heel
  limb3('leg_hn_1', 'leg_hn_2', HN, KN, AN, [66, 58, 35, 41, 21], NEAR(), true, () => {
    // the kneecap is in the limb's own planes now
    f.stroke([lp(HN, KN, 0.36, -17), lp(HN, KN, 0.6, -14), lp(HN, KN, 0.8, -11)], 3, wet, { op: 0.5 }); f.line([lp(HN, KN, 0.4, 8), lp(HN, KN, 0.7, 10), lp(HN, KN, 0.9, 7)], 1.3, INK, { op: 0.55 });
    f.stroke([lp(KN, AN, 0.16, -5), lp(KN, AN, 0.5, -4), lp(KN, AN, 0.86, -3)], 2.2, wet, { op: 0.45 }); f.line([lp(KN, AN, 0.2, 5), lp(KN, AN, 0.5, 5), lp(KN, AN, 0.96, 3)], 1.2, INK, { op: 0.55 });
    f.flat(ell(lp(HN, KN, 0.62, -2), 5, 2.4, 0.4, 8), '#93a4b0', { op: 0.3 }); f.flat(ell(lp(HN, KN, 0.74, 3), 3.6, 2, 0.8, 8), '#93a4b0', { op: 0.3 });
    const cf = { fill: cloth, shadow: '#29251c', light: '#9c8e6c', shade: 0.4, maxShade: 15, tex: 'weave121', texOp: 0.55 }; { const g = ragLimb(f, lerp(HN, KN, -0.42), lerp(HN, KN, 0.42), 78, 68, { depth: 11, teeth: 7 }); f.part(g, Object.assign({}, cf, { inkW: 0, inkHeavy: 0, cast: false })); f.line(g.slice(5), 1.6, INK, { straight: false }); D.clip(f, g, () => { const c = D.pal(cloth, { d: '#33301f', dd: '#1a1710', l: '#a99a74' }), q = (t, k) => lp(HN, KN, t, k), W = require('./kit_vessel2');   // over a round haunch: dragged from the belt to the knee, dark under the seat
      D.plane(f, [q(-0.5, 10), q(-0.1, 14), q(0.3, 14), q(0.6, 16), q(0.6, 60), q(-0.5, 60)], c.d, 0.7); D.plane(f, [q(-0.34, -20), q(-0.1, -32), q(0.2, -30), q(0.34, -20), q(0.05, -10)], c.l, 0.4);
      for (const [a, b, e, w] of [[q(-0.42, -14), q(-0.12, -4), q(0.3, -12), 7], [q(-0.44, 8), q(-0.08, 14), q(0.38, 8), 8], [q(-0.2, 36), q(0.06, 26), q(0.36, 28), 7], [q(-0.1, -38), q(0.08, -20), q(0.32, -26), 6]]) W.fold(f, [a, b, e], w, c);
      f.line([q(-0.4, 24), q(0.0, 27), q(0.44, 22)], 1.3, c.dd, { op: 0.9 }); f.stitches([q(-0.4, 28), q(0.0, 31), q(0.44, 26)], '#c9bd98', 1.1); });
    { const pc = lp(HN, KN, 0.02, -2), pf = z => z.map(u => { const v = add(pc, rot(u, 0.5)); return [v[0], v[1], 1]; }); f.part(pf([[-12, -10], [11, -11], [13, 9], [-11, 11]]), { fill: '#4d5148', shadow: '#24261f', light: '#7f8474', shade: 0.3, inkW: 1.2, inkHeavy: 1.8, cast: false, tex: 'weave121', texOp: 0.5 }); for (const [x, y, dx, dy] of [[-9, -10, 0, -4], [-2, -11, 0, -4], [6, -11, 0, -4], [12, -4, 4, 0], [13, 4, 4, 0], [6, 10, 0, 4], [-3, 11, 0, 4], [-11, 5, -4, 0], [-12, -3, -4, 0]]) f.line([add(pc, rot([x, y - dy * 0.4], 0.5)), add(pc, rot([x + dx, y + dy], 0.5))], 1.2, '#c9bd98', { op: 0.85 }); } f.stroke([lp(HN, KN, 0.02, 31), lp(HN, KN, 0.2, 30), lp(HN, KN, 0.44, 27)], 3.6, INK); f.stroke([lp(HN, KN, 0.16, -29), lp(HN, KN, 0.3, -28), lp(HN, KN, 0.43, -26)], 2.2, INK); } for (const u of [-16, -3, 11]) { f.stroke([lp(HN, KN, -0.02, u), lp(HN, KN, 0.2, u + 2), lp(HN, KN, 0.33, u - 2)], 2.2, '#2a261c', { op: 0.7 }); f.line([lp(HN, KN, 0.0, u - 3), lp(HN, KN, 0.26, u - 1)], 1, '#b3a47e', { op: 0.5 }); }
  });
  f.bone('leg_hn_3'); paw(AN, 44, NEAR(), { foot: true });

  // ---- near arm: the elbow cocked back to a point, a stringy forearm driving down to the spread hand
  limb3('leg_fn_1', 'leg_fn_2', SN, EN, WN, [46, 39, 25, 33, 18], NEAR(), false, () => {
    f.stroke([lp(SN, EN, 0.3, -11), lp(SN, EN, 0.62, -10), lp(SN, EN, 0.84, -7)], 2.8, wet, { op: 0.5 }); f.line([lp(SN, EN, 0.3, 5), lp(SN, EN, 0.6, 7), lp(SN, EN, 0.86, 5)], 1.2, INK, { op: 0.55 });
    for (const u of [-3, 1.5]) f.line([lp(EN, WN, 0.24, u), lp(EN, WN, 0.6, u + 0.6), lp(EN, WN, 0.98, u * 0.7)], 1.1, INK, { op: 0.5 }); f.stroke([lp(EN, WN, 0.2, -6), lp(EN, WN, 0.6, -5)], 2.2, wet, { op: 0.45 });
    f.line([lp(EN, WN, 0.42, -8), lp(EN, WN, 0.47, 8)], 1.5, '#7a2a26', { op: 0.7 }); f.line([lp(EN, WN, 0.5, -7), lp(EN, WN, 0.55, 7)], 1.3, '#7a2a26', { op: 0.6 }); // rope burn
  });
  f.bone('leg_fn_1'); { const LN = { fill: linen, shadow: '#4e4f54', light: '#d2cfb8', shade: 0.4, maxShade: 13, tex: 'weave121', texOp: 0.45 }; { const g = ragLimb(f, lerp(SN, EN, -0.3), lerp(SN, EN, 0.46), 58, 52, { depth: 10, teeth: 6 }); f.part(g, Object.assign({}, LN, { inkW: 0, inkHeavy: 0, cast: false })); f.line(g.slice(5, 24), 1.5, INK); f.stroke([lp(SN, EN, 0.0, 23), lp(SN, EN, 0.24, 22), lp(SN, EN, 0.47, 20)], 3.2, INK); f.stroke([lp(SN, EN, 0.12, -22), lp(SN, EN, 0.3, -21), lp(SN, EN, 0.46, -20)], 2, INK); f.stroke([lp(SN, EN, -0.2, 14), lp(SN, EN, -0.02, 20), lp(SN, EN, 0.1, 22)], 2, '#55565a', { op: 0.8 }); } for (const u of [-13, -1, 11]) { f.stroke([lp(SN, EN, -0.08, u), lp(SN, EN, 0.18, u + 2), lp(SN, EN, 0.36, u - 1)], 2.2, '#55565a', { op: 0.7 }); f.line([lp(SN, EN, -0.06, u - 3), lp(SN, EN, 0.24, u - 1)], 1, '#e4e1cc', { op: 0.55 }); } f.part([lp(SN, EN, 0.02, 7), lp(SN, EN, 0.14, 3), lp(SN, EN, 0.24, 9), lp(SN, EN, 0.12, 13)], { fill: '#566', shadow: '#223', inkW: 1, cast: false, tex: 'weave121', texOp: 0.5 }); }
  f.bone('leg_fn_3'); paw(WN, 43, NEAR());
  return f;
}
module.exports = { eelKin, heroes: [{ key: 'eel_kin_biter', name: 'Eel-kin Biter', tier: 'small', w: 600, h: 820, flip: true, build: eelKin }] };
