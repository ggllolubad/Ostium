// Shared drawing for the Hexweaver and her paths (redraw of 2026-12-22, art/process/GRADING.md): one anatomy for her
// arms, legs and skirts, so a sleeve, a bandage or a cord is always placed from the limb it is on (ART_METHOD rules 1, 7).
//   arm()    the geometry of an arm from shoulder, elbow and wrist: a rounded deltoid, the step where it inserts, biceps
//            and triceps, a bony elbow, a forearm thickest just below it, a thin wrist. up(t, v) and fo(t, v) give points
//            on it: t along the bone, v across it (1 the elbow's side, -1 the crook's side).
//   shank()  a bare lower leg and foot in one outline: calf, ankle bones, heel, arch and separate toes.
//   skirt()  a skirt with her two bent legs under it: stretched over the forward thigh, breaking at the knee and falling
//            plumb from it, sinking between the legs, lying on the back leg.
'use strict';
const K = require('../kit');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell, Fig } = E;
const { split, side } = require('../dirAC');
const norm = E.norm;

function clipDraw(f, d, draw) {
  const i0 = f.out.length, r = draw(), body = f.out.splice(i0).join('\n'), id = f.id('hx');
  f.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
  return r;
}
const P0 = (pts, k = 1) => E.smooth(pts, true, k);
// a soft-edged tone (no ink, no hard band); always used inside a clip
const soft = (f, pts, col, op) => f.raw(`<path d="${P0(pts)}" fill="${col}" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
const table = q => t => { if (t <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (t <= q[i][0]) { const u = (t - q[i - 1][0]) / (q[i][0] - q[i - 1][0]), s = u * u * (3 - 2 * u); return q[i - 1][1] + (q[i][1] - q[i - 1][1]) * s; } return q[q.length - 1][1]; };

function arm(S, El, W, w = 19) {
  const d1 = norm(sub(El, S)), d2 = norm(sub(W, El));
  let n1 = [-d1[1], d1[0]]; if (n1[0] * d2[0] + n1[1] * d2[1] > 0) n1 = mul(n1, -1);       // out of the elbow's side
  let n2 = [-d2[1], d2[0]]; if (n2[0] * d1[0] + n2[1] * d1[1] < 0) n2 = mul(n2, -1);
  const uo = table([[-0.1, 0.8], [0.12, 1.1], [0.26, 1.12], [0.42, 0.88], [0.66, 0.96], [0.9, 0.84], [1, 0.84]]), ui = table([[-0.1, 0.8], [0.15, 0.98], [0.36, 0.92], [0.6, 1.02], [0.86, 0.82], [1, 0.82]]);
  const fo = table([[0, 0.86], [0.2, 0.94], [0.45, 0.8], [0.8, 0.56], [1, 0.54]]), fi = table([[0, 0.86], [0.24, 1.1], [0.5, 0.88], [0.8, 0.58], [1, 0.54]]);
  const up = (t, v, k = 1) => add(lerp(S, El, t), mul(n1, v * k * w * (v >= 0 ? uo(t) : ui(t))));
  const lo = (t, v, k = 1) => add(lerp(El, W, t), mul(n2, v * k * w * (v >= 0 ? fo(t) : fi(t))));
  const b = norm(add(n1, n2)), tip = add(El, mul(b, w * 1.06)), crook = add(El, mul(b, -w * 0.78));
  const outline = [up(-0.1, 0.5), up(0, 1), up(0.12, 1), up(0.26, 1), up(0.42, 1), up(0.66, 1), up(0.86, 1), add(tip, add(mul(d1, -5), mul(n1, 1))), add(tip, add(mul(d2, 5), mul(n2, 1))), lo(0.16, 1), lo(0.34, 1), lo(0.6, 1), lo(0.86, 1), lo(1, 1),
    lo(1, -1), lo(0.86, -1), lo(0.6, -1), lo(0.38, -1), lo(0.22, -1), crook, up(0.84, -1), up(0.6, -1), up(0.36, -1), up(0.12, -1), up(-0.1, -0.5)];
  const cut = norm(add(d1, d2));
  return { S, El, W, w, d1, d2, n1, n2, up, fo: lo, tip, crook, outline, cutU: side(El, mul(cut, -1), w * 0.86), cutF: side(El, cut, w * 0.86) };
}
// the bare arm, modelled: which = 'u', 'f' or both, so a garment can go between them
function drawArm(f, A, bones, look, which = 'uf') {
  const L = norm(f.o.light), dk = mix(look.fill, '#3a1e22', 0.62), lt = mix(look.fill, '#fff3d8', 0.5);
  const draw = () => {
    f.part(A.outline, Object.assign({}, look, { shade: 0.16, maxShade: 6, k: 0.9 }));
    clipDraw(f, P0(A.outline, 0.9), () => {
      const su = A.n1[0] * L[0] + A.n1[1] * L[1] > 0 ? 1 : -1, sf = A.n2[0] * L[0] + A.n2[1] * L[1] > 0 ? 1 : -1;
      // the third turned from the light, then the crest that takes it
      soft(f, [A.up(-0.1, -su * 0.2), A.up(0.3, -su * 0.42), A.up(0.6, -su * 0.22), A.up(1, -su * 0.4), A.up(1, -su * 1.5), A.up(-0.1, -su * 1.5)], dk, 0.6);
      soft(f, [A.fo(0.02, -sf * 0.4), A.fo(0.3, -sf * 0.16), A.fo(0.65, -sf * 0.3), A.fo(1.05, -sf * 0.2), A.fo(1.05, -sf * 1.6), A.fo(0.02, -sf * 1.6)], dk, 0.62);
      soft(f, [A.up(0.05, su * 0.9), A.up(0.24, su * 0.5), A.up(0.4, su * 0.8)], lt, 0.55); soft(f, [A.up(0.5, su * 0.9), A.up(0.68, su * 0.5), A.up(0.84, su * 0.85)], lt, 0.4);
      soft(f, [A.fo(0.06, sf * 0.85), A.fo(0.24, sf * 0.42), A.fo(0.5, sf * 0.5), A.fo(0.95, sf * 0.8), A.fo(0.5, sf * 0.95)], lt, 0.55);
      // elbow: the bone's cap and its two creases; the crook's fold; the long tendon and a vein
      soft(f, ell(add(A.tip, mul(norm(sub(A.El, A.tip)), 7)), 6, 5, 0, 8), lt, 0.5);
      f.line([add(A.tip, add(mul(A.d1, -11), mul(A.n1, -5))), add(A.tip, mul(norm(sub(A.El, A.tip)), 11)), add(A.tip, add(mul(A.d2, 12), mul(A.n2, -5)))], 1.1, INK, { op: 0.5 });
      f.line([add(A.crook, mul(A.d1, -4)), lerp(A.crook, A.El, 0.5)], 1.2, INK, { op: 0.6 }); f.line([add(A.crook, mul(A.d2, 7)), lerp(A.crook, A.fo(0.16, 0.1), 0.6)], 0.9, INK, { op: 0.45 });
      f.line([A.fo(0.3, -0.35), A.fo(0.55, -0.2), A.fo(0.97, -0.3)], 1, dk, { op: 0.75 }); f.line([A.fo(0.42, 0.25), A.fo(0.62, 0.05), A.fo(0.76, 0.3), A.fo(0.95, 0.2)], 1, '#5a6272', { op: 0.4 });
      for (const t of [0.9, 0.95]) f.line([A.fo(t, -0.8), A.fo(t + 0.012, 0), A.fo(t, 0.8)], 0.8, INK, { op: 0.4 });
    });
  };
  if (which === 'uf') split(f, draw, [[bones[0], A.cutU], [bones[1], A.cutF]]);
  else split(f, draw, [which === 'u' ? [bones[0], A.cutU] : [bones[1], A.cutF]]);
}
// a sleeve on the upper arm from the shoulder down to t1, looser than the arm, its folds pulled round it. o.k: looseness;
// o.hem: 'rag' | 'roll' ; o.head: how far the sleeve head rises over the joint
function sleeve(f, A, t1, look, o = {}) {
  const k = o.k ?? 1.2, hd = o.head ?? 0.16, sag = o.sag ?? [0, 0];
  const e = []; const n = o.hem === 'rag' ? 7 : 4;
  for (let i = 0; i <= n; i++) { const v = 1 - 2 * i / n; e.push(o.hem === 'rag' ? [...add(A.up(t1 + (i % 2 ? 0.075 : -0.015) * (0.7 + f.r() * 0.8) + 0.03 * (1 - v * v), v, k * (o.flare ?? 1.05)), mul(sag, 1)), 1] : add(A.up(t1 + 0.035 * (1 - v * v), v, k * (o.flare ?? 1.05)), sag)); }
  const L = norm(f.o.light), su = A.n1[0] * L[0] + A.n1[1] * L[1] > 0 ? 1 : -1, pts = [A.up(-hd * 1.1, 0.05, k), A.up(-hd * 0.75, 0.62, k), A.up(0.02, 1, k * 0.99), A.up(0.2, 1, k * 1.02), A.up(0.34, 1, k * 1.02), A.up(0.4, 1, k * 1.0), A.up(0.4 + (t1 - 0.4) * 0.6, 1, k * 1.06), ...e, A.up(0.4 + (t1 - 0.4) * 0.5, -1, k * 1.0), A.up(0.24, -1, k * 1.04), A.up(0.02, -1, k), A.up(-hd * 0.75, -0.6, k)];
  f.part(pts, Object.assign({}, look, { maxShade: 8 }));
  const dk = mix(look.fill, '#0c0a10', 0.7), lt = look.lit || mix(look.fill, '#fff3d8', 0.34);
  clipDraw(f, P0(pts), () => {
    soft(f, [A.up(-hd, -su * 0.3, k), A.up(0.3, -su * 0.42, k), A.up(t1 + 0.1, -su * 0.2, k), A.up(t1 + 0.1, -su * 1.6, k), A.up(-hd, -su * 1.6, k)], dk, 0.62);
    soft(f, [A.up(-0.02, su * 0.85, k), A.up(0.2, su * 0.42, k), A.up(0.38, su * 0.8, k)], lt, 0.5);
    // folds: round the arm at the armhole, a drag from the shoulder, bunching above the hem
    for (const [a, b, c, w] of o.folds || [[[0.02, 0.8], [0.1, 0.1], [0.05, -0.7], 2.6], [[0.3, 0.95], [0.42, 0.25], [0.4, -0.35], 3], [[0.36, -0.95], [0.46, -0.4], [0.62, 0.1], 2.6], [[t1 - 0.16, 0.95], [t1 - 0.07, 0.3], [t1 - 0.1, -0.3], 3], [[t1 - 0.05, -0.9], [t1 - 0.02, -0.3], [t1 - 0.05, 0.3], 2.2]]) {
      const q = [a, b, c].map(v => A.up(v[0], v[1], k)); fold(f, q, w * 1.9, look.fill, { even: 1, core: 1.2, lit: lt });
    }
  });
  if (o.hem === 'roll') { // turned back on itself: a thick band round the arm
    const a = v => add(A.up(t1 - 0.06 + 0.035 * (1 - v * v), v, k * 1.12), sag), b = v => add(A.up(t1 + 0.07 + 0.04 * (1 - v * v), v, k * 1.1), sag), vs = [1, 0.5, 0, -0.5, -1];
    const band = [...vs.map(a), ...vs.slice().reverse().map(b)];
    f.part(band, Object.assign({}, look, { fill: mix(look.fill, '#fff3d8', 0.1), maxShade: 5, inkW: 1.2, inkHeavy: 2.2, cast: false })); f.line(vs.map(v => lerp(a(v), b(v), 0.28)), 1.1, lt, { op: 0.7 }); f.line([lerp(a(0.6), b(0.6), 0.1), lerp(a(0.45), b(0.45), 0.9)], 1, dk, { op: 0.7 }); f.line([lerp(a(-0.4), b(-0.4), 0.2), lerp(a(-0.5), b(-0.5), 0.8)], 1, dk, { op: 0.6 });
  } else if (o.hem === 'rag') for (let i = 0; i < 4; i++) { const p = e[1 + i * 2 > n ? n : 1 + i * 2]; f.line([[p[0], p[1]], add([p[0], p[1]], [f.r() * 3 - 1.5, 5 + f.r() * 6])], 0.9, mix(look.fill, '#fff', 0.15), { op: 0.9 }); } // loose threads
  return pts;
}
// a band wound round a limb: edges at t0 and t1 (outer side) slanting by dt to the other side, bowed by the limb's round
function turn(P, t0, t1, dt, k = 1.06, bow = 0.05) {
  const vs = [1, 0.6, 0.15, -0.3, -0.7, -1], c = (t, v) => P(t + dt * (1 - v) / 2 + bow * (1 - v * v), v, k);
  return { a: vs.map(v => c(t0, v)), b: vs.map(v => c(t1, v)), pts: [...vs.map(v => c(t0, v)), ...vs.slice().reverse().map(v => c(t1, v))] };
}
function cordRound(f, P, t, dt, col = '#8a7a5a', w = 2.4, k = 1.05) {
  const c = turn(P, t, t, dt, k).a; f.line(c, w + 1.9, INK); f.line(c, w, col); f.line(c.slice(1, 5).map(q => add(q, [-0.4, -0.7])), 0.8, mix(col, '#fff', 0.45), { op: 0.7, dash: '2 2.4' });
}

// the lower leg and foot. outer: true shows the little-toe side (her near, right leg); false the arch and the big toe.
function shank(f, Kn, A, wt, bones, look, o = {}) {
  const gy = f.o.groundY, d = norm(sub(A, Kn)), n = [-d[1], d[0]], fr = n[0] > 0 ? n : mul(n, -1), L = norm(f.o.light);   // fr: toward the shin
  const at = (t, v) => add(lerp(Kn, A, t), mul(fr, v)), h = wt / 2, ax = A[0], ay = A[1], X = (x, y) => [ax + x, y];
  const Q = [at(0, h), at(0.2, h * 1.0), at(0.45, h * 0.82), at(0.75, 11.5), X(10.5, ay - 1), X(13, ay + 9), X(21, ay + 18), X(35, gy - 19), X(50, gy - 13), X(59, gy - 9), X(62, gy - 3), X(58, gy, 1), X(44, gy),
    ...(o.outer ? [X(26, gy - 1), X(8, gy - 1)] : [X(32, gy - 4), X(18, gy - 7), X(5, gy - 2)]), X(-8, gy), X(-19, gy - 2), X(-22.5, gy - 10), X(-20, gy - 21), X(-13.5, ay + 12), X(-10.5, ay), at(0.8, -10), at(0.55, -h * 0.98), at(0.32, -h * 1.22), at(0.14, -h * 1.1), at(0, -h)];
  const cut = norm(add(d, [0.55, 0])), dk = mix(look.fill, '#2a1a1e', 0.62), lt = mix(look.fill, '#fff0d4', 0.45);
  const toe = (x, y, r, l, i) => { const p = [X(x - l, y - r), X(x - l * 0.2, y - r * 1.25), X(x + r * 0.9, y - r * 0.9), X(x + r * 1.5, y - r * 0.1), X(x + r * 1.1, y + r * 0.8), X(x - l * 0.6, y + r * 0.85)]; f.part(p, Object.assign({}, look, { inkW: 1.1, inkHeavy: 1.8, cast: false, shade: 0.3, fill: i ? mix(look.fill, '#241a20', i * 0.07) : look.fill })); f.flat([X(x + r * 0.25, y - r * 0.85), X(x + r * 1.0, y - r * 0.66), X(x + r * 1.3, y - r * 0.2), X(x + r * 0.5, y - r * 0.35)], '#a89a7c', { op: 0.9 }); f.line([X(x + r * 0.2, y - r * 0.8), X(x + r * 0.5, y - r * 0.3), X(x + r * 1.3, y - r * 0.15)], 0.8, INK, { op: 0.7 }); };
  split(f, () => {
    if (o.outer) toe(62, gy - 7.5, 6.6, 12, 2);
    else for (const [x, i] of [[66, 3], [65, 2]]) toe(x, gy - 7 - i, 4.4, 10, i);
    f.part(Q, Object.assign({}, look, { shade: 0.2, maxShade: 7, k: 0.95 }));
    clipDraw(f, P0(Q, 0.95), () => {
      soft(f, [at(0, h * 0.15), at(0.5, h * 0.1), at(0.9, 1), X(8, ay + 14), X(30, gy - 11), X(64, gy - 6), X(64, gy + 8), X(-10, gy + 8), X(-2, ay + 18), at(0.7, 14), at(0, h * 1.6)], dk, 0.5);
      soft(f, [X(-24, gy - 7), X(10, gy - 8), X(40, gy - 6), X(64, gy - 3), X(64, gy + 6), X(-26, gy + 6)], dk, 0.55);
      soft(f, [at(0.1, -h * 0.9), at(0.32, -h * 0.55), at(0.6, -h * 0.6), at(0.36, -h * 1.1)], lt, 0.5); soft(f, [X(15, ay + 14), X(32, gy - 20), X(48, gy - 14), X(34, gy - 16)], lt, 0.55); soft(f, ell(X(-15, gy - 13), 5, 7, 0.2, 8), lt, 0.45);
      f.line([at(0.5, h * 0.42), at(0.75, 6), X(4, ay - 2)], 1, lt, { op: 0.5 }); // the shin bone's edge
      const m = o.outer ? X(-1.5, ay + 9) : X(0, ay + 5); soft(f, ell(add(m, [-1.5, -2]), 4.4, 4, 0.3, 8), lt, 0.6); soft(f, ell(add(m, [3, 5]), 5, 3, 0.4, 8), dk, 0.6); f.line([add(m, [5, 1]), add(m, [3, 5]), add(m, [-2, 5.4])], 1.1, INK, { op: 0.5 }); // the ankle bone
      f.line([X(-8.4, ay - 8), X(-9, ay + 8), X(-13, gy - 17)], 1.1, INK, { op: 0.5 }); // the hollow before the tendon
      for (let i = 0; i < 3; i++) f.line([X(14 + i * 3, ay + 19 + i), X(30 + i * 3, gy - 16 + i * 2.4), X(47 + i, gy - 11 + i * 2.2)], 1, dk, { op: 0.6 - i * 0.1 }); // tendons to the toes
      if (!o.outer) f.line([X(8, gy - 5), X(20, gy - 9.5), X(35, gy - 6)], 1.4, INK, { op: 0.5 }); // the arch
      for (const [x, y, r] of [[-14, gy - 4, 6], [22, gy - 3, 5], [40, gy - 8, 4]]) f.flat(ell(X(x, y), r * 1.6, r * 0.6, 0.1, 8), '#2a1e14', { op: 0.35 });
    });
    if (o.outer) { for (const [x, i] of [[59, 1], [53, 0], [46.5, 0], [40, 0]]) toe(x, gy - 5.6 + (x > 50 ? -0.6 : 0.8), x > 57 ? 5.2 : 4.7, 6, i); }
    else toe(62, gy - 7, 6.8, 13, 0);
  }, [[bones[0], side(A, mul(cut, -1), 13)], [bones[1], side(A, cut, 13)]]);
  return { at: (t, v, k = 1) => at(t, v * k * (v >= 0 ? table([[0, h], [0.45, h * 0.82], [0.75, 11.5], [1, 10.5]])(t) : table([[0, h], [0.3, h * 1.22], [0.55, h * 0.98], [0.8, 10], [1, 10]])(t))) };
}
// strips of rag wound up the shin, each turn over the one below, the end tucked and hanging
function legWraps(f, G, t0, t1, n, col) {
  const step = (t1 - t0) / n, lt = mix(col, '#fff3d8', 0.35), dk = mix(col, '#14100c', 0.65);
  for (let i = n - 1; i >= 0; i--) { const t = t0 + step * i, w = turn(G.at, t - 0.01, t + step * (1.25 + f.r() * 0.2), (i % 2 ? 0.1 : 0.13) + f.r() * 0.02, 1.09, 0.05);
    f.part(w.pts, { fill: mix(col, i % 2 ? '#2a241c' : '#8a7c60', 0.14), tex: 'weave' + f.o.seed, texOp: 0.5, shadow: '#1c160f', maxShade: 7, inkW: 1.1, inkHeavy: 1.9, cast: false });
    f.line(w.a.slice(1, 5).map(q => add(q, [0, 1.6])), 1.1, lt, { op: 0.6 }); f.line(w.b.slice(0, 5).map(q => add(q, [0, -1.6])), 1.4, dk, { op: 0.6 }); }
}

// one fold in heavy cloth, the recipe of kit_vessel2.fold (a trough, its dark core, a broad lit plane on the light's side,
// never a pale line). pts run from where it starts to the hem; o.even: it dies at both ends instead of opening to the hem
function band(pts, ws) { const L = [], R = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = norm(sub(b, a)), n = [-d[1], d[0]]; L.push(add(p, mul(n, ws[i] / 2))); R.push(add(p, mul(n, -ws[i] / 2))); }); return [...L, ...R.reverse()]; }
function fold(f, pts, w, col, o = {}) {
  const s = [], n = pts.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const u = j / 3, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(n - 1, i + 2)]; s.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u * u * u))); } s.push(pts[n - 1].slice(0, 2));
  const m = s.length - 1, prof = t => Math.max(0.05, Math.sin(Math.PI * (0.04 + 0.92 * Math.pow(t, o.even ? 1 : 0.62)))), wd = s.map((_, i) => { const t = i / m; return w * (o.even ? prof(t) : Math.max(prof(t), t > 0.5 ? 0.85 : 0)); });
  const d0 = norm(sub(s[m], s[0])), nn = [-d0[1], d0[0]], Lt = norm(f.o.light), g = nn[0] * Lt[0] + nn[1] * Lt[1] > 0 ? 1 : -1, k = (o.op ?? 0.62) / 0.62;
  const lt = o.lit || mix(col, '#fff6de', 0.36), d = mix(col, '#141018', 0.6), dd = mix(col, '#0a0810', 0.85), off = q => s.map((p, i) => add(p, mul(nn, g * wd[i] * q)));
  f.flat(band(off(0.95), wd.map(v => v * 1.05)), lt, { op: Math.min(0.5, 0.34 * k * (o.light ?? 1)) });
  f.flat(band(s, wd), d, { op: Math.min(0.85, 0.6 * k) }); f.flat(band(off(0.16), wd.map(v => v * 0.5)), dd, { op: Math.min(0.7, 0.46 * k) });
  f.stroke(off(0.34), o.core ? o.core + 0.6 : Math.min(3.2, 1.2 + w * 0.12), INK, { op: 0.85 });
}
// her skirt over the bent legs. hy: hem height; hips: the waist's ends; o.kF: the forward knee, o.kN: the near one
function skirt(f, hy, look, o = {}) {
  const kF = o.kF || [406, 618], x1 = o.x1 ?? 430, x0 = o.x0 ?? 176, wy = o.wy ?? 534, n = o.n ?? 7, col = look.fill;
  const front = [[368, wy], [384, 556], [406, 582], [428, 602], [436, 614], [436, 630], [433, 652], ...(hy > 690 ? [[431, (652 + hy) / 2]] : []), [x1 + 5, hy - 9]];
  const hem = [], cusps = [];
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, X = u => x1 + 3 - (x1 - x0) * (u + 0.03 * Math.sin(u * 17)), Y = u => hy - 6 + 12 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + (o.drop ?? 4) * u; const m = (u0 + u1) / 2, dip = 3.5 + 3 * Math.abs(Math.sin(i * 2.3 + 1));
    hem.push([X(u0 + 0.25 / n), Y(m) + dip * 0.8], [X(m), Y(m) + dip]); if (i < n - 1) { const c = [X(u1), Y(u1) - 4]; hem.push([...c, 1]); cusps.push(c); } }
  const back = [[x0 - 1, hy - 1, 1], [x0 + 8, hy - 46], ...(hy > 690 ? [[x0 + 14, hy - 92]] : []), [201, 610], [198, 580], [204, 556], [212, wy]];
  const pts = [...front, ...hem, ...back];
  f.part(pts, Object.assign({}, look, { maxShade: 9 }));
  const lt = look.lit || mix(col, '#fff3d8', 0.3), dk = mix(col, '#050609', 0.8), dy = hy;
  clipDraw(f, P0(pts), () => {
    // the big planes first: the lit thigh and knee, the shadow it throws, the hollow between the legs, the near leg, the seat
    f.flat([[296, 562], [350, 554], [396, 580], [430, 610], [412, 614], [366, 594], [318, 580]], lt, { op: 0.26 }); f.flat([[236, 560], [258, 566], [250, 630], [236, 690], [222, dy + 4], [206, dy + 4], [218, 660], [226, 600]], lt, { op: 0.2 });
    cel(f, [[316, 598], [344, 606], [372, 620], [398, 624], [418, 622], [440, 628], [438, 648], [421, 640], [412, 664], [402, 640], [386, 676], [372, 638], [356, 660], [338, 624]], dk, 0.55, 'hatch');   // thrown by the thigh, its edge caught in the falls
    cel(f, [[316, 598], [336, 622], [348, 680], [352, dy + 12], [298, dy + 12], [303, 680], [308, 634]], dk, 0.6, 'hatch'); cel(f, [[320, 622], [332, 652], [338, dy + 12], [310, dy + 12], [314, 672]], '#050507', 0.55);   // the hollow between her legs
    cel(f, [[190, 536], [212, 544], [206, 600], [199, 660], [190, dy + 10], [160, dy + 10]], dk, 0.5, 'hatch');   // the seat, turned from the light
    // cloth pulled from the waist to the knee, then hanging from the knee; the gathers at the waist
    const F = (p, w, q) => fold(f, p, w, col, Object.assign({ lit: lt }, q));
    F([[352, 548], [378, 580], [414, 606]], 6, { even: 1, op: 0.5, core: 1.6 }); F([[318, 552], [352, 588], [398, 616]], 7, { even: 1, op: 0.55, core: 1.8 });
    const c = i => cusps[Math.min(cusps.length - 1, i)], end = p => add(p, [0, 4]);
    F([[424, 622], [418, (640 + dy) / 2], end(c(0))], 11); F([[404, 622], [392, (632 + dy) / 2], end(c(1))], 14); F([[372, 612], [354, (640 + dy) / 2], end(c(2))], 17, { op: 0.75 });
    F([[312, 572], [306, (590 + dy) / 2], end(c(3))], 17, { op: 0.72 }); F([[274, 566], [266, 630], end(c(4))], 12); if (cusps.length > 5) F([[242, 572], [234, 640], end(c(5))], 10);
    if (cusps.length > 6) F([[218, 566], [210, 640], end(c(6))], 8);
    for (const [x, l] of [[226, 16], [240, 24], [258, 20], [284, 26], [300, 18], [332, 22], [344, 16], [360, 14]]) { f.stroke([[x, wy + 6], [x - 1, wy + 8 + l * 0.5], [x + (x > 300 ? 5 : -3), wy + 8 + l]], 2.4, dk, { op: 0.85 }); }
    if (o.within) o.within(pts, hem, F);
    // the hem: its turned edge, and the road on it
    const hl = hem.map(p => [p[0], p[1]]); f.line(hl.map(p => add(p, [0, -7])), 1.1, INK, { op: 0.6, dash: '4 3' });
    if (o.mud !== false) { f.flat([[x0 - 10, dy - 10], ...hl.slice().reverse().map((p, i) => add(p, [0, -9 - (i % 3) * 6])), [x1 + 12, dy - 12], [x1 + 12, dy + 20], [x0 - 10, dy + 20]], '#33261a', { op: 0.42 }); for (let i = 0; i < 26; i++) { const x = x0 + f.r() * (x1 - x0), y = dy - 8 - f.r() * f.r() * 46; f.flat(ell([x, y], 1 + f.r() * 2.2, 0.8 + f.r() * 1.4, f.r() * 3, 6), '#2a1f14', { op: 0.55 }); } }
  });
  return { pts, hem, cusps };
}
// an overskirt gone to rags: one cloth from the belt to a hem torn into tongues of every length, a fold running into each.
// top: [left, right] at the belt; ys: how low it hangs at the left, middle and right; o.n tongues
function rags(f, L, R, ys, look, o = {}) {
  const n = o.n || 7, col = look.fill, tips = [], hem = [], yb = u => (u < 0.5 ? ys[0] + (ys[1] - ys[0]) * u * 2 : ys[1] + (ys[2] - ys[1]) * (u - 0.5) * 2), XL = o.xl ?? L[0] - 8, XR = o.xr ?? R[0] + 26, xs = [0];
  for (let i = 0; i < n; i++) xs.push(xs[i] + 0.6 + f.r() * 0.8); const tot = xs[n];
  for (let i = 0; i < n; i++) { const a = xs[i] / tot, b = xs[i + 1] / tot, m = (a + b) / 2 + (f.r() - 0.5) * 0.03, X = u => XR + (XL - XR) * u, len = 14 + f.r() * 30, y = yb(m), w = (b - a) * (XR - XL);
    const tip = [X(m), y + len]; tips.push(tip); hem.push([X(a) - w * 0.1, y + len * 0.45], [X(m) + w * 0.2, y + len * 0.8], [...tip, 1], [X(m) - w * 0.12, y + len * 0.72], [...add([X(m) - w * 0.22, y + len * 0.9], [0, f.r() * 8]), 1], [X(b) + w * 0.12, y + len * 0.4]);
    if (i < n - 1) hem.push([X(b), yb(b) - 6 - f.r() * 16, 1]); }
  const pts = [L, lerp(L, R, 0.5), R, ...(o.right || []), ...hem, ...(o.left || [])];
  f.part(pts, Object.assign({}, look, { maxShade: 7, k: 0.8 }));
  clipDraw(f, P0(pts, 0.8), () => {
    if (o.shade) soft(f, o.shade, '#040506', 0.5);
    tips.forEach((t, i) => { const u = (t[0] - XL) / (XR - XL), top = lerp(L, R, Math.max(0.03, Math.min(0.97, u))); fold(f, [add(top, [4, 6]), add(lerp(top, t, 0.5), [6, 0]), add(t, [7, 6])], 11, col, { core: 1.8, op: 0.6, ridgeOp: 0.5 }); if (i % 2) fold(f, [add(top, [-7, 8]), add(top, [-8, 26]), add(top, [-6, 44])], 5, col, { even: 1, core: 1.3, op: 0.5 }); });
    for (let i = 0; i < 5; i++) { const t = tips[Math.floor(f.r() * tips.length)]; f.flat(ell(add(t, [f.r() * 14 - 7, -20 - f.r() * 26]), 3 + f.r() * 4, 2 + f.r() * 2, f.r() * 3, 7), '#1a1510', { op: 0.5 }); }
  });
  for (const t of tips) for (const dx of [-3, 1]) f.line([add(t, [dx, -4]), add(t, [dx + f.r() * 3 - 1.5, 5 + f.r() * 7])], 0.9, mix(col, '#fff', 0.2), { op: 0.85 });
}
// an arm in a whole sleeve to t1 along the forearm, a turned cuff at its end
function fullSleeve(f, A, bones, t1, look, which = 'uf', o = {}) {
  const k = o.k ?? 1.2, col = look.fill, dk = mix(col, '#06060a', 0.75), lt = look.lit || mix(col, '#fff3d8', 0.3), L = norm(f.o.light), sf = A.n2[0] * L[0] + A.n2[1] * L[1] > 0 ? 1 : -1, su = A.n1[0] * L[0] + A.n1[1] * L[1] > 0 ? 1 : -1, el = mul(norm(sub(A.tip, A.El)), 3.5);
  const pts = [A.up(-0.16, 0.05, k), A.up(-0.1, 0.65, k), A.up(0.04, 1, k), A.up(0.24, 1, k), A.up(0.5, 1, k * 1.04), A.up(0.84, 1, k * 1.1), add(A.tip, add(el, mul(A.d1, -4))), add(A.tip, add(el, mul(A.d2, 6))), A.fo(Math.min(0.18, t1 * 0.5), 1, k * 1.12), ...[0.4, 0.62].filter(t => t < t1 - 0.05).map(t => A.fo(t, 1, k * 1.21)), A.fo(t1, 1, k * 1.2), A.fo(t1 + 0.02, 0, k), A.fo(t1, -1, k * 1.2), ...[0.55, 0.24].filter(t => t < t1 - 0.05).map(t => A.fo(t, -1, k * (t > 0.4 ? 1.12 : 1))), A.crook, A.up(0.8, -1, k), A.up(0.4, -1, k), A.up(0.05, -1, k), A.up(-0.1, -0.6, k)];
  const draw = () => { f.part(pts, Object.assign({}, look, { maxShade: 7, k: 0.9 }));
    clipDraw(f, P0(pts, 0.9), () => {
      soft(f, [A.up(-0.1, -su * 0.3), A.up(0.4, -su * 0.3), A.up(1, -su * 0.3), A.up(1, -su * 1.8), A.up(-0.1, -su * 1.8)], dk, 0.55); soft(f, [A.fo(0, -sf * 0.1), A.fo(0.5, -sf * 0.1), A.fo(1, 0), A.fo(1, -sf * 2), A.fo(0, -sf * 2)], dk, 0.6);
      soft(f, [A.up(0.06, su), A.up(0.3, su * 0.5), A.up(0.7, su * 0.6), A.up(0.4, su * 1.1)], lt, 0.42); soft(f, [A.fo(0.08, sf * 0.9), A.fo(0.3, sf * 0.4), A.fo(0.8, sf * 0.6), A.fo(0.4, sf * 1.1)], lt, 0.42);
      for (const [q, w] of [[[A.crook, lerp(A.crook, A.tip, 0.4), add(lerp(A.crook, A.tip, 0.8), mul(A.d1, -5))], 3.4], [[add(A.crook, mul(A.d1, -8)), A.up(0.78, 0), A.up(0.7, 0.7)], 2.8], [[add(A.crook, mul(A.d2, 7)), A.fo(0.12, 0.1), A.fo(0.2, 0.7)], 2.8], [[A.fo(0.36, -0.9), A.fo(0.44, -0.2), A.fo(0.42, 0.5)], 2.2], [[A.fo(0.58, 1), A.fo(0.66, 0.2), A.fo(0.62, -0.5)], 2.2], [[A.up(0.2, 0.9), A.up(0.34, 0.2), A.up(0.32, -0.5)], 2.6]]) fold(f, q, w * 2, col, { even: 1, core: 1.2, lit: lt }); });
    const vs = [1, 0.5, 0, -0.5, -1], a = v => A.fo(t1 - 0.07 + 0.03 * (1 - v * v), v, k * 1.32), b = v => A.fo(t1 + 0.05 + 0.04 * (1 - v * v), v, k * 1.36);
    if (o.cuff !== false) { f.part([...vs.map(a), ...vs.slice().reverse().map(b)], Object.assign({}, look, { fill: mix(col, '#fff3d8', 0.1), maxShade: 5, inkW: 1.2, inkHeavy: 2.2, cast: false })); f.line(vs.map(v => lerp(a(v), b(v), 0.3)), 1.1, lt, { op: 0.75 }); } };
  if (which === 'uf') split(f, draw, [[bones[0], A.cutU], [bones[1], A.cutF]]); else split(f, draw, [which === 'u' ? [bones[0], A.cutU] : [bones[1], A.cutF]]);
}
// a bundle of drying herbs hung head down: stalks bound at the top, leaves of two kinds, a few dead flower heads
function herbs(f, c) {
  const g = ['#4c5a34', '#5e6c3c', '#3c4830', '#6e7444'];
  for (let i = 0; i < 11; i++) { const u = (i * 7 % 11) / 10 - 0.5, L1 = 30 + (i * 5 % 4) * 5, e = add(c, [u * 26, L1 + 8]), m = add(c, [u * 16, L1 * 0.5]); f.line([add(c, [u * 6, 0]), m, e], 2.6, INK); f.line([add(c, [u * 6, 0]), m, e], 1.4, '#7a7448');
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const q = lerp(m, e, k / 3.4), l = 8 - k * 0.8, d = rot([0, 1], s * -0.75 - u * 0.5); f.part([q, add(add(q, mul(d, l * 0.5)), [s * 1.6, -1.4]), [...add(q, mul(d, l)), 1], add(add(q, mul(d, l * 0.5)), [-s * 1.2, 1.4])], { fill: g[(i + k) % 4], inkW: 0.8, inkHeavy: 1.1, cast: false, hatch: false, shade: 0.4 }); }
    if (i % 4 === 1) f.part(ell(add(e, [0, 3]), 3.4, 3, 0.2, 8), { fill: '#8a7a4c', inkW: 0.9, inkHeavy: 1.3, cast: false, hatch: false }); }
  for (let k = 0; k < 4; k++) { f.line([add(c, [-6, -3 + k * 3]), add(c, [0, -2 + k * 3]), add(c, [6, -4 + k * 3])], 3.2, INK); f.line([add(c, [-6, -3 + k * 3]), add(c, [0, -2 + k * 3]), add(c, [6, -4 + k * 3])], 1.7, '#9a8658'); }
}
// a shape of shade with an edge, hatched in ink like the rest of the company's (no blur)
const cel = (f, pts, col, op, hatch) => { f.flat(pts, col, { op }); if (hatch) f.raw(`<path d="${P0(pts)}" fill="url(#${hatch}${f.o.seed})" opacity="0.5"/>`); };
// her neck: out of the hunch and forward under the jaw, the long muscle from behind the ear to the collarbone, the shade
// the jaw throws. Goes on the head's bone, under the head
function neck(f, look) {
  const dk = mix(look.fill, '#3a1e22', 0.62), lt = mix(look.fill, '#fff3d8', 0.45), pts = [[308, 404], [314, 386], [321, 368], [330, 350], [352, 368], [366, 390], [364, 406], [340, 414]];
  f.part(pts, Object.assign({}, look, { shade: 0.16, maxShade: 5 }));
  clipDraw(f, P0(pts), () => {
    cel(f, [[340, 358], [350, 380], [352, 416], [372, 416], [372, 370]], dk, 0.62, 'hatch'); cel(f, [[328, 384], [336, 396], [338, 416], [350, 416], [346, 392], [340, 372]], dk, 0.4);
    f.flat([[327, 356], [335, 374], [340, 394], [342, 412], [334, 412], [330, 392], [322, 372]], lt, { op: 0.4 }); f.stroke([[332, 362], [342, 384], [346, 412]], 2.4, INK, { op: 0.75 });
    f.stroke([[318, 378], [322, 392], [320, 408]], 1.8, INK, { op: 0.6 }); for (const y of [378, 388]) f.line([[353, y - 2], [361, y + 1]], 1, INK, { op: 0.5 }); });
}
// a hand pinching a needle, seen from the back: the wrist comes in from the left, the fingers bend down, the finger and the
// thumb close on it. w: the hand's joint; call pin() between the far fingers and the near ones. Returns the pinch.
function pinch(f, w, look, pin) {
  const at = q => q.map(p => add(w, p)), fg = (p, ws, o = {}) => { const c = K.chain(at(p), ws, { steps: 4 }), n = c.length / 2, e = add(w, p[p.length - 1]), b = add(w, p[p.length - 2]), d = norm(sub(e, b)); f.part([...c.slice(0, n), add(e, mul(d, ws[ws.length - 1] * 0.55)), ...c.slice(n)], Object.assign({}, look, { inkW: 1.1, inkHeavy: 1.8, cast: false, shade: 0.36 }, o)); };
  const dim = { fill: mix(look.fill, '#3a2428', 0.24) };
  fg([[13, -4], [30, 5], [29, 18]], [10, 9, 7], dim); fg([[13, -1], [27, 11], [23, 23]], [10, 9, 7], dim);
  if (pin) pin([9, 30].map((v, i) => v + w[i]));
  fg([[10, 1], [22, 14], [18, 25], [11, 31]], [11, 10, 8.4, 6.6]);
  f.part(at([[-15, -9], [-2, -13], [13, -11], [21, -3], [18, 8], [6, 12], [-6, 11], [-15, 9]]), Object.assign({}, look, { shade: 0.3 }));
  for (const q of [[[-8, -5], [6, -7], [17, -5]], [[-8, 0], [6, 0], [16, 2]]]) f.line(at(q), 1, INK, { op: 0.45 }); f.flat(ell(add(w, [15, -4]), 3.4, 2.4, 0.4, 8), mix(look.fill, '#fff3d8', 0.5), { op: 0.6 }); f.flat(ell(add(w, [14, 2.6]), 3.2, 2.2, 0.4, 8), mix(look.fill, '#fff3d8', 0.5), { op: 0.5 });
  fg([[-7, 4], [-3, 18], [7, 31]], [13, 10.5, 6.8]); f.line(at([[-6, 17], [0, 15]]), 1, INK, { op: 0.6 }); f.flat(at([[3.4, 24], [8.4, 28], [7.4, 32], [3.4, 28.4]]), '#cdb896', { op: 0.9 });
  f.line(at([[17, 16], [23, 18]]), 1, INK, { op: 0.6 }); f.flat(at([[13, 27.4], [17, 25.4], [16.4, 29], [13, 31]]), '#cdb896', { op: 0.9 });
}
module.exports = { cel, neck, pinch, fullSleeve, herbs, rags, clipDraw, soft, table, arm, drawArm, sleeve, turn, cordRound, shank, legWraps, fold, skirt, P0 };
