// Repairs of the cold worlds' foes (2026-12-23, day). New functions only; built on kit_fleet2.js (solid, limb).
//   seam      one skin over a wrist or ankle: the limb's own form laid across the joint and faded out at both ends, its two edges inked through
//   sleeveArm a sleeve with an arm in it for the solid() figures: the elbow stands out, cloth hangs slack under the forearm, folds run to elbow and cuff
//   mask2     whatever draw() makes, fading in from a to b (t0..t1) and out again (t2..t3)
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, solid, cap, egg, ridge, cut, bump, folds, share } = Q;
const { add, sub, mul, lerp, norm, len } = E;
function mask2(f, a, b, st, draw) {
  const i0 = f.out.length, v = draw(), g = f.out.splice(i0).join('\n'), id = f.id('m2'); f.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c ? '#fff' : '#000'}"/>`).join('')}</linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="4000" height="4000"><rect x="-500" y="-500" width="4000" height="4000" fill="url(#${id}g)"/></mask>`); f.raw(`<g mask="url(#${id})">${g}</g>`); return v;
}
// W the joint, d the way the limb runs into the hand, l how far each way, r: [half width before, at, after]; tones five
function seam(f, W, d, l, r, tones, o = {}) {
  d = norm(d); const A = add(W, mul(d, -l * 1.4)), B = add(W, mul(d, l * 1.4)), e0 = add(W, mul(d, -l)), e1 = add(W, mul(d, l)), n = [-d[1], d[0]];
  return mask2(f, e0, e1, [[0, 0], [0.34, 1], [0.66, 1], [1, 0]], () => solid(f, [cap([A, W, B], r), ...(o.f || []), ...[-0.35, 0.25].map(k => ridge([add(A, mul(n, k * r[0])), add(W, mul(n, k * r[1])), add(B, mul(n, k * r[2]))], [r[1] * 0.14, r[1] * 0.16, r[1] * 0.14], 0.8))], tones, Object.assign({ step: 2.6, pen: 1.2, soft: 4 }, o)));
}
// S shoulder, J elbow, C cuff; r: [shoulder, mid upper, elbow, mid fore, cuff]
function sleeveArm(f, S, J, C, r, tones, bones, o = {}) {
  const u = norm(sub(J, S)), v = norm(sub(C, J)), nu = [-u[1], u[0]], nv = [-v[1], v[0]], z = u[0] * v[1] - u[1] * v[0], s = z > 0 ? 1 : -1, out = norm(sub(mul(u, 1), v)), dn = nv[1] > 0 ? 1 : -1, sl = o.slack ?? 0.4;
  const a = (t, k = 0) => add(lerp(S, J, t), mul(nu, k * s * r[1])), b = (t, k = 0) => add(lerp(J, C, t), mul(nv, k * s * r[3])), hang = (t, k) => add(lerp(J, C, t), mul(nv, dn * k * r[3])), w = r[2] * 0.2 * (o.cloth ?? 1.2), cr = add(J, mul(out, -r[2] * 0.62));
  const M = [cap([S, a(0.4), a(0.8), J], [r[0], r[1], r[2] * 0.98, r[2] * 0.86]), cap([add(J, mul(out, r[2] * 0.1)), b(0.3), b(0.72), C], [r[2] * 0.88, r[3], r[3] * 0.96, r[4]]), egg(add(J, mul(out, r[2] * 0.42)), r[2] * 0.66, r[2] * 0.62, 0, r[2] * 0.7), ...(sl ? [cap([hang(0.18, 0.2), hang(0.5, 0.2 + sl), hang(0.86, 0.1)], [r[3] * 0.7, r[3] * 0.72, r[4] * 0.7], 0.8)] : []),
    ...folds([[[cr, add(J, mul(out, -r[2] * 0.05)), add(add(J, mul(out, r[2] * 0.62)), mul(u, -r[2] * 0.5))], w * 1.3, 1.1], [[cr, a(0.8, 0.1), a(0.62, -0.7)], w * 1.2, 1], [[cr, b(0.2, 0.1), b(0.42, -0.72)], w * 1.2, 1], [[a(0.05, 0.5), a(0.34, 0.2), a(0.62, 0.5)], w, 0.8], [[a(0.1, -0.7), a(0.36, -0.35), a(0.7, -0.5)], w, 0.8], [[b(0.98, 0.5), b(0.8, 0.1), b(0.62, 0.45)], w * 0.8, 0.8], [[b(1, -0.4), b(0.84, -0.2), b(0.66, -0.6)], w * 0.8, 0.8], [[hang(0.3, 0.9), hang(0.56, 0.5), hang(0.86, 0.75)], w * 0.8, 0.9]], f.L), ...(o.f ? o.f({ a, b, u, v, out }) : [])];
  const m = norm(add(u, v)), lap = Math.max(o.lap || 0, r[2] * 1.06); let I; share(f, () => { I = solid(f, M, tones, Object.assign({ open: p => len(sub(p, S)) < r[0] * (o.root ?? 0.9), soft: r[2] * 0.4 }, o, { f: undefined })); }, [[bones[0], Q.half(J, mul(m, -1), lap)], [bones[1], Q.half(J, m, lap)]]);
  return { I, a, b, u, v, out };
}
// a cable laid even: strands at the same distance whatever the points' (F2.rope crowds them where the points are close and the turn goes to noise)
function cable(f, pts, w, col, o = {}) {
  const C0 = Q.spline(pts, 8), S = Q.arcLen(C0), L = S[S.length - 1], n = Math.max(6, Math.round(L / (w * (o.gap || 0.42)))), C = Array.from({ length: n + 1 }, (_, i) => Q.at(C0, S, L * i / n).p), lt = E.mix(col, '#fff2c8', 0.45), dk = E.mix(col, '#0e0a08', 0.62), nn = C.map((p, i) => { const d = norm(sub(C[Math.min(n, i + 1)], C[Math.max(0, i - 1)])); return [-d[1], d[0]]; }), up = nn.map(m => (m[0] * f.L[0] + m[1] * f.L[1] > 0 ? 1 : -1)), run = k => C.map((p, i) => add(p, mul(nn[i], up[i] * k * w)));
  f.line(C.map(q => add(q, [-w * 0.12, w * 0.3])), w, '#0c0a10', { op: 0.4 }); f.line(C, w + 4, INK); f.line(C, w, col); f.line(run(-0.36), w * 0.3, dk, { op: 0.7 }); f.line(run(0.26), w * 0.26, lt, { op: 0.75 });
  for (let i = 0; i < n; i++) { const m = nn[i], d = norm(sub(C[i + 1], C[i])), q = (x, y) => add(C[i], add(mul(m, x * w), mul(d, y * w))); f.stroke([q(-0.48, -0.26), q(-0.2, -0.04), q(0.2, 0.06), q(0.48, 0.3)], w * 0.13, dk, { op: 0.9 }); f.stroke([q(-0.36, -0.06), q(0, 0.12), q(0.36, 0.34)], w * 0.05, lt, { op: 0.6 }); }
}
// headgear for the fleet's men, (f, hF) as in kit_fleet_men.js
const sizeOf = hF => { const [a, b] = hF([[0, 0], [1, 0]]); return len(sub(b, a)); };
// a tarred round hat: low crown, narrow brim gone wavy, a ribbon
const tarHat = (K = Q.T.tar, o = {}) => (f, hF) => { const k = sizeOf(hF) / 104, h = p => hF([p])[0], C = K.map((c, i) => E.mix(c, '#4a4038', 0.12)); const I = solid(f, [cap([h([-0.24, -0.3]), h([-0.22, -0.5])], [27 * k, 24 * k], 1), cap([h([0.12, -0.32]), h([0.12, -0.52])], [27 * k, 23 * k], 1), egg(h([-0.04, -0.4]), 36 * k, 26 * k, 0, 26 * k)], C, { step: 2.6 * Math.max(0.8, k), pen: 1.15 * Math.max(0.8, k), soft: 16 * k, hatch: 7 });
  const L = v => ({ inkW: 1.8 * k, inkHeavy: 3.8 * k, hatch: false, shade: 0.35, maxShade: 6 * k, fill: C[2], shadow: C[4], light: C[0], ...v }); f.part(hF([[-0.42, -0.24], [-0.1, -0.32], [0.2, -0.33], [0.36, -0.29], [0.35, -0.22], [0.1, -0.25], [-0.2, -0.22], [-0.42, -0.16]]), L({ fill: o.band || '#5a3038', shadow: '#22121a', light: '#8d5a5c' })); f.part(hF([[-0.66, -0.12], [-0.5, -0.22], [-0.2, -0.28], [0.14, -0.29], [0.44, -0.24], [0.62, -0.17], [0.52, -0.12], [0.3, -0.17], [0.0, -0.2], [-0.28, -0.15], [-0.52, -0.05]]), L({ fill: C[1] })); f.stroke(hF([[-0.52, -0.19], [-0.1, -0.26], [0.4, -0.22]]), 2.6 * k, C[0], { op: 0.8 }); if (o.snow !== false) Q.rimeOn(f, I, h([-0.44, -0.5]), h([0.28, -0.6]), 12 * k); };
// bald over the crown: a ring of hair round the ear, thin strands over the top, an iron ring in the ear
const bald = (H = Q.T.hair, o = {}) => (f, hF) => { const k = sizeOf(hF) / 104; Q.shock(f, hF, [[-0.1, -0.08], [-0.2, -0.2], [-0.4, -0.24], [-0.52, -0.06], [-0.5, 0.16], [-0.4, 0.34], [-0.3, 0.3], [-0.26, 0.12], [-0.17, 0.02]], H, [[[-0.14, -0.1], [-0.24, 0.02], [-0.28, 0.2]], [[-0.24, -0.16], [-0.34, 0.02], [-0.36, 0.28]], [[-0.38, -0.18], [-0.46, 0.0], [-0.42, 0.26]]], { w: 5.6 * k, iw: 1.5 * k, ih: 3 * k }); for (const l of [[[0.2, -0.42], [-0.05, -0.54], [-0.34, -0.36]], [[0.14, -0.46], [-0.1, -0.55], [-0.4, -0.3]]]) f.stroke(hF(l), 2.4 * k, H[1], { op: 0.8 }); const e = hF([[-0.13, 0.15]])[0], r = E.ell(e, 5 * k, 6 * k, 0, 10); f.line([...r, r[0]], 4 * k, INK); f.line([...r, r[0]], 2 * k, '#a9b0b6'); };
module.exports = { mask2, seam, sleeveArm, cable, tarHat, bald };
