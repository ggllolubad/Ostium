// Shared drawing for the foes that broke in play (2026-12-23): water, snow and steam that end by themselves instead of in a
// slab, a body drawn on a bent centre line, timber, and folds of flesh. Everything draws into the current bone.
// WATER THAT ENDS: a slab of sea faded out at its sides still reads as a slab. Here the water is what one sees of it from
// low down: a sheet lying on the floor, its two ends breaking up into long thin wavelets, then into loose ones, then into
// a wet film with glints on it, and nothing below its near lip. It can be set on any floor.
'use strict';
const K = require('../kit');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame } = E;
const { split, side } = require('../dirAC');
const T2 = require('./kit_touch2');
const norm = E.norm;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (f, a, b) => a + (b - a) * f.r();

// everything draw() puts down, kept inside poly (points or a path string)
function clipDraw(f, poly, draw) {
  const i0 = f.out.length; draw();
  const body = f.out.splice(i0).join('\n'), id = f.id('k3');
  f.defs.push(`<clipPath id="${id}"><path d="${typeof poly === 'string' ? poly : E.smooth(poly, true)}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
}
// a soft filled shape with a filter region of its own (never a boxed blur)
function soft(f, pts, col, op, sd = 6) {
  const b = E.bbox(pts), m = sd * 3.2, id = f.id('kb');
  f.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${(b[0] - m).toFixed(1)}" y="${(b[1] - m).toFixed(1)}" width="${(b[2] - b[0] + 2 * m).toFixed(1)}" height="${(b[3] - b[1] + 2 * m).toFixed(1)}"><feGaussianBlur stdDeviation="${sd.toFixed(1)}"/></filter>`);
  f.raw(`<path d="${E.smooth(pts)}" fill="${col}" opacity="${op}" filter="url(#${id})"/>`);
}
// draw() fading in from A (nothing) to B (all of it): the root of an arm that grows out of a body has no end to show
function fadeIn(f, A, B, draw) {
  const i0 = f.out.length; draw(); const body = f.out.splice(i0).join('\n'), id = f.id('fi');
  f.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000"><rect x="-3000" y="-3000" width="8000" height="8000" fill="url(#${id}g)"/></mask>`);
  f.raw(`<g mask="url(#${id})">${body}</g>`);
}
// a glow: a radial fall-off, never a blurred polygon
function glow(f, c, rx, ry, col, op = 0.4, a = 0) {
  const id = f.id('kg');
  f.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${op * 0.45}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
  f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${(a * 57.3).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})" fill="url(#${id})"/>`);
}

// ---- a body on a centre line: ctrl points and the half width at each. on(u, v): u 0..1 along it, v -1..1 across (+1 is the
// left-hand side of the direction of travel, turned up: for a line running right, its upper edge)
function rib(ctrl, hw, st = 10) {
  const C = [], W = [], n = ctrl.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(n - 1, i + 2)];
    for (let k = 0; k < st; k++) { const t = k / st, t2 = t * t, t3 = t2 * t, g = j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3), u = t * t * (3 - 2 * t); C.push([g(0), g(1)]); W.push(hw[i] + (hw[i + 1] - hw[i]) * u); }
  }
  C.push(ctrl[n - 1]); W.push(hw[n - 1]);
  const S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + E.len(sub(C[i], C[i - 1])));
  const L = S[S.length - 1];
  const at = u => { const s = clamp(u, 0, 1) * L; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = C[Math.max(0, i - 2)], b = C[Math.min(C.length - 1, i + 1)], d = norm(sub(b, a)); return { p: lerp(C[i - 1], C[i], t), d, n: [d[1], -d[0]], w: W[i - 1] + (W[i] - W[i - 1]) * t }; };
  const on = (u, v) => { const q = at(u); return add(q.p, mul(q.n, q.w * v)); };
  const V = (v, u) => typeof v === 'function' ? v(u) : v;
  const edge = (u0, u1, v, n2 = 24) => Array.from({ length: n2 + 1 }, (_, i) => { const u = u0 + (u1 - u0) * i / n2; return on(u, V(v, u)); });
  const band = (u0, u1, v0, v1, n2 = 24) => [...edge(u0, u1, v0, n2), ...edge(u0, u1, v1, n2).reverse()];
  const near = p => { let b = 0, bd = 1e12; for (let i = 0; i <= 200; i++) { const q = at(i / 200).p, d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < bd) { bd = d; b = i / 200; } } return b; };
  // the ink of an edge: the runs of it that really are the outline (inside a sharp bend the offset edge crosses the body: left out)
  const ink = (f, u0, u1, v, w, n2 = 40) => { const M = Array.from({ length: 81 }, (_, i) => at(i / 80)); let run = []; const out = () => { if (run.length > 1) f.line(run, w, INK); run = []; }; for (let i = 0; i <= n2; i++) { const u = u0 + (u1 - u0) * i / n2, p = on(u, v); let inside = false; for (const q of M) if (E.len(sub(q.p, p)) < q.w * 0.93) { inside = true; break; } if (inside) out(); else run.push(p); } out(); };
  // which side is turned from the light at u: +1 or -1 (light l points toward the light)
  const dark = (u, l) => { const q = at(u); return (q.n[0] * l[0] + q.n[1] * l[1]) > 0 ? -1 : 1; };
  const cuts = (names, us, k = 0.9) => names.map((b, i) => { const r = []; if (i > 0) { const q = at(us[i - 1]); r.push(side(q.p, q.d, q.w * k)); } if (i < us.length) { const q = at(us[i]); r.push(side(q.p, mul(q.d, -1), q.w * k)); } return [b, r]; });
  return { C, W, L, at, on, ink, edge, band, near, dark, cuts };
}

// ---- water
// one long thin wavelet: a lens with sharp ends, its crest a little off centre
function lens(c, l, h, sk = 0.1) { return [[c[0] - l, c[1], 1], [c[0] - l * 0.4, c[1] - h * 0.8], [c[0] + l * sk, c[1] - h], [c[0] + l * 0.55, c[1] - h * 0.55], [c[0] + l, c[1], 1], [c[0] + l * 0.4, c[1] + h * 0.6], [c[0] - l * 0.2, c[1] + h * 0.75], [c[0] - l * 0.6, c[1] + h * 0.35]]; }
// the sheet's outline: at each of n heights between y0 (far) and y1 (near) its ends run out in a tongue or draw back
function sheet(f, xc, hw, y0, y1, n, rag, sk = 0) {
  n = Math.max(n, Math.round((y1 - y0) / 11));
  const A = [], B = [], yc = (y0 + y1) / 2, ry = (y1 - y0) / 2, half = y => hw * Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs((y - yc) / ry), 2.2)), 0.5);
  for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, h = half(y), t = (i % 2 ? 1 : -0.45) * (f.r() < 0.3 ? 0.4 : 1); const cx = xc + sk * (y - yc);
    A.push([cx - h - t * rag * rnd(f, 0.35, 1) * (h / hw + 0.15), y, i % 2 ? 1 : 0]); B.push([cx + h + t * rag * rnd(f, 0.35, 1) * (h / hw + 0.15), y, i % 2 ? 1 : 0]); }
  return [...A, ...B.reverse()];
}
// o: x0, x1 its ends; y the surface's middle; d how deep it lies from far lip to near lip; col, deep, sky, foam colours;
// foam 0..1; film false: no wet floor round it
function water(f, o) {
  const { x0, x1, y, d } = o, xc = (x0 + x1) / 2, hw = (x1 - x0) / 2, y0 = y - d * 0.42, y1 = y + d * 0.58;
  const col = o.col || '#26313a', deep = o.deep || '#131a21', sky = o.sky || '#5d6e79', foam = o.foamCol || '#dfe6e4', rag = o.rag ?? hw * 0.2;
  // the wet floor round it: a film, darker than the floor, gone at its ends in loose lenses
  if (o.film !== false) {
    f.flat(sheet(f, xc, hw * 0.98, y0 - d * 0.08, y1 + d * 0.16, 11, rag * 1.5), deep, { op: 0.26, k: 0.8 });
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, t = f.r(); f.flat(lens([xc + s * hw * (0.98 + t * 0.32), y + rnd(f, -0.3, 0.6) * d], rnd(f, 14, 46) * (1.1 - t * 0.7), rnd(f, 1.6, 4)), deep, { op: 0.3 * (1.1 - t) }); }
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = xc + s * hw * rnd(f, 0.82, 1.2), yy = y + rnd(f, -0.2, 0.62) * d, l = rnd(f, 10, 34); f.stroke([[x - l, yy], [x, yy - 1.2], [x + l, yy + 0.6]], 1.8, sky, { op: 0.5 }); }
  }
  const body = sheet(f, xc, hw * 0.84, y0, y1, 9, rag);
  f.flat(body, col, { k: 0.8 });
  clipDraw(f, E.smooth(body, true, 0.8), () => {
    f.flat([[x0 - 80, y + d * 0.12], [xc - hw * 0.4, y + d * 0.2], [xc + hw * 0.2, y + d * 0.1], [x1 + 80, y + d * 0.16], [x1 + 80, y1 + 30], [x0 - 80, y1 + 30]], deep, { op: 0.55 });
    // rows of wavelets, small and close far off, long and open near: a dark trough, a lit back, never two alike
    const rows = o.rows || Math.max(5, Math.round(d / 13));
    for (let i = 0; i < rows; i++) { const t = (i + 0.4) / rows, yy = y0 + (y1 - y0) * Math.pow(t, 1.15), l = 18 + 52 * t; let x = x0 - 20 - f.r() * 60;
      while (x < x1 + 20) { const L = l * rnd(f, 0.55, 1.6), h = 1.6 + 4.6 * t * rnd(f, 0.6, 1.2); x += L * rnd(f, 0.9, 1.7); const j = Math.min(9, d / 22); if (f.r() < 0.2) { x += L; continue; } const c = [x, yy + rnd(f, -j, j)];
        f.stroke([[c[0] - L, c[1] + h * 0.9], [c[0] - L * 0.2, c[1] + h * 1.5], [c[0] + L, c[1] + h * 0.7]], h * 1.3, deep, { op: 0.8 });
        f.stroke([[c[0] - L * 0.8, c[1] + h * 0.1], [c[0] + L * 0.1, c[1] - h * 0.6], [c[0] + L * 0.85, c[1] + h * 0.15]], h * 0.9, sky, { op: 0.32 + 0.34 * f.r() });
        if (f.r() < 0.35) f.line([[c[0] - L * 0.5, c[1] - h * 0.35], [c[0] + L * 0.1, c[1] - h * 0.95], [c[0] + L * 0.55, c[1] - h * 0.3]], 1.1, foam, { op: 0.6 }); } }
  });
  // its lip: ink where the water is thick enough to cast a line, broken, on the near side only
  { const m = body.length / 2; for (const arm of [body.slice(4, m), body.slice(m).reverse().slice(4)]) for (let i = 0; i + 2 < arm.length + 0; i += 2) f.line([arm[i], arm[i + 1], arm[i + 2]].map(p => [p[0], p[1] + 1]), 1.5, INK, { op: 0.6, k: 0.8 }); }
  // the near lip laps over the floor: a thin scalloped edge of foam with its shadow under it
  if (o.foam !== 0) { const q = []; const n = 13; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; q.push([xc + t * hw * 0.74, y + d * 0.58 * Math.pow(1 - Math.pow(Math.abs(t), 2.4) * 0.8, 0.5) + rnd(f, -3, 3)]); }
    for (let i = 0; i < n; i++) if (f.r() < 0.55) { const s0 = f.r() * 0.5, a = lerp(q[i], q[i + 1], s0), b = lerp(q[i], q[i + 1], Math.min(1.5, s0 + 0.35 + f.r() * 0.9)), m = add(lerp(a, b, 0.5), [rnd(f, -6, 6), rnd(f, 1, 6)]); f.stroke([add(a, [0, 3]), add(m, [0, 3]), add(b, [0, 3])], 3.4, INK, { op: 0.35 }); f.stroke([a, m, b], rnd(f, 2, 4.4), foam, { op: 0.75 }); } }
}
// foam lying along a line: one ragged lace with lumps on its upper edge and holes in it, thinning at both ends
function foamLine(f, pts, w, o = {}) {
  const col = o.col || '#dfe6e4', sh = o.sh || '#8fa0a6', R = rib(pts, pts.map(() => w / 2), 6), up = [], dn = [], n = o.n || Math.max(8, Math.round(R.L / (w * 0.75)));
  for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(Math.PI * clamp(u, 0.02, 0.98)), 0.55), q = R.at(u), s = (q.n[1] > 0 ? -1 : 1) * e; up.push(add(q.p, mul(q.n, s * w * rnd(f, 0.25, 0.85)))); dn.push(add(q.p, mul(q.n, -s * w * rnd(f, 0.1, 0.42)))); }
  const poly = [...up, ...dn.reverse()];
  f.flat(poly.map(p => add(p, [0, w * 0.2])), o.under || '#141b21', { op: 0.45 });
  f.flat(poly, col, { op: o.op ?? 0.95 });
  clipDraw(f, poly, () => { f.flat([...dn.map(p => add(p, [0, -w * 0.12])), ...[...dn].reverse().map(p => add(p, [0, w]))], sh, { op: 0.8 }); for (let i = 0; i < n * 0.8; i++) { const q = R.on(f.r(), rnd(f, -0.6, 0.5)); f.flat(lens(q, rnd(f, 2, 5) * (w / 14 + 0.4), rnd(f, 1, 2.4)), sh, { op: 0.9 }); } });
  for (let i = 0; i < n - 1; i++) if (f.r() < 0.55) f.line([up[i], up[i + 1]], 1, INK, { op: 0.45 });
  for (let i = 0; i < n * 0.5; i++) { const q = R.at(f.r()), r = rnd(f, 0.8, 2.2); f.flat(ell(add(q.p, [rnd(f, -6, 6), -w * rnd(f, 0.7, 1.7)]), r * 1.2, r, 0, 6), col, { op: 0.9 }); }
}
// a tongue of water thrown up: thick at its root, bent, coming apart into drops
function jet(f, p, h, lean, w, o = {}) {
  const col = o.col || '#a9bac0', lit = o.lit || '#eef3f0', b = add(p, [lean * 0.25, -h * 0.5]), c = add(p, [lean, -h]);
  const poly = [[p[0] - w, p[1] + 3], add(b, [-w * 0.42, 0]), [...c, 1], add(b, [w * 0.4, -h * 0.04]), [p[0] + w, p[1] + 3]];
  f.flat(poly, INK, { stroke: INK, sw: 2.4, op: 0.8 }); f.flat(poly, col);
  f.stroke([add(p, [w * 0.15, 0]), add(b, [w * 0.12, 0]), lerp(b, c, 0.8)], w * 0.5, lit, { op: 0.9 });
  for (let i = 0; i < 3; i++) { const q = add(c, [lean * (0.12 + i * 0.16) + rnd(f, -4, 4), -h * (0.06 + i * 0.09) + i * i * 4]), r = Math.max(1.2, w * (0.3 - i * 0.06)); f.flat(ell(q, r, r * 1.35, lean / 60, 8), col, { stroke: INK, sw: 0.8 }); f.flat(ell(add(q, [r * 0.3, -r * 0.4]), r * 0.35, r * 0.4, 0, 5), lit); }
}
// where a body leaves the water: jets along the front of its ring, and the churned foam at their feet. back: drawn first,
// behind the body
function splash(f, c, rx, o = {}) {
  const ry = o.ry || rx * 0.17, n = o.n || 7, h = o.h || rx * 0.35;
  if (o.back) { for (let i = 0; i < n - 2; i++) { const t = (i + 0.6) / (n - 2) * 2 - 1; jet(f, add(c, [t * rx, -ry * Math.sqrt(1 - t * t * 0.9)]), h * rnd(f, 0.5, 1), t * h * 0.5, rx * 0.055 * rnd(f, 0.8, 1.3), o); } foamLine(f, [[c[0] - rx * 1.1, c[1]], [c[0] - rx * 0.5, c[1] - ry], [c[0] + rx * 0.4, c[1] - ry], [c[0] + rx * 1.1, c[1]]], 13, o); return; }
  for (let i = 0; i < n; i++) { const t = (i + 0.5 + rnd(f, -0.25, 0.25)) / n * 2 - 1, e = 1 - Math.abs(t) * 0.25; jet(f, add(c, [t * rx, ry * Math.sqrt(1 - t * t * 0.95)]), h * e * rnd(f, 0.45, 1.1), t * h * 0.75 + rnd(f, -6, 6), rx * 0.06 * rnd(f, 0.7, 1.4), o); }
  foamLine(f, [[c[0] - rx * 1.25, c[1] + 1], [c[0] - rx * 0.6, c[1] + ry * 0.75], [c[0], c[1] + ry * 1.05], [c[0] + rx * 0.6, c[1] + ry * 0.75], [c[0] + rx * 1.25, c[1] + 1]], o.fw || Math.max(13, rx * 0.16), o);
  foamLine(f, [[c[0] - rx * 1.7, c[1] + ry * 1.0], [c[0] - rx * 0.7, c[1] + ry * 1.75], [c[0] + rx * 0.3, c[1] + ry * 1.95], [c[0] + rx * 1.3, c[1] + ry * 1.4]], Math.max(6, rx * 0.06), Object.assign({}, o, { op: 0.7 }));
}

// ---- steam and breath: rolls that thin as they rise, each a hooked stroke of white with a darker belly, no polygons
function steam(f, p, h, w, o = {}) {
  const col = o.col || '#e8e6e2', op = o.op ?? 0.34, n = o.n || 9, sway = o.sway ?? w * 0.6;
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = p[1] - h * t, x = p[0] + Math.sin(t * 5 + (o.ph || 0)) * sway * t + rnd(f, -0.2, 0.2) * w, r = w * (0.42 + 0.75 * t) * rnd(f, 0.8, 1.15); glow(f, [x, y], r, r * 0.8, col, op * Math.pow(1 - t, 0.7) * (0.75 + 0.5 * f.r())); }
  // the drawn line in it: a few open curls, thin
  for (let i = 0; i < (o.curls ?? 3); i++) { const t = 0.15 + 0.6 * i / Math.max(1, (o.curls ?? 3)), x = p[0] + Math.sin(t * 5 + (o.ph || 0)) * sway * t, y = p[1] - h * t, r = w * (0.22 + 0.3 * t), s = i % 2 ? 1 : -1; f.stroke([[x - s * r * 0.9, y + r * 1.1], [x - s * r * 0.95, y - r * 0.1], [x - s * r * 0.1, y - r * 0.75], [x + s * r * 0.6, y - r * 0.2], [x + s * r * 0.25, y + r * 0.25]], 2.2, col, { op: op * 1.3 * (1 - t) }); }
}

// STEAM as it really hangs: a column (points of its outline) torn and drawn upward by noise that is stretched along its rise,
// thick at its root and gone at its top. One filter, so no puffs, no rings, no edges.
function vapour(f, pts, o = {}) {
  const b = E.bbox(pts), id = f.id('vp'), s = o.k || 1, S = Math.floor(f.r() * 900) + 1, m = 130 * s, x = b[0] - m, y = b[1] - m, w = b[2] - b[0] + 2 * m, h = b[3] - b[1] + 2 * m, n = v => v.toFixed(5), g = f.id('vg');
  f.defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${b[3]}" x2="0" y2="${b[1]}"><stop offset="0" stop-color="${o.col || '#e9e5e0'}" stop-opacity="${o.root ?? 0.3}"/><stop offset="0.18" stop-color="${o.col || '#e9e5e0'}" stop-opacity="1"/><stop offset="0.6" stop-color="${o.col || '#e9e5e0'}" stop-opacity="0.7"/><stop offset="1" stop-color="${o.col || '#e9e5e0'}" stop-opacity="0"/></linearGradient>`);
  f.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}"><feGaussianBlur in="SourceGraphic" stdDeviation="${(24 * s).toFixed(1)}" result="b"/><feTurbulence type="fractalNoise" baseFrequency="${n(0.0075 / s)} ${n(0.0034 / s)}" numOctaves="4" seed="${S}" result="n"/><feDisplacementMap in="b" in2="n" scale="${(190 * s).toFixed(0)}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="${n(0.013 / s)} ${n(0.0048 / s)}" numOctaves="5" seed="${S + 7}" result="t"/><feColorMatrix in="t" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.6 0 0 0 -1.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`);
  f.raw(`<path d="${E.smooth(pts)}" fill="url(#${g})" opacity="${o.op ?? 0.6}" filter="url(#${id})"/>`);
}
// thin veils of steam drawn as lines: long S strokes that swell and thin, no two together
function wisps(f, p, h, w, n, o = {}) {
  const col = o.col || '#efece8', op = o.op ?? 0.3; for (let i = 0; i < n; i++) { const x = p[0] + rnd(f, -1, 1) * w, l = h * rnd(f, 0.45, 1), y = p[1] - rnd(f, 0, 0.35) * h, s = (f.r() < 0.5 ? -1 : 1) * rnd(f, 0.16, 0.36) * w * 0.6 + rnd(f, 8, 26); f.stroke([[x, y], [x + s, y - l * 0.22], [x - s * 0.5, y - l * 0.48], [x + s * 0.8, y - l * 0.74], [x + s * 0.1, y - l]], rnd(f, 5, 15) * (o.k || 1), col, { op: op * rnd(f, 0.5, 1) }); }
}

// ---- timber: a squared beam from a to b with a lit top or side face, grain that follows it, end grain, checks and wear
function beam(f, a, b, w, o = {}) {
  const d = norm(sub(b, a)), n = [d[1], -d[0]], L = E.len(sub(b, a)), col = o.col || '#4c3d30', s = o.s ?? 1, face = o.face ?? 0.3; // s: the side (+n or -n) the narrow face shows on
  const pt = (t, v) => add(add(a, mul(d, t * L)), mul(n, v * w / 2)), N = Math.max(5, Math.round(L / 60)), ed = v => Array.from({ length: N + 1 }, (_, i) => pt(i / N, v + (i % N ? rnd(f, -0.05, 0.05) : 0)));
  const A = ed(1), B = ed(-1), poly = [...A, ...B.reverse()].map((p, i) => (i === 0 || i === N || i === N + 1 || i === 2 * N + 1) ? [...p, 1] : p);
  f.part(poly, Object.assign({ fill: col, shadow: mix(col, '#0e0b10', 0.72), light: mix(col, '#fff', 0.18), shade: 0.22, tex: 'wood' + f.o.seed, texOp: 0 }, o.look || {}));
  clipDraw(f, poly, () => {
    const v0 = s > 0 ? 1 - face * 2 : -1 + face * 2; f.flat([pt(-0.02, v0), pt(0.3, v0 + 0.03), pt(0.7, v0 - 0.03), pt(1.02, v0), pt(1.02, s * 1.2), pt(-0.02, s * 1.2)], o.faceCol || mix(col, '#0e0b10', 0.55), { op: 0.85 });
    f.line([pt(0, v0), pt(0.3, v0 + 0.03), pt(0.7, v0 - 0.03), pt(1, v0)], 1.7, INK, { op: 0.8 }); f.line([pt(0, v0 - s * 0.05), pt(0.3, v0 + 0.03 - s * 0.05), pt(0.7, v0 - 0.03 - s * 0.05), pt(1, v0 - s * 0.05)], 1.6, mix(col, '#fff', 0.4), { op: 0.5 });
    const g = Math.round(L * w / 900) + 4; for (let i = 0; i < g; i++) { const t = f.r(), v = rnd(f, -0.95, 0.95), l = rnd(f, 0.05, 0.22) * Math.min(1, 260 / L + 0.25), k = rnd(f, -0.05, 0.05); f.stroke([pt(t, v), pt(t + l * 0.5, v + k), pt(t + l, v + k * 0.3)], rnd(f, 1.4, 3), i % 3 ? mix(col, '#0e0b10', 0.65) : mix(col, '#fff', 0.32), { op: i % 3 ? 0.65 : 0.4 }); }
    for (let i = 0; i < (o.knots ?? Math.round(L / 260)); i++) { const c = pt(rnd(f, 0.1, 0.9), rnd(f, -0.7, 0.1) * s); f.stroke([add(c, mul(d, -w * 0.28)), add(c, mul(n, w * 0.09)), add(c, mul(d, w * 0.3))], w * 0.12, mix(col, '#0e0b10', 0.7), { op: 0.75 }); f.line([add(add(c, mul(d, -w * 0.4)), mul(n, -w * 0.05)), add(c, mul(n, -w * 0.15)), add(add(c, mul(d, w * 0.42)), mul(n, -w * 0.05))], 1, mix(col, '#fff', 0.3), { op: 0.5 }); }
  });
  return { pt, d, n, L, poly };
}
// snow lying on an edge that runs from p to q (the upper side of a thing): heaped, sagging, a blue shade under it
function snowOn(f, pts, h, o = {}) {
  const up = [], R = rib(pts, pts.map(() => 1), 6), n = o.n || Math.max(6, Math.round(R.L / 16)), a = [], b = [];
  for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(Math.PI * clamp(u, 0.03, 0.97)), 0.4), q = R.at(u).p; a.push(add(q, [0, -h * e * rnd(f, 0.55, 1.1)])); b.push(add(q, [0, h * 0.32 * rnd(f, 0.2, 1.3) * e])); }
  const poly = [...a, ...b.slice().reverse()];
  f.part(poly, { fill: o.col || '#d5dfe6', shadow: o.sh || '#7387a0', light: '#f4f8fa', shade: 0.42, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false, maxShade: h * 0.5 });
  if (o.ice) for (let i = 0; i < n; i++) if (f.r() < o.ice) icicle(f, b[i], rnd(f, h * 0.7, h * 2.4), rnd(f, 3, 6));
  return poly;
}
function icicle(f, p, l, w) { const poly = [[p[0] - w, p[1] - 2], [p[0] - w * 0.55, p[1] + l * 0.4], [p[0] + rnd(f, -1, 1), p[1] + l, 1], [p[0] + w * 0.45, p[1] + l * 0.42], [p[0] + w, p[1] - 2]]; f.flat(poly, '#a9c0d2', { stroke: '#26344a', sw: 1.3, op: 0.94 }); f.line([[p[0] + w * 0.3, p[1]], [p[0] + w * 0.12, p[1] + l * 0.6]], Math.max(1, w * 0.3), '#f2f8fb', { op: 0.9 }); }
// a crack with fire in it: dark lips, an orange run, a hot thread that comes and goes. pts in order
function ember(f, pts, w, o = {}) {
  f.stroke(pts, w * 2.1, o.dark || '#120a08'); f.stroke(pts, w, o.col || '#c25a1c'); const n = pts.length; for (let i = 0; i < n - 1; i++) if (f.r() < 0.75) f.stroke([lerp(pts[i], pts[i + 1], 0.1), lerp(pts[i], pts[i + 1], 0.55), lerp(pts[i], pts[i + 1], 0.95)], w * 0.4, '#f0a848', { op: 0.95 });
}
// a drop hanging and one falling
function drip(f, p, s = 1, col = '#a8c4d0') { f.flat([add(p, [-1.6 * s, 0]), add(p, [1.6 * s, 0]), add(p, [0, 8 * s])], col, { op: 0.85 }); f.flat(ell(add(p, [0, 16 * s]), 1.9 * s, 3.2 * s, 0, 7), col, { op: 0.9 }); }
// rope with a lay: twisted strands seen as slanted ticks between a dark and a lit side
function rope(f, pts, w, o = {}) {
  const col = o.col || '#8d7a56', R = rib(pts, pts.map(() => w / 2), 8);
  f.line(R.C, w + 2.4, INK); f.line(R.C, w, col); f.line(R.edge(0, 1, -0.55, 30), w * 0.36, mix(col, '#0e0b10', 0.55), { op: 0.7 });
  const n = Math.round(R.L / (w * 0.95)); for (let i = 1; i < n; i++) { const u = i / n; f.line([R.on(u, 0.95), R.on(u + 0.35 / n, 0), R.on(u + 0.9 / n, -0.95)], Math.max(0.9, w * 0.15), INK, { op: 0.65 }); if (i % 2) f.line([R.on(u + 0.35 / n, 0.7), R.on(u + 0.6 / n, 0.1)], Math.max(0.8, w * 0.16), mix(col, '#fff', 0.45), { op: 0.6 }); }
  if (o.fray) { const q = R.at(1); for (let i = -2; i <= 2; i++) f.stroke([q.p, add(add(q.p, mul(q.d, w * 1.1)), mul(q.n, i * w * 0.2)), add(add(q.p, mul(q.d, w * rnd(f, 1.6, 2.6))), mul(q.n, i * w * 0.55))], w * 0.3, col); }
  return R;
}
// chain hanging or lying along pts: links seen flat and edge-on by turns
function chain(f, pts, w, o = {}) {
  const col = o.col || '#5a5c60', R = rib(pts, pts.map(() => w / 2), 8), n = Math.max(2, Math.round(R.L / (w * 1.25)));
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) if (i % 2 === pass) { const q = R.at((i + 0.5) / n), a = Math.atan2(q.d[1], q.d[0]);
    if (pass) { f.line([add(q.p, mul(q.d, -w * 0.8)), add(q.p, mul(q.d, w * 0.8))], w * 0.62, INK); f.line([add(q.p, mul(q.d, -w * 0.72)), add(q.p, mul(q.d, w * 0.72))], w * 0.36, col); f.line([add(add(q.p, mul(q.d, -w * 0.5)), [0, -w * 0.1]), add(add(q.p, mul(q.d, w * 0.4)), [0, -w * 0.1])], w * 0.12, mix(col, '#fff', 0.55), { op: 0.8 }); }
    else { const e = ell(q.p, w * 0.86, w * 0.5, a, 12), l = e.concat([e[0]]); f.line(l, w * 0.44, INK); f.line(l, w * 0.24, col); f.line(e.slice(8, 12), w * 0.1, mix(col, '#fff', 0.55), { op: 0.8 }); } }
}
// light on a body drawn with rib(): the side turned from the light darkens as far as it is turned, with hatching that goes
// round the form at the shade's edge, and a broken wet light on the other side. l points toward the light
function roundLight(f, R, l, o = {}) {
  l = norm(l); const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, n = o.n || 44, sh = o.sh || '#10141c', lit = o.lit || '#b9cbd8', deep = o.deep ?? 0.8, op = o.op ?? 0.6, edge = [];
  const s = u => { const q = R.at(u); return q.n[0] * l[0] + q.n[1] * l[1]; };
  for (const sg of [1, -1]) { const a = u => Math.pow(Math.max(0, -sg * s(u) + 0.08), 0.75), v1 = u => sg * (1.04 - deep * a(u) * 1.15);
    f.flat(R.band(u0, u1, sg * 1.25, v1, n), sh, { op });
    f.flat(R.band(u0, u1, sg * 1.25, u => sg * (1.06 - deep * a(u) * 0.55), n), sh, { op: op * 0.75 });
    const m = Math.round(R.L * (u1 - u0) / (o.gap || 11)); for (let i = 0; i < m; i++) { const u = u0 + (u1 - u0) * (i + f.r() * 0.6) / m, k = a(u); if (k < 0.12) continue; const v = v1(u); f.stroke([R.on(u - 0.004, v + sg * 0.1), R.on(u, v - sg * 0.1 * (1 + f.r())), R.on(u + 0.004, v - sg * (0.16 + 0.24 * f.r()) * k)], o.hw || 1.7, sh, { op: 0.7 }); }
  }
  // the wet light: runs of it, never one line from end to end
  const m = o.runs ?? 9; for (let i = 0; i < m; i++) { const a = u0 + (u1 - u0) * (i + 0.1 + 0.2 * f.r()) / m, b = a + (u1 - u0) / m * rnd(f, 0.4, 0.8), sg = s((a + b) / 2) > 0 ? 1 : -1, k = Math.abs(s((a + b) / 2)); if (k < 0.25) continue; f.stroke(R.edge(a, b, sg * (0.62 + 0.16 * k), 6), (o.lw || 6) * k * rnd(f, 0.6, 1.1), lit, { op: o.lop ?? 0.5 }); }
}
// ---- A HEAD in three-quarter view, facing right (o.dir -1: left), S about half its height; P a palette from kit_flesh3 pal(). Each is
// one's own by fat, gaunt, jaw, nose [length, drop], eyes shut / half / open, mouth bawl / slack / smirk / set, brow lines, frown,
// ear, browC, lipU, lipL, wet: false, behind(q) drawn first (hair), inFace(q) drawn inside the face's outline
function head(f, HC, a, S, P, o = {}) {
    const D = require('./kit_flesh3'), SK = (p, q = {}) => Object.assign({ fill: p.c, shadow: p.d, light: p.l, shade: 0.14, maxShade: 24, tex: 'mottle' + f.o.seed, texOp: 0.16, gritOp: 0.35, inkW: 2.2, inkHeavy: 4.2 }, q);
    const dir = o.dir || 1, fr = frame([0, 0], a, S), hF = v => v.map(p => { const q = fr([p])[0]; return p[2] ? [HC[0] + q[0] * dir, HC[1] + q[1], 1] : [HC[0] + q[0] * dir, HC[1] + q[1]]; }), G = (v, l) => f.part(hF(v), Object.assign({ cast: false, hatch: false, k: 0.95 }, l)), FL = (v, c, op = 1) => f.flat(hF(v), c, { op }), k = S / 94, ST = (v, w, c = INK, op = 1) => f.stroke(hF(v), w * k * 1.35, c, { op }), LN = (v, w, c = INK, op = 1) => f.line(hF(v), w * k * 1.2, c, { op });
    const lipU = o.lipU || '#a65a54', lipL = o.lipL || '#bb726a', gaunt = o.gaunt || 0, ft = o.fat ?? 1, jw = o.jaw ?? 1, l1 = dir > 0; // the light falls from the right: on a face turned left the face itself is in shade
    const face = [[-0.78, 0.5 * ft], [-0.86, 0.0], [-0.76, -0.6], [-0.42, -1.02], [0.1, -1.16], [0.54, -1.02], [0.8, -0.68], [0.87, -0.42], [0.8, -0.24], [0.84, -0.06], [0.9 + 0.09 * ft, 0.16], [0.9 + 0.08 * ft, 0.42], [0.86, 0.64], [0.86, 0.8 * jw], [0.76, 1.0 * jw], [0.48, 1.13 * jw], [0.12, 1.14 * jw], [-0.3, 1.02 * jw], [-0.62, 0.84]];
    if (o.behind) o.behind({ hF, ST, FL, LN, G });
    G(face, SK(P, { inkW: 2.2, inkHeavy: 4, cast: o.cast !== false, shade: 0.12, maxShade: 14 }));
    clipDraw(f, hF(face), () => {
      if (l1) { FL([[-1, -1.2], [-0.5, -1.1], [-0.4, -0.4], [-0.42, 0.3], [-0.22, 0.8], [0.1, 1.24], [-1, 1.24]], P.d, 0.8); FL([[-1, -1.2], [-0.7, -1], [-0.6, 0.2], [-0.42, 0.8], [-0.2, 1.24], [-1, 1.24]], P.dd, 0.5); } else { FL([[0.5, -1.1], [1.1, -0.9], [1.1, 1.24], [0.2, 1.24], [0.5, 0.7], [0.62, 0.3], [0.54, -0.3]], P.d, 0.7); FL([[-0.7, -0.9], [-0.3, -1.1], [-0.2, -0.4], [-0.3, 0.4], [-0.6, 0.6]], P.l, 0.45); }
      D.hatch(f, hF([[-0.56, -0.8], [-0.5, 0.1], [-0.3, 0.8]]), hF([[-0.28, -0.8], [-0.24, 0.1], [0.0, 0.76]]), 17, { op: 0.4, w: 1.5 });
      FL([[-0.1, -0.98], [0.36, -1.0], [0.64, -0.76], [0.58, -0.56], [0.2, -0.58], [-0.1, -0.7]], P.l, l1 ? 0.6 : 0.3); FL([[-0.02, 0.2], [0.24, 0.1], [0.5, 0.2], [0.54, 0.4], [0.3, 0.54], [0.0, 0.44]], P.l, l1 ? 0.6 : 0.3); FL([[0.02, 0.28], [0.3, 0.22], [0.5, 0.38], [0.32, 0.54], [0.06, 0.48]], o.flush || '#b5534c', o.flush === null ? 0.001 : 0.25);
      FL([[-0.06, -0.36], [0.24, -0.48], [0.54, -0.36], [0.56, -0.06], [0.24, 0.04], [-0.06, -0.06]], P.d, 0.75); FL([[0.7, -0.4], [0.86, -0.4], [0.86, -0.04], [0.72, -0.04]], P.d, 0.75);
      ST([[0.58, 0.36], [0.42, 0.5], [0.4, 0.7], [0.46, 0.88]], 4, P.dd, 0.8); ST([[0.67, 0.4], [0.51, 0.52], [0.49, 0.68]], 3, P.l, 0.6); ST([[-0.36, 0.5], [-0.1, 0.78], [0.26, 0.95]], 4, P.dd, 0.6);
      for (const [y, x0, x1] of o.brow || [[-0.74, 0.0, 0.56], [-0.62, 0.04, 0.64]]) ST([[x0, y], [(x0 + x1) / 2, y - 0.05], [x1, y + 0.02]], 2.2, P.dd, 0.7); for (const v of [[[-0.02, -0.16], [-0.18, -0.22], [-0.3, -0.18]], [[-0.02, -0.06], [-0.18, 0.0], [-0.28, 0.1]]]) ST(v, 1.8, P.dd, 0.65);
      if (gaunt) { FL([[0.1, 0.4], [0.4, 0.42], [0.46, 0.62], [0.3, 0.86], [0.02, 0.8]], P.dd, 0.6 * gaunt); ST([[-0.1, 0.24], [0.2, 0.34], [0.46, 0.3]], 5, P.l, 0.6 * gaunt); FL([[-0.5, -0.6], [-0.2, -0.7], [-0.14, -0.3], [-0.4, -0.2]], P.dd, 0.4 * gaunt); }
      if (o.inFace) o.inFace({ hF, ST, FL, LN, G });
    });
    // eyes
    const op = o.eyes === 'open' ? 0.1 : o.eyes === 'half' ? 0.045 : 0; for (const [x, w] of [[0.26, 0.21], [0.79, 0.1]]) { const y = -0.15; if (op) { FL([[x - w, y + 0.02], [x - w * 0.3, y - op * 0.9], [x + w * 0.5, y - op * 0.8], [x + w, y + 0.03], [x + w * 0.4, y + 0.1], [x - w * 0.4, y + 0.1]], '#d3c9bb'); FL(ell([x + w * 0.3, y + 0.02], w * 0.3, 0.07, 0, 10), '#4b3a34'); FL(ell([x + w * 0.34, y + 0.01], w * 0.12, 0.034, 0, 7), '#0d0a0c'); FL(ell([x + w * 0.42, y - 0.02], w * 0.07, 0.016, 0, 5), '#fff'); }
      const lid = y + 0.03 - op * 0.6, bot = op ? lid : y + 0.09; G([[x - w * 1.12, y + 0.04], [x - w * 0.8, y - 0.12 - op * 0.5], [x, y - 0.18 - op * 0.5], [x + w * 0.8, y - 0.12 - op * 0.5], [x + w * 1.1, y + 0.04], [x + w * 0.5, bot - 0.01], [x - w * 0.4, bot]], SK(P, { shade: 0.3, maxShade: 6, inkW: 1.5, inkHeavy: 2 })); ST([[x - w * 1.1, y + 0.04], [x - w * 0.3, bot], [x + w * 0.5, bot - 0.005], [x + w * 1.1, y + 0.05]], 3, INK); ST([[x - w, y + 0.2], [x, y + 0.28], [x + w * 0.9, y + 0.2]], 2.6, P.dd, 0.65); if (o.brows !== false) ST(o.frown ? [[x - w * 1.1, y - 0.24], [x, y - 0.27], [x + w * 1.1, y - 0.12]] : [[x - w * 1.1, y - 0.2], [x, y - 0.32], [x + w * 1.1, y - 0.2]], 4, o.browC || '#4d3a38', 0.85); }
    // nose
    { const n = o.nose || [1, 1], t = 0.92 + 0.12 * n[0], y = 0.3 * n[1], no = [[0.5, -0.26], [0.66, -0.3], [0.76 + 0.05 * n[0], -0.1], [t - 0.06, 0.1], [t, y - 0.04], [t - 0.03, y + 0.06], [0.88, y + 0.11], [0.76, y + 0.1], [0.62, y + 0.14], [0.5, y + 0.07], [0.5, y - 0.06], [0.58, 0.08], [0.56, -0.08]]; G(no, SK(P, { inkW: 0, inkHeavy: 0, shade: 0.1 })); clipDraw(f, hF(no), () => { FL([[0.48, -0.2], [0.6, -0.1], [0.66, 0.1], [0.7, y], [0.6, y + 0.2], [0.4, y + 0.1]], P.d, 0.75); FL([[0.68, -0.2], [0.78, -0.08], [t - 0.04, y - 0.08], [0.88, y - 0.04], [0.75, 0.08]], P.l, l1 ? 0.8 : 0.4); if (o.red) FL([[0.8, 0.06], [t, 0.1], [t, y + 0.1], [0.76, y + 0.1]], '#a8443e', 0.4); }); LN(no.slice(1, 8), 2.4); ST([[0.53, y + 0.08], [0.48, y - 0.02], [0.54, 0.12]], 2.8, INK, 0.8); FL(ell([0.79, y + 0.075], 0.055, 0.028, 0.1, 8), INK); }
    // mouth
    const mo = o.mouth || 'set';
    if (mo === 'bawl') { const m = [[0.38, 0.66], [0.56, 0.57], [0.76, 0.55], [0.9, 0.62], [0.92, 0.8], [0.84, 0.98], [0.62, 1.03], [0.44, 0.92]]; G(m, { fill: '#2c1014', shadow: '#0f0508', shade: 0.35, inkW: 2, inkHeavy: 3 }); clipDraw(f, hF(m), () => { G([[0.42, 1.02], [0.54, 0.86], [0.74, 0.83], [0.88, 0.92], [0.84, 1.2], [0.4, 1.2]], { fill: '#a0524e', shadow: '#54242a', light: '#cf8a7e', shade: 0.4, inkW: 1.4, inkHeavy: 2 }); for (const [x, w, h] of [[0.49, 0.07, 0.045], [0.565, 0.07, 0.06], [0.71, 0.075, 0.05], [0.79, 0.07, 0.06], [0.86, 0.05, 0.04]]) G([[x - w / 2, 0.5], [x + w / 2, 0.5], [x + w * 0.42, 0.56 + h, 1], [x - w * 0.42, 0.56 + h * 0.9, 1]], { fill: '#c9bd9c', shadow: '#6d6148', shade: 0.35, inkW: 1.3, inkHeavy: 1.8 }); }); ST([[0.36, 0.64], [0.56, 0.54], [0.76, 0.52], [0.92, 0.6]], 3.4, lipU); ST([[0.44, 0.96], [0.64, 1.08], [0.86, 1.0]], 4.4, lipL); ST([[0.3, 0.5], [0.24, 0.68], [0.32, 0.9]], 4, P.dd, 0.8); }
    else if (mo === 'slack') { G([[0.52, 0.68], [0.68, 0.6], [0.86, 0.66], [0.84, 0.8], [0.7, 0.86], [0.56, 0.8]], { fill: '#2c1014', shadow: '#0f0508', shade: 0.35, inkW: 1.6, inkHeavy: 2.4 }); ST([[0.5, 0.66], [0.68, 0.58], [0.88, 0.64]], 3.4, lipU); ST([[0.54, 0.82], [0.7, 0.9], [0.86, 0.82]], 4.4, lipL); f.stroke(hF([[0.56, 0.82], [0.54, 0.96], [0.56, 1.12]]), 3, '#e8e2da', { op: 0.75 }); }
    else { const up = mo === 'smirk' ? -0.05 : 0.04; G([[0.5, 0.66], [0.62, 0.6], [0.7, 0.62], [0.78, 0.6], [0.89, 0.65], [0.76, 0.68], [0.62, 0.685]], { fill: lipU, shadow: P.dd, shade: 0.3, inkW: 1.2, inkHeavy: 1.7 }); G([[0.52, 0.68], [0.68, 0.69], [0.87, 0.665], [0.8, 0.76], [0.68, 0.79], [0.58, 0.76]], { fill: lipL, shadow: P.dd, light: P.l, shade: 0.35, inkW: 1.2, inkHeavy: 1.7 }); ST([[0.42, 0.67 + up], [0.52, 0.68], [0.7, 0.69], [0.88, 0.665], [0.94, 0.65 + up]], 3, INK); if (mo === 'set') for (const x of [0.58, 0.72, 0.82]) ST([[x, 0.69], [x + 0.01, 0.76]], 2, '#5c1a20', 0.8); }
    // the ear
    if (o.ear) { G([[-0.4, -0.14], [-0.5, -0.24], [-0.66, -0.18], [-0.7, 0.04], [-0.6, 0.26], [-0.48, 0.34], [-0.38, 0.2]], SK(P, { fill: mix(P.c, '#b5534c', 0.25), shade: 0.34, inkW: 1.7, inkHeavy: 2.6 })); ST([[-0.46, -0.1], [-0.6, -0.1], [-0.61, 0.06], [-0.52, 0.18]], 2.6, P.dd, 0.9); }
    for (const [x, y] of o.wet === false ? [] : [[0.5, -0.66], [0.14, 0.36], [0.6, 1.06]]) if (f.r() < 0.8) { const p = hF([[x, y]])[0]; f.stroke([add(p, [0, -13]), p, add(p, [0, 4])], 3, '#f7efe8', { op: 0.75 }); f.flat(ell(add(p, [0, 6]), 3.2, 4.4, 0, 7), '#f1e8e2', { stroke: '#8a5a58', sw: 0.9 }); }
    return { hF, ST, FL, LN, G, S };
  }
// WOOD as root or branch: a strand on a centre line, black bark with grain that follows it, a lit side, knots
function strand(f, pts, hw, o = {}) {
  const col = o.col || '#2f2729', dk = o.dk || '#0f0c0e', lt = o.lt || '#77686a', R = rib(pts, hw, o.st || 9), p = R.band(0, 1, 1, -1, o.n || Math.max(20, Math.round(R.L / 14)));
  f.part(p, { fill: col, shadow: dk, light: lt, shade: 0.12, maxShade: 12, inkW: 2.2, inkHeavy: 4.6 });
  clipDraw(f, p, () => { roundLight(f, R, [0.6, -0.8], { sh: dk, deep: 0.86, op: 0.72, lw: 6, runs: Math.max(3, Math.round(R.L / 60)), lit: lt, lop: 0.7, hw: 1.9, gap: 10 });
    for (let i = 0; i < R.L / 6; i++) { const u = f.r(), v = rnd(f, -0.95, 0.95), l = rnd(f, 16, 60) / R.L; f.stroke([R.on(u, v), R.on(u + l * 0.5, v + rnd(f, -0.16, 0.16)), R.on(u + l, v + rnd(f, -0.1, 0.1))], rnd(f, 1.8, 3.8), i % 3 ? dk : lt, { op: i % 3 ? 0.8 : 0.5 }); }
    for (let i = 0; i < (o.knots ?? Math.round(R.L / 130)); i++) { const u = rnd(f, 0.1, 0.9), v = rnd(f, -0.5, 0.5), q = R.at(u), w = q.w * 0.42; for (const k of [1, 0.55]) f.stroke([R.on(u - w * 1.7 * k / R.L, v), R.on(u, v + 0.42 * k), R.on(u + w * 1.7 * k / R.L, v)], 3, dk, { op: 0.85 }); f.stroke([R.on(u - w * 1.5 / R.L, v - 0.1), R.on(u, v - 0.4), R.on(u + w * 1.5 / R.L, v - 0.1)], 2.6, lt, { op: 0.55 }); } });
  return R;
}
// a real eye that has opened where none should be: lids of whatever it opened in (o.lid), never a ring
function wildEye(f, c, r, a, o = {}) {
  const q = frame(c, a, r), k = o.k || 1; f.flat(q([[-1.6, 0.1], [-0.6, -0.98], [0.6, -1.02], [1.6, 0], [0.6, 0.84], [-0.6, 0.86]]), '#07060a', { op: 0.75 });
  f.part(q([[-1.3, 0.06, 1], [-0.5, -0.6 * k], [0.5, -0.64 * k], [1.3, 0, 1], [0.5, 0.56], [-0.5, 0.58]]), { fill: o.white || '#c3bca6', shadow: '#635c60', light: '#f0ebda', shade: 0.4, inkW: 1.6, inkHeavy: 2.4, cast: false, hatch: false });
  f.flat(q(ell([0.12, -0.02], 0.44, 0.52, 0, 12)), o.c || '#7a7240', { stroke: INK, sw: 1.5 }); f.flat(q(ell([0.16, -0.02], 0.16, 0.36, 0, 9)), '#08070a'); f.flat(q(ell([0.3, -0.24], 0.1, 0.09, 0, 6)), '#fff');
  if (o.lid) { const L = { fill: o.lid, shadow: o.lidD || '#0f0c0e', light: o.lidL || '#77686a', shade: 0.4, maxShade: r * 0.3, inkW: 1.6, inkHeavy: 2.8, cast: false, hatch: false }; f.part(q([[-1.7, 0.1], [-0.9, -0.86], [0.1, -1.2], [1.0, -0.8], [1.7, 0], [1.24, -0.04], [0.5, -0.62 * k], [-0.5, -0.58 * k], [-1.24, 0.1]]), L); f.part(q([[-1.5, 0.16], [-0.5, 0.62], [0.5, 0.6], [1.5, 0.06], [1.0, 0.72], [0.1, 0.98], [-0.9, 0.78]]), L); }
  f.line(q([[-1.4, 0.06], [-0.5, -0.66 * k], [0.5, -0.7 * k], [1.4, -0.02]]), Math.max(1.6, r * 0.11), INK);
}
// a garden mushroom: a stem with its skirt, a domed cap seen a little from below or above (o.tip), gills, dapples that follow the dome
function toadstool(f, p, a, s, col, o = {}) {
  const q = frame(p, a, s), t = o.tip ?? 0.24, w = o.w || 1, h = o.h || 1, dk = mix(col, '#2a1f34', 0.62), lt = mix(col, '#fffaf0', 0.55), b = o.bend || 0, st = o.stem || 46;
  const S = rib([[0, 6], [b * 0.4, -st * 0.45], [b, -st]], [8.4, 6.2, 6.6], 8).band(0, 1, 1, -1, 12); f.part(q(S), { fill: '#b9b0a4', shadow: '#5d5663', light: '#efe9dc', shade: 0.42, inkW: 1.6, inkHeavy: 3, cast: false }); for (const x of [-3, 1]) f.stroke(q([[x, 0], [x + b * 0.4, -st * 0.4], [x + b, -st * 0.86]]), 1.8 * s, '#5d5663', { op: 0.65 });
  const y = -st, c = v => v.map(z => [z[0] * w + b, z[1] * h + y, z[2] || 0]);
  f.part(q(c([[-9, 6], [0, 3], [9, 6], [12, 15], [4, 12], [0, 17], [-5, 12], [-12, 15]])), { fill: '#cfc7b8', shadow: '#5d5663', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false });
  const rim = [[-32, 0], [-18, 9 * t * 2.4], [0, 12 * t * 2.4], [18, 9 * t * 2.4], [32, 0]];
  f.part(q(c([[-33, 1], [-31, -14], [-18, -28], [0, -33], [19, -28], [31, -13], [33, 1], [18, 6], [0, 8], [-18, 6]])), { fill: col, shadow: dk, light: lt, shade: 0.4, maxShade: 11 * s, inkW: 1.8, inkHeavy: 3.6, castOp: 0.4 });
  if (t > 0) { f.flat(q(c([...rim, [18, -4], [0, -6], [-18, -4]])), '#a89c98', { stroke: INK, sw: 1.4 }); for (let i = -5; i <= 5; i++) f.line(q(c([[i * 5.6, -3 + Math.abs(i) * 0.5], [i * 3.2, 9 * t * 2.2 - Math.abs(i) * 0.6]])), 1.3, '#4b4250', { op: 0.8 }); }
  for (const [x, yy, r] of o.spots || [[-14, -18, 4.6], [3, -25, 4], [16, -15, 4.8], [-23, -8, 3], [6, -11, 3.2]]) f.flat(q(c([[x - r, yy + r * 0.3], [x - r * 0.3, yy - r * 0.6], [x + r * 0.8, yy - r * 0.4], [x + r * 0.9, yy + r * 0.4], [x, yy + r * 0.7]])), lt, { op: o.spot ?? 0.28 });
  f.stroke(q(c([[-20, -21], [-4, -29], [14, -27]])), 3.4 * s, '#fffdf4', { op: 0.5 });
}
// one layer where the same bone is drawn twice running
function tidy(f) { f.marks = f.marks.filter((m, i, a) => { const e = i + 1 < a.length ? a[i + 1].i : f.out.length; return e > m.i; }).filter((m, i, a) => !i || a[i - 1].bone !== m.bone); return f; }
module.exports = { strand, wildEye, toadstool, tidy, head, roundLight, K, E, INK, T2, split, side, clamp, rnd, clipDraw, fadeIn, soft, glow, rib, lens, sheet, water, foamLine, jet, splash, steam, vapour, wisps, beam, snowOn, icicle, ember, drip, rope, chain };
