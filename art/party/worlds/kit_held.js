// What the given weapons of all callings are drawn with (weapons_<calling>.js; the Bulwark's three, drawn first, keep their own copy).
// A weapon lives in a frame of its own: Q(u, v), u along it from the hand to its working end, v across it. Every helper draws into the current bone.
'use strict';
const E = require('../engine');
const { add, sub, mul, lerp, rot, mix, limb, ell, norm, Fig } = E;
const INK = '#1a120c';
const base = seed => ({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 640, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
// `parts` are the names of the layers it is drawn in; the module's `held` table says where each goes in which rig
function figure(seed, parts, pivot = [300, 400]) { const f = new Fig(Object.assign(base(seed), { grimeY: null })); for (const p of parts) f.joint(p, pivot); return f; }
const small = { inkW: 1.1, inkHeavy: 1.9, cast: false };
const S = pts => pts.map(p => [p[0], p[1], 1]);
const at = (o, a, k = 1) => (u, v = 0) => add(o, rot([u * k, v * k], a));
const op = (f, dx, dy) => (x, y) => f(x + dx, y + dy);

function clip(f, pts, draw, k = 1) {
  const i0 = f.out.length; draw();
  const body = f.out.splice(i0).join('\n'), id = f.id('hc');
  f.defs.push(`<clipPath id="${id}"><path d="${typeof pts === 'string' ? pts : E.smooth(pts, true, k)}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
}
// points along a smooth open curve
function curve(pts, N = 40) {
  const m = pts.length - 1, C = [];
  for (let j = 0; j <= N; j++) { const t = j / N, i = Math.min(m - 1, Math.floor(t * m)), x = t * m - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(m, i + 2)]; C.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * x + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * x * x + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * x * x * x))); }
  return C;
}
const nrm = (C, i) => { const d = norm(sub(C[Math.min(C.length - 1, i + 1)], C[Math.max(0, i - 1)])); return [-d[1], d[0]]; };
// a tube along a curve, w(t) its width: outline of both sides. {pg, C, L, R}
function tube(pts, w, N = 40) {
  const C = curve(pts, N), L = [], R = [], W = typeof w === 'function' ? w : t => w[0] + (w[1] - w[0]) * t;
  for (let i = 0; i <= N; i++) { const h = W(i / N) / 2, n = nrm(C, i); L.push(add(C[i], mul(n, h))); R.push(add(C[i], mul(n, -h))); }
  return { pg: [...L, ...R.slice().reverse()], C, L, R, W };
}
// a rod, wire or bow of metal: ink under it, the metal, its light on the upper left
function wire(f, pts, w, col, o = {}) {
  f.line(pts, w + 2.1, INK, o); f.line(pts, w, col, o); const d = Math.max(0.6, w * 0.2);
  f.line(pts.map(p => add(p, [-d * 0.6, -d])), Math.max(0.9, w * 0.36), mix(col, '#fff3d8', 0.55), Object.assign({ op: 0.75 }, o));
}
// a wooden shaft along a curve: grain, a lit edge, knocks
function shaft(f, pts, w, col, T, o = {}) {
  const t = tube(pts, w, o.N || 30); f.part(t.pg, { fill: col, shade: 0.42, tex: 'wood' + T, texOp: 0.28, k: 0.6, inkW: 1.5, inkHeavy: 3 });
  clip(f, t.pg, () => {
    const off = (a, k) => t.C.map((c, i) => add(c, mul(nrm(t.C, i), k * t.W(i / (t.C.length - 1)))));
    f.line(off(0, o.lit || -0.26), 1.6, mix(col, '#ffe2b0', 0.4), { op: 0.65 });
    for (let i = 0; i < (o.grain || 14); i++) { const a = Math.floor(f.r() * (t.C.length - 6)), n = 3 + Math.floor(f.r() * 5), k = (f.r() - 0.4) * 0.7; f.line(t.C.slice(a, a + n).map((c, j) => add(c, mul(nrm(t.C, a + j), k * t.W(0.5)))), 0.9, INK, { op: 0.65 }); }
    for (let i = 0; i < 4; i++) { const a = 3 + Math.floor(f.r() * (t.C.length - 7)), c = add(t.C[a], mul(nrm(t.C, a), -0.4 * t.W(0.5))); f.line([c, add(c, [2.4, 3.4])], 1.4, INK, { op: 0.75 }); }
  }, 0.6);
  return t;
}
// strips wound round a haft between u0 and u1, each its own, overlapping the last
function wound(f, Q, u0, u1, w, n, col, under = true) {
  const L = (u1 - u0) / n;
  if (under) f.part(limb(Q(u0 - 1), Q(u1 + 1), w - 1, w - 1.5, { steps: 6 }), { fill: mix(col, '#000', 0.35), shade: 0.4, inkW: 1.4, inkHeavy: 2.4 });
  for (let i = 0; i < n; i++) {
    const u = u0 + i * L, j = (f.r() - 0.5) * 1.2, h = w / 2 + 0.6 + f.r() * 0.7;
    f.part([Q(u + j - 2.5, -h), Q(u + L * 0.86 - 2.5, -h - 0.3), Q(u + L * 0.98, 0), Q(u + L * 0.86 + 2.5, h), Q(u + j + 2.5, h + 0.2), Q(u + L * 0.1, 0)], { fill: i % 3 === 1 ? mix(col, '#000', 0.1) : col, shade: 0.45, inkW: 0.9, inkHeavy: 1.5, cast: false, hatch: false, k: 0.8 });
    if (i % 2 === 0) f.line([Q(u + L * 0.28 - 1.5, -h * 0.62), Q(u + L * 0.42, -h * 0.1)], 1.1, mix(col, '#ffd9b0', 0.4), { op: 0.7 });
  }
}
// something turned on a lathe, seen from the side: prof = [[u, half width], ...]
function turned(f, Q, prof, col, o = {}) {
  const pg = [...prof.map(([u, h]) => Q(u, -h)), ...prof.slice().reverse().map(([u, h]) => Q(u, h))];
  f.part(pg, Object.assign({ fill: col, shade: 0.42, k: 0.55, cast: false, inkW: 1.4, inkHeavy: 2.6 }, o));
  clip(f, pg, () => { f.line(prof.map(([u, h]) => Q(u, -h * 0.5)), 1.7, mix(col, '#fff3d8', 0.55), { op: 0.7 }); for (const i of o.rings || []) f.line([Q(prof[i][0], -prof[i][1]), Q(prof[i][0] - 1.8, 0), Q(prof[i][0], prof[i][1])], 1.1, INK, { op: 0.75 }); }, 0.55);
  return pg;
}
function collar(f, Q, u0, u1, h0, h1, col, o = {}) {
  const c = (u, h, d) => [Q(u - d, -h * 0.5), Q(u - d * 1.2, 0), Q(u - d, h * 0.5)];
  f.part([[...Q(u0, -h0), 1], ...c(u0, h0, 1.8), [...Q(u0, h0), 1], [...Q(u1, h1), 1], ...c(u1, h1, 1.4).reverse(), [...Q(u1, -h1), 1]], Object.assign({ fill: col, shade: 0.42 }, small, o));
  f.line([Q(u0 + 1.5, -h0 * 0.62), Q(u1 - 1.2, -h1 * 0.62)], 1.2, mix(col, '#fff', 0.5), { op: 0.75 });
}
function edge(f, a, b, col = '#d9dade', w = 1.5, opa = 0.8) { let t = 0.03; while (t < 0.95) { const e = Math.min(0.97, t + 0.2 + f.r() * 0.4); f.line([lerp(a, b, t), lerp(a, b, e)], w * (0.7 + f.r() * 0.5), col, { straight: true, op: opa }); t = e + 0.02 + f.r() * 0.05; } }
// stains of rust, green or anything that eats at a thing, clipped to its outline
function stain(f, pts, c0, r, n, cols, k = 1, o = 0.55) {
  clip(f, pts, () => {
    for (let i = 0; i < n; i++) {
      const c = add(c0, [(f.r() - 0.5) * r * 2, (f.r() - 0.5) * r * 2]), s = 2 + f.r() * r * 0.3, e = [];
      for (let j = 0; j < 9; j++) { const q = j / 9 * 6.283, m = s * (0.55 + f.r() * 0.7); e.push(add(c, [Math.cos(q) * m * 1.2, Math.sin(q) * m])); }
      f.flat(e, cols[Math.floor(f.r() * cols.length)], { op: o, k: 0.7 });
      if (i % 3 === 0) f.flat(ell(add(c, [s * 0.2, s * 0.1]), s * 0.28, s * 0.16, f.r() * 3, 6), '#1c130e', { op: 0.6 });
    }
  }, k);
}
const GREEN = ['#5f8f7a', '#4c7a68', '#7aa58e', '#3f6656'], RUST = ['#643820', '#744126', '#84492a', '#4e2b1b'];
// a blade on Q from u0, length L; hw(t) half width, cv(t) how far its middle runs aside. Two planes and a ridge or a hollow; nicks = [[t, side, depth]]
function blade(f, Q, u0, L, hw, cv, o = {}) {
  const N = o.N || 48, up = [], dn = [], mid = [], ts = Array.from({ length: N + 1 }, (_, i) => i / N);
  for (const [k, s, d] of o.nicks || []) for (const x of [-0.75, 0, 0.55]) ts.push(k + x * d / L);   // a nick is a sharp V with its own three points
  ts.sort((a, b) => a - b);
  for (const t of ts) { const u = u0 + L * t, c = cv(t), h = hw(t); let a = h, b = h; for (const [k, s, d] of o.nicks || []) if (Math.abs(t - k) < 1e-6) { if (s < 0) a -= d; else b -= d; } const q = (o.nicks || []).length ? 1 : 0, sh = p => q ? [p[0], p[1], 1] : p; up.push(sh(Q(u, c - a))); dn.push(sh(Q(u, c + b))); mid.push(Q(u, c + h * (o.ridge || 0))); }
  const pg = [...up, ...dn.slice().reverse()], lit = o.lit || '#aeb5bc', dark = o.dark || '#5f666e';
  f.part(pg, { fill: lit, shade: 0.02, maxShade: 1, hatch: false, inkW: 1.4, inkHeavy: 1.8, gritOp: 0.25, grime: false, cast: false, k: 0.35 });
  f.flat([...mid, ...dn.slice().reverse()], dark, { k: 0.35 }); 
  clip(f, pg, () => {
    if (o.hatch !== false) for (let i = 2; i < mid.length - 4; i += 2) f.line([lerp(mid[i], dn[i], 0.25), lerp(mid[i + 1], dn[i + 1], 1)], 0.8, INK, { op: 0.4 });
    f.line(mid.slice(0, mid.length - 1), 0.9, INK, { op: 0.75 });
    f.line(up.slice(1, up.length - 4).map((p, i) => lerp(p, mid[i + 1], 0.42)).filter((p, i) => i % 2 === 0 || !(o.nicks || []).length), o.shine || 1.5, o.white || '#f6f9fb', { op: 0.9 });
  }, 0.35);
  f.raw(`<path d="${E.smooth(pg, true, 0.35)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`);
  return { pg, up, dn, mid };
}
// light that is the thing's own: no shadow side, so the game shows it burning in the dark as the drawn flames of the heroes are
function glow(f, c, r, col, o = 0.3) { f.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${o}" filter="url(#soft${f.o.seed})"/>`); }
function glowLine(f, pts, w, col, o = 0.4) { f.raw(`<path d="${E.smooth(pts, false)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" filter="url(#soft${f.o.seed})"/>`); }
// a chain along a curve, links turned by quarters
function chain(f, pts, w, col = '#565a60') {
  const C = curve(pts, 160); let acc = 0, last = C[0], i = 0; const L = w * 1.35, P = [];
  for (const c of C) { acc += E.len(sub(c, last)); last = c; if (acc >= L) { acc = 0; P.push(c); } }
  for (let k = 0; k < P.length; k++) { const d = norm(sub(P[Math.min(P.length - 1, k + 1)], P[Math.max(0, k - 1)])), a = Math.atan2(d[1], d[0]), p = P[k];
    if (k % 2) { const e = ell(p, L * 0.78, w * 0.46, a, 12); f.line([...e, e[0]], w * 0.36 + 1.8, INK); f.line([...e, e[0]], w * 0.36, mix(col, '#fff', 0.1)); f.line(e.slice(6, 10), 0.9, '#c0c3c6', { op: 0.8 }); }
    else { const h = mul(d, L * 0.62); f.line([sub(p, h), add(p, h)], w * 0.5 + 2, INK, { straight: true }); f.line([sub(p, h), add(p, h)], w * 0.5, col, { straight: true }); } }
}

const steady = (f, parts) => { require('./kit_touch2').steady(f, parts); return f; };   // a straight edge keeps straight: hardly any wobble of the pen on these parts
module.exports = { steady, E, INK, base, figure, small, S, at, op, clip, curve, nrm, tube, wire, shaft, wound, turned, collar, edge, stain, GREEN, RUST, blade, glow, glowLine, chain };
