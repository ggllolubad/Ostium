// A closed hand round a haft, rope or belt, whole (2026-12-23, after the check of all hands): heel, ball of the thumb and thumb grow
// out of the WRIST, never out of a fixed place behind the haft. For figures drawn with fist() of kit_rime2.js whose thumbs stood loose.
//   grasp(f, W, c, ha, s, C, o)
//     W the wrist (the joint), c where the haft passes through the middle of the fist, ha the haft's angle TOWARD THE THUMB'S END,
//     s the breadth of the four fingers, C skin { h, l, b, s, d } as fist() takes it.
//   o.view 'back' (default): the back of the hand to us, fingers go over the haft and away. 'palm': fingertips and thumb come round toward us.
//   o.side 'l' | 'r': which hand it is AS THE PLAYER SEES IT (a foe faces left: near = l, far = r). Says so when ha disagrees.
//   o.flip (default true): the figure is drawn facing right and turned over for the game. A script that draws as shown: false.
//   o.el the elbow (or any point up the forearm): a wrist nearer to the haft than o.near (0.66 s) is moved back toward it.
//   o.lo: how far (in s) the wrist must stand behind the haft at least, 0.28; less for a hand that lies slantwise on it (sabre, club, cane: haft nearly in line with the arm).
//   o.thumb: 'over' (default: across the first finger, ending on the haft) | 'up' (along the haft) | false. o.nails colour | null. o.tuck: how far
//   the fingers close, 1 a tight fist. o.wr: half the wrist's breadth in s. o.over(d, P) marks on the back or the heel. o.lk line scale.
// Returns P(u, v): u along the haft toward the thumb, v from the wrist across it, in s.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, relief, edges, dense, clipDraw } = Q;
const { add, sub, mul, lerp, mix, norm } = E;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const r = []; for (const x of q) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], x) <= 0) r.pop(); r.push(x); } r.pop(); return r; };
  return [...half(p), ...half(p.slice().reverse())];
}
const ring = (c, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * 6.2832) * rx, c[1] + Math.sin(i / n * 6.2832) * ry]);
// a bent finger or thumb as one outline: round ends, a little fuller at the joints
function limb(P, R) {
  const L = [], M = [], n = P.length, nn = i => { const d = norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])); return [-d[1], d[0]]; };
  P.forEach((p, i) => { L.push(add(p, mul(nn(i), R[i]))); M.push(add(p, mul(nn(i), -R[i]))); });
  const e = P[n - 1], d = norm(sub(e, P[n - 2])), m = nn(n - 1), r = R[n - 1], cap = [add(add(e, mul(d, r * 0.62)), mul(m, r * 0.76)), add(e, mul(d, r * 0.98)), add(add(e, mul(d, r * 0.62)), mul(m, -r * 0.76))];
  const a = P[0], d0 = norm(sub(a, P[1])), m0 = nn(0), q = R[0], end = [add(add(a, mul(d0, q * 0.6)), mul(m0, -q * 0.76)), add(a, mul(d0, q * 0.94)), add(add(a, mul(d0, q * 0.6)), mul(m0, q * 0.76))];
  return [...L, ...cap, ...M.reverse(), ...end];
}

// Draw something new in the middle of a finished figure and leave the rest of it exactly as it was: draw() gets its own chance numbers, then
// was() (the drawing it replaces, thrown away) or a count takes from the figure's own as many as before.
function aside(f, draw, was, seed = 11) {
  const r = f.r; let s = (seed * 2654435761 >>> 0) || 1; f.r = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  let out; try { out = draw(); } finally { f.r = r; }
  if (typeof was === 'number') for (let i = 0; i < was; i++) f.r();
  else if (was) { const O = f.out, D = f.defs, M = f.marks, n = f.n, J = f.joints; f.out = []; f.defs = []; f.marks = [{ i: 0, bone: 'root' }]; f.joints = Object.assign({}, J); was(); f.out = O; f.defs = D; f.marks = M; f.n = n; f.joints = J; }
  return out;
}

// grasp in place of a fist(): was = the old call's [W, c, a, s, options]
function regrasp(f, was, W, c, ha, s, C, o = {}) { return aside(f, () => grasp(f, W, c, ha, s, C, o), () => Q.fist(f, was[0], was[1], was[2], was[3], C, was[4] || {}), Math.round(W[0] * 7 + W[1])); }

function grasp(f, W, c, ha, s, C, o = {}) {
  const palm = o.view === 'palm', u = [Math.cos(ha), Math.sin(ha)], k = o.lk || s / 44, sk = Math.sqrt(k), T5 = [C.h, C.l, C.b, C.s, C.d], who = o.name || 'a hand';
  let v = [-u[1], u[0]]; const fore = o.el ? norm(sub(W, o.el)) : norm(sub(c, W)), off = dot(sub(c, W), v) / s;
  if (o.out) { if (dot(o.out, v) < 0) v = mul(v, -1); } else if ((Math.abs(off) > 0.12 ? off : dot(fore, v)) < 0) v = mul(v, -1);   // wrist almost on the haft: the forearm says which way the hand looks
  if (o.side) { const left = (u[0] * v[1] - u[1] * v[0] < 0) !== palm !== (o.flip !== false); if (left !== (o.side === 'l')) console.warn(`grasp: ${who} is a ${left ? 'left' : 'right'} hand, not a ${o.side === 'l' ? 'left' : 'right'} one: turn ha by PI or change the view`); }
  const P = (a, b) => add(c, add(mul(u, a * s), mul(v, b * s))), PP = pts => pts.map(p => { const q = P(p[0], p[1]); return p[2] ? [...q, 1] : q; }), loc = p => { const d = sub(p, c); return [dot(d, u) / s, dot(d, v) / s]; };
  const near = o.near ?? 0.66; let w = loc(W); { const b = o.el ? mul(fore, -1) : norm(sub(W, c)); let n = 0; while ((Math.hypot(w[0], w[1] + 0.12) < near || w[1] > -(o.lo ?? 0.28)) && n++ < 60) w = loc(add(P(w[0], w[1]), mul(b, s * 0.03))); }
  const Lk = x => Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4 * k, hatch: false, cast: false, inkW: 1.3 * sk, inkHeavy: 2.6 * sk, gritOp: 0.2, k: 0.9 }, x);
  const rl = (d, pts, m) => relief(f, d, E.bbox(pts), m, T5, { step: Math.max(1.4, s / 46), soft: s * 0.06, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, s / 10), hw: 1.4 * sk, hl: s / 5, noise: 0.03 });
  const U = [0.375, 0.125, -0.125, -0.36], R = [0.135, 0.142, 0.135, 0.118], tk = o.tuck ?? 1, wr = o.wr || 0.29, nail = o.nails === null ? null : o.nails || mix(C.l, '#c8b898', 0.35);
  const fing = (i, A, r) => { const q = PP(limb(A, r)), d = f.part(q, Lk()); rl(d, q, [{ p: PP(A), r: r.map(x => x * s), h: 1 }, { c: P(...A[1]), rx: r[1] * s * 0.8, ry: r[1] * s * 0.8, h: 0.05 * s, add: true }]); return d; };
  const line = (a, ww, op, col = INK) => f.line(PP(a), ww * sk, col, { op });
  const th = (A, r, face) => { f.flat(PP(limb(A.slice(0, 2), r.slice(0, 2).map(x => x + 0.018))), C.s, { op: 0.9 }); const q = PP(limb(A, r)), d = f.part(q, Lk({ inkW: 0, inkHeavy: 0 })); rl(d, q, [{ p: PP(A), r: r.map(x => x * s), h: 1 }, { c: P(...A[A.length - 2]), rx: r[A.length - 2] * s, ry: r[A.length - 2] * s, h: 0.05 * s, add: true }]);
    const root = P(...A[0]), r0 = (r[0] + (o.rootOpen ?? 0.1)) * s; edges(f, dense(q, 5), p => E.len(sub(p, root)) < r0, 1.3 * sk, 2.6 * sk);
    const e = A[A.length - 1], b = A[A.length - 2], t = norm(sub(e, b)), m = [-t[1], t[0]], re = r[A.length - 1], at = (a, z) => add(add(e, mul(t, a * re)), mul(m, z * re)); for (const z of [-0.12, 0.12]) line([add(add(b, mul(t, z * re)), mul(m, -r[1] * 0.55)), add(b, mul(t, (z + 0.15) * re)), add(add(b, mul(t, z * re)), mul(m, r[1] * 0.55))], 0.9, 0.55);
    if (nail && face) f.part(PP([at(-0.35, -0.5), at(0.4, -0.52), at(0.8, 0), at(0.4, 0.52), at(-0.35, 0.5), at(-0.5, 0)]), Lk({ fill: nail, inkW: 0.8 * sk, inkHeavy: 1.1 * sk, maxShade: 2 })); return d; };
  const wb = add(w, mul(norm(sub(w, [0, -0.2])), 0.5)), bones = [{ p: [P(wb[0], wb[1]), P(w[0], w[1]), P(w[0] * 0.35, Math.min(-0.36, w[1] * 0.5)), P(0, -0.14)], r: [wr * s, wr * s, 0.42 * s, 0.5 * s], h: 0.62 }];
  const wrist = [...ring(w, wr, wr, 14)], openW = p => E.len(sub(p, P(w[0], w[1]))) < (wr + 0.08) * s;
  if (!palm) {
    // fingers over the haft and away, little finger first
    const e = [0.4, 0.47, 0.44, 0.35]; for (let i = 3; i >= 0; i--) { const l = e[i] * tk - R[i]; fing(i, [[U[i] * 0.94, -0.16], [U[i], 0.1], [U[i] + 0.012, l]], [R[i] * 0.96, R[i], R[i] * 0.9]); for (const z of [0.24, 0.29]) line([[U[i] - 0.075, z * tk], [U[i], z * tk + 0.02], [U[i] + 0.075, z * tk]], 0.9, 0.55); }
    if (o.thumb !== false) { const r0 = lerp(w, [0.36, -0.34], 0.72), A = o.thumb === 'up' ? [r0, [0.52, -0.2], [0.76, -0.06], [0.98, 0.0]] : [r0, [0.555, -0.22], [0.635, 0.06], [0.55, 0.3 * tk]]; th(A, [0.16, 0.145, 0.125, 0.1], true); }
    const H = hull([...wrist, ...ring([0.3, -0.24], 0.23, 0.2), ...ring([-0.26, -0.24], 0.22, 0.18), [0.49, -0.1], [-0.47, -0.1]]).filter(p => p[1] < -0.085 || E.len(sub(p, w)) < wr * 1.02).sort((a, b) => 0);
    // knuckles in place of the hull's straight front
    const kn = [[0.5, -0.09], [0.47, 0.03], [0.375, 0.085], [0.255, 0.04], [0.125, 0.105], [0.0, 0.045], [-0.125, 0.09], [-0.245, 0.025], [-0.36, 0.045], [-0.455, -0.01], [-0.48, -0.1]];
    let i0 = 0, g = -1; H.forEach((p, i) => { const q = H[(i + 1) % H.length], l = E.len(sub(p, q)), m = (p[1] + q[1]) / 2; if (m > -0.3 && l > g) { g = l; i0 = i; } }); const open = [...H.slice(i0 + 1), ...H.slice(0, i0 + 1)], K2 = open[0][0] > open[open.length - 1][0] ? kn.slice().reverse() : kn, pl = PP([...open, ...K2]);
    const d = f.part(pl, Lk({ inkW: 0, inkHeavy: 0 })); rl(d, pl, [...bones, ...U.flatMap((x, i) => [{ c: P(x, -0.02), rx: 0.13 * s, ry: 0.12 * s, h: 0.12 * s, add: true }, { p: [P(w[0] + (x - w[0]) * 0.3, w[1] * 0.72), P(x * 0.82, -0.3), P(x, -0.1)], r: [0.035 * s, 0.045 * s, 0.045 * s], h: 0.8, add: true }])]);
    if (o.over) clipDraw(f, d, () => o.over(d, PP)); edges(f, dense(pl, 5), openW, 1.3 * sk, 2.6 * sk);
  } else {
    // the heel of the hand, then the fingers coming round toward us with their tips in the palm, then the ball of the thumb and the thumb over them
    const pl = PP(hull([...wrist, ...ring([0.26, -0.24], 0.24, 0.24), ...ring([-0.26, -0.22], 0.24, 0.22), ...ring([0, -0.04], 0.44, 0.14)])), d = f.part(pl, Lk({ inkW: 0, inkHeavy: 0 })); rl(d, pl, [...bones, { p: [P(wb[0], wb[1]), P(w[0], w[1]), P(-0.26, -0.3)], r: [0.1 * s, 0.12 * s, 0.17 * s], h: 0.6, add: true }]);
    clipDraw(f, d, () => { f.flat(PP([[-0.5, -0.24], [-0.2, -0.36], [0.2, -0.4], [0.5, -0.3], [0.5, 0.2], [-0.5, 0.2]]), C.d, { op: 0.6 }); if (o.over) o.over(d, PP); }); edges(f, dense(pl, 5), openW, 1.3 * sk, 2.6 * sk);
    const e = [-0.13, -0.19, -0.17, -0.09]; for (let i = 3; i >= 0; i--) { const t = e[i] / tk; fing(i, [[U[i] + 0.012, 0.27], [U[i], 0.1], [U[i] - 0.012, t]], [R[i] * 0.98, R[i], R[i] * 0.84]); for (const z of [0.17, 0.215]) line([[U[i] - 0.085, z], [U[i], z + 0.016], [U[i] + 0.085, z]], 0.9, 0.55); line([[U[i] - 0.07, 0.0], [U[i], 0.012], [U[i] + 0.07, 0.0]], 0.8, 0.4);
      if (nail) { const y = t - 0.03; f.part(PP([[U[i] - 0.06, y + 0.085], [U[i] - 0.062, y + 0.01], [U[i] - 0.01, y - 0.045], [U[i] + 0.045, y + 0.01], [U[i] + 0.045, y + 0.085]]), Lk({ fill: nail, inkW: 0.8 * sk, inkHeavy: 1.1 * sk, maxShade: 2 })); } }
    if (o.thumb !== false) { const r0 = lerp(w, [0.3, -0.4], 0.62), A = o.thumb === 'up' ? [r0, [0.42, -0.34], [0.66, -0.2], [0.9, -0.08]] : [r0, [0.42, -0.34], [0.52, -0.04], [0.4, 0.2]]; th(A, [0.2, 0.18, 0.135, 0.108], true); }
  }
  return P;
}
module.exports = { grasp, regrasp, aside, hull, limb };
