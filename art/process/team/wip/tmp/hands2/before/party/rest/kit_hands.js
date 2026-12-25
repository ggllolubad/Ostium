// HANDS built in space and then drawn (Cole looks at them: complete, the thumb joined at its root, back or palm plain, the right hand on the right arm, fingers closed round what they hold).
// A palm, four fingers of three joints and a thumb with its own ball stand in a small 3D skeleton; it is turned, seen from the front, sorted by depth, and inked as one form: no line runs where a
// finger grows out of the hand. So a hand cannot come out with a thumb on the wrong side or a finger too many.
//   hand(f, at, o)   at: where the hand's anchor lies on the canvas
//     o.side   'R' the near arm of a figure facing right, 'L' the far one           o.L  wrist to tip of the middle finger (about 0.8 of a head)
//     o.dir    screen angle of the outstretched fingers, degrees (0 right, 90 down)  o.pitch  how far they point out of the picture toward us
//     o.back   where the BACK of the hand looks: 0 at us, 180 away (we see the palm), 90 to the left of the fingers' direction as they run (up, when they point right), -90 the other way
//     o.flex   [knuckle, middle, end joint] in degrees for all fingers, or four such lists from the index finger on; o.spread degrees between fingers
//     o.thumb  { a, t, b1, b2 }: away from the fingers in the plane of the palm, out of that plane to the palm's side, its two bends; or { touch: [x, y, z] | 'index' | 'middle' | 'bar' }: it finds its own way
//     o.bar    radius (in L) of a bar held in the closed fingers; the anchor is then the bar's middle, and o.thing() draws what is held, between the far and the near side of the hand
//     o.anchor 'wrist' (default), 'bar', 'palm', 'pinch', 'knuckles', or [x, y, z] in the hand's own space
//     o.on     [dx, dy, op]: the hand's own soft shadow on what it rests on
//     o.skin, o.glove (true: no nails, thicker), o.inks [index, middle, ring, little, thumb] stains, o.nails
//     o.dry    draws nothing, only gives back
//   gives back { P(x, y, z) a point of its space on the canvas, wrist, bar, axis (screen direction of the bar), tips }
'use strict';
const E = require('../engine'), { add, sub, mul, lerp, mix, ell, norm } = E, INK = '#1a120c', R = Math.PI / 180;
const v3 = { add: (a, b) => a.map((x, i) => x + b[i]), mul: (a, k) => a.map(x => x * k), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(...a), unit: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); } };
const turn3 = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a); return v3.add(v3.add(v3.mul(v, c), v3.mul(v3.cross(k, v), s)), v3.mul(k, v3.dot(k, v) * (1 - c))); };
const MCP = [[0.5, 0.15, 0], [0.525, 0.05, 0.012], [0.5, -0.052, 0.004], [0.45, -0.145, -0.02]], PH = [[0.225, 0.135, 0.1], [0.245, 0.155, 0.105], [0.23, 0.145, 0.1], [0.175, 0.105, 0.09]], RF = [0.054, 0.056, 0.052, 0.045];
const CMC = [0.11, 0.105, -0.045], TH = [0.225, 0.17, 0.125], RT = [0.07, 0.056, 0.05, 0.04];
function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; for (const p of q) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...h(P), ...h(P.slice().reverse())]; }
const inside = (p, q) => { let s = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
const dense = (q, closed, st = 1.6) => { const o = [], n = q.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = q[i], b = q[(i + 1) % n], m = Math.max(1, Math.ceil(E.len(sub(b, a)) / st)); for (let k = 0; k < m; k++) o.push(lerp(a, b, k / m)); } if (!closed) o.push(q[n - 1]); return o; };
const clip = (f, q, draw) => { const i0 = f.out.length; draw(); const b = f.out.splice(i0).join('\n'), id = f.id('hc'); f.defs.push(`<clipPath id="${id}"><path d="${E.smooth(q, true)}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${b}</g>`); };
const FIST = [[66, 98, 62], [70, 98, 62], [74, 96, 60], [80, 92, 58]];
function thumbBy(o, X0) {   // the joints of the thumb
  const base = CMC, go = ({ a, t, b1, b2, to }) => { const d0 = v3.unit([Math.cos(a * R) * Math.cos(t * R), Math.sin(a * R) * Math.cos(t * R), -Math.sin(t * R)]), aim = v3.unit(to || [0.75, -0.55, -0.3]); let k = v3.cross(d0, aim); k = v3.len(k) < 0.05 ? [0, 0, -1] : v3.unit(k); const d1 = turn3(d0, k, b1 * R), d2 = turn3(d1, k, b2 * R), j1 = v3.add(base, v3.mul(d0, TH[0])), j2 = v3.add(j1, v3.mul(d1, TH[1])), j3 = v3.add(j2, v3.mul(d2, TH[2])); return [base, j1, j2, j3]; };
  if (!o.touch) return go(Object.assign({ a: 42, t: 28, b1: 12, b2: 14 }, o));
  let best = null; for (let a = 0; a <= 75; a += 5) for (let t = 0; t <= 80; t += 8) for (const b1 of [0, 15, 30, 45]) for (const b2 of [0, 20, 40, 60]) for (const to of [[0.75, -0.55, -0.3], [0.2, -1, -0.1], [0.9, -0.1, 0.1]]) { const J = go({ a, t, b1, b2, to }), e = v3.len(v3.add(J[3], v3.mul(X0, -1))) + 0.0004 * (Math.abs(a - 35) + Math.abs(t - 40) + b1 + b2); if (!best || e < best.e) best = { e, J }; } return best.J;
}
function hand(f, at, o = {}) {
  const L = o.L || 78, gl = o.glove ? 1.24 : 1, rad = (o.dir || 0) * R, p = (o.pitch || 0) * R, b = (o.back || 0) * R, sg = o.side === 'L' ? -1 : 1;
  // axes on (right, up, toward us): X the fingers, Z the back, Y the thumb's side
  const d = [Math.cos(rad), -Math.sin(rad), 0], n = [Math.sin(rad), Math.cos(rad), 0], X = v3.add(v3.mul(d, Math.cos(p)), [0, 0, Math.sin(p)]), tw = v3.add(v3.mul(d, -Math.sin(p)), [0, 0, Math.cos(p)]), Z = v3.add(v3.mul(tw, Math.cos(b)), v3.mul(n, Math.sin(b))), Y = v3.mul(v3.cross(Z, X), sg);
  const W = q => v3.add(v3.add(v3.mul(X, q[0]), v3.mul(Y, q[1])), v3.mul(Z, q[2]));
  const flex = (Array.isArray((o.flex || [])[0]) ? o.flex : Array(4).fill(o.flex || (o.bar != null ? null : [14, 20, 12]))).map((q, i) => q || FIST[i]), sp = (o.spread ?? 4) * R;
  const F = MCP.map((m, i) => { let a = 0, q = m; const J = [m], ab = (1.5 - i) * sp; for (let k = 0; k < 3; k++) { a += flex[i][k] * R; const u = [Math.cos(a), 0, -Math.sin(a)], w = [u[0] * Math.cos(ab), u[0] * Math.sin(ab), u[2]]; q = v3.add(q, v3.mul(w, PH[i][k])); J.push(q); } return J; });
  const mid = F[1], barC = o.bar != null ? [(mid[0][0] + mid[1][0] + mid[2][0] + mid[3][0]) / 4 - 0.035, 0, (mid[0][2] + mid[1][2] + mid[2][2] + mid[3][2]) / 4] : null;
  const th = o.thumb || (o.bar != null ? { touch: 'bar' } : {}), aim = th.touch === 'bar' ? v3.add(F[1][2], [0, 0.02, -0.075]) : th.touch === 'index' ? v3.add(F[0][3], [-0.02, 0.01, -0.06]) : th.touch === 'middle' ? v3.add(F[1][3], [-0.02, 0.02, -0.06]) : th.touch;
  const T = thumbBy(th, aim);
  const an = Array.isArray(o.anchor) ? o.anchor : { bar: barC, palm: [0.3, 0, -0.07], knuckles: [0.5, 0, 0.05], pinch: v3.mul(v3.add(T[3], F[0][3]), 0.5), wrist: [0, 0, 0] }[o.anchor || (o.bar != null ? 'bar' : 'wrist')] || [0, 0, 0], A0 = W(an);
  const P = q => { const w = W(q); return [at[0] + (w[0] - A0[0]) * L, at[1] - (w[1] - A0[1]) * L]; }, D = q => W(q)[2];
  const bx = barC || [0.4, 0, 0], ax = sub(P([bx[0], 0.3, bx[2]]), P([bx[0], -0.3, bx[2]])), res = { P, D, wrist: P([0, 0, 0]), bar: barC && P(barC), axis: Math.atan2(ax[1], ax[0]) / R, tips: [...F.map(J => P(J[3])), P(T[3])], pinch: P(v3.mul(v3.add(T[3], F[0][3]), 0.5)) };
  if (o.dry) return res;   // only where everything will be
  const skin = o.skin || '#c79a78', dk = mix(skin, '#24140f', 0.55), lt = mix(skin, '#fff3d8', 0.5), S = [];
  // a tube through joints, its two sides and tip; cut in two where the finger doubles back on itself in our view
  const tube = (J, r, root, meta) => { const Q = J.map(P), parts = []; let s = 0; for (let i = 1; i < J.length - 1; i++) { const a = norm(sub(Q[i], Q[i - 1])), c = norm(sub(Q[i + 1], Q[i])), la = E.len(sub(Q[i], Q[i - 1])), lc = E.len(sub(Q[i + 1], Q[i])); if (a[0] * c[0] + a[1] * c[1] < 0.12 && la > 3 && lc > 3) { parts.push([s, i]); s = i; } } parts.push([s, J.length - 1]);
    for (const [i0, i1] of parts) { const q = Q.slice(i0, i1 + 1), w = r.slice(i0, i1 + 1).map(x => x * L * gl), C = []; for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5; C.push([lerp(q[i], q[i + 1], t), w[i] + (w[i + 1] - w[i]) * t - (o.glove ? 0 : Math.sin(Math.PI * t) * w[i] * 0.07)]); } C.push([q[q.length - 1], w[w.length - 1]]);
      const pts = []; for (const [c, z] of C) for (let k = 0; k < 14; k++) pts.push(add(c, [Math.cos(k * Math.PI / 7) * z, Math.sin(k * Math.PI / 7) * z])); let poly;
      const dir = i => norm(sub(q[Math.min(q.length - 1, i + 1)], q[Math.max(0, i - 1)])), long = E.len(sub(q[0], q[q.length - 1])) > w[0] * 1.1;
      if (!long) poly = hull(pts); else { const A = [], B = [], tot = C.length - 1; C.forEach(([c, z], i) => { const e = norm(sub(C[Math.min(tot, i + 1)][0], C[Math.max(0, i - 1)][0])), m = [-e[1], e[0]]; A.push(add(c, mul(m, z))); B.push(add(c, mul(m, -z))); }); const e = dir(q.length - 1), e0 = dir(0), z1 = w[w.length - 1], z0 = w[0], c1 = q[q.length - 1], c0 = q[0], cap = (c, e, z) => [0.35, 0.5, 0.65].map(t => { const g = Math.PI * t, m = [-e[1], e[0]]; return add(c, add(mul(m, Math.cos(g) * z), mul(e, Math.sin(g) * z))); }); poly = [...A, ...cap(c1, e, z1), ...B.reverse(), ...cap(c0, mul(e0, -1), z0)]; }
      S.push(Object.assign({ poly, z: J.slice(i0, i1 + 1).reduce((s_, x) => s_ + D(x), 0) / (i1 - i0 + 1), J: J.slice(i0, i1 + 1), r: r.slice(i0, i1 + 1), root: i0 === 0 ? root : null, joint0: i0 ? Q[i0] : null, i0, last: i1 === J.length - 1 }, meta)); } };
  F.forEach((J, i) => tube(J, [RF[i] * 1.08, RF[i], RF[i] * 0.93, RF[i] * 0.78], J[0], { kind: 'finger', i }));
  const discs = l => { const r = []; for (const [q, z] of l) { const c = P(q); for (let k = 0; k < 18; k++) r.push(add(c, [Math.cos(k * Math.PI / 9) * z * L * gl, Math.sin(k * Math.PI / 9) * z * L * gl])); } return hull(r); };
  const pl = discs([[[-0.1, 0.055, 0], 0.062], [[-0.1, -0.055, 0], 0.062], [[0.02, 0.07, -0.01], 0.068], [[0.02, -0.07, -0.01], 0.068], [[0.17, -0.12, -0.04], 0.072], [[0.16, 0.09, -0.05], 0.075], ...MCP.map((m, i) => [v3.add(m, [-0.012, 0, 0]), RF[i] * 1.12])]);
  S.push({ kind: 'palm', poly: pl, z: D([0.28, 0, -0.01]) });
  const ball = discs([[T[0], RT[0] * 1.05], [T[1], RT[1] * 1.08], [[0.3, 0.115, -0.02], 0.045]]); S.push({ kind: 'ball', poly: ball, z: (D(T[0]) + D(T[1])) / 2 + (D(T[1]) > D([0.28, 0, 0]) ? 0.04 : -0.04) });
  tube(T.slice(1), [RT[1], RT[2], RT[3]], T[1], { kind: 'thumb', i: 4 });
  // far to near; a finger joined to the palm is drawn before it when the back is toward us, after it when the palm is
  const pal = S.find(s => s.kind === 'palm'); for (const s of S) if (s.kind === 'finger' && s.i0 === 0) s.z = pal.z + (Z[2] >= -0.05 ? -0.002 : 0.002) + (s.z - pal.z) * 0.02; S.sort((a, c) => a.z - c.z);
  const zBar = o.bar != null ? D(barC) : o.zThing ?? null; let done = o.thing == null;
  if (o.on) { const [dx, dy, op] = o.on, id = f.id('hs'); f.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>`); f.raw(`<g filter="url(#${id})" opacity="${op || 0.5}">${S.map(s => `<path d="${E.smooth(s.poly.map(q => add(q, [dx, dy])), true)}" fill="#120a07"/>`).join('')}</g>`); }
  for (const s of S) {
    if (!done && zBar != null && s.z > zBar) { o.thing(); done = true; }
    const far = s.kind === 'finger' && s.i > 1 ? 0.07 : 0, col = mix(skin, '#24140f', far), size = s.kind === 'palm' ? 9 : 4.2, q = s.poly;
    f.part(q, { fill: col, shade: 0.42, maxShade: size, inkW: 0, inkHeavy: 0, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.32, shadow: o.shadow, hatch: s.kind === 'palm' });
    clip(f, q, () => detail(s));
    // ink, but not where one part grows out of another
    const Dn = dense(q, true), others = S.filter(z => z !== s && (s.kind === 'palm' ? (z.kind === 'ball' || (z.kind === 'finger' && z.i0 === 0)) : s.kind === 'ball' ? (z.kind === 'palm' || z.kind === 'thumb') : false)).map(z => z.poly), wr = P([-0.1, 0, 0]), wd = norm(sub(P([0.1, 0, 0]), wr)), rc = s.root && P(s.root), rr = s.root ? L * gl * (s.kind === 'thumb' ? 0.075 : 0.068) : 0, rd = s.J && norm(sub(P(s.J[1]), P(s.J[0])));
    const keep = c => { if (others.some(z => inside(c, z))) return false; if (s.kind === 'palm' || s.kind === 'ball') { const e = sub(c, wr); if (e[0] * wd[0] + e[1] * wd[1] < L * 0.03) return false; } if (rc) { const e = sub(c, rc); if (e[0] * rd[0] + e[1] * rd[1] < rr * 0.35 && (inside(c, pal.poly) || inside(c, ball) || E.len(e) < rr * 1.1)) return false; } return true; };
    const ar = q.reduce((a, c, i) => { const m = q[(i + 1) % q.length]; return a + c[0] * m[1] - m[0] * c[1]; }, 0) > 0 ? 1 : -1; let run = [], hv = null; const flush = () => { if (run.length > 1) f.line(run, hv ? 2.5 : 1.45, INK, { straight: true }); run = run.length ? [run[run.length - 1]] : []; };
    for (let i = 0; i <= Dn.length; i++) { const c = Dn[i % Dn.length], m = Dn[(i + 1) % Dn.length], e = norm(sub(m, c)), nn = [e[1] * ar, -e[0] * ar], h = nn[0] * f.L[0] + nn[1] * f.L[1] < -0.15; if (!keep(c)) { flush(); run = []; continue; } if (hv !== null && h !== hv) flush(); hv = h; run.push(c); } flush();
  }
  if (!done) o.thing();
  // skin runs on from the arm into the hand: the step at the wrist is melted
  if (!o.glove && o.seam !== false) { const id = f.id('hw'), w0 = P([-0.035, 0, 0]), an = Math.atan2(...sub(P([0.1, 0, 0]), P([-0.1, 0, 0])).reverse()), half = Math.max(4, E.len(sub(P([0, 0.1, 0]), P([0, -0.1, 0]))) / 2); f.defs.push(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${(L * 0.034).toFixed(1)}"/></filter>`); f.raw(`<path d="${E.smooth(ell(w0, L * 0.1, half * 0.52, an, 14), true)}" fill="${mix(skin, '#24140f', 0.06)}" opacity="0.85" filter="url(#${id})"/>`); }
  function detail(s) {
    const seen = D([0, 0, 1]);   // how much of the back we see
    if (s.kind === 'palm') {
      if (seen > 0.12) { f.flat([[0.05, 0.02, 0.06], [0.2, 0.1, 0.06], [0.42, 0.13, 0.06], [0.46, 0.02, 0.06], [0.3, -0.03, 0.06]].map(P), lt, { op: 0.26 }); if (!o.glove) { MCP.forEach(m => { f.line([[0.12, m[1] * 0.45, 0.06], [0.3, m[1] * 0.8, 0.06], [m[0] - 0.05, m[1], 0.06]].map(P), 1, dk, { op: 0.42 }); f.stroke([v3.add(m, [-0.035, -0.036, 0.05]), v3.add(m, [0.012, 0, 0.056]), v3.add(m, [-0.035, 0.036, 0.05])].map(P), 1.7, dk, { op: 0.6 }); }); } else { for (const y of [0.1, 0, -0.1]) f.line([[0.16, y * 0.8, 0.07], [0.42, y * 1.05, 0.07]].map(P), 1.1, INK, { op: 0.5 }); f.stroke([[0.03, 0.09, 0.05], [0.06, 0, 0.07], [0.03, -0.09, 0.05]].map(P), 2, INK, { op: 0.55 }); f.line([[0.44, 0.15, 0.06], [0.46, 0, 0.07], [0.4, -0.14, 0.04]].map(P), 1.2, INK, { op: 0.45 }); } }
      if (seen < -0.12) { f.flat([[0.14, 0.02, -0.06], [0.3, 0.08, -0.06], [0.4, 0, -0.06], [0.3, -0.08, -0.06]].map(P), dk, { op: 0.2 }); f.line([[0.43, 0.14, -0.06], [0.38, 0.02, -0.06], [0.36, -0.12, -0.06]].map(P), 1.2, dk, { op: 0.75 }); if (!o.glove) f.line([[0.4, 0.16, -0.06], [0.33, 0.06, -0.06], [0.24, -0.02, -0.06], [0.2, -0.1, -0.06]].map(P), 1.1, dk, { op: 0.6 }); f.stroke([[0.38, 0.14, -0.06], [0.24, 0.05, -0.07], [0.08, 0.03, -0.06]].map(P), 2, dk, { op: 0.65 }); }
      return; }
    if (s.kind === 'ball') { f.flat(ell(P(lerp3(T[0], T[1], 0.55)), L * 0.05, L * 0.035, Math.atan2(P(T[1])[1] - P(T[0])[1], P(T[1])[0] - P(T[0])[0]), 12), lt, { op: 0.3 }); return; }
    if (o.inks && o.inks[s.i]) { const c = mix(mix(o.inks[s.i], skin, 0.1), INK, 0.2), J = s.J, off = s.i0; for (let i = 0; i < J.length - 1; i++) { const g = i + off, op = g === 0 ? 0 : g === 1 ? 0.45 : 0.8; if (!op) continue; const a = P(J[i]), z = P(J[i + 1]), r = s.r[i] * L * 1.7, e = norm(sub(z, a)), m = [-e[1], e[0]], a2 = lerp(a, z, g === 1 ? 0.25 : 0); f.flat([add(a2, mul(m, r)), add(a2, mul(e, 2)), add(a2, mul(m, -r)), add(add(z, mul(e, r)), mul(m, -r)), add(add(z, mul(e, r)), mul(m, r))], c, { op, k: 0.5 }); } }
    // light along the finger, creases over the joints, the nail
    const Q = s.J.map(P), n = Q.length, d0 = norm(sub(Q[n - 1], Q[0])), m0 = [-d0[1], d0[0]], sg2 = m0[0] * f.L[0] + m0[1] * f.L[1] > 0 ? 1 : -1; if (E.len(sub(Q[n - 1], Q[0])) > 5) f.line(Q.map((c, i) => add(c, mul(m0, sg2 * s.r[i] * L * 0.45))), 1.9, '#fff0d8', { op: 0.3 });
    for (let i = 0; i < n; i++) { if ((i === 0 && !s.joint0) || (i === n - 1 && s.last)) continue; const e = norm(sub(Q[Math.min(n - 1, i + 1)], Q[Math.max(0, i - 1)])), m = [-e[1], e[0]], w = s.r[i] * L * gl; for (const z of o.glove ? [0] : [-1, 1]) f.line([add(add(Q[i], mul(m, w * (o.glove ? 0.2 : 0.6))), mul(e, z)), add(Q[i], mul(e, z * 1.5)), add(add(Q[i], mul(m, -w * (o.glove ? 0.75 : 0.6))), mul(e, z))], o.glove ? 1.1 : 0.9, o.glove ? INK : dk, { op: o.glove ? 0.42 : 0.6 }); }
    if (s.last && !o.glove && o.nails !== false) { const a = s.J[s.J.length - 2], z = s.J[s.J.length - 1], u = v3.unit(v3.add(z, v3.mul(a, -1))), g0 = s.kind === 'thumb' ? [-0.1, 0.5, 0.6] : [-u[2] * -1 * -1, 0, 0]; let dn;
      if (s.kind === 'thumb') dn = v3.unit(v3.add(g0, v3.mul(u, -v3.dot(g0, u)))); else dn = v3.unit([-u[2], 0, Math.hypot(u[0], u[1]) * Math.sign(u[0] || 1)]);   // the finger's own back
      const w = v3.unit(v3.cross(dn, u));
      if (D(dn) > 0.1) { const r = s.r[s.r.length - 1], c = v3.add(v3.add(z, v3.mul(u, -r * 0.1)), v3.mul(dn, r * 0.72)), N = []; for (let k = 0; k < 12; k++) { const g = k * Math.PI / 6; N.push(P(v3.add(c, v3.add(v3.mul(u, Math.cos(g) * r * 0.75), v3.mul(w, Math.sin(g) * r * 0.62))))); } f.flat(N, mix(mix((o.inks && o.inks[s.i]) || skin, '#2a1c14', 0.12), '#ecdcc4', 0.45), { stroke: dk, sw: 0.7 }); } }
  }
  return res;
}
const lerp3 = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// a hand whose WRIST is at W, closed on something: held(f, W, o, draw) works out where the bar comes to lie and calls draw(middle, axis in degrees) between the far and the near side of the hand
function held(f, W, o, draw) { const h = hand(f, W, Object.assign({ anchor: 'wrist' }, o, { dry: true })); hand(f, W, Object.assign({ anchor: 'wrist' }, o, { thing: draw && (() => draw(h.bar || h.pinch, h.axis)) })); return h; }
module.exports = { hand, held, inside, hull, FIST };
