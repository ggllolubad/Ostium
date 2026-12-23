// Shared second-look modelling for the heroes that already stand near the bar (2026-12-22 touch-up pass): what a plain
// boot, hose leg, sleeve, greave or door was missing. Every helper draws into the current bone, over a part already drawn,
// clipped to that part's own outline, so nothing spills past the form. Light: upper left (lp's + side of a downward limb).
'use strict';
const E = require('../engine');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, smooth, norm } = E;
const INK = '#1a120c';

function clipTo(f, poly, draw) {
  const i0 = f.out.length; draw();
  const body = f.out.splice(i0).join('\n'), id = f.id('kt');
  f.defs.push(`<clipPath id="${id}"><path d="${typeof poly === 'string' ? poly : smooth(poly, true)}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
}
// a soft plane of light or shade. Its blur has a region of its own: the figure's shared one is a share of the shape's box, which
// cuts an upright stroke off in a hard edge
const soft = (f, pts, w, col, op) => {
  const b = E.bbox(pts), sd = Math.max(1.6, w * 0.26), m = w / 2 + sd * 3, id = f.id('kb');
  f.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${(b[0] - m).toFixed(1)}" y="${(b[1] - m).toFixed(1)}" width="${(b[2] - b[0] + 2 * m).toFixed(1)}" height="${(b[3] - b[1] + 2 * m).toFixed(1)}"><feGaussianBlur stdDeviation="${sd.toFixed(1)}"/></filter>`);
  f.raw(`<path d="${smooth(pts, false)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" filter="url(#${id})"/>`);
};
// one fold in cloth or leather: a tapering trough, its crease inked, the lit ridge beside it on the light's side
function fold(f, pts, w, col, o = {}) {
  const n = pts.length, L = norm(f.o.light), d0 = norm(sub(pts[n - 1], pts[0])), nn = [-d0[1], d0[0]], sg = (nn[0] * L[0] + nn[1] * L[1]) > 0 ? 1 : -1;
  f.stroke(pts, w, mix(col, '#120c10', o.dark ?? 0.62), { op: o.op ?? 0.75 });
  if (o.crease !== false) f.stroke(pts.map(p => add(p, mul(nn, -sg * w * 0.12))), Math.max(1.1, w * 0.36), INK, { op: 0.75 });
  // the lit plane beside the trough: broad and quiet, never a thin pale line (that reads as chalk)
  f.stroke(pts.map((p, i) => add(p, mul(nn, sg * (w * 0.8 * Math.sin(Math.PI * (0.15 + 0.7 * i / (n - 1))) + 1.2)))), Math.max(2.6, w * 1.05), mix(col, '#fff3d8', (o.lit ?? 0.34) * 1.1), { op: (o.litOp ?? 0.6) * 0.62 });
}
// a crease that wraps a limb at t: from offset u0 to u1 (px), bowing down the limb by `bow`
const wrap = (a, b, t, u0, u1, bow, tilt = 0) => [0, 0.25, 0.5, 0.75, 1].map(k => lp(a, b, t + bow * (1 - (2 * k - 1) ** 2) + tilt * k, u0 + (u1 - u0) * k));

// TALL SOFT BOOT, knee K to ankle A, widths wa, wb at them: calf plane lit, leather slumped in rings above the ankle, a
// back seam, scuffs, dried mud climbing from the foot
function bootLeg(f, K, A, wa, wb, col, o = {}) {
  const d = norm(sub(A, K)), shape = limb(add(K, mul(d, 2)), add(A, mul(d, 10)), wa * 1.16, wb * 1.3, { steps: 8 }), h = (wa + wb) / 4;
  clipTo(f, shape, () => {
    soft(f, [lp(K, A, 0.14, h * 0.42), lp(K, A, 0.4, h * 0.5), lp(K, A, 0.66, h * 0.34)], h * 0.5, mix(col, '#e8c89c', 0.42), 0.5);
    f.stroke([lp(K, A, 0.16, h * 0.62), lp(K, A, 0.34, h * 0.72), lp(K, A, 0.56, h * 0.5)], 2.6, mix(col, '#ffe8c0', 0.45), { op: 0.7 });
    fold(f, wrap(K, A, 0.2, h * 1.0, -h * 0.35, 0.03, 0.05), 3.4, col);
    fold(f, wrap(K, A, 0.3, -h * 1.1, h * 0.1, 0.03, -0.04), 3, col);
    fold(f, wrap(K, A, 0.6, h * 0.95, -h * 0.4, 0.035, 0.05), 4, col);
    fold(f, wrap(K, A, 0.72, -h * 0.95, h * 0.5, 0.035, -0.05), 4.2, col);
    fold(f, wrap(K, A, 0.8, h * 0.95, -h * 0.55, 0.035, 0.04), 4.2, col);
    fold(f, wrap(K, A, 0.91, -h * 0.9, h * 0.6, 0.03, -0.03), 3.6, col);
    // the back seam, welted
    const s = [0.06, 0.3, 0.55, 0.8].map((t, i) => lp(K, A, t, h * 0.24 - i * 0.6)); f.line(s, 1.3, INK, { op: 0.55 }); f.line(s.map(q => add(q, [1.6, 0])), 0.9, mix(col, '#e8d0a8', 0.5), { op: 0.55, dash: '2.5 3' });
    for (let i = 0; i < (o.scuffs ?? 6); i++) { const q = lp(K, A, 0.2 + f.r() * 0.65, (f.r() - 0.4) * h * 1.3), l = 3 + f.r() * 6; f.line([q, add(q, rot([l, 0], 1.1 + (f.r() - 0.5) * 0.9))], 1, '#a08a68', { op: 0.55, straight: true }); }
    mudUp(f, K, A, h, o.mud ?? 0.62);
  });
}
// mud dried on a leg: a broken crust thickest at the foot, flecks above it
function mudUp(f, K, A, h, t0) {
  for (let i = 0; i < 26; i++) { const t = t0 + (1.08 - t0) * Math.sqrt(f.r()), u = (f.r() - 0.5) * 2.1 * h, r = 0.9 + f.r() * 2.6 * (t - t0 + 0.25); f.flat(ell(lp(K, A, t, u), r * 1.35, r, f.r() * 3, 6), i % 3 ? '#4a3824' : '#6e5a3e', { op: 0.6 }); }
}
// FOOT of a soft boot: creases where it bends at the ball, the instep lit, the worn toe, mud caked along the welt
function footWear(f, A, s, col, o = {}) {
  const gy = f.o.groundY, h = gy - A[1], X = (u, v) => [A[0] + u * s, gy - h * v], toe = o.toe ?? 1.25, k = toe / 1.25;
  f.stroke([X(0.36, 0.74), X(0.6 * k, 0.6), X(0.88 * k, 0.43)], 3, mix(col, '#ffe8c0', 0.42), { op: 0.65 });
  fold(f, [X(0.66 * k, 0.56), X(0.6 * k, 0.4), X(0.63 * k, 0.24)], 2.6, col);
  fold(f, [X(0.76 * k, 0.49), X(0.71 * k, 0.36), X(0.74 * k, 0.24)], 2.2, col);
  fold(f, [X(0.3, 0.7), X(0.16, 0.56), X(-0.02, 0.6)], 2.8, col);
  f.stroke([X(-0.3, 0.55), X(-0.35, 0.36), X(-0.31, 0.2)], 2.2, mix(col, '#ffe8c0', 0.3), { op: 0.5 });
  f.flat([X(-0.42, 0.2), X(-0.2, 0.24), X(0.1, 0.17), X(0.4, 0.22), X(0.7 * k, 0.16), X(1.0 * k, 0.22), X(1.06 * k, 0.12), X(-0.42, 0.1)], '#5c4a32', { op: 0.55 });
  for (let i = 0; i < 12; i++) { const q = X(-0.36 + f.r() * 1.35 * k, 0.12 + f.r() * 0.16), r = 0.8 + f.r() * 1.6; f.flat(ell(q, r * 1.5, r, 0, 6), i % 2 ? '#6e5a3e' : '#3e2e1c', { op: 0.7 }); }
}
// CLOSE HOSE or breeches on a thigh, hip H to knee K: the long muscle lit, drag folds from the hip and out of the crotch,
// the cloth bagging above the knee, the outer seam
function thighCloth(f, H, K, wa, wb, col, o = {}) {
  const shape = limb(H, K, wa * 1.12, wb * 1.12, { steps: 8, p: [[0.3, 0.12, 0.2]], q: [[0.3, 0.12, 0.22]] }), h = (wa + wb) / 4;
  clipTo(f, shape, () => {
    soft(f, [lp(H, K, 0.12, h * 0.5), lp(H, K, 0.4, h * 0.52), lp(H, K, 0.72, h * 0.28)], h * 0.55, mix(col, '#f0d8b0', 0.4), 0.42);
    fold(f, [lp(H, K, 0.04, -h * 0.7), lp(H, K, 0.2, -h * 0.1), lp(H, K, 0.42, h * 0.55)], 4.4, col);
    fold(f, [lp(H, K, 0.02, -h * 0.2), lp(H, K, 0.12, h * 0.35), lp(H, K, 0.24, h * 0.95)], 3.4, col);
    fold(f, [lp(H, K, 0.26, -h * 1.0), lp(H, K, 0.44, -h * 0.4), lp(H, K, 0.62, h * 0.2)], 3.8, col);
    fold(f, wrap(H, K, 0.74, h * 1.0, -h * 0.5, 0.03, 0.06), 3.8, col);
    fold(f, wrap(H, K, 0.85, -h * 0.95, h * 0.55, 0.03, -0.05), 3.6, col);
    if (o.seam !== false) { const s = [0.02, 0.3, 0.6, 0.95].map((t, i) => lp(H, K, t, -h * (0.08 + 0.05 * i))); f.line(s, 1.2, INK, { op: 0.5 }); f.line(s.map(q => add(q, [-1.8, 0])), 0.9, mix(col, '#e8d8b8', 0.55), { op: 0.6, dash: '3 3' }); }
    if (o.patch) { const c = lp(H, K, o.patch[0], h * o.patch[1]), a = Math.atan2(K[1] - H[1], K[0] - H[0]) - Math.PI / 2 + 0.12, F = E.frame(c, a, 1), q = [[-9, -11, 1], [8, -12, 1], [10, 9, 1], [-8, 11, 1]]; f.part(F(q), { fill: o.patch[2], tex: 'weave' + f.o.seed, texOp: 0.6, shade: 0.25, inkW: 1.1, inkHeavy: 1.7, cast: false }); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const p = lerp(q[i], q[(i + 1) % 4], (k + 0.5) / 3), z = lerp(p, [0, 0], 0.16), y = lerp(p, [0, 0], -0.12); f.line(F([z, y]), 1.1, '#cbbd98', { op: 0.8, straight: true }); } }
  });
}
// HOSE on a shin (knit or cut cloth): calf lit, wrinkles gathering at the knee and sagging to the ankle
function shinCloth(f, K, A, wa, wb, col, o = {}) {
  const h = (wa + wb) / 4;
  clipTo(f, limb(K, A, wa * 1.2, wb * 1.15, { steps: 8, p: [[0.25, 0.16, 0.18]], q: [[0.25, 0.1, 0.18]] }), () => {
    soft(f, [lp(K, A, 0.12, h * 0.6), lp(K, A, 0.34, h * 0.75), lp(K, A, 0.66, h * 0.4)], h * 0.5, mix(col, '#f0d0a0', 0.42), 0.5);
    f.stroke([lp(K, A, 0.14, h * 0.86), lp(K, A, 0.3, h * 1.0), lp(K, A, 0.56, h * 0.66)], 2.4, mix(col, '#ffe8c0', 0.42), { op: 0.6 });
    fold(f, wrap(K, A, 0.16, -h * 1.1, h * 0.5, 0.03, -0.05), 3, col);
    fold(f, wrap(K, A, 0.42, h * 1.0, -h * 0.3, 0.03, 0.06), 2.8, col);
    fold(f, wrap(K, A, 0.58, -h, h * 0.4, 0.03, -0.05), 3.2, col);
    fold(f, wrap(K, A, 0.67, h * 0.95, -h * 0.5, 0.03, 0.04), 3.2, col);
    fold(f, wrap(K, A, 0.8, -h * 0.9, h * 0.5, 0.03, -0.03), 2.8, col);
    f.line([lp(K, A, 0.05, -h * 0.35), lp(K, A, 0.4, -h * 0.45), lp(K, A, 0.8, -h * 0.25)], 1, mix(col, '#e8d8b8', 0.45), { op: 0.5, dash: '2.5 3' });
    mudUp(f, K, A, h, 0.55);
  });
}
// GREAVE: a plate shaped to the shin. A keel down the bone, its near plane lit and its far plane dark, a rolled lip at
// top and foot, the hinge and the strap that closes it at the calf, dents, rust where water stands, mud at the foot
function greave(f, K, A, t0, t1, wa, wb, steel, o = {}) {
  const lit = mix(steel, '#f4f8ff', 0.5), dk = mix(steel, '#12141c', 0.6), poly = plate(K, A, t0, t1, wa, wb, { bow: 3 }), W = t => (wa + (wb - wa) * (t - t0) / (t1 - t0)) / 2;
  const kx = o.keel === false ? -0.35 : o.keel ?? -0.12;   // the keel's place across the plate: the shin faces the way he walks (screen-right, the - side)
  clipTo(f, poly, () => {
    const T = [t0, t0 + (t1 - t0) * 0.35, t0 + (t1 - t0) * 0.7, t1], line = u => T.map(t => lp(K, A, t, W(t) * u));
    f.flat([...line(kx), ...line(-1.3).reverse()], dk, { op: 0.4 });
    f.stroke([lp(K, A, t0 + 0.08, W(t0) * 0.55), lp(K, A, 0.45, W(0.45) * 0.62), lp(K, A, t1 - 0.12, W(t1) * 0.5)], W(0.5) * 0.42, lit, { op: 0.4 });
    if (o.keel !== false) { f.line(line(kx), 1.7, INK, { op: 0.75 }); f.line(line(kx + 0.1), 1.3, lit, { op: 0.9 }); }
    // calf hinge line and the closing strap with its buckle
    f.line(line(0.72), 1.1, INK, { op: 0.55 });
    if (o.straps !== false) for (const t of [t0 + (t1 - t0) * 0.36, t0 + (t1 - t0) * 0.74]) { const a = lp(K, A, t, W(t) * 1.2), m = lp(K, A, t + 0.02, W(t) * 0.62), b = lp(K, A, t + 0.015, W(t) * 0.3); f.line([a, m, b], 6, INK); f.line([a, m, b], 4, '#4a3220'); f.line([a, m, b].map(q => add(q, [0, -1.1])), 0.9, '#8a6a48', { op: 0.7 }); const c = lp(K, A, t + 0.018, W(t) * 0.42); f.part([add(c, [-3.6, -4.4]), add(c, [3.6, -4.2]), add(c, [3.6, 4.2]), add(c, [-3.6, 4.4])], { fill: '#8c7c54', shade: 0.35, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false, sharp: true }); f.line([add(c, [-1, 0]), add(c, [4, 0.4])], 1.2, INK, { straight: true }); f.rivet(b, 1.6, '#9a9a96'); }
    // rolled lips
    for (const [t, s] of [[t0 + 0.012, 1], [t1 - 0.015, -1]]) { const l = wrap(K, A, t, W(t) * 1.1, -W(t) * 1.1, 0.02); f.line(l, 4.6, dk, { op: 0.9 }); f.line(l.map(q => add(q, [0, -1.1])), 1.4, lit, { op: 0.75 }); f.line(l.map(q => add(q, [0, 2.4 * s])), 1.1, INK, { op: 0.7 }); }
    // two dents beaten half out, and the scrapes of years
    for (const [t, u] of (o.dents || [[0.36, 0.28], [0.6, -0.55]])) { const c = lp(K, A, t, W(t) * u); f.flat([add(c, [-6, -2]), add(c, [-1, -4]), add(c, [6, -1]), add(c, [3, 4]), add(c, [-3, 3])], dk, { op: 0.45 }); f.line([add(c, [-4, 4]), add(c, [2, 5]), add(c, [6, 1])], 1.3, lit, { op: 0.75 }); }
    for (let i = 0; i < 6; i++) { const q = lp(K, A, t0 + 0.1 + f.r() * (t1 - t0 - 0.2), (f.r() - 0.4) * W(0.5) * 1.4); f.line([q, add(q, rot([5 + f.r() * 8, 0], 0.9 + (f.r() - 0.5) * 0.8))], 0.9, '#dfe4ea', { straight: true, op: 0.6 }); }
    if (o.mud !== false) for (let i = 0; i < 16; i++) { const t = t1 - 0.02 - f.r() * f.r() * 0.3, q = lp(K, A, t, (f.r() - 0.5) * 2 * W(t)), r = 0.8 + f.r() * 2; f.flat(ell(q, r * 1.4, r, f.r() * 3, 6), i % 3 ? '#5a4630' : '#7a4a26', { op: 0.55 }); }
  });
}
// OLD BLOOD dragged down boards by an open hand: four finger tracks that start heavy, skip over the grain and break up,
// the heel of the palm smeared above them, thin runs that dried before they reached the foot. x, y: the palm; L: drag length
function handDrag(f, x, y, L, o = {}) {
  const s = o.s ?? 1, D = '#3c0b07', M = '#5e140d', W = '#84261a', lean = o.lean ?? -0.1, op = o.op ?? 0.85, P = (u, v) => [x + (u + v * lean) * s, y + v * s];
  // the palm: a blotted patch, thin in the middle where the hand pressed the blood out
  f.flat([P(-11, -7), P(-6, -13), P(1, -11), P(6, -14), P(11, -7), P(10, 3), P(5, 9), P(-2, 6), P(-8, 10), P(-12, 2)], M, { op: op * 0.8 });
  f.flat([P(-6, -5), P(1, -6), P(6, -2), P(3, 3), P(-4, 3)], W, { op: 0.35 });
  f.line([P(-11, -7), P(-6, -13), P(1, -11), P(6, -14), P(11, -7)], 1.5, D, { op: 0.8 });
  const tr = [[-10, 0.72, 4.2], [-3.4, 1, 5], [3.4, 0.9, 4.8], [9.6, 0.6, 3.8]];
  for (const [u, k, w] of tr) {
    const l = L * k, E1 = [], n = 9;
    for (let i = 0; i <= n; i++) { const t = i / n; E1.push([u + Math.sin(t * 5 + u) * 0.8, 4 + l * t, w * (1 - 0.72 * t) * (0.8 + f.r() * 0.4)]); }
    f.flat([...E1.map(([a, b, c]) => P(a - c / 2, b)), ...E1.slice().reverse().map(([a, b, c]) => P(a + c / 2, b))], M, { op: op * 0.78 });
    f.line(E1.map(([a, b, c]) => P(a + c * 0.42, b)), 1.1, D, { op: 0.75 });   // dried thick along one edge
    f.line(E1.slice(1, 6).map(([a, b, c]) => P(a - c * 0.15, b)), 0.9, W, { op: 0.6 });
    for (let i = 0; i < 6; i++) { const t = 0.45 + f.r() * 0.6, q = P(u + (f.r() - 0.5) * w, 4 + l * t); f.line([q, add(q, [lean * 5, 4 + f.r() * 7])], 0.9 + f.r() * 0.9, i % 2 ? M : D, { op: 0.65 }); }   // the track breaking up over the grain
    if (o.grain) for (let i = 0; i < 3; i++) { const t = 0.3 + f.r() * 0.6, q = P(u + (f.r() - 0.5) * w * 0.7, 4 + l * t); f.line([q, add(q, [0.4, 6 + f.r() * 9])], 1, o.grain, { op: 0.75 }); }   // dry wood showing through
  }
  for (const [u, v, l] of (o.runs || [[-6, 8, L * 0.5], [6.5, 6, L * 0.75]])) { const a = P(u, v), b = [a[0] + 0.6, a[1] + l]; f.stroke([a, lerp(a, b, 0.5), b], 2.4, D, { op: 0.8, taper: 'start' }); f.flat(ell(b, 1.7, 2.6, 0, 8), D, { op: 0.9 }); }
}
// BARE ARM modelled by hand (the part shader throws a slanting limb into flat shadow): the turned-away third in soft shade,
// a lit crescent along the muscle, the sinew, hair and old nicks. part: 'upper' or 'fore'. w0, w1: widths at A and B.
function bareLimb(f, A, B, w0, w1, skin, part, o = {}) {
  const up = part === 'upper', poly = up
    ? limb(A, B, w0, w1, { steps: 14, p: [[0.2, 0.14, 0.14], [0.55, 0.12, 0.16]], q: [[0.16, 0.16, 0.12], [0.56, 0.2, 0.16]], capK: 0.8 })
    : limb(A, B, w0, w1, { steps: 14, p: [[0.2, 0.2, 0.15]], q: [[0.26, 0.3, 0.16], [0.8, -0.08, 0.12]], capK: 0.8 });
  const dk = mix(skin, '#4a2430', 0.5), lt = mix(skin, '#fff6e6', 0.6), L = norm(f.o.light), d = norm(sub(B, A)), n = [-d[1], d[0]], sg = (n[0] * L[0] + n[1] * L[1]) > 0 ? 1 : -1, h = t => (w0 + (w1 - w0) * t) / 2, q = (t, u) => lp(A, B, t, sg * u * h(t));
  f.part(poly, { fill: skin, shade: 0.16, maxShade: 6, tex: 'mottle' + f.o.seed, texOp: 0.22, hatch: false, light: mix(skin, '#fff', 0.35) });
  clipTo(f, poly, () => {
    soft(f, [q(-0.2, -0.75), q(0.25, -0.85), q(0.6, -0.8), q(1.05, -0.7)], h(0.4) * 0.75, dk, 0.6);
    soft(f, [q(-0.05, 0.45), q(0.25, 0.62), q(0.6, 0.55)], h(0.4) * 0.4, lt, 0.6);
    for (let i = 0; i < 16; i++) { const t = 0.02 + i * 0.062; f.line([q(t, -0.42 - 0.1 * Math.sin(i)), q(t + 0.05, -0.72), q(t + 0.05, -1.05)], 0.9, mix(skin, INK, 0.62), { op: 0.5 }); }   // hatching that follows the round of the arm
    if (up) { f.stroke([q(0.34, 0.95), q(0.42, 0.35), q(0.36, -0.2)], 2, dk, { op: 0.75 }); f.stroke([q(0.44, -0.35), q(0.66, -0.2), q(0.9, -0.3)], 2, dk, { op: 0.6 }); f.stroke([q(0.48, 0.3), q(0.62, 0.42), q(0.8, 0.28)], 2.2, lt, { op: 0.6 }); }
    else { f.stroke([q(0.08, 0.1), q(0.34, -0.12), q(0.7, -0.1)], 1.8, dk, { op: 0.65 }); f.stroke([q(0.3, 0.3), q(0.6, 0.2), q(0.92, 0.12)], 1.4, dk, { op: 0.45 }); f.line([q(0.3, 0.02), q(0.45, 0.16), q(0.6, 0.04), q(0.78, 0.14)], 1.3, '#6a6a86', { op: 0.45 }); }
    for (let i = 0; i < (up ? 5 : 14); i++) { const p = q(0.2 + f.r() * 0.6, (f.r() - 0.5) * 1.2); f.line([p, add(p, rot([4, 0], Math.atan2(d[1], d[0]) + (f.r() - 0.5) * 0.9))], 0.7, '#5a3a28', { op: 0.45, straight: true }); }
    for (const [t, u, a] of (o.scars || [])) { const p = q(t, u); f.line([p, add(p, rot([9, 0], a))], 1.7, mix(skin, '#8a4a48', 0.45), { op: 0.8 }); f.line([add(p, [0, -1]), add(p, add(rot([9, 0], a), [0, -1]))], 0.8, lt, { op: 0.8 }); }
  });
  return poly;
}
// the DOUBLET of old brown leather a second time over: panel seams with their piping, creases breaking at the waist, the
// breast rubbed bright. at(u, v): the body's own frame
function doublet(f, at, col, poly) {
  clipTo(f, poly, () => {
    soft(f, [at(-0.36, 0.14), at(-0.3, 0.34), at(-0.24, 0.52)], 13, mix(col, '#e8c89c', 0.4), 0.42);
    soft(f, [at(0.12, 0.2), at(0.2, 0.36), at(0.14, 0.5)], 12, mix(col, '#e8c89c', 0.38), 0.4);
    for (const l of [[[-0.12, 0.02], [-0.16, 0.36], [-0.12, 0.66]], [[-0.44, 0.1], [-0.46, 0.4], [-0.38, 0.66]], [[0.24, 0.02], [0.34, 0.36], [0.26, 0.66]]]) { const q = l.map(z => at(...z)); f.line(q, 2.6, mix(col, '#0c0808', 0.6), { op: 0.85 }); f.line(q.map(z => add(z, [-1.9, 0])), 1.2, mix(col, '#f0d8b0', 0.45), { op: 0.7 }); }
    for (const [a, b, c] of [[[-0.5, 0.5], [-0.3, 0.57], [-0.08, 0.55]], [[-0.44, 0.6], [-0.2, 0.63], [0.06, 0.58]], [[0.5, 0.46], [0.32, 0.55], [0.1, 0.56]], [[0.46, 0.57], [0.28, 0.63], [0.08, 0.63]]]) fold(f, [at(...a), at(...b), at(...c)], 3.4, col);
    for (let i = 0; i < 9; i++) { const q = at(-0.45 + f.r() * 0.9, 0.1 + f.r() * 0.45); f.line([q, add(q, rot([4 + f.r() * 7, 0], 0.7 + (f.r() - 0.5)))], 0.9, '#a88c68', { straight: true, op: 0.5 }); }
  });
}
// a doublet's shoulder WING: a narrow stuffed roll set in the armhole, standing round the head of the sleeve like a rim, bound
// with thread every inch (a crescent, never a cap or an oval: those read as a ball on the shoulder)
function wing(f, A, B, w, col) {
  const n = 12, C = [], O = []; for (let i = 0; i <= n; i++) { const u = Math.cos(Math.PI * i / n), b = Math.sin(Math.PI * i / n); C.push(lp(A, B, 0.1 - 0.36 * b, u * w * 0.6)); O.push(lp(A, B, 0.13 - 0.24 * b, u * w * 0.46)); }
  const poly = [...C, ...O.slice().reverse()];
  f.part(poly, { fill: col, tex: 'mottle' + f.o.seed, texOp: 0.4, shade: 0.4, maxShade: 6, k: 0.9, inkHeavy: 2.6 });
  clipTo(f, poly, () => { f.line(C.map((q, i) => lerp(q, O[i], 0.35)).slice(3, 10), 2.4, mix(col, '#f0d4a8', 0.45), { op: 0.6 }); for (let i = 1; i < n; i++) { f.line([C[i], O[i]], 1.7, INK, { op: 0.8 }); f.line([C[i], O[i]].map(q => add(q, [1.6, 0.6])), 0.9, '#b89c74', { op: 0.6 }); } });
}
// a whole BARE ARM in one outline, shoulder S to wrist W through the elbow Eb, shared between its two bones (split and side
// from dirAC.js, passed in): no ball at the joint. ws: widths at shoulder, biceps, elbow, forearm swell, wrist
function bareArm(f, S, Eb, W, ws, skin, bones, split, side, o = {}) {
  const u = norm(sub(S, Eb)), v = norm(sub(W, Eb)), bi = norm(add(u, v)), out = mul(bi, -1), dk = mix(skin, '#4a2430', 0.5), lt = mix(skin, '#fff6e6', 0.6);
  // o: the outer side of each segment (the elbow's side), i: the inner (the crook's)
  const nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1;
  const pu = (t, k) => add(lerp(S, Eb, t), mul(nu, su * k)), pv = (t, k) => add(lerp(Eb, W, t), mul(nv, sv * k)), h = ws.map(x => x / 2);
  // o.swell: a shoulder cap, biceps and triceps, a blunt bone at the elbow, the forearm fullest just below it
  const bl = (a, k) => add(Eb, add(mul(out, h[2] * k), mul(a, h[2] * 0.5)));
  const poly = o.swell ? [pu(-0.12, h[0] * 0.6), pu(0.06, h[0] * 1.02), pu(0.2, h[0] * 0.98), pu(0.34, h[1] * 0.86), pu(0.52, h[1] * 1.0), pu(0.7, h[1] * 0.84), pu(0.86, h[2] * 0.92), bl(u, 1.04), bl(v, 1.02), pv(0.16, h[3] * 0.98), pv(0.3, h[3] * 1.04), pv(0.52, h[3] * 0.86), pv(0.78, h[4] * 1.12), pv(1.02, h[4]),
    pv(1.02, -h[4]), pv(0.8, -h[4] * 1.1), pv(0.58, -h[3] * 0.86), pv(0.36, -h[3] * 1.16), pv(0.2, -h[3] * 1.06), [...add(Eb, mul(bi, h[2] * 1.0)), 1], pu(0.72, -h[1] * 0.84), pu(0.52, -h[1] * 1.16), pu(0.36, -h[1] * 1.14), pu(0.2, -h[0] * 0.84), pu(0.06, -h[0] * 0.96), pu(-0.12, -h[0] * 0.55)]
    : [pu(-0.12, h[0] * 0.6), pu(0.08, h[0]), pu(0.4, h[1] * 0.95), pu(0.72, h[1] * 0.74), pu(0.93, h[2] * 0.92), add(Eb, mul(out, h[2] * 1.22)), pv(0.1, h[2] * 0.98), pv(0.3, h[3] * 0.96), pv(0.62, h[3] * 0.8), pv(1.02, h[4]),
    pv(1.02, -h[4]), pv(0.7, -h[3] * 0.86), pv(0.42, -h[3] * 1.08), [...add(Eb, mul(bi, h[2] * 1.12)), 1], pu(0.62, -h[1] * 1.0), pu(0.36, -h[1] * 1.12), pu(0.1, -h[0] * 0.92), pu(-0.12, -h[0] * 0.55)];
  const r = h[2] * 1.45;
  split(f, () => {
    f.part(poly, { fill: skin, shade: 0.14, maxShade: 5, tex: 'mottle' + f.o.seed, texOp: 0.22, hatch: false, light: mix(skin, '#fff', 0.35), k: 0.9 });
    clipTo(f, poly, () => {
      const L = norm(f.o.light), au = (nu[0] * L[0] + nu[1] * L[1]) * su > 0 ? -1 : 1, av = (nv[0] * L[0] + nv[1] * L[1]) * sv > 0 ? -1 : 1;   // which side of each segment turns from the light (+ outer, - inner)
      soft(f, [pu(0, au * h[0] * 0.8), pu(0.45, au * h[1] * 0.82), pu(0.9, au * h[2] * 0.8)], h[1] * 0.8, dk, 0.6);
      soft(f, [pv(0.02, av * h[2] * 0.85), pv(0.35, av * h[3] * 0.8), pv(1, av * h[4] * 0.8)], h[3] * 0.75, dk, 0.62);
      soft(f, [pu(0.05, -au * h[0] * 0.5), pu(0.4, -au * h[1] * 0.55), pu(0.75, -au * h[1] * 0.4)], h[1] * 0.4, lt, 0.65);
      soft(f, [pv(0.2, -av * h[3] * 0.5), pv(0.5, -av * h[3] * 0.5), pv(0.9, -av * h[4] * 0.4)], h[3] * 0.35, lt, 0.65);
      for (let i = 0; i < 13; i++) { const t = 0.04 + i * 0.07; f.line([pu(t, au * h[1] * 0.4), pu(t + 0.05, au * h[1] * 0.75), pu(t + 0.04, au * h[1] * 1.1)], 0.9, mix(skin, INK, 0.62), { op: 0.5 }); f.line([pv(t, av * h[3] * 0.38), pv(t + 0.05, av * h[3] * 0.72), pv(t + 0.04, av * h[3] * 1.1)], 0.9, mix(skin, INK, 0.62), { op: 0.5 }); }
      f.stroke([pu(0.34, -h[1] * 0.3), pu(0.6, -h[1] * 0.18), pu(0.84, -h[2] * 0.45)], 2, dk, { op: 0.65 });   // the biceps' lower edge running into the crook
      f.stroke([add(Eb, mul(bi, h[2] * 1.0)), add(Eb, mul(bi, h[2] * 0.45)), add(Eb, add(mul(bi, h[2] * 0.2), mul(v, 5)))], 2.4, dk, { op: 0.85 });   // the crease
      f.stroke([pv(0.12, -h[3] * 0.2), pv(0.45, 0), pv(0.85, h[4] * 0.1)], 1.8, dk, { op: 0.6 });   // the long muscle of the forearm
      f.line([add(Eb, add(mul(out, h[2] * 0.72), mul(u, 6))), add(Eb, mul(out, h[2] * 0.62)), add(Eb, add(mul(out, h[2] * 0.72), mul(v, 7)))], 1.4, lt, { op: 0.7 });   // the bone of the elbow
      f.line([pv(0.3, -h[3] * 0.4), pv(0.46, -h[3] * 0.22), pv(0.6, -h[3] * 0.36), pv(0.8, -h[4] * 0.2)], 1.3, '#6a6a86', { op: 0.45 });
      for (let i = 0; i < 14; i++) { const p = pv(0.15 + f.r() * 0.6, (f.r() - 0.5) * h[3] * 1.4); f.line([p, add(p, rot([4, 0], Math.atan2(v[1], v[0]) + (f.r() - 0.5) * 0.9))], 0.7, '#5a3a28', { op: 0.45, straight: true }); }
      for (const p of [pv(0.3, -h[3] * 0.6), pv(0.4, -h[3] * 0.55), pu(0.66, h[1] * 0.1)]) { f.line([p, add(p, [6, 7])], 1.8, mix(skin, '#8a4a48', 0.5), { op: 0.8 }); f.line([add(p, [0, -1]), add(p, [6, 6])], 0.8, lt, { op: 0.8 }); }
      if (o.swell) { const dd = mix(skin, '#3a1820', 0.68);   // the muscles as planes with edges
        plane(f, [pu(0.02, h[0] * 0.2), pu(0.12, h[0] * 0.7), pu(0.3, h[1] * 0.5), pu(0.36, h[1] * 0.1), pu(0.22, -h[0] * 0.2)], lt, 0.4); f.stroke([pu(0.2, h[0] * 0.96), pu(0.34, h[1] * 0.42), pu(0.36, -h[1] * 0.1), pu(0.27, -h[1] * 0.6)], 2, dd, { op: 0.75 });   // the shoulder's cap
        f.stroke([pu(0.36, -h[1] * 0.12), pu(0.58, h[1] * 0.06), pu(0.8, -h[2] * 0.3)], 2.2, dd, { op: 0.7 }); plane(f, [pu(0.4, h[1] * 0.26), pu(0.54, h[1] * 0.34), pu(0.76, h[1] * 0.4), pu(0.7, h[1] * 1.2), pu(0.4, h[1] * 1.2)], dk, 0.45);   // biceps over triceps
        f.stroke([add(bl(u, 0.62), mul(u, 3)), add(Eb, mul(out, h[2] * 0.5)), add(bl(v, 0.62), mul(v, 2))], 1.8, dd, { op: 0.75 }); plane(f, [bl(u, 0.95), add(Eb, mul(out, h[2] * 0.66)), bl(v, 0.95)], lt, 0.5);   // the elbow's bone
        plane(f, [pv(0.12, h[3] * 0.2), pv(0.34, h[3] * 0.34), pv(0.62, h[3] * 0.2), pv(0.7, h[3] * 1.2), pv(0.1, h[3] * 1.2)], dk, 0.45); f.stroke([pv(0.14, -h[3] * 0.1), pv(0.36, h[3] * 0.22), pv(0.66, h[4] * 0.2)], 1.9, dd, { op: 0.65 }); }   // the forearm's belly
      if (o.after) o.after({ pu, pv, h });
    });
  }, [[bones[0], side(Eb, u, r)], [bones[1], side(Eb, v, r)]]);
}
// a ROBE'S SKIRT over a walking man: the cloth pulled from the belt over the hips, the leading knee pushing it out and the
// folds breaking from that knee to the hem, deep valleys where nothing holds it. poly: the skirt's outline; waist: [x0, x1, y];
// knee: the leading knee; hemY
function skirtForm(f, poly, waist, knee, hemY, col) {
  const [x0, x1, y] = waist, w = x1 - x0;
  clipTo(f, poly, () => {
    const lt = mix(col, '#fff0d0', 0.4), dk = mix(col, '#140c12', 0.6);   // planes with edges, never airbrush
    plane(f, [[x0 + w * 0.06, y + 26], [x0 + w * 0.2, y + 30], [x0 + w * 0.16, y + 100], [x0 + w * 0.06, y + 190], [x0 - w * 0.06, y + 230], [x0 - w * 0.04, y + 120]], lt, 0.32);   // the hip and the back of the thigh
    plane(f, [[knee[0] - 46, knee[1] - 92], [knee[0] - 24, knee[1] - 70], [knee[0] + 4, knee[1] - 20], [knee[0] + 12, knee[1] + 10], [knee[0] - 6, knee[1] + 18], [knee[0] - 20, knee[1] - 12], [knee[0] - 38, knee[1] - 50]], lt, 0.34); plane(f, [[knee[0] - 12, knee[1] - 22], [knee[0] + 3, knee[1] - 16], [knee[0] + 8, knee[1] + 4], [knee[0] - 6, knee[1] + 10]], lt, 0.34);   // the leading thigh and the kneecap
    plane(f, [[(x0 + x1) / 2 + 2, y + 70], [(x0 + x1) / 2 + 6, y + 120], [(x0 + x1) / 2 - 2, knee[1] + 30], [(x0 + x1) / 2 - 4, hemY], [(x0 + x1) / 2 - 30, hemY], [(x0 + x1) / 2 - 24, knee[1] + 10], [(x0 + x1) / 2 - 12, y + 120]], dk, 0.34);   // the hollow between the legs
    for (let i = 0; i < 6; i++) { const x = x0 + w * (0.08 + i * 0.17); fold(f, [[x, y + 6], [x + (i - 2.2) * 2.4, y + 26], [x + (i - 2.2) * 4.6, y + 50 + (i % 2) * 14]], 3.4, col); }   // gathered into the belt
    { const V2 = require('./kit_vessel2'), c2 = V2.dye(col), F = (p, wd, q) => V2.fold(f, p, wd, c2, q);   // the falls: heavy wool, opening to the hem
      F([[knee[0] - 64, y + 50], [knee[0] - 46, knee[1] - 44], [knee[0] - 24, knee[1] + 2]], 11, { op: 0.75, grow: 0.2 }); F([[knee[0] + 8, knee[1] - 100], [knee[0] + 26, knee[1] - 50], [knee[0] + 24, knee[1] + 6]], 10, { op: 0.8, grow: 0.2 });
      F([[knee[0] - 14, knee[1] + 12], [knee[0] - 32, knee[1] + 58], [knee[0] - 32, hemY + 10]], 15, { open: 1 }); F([[knee[0] + 4, knee[1] + 14], [knee[0] + 8, knee[1] + 64], [knee[0] + 16, hemY + 10]], 13, { open: 1, op: 0.9 }); F([[knee[0] + 26, knee[1] + 8], [knee[0] + 42, knee[1] + 56], [knee[0] + 50, hemY + 8]], 11, { open: 1, op: 0.9 });
      F([[knee[0] - 86, y + 80], [knee[0] - 94, knee[1] + 10], [knee[0] - 88, hemY + 10]], 16, { open: 1 }); F([[x0 + w * 0.22, y + 70], [x0 + w * 0.08, knee[1]], [x0 + w * 0.1, hemY + 8]], 15, { open: 1 }); }
    fold(f, [[x0 - w * 0.02, y + 130], [x0 - w * 0.12, knee[1] + 50], [x0 - w * 0.1, hemY - 8]], 5, col);
  });
}
// a loose SLEEVE'S upper half, S to elbow Eb: narrow over the round of the shoulder, filling as it falls, hung in rings of
// slack that catch on the elbow. Returns its outline
function drapedSleeve(f, S, Eb, w, col, o = {}) {
  const h = w / 2, poly = [lp(S, Eb, -0.18, h * 0.3), lp(S, Eb, -0.1, h * 0.86), lp(S, Eb, 0.14, h * 1.06), lp(S, Eb, 0.36, h * 0.94), lp(S, Eb, 0.58, h * 1.06), lp(S, Eb, 0.82, h * 1.0), lp(S, Eb, 1.03, h * 0.78), lp(S, Eb, 1.12, h * 0.1), lp(S, Eb, 1.04, -h * 0.86), lp(S, Eb, 0.8, -h * 1.12), lp(S, Eb, 0.56, -h * 0.94), lp(S, Eb, 0.3, -h * 1.0), lp(S, Eb, 0.02, -h * 0.94), lp(S, Eb, -0.14, -h * 0.5)];
  f.part(poly, { fill: col, tex: 'weave' + f.o.seed, texOp: 0.5, shade: 0.36, maxShade: 13, k: 0.95 });
  clipTo(f, poly, () => {
    soft(f, [lp(S, Eb, -0.02, h * 0.4), lp(S, Eb, 0.25, h * 0.52), lp(S, Eb, 0.55, h * 0.44)], h * 0.6, mix(col, '#fff0d0', 0.42), 0.5);
    soft(f, [lp(S, Eb, 0.1, -h * 0.8), lp(S, Eb, 0.5, -h * 0.8), lp(S, Eb, 0.95, -h * 0.6)], h * 0.5, mix(col, '#140c12', 0.6), 0.45);
    fold(f, [lp(S, Eb, 0.02, -h * 0.5), lp(S, Eb, 0.2, -h * 0.05), lp(S, Eb, 0.36, h * 0.8)], 4, col);
    fold(f, [lp(S, Eb, 0.3, -h * 1.0), lp(S, Eb, 0.44, -h * 0.35), lp(S, Eb, 0.54, h * 0.3)], 4.2, col);
    fold(f, wrap(S, Eb, 0.6, h * 1.05, -h * 0.5, 0.05, 0.06), 4.6, col);
    fold(f, wrap(S, Eb, 0.76, -h * 1.1, h * 0.5, 0.05, -0.05), 5, col);
    fold(f, wrap(S, Eb, 0.88, h * 1.0, -h * 0.6, 0.05, 0.04), 4.2, col);
  });
  return poly;
}
// a PATCH sewn over a worn or burnt place: its own cloth or hide, one corner lifting, whipped down with uneven stitches
function patch(f, c, a, w, h, col, o = {}) {
  const F = E.frame(c, a, 1), q = [[-w / 2, -h / 2 + 1, 1], [w / 2 - 1, -h / 2 - 1, 1], [w / 2 + 1, h / 2 - 2, 1], [-w / 2 + 2, h / 2 + 1, 1]];
  f.part(F(q), { fill: col, tex: (o.tex || 'mottle') + f.o.seed, texOp: 0.5, shade: 0.28, inkW: 1.2, inkHeavy: 1.9, cast: false });
  fold(f, F([[-w * 0.3, -h * 0.3], [-w * 0.05, 0], [w * 0.3, h * 0.25]]), 2.6, col);
  for (let i = 0; i < 4; i++) { const n = Math.max(3, Math.round((i % 2 ? h : w) / 5.5)); for (let k = 0; k < n; k++) { const p = lerp(q[i], q[(i + 1) % 4], (k + 0.5) / n), L = Math.hypot(p[0], p[1]), z = mul(p, 1 - 3 / L), y = mul(p, 1 + (2.4 + f.r() * 1.6) / L); f.line(F([z, y]), 1.2, o.thread || '#cbb68c', { op: 0.85, straight: true }); } }
}
// ---------------------------------------------------------------- round two (2026-12-22, after the blind review)
// STEADY: the ink wobble that gives cloth and skin their hand-drawn edge makes a long straight blade writhe like rope. The
// bones named here are drawn with next to none of it; everything else keeps the figure's own.
function steady(f, bones) {
  const s = f.o.seed, id = 'wobs' + s, runs = f.runs.bind(f);
  f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="${s + 3}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="0.25" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  f.runs = () => runs().map(r => bones.includes(r.bone) ? { bone: r.bone, body: r.body.replace(`filter="url(#wob${s})"`, `filter="url(#${id})"`) } : r);
  f.svg = () => ({ defs: f.sharedDefs() + f.defs.join('\n'), body: f.runs().map(r => r.body).join('\n') });
}
// a straight thrusting BLADE, guard g to point t: even taper, a ridge down the middle, the upper bevel bright and the lower dark
function blade(f, g, t, w0, w1, o = {}) {
  const d = norm(sub(t, g)), n = [-d[1], d[0]], L = norm(f.o.light), up = (n[0] * L[0] + n[1] * L[1]) > 0 ? 1 : -1, b = lerp(g, t, 0.965), P = (q, k) => [...add(q, mul(n, k * up)), 1];
  const poly = [P(g, w0 / 2), P(b, w1 / 2), [...t, 1], P(b, -w1 / 2), P(g, -w0 / 2)];
  f.part(poly, { fill: '#aeb5bc', shade: 0.02, maxShade: 1, hatch: false, inkW: 1.5, inkHeavy: 2, gritOp: 0.2, grime: false });
  f.flat([P(g, 0), P(t, 0), P(b, -w1 / 2), P(g, -w0 / 2)], '#5f666e'); f.line([g, lerp(g, t, 0.97)], 0.9, '#33383e', { straight: true, op: 0.9 });
  f.line([P(lerp(g, t, 0.03), w0 * 0.26), P(lerp(g, t, 0.9), w1 * 0.24)], Math.max(1.1, w0 * 0.17), '#f6f9fb', { straight: true });
  for (const k of (o.nicks || [0.34, 0.61])) { const q = lerp(g, t, k), w = (w0 + (w1 - w0) * k) / 2; f.flat([P(add(q, mul(d, -2.4)), w + 0.4), P(q, w * 0.45), P(add(q, mul(d, 2)), w + 0.4)], INK); }
}
// a hard-edged plane of light or shade: a shape, never an airbrushed glow
const plane = (f, pts, col, op) => { f.flat(pts, col, { op }); };
// a SET-IN SLEEVE, shoulder S to wrist W through the elbow Eb, in one outline shared by its two bones. It is cut into the
// garment at an armhole seam, so the shoulder runs on into the body with no round end laid over it: the seam is sewn, the
// sleeve gathered into it, slack over the biceps, broken in deep folds at the elbow, long quiet folds down the forearm.
// ws: widths at the armhole, biceps, elbow, forearm, wrist. o: tex, seam (thread colour), full (0..1: how loose it is), calm (a short sleeve: fewer creases round the elbow)
function setSleeve(f, S, Eb, W, ws, col, bones, split, side, o = {}) {
  const u = norm(sub(S, Eb)), v = norm(sub(W, Eb)), bi = norm(add(u, v)), out = mul(bi, -1), full = o.full ?? 0.3, dk = mix(col, '#150d12', 0.62), lt = mix(col, '#fff3d8', 0.4), tex = (o.tex || 'weave') + f.o.seed;
  const nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1, h = ws.map(x => x / 2), k = full * 0.16;
  const pu = (t, x) => add(lerp(S, Eb, t), mul(nu, su * x)), pv = (t, x) => add(lerp(Eb, W, t), mul(nv, sv * x));
  // outer: the elbow's side; inner: the crook's
  const outer = [pu(0.02, h[0] * 0.98), pu(0.22, h[1] * (1.0 + k)), pu(0.44, h[1] * (0.96 + k)), pu(0.62, h[1] * (0.86 + k * 1.6)), pu(0.84, h[2] * (1.0 + k)), add(add(Eb, mul(out, h[2] * (1.12 + k))), [0, 0]), pv(0.14, h[2] * (0.98 + k * 1.4)), pv(0.36, h[3] * (1.0 + k)), pv(0.62, h[3] * (0.82 + k)), pv(0.84, h[4] * (1.02 + k)), pv(1.0, h[4])];
  let inner = [pv(1.0, -h[4]), pv(0.82, -h[4] * (1.04 + k)), pv(0.58, -h[3] * (0.9 + k)), pv(0.34, -h[3] * (1.04 + k * 1.4)), pv(0.16, -h[2] * (0.98 + k)), [...add(Eb, mul(bi, h[2] * 0.86)), 1], pu(0.8, -h[2] * (1.02 + k * 1.6)), pu(0.6, -h[1] * (0.98 + k)), pu(0.34, -h[1] * (1.06 + k)), pu(0.1, -h[0] * 1.0)];
  // an arm folded hard on itself: its two inner edges cross before the elbow. They stop where they meet, and one crease runs on into the crook
  let crease = null;
  for (let i = 0; i < 4 && !crease; i++) for (let j = inner.length - 2; j > 5 && !crease; j--) { const A = inner[i], B = inner[i + 1], C = inner[j], D = inner[j + 1], r1 = sub(B, A), r2 = sub(D, C), q = r1[0] * r2[1] - r1[1] * r2[0], e = sub(C, A), t = (e[0] * r2[1] - e[1] * r2[0]) / q, w = (e[0] * r1[1] - e[1] * r1[0]) / q; if (t > 0 && t < 1 && w > 0 && w < 1) { const X = lerp(A, B, t); crease = [X, lerp(X, Eb, 0.32), lerp(X, Eb, 0.62)]; inner = [...inner.slice(0, i + 1), [...X, 1], ...inner.slice(j + 1)]; } }
  const cap = []; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; cap.push(add(S, add(mul(nu, su * -Math.cos(a) * h[0]), mul(u, Math.sin(a) * h[0] * 0.72)))); }
  const poly = [...outer, ...inner, ...cap], r = h[2] * 1.5;
  split(f, () => {
    f.part(poly, { fill: col, tex, texOp: o.texOp ?? 0.4, shade: 0.3, maxShade: 12, inkW: 0, inkHeavy: 0, castOp: 0.3, k: 0.95 });
    clipTo(f, poly, () => {
      // light and shade as planes with edges
      const Ld = norm(f.o.light), a = (nu[0] * Ld[0] + nu[1] * Ld[1]) * su > 0 ? 1 : -1, b = (nv[0] * Ld[0] + nv[1] * Ld[1]) * sv > 0 ? 1 : -1;
      plane(f, [pu(-0.12, a * h[0] * 0.2), pu(0.0, a * h[0] * 0.72), pu(0.3, a * h[1] * 0.74), pu(0.56, a * h[1] * 0.52), pu(0.4, a * h[1] * 0.2), pu(0.14, a * h[0] * 0.14)], lt, 0.34); plane(f, [pu(-0.06, a * h[0] * 0.36), pu(0.1, a * h[0] * 0.58), pu(0.36, a * h[1] * 0.56), pu(0.2, a * h[1] * 0.34)], lt, 0.34);
      plane(f, [pv(0.16, b * h[3] * 0.3), pv(0.26, b * h[3] * 0.74), pv(0.6, b * h[3] * 0.6), pv(0.8, b * h[4] * 0.4), pv(0.5, b * h[3] * 0.22)], lt, 0.36);
      // the seam gathers, the slack over the biceps
      for (const [x, l, q] of [[0.72, 0.1, 0.8], [0.34, 0.26, 1.2], [0.06, 0.12, 0.8], [-0.3, 0.2, 1.3], [-0.66, 0.08, 0.9]]) f.stroke([pu(-0.16 * Math.sqrt(1 - x * x), x * h[0] * 0.94), pu(l * 0.4, x * h[0] * 0.88), pu(l, x * h[1] * 0.66)], (2 + full * 1.6) * q, dk, { op: 0.72 });
      const F = (p, w) => fold(f, p, w, col);
      F([pu(0.2, -h[1] * 1.0), pu(0.34, -h[1] * 0.3), pu(0.5, h[1] * 0.5)], 4 + full * 3); F([pu(0.46, h[1] * 1.05), pu(0.58, h[1] * 0.3), pu(0.68, -h[1] * 0.5)], 4 + full * 2.4);
      // the elbow: folds that start in the crook and fan round to the point
      const ring = (g, t, w, reach) => { const l = [g(t, -h[2] * 1.1), g(t + (g === pu ? 0.035 : -0.035), -h[2] * 0.4), g(t + (g === pu ? 0.05 : -0.05), h[2] * 0.2), g(t + (g === pu ? 0.045 : -0.045), h[2] * reach)]; f.stroke(l, w, dk, { op: 0.8 }); f.stroke(l.map(q => add(q, [0.6, 0.8])), 1.5, INK, { op: 0.8 }); f.stroke(l.slice(0, 3).map(q => add(q, mul(g === pu ? u : v, w * 0.75))), w * 0.8, lt, { op: 0.4 }); };
      if (o.calm) ring(pu, 0.88, 3.6, 0.45); else { ring(pu, 0.74, 3.4 + full * 2, 0.35); ring(pu, 0.87, 4 + full * 2, 0.6); ring(pv, 0.11, 4 + full * 2, 0.6); ring(pv, 0.25, 3.2 + full * 2, 0.3); }
      plane(f, [add(Eb, add(mul(out, h[2] * 0.7), mul(u, 7))), add(Eb, mul(out, h[2] * 0.95)), add(Eb, add(mul(out, h[2] * 0.7), mul(v, 8))), add(Eb, mul(out, h[2] * 0.42))], lt, 0.4);   // the cloth stretched over the bone
      if (!o.calm) F([pv(0.34, -h[3] * 0.9), pv(0.56, -h[3] * 0.1), pv(0.8, h[4] * 0.4)], 3.6 + full * 2); F([pv(0.5, h[3] * 0.9), pv(0.66, h[3] * 0.4), pv(0.86, h[4] * 0.5)], 3 + full * 2);
      if (full > 0.5 && !o.calm) for (const x of [-0.7, -0.3, 0.1, 0.5]) f.stroke([pv(1.02, x * h[4]), pv(0.9, x * h[4] * 1.1), pv(0.76, x * h[3] * 1.0)], 2.4, dk, { op: 0.8 });   // gathered into the cuff
      if (o.after) o.after({ pu, pv, h, lt, dk });
      if (crease) { f.stroke(crease, 5, dk, { op: 0.7 }); f.stroke(crease, 2.2, INK, { op: 0.9 }); }
    });
    // the free edges inked, heavier underneath; none across the shoulder
    f.line(outer, a_(f, nu, su) ? 1.8 : 3.4, INK); f.line(inner.map(q => [q[0], q[1], q[2]]), a_(f, nu, su) ? 3.4 : 1.8, INK);
    // the armhole seam itself, sewn
    const sm = [pu(0.02, h[0] * 0.98), ...cap.slice().reverse().map(q => q), pu(0.1, -h[0])]; f.line(sm, 1.7, INK, { op: 0.8 }); f.stitches(sm.map(q => lerp(q, S, 0.14)), o.seam || mix(col, '#e8d8b8', 0.5), 0.9);
  }, [[bones[0], [side(Eb, u, r), side(Eb, norm(sub(u, v)), r * 0.72)]], [bones[1], [side(Eb, v, r), side(Eb, norm(sub(v, u)), r * 0.72)]]]);   // second cut (card workspace, 2026-12-22): along the elbow's bisector, or each half keeps a length of the other and it stands up as a stub once the arm bends another way
  return { pu, pv, h };
}
// a smock's SLEEVE ROLLED above the elbow, over a bare arm already drawn: set in at the armhole, ending at tE in a thick turned roll
function rolledSleeve(f, S, Eb, w0, w1, tE, col, o = {}) {
  const h0 = w0 / 2, h1 = w1 / 2, L = norm(f.o.light), d = norm(sub(Eb, S)), n = [-d[1], d[0]], a = (n[0] * L[0] + n[1] * L[1]) > 0 ? 1 : -1, p = (t, x) => lp(S, Eb, t, a * x), dk = mix(col, '#150d12', 0.62), lt = mix(col, '#fff3d8', 0.42), tex = 'weave' + f.o.seed;
  const up = [p(0.04, h0 * 0.96), p(0.22, h1 * 1.12), p(0.42, h1 * 0.98), p(0.6, h1 * 1.1), p(tE, h1)], dn = [p(tE, -h1), p(0.58, -h1 * 1.08), p(0.38, -h1 * 1.0), p(0.2, -h1 * 1.14), p(0.04, -h0 * 0.96)], cap = []; for (let i = 1; i < 8; i++) { const g = Math.PI * i / 8; cap.push(add(S, add(mul(n, -a * Math.cos(g) * h0), mul(d, -Math.sin(g) * h0 * 0.72)))); }
  const poly = [...up, ...dn, ...cap]; f.part(poly, { fill: col, tex, texOp: 0.4, shade: 0.3, maxShade: 13, inkW: 0, inkHeavy: 0, castOp: 0.3 });
  clipTo(f, poly, () => { plane(f, [p(-0.1, h0 * 0.3), p(0.04, h0 * 0.72), p(0.4, h1 * 0.7), p(0.62, h1 * 0.5), p(0.4, h1 * 0.16), p(0.1, h0 * 0.14)], lt, 0.42);
    for (const [x, l, q] of [[0.7, 0.1, 0.8], [0.32, 0.27, 1.2], [0.04, 0.12, 0.8], [-0.32, 0.2, 1.3], [-0.68, 0.08, 0.9]]) f.stroke([p(-0.16 * Math.sqrt(1 - x * x), x * h0), p(l * 0.4, x * h0 * 0.88), p(l, x * h1 * 0.66)], 2.8 * q, dk, { op: 0.72 });
    fold(f, [p(0.26, -h1 * 1.1), p(0.4, -h1 * 0.2), p(0.54, h1 * 0.6)], 5, col); fold(f, [p(0.46, -h1 * 1.1), p(0.56, -h1 * 0.3), p(0.68, h1 * 0.5)], 5, col); fold(f, [p(0.36, h1 * 1.1), p(0.5, h1 * 0.5), p(0.7, h1 * 0.1)], 4, col); });
  f.line(up, 1.9, INK); f.line(dn, 3.4, INK); const sm = [p(0.04, h0 * 0.96), ...cap.slice().reverse(), p(0.04, -h0 * 0.96)]; f.line(sm, 1.7, INK, { op: 0.8 }); f.stitches(sm.map(q => lerp(q, S, 0.14)), mix(col, '#e8d8b8', 0.5), 0.9);
  // the roll: two turns, each a bulging band that wraps the arm
  for (const [t, g] of [[tE + 0.02, 1.14], [tE + 0.13, 1.08]]) { const b = [p(t - 0.05, h1 * g * 0.9), p(t + 0.01, h1 * g * 1.04), p(t + 0.07, h1 * g * 0.94), p(t + 0.115, h1 * 0.4), p(t + 0.12, -h1 * 0.4), p(t + 0.07, -h1 * g * 0.94), p(t + 0.01, -h1 * g * 1.04), p(t - 0.05, -h1 * g * 0.9), p(t - 0.02, -h1 * 0.3), p(t - 0.02, h1 * 0.3)]; f.part(b, { fill: mix(col, '#fff', 0.07), tex, texOp: 0.4, shade: 0.36, maxShade: 8, inkW: 1.4, inkHeavy: 2.6 }); clipTo(f, b, () => { for (const x of [-0.6, -0.1, 0.45]) f.stroke([p(t - 0.05, x * h1), p(t + 0.03, x * h1 + 3), p(t + 0.1, x * h1 + 2)], 2, dk, { op: 0.75 }); }); }
}
const a_ = (f, n, s) => { const L = norm(f.o.light); return (n[0] * L[0] + n[1] * L[1]) * s > 0; };
// the garment's own FAR SHOULDER, over the root of an arm raised behind the body: without it the arm leaves the back like a strap
function farShoulder(f, at, SF, EF, col, o = {}) {
  const pts = [at(0.12, -0.08), add(SF, [-2, -24]), lp(SF, EF, 0.2, 23), lp(SF, EF, 0.36, 17), lp(SF, EF, 0.4, 0), lp(SF, EF, 0.3, -20), at(-0.62, 0.32), at(-0.2, 0.4)], dk = mix(col, '#150d12', 0.62);
  f.part(pts, { fill: col, tex: (o.tex || 'weave') + f.o.seed, texOp: 0.4, shade: 0.3, maxShade: 12, k: 0.9 });
  clipTo(f, pts, () => { fold(f, [lp(SF, EF, 0.38, 8), lp(SF, EF, 0.1, 6), at(-0.3, 0.12)], 4, col); fold(f, [lp(SF, EF, 0.36, -8), lp(SF, EF, 0.12, -12), at(-0.4, 0.26)], 4.4, col); const sm = [lp(SF, EF, 0.36, 22), lp(SF, EF, 0.4, 0), lp(SF, EF, 0.28, -24)].map(q => add(q, [4, 0])); f.stitches(sm, mix(col, '#e8d8b8', 0.5), 0.9); });
}

// ---- THE COURSE SIGNS, floating over the Elementalist's palm: fx its middle; everything within about 26 x 46 px of it.
// The six course beads hang in an arc on the side away from his face: small, inked, the attuned one lit.
function courseSign(f, fx, el, ink6) {
  const X = (x, y, c) => c ? [fx[0] + x, fx[1] + y, 1] : [fx[0] + x, fx[1] + y], P = a => a.map(q => X(...q)), s = f.o.seed;
  const body = (pts, col, o = {}) => f.part(P(pts), Object.assign({ fill: col, inkW: 1.5, inkHeavy: 2.2, cast: false, hatch: false, gritOp: 0.2, grime: false }, o));
  if (el === 'fire') {
    // smoke first, behind: two dark threads twisting up off the tips
    for (const [l, w] of [[[[3, -34], [-3, -46], [5, -57], [0, -68], [7, -78]], 5], [[[12, -26], [18, -38], [13, -48], [19, -60]], 3.6]]) { f.stroke(P(l), w + 1.6, '#17120f', { op: 0.55 }); f.stroke(P(l.map(([x, y]) => [x - 0.8, y])), w * 0.5, '#6b625a', { op: 0.6 }); }
    // the body of the fire: rooted narrow over the palm, bellied, splitting into five tongues that all lean on one draught
    f.part(P([[-3, 31], [-11, 25], [-17, 12], [-15, 0], [-19, -10], [-20, -21, 1], [-12, -13], [-8, -20], [-8, -32], [-2, -48, 1], [2, -34], [7, -26], [12, -37], [17, -42, 1], [15, -28], [16, -17], [23, -22, 1], [19, -7], [18, 9], [12, 23], [4, 31]]), { fill: '#b23a16', shade: 0.02, inkW: 1.4, inkHeavy: 1.4, cast: false, hatch: false, gritOp: 0.12, grime: false, light: '#b23a16' });
    f.flat(P([[-2, 29], [-9, 22], [-13, 11], [-10, 0], [-13, -9, 1], [-6, -6], [-4, -17], [-3, -34, 1], [2, -22], [6, -13], [11, -20], [14, -28, 1], [12, -12], [15, 0], [13, 12], [8, 22], [3, 29]]), '#e4682a');
    f.flat(P([[-1, 28], [-7, 20], [-9, 9], [-5, 0], [-3, -10], [-1, -21, 1], [3, -9], [6, -1], [9, -9, 1], [10, 4], [9, 14], [5, 24], [2, 28]]), '#f7a640');
    f.flat(P([[0, 26], [-4, 19], [-4, 10], [0, 2], [1, -6, 1], [4, 5], [6, 11], [4, 20], [2, 26]]), '#ffe39a'); f.flat(P([[0, 25], [-2, 19], [-1, 13], [2, 9], [3, 15], [2, 22]]), '#fffbe6');
    f.flat(P([[-4, 31], [-6, 26], [-2, 28], [3, 27], [6, 26], [4, 31], [0, 34]]), '#2c2440', { op: 0.75 });   // the cold root, where it feeds
    for (const l of [[[-14, 4], [-11, -4], [-14, -14]], [[14, 6], [15, -5], [19, -15]], [[-4, -24], [-2, -36]]]) f.stroke(P(l), 1.7, '#ffc25c', { op: 0.8 });   // the draught running up the edges
    // tongues torn loose, and three sparks
    f.part(P([[23, -40], [20, -46], [24, -57, 1], [26.5, -46]]), { fill: '#d9581f', shade: 0.02, inkW: 1.1, inkHeavy: 1.1, cast: false, hatch: false }); f.flat(P([[23.2, -43], [22, -46], [24, -51, 1], [25, -46]]), '#ffb850');
    for (const [x, y, a] of [[29, -30, 0.9], [6, -60, 1.3], [28, -8, 0.5]]) { const q = X(x, y), d = rot([1, 0], -a); f.line([sub(q, mul(d, 3)), add(q, mul(d, 3))], 3.2, INK, { straight: true }); f.line([sub(q, mul(d, 2.4)), add(q, mul(d, 2.4))], 1.6, '#ffb040', { straight: true }); }
  } else if (el === 'frost') {
    // a cluster of rime grown out of the air: one long spar, lesser ones leaning from its root, each three-faced
    const spar = (x, y, a, L, w, k = 1) => { const F = p => p.map(([u, v]) => { const q = rot([u, v], a); return X(x + q[0], y + q[1], 1); }); f.part(F([[0, -w * 0.4], [L * 0.76, -w * 0.5], [L, 0], [L * 0.7, w * 0.5], [0, w * 0.4]]), { fill: mix('#9dbccc', '#1c2c3a', 1 - k), shade: 0.02, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false, gritOp: 0.15 }); f.flat(F([[0, -w * 0.4], [L * 0.76, -w * 0.5], [L, 0], [L * 0.7, -w * 0.1], [0, -w * 0.05]]), '#eaf4f8', { op: 0.9 * k }); f.flat(F([[0, w * 0.18], [L * 0.7, w * 0.2], [L, 0], [L * 0.7, w * 0.5], [0, w * 0.4]]), '#4f7488', { op: 0.85 }); f.line(F([[2, -w * 0.05], [L * 0.7, -w * 0.1], [L, 0]]), 0.9, '#2c4454', { straight: true, op: 0.8 }); };
    spar(3, 14, -2.45, 33, 9, 0.82); spar(2, 14, -0.72, 31, 9, 0.82); spar(-3, 16, -1.98, 44, 11, 0.92); spar(5, 16, -1.12, 40, 10, 0.92); spar(0, 22, -1.55, 66, 15);
    spar(-4, 18, -2.95, 19, 7, 0.88); spar(6, 18, -0.2, 18, 7, 0.88);
    body([[-13, 20], [-7, 13], [0, 15], [8, 12], [14, 19], [9, 27], [0, 30], [-9, 27]], '#c4d8e0', { shade: 0.3, maxShade: 5, shadow: '#5d8296' }); for (const x of [-7, 0, 6]) f.part(P([[x - 2.4, 26], [x + 2.4, 26], [x + 0.4, 36 + (x + 7) % 5, 1]]), { fill: '#cfe2ea', shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false });
    for (const [x, y, l] of [[-20, 30, 13], [12, 38, 15], [-4, 44, 12]]) f.stroke(P([[x, y], [x + l * 0.5, y + 3], [x + l, y + 1]]), 2, '#c8dce6', { op: 0.4 });   // the cold rolling off it
  } else if (el === 'lightning') {
    // a knot of bolts caught between two poles: each a hard angular ribbon, thick where it leaves, hair at its end
    const bolt = (l, w) => { const L2 = [], R = [], n = l.length; l.forEach((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]), ww = w * (1 - 0.86 * i / (n - 1)) / 2; L2.push([q[0] - d[1] * ww, q[1] + d[0] * ww, 1]); R.push([q[0] + d[1] * ww, q[1] - d[0] * ww, 1]); }); const poly = P([...L2, ...R.reverse()]); f.flat(poly, INK, { stroke: INK, sw: 3.4 }); f.flat(poly, '#f3cf56', { stroke: '#e0a92e', sw: 1 }); f.line(P(l), Math.max(0.9, w * 0.34), '#fffdf0', { straight: true }); };
    bolt([[0, 28], [-7, 14], [4, 6], [-6, -10], [6, -17], [-1, -42]], 9);
    bolt([[4, 6], [15, 3], [12, -8], [24, -17]], 5.5); bolt([[-6, -10], [-13, -9], [-12, -20], [-19, -27]], 5); bolt([[-7, 14], [-16, 13], [-18, 5]], 4); bolt([[6, -17], [15, -24], [14, -36]], 4.4); bolt([[15, 3], [23, 9], [22, 18]], 3.6);
    f.flat(P([[-6, 31], [-2, 25], [2, 24], [7, 30], [2, 33]]), '#2a1a10', { op: 0.8 });
    for (const [x, y] of [[26, -28], [8, -46], [27, 24]]) { f.line(P([[x - 4, y], [x + 4, y]]), 1.6, '#e8b93c', { straight: true }); f.line(P([[x, y - 4], [x, y + 4]]), 1.6, '#e8b93c', { straight: true }); }
  } else if (el === 'water') {
    // a swell held in the air: it turns on itself, a lip of it curling over, heavy at the bottom, letting go in drops
    const o1 = [[-18, 10], [-19, -4], [-13, -17], [-3, -25], [9, -26], [17, -20], [20, -12, 1], [14, -15], [9, -13], [12, -8], [18, 0], [18, 12], [10, 22], [-2, 26], [-12, 21]];
    body(o1, '#2d5f8c', { shadow: '#16304e', shade: 0.34, maxShade: 9, light: '#6fa6cc' });
    clipTo(f, P(o1), () => { f.stroke(P([[-15, 14], [-13, -4], [-3, -15], [8, -17]]), 7, '#4d86b0', { op: 0.75 }); f.stroke(P([[-11, 19], [-7, 4], [2, -5], [12, -3]]), 4.6, '#1d426a', { op: 0.9 }); f.stroke(P([[-4, 23], [2, 11], [11, 6], [18, 8]]), 4, '#4d86b0', { op: 0.7 }); f.stroke(P([[-6, 20], [-3, 8], [3, 2], [2, -7]]), 2.6, '#3f5a2a'); f.stroke(P([[-3, 8], [3, 9], [7, 14]]), 2, '#3f5a2a'); });
    for (const l of [[[-15, 2], [-12, -9], [-5, -17]], [[-1, -21], [7, -22], [13, -19]]]) f.stroke(P(l), 3, '#e6f3fa', { op: 0.92 });
    for (const [x, y] of [[19, -14], [15, -17], [11, -14]]) f.flat(ell(X(x, y), 2, 1.6, 0, 6), '#dceaf2');   // foam at the lip
    for (const [x, y, r] of [[-1, 34, 3.6], [6, 43, 2.6], [22, -22, 2.4], [-23, -12, 2]]) { f.part(P([[x, y - r * 1.9, 1], [x + r, y], [x, y + r], [x - r, y]]), { fill: '#3a76a6', shade: 0.35, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false }); f.flat(ell(X(x - r * 0.3, y - r * 0.2), r * 0.3, r * 0.4, 0, 6), '#e6f3fa'); }
  } else if (el === 'toxin') {
    // a seed pod gone over: its skin split down one side, wet pith and black seed inside, mould furring the shoulder
    f.stroke(P([[2, -26], [6, -36], [2, -44]]), 4.4, INK); f.stroke(P([[2, -26], [6, -36], [2, -43]]), 2.2, '#6a7a34');
    const pod = [[-15, 12], [-18, -4], [-12, -19], [0, -28], [11, -22], [18, -7], [16, 10], [8, 23], [-4, 25]]; body(pod, '#77873a', { shadow: '#38441a', shade: 0.36, maxShade: 11, light: '#b9c468', tex: 'mottle' + s, texOp: 0.45 });
    clipTo(f, P(pod), () => { for (const l of [[[-2, -27], [-13, -8], [-9, 22]], [[4, -26], [15, -6], [10, 21]]]) f.stroke(P(l), 2.4, '#38441a', { op: 0.8 }); f.stroke(P([[-9, -17], [-14, -4], [-12, 8]]), 3.4, '#cbd384', { op: 0.65 }); });
    f.part(P([[1, -20, 1], [7, -8], [7, 6], [3, 19, 1], [-3, 7], [-3, -7]]), { fill: '#3a2a16', shade: 0.02, inkW: 1.6, inkHeavy: 2.2, cast: false, hatch: false }); for (const [x, y] of [[1, -11], [3, -4], [1, 3], [3, 10]]) { f.flat(P([[x - 3, y + 1.6], [x, y - 2.6], [x + 3, y - 0.6], [x + 1, y + 2.4]]), '#0f0c06'); f.stroke(P([[x - 1.6, y + 0.4], [x + 0.2, y - 1.4]]), 1.2, '#a89a50'); }
    for (const [x, y, r] of [[-14, -10, 3.4], [-10, -16, 3], [-16, -3, 2.6], [12, 14, 3]]) { f.part(ell(X(x, y), r, r * 0.9, 0, 9), { fill: '#c9cdb0', shade: 0.4, inkW: 1, inkHeavy: 1.3, cast: false, hatch: false }); }
    f.stroke(P([[2, 19], [4, 28], [3, 37]]), 3.6, '#5b6a22'); f.part(P([[3, 34, 1], [6.4, 41], [3, 45], [-0.4, 41]]), { fill: '#a4b23e', shade: 0.35, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });
    for (const [x, y] of [[-22, -26], [-8, -38], [16, -34], [24, -20]]) f.flat(ell(X(x, y), 1.7, 1.7, 0, 6), '#b4ba6a', { stroke: INK, sw: 0.8 });
  } else if (el === 'void') {
    // a rent in the air, not a ring (a ring reads as an eye): a leaning lens of nothing with torn lips, the world folding in
    const rent = [[-3, -40, 1], [4, -26], [10, -16], [9, -6, 1], [14, 2], [9, 14], [11, 20, 1], [4, 26], [1, 36, 1], [-5, 24], [-10, 13, 1], [-9, 3], [-14, -5, 1], [-8, -17], [-7, -28]];
    f.part(P(rent.map(([x, y, c]) => [x * 1.34, y * 1.1 - 1, c])), { fill: '#6b4a82', shade: 0.02, inkW: 1.4, inkHeavy: 1.8, cast: false, hatch: false }); f.flat(P(rent.map(([x, y, c]) => [x * 1.34 - 1.4, y * 1.08 - 2, c])), '#b59acb', { op: 0.7 });
    f.flat(P(rent), '#050407'); f.stroke(P([[-7, -20], [-9, -4], [-6, 12]]), 1.4, '#e8dcf2', { op: 0.9 });
    for (const [a, b, c] of [[[27, -24], [19, -19], [11, -14]], [[-27, 12], [-20, 9], [-12, 8]], [[24, 22], [17, 18], [10, 15]], [[-22, -26], [-16, -21], [-10, -16]], [[29, 1], [22, 1], [15, 0]]]) { f.stroke(P([a, b, c]), 2.6, INK); f.stroke(P([a, b, c]), 1.1, '#9a7cb4'); }
    for (const [x, y, r] of [[22, -11, 3.4], [-19, 1, 2.8], [18, 9, 2.4]]) f.part(P([[x - r, y], [x, y - r * 0.8], [x + r, y - 0.4], [x + r * 0.3, y + r * 0.8]].map(q => [...q, 1])), { fill: '#7a7268', shade: 0.35, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });   // chips of the world, going in
  }
  const k = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'].indexOf(el);
  for (let i = 0; i < 6; i++) { const a = -1.28 + i * 0.43, q = add(fx, [Math.cos(a) * 40 + 4, Math.sin(a) * 60 - 4]), r = i === k ? 4.6 : 2.9; f.part(ell(q, r, r, 0, 10), { fill: i === k ? mix(ink6[i], '#fff', 0.22) : ink6[i], shade: 0.42, inkW: 1.1, inkHeavy: 1.5, cast: false, hatch: false, light: mix(ink6[i], '#fff', 0.6) }); f.flat(ell(add(q, [-r * 0.32, -r * 0.36]), r * 0.26, r * 0.22, 0, 6), '#fff', { op: 0.85 }); }
}
// the sign's light on a face turned to it: hard planes on what faces the hand (brow, nose, cheekbone, lip, chin). F: the head's frame
// WRITING ON A LIMB: a band of course ink wound round it. g: the limb's own point function (t along, x across), h: its half
// width there. The band crosses on a slant and bows like a ring on a cylinder; its strokes crowd and lean toward the edges
// where the limb turns away, and the skin's shade lies over it. Call inside the limb's clip.
function inkBand(f, g, t, h, w, col, o = {}) {
  const dt = o.slant ?? 0.1, bow = o.bow ?? 0.06, at = (u, k) => g(t + dt * u * 0.5 + bow * (1 - u * u) + k, u * h * 1.04), A = [], B = [], us = []; for (let i = 0; i <= 12; i++) us.push(-1 + i / 6);
  for (const u of us) { A.push(at(u, 0)); B.push(at(u, w)); }
  f.flat([...A, ...B.slice().reverse()], col, { op: o.op ?? 0.5 }); f.line(A, 1.7, mix(col, '#0c0810', 0.45), { op: 0.9 }); f.line(B, 1.7, mix(col, '#0c0810', 0.45), { op: 0.9 });
  const n = o.n ?? 9; for (let i = 1; i < n; i++) { const u = Math.sin((-1 + 2 * i / n) * Math.PI / 2), l = i % 3; const a = at(u, w * 0.2), b = at(u, w * 0.8), c = at(Math.min(1, u + 0.12 * (1 - u * u)), w * (l ? 0.3 : 0.7)); f.line(l === 1 ? [a, b] : [a, b, c], 1.3 - 0.5 * Math.abs(u), mix(col, '#0c0810', 0.6), { op: 0.95, straight: true }); }
  if (o.lit) { f.line(us.slice(2, 11).map(u => at(u, w * 0.5)), 2.6, mix(o.lit, '#fff', 0.2), { op: 0.9 }); f.line(us.slice(3, 10).map(u => at(u, w * 0.5)), 1.1, '#fffbe8'); }
}
// one course mark written large round the limb's near face, in strokes, its far strokes narrowed by the turn
function inkMark(f, g, t, h, u0, sz, k, col, L) {
  const M = [[[[-0.7, 0.5], [0, -0.8], [0.7, 0.5]], [[-0.3, 0.2], [0.3, 0.2]]], [[[0, -0.9], [0, 0.9]], [[-0.8, 0], [0.8, 0]], [[-0.55, -0.55], [0.55, 0.55]]], [[[-0.3, -0.9], [0.35, -0.1], [-0.35, 0.1], [0.3, 0.9]]], [[[-0.8, -0.2], [-0.3, 0.3], [0.2, -0.3], [0.8, 0.2]], [[-0.6, 0.6], [0, 0.8], [0.6, 0.6]]], [[[-0.6, -0.7], [0.6, 0.7]], [[-0.1, 0.6], [0.6, -0.1]], [[-0.7, -0.1], [-0.2, -0.6]]], [[[-0.8, 0], [0.8, 0]], [[0, -0.8], [0, -0.3]], [[0, 0.3], [0, 0.8]]]][k], P = ([x, y]) => { const u = Math.max(-1, Math.min(1, u0 + x * sz / h)); return g(t + y * sz / L + 0.05 * (1 - u * u), Math.sin(u * Math.PI / 2) * h); };
  for (const l of M) { f.line(l.map(P), 2.2, mix(col, '#0c0810', 0.35), { op: 0.9, straight: true }); }
}
// the six courses STITCHED round a hem, each its own mark (the ring and stroke of glyph() in hero_paths_A.js), on a dyed border.
// Frost is a ring with a dot (Cole, 2026-12-23): its old upright cross in a ring is a hate sign.
// The work follows the cloth: it dips into each pleat, is swallowed in the crease, narrows on the faces that turn away; the
// threads are faded and worn, with runs missing and ends hanging. Creases: x of the pleats where they reach the border
function hemRings(f, robe, ink6, creases = [196, 221, 264, 320, 367, 401]) {
  const near = x => creases.reduce((b, c) => Math.abs(x - c) < Math.abs(x - b) ? c : b, creases[0]);
  const W = ([x, y]) => { const c = near(x), d = x - c, k = Math.max(0, 1 - Math.abs(d) / 11); return [c + d * (1 - 0.32 * k), y + 4.5 * k * k - 0.045 * (x - 300) + 1.5 * Math.sin(x * 0.11)]; };
  const M = [[[[-0.5, 0.5], [0, -0.6], [0.5, 0.5]]], [[[-0.16, 0.02], [0.02, -0.16], [0.16, 0.02], [-0.02, 0.16], [-0.16, 0.02]]], [[[-0.3, -0.7], [0.2, -0.1], [-0.2, 0.1], [0.3, 0.7]]], [[[-0.6, -0.1], [-0.2, 0.2], [0.2, -0.2], [0.6, 0.1]]], [[[-0.5, -0.5], [0.5, 0.5]], [[-0.1, 0.4], [0.4, -0.1]]], [[[-0.4, 0], [0.4, 0]]]];
  const at = [[207, 723, 9, 0.62, 0.1], [242, 717, 10.5, 1, -0.14], [289, 724, 9, 0.95, 0.12], [329, 718, 11.5, 1.05, -0.08], [376, 725, 9.5, 0.8, 0.16], [406, 719, 9.5, 0.4, 0]], wear = [[0.55, 0.74], [0.08, 0.2], [0.8, 0.98], [0.3, 0.42], [0.6, 0.86], [0.1, 0.26]];
  clipTo(f, robe, () => {
    const row = y => { const l = []; for (let x = 150; x <= 430; x += 5) l.push(W([x, y])); return l; };
    f.flat([...row(706), ...row(746).reverse()], '#241a14', { op: 0.34 }); for (const y of [707, 743]) { f.line(row(y), 2.6, INK, { op: 0.5 }); f.line(row(y), 1.3, '#7d6a4a', { op: 0.75, dash: '5 3.4' }); }
    at.forEach(([x, y, r, sq, a], i) => {
      const c = mix(i === 5 ? '#6e4a86' : i === 3 ? '#3f66ac' : ink6[i], '#4a3e32', [0.26, 0.4, 0.3, 0.2, 0.34, 0.24][i]), Q = ([u, v]) => { const q = rot([u * r, v * r], a); return W([x + q[0] * sq, y + q[1]]); };
      const runs = [], ring = []; let cur = []; for (let k = 0; k <= 40; k++) { const t = k / 40, g = t * Math.PI * 2, rr = 1 + 0.06 * Math.sin(g * 3 + i * 2); if (t > wear[i][0] && t < wear[i][1]) { if (cur.length > 1) ring.push(cur); cur = []; } else cur.push([Math.cos(g) * rr, Math.sin(g) * rr]); } if (cur.length > 1) ring.push(cur);
      for (const l of M[i]) { const o = []; for (let k = 0; k < l.length - 1; k++) for (let n = 0; n < 5; n++) o.push(lerp(l[k], l[k + 1], n / 5)); o.push(l[l.length - 1]); ring.push(o); }
      for (const l of ring) runs.push(l.map(Q));
      for (const l of runs) f.line(l, 4.6, INK, { op: 0.8 }); for (const l of runs) { f.line(l, 2.7, mix(c, '#120c0a', 0.4)); f.line(l, 2.1, c, { dash: '2.8 1.3' }); }
      // frayed ends where the ring has worn through
      for (const t of wear[i]) { const g = t * Math.PI * 2, q = Q([Math.cos(g), Math.sin(g)]), dx = t === wear[i][0] ? -2 : 2.4; f.line([q, add(q, [dx, 3.4]), add(q, [dx * 0.4, 7.5])], 1.1, c, { op: 0.9 }); }
    });
    // the creases close over the thread
    for (const c of creases) { const l = [W([c, 700]), W([c + 0.6, 718]), W([c, 734]), W([c + 0.4, 752])]; f.stroke(l.map(q => add(q, [1.6, 0])), 5, '#120c0a', { op: 0.55 }); f.stroke(l, 2.4, INK, { op: 0.95 }); }
  });
}
// ---- HANDS. A finger is ONE tapering tube through its joints (base, middle joint, end joint, tip), swelling at each knuckle,
// so it can never come apart into beads; the ink soaks it from the middle joint and is dense at the tip.
function inkedFinger(f, J, w0, w1, skin, ink, o = {}) {
  const n = J.length, dir = i => norm(sub(J[Math.min(n - 1, i + 1)], J[Math.max(0, i - 1)])), L = [], R = [], wd = t => (w0 + (w1 - w0) * t) / 2;
  for (let i = 0; i < n; i++) { const d = dir(i), m = [-d[1], d[0]], w = wd(i / (n - 1)) * (i && i < n - 1 ? 1.08 : i ? 0.86 : 1); L.push(add(J[i], mul(m, w))); R.push(add(J[i], mul(m, -w))); if (i < n - 1) { const q = lerp(J[i], J[i + 1], 0.5), e = norm(sub(J[i + 1], J[i])), g = [-e[1], e[0]], v = wd((i + 0.5) / (n - 1)) * 0.94; L.push(add(q, mul(g, v))); R.push(add(q, mul(g, -v))); } }
  const e = dir(n - 1), poly = [...L, add(J[n - 1], mul(e, w1 * 0.52)), ...R.reverse()];
  f.part(poly, { fill: skin, shade: 0.4, maxShade: 4, inkW: 1.2, inkHeavy: 1.9, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.3 });
  clipTo(f, poly, () => {
    const past = (A, B, t, col, op) => { const q = lerp(A, B, t), d = norm(sub(B, A)), m = [-d[1], d[0]], w = w0 * 1.3; f.flat([...[[-1, 1], [-0.4, -1.2], [0.2, 0.8], [1, -0.6]].map(([u, v]) => add(add(q, mul(m, u * w)), mul(d, v))), add(add(q, mul(m, w * 1.6)), mul(d, 40)), add(add(q, mul(m, -w * 1.6)), mul(d, 40))], col, { op }); };
    if (ink) { const st = mix(mix(ink, skin, 0.12), '#1a120c', 0.26); past(J[n - 3], J[n - 2], 0.3, st, 0.26); past(J[n - 3], J[n - 2], 0.75, st, 0.34); past(J[n - 2], J[n - 1], 0.3, st, 0.74); }
    // the lit side, and the creases over each joint
    const Ld = norm(f.o.light), d0 = norm(sub(J[n - 1], J[0])), m0 = [-d0[1], d0[0]], sg = m0[0] * Ld[0] + m0[1] * Ld[1] > 0 ? 1 : -1; f.line(J.map((q, i) => { const d = dir(i); return add(q, mul([-d[1], d[0]], sg * wd(i / (n - 1)) * 0.5)); }), 1.7, '#fff0d8', { op: 0.32 });
    for (let i = 1; i < n - 1; i++) { const d = dir(i), m = [-d[1], d[0]], w = wd(i / (n - 1)); for (const z of o.nail ? [-0.9, 0.9] : [0]) f.line([add(add(J[i], mul(m, w * 0.62)), mul(d, z)), add(J[i], mul(d, z + 0.8)), add(add(J[i], mul(m, -w * 0.62)), mul(d, z))], 0.9, INK, { op: 0.6 }); }
    if (o.nail) { const c = lerp(J[n - 2], J[n - 1], 0.86), a = Math.atan2(e[1], e[0]); f.flat(ell(c, w1 * 0.42, w1 * 0.27, a, 10), mix(mix(ink || skin, '#2a1c14', 0.2), '#d8c4a8', 0.4), { stroke: INK, sw: 0.7 }); }
  });
  return poly;
}
// a hand CUPPED under something, palm up, seen from the thumb's side. M maps its own space (the wrist at 0,0; fingers to +x;
// up is -y; the bowl's middle near 26,-17) to the canvas. inks: index, middle, ring, little, thumb. o.lit: colour thrown into the palm;
// o.open: 0 cupped .. 1 the fingers laid back
function cupHand(f, M, skin, inks, o = {}) {
  const k = o.open || 0, dk = mix(skin, '#24140f', 0.45), F = (l, w0, w1, i) => inkedFinger(f, l.map(([x, y], n) => M(k ? add([x, y], [[0, 0], [1, 1], [6, 5], [13, 8]][n].map(v => v * k)) : [x, y])), w0, w1, i > 1 ? mix(skin, '#24140f', 0.14) : skin, inks[i]);
  F([[20, -9], [35, -15], [43, -24], [42, -34]], 8.6, 6, 3); F([[24, -7], [42, -11], [51, -22], [50, -35]], 9.4, 6.6, 2); F([[27, -4], [46, -6], [56, -18], [56, -32]], 10, 7, 1);
  // the hollow of the palm, seen over its near edge
  f.part([[-4, -9], [6, -16], [18, -17], [29, -13], [33, -6], [20, -4], [4, -5]].map(M), { fill: mix(skin, o.lit || '#fff0d8', 0.35), shade: 0.3, inkW: 1.1, inkHeavy: 1.3, cast: false });
  F([[29, 0], [47, 2], [57, -9], [58, -22]], 10.6, 7.2, 0);
  // palm and wrist in one outline, left open where the forearm runs in, so the hand grows out of the arm
  const w0 = M([0, 0]), d = norm(sub(w0, o.elbow)), n = [-d[1], d[0]], bk = add(w0, mul(d, -13)), wa = add(bk, mul(n, -9)), wb = add(bk, mul(n, 9)), rim = [wa, ...[[-9, -4], [-2, -10], [9, -9.5], [20, -6], [31, -6.5], [36.5, -1], [36, 5], [29, 10.5], [17, 13.5], [8, 13.5]].map(M), wb];
  const pm = [[...rim[0], 1], ...rim.slice(1, -1), [...wb, 1]];
  f.part(pm, { fill: skin, shade: 0.42, maxShade: 8, inkW: 0, inkHeavy: 0, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.35 }); f.line(rim.slice(0, 7), 1.7, INK); f.line(rim.slice(6), 2.9, INK);
  clipTo(f, pm, () => { plane(f, [[-8, -5], [0, -9], [8, -7], [12, 0], [4, 4], [-6, 2]].map(M), '#fff0d8', 0.24); f.line([[28, -6], [25, 0], [27, 6]].map(M), 1.1, dk, { op: 0.8 }); f.line([[14, -5], [18, 1], [16, 8]].map(M), 1.2, dk, { op: 0.7 }); });   // the ball of the thumb; the first knuckle
  // the thumb, rising on our side of the bowl and closing toward what it holds
  inkedFinger(f, [[3, 1], [6, -13], [11, -23], [18, -29]].map(([x, y], n) => M(k ? add([x, y], [[0, 0], [-1, 0], [-5, -2], [-11, -4]][n].map(v => v * k)) : [x, y])), 13, 7.6, skin, inks[4], { nail: true });
  f.flat([[-5.5, -5], [0, -6.5], [6, -6], [11.5, -5], [12.5, 0], [10, 5], [3, 7], [-6, 5]].map(M), skin); f.flat([[-6, -4], [2, -5.5], [7, -4], [6, 1], [-4, 3]].map(M), '#fff0d8', { op: 0.2 }); f.stroke([[11.6, -6], [13, 0], [11, 6], [6, 10]].map(M), 2, mix(skin, '#24140f', 0.62), { op: 0.85 });   // the ball of the thumb is one with the palm
}
// the hand that CARRIES THE BOOK: palm under the foot of the spine, thumb out of sight inside, four fingers coming up over the
// lower edge and lying on the cover, the last round the spine. M: the book's own space (the base figure's canvas) to the canvas
function bookHand(f, M, skin, inks) {
  const J = [[[408, 419], [403, 406], [405, 397], [410, 391]], [[418, 420], [413, 402], [416, 389], [423, 380]], [[429, 418], [427, 398], [432, 384], [439, 375]], [[438, 413], [441, 400], [445, 391], [450, 386]]];   // of unlike lengths, fanned a little as they close
  f.flat([[402, 404], [404, 390], [411, 379], [421, 373], [432, 371], [439, 374], [441, 396], [432, 398], [403, 404]].map(M), '#120c0a', { op: 0.42 });   // their shadow on the leather
  const pl = [[388, 409], [399, 407], [410, 408.5], [428, 407], [440, 402], [446, 405], [446, 413], [440, 421], [428, 427], [412, 429], [398, 427], [388, 424]].map(M);
  f.part(pl, { fill: skin, shade: 0.44, maxShade: 9, inkW: 0, inkHeavy: 0, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.35 }); f.line(pl.slice(0, 7), 1.6, INK); f.line(pl.slice(6), 2.9, INK);
  clipTo(f, pl, () => { plane(f, [[392, 409], [410, 410], [424, 410], [416, 416], [398, 417]].map(M), '#fff0d8', 0.24); for (const [a, b] of [[[400, 419], [411, 417]], [[403, 422], [421, 419]], [[408, 425], [431, 417]]]) f.line([a, b].map(M), 1, mix(skin, '#24140f', 0.5), { op: 0.6 }); });   // the tendons of the back
  J.forEach((l, i) => inkedFinger(f, l.map(M), 10.4 - (i === 3 ? 1.4 : 0), 7.2 - (i === 3 ? 0.8 : 0), skin, inks[i], { nail: true }));
}
// the INSIDE OF A PAVISE, seen on his back: boards under a painted canvas that has torn, two battens across them, a rim
// chipped to pale wood, arrow scars, paint worn through where his back rubs. top, bot: ends of its centre line; hw: half width
function paviseBack(f, pv, top, bot, hw, o = {}) {
  const P = (x, t) => add(lerp(top, bot, t), [hw * x * (1 - 0.14 * t), 0]), wood = '#66513b', dk = '#120d0b', W = '#927655';
  clipTo(f, pv, () => {
    for (const [x, op] of [[-0.68, 0.9], [-0.36, 0.8], [0.34, 0.8], [0.68, 0.9]]) { const l = [0, 0.25, 0.5, 0.75, 1].map((t, i) => add(P(x, t), [((i * 7) % 3 - 1) * 0.9, 0])); f.line(l, 2.8, dk, { op }); f.line(l.map(q => add(q, [-2, 0])), 1.2, '#6a584c', { op: 0.7 }); }   // the boards' joints showing through
    for (const [x0, x1, t0, t1, c] of [[-0.95, -0.7, 0.04, 0.9, '#5a4a40'], [-0.3, -0.12, 0.08, 0.7, '#4a3d35'], [0.14, 0.32, 0.1, 0.8, '#4a3d35']]) plane(f, [P(x0, t0), P(x1, t0 + 0.03), P(x1, t1), P(x0, t1 - 0.05)], c, 0.55);   // each board catching the light on its left
    // torn canvas: bare boards, their grain, the ragged lip of the cloth curling back
    for (const [x, t, w, h] of o.tears || [[-0.62, 0.2, 0.3, 0.1], [-0.5, 0.72, 0.4, 0.11]]) { const q = [[-1, -0.7], [-0.3, -1], [0.5, -0.8], [1, -0.2], [0.7, 0.5], [0.9, 1], [0.1, 0.75], [-0.6, 1], [-0.85, 0.2]].map(([a, b]) => [...P(x + a * w, t + b * h), 1]); f.flat(q, wood, { stroke: INK, sw: 2 }); clipTo(f, q, () => { for (let k = -5; k < 6; k++) { const a = P(x + k * w * 0.2, t - h); f.line([a, add(a, [1.4, 26]), add(a, [0, 90])], 1.1, '#4a3626', { op: 0.85 }); } plane(f, [q[0], q[1], q[2], lerp(q[2], q[6], 0.4), lerp(q[0], q[7], 0.4)], W, 0.5); }); const e = [q[1], q[2], q[3], q[4]]; f.line(e.map(z => add(z, [1.6, -1])), 4, '#6a584c'); f.line(e.map(z => add(z, [2, -2])), 1.3, '#a08c78'); }
    // battens nailed across
    for (const t of o.battens || [0.28, 0.64]) { const b = [P(-0.96, t - 0.022), P(0.96, t - 0.014), P(0.96, t + 0.03), P(-0.96, t + 0.024)].map(q => [...q, 1]); f.part(b, { fill: '#5e4733', tex: 'wood' + f.o.seed, texOp: 0.5, shade: 0.35, maxShade: 5, inkW: 1.4, inkHeavy: 2.4, castOp: 0.5 }); f.line([P(-0.92, t - 0.014), P(0.9, t - 0.006)], 1.3, '#9a7a58', { op: 0.8 }); for (const x of [-0.8, -0.5, 0.5, 0.8]) f.rivet(P(x, t + 0.004), 2.2, '#77777a'); }
    // bolt scars, and the paint rubbed off
    for (const [x, t] of o.scars || [[-0.4, 0.46], [-0.8, 0.52], [-0.22, 0.85]]) { const q = P(x, t); f.flat([add(q, [-3, -4]), add(q, [4, -1]), add(q, [1, 5]), add(q, [-4, 2])], dk); for (const a of [-1.9, -1.2, 1.3]) f.line([q, add(q, rot([10, 0], a))], 1.3, W, { straight: true, op: 0.85 }); }
  });
  // the rim: bites out of it down to the wood
  for (const [x, t, s] of o.chips || [[-1, 0.12, 1], [-1.0, 0.37, 1.3], [-1.0, 0.61, 0.9], [-0.98, 0.88, 1.2], [-0.45, -0.005, 1]]) { const q = P(x * 1.0, t); f.flat([add(q, [-3, -8 * s]), add(q, [6 * s, -5 * s]), add(q, [8 * s, 2 * s]), add(q, [4 * s, 8 * s]), add(q, [-3, 7 * s])].map(z => [...z, 1]), W, { stroke: INK, sw: 1.8 }); f.line([add(q, [1, -4 * s]), add(q, [5 * s, 3 * s])], 1.1, '#5a4430', { straight: true }); }
}
// REREBRACE: the plate of the upper arm. It swells over the muscle and narrows to the elbow, a keel down its outer face, both
// ends turned back over a wire, buckled across the inside of the arm; the shadow it throws falls on whatever is behind it
function rerebrace(f, S, E0, w0, w1, steel, t0 = 0.24, t1 = 0.88) {
  const lit = mix(steel, '#f4f8ff', 0.55), dk = mix(steel, '#10121a', 0.62), W = t => { const k = (t - t0) / (t1 - t0); return (w0 + (w1 - w0) * k) / 2 * (1 + 0.13 * Math.sin(Math.PI * Math.min(1, k * 1.25))); }, T = [0, 0.2, 0.42, 0.66, 0.86, 1].map(k => t0 + (t1 - t0) * k), P = (t, u) => lp(S, E0, t, W(t) * u);
  const poly = [...T.map(t => P(t, 1)), ...T.slice().reverse().map(t => P(t, -1))];
  f.flat(poly.map(q => add(q, [11, 6])), '#0c0a10', { op: 0.5 });
  f.part(poly, { fill: mix(steel, '#fff', 0.1), shade: 0.02, maxShade: 1, hatch: false, k: 0.8, inkW: 1.8, inkHeavy: 3.6 });
  clipTo(f, poly, () => {
    plane(f, [...T.map(t => P(t, -0.18)), ...T.slice().reverse().map(t => P(t, -1.2))], dk, 0.62); plane(f, [...T.map(t => P(t, -0.62)), ...T.slice().reverse().map(t => P(t, -1.2))], dk, 0.5);   // the side turned from the light, darkening to its edge
    plane(f, [P(T[0], 0.62), P(T[1], 0.72), P(T[2], 0.74), P(T[3], 0.66), P(T[4], 0.5), P(T[4], 0.32), P(T[2], 0.36), P(T[0], 0.34)], lit, 0.75); f.line([P(T[1], 0.55), P(T[3], 0.5)], 1.6, '#ffffff', { op: 0.8 });
    plane(f, [...T.map(t => P(t, 1.1)), ...T.slice().reverse().map(t => P(t, 0.86))], dk, 0.45);
    f.line(T.map(t => P(t, -0.16)), 1.8, INK); f.line(T.map(t => P(t, -0.08)), 1.3, lit, { op: 0.95 });   // the keel
    for (let i = 0; i < 12; i++) { const t = t0 + 0.05 + i * (t1 - t0 - 0.08) / 12; f.line([P(t, -0.45), P(t + 0.03, -0.75), P(t + 0.03, -1.1)], 1, INK, { op: 0.5 }); }
    { const t = t0 + (t1 - t0) * 0.56, a = P(t, -0.3), m = P(t + 0.03, -0.7), b = P(t + 0.02, -1.15); f.line([a, m, b], 8, INK); f.line([a, m, b], 5.4, '#5a3e28'); f.line([a, m, b].map(q => add(q, [0, -1.6])), 1, '#9a7450', { op: 0.8 }); const c = lerp(a, m, 0.55); f.part([add(c, [-4, -5]), add(c, [4, -4]), add(c, [4, 5]), add(c, [-4, 4])], { fill: '#a08c5c', shade: 0.3, inkW: 1.2, inkHeavy: 1.4, cast: false, hatch: false, sharp: true }); f.line([add(c, [-1, 0]), add(c, [5, 1])], 1.4, INK, { straight: true }); f.rivet(P(t - 0.005, -0.22), 2.2, '#b0b0ac'); }
    for (let i = 0; i < 7; i++) { const q = P(t0 + 0.08 + f.r() * (t1 - t0 - 0.16), -0.1 + f.r() * 0.9); f.line([q, add(q, rot([5 + f.r() * 8, 0], 1 + (f.r() - 0.5)))], 0.9, '#eef2f6', { straight: true, op: 0.7 }); }
  });
  for (const [t, k] of [[t0, 1], [t1, -1]]) { const l = [1.06, 0.55, 0, -0.55, -1.06].map(u => add(P(t, u), mul(norm(sub(E0, S)), 4 * (1 - u * u)))); f.line(l, 7.4, INK); f.line(l, 4.4, mix(steel, '#fff', 0.12)); f.line(l.slice(0, 3).map(q => add(q, [0, -1.2])), 1.5, '#fff', { op: 0.75 }); f.line(l.slice(2).map(q => add(q, [0, 1])), 1.6, dk, { op: 0.9 }); }   // the turned ends
}
function litFace(f, F, col) {
  const c = mix(col, '#ffd9a0', 0.15);
  // one narrow plane down the front of the face, inside its profile, and the cheekbone's edge
  f.flat(F([[0.2, -0.36], [0.285, -0.3], [0.33, -0.15], [0.3, -0.06], [0.35, 0.03], [0.39, 0.1], [0.33, 0.135], [0.312, 0.21], [0.288, 0.285], [0.3, 0.37], [0.275, 0.45, 1], [0.24, 0.41], [0.258, 0.35], [0.25, 0.27], [0.27, 0.19], [0.295, 0.1], [0.27, -0.02], [0.25, -0.08], [0.275, -0.15], [0.235, -0.26]]), c, { op: 0.6 });
  f.flat(F([[0.1, 0.03, 1], [0.18, 0.02], [0.245, 0.07, 1], [0.2, 0.09], [0.14, 0.075]]), c, { op: 0.4 });
}
// a BELT wrapped round the hips: seen a little from above, so it dips in front and climbs to the sides, narrows as it turns
// away, and goes behind the body at the silhouette (cut square there, with no rounded ends and nothing past the hip)
function waistBelt(f, S, col, o = {}) {
  const u0 = o.u0 ?? -0.945, u1 = o.u1 ?? 0.93, um = (u0 + u1) / 2, ur = (u1 - u0) / 2, n = 12, top = [], bot = [];
  const q = u => 1 - Math.pow((u - um) / ur, 2), T = (u, k) => S.at(u, 0.848 + 0.034 * q(u) + k * (0.066 + 0.022 * q(u)));
  for (let i = 0; i <= n; i++) { const u = um - ur * Math.cos(Math.PI * i / n); top.push(T(u, 0)); bot.push(T(u, 1)); }
  const poly = [[...top[0], 1], ...top.slice(1, n), [...top[n], 1], [...bot[n], 1], ...bot.slice(1, n).reverse(), [...bot[0], 1]];
  f.part(poly, { fill: col, shade: 0.3, inkW: 0, inkHeavy: 0, tex: 'mottle' + f.o.seed, texOp: 0.35, castOp: 0.3 });
  clipTo(f, poly, () => {
    plane(f, [T(-0.62, 0.06), T(-0.3, 0.04), T(0.1, 0.05), T(0.1, 0.42), T(-0.3, 0.42), T(-0.62, 0.4)], mix(col, '#ffe2b8', 0.4), 0.4);
    plane(f, [T(0.5, -0.1), T(u1 + 0.05, -0.1), T(u1 + 0.05, 1.1), T(0.42, 1.1)], '#120c0a', 0.42); plane(f, [T(u0 - 0.05, -0.1), T(u0 + 0.1, -0.1), T(u0 + 0.07, 1.1), T(u0 - 0.05, 1.1)], '#120c0a', 0.4);
    f.stitches([-0.7, -0.4, -0.1, 0.2, 0.5, 0.72].map(u => T(u, 0.16)), mix(col, '#e8d0a4', 0.45), 0.8);
    for (const u of [0.02, 0.1, 0.18]) f.flat(ell(T(u, 0.5), 1.5, 1.8, 0, 6), INK);
  });
  f.line(top, 1.7, INK); f.line(bot, 3, INK);
  const B = (x, y) => T(0.39 + x, y), fr = [B(-0.075, -0.12), B(0.075, -0.12), B(0.075, 1.12), B(-0.075, 1.12)];   // an iron-brass buckle with its tongue
  f.part(fr, { fill: '#8c7a52', shade: 0.4, inkW: 1.3, sharp: true }); f.flat([B(-0.04, 0.16), B(0.04, 0.16), B(0.04, 0.84), B(-0.04, 0.84)], mix(col, '#000', 0.45)); f.line([B(-0.055, 0.5), B(0.07, 0.5)], 2.2, '#b7a472', { straight: true });
}
// a CLOSED GRIP on a stock, seen from the back of the hand. TF: the stock's frame (x along it, y across, up is negative);
// x0: where the hand sits; El: the elbow. The glove comes in from the forearm over the near side, four fingers go down side
// by side and under the stock's lower edge (yb), the thumb lies forward along the top edge (yt). One row of knuckles, no more.
function stockGrip(f, TF, x0, yt, yb, WR, El, s, col) {
  const T = (x, y) => TF([[x0 + x * s, y]])[0], ym = (yt + yb) / 2, d = norm(sub(WR, El)), n = [-d[1], d[0]], lt = mix(col, '#ffe0b8', 0.34), dk = mix(col, '#0d0808', 0.5), fo = { fill: col, shade: 0.42, inkW: 1.3, inkHeavy: 2.2, cast: false };
  const a = T(-0.86, yt + 1), b = T(0.62, yt - 1), w = add(WR, mul(d, -s * 1.15)), up = (n[0] * 0 + n[1] * -1) > 0 ? 1 : -1, wu = add(w, mul(n, up * s * 0.46)), wd = add(w, mul(n, -up * s * 0.46));
  // thumb first: along the top, its tip forward
  f.part([T(0.1, yt + 2), T(0.5, yt - 5), T(1.0, yt - 7), T(1.42, yt - 5), T(1.5, yt - 1), T(1.3, yt + 3), T(0.7, yt + 5)], { ...fo, fill: mix(col, '#fff', 0.06) }); f.line([T(0.62, yt - 3), T(1.0, yt - 4.6), T(1.3, yt - 3.6)], 1.4, lt, { op: 0.8 });
  // the fingers, rear to front, each a bent segment from its knuckle to the underside
  for (const [x, k] of [[-0.66, 1], [-0.24, 0], [0.18, 0], [0.6, 1]]) { const p = [T(x - 0.2, ym - 3), T(x, ym - 5 + k), T(x + 0.21, ym - 3), T(x + 0.24, yb - 3), T(x + 0.18, yb + 3 - k), T(x, yb + 4.5 - k), T(x - 0.17, yb + 3 - k), T(x - 0.19, yb - 3)]; f.part(p, fo); plane(f, [T(x - 0.14, ym), T(x + 0.04, ym - 2), T(x + 0.03, yb - 4), T(x - 0.13, yb - 3)], lt, 0.4); }
  // the back of the hand: one plate of leather from the wrist to the knuckles
  const bk = [wu, lerp(wu, b, 0.5), b, T(0.86, ym - 5), T(0.8, ym + 1), T(0.6, ym + 2.5), T(0.39, ym + 0.6), T(0.18, ym + 3), T(-0.03, ym + 1), T(-0.24, ym + 3), T(-0.45, ym + 1), T(-0.66, ym + 2.5), T(-0.9, ym - 0.5), a, wd];
  f.part(bk, { ...fo, inkHeavy: 1.8, tex: 'mottle' + f.o.seed, texOp: 0.4 });
  clipTo(f, bk, () => { plane(f, [lerp(wu, wd, 0.12), lerp(wu, b, 0.8), T(0.5, ym - 6), T(0.0, ym - 7), lerp(wu, wd, 0.5)], lt, 0.42); for (const x of [-0.24, 0.18]) f.line([T(x + 0.2, ym + 1), T(x + 0.13, ym - 6)], 1.2, dk, { op: 0.8 }); });
  // the wrist's strap
  const c = add(w, mul(d, 2)), cf = [add(c, mul(n, up * s * 0.54)), add(add(c, mul(n, up * s * 0.54)), mul(d, 6)), add(add(c, mul(n, -up * s * 0.54)), mul(d, 6)), add(c, mul(n, -up * s * 0.54))]; f.part(cf, { ...fo, fill: mix(col, '#000', 0.2), sharp: true });
}
// a broad HIDE STRAP drawn tight over something: inked both sides, a lit edge and a shaded one. buckle: 0..1 along it
function hideBand(f, pts, w, o = {}) {
  const col = o.col || '#50341f', L = norm(f.o.light); f.line(pts, w + 3.4, INK); f.line(pts, w, col);
  const e = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = norm(sub(b, a)), n = [-d[1], d[0]], k = n[0] * L[0] + n[1] * L[1] > 0 ? 1 : -1; return [add(q, mul(n, k * w * 0.3)), add(q, mul(n, -k * w * 0.32))]; });
  f.line(e.map(q => q[0]), w * 0.28, mix(col, '#ffd8a0', 0.36), { op: 0.75 }); f.line(e.map(q => q[1]), w * 0.3, mix(col, '#0c0608', 0.6), { op: 0.7 });
  if (o.buckle != null) { const i = Math.min(pts.length - 2, Math.floor(o.buckle * (pts.length - 1))), q = lerp(pts[i], pts[i + 1], o.buckle * (pts.length - 1) - i), d = norm(sub(pts[i + 1], pts[i])), n = [-d[1], d[0]], B = (a, x) => add(add(q, mul(d, a)), mul(n, x)), h = w * 0.82;
    f.part([B(-6, -h), B(6, -h), B(6, h), B(-6, h)], { fill: '#8c7a52', shade: 0.4, maxShade: 3, inkW: 1.4, sharp: true, cast: false }); f.flat([B(-3, -h * 0.55), B(3, -h * 0.55), B(3, h * 0.55), B(-3, h * 0.55)], mix(col, '#000', 0.45)); f.line([B(-5, 0), B(5, 0)], 1.8, '#b7a472', { straight: true }); }
}
module.exports = { hideBand, inkedFinger, cupHand, bookHand, waistBelt, stockGrip, rerebrace, paviseBack, hemRings, inkBand, inkMark, rolledSleeve, steady, blade, plane, setSleeve, farShoulder, courseSign, litFace, patch,  skirtForm, drapedSleeve,  bareArm,  bareLimb, doublet, wing, clipTo, soft, fold, wrap, bootLeg, mudUp, footWear, thighCloth, shinCloth, greave, handDrag };
