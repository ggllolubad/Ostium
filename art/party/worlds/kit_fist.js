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
//   o.auto: with o.side and o.view given, ha may point either way; the thumb goes to the right end.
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
function regrasp(f, was, W, c, ha, s, C, o = {}) { return aside(f, () => grasp(f, W, c, ha, s, C, o), () => Q.fist(f, was[0], was[1], was[2], was[3], C, Object.assign(o.over ? { over: o.over } : {}, was[4])), Math.round(W[0] * 7 + W[1])); }

// a hand for a man of kit_fleet_men / kit_coast2 (hand_n: bar(...)): c the middle of the grip from the wrist, a the bar's angle either way round (the thumb's end is found from o.side and o.view)
function bar(c, a, s, o = {}) { const q = o.old || [c, a, s]; return (f, W, t) => regrasp(f, [W, add(W, q[0]), q[1], q[2], { thumb: o.was ?? true }], W, add(W, c), a, s * (o.k || 0.94), { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ auto: true, lk: s / 44 }, o)); }

function grasp(f, W, c, ha, s, C, o = {}) { const n0 = f.out.length, P = grasp0(f, W, c, ha, s, C, o); ending(f, n0, E.len(sub(c, W)) < 0.45 * s && dot(sub(P.w, W), sub(P.w, c)) > 0 ? P.w : W, c, s, o); return P; }
// how the hand begins. o.mouth [[x, y], [x, y]]: the edge of the cuff it comes out of, on the picture: nothing of the hand shows behind it, a shadow lies in front of it. Otherwise it goes over
// into the bare forearm between the wrist W and o.fade (0.3) s behind it. o.fade: 0 leaves it as drawn. o.back: it stays whole so far (in s) behind W first.
function ending(f, n0, W, c, s, o) {
  const fd = o.fade ?? 0.3; if (!o.mouth && !fd) return; const id = `kf${f.defs.length}_${n0}`, big = `x="${(c[0] - 5 * s).toFixed(0)}" y="${(c[1] - 5 * s).toFixed(0)}" width="${(10 * s).toFixed(0)}" height="${(10 * s).toFixed(0)}"`, fmt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  if (o.mouth) { const [a, b] = o.mouth, d = norm(sub(b, a)), m = lerp(a, b, 0.5); let n = [-d[1], d[0]]; if (dot(sub(c, m), n) < 0) n = mul(n, -1); const L = E.len(sub(b, a)), arc = Array.from({ length: 9 }, (_, i) => add(lerp(a, b, i / 8), mul(n, L * (o.bow ?? 0.12) * (1 - (i / 4 - 1) ** 2)))), far = 5 * s, poly = [add(a, mul(d, -far)), ...arc, add(b, mul(d, far)), add(add(b, mul(d, far)), mul(n, far)), add(add(a, mul(d, -far)), mul(n, far))];
    { const ax = norm(o.el ? sub(W, o.el) : sub(c, W)), sh = arc.flatMap((p, i) => i ? [lerp(arc[i - 1], p, 0.5), p] : [p]).filter(p => Math.abs((p[0] - W[0]) * -ax[1] + (p[1] - W[1]) * ax[0]) < (o.wr || 0.29) * s * 0.86); if (sh.length > 1) f.stroke(sh.map(p => add(p, mul(n, s * 0.05))), s * 0.13, INK, { op: 0.42 }); }   /* no broader than the wrist */ f.defs.push(`<clipPath id="${id}"><path d="M${poly.map(fmt).join('L')}Z"/></clipPath>`); const g = f.out.splice(n0).join('\n'); f.out.push(`<g clip-path="url(#${id})">${g}</g>`); return; }
  const v = norm(o.el ? sub(W, o.el) : sub(c, W)), bk = o.back || 0, p = add(W, mul(v, -(bk + fd) * s)), q = add(W, mul(v, s * (0.02 - bk))), m = mul([-v[1], v[0]], s * (o.arm ?? 0.36)), back = add(W, mul(v, -3 * s)), box = [add(q, m), add(back, m), sub(back, m), sub(q, m)];   // only as broad as the arm: fingers and heel beside it stay whole
  f.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" ${big}><rect ${big} fill="#fff"/><path d="M${box.map(fmt).join('L')}Z" fill="url(#${id}g)"/></mask>`); const g = f.out.splice(n0).join('\n'); f.out.push(`<g mask="url(#${id})">${g}</g>`);
}

function grasp0(f, W, c, ha, s, C, o = {}) {
  if (o.auto) { const u0 = [Math.cos(ha), Math.sin(ha)], g = o.el ? sub(W, o.el) : sub(c, W); let v0 = [-u0[1], u0[0]]; const off = dot(sub(c, W), v0) / s; if ((o.out ? dot(o.out, v0) : Math.abs(off) > 0.12 ? off : dot(g, v0)) < 0) v0 = mul(v0, -1); const left = (u0[0] * v0[1] - u0[1] * v0[0] < 0) !== (o.view === 'palm') !== (o.flip !== false); if (left !== (o.side === 'l')) ha += Math.PI; }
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
  P.w = P(w[0], w[1]); return P;
}
// an open hand seen from the palm: hand() of kit_rime2 (palm: true) with a thumb that grows out of its ball instead of a tube laid on the wrist. Same options.
function openPalm(f, W, ang, L, C, o = {}) { return aside(f, () => { const m0 = f.out.length;
  const part = f.part; let n = 0, cut = -1, H; f.part = function (...a) { if (++n === 6) cut = f.out.length; return part.apply(this, a); }; try { H = Q.hand(f, W, ang, L, C, Object.assign({}, o, { palm: true })); } finally { f.part = part; } if (cut >= 0) f.out.length = cut;
  const sq = Math.abs(o.sq ?? 0.86), [ta, tb] = o.thumb || [-0.75, 0.25], go = (p, l, a) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], t0 = [0.07, -0.045], t1 = go([0.06, -0.08], 0.2, ta), t2 = go(t1, 0.17, ta + tb), t3 = go(t2, 0.12, ta + tb * 2), A = H.F([t0, t1, t2, t3]), k = o.lk || L / 60, sk = Math.sqrt(k), r = [0.112, 0.098, 0.072, 0.054].map(x => x * L * Math.sqrt(sq / 0.86)), q = limb(A, r);
  const d = f.part(q, { fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4 * k, hatch: false, cast: false, inkW: 0, inkHeavy: 0, gritOp: 0.2, k: 0.9 }); relief(f, d, E.bbox(q), [{ p: A, r, h: 1 }, { c: A[2], rx: r[2] * 0.9, ry: r[2] * 0.9, h: r[2] * 0.3, add: true }], [C.h, C.l, C.b, C.s, C.d], { step: Math.max(1.4, L / 100), soft: 4, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, L / 26), hw: 1.3 * sk, hl: L / 14, noise: 0.03 });
  edges(f, dense(q, 4), p => E.len(sub(p, A[0])) < r[0] * 1.25, 1.2 * sk, 2.4 * sk); const e = norm(sub(A[3], A[2])), m = [-e[1], e[0]]; for (const z of [0, 0.25]) f.line([add(add(A[2], mul(e, z * r[2])), mul(m, -r[2] * 0.7)), add(add(A[2], mul(e, z * r[2] + r[2] * 0.12)), [0, 0]), add(add(A[2], mul(e, z * r[2])), mul(m, r[2] * 0.7))], 0.9 * sk, INK, { op: 0.55 });
  if (o.mouth) ending(f, m0, W, A[1], L * 0.5, { mouth: o.mouth, bow: o.bow, wr: 0.3 }); else if (o.fade) ending(f, m0, add(W, [0, 0]), A[1], L, { el: sub(W, [Math.cos(ang), Math.sin(ang)]), fade: o.fade, arm: 0.2 * Math.abs(o.sq ?? 0.86) + 0.03 }); return H; }, () => o.was ? Q.hand(f, ...o.was) : Q.hand(f, W, ang, L, C, o), Math.round(W[0] * 3 + W[1])); }

// an open hand seen from its back: hand() of kit_rime2 with a thumb that comes out from under the wrist's edge. o.fade: how far (in L) its root runs over into a bare arm.
function openBack(f, W, ang, L, C, o = {}) { return aside(f, () => { const m0 = f.out.length, part = f.part, k = o.nails === null ? 2 : 3; let n = 0, cut = -1, H; f.part = function (...a) { if (++n === k) cut = f.out.length; return part.apply(this, a); }; try { H = Q.hand(f, W, ang, L, C, o); } finally { f.part = part; }
  const rest = f.out.splice(cut); f.out.length = m0; const sq = Math.abs(o.sq ?? 0.86), [ta, tb] = o.thumb || [-0.75, 0.25], go = (p, l, a) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], t0 = [0.05, 0], t1 = go([0.05, -0.06], 0.23, ta), t2 = go(t1, 0.17, ta + tb), t3 = go(t2, o.web ? 0.165 : 0.12, ta + tb * 2), A = H.F([t0, t1, t2, t3]), lk = o.lk || L / 60, sk = Math.sqrt(lk), r = [0.1, 0.09, 0.07, 0.052].map(x => x * L * Math.sqrt(sq / 0.86)), q = limb(A, r);
  const look = x => Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4 * lk, hatch: false, cast: false, inkW: 0, inkHeavy: 0, gritOp: 0.2, k: 0.9 }, x), d = f.part(q, look()); relief(f, d, E.bbox(q), [{ p: A, r, h: 1 }, { c: A[2], rx: r[2] * 0.9, ry: r[2] * 0.9, h: r[2] * 0.3, add: true }], [C.h, C.l, C.b, C.s, C.d], { step: Math.max(1.4, L / 100), soft: 4, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, L / 26), hw: 1.3 * sk, hl: L / 14, noise: 0.03 }); edges(f, dense(q, 4), p => E.len(sub(p, A[0])) < r[0] * 1.3, 1.2 * sk, 2.4 * sk);
  if (o.nails !== null) { const e = norm(sub(A[3], A[2])), m = [-e[1], e[0]], at = (a, b) => add(add(A[3], mul(e, a * r[3])), mul(m, b * r[3])), l = o.nailLen ? o.nailLen * L / r[3] : 0; f.part([at(-0.9, -0.6), at(0.5, -0.62), at(1.1 + l, 0), at(0.5, 0.62), at(-0.9, 0.6), at(-1.1, 0)], look({ fill: o.nails || mix(C.l, '#c8b898', 0.4), inkW: 0.8 * sk, inkHeavy: 1.1 * sk, maxShade: 2 })); }
  f.out.push(...rest);
  if (o.web) { // the ball of the thumb and the web to the first finger: one skin with the back of the hand, inked only from the web down and along its outer side
    const g = o.flip ? -1 : 1, Lc = p => { const d = sub(p, W), c = Math.cos(-ang), n = Math.sin(-ang); return [(d[0] * c - d[1] * n) / L, (d[0] * n + d[1] * c) / (L * sq) * g]; }, tE = lerp(t1, t2, 0.6), eO = (t, u0, u1, r) => { const e = norm(sub(u1, u0)); return [t[0] + e[1] * r, t[1] - e[0] * r / Math.max(0.8, sq)]; }, wb = [0.3, -0.2], P1 = [[-0.05, -0.1], [0.05, -0.165], eO(t1, t0, t2, 0.096), eO(tE, t1, t2, 0.082), tE, eO(tE, t1, t2, -0.074), [(tE[0] + wb[0]) / 2 - 0.015, (tE[1] + 0.074 + wb[1]) / 2 + 0.005], wb, [0.27, -0.12], [0.18, -0.07], [0.04, -0.05]], pw = H.F(P1), dw = f.part(pw, look());
    relief(f, dw, E.bbox(pw), [{ p: H.F([[0.0, -0.06], t1, t2]), r: [0.12, 0.1, 0.08].map(x => x * L), h: 0.9 }, { p: H.F([[0.05, 0], [0.4, -0.1]]), r: [0.16 * L, 0.16 * L], h: 0.62 }], [C.h, C.l, C.b, C.s, C.d], { step: Math.max(1.2, L / 100), soft: 5, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, L / 26), hw: 1.3 * sk, hl: L / 14, noise: 0.03 });
    edges(f, dense(pw, 3), p => { const q = Lc(p); const outer = q[1] < -0.15 && q[0] > 0.02 && q[1] < t0[1] + (t1[1] - 0.05 - t0[1]) * Math.min(1, (q[0] - t0[0]) / (t1[0] - t0[0])) - 0.02, web = q[0] > 0.24 && q[1] > tE[1] + 0.05 && q[1] < -0.185; return !(outer || web) || E.len(sub(p, H.F([tE])[0])) < 0.09 * L; }, 1.2 * sk, 2.2 * sk); }
  if (o.fade) ending(f, m0, W, A[1], L, { el: sub(W, [Math.cos(ang), Math.sin(ang)]), fade: o.fade, arm: 0.2 * sq + 0.03 }); return H; }, () => o.was ? Q.hand(f, ...o.was) : Q.hand(f, W, ang, L, C, o), Math.round(W[0] * 3 + W[1])); }

// the sleeve's rolled cuff drawn once more, over the wrist (kit_fleet2's cuff, on the forearm's bone): e its middle, d down the arm, r half its breadth, h its height.
function recuff(f, bone, e, d, r, h, t, o = {}) { aside(f, () => { const b = f.marks[f.marks.length - 1].bone; f.bone(bone); require('./kit_fleet2').cuff(f, e, norm(d), r, h, t, Object.assign({ tex: ['weave', 0.3], pen: 1.15, step: 3 }, o)); f.bone(b); }, 0, Math.round(e[0] + e[1])); }

// the open hand of kit_fleet_men (hand_n: open(...)), its thumb out of the wrist and the wrist running into the arm
const openArm = (a, l = 78, o = {}) => (f, W, t) => { openBack(f, W, a, l, { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ was: [W, a, l, { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ relief: {}, lk: l / 72, sq: 0.8, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.8, 0.3], nails: '#4f4a68' }, o.old)], relief: {}, lk: l / 72, sq: 1.02, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.74, 0.24], web: true, nails: '#4f4a68' }, o)); aside(f, () => require('./kit_foefixD').seam(f, W, [Math.cos(a), Math.sin(a)], l * 0.24, [l * 0.19, l * 0.15, l * 0.135], t, { step: 2.2 }), 0); };

// draw() may move joints: it gets the n chance numbers the old drawing used up (counted once in the old script) and own ones beyond that; afterwards the figure goes on where it did before.
function pin(f, n, draw) { const r = f.r, buf = Array.from({ length: n }, () => r()); let i = 0, s = 2463534242; f.r = () => { if (i < n) return buf[i++]; s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; try { return draw(); } finally { f.r = r; } }

module.exports = { pin, openArm, recuff, openBack, ending, openPalm, grasp, regrasp, bar, aside, hull, limb };
