// World IX, the Sexton Beetles, redrawn (2026-12-23). "They bury what they eat. In the barrow they never run short of either."
// A heap of new-dug earth, frozen in clods, and out of it one arm that nearly got there. Twelve burying beetles are putting it back.
// Built facing right (toward the company, so every live feeler points right). The beetles are solid: each is four domes on the ground
// plane (tail, wing cases, neck shield, head) seen from the same height, its bands and lights lie on the domes, its feet stand on the
// earth; no two are doing the same thing. Layers: heap, far beetles, arm and hand, the climber, near beetles, loose earth over the diggers.
'use strict';
const B = require('./kit_barrowC');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
const hull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = L => { const r = []; for (const p of L) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...h(P), ...h(P.slice().reverse())]; };
// one beetle. c its middle on the ground, a its heading, s half its length, el: how high we look from (sine: 1 straight down)
function beetle(f, c, a, s, o = {}) {
  const el = o.el ?? 0.62, ez = Math.sqrt(1 - el * el), P = (x, y, z) => { const r = rot([x * s, y * s], a); return [c[0] + r[0], c[1] + r[1] * el - z * s * ez]; };
  const BL = o.col || { c: '#292a2a', d: '#131415', l: '#646b6b', h: '#e4eae6' }, bone = o.bone || { c: '#c9bf9d', d: '#8b8062', l: '#ece5c8' }, k = s / 40;
  const near = Math.cos(a) >= 0 ? 1 : -1;   // the side (+y or -y in its own frame) turned to us
  const dome = (x0, x1, w, h, z0) => { const X = Array.from({ length: 9 }, (_, i) => x0 + (x1 - x0) * i / 8), S = (x, t) => P(x, w(x) * Math.cos(t), z0 + h(x) * Math.sin(t)); const pts = []; for (const x of X) for (let t = 0; t <= Math.PI + 0.01; t += Math.PI / 10) pts.push(S(x, t)); return { S, o: hull(pts), x0, x1 }; };
  // the angle round the dome where the light falls, and the visible range
  const ly = rot([f.L[0], f.L[1] / el], -a)[1], lit = near * ly > 0 ? 0 : 1, vis = t => near * Math.cos(t) * ez + Math.sin(t) * el > -0.02; let t0 = 0, t1 = Math.PI; while (!vis(t0)) t0 += 0.05; while (!vis(t1)) t1 -= 0.05;
  const T = u => near > 0 ? t0 + (t1 - t0) * u : t1 - (t1 - t0) * u;    // u 0: the edge nearest us, 1: the far edge
  const strip = (D, x0, x1, u0, u1, wob = 0) => { const n = 7, A = [], Q = []; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, q = wob * (i % 2 ? 1 : -0.6); A.push(D.S(x0 + q, T(u))); Q.push(D.S(x1 - q * 0.7, T(u))); } return [...A, ...Q.reverse()]; };
  // ---- legs: hip, knee standing up, foot down; a spined shin
  const leg = (sd, i) => { const j = () => rnd(f, -0.07, 0.07), L = [[[0.44, 0.3], [0.72, 0.72], [1.02, 0.86]], [[0.12, 0.36], [0.14, 0.96], [-0.1, 1.3]], [[-0.12, 0.34], [-0.5, 0.86], [-0.96, 1.12]]][i], m = o.legs ? o.legs(i, sd) : [0, 0], q = [P(L[0][0], sd * L[0][1], 0.24), P(L[1][0] + j() + m[0], sd * (L[1][1] + j()), 0.56 + j()), P(L[2][0] + j() + m[0] * 1.6, sd * (L[2][1] + j()), m[1])], u = norm(sub(q[2], q[1])), n = [-u[1], u[0]];
    f.line([q[0], q[1]], 7.4 * k, INK); f.line([q[0], q[1]], 4.6 * k, BL.c); f.line([add(q[0], [0, -1.4 * k]), add(q[1], [0, -1.4 * k])], 1.3 * k, BL.l, { op: 0.9 });
    const w = 3.6 * k; f.flat([add(q[1], mul(n, w * 0.7)), add(q[2], mul(n, w * 1.05)), add(q[2], mul(n, -w * 1.05)), add(q[1], mul(n, -w * 0.7))], BL.c, { stroke: INK, sw: 1.5 * k, k: 0.3 }); for (const t of [0.35, 0.6, 0.85]) for (const s2 of [1, -1]) { const p = add(lerp(q[1], q[2], t), mul(n, s2 * w * 0.9)); f.line([p, add(p, add(mul(n, s2 * 3.6 * k), mul(u, 3.2 * k)))], 1.4 * k, INK); }
    const e = add(q[2], add(mul(u, 7 * k), [0, 2 * k])); f.line([q[2], e, add(e, [4 * k * Math.sign(u[0] || 1), 1.6 * k])], 2.4 * k, INK); };
  if (o.legsOff !== true) for (const i of [2, 1, 0]) leg(-near, i);
  // ---- shadow under it, then the four domes from the tail forward (or back, if it comes toward us)
  f.flat(ell(P(-0.05, 0, 0), s * 0.95, s * 0.46, a * 0.6, 14), '#0a0b0a', { op: 0.5 });
  const lk = (x = {}) => Object.assign({ fill: BL.c, shadow: BL.d, light: BL.l, shade: 0.22, maxShade: 7 * k, inkW: 1.6 * k, inkHeavy: 3 * k, hatch: false, cast: false }, x);
  const tail = () => { const D = dome(-1.04, -0.5, x => 0.42 * Math.sqrt(Math.max(0.02, 1 - ((x + 0.5) / 0.56) ** 2)), x => 0.3 * Math.sqrt(Math.max(0.02, 1 - ((x + 0.5) / 0.56) ** 2)), 0.14); form(f, D.o, lk(), () => { for (const x of [-0.62, -0.76, -0.9]) { f.flat(strip(D, x, x + 0.05, 0, 1), '#8b8062', { op: 0.55 }); f.line(Array.from({ length: 8 }, (_, i) => D.S(x, T(i / 7))), 1.5 * k, INK); } for (let i = 0; i < 9; i++) { const p = D.S(rnd(f, -1, -0.6), T(rnd(f, 0, 1))); f.line([p, add(p, rot([-6 * k, 0], a))], 1 * k, '#a59b7a', { op: 0.8 }); } }); };
  const wings = () => { const W = x => 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.3 + 0.62 * (0.28 - x) / 0.98)), 0.55), H = x => 0.44 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.26 + 0.7 * (0.28 - x) / 0.98)), 0.6), D = dome(-0.7, 0.28, W, H, 0.16), md = near > 0 ? (Math.PI / 2 - t0) / (t1 - t0) : (t1 - Math.PI / 2) / (t1 - t0);
    form(f, D.o, lk({ maxShade: 9 * k }), () => {
      f.flat(strip(D, -0.72, 0.3, 0, lit ? 0.3 : 0.14), BL.d, { op: 0.9 });
      for (const [x0, x1, wb] of [[0.0, 0.17, 0.035], [-0.52, -0.36, 0.03]]) for (const [u0, u1] of [[0.02, md - 0.04], [md + 0.04, 0.97]]) { const q = strip(D, x0, x1, u0, u1, wb); f.flat(q, bone.c, { stroke: INK, sw: 1.2 * k }); clip(f, q, () => { f.flat(strip(D, x0 - 0.1, x1 + 0.1, 0, 0.26), bone.d, { op: 0.85 }); f.flat(strip(D, x0 + 0.04, x1 - 0.03, 0.45, 0.6), bone.l, { op: 0.8 }); }); }
      // the glaze on the cases: one broken window of light each side of the seam
      for (const [x0, x1, u0, u1] of [[-0.3, 0.0, 0.52, 0.64], [-0.64, -0.54, 0.5, 0.6], [0.18, 0.25, 0.5, 0.66]]) f.flat(strip(D, x0, x1, u0, u1), BL.l, { op: 0.95 }); f.flat(strip(D, -0.2, -0.06, 0.55, 0.6), BL.h); f.flat(strip(D, -0.32, -0.02, Math.max(0.06, md - 0.4), Math.max(0.1, md - 0.33)), BL.l, { op: 0.6 });
      for (let i = 0; i < 12; i++) { const p = D.S(rnd(f, -0.6, 0.2), T(rnd(f, 0.1, 0.9))); f.flat(ell(p, 1 * k, 0.8 * k, 0, 5), INK, { op: 0.7 }); } });
    f.line(Array.from({ length: 9 }, (_, i) => D.S(-0.7 + 0.98 * i / 8, Math.PI / 2)), 2 * k, INK); return D; };
  const neck = () => { const W = x => 0.45 * Math.pow(Math.sin(Math.PI * Math.min(0.98, 0.2 + 0.62 * (0.66 - x) / 0.44)), 0.5), D = dome(0.22, 0.66, W, x => W(x) * 0.62, 0.17); form(f, D.o, lk({ maxShade: 6 * k }), () => { f.flat(strip(D, 0.2, 0.68, 0, 0.16), BL.d, { op: 0.9 }); f.flat(strip(D, 0.32, 0.54, 0.5, 0.66), BL.l, { op: 0.95 }); f.flat(strip(D, 0.4, 0.5, 0.55, 0.61), BL.h); f.line(Array.from({ length: 8 }, (_, i) => D.S(0.36, T(i / 7))), 1.5 * k, INK, { op: 0.8 }); }); f.line(Array.from({ length: 9 }, (_, i) => D.S(0.25, T(0.04 + 0.92 * i / 8))), 1.6 * k, bone.d, { op: 0.75 }); };
  const feel = sd => { const g = o.feel || [0, 0], q = [P(0.86, sd * 0.13, 0.34), P(1.04, sd * 0.36, 0.52), P(1.3 + g[0], sd * 0.4 + g[1], 0.5), P(1.46 + g[0], sd * 0.36 + g[1], 0.44)], l = [q[0], q[1], q[2]]; f.line(l, 4 * k, INK); f.line(l, 1.8 * k, '#6d5c48'); const u = norm(sub(q[3], q[2])), n = [-u[1], u[0]]; for (let i = 0; i < 4; i++) { const p = lerp(q[2], q[3], i / 3), w = (3.4 + i * 1.1 - (i === 3 ? 1.4 : 0)) * k; f.flat(ell(p, 2.6 * k, w, Math.atan2(u[1], u[0]), 8), i ? '#b08a4c' : '#3a2e24', { stroke: INK, sw: 1.2 * k }); } };
  const head = () => { feel(-near); for (const sd of [-1, 1]) { const q = [P(0.88, sd * 0.16, 0.2), P(1.06, sd * 0.2, 0.2), P(1.2, sd * 0.06, 0.18), P(1.06, sd * 0.09, 0.18), P(0.92, sd * 0.05, 0.2)]; f.flat(q, '#4d3a2b', { stroke: INK, sw: 1.5 * k }); } const W = x => 0.27 * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.18 + 0.66 * (0.98 - x) / 0.4)), 0.55), D = dome(0.58, 0.98, W, x => W(x) * 0.7, 0.16); form(f, D.o, lk({ maxShade: 4 * k }), () => { f.flat(strip(D, 0.66, 0.86, 0.48, 0.66), BL.l, { op: 0.9 }); }); for (const t of [0.22 * Math.PI, 0.78 * Math.PI]) if (vis(t)) { const p = D.S(0.8, t); f.flat(ell(p, 3.6 * k, 3 * k, a, 8), '#120f0e', { stroke: '#5f6a70', sw: 1 * k }); f.flat(ell(add(p, [1 * k, -1 * k]), 1.1 * k, 0.8 * k, 0, 5), '#dfe8ea'); } feel(near); };
  const parts = [tail, wings, neck, head]; if (o.half) parts.splice(0, o.half); (rot([1, 0], a)[1] < -0.35 ? parts.slice().reverse() : parts).forEach(z => z());
  if (o.legsOff !== true) for (const i of [2, 1, 0]) if (!o.half || i < 1 || o.half < 2) leg(near, i);
  if (o.rime) { const q = Array.from({ length: 5 }, (_, i) => P(-0.55 + i * 0.2, near * -0.12, 0.6)); B.rime(f, q[0][0] < q[4][0] ? q : q.reverse(), 5.5 * k); }
  if (o.mould) { B.mould(f, P(0.24, near * 0.32, 0.3), 9 * k, 5 * k, { k: 0.62 * k, n: 6 }); B.mould(f, P(-0.6, near * 0.2, 0.36), 8 * k, 5 * k, { k: 0.6 * k, n: 5 }); }
  if (o.mites) for (let i = 0; i < 5; i++) { const p = P(rnd(f, -0.4, 0.5), near * rnd(f, -0.2, 0.3), 0.55); f.flat(ell(p, 2.3 * k, 1.8 * k, 0, 7), '#a5713f', { stroke: INK, sw: 0.9 * k }); f.line([add(p, [-3 * k, 1.6 * k]), add(p, [3 * k, 1.6 * k])], 0.8 * k, INK); }
  return P;
}
// on its back: a belly in plates, six legs drawn up over it and locked
function upturned(f, c, a, s) { const k = s / 40, el = 0.62, P = (x, y, z) => { const r = rot([x * s, y * s], a); return [c[0] + r[0], c[1] + r[1] * el - z * s * 0.78]; }, BL = { c: '#33302c', d: '#191817', l: '#6d675a' };
  f.flat(ell(P(0, 0, 0), s * 1.0, s * 0.5, a, 14), '#0a0b0a', { op: 0.5 }); const o = [[-1, 0], [-0.86, 0.34], [-0.4, 0.5], [0.2, 0.48], [0.62, 0.4], [0.94, 0.2], [1.02, 0], [0.94, -0.2], [0.62, -0.4], [0.2, -0.48], [-0.4, -0.5], [-0.86, -0.34]].map(([x, y]) => P(x, y, 0.22 + (y < 0 ? 0.12 : 0)));
  form(f, o.map(p => add(p, [0, 6 * k])), { fill: '#1b1d1f', shadow: '#0d0e10', light: '#5f6a70', shade: 0.4, inkW: 1.6 * k, inkHeavy: 3 * k, hatch: false }); form(f, o, { fill: BL.c, shadow: BL.d, light: BL.l, shade: 0.2, maxShade: 6 * k, inkW: 1.5 * k, inkHeavy: 2.6 * k, hatch: false }, () => { for (const x of [-0.78, -0.6, -0.42, -0.24]) { f.line([P(x, -0.5, 0.36), P(x - 0.05, 0, 0.4), P(x, 0.5, 0.22)], 1.8 * k, INK); f.line([P(x + 0.04, -0.4, 0.36), P(x - 0.01, 0, 0.4), P(x + 0.04, 0.3, 0.24)], 1.6 * k, '#a59b7a', { op: 0.6 }); } f.flat([P(0.0, -0.3, 0.4), P(0.4, -0.3, 0.4), P(0.46, 0.2, 0.3), P(0, 0.26, 0.3)], '#5a5449', { op: 0.8 }); f.line([P(0.6, -0.4, 0.3), P(0.56, 0, 0.36), P(0.6, 0.4, 0.2)], 2 * k, INK); });
  for (const [x, y, kx, ky, kz, fx, fy, fz] of [[0.42, -0.2, 0.62, -0.5, 1.0, 0.3, -0.16, 1.24], [0.1, -0.22, 0.1, -0.64, 1.04, -0.1, -0.2, 1.36], [-0.12, -0.2, -0.46, -0.5, 1.0, -0.6, -0.06, 1.3], [-0.12, 0.2, -0.5, 0.56, 0.86, -0.42, 0.18, 1.2], [0.1, 0.22, 0.06, 0.7, 0.86, 0.12, 0.26, 1.2], [0.42, 0.2, 0.74, 0.5, 0.8, 0.56, 0.2, 1.1]]) { const q = [P(x, y, 0.36), P(kx, ky, kz), P(fx, fy, fz)]; f.line(q.slice(0, 2), 6.8 * k, INK); f.line(q.slice(0, 2), 4 * k, '#3b3e41'); f.line(q.slice(1), 6 * k, INK); f.line(q.slice(1), 3.2 * k, '#4a4e50'); f.line([add(q[0], [k, -k]), add(q[1], [k, -k])], 1.1 * k, '#8b979b'); const e = add(q[2], [rnd(f, -5, 5) * k, -4 * k]); f.line([q[2], e], 2 * k, INK); }
  B.rime(f, [P(-0.8, 0, 0.42), P(-0.4, 0, 0.44), P(0.1, 0, 0.42)].sort((p, q) => p[0] - q[0]), 6 * k); B.ice(f, [[...P(0.1, -0.64, 0.96), 9 * k, 2.4 * k], [...P(-0.5, 0.56, 0.8), 10 * k, 2.4 * k]]); }

const EA = pal('#544d3c', { d: '#332f26', dd: '#171612', l: '#8b8166' });
// frozen earth: lumps with a lit top, a dark foot and black between them, smaller toward the crown
function lumps(f, L) { for (const [x, y, r, u] of L) { const j = () => rnd(f, 0.82, 1.18), q = [[-1.05, 0.34, 1], [-0.86, -0.36], [-0.2, -0.78 * j(), 1], [0.6, -0.62 * j()], [1.08, -0.08, 1], [0.84, 0.5], [0, 0.72]].map(z => [x + z[0] * r * j(), y + z[1] * r * 0.82 * j(), z[2]]), c = mix(u > 0 ? EA.c : EA.d, u > 0 ? EA.l : EA.dd, Math.abs(u) * 0.6);
  f.flat(q, c, { stroke: '#0c0d0b', sw: Math.max(1, r * 0.12) }); f.flat([q[1], q[2], q[3], q[4], [x + r * 0.3, y - r * 0.1], [x - r * 0.4, y - r * 0.04]], mix(EA.l, B.RI.c, f.r() < 0.3 ? 0.5 : 0.05), { op: 0.35 + 0.3 * Math.max(0, u) }); f.flat([q[0], [x - r * 0.3, y + r * 0.14], [x + r * 0.6, y + r * 0.2], q[5], q[6]], EA.dd, { op: 0.55 }); if (r > 7 && f.r() < 0.5) f.line([[x - r * 0.4, y - r * 0.4], [x - r * 0.1, y], [x + r * 0.2, y + r * 0.1]], 1.2, INK, { op: 0.7 }); } }

function build() {
  const f = B.fig(9281, { groundY: GY, grimeY: 99999 }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#a3a89c', { d: '#636b68', dd: '#31393c', l: '#dadfd2' }), ln = C.linen;
  const BT = [[438, 738], [414, 662], [214, 634], [146, 690], [330, 748], [240, 704], [322, 640], [374, 706], [112, 752], [508, 758], [288, 566], [208, 768]];
  f.joint('mound', [310, 740]).joint('hand', [318, 690], 'mound'); BT.forEach((p, i) => f.joint('beetle_' + (i + 1), p, i === 10 || i === 6 ? 'hand' : 'mound'));

  // ================= the heap
  f.bone('mound');
  B.soil(f, [306, GY - 3], 262, 13, { n: 20 });
  const mo = [[48, GY + 1], [84, 768], [104, 738], [140, 704], [178, 662], [226, 634], [286, 618], [350, 622], [402, 650], [446, 690], [494, 728], [532, 764], [562, GY + 1]];
  form(f, mo.map((p, i) => i === 0 ? [74, GY - 6] : i === mo.length - 1 ? [540, GY - 6] : p), { fill: EA.d, shadow: EA.dd, light: EA.c, shade: 0.2, maxShade: 26, inkW: 1.8, inkHeavy: 4, hatch: false, k: 0.8 });
  { const S = G.strew(f, mo, 15.5).map(p => { const t = (p[1] - 618) / 170; return [p[0], p[1], 6 + 6.5 * t * rnd(f, 0.7, 1.3) + (f.r() < 0.1 ? 5 : 0), (p[0] - 306) / 250 * 0.7 + 0.35 - t * 0.55 + rnd(f, -0.3, 0.3)]; }).sort((a, b) => a[1] - b[1]); lumps(f, S);
    lumps(f, Array.from({ length: 34 }, (_, i) => [70 + i * 14.6 + rnd(f, -5, 5), GY - rnd(f, -3, 5), rnd(f, 6, 11), (i - 17) / 40]).concat(Array.from({ length: 18 }, () => { const sd = f.r() < 0.5 ? -1 : 1, d = 222 + Math.pow(f.r(), 1.6) * 52; return [306 + sd * d, GY - rnd(f, -3, 6), rnd(f, 3, 8), sd * 0.3]; })).sort((a, b) => a[1] - b[1])); }
  // what they turned up: a strip of shroud, eggs in a scrape, a rib, teeth
  { const a = [196, 676], q = [[-20, 4], [-6, -10], [18, -8], [40, 2], [58, 20, 1], [50, 24], [54, 40, 1], [34, 26], [16, 28], [6, 44, 1], [-4, 22], [-22, 18, 1]].map(z => { const r = add(a, z); return z[2] ? [...r, 1] : r; }); form(f, q, B.CL(f, C.linenD, { inkHeavy: 3 }), () => { for (const l of [[[-16, 6], [8, 6], [44, 20]], [[-4, -6], [16, 10], [30, 28]]]) fo(f, l.map(z => add(a, z)), 6, C.linenD); B.R.rot_(f, 170, 260, 690, 720, { op: 0.4, spots: 6 }); }); lumps(f, [[176, 688, 9, 0], [204, 706, 8, 0.1], [252, 706, 10, 0.2]]); }
  { FL([[258, 742], [276, 730], [306, 732], [318, 746], [300, 758], [268, 756]], '#0f0f0d', 0.85); for (let i = 0; i < 13; i++) { const x = rnd(f, 268, 310), y = rnd(f, 736, 754); f.flat(ell([x, y], 5, 3.7, rnd(f, -0.6, 0.6), 9), '#cfc8ac', { stroke: INK, sw: 1.2 }); f.flat(ell([x - 1, y + 1.4], 3.4, 1.8, 0, 7), '#8f886c', { op: 0.8 }); f.flat(ell([x + 1.4, y - 1.2], 1.4, 0.9, 0, 5), '#f7f3df'); } }
  { F2.longBone(f, [440, 706], [480, 748], 9, { broken: true }); lumps(f, [[438, 702, 9, 0.3], [484, 752, 9, 0.2]]); }
  B.rime(f, [[182, 657], [212, 637], [244, 627]], 9); B.rime(f, [[352, 620], [380, 632], [402, 647]], 8); B.rime(f, [[112, 726], [130, 708], [148, 694]], 7); B.mould(f, [168, 742], 20, 12); B.mould(f, [470, 772], 18, 9); B.mould(f, [388, 770], 12, 7, { k: 0.8 });

  // ================= far beetles
  const bb = (i, a, s, o) => { f.bone('beetle_' + i); return beetle(f, BT[i - 1], a, s, o); };
  bb(3, -0.16, 33, { el: 0.4, rime: true, legs: (i, sd) => [i === 0 ? 0.1 : -0.05, i === 1 ? 0.1 : 0] }); bb(2, 0.62, 36, { el: 0.46, feel: [0.05, -0.1] }); bb(4, 0.42, 37, { el: 0.6, mould: true });

  // ================= the arm, up through the crown of it
  f.bone('hand');
  { const Eb = [334, 706], W = [306, 566], T = W3.rib([Eb, lerp(Eb, W, 0.4), lerp(Eb, W, 0.8), add(W, [-4, -16])], [31, 29, 20, 17], 8); B.R.flesh(f, T, sk, up => { for (const v of [-0.35, 0.05, 0.4]) f.stroke([T.on(0.3, v), T.on(0.66, v * 0.7), T.on(1, v * 0.6)], 3.4, sk.dd, { op: 0.6 }); F3.marbling(f, T.on(0.42, 0.2), -1.4, 42, '#39433f', 2.2); FL([[290, 640], [312, 628], [318, 660], [296, 664]], '#5b6353', 0.5); });
    const h = F3.hand(f, W, -1.72, 122, sk, { view: 'palm', curls: [0.5, 0.34, 0.42, 0.62], cdir: 1, spread: 0.2, thumb: [-1.05, 0.5], nailC: '#2e302c', fat: 0.94 });
    // black to the first joint, nails torn; the ring he was buried in
    for (const g of h.J) { const a = h.S(lerp(g.k2, g.k3, -0.1)), b = h.S(g.k3), u = norm(sub(b, a)), n = [-u[1], u[0]], w = g.w * 122 * 0.42; f.flat([add(a, mul(n, w)), add(b, mul(n, w * 0.7)), add(b, mul(u, 5)), add(b, mul(n, -w * 0.7)), add(a, mul(n, -w))], '#2b2d2c', { op: 0.6 }); }
    { const g = h.J[2], a = h.S(lerp(g.k0, g.k1, 0.42)), b = h.S(g.k1), u = norm(sub(b, a)), n = [-u[1], u[0]], w = g.w * 122 * 0.6, l = [add(a, mul(n, w)), add(a, mul(u, -3)), add(a, mul(n, -w))]; f.line(l, 9.4, INK); f.line(l, 6, C.silver.c); f.line(l.map(q => add(q, mul(u, 1.4))), 1.7, C.silver.h); f.flat([add(l[1], mul(u, 7)), add(l[1], mul(n, 7)), add(l[1], mul(u, -6)), add(l[1], mul(n, -7))].map(q => [...q, 1]), '#6b2b2b', { stroke: INK, sw: 1.6 }); f.line([add(l[1], mul(n, -3)), add(l[1], mul(u, 4))], 1.6, '#c58a80'); }
    // the shroud's sleeve, rotted to a cuff of rags
    const cu = [...T.edge(0, 0.3, 1.24, 5), ...B.rags(f, [T.on(0.3, 1.24), T.on(0.33, 0.4), T.on(0.33, -0.4), T.on(0.3, -1.24)], 20, norm(sub(W, Eb)), 10), ...T.edge(0.3, 0, -1.24, 5)]; form(f, cu, B.CL(f, C.linenD, { inkHeavy: 3.6, maxShade: 8 }), () => { FL(T.band(0, 0.6, -0.2, -1.4), C.linenD.d, 0.75); fo(f, [T.on(0.02, 0.6), T.on(0.2, 0.2), T.on(0.38, 0.1)], 8, C.linenD); fo(f, [T.on(0.02, -0.4), T.on(0.2, -0.5), T.on(0.36, -0.7)], 8, C.linenD); B.R.rot_(f, 290, 370, 676, 712, { op: 0.6, spots: 8 }); });
    B.mould(f, [340, 668], 10, 8, { k: 0.8 }); B.ice(f, [[...h.S(h.J[0].k2), 15, 3], [...h.S(h.J[3].k2), 12, 2.8], [292, 604, 12, 3]]); B.rime(f, [add(h.S([0.36, -0.22]), [-2, 0]), add(h.S([0.2, -0.2]), [-3, 0]), add(h.S([0.06, -0.15]), [-3, 0])].sort((p, q) => p[0] - q[0]), 5); }
  f.bone('mound'); lumps(f, [[300, 694, 11, 0], [322, 704, 13, 0.1], [346, 708, 12, 0.3], [368, 698, 10, 0.35], [336, 720, 11, 0.1], [310, 716, 9, 0]]);
  // on him: one climbing the forearm, one at the wrist with its head in the palm
  bb(7, -1.42, 29, { el: 0.93, mites: true }); bb(11, -0.75, 27, { el: 0.86 });

  // ================= the near ones
  bb(6, -0.5, 38, { el: 0.66, mites: true });
  bb(8, 0.5, 37, { half: 1, legsOff: false, el: 0.6 }); f.bone('beetle_8'); lumps(f, [[346, 700, 11, 0.1], [352, 716, 12, 0.1], [366, 726, 10, 0.2], [342, 688, 8, 0.1], [388, 730, 8, 0.2]]);
  bb(5, 0.95, 40, { el: 0.68, rime: true });
  bb(1, 0.1, 43, { el: 0.56, rime: true });
  f.bone('beetle_9'); upturned(f, BT[8], 0.3, 36);
  // the bone they are taking down: a finger, hauled backward by number twelve
  f.bone('beetle_12'); { const P = beetle(f, BT[11], 0.08, 37, { el: 0.55, mould: true }), a = add(P(1.1, 0, 0.12), [0, 0]); F2.longBone(f, add(a, [-4, 0]), add(a, [44, 6]), 8, {}); for (const sd of [-1, 1]) f.flat([P(0.92, sd * 0.14, 0.24), P(1.1, sd * 0.2, 0.24), P(1.24, sd * 0.03, 0.2), P(1.1, sd * 0.07, 0.2)], '#4d3a2b', { stroke: INK, sw: 1.5 }); }
  // the one that went before the rest: dead on its feet, a grave cap's stalk out of its neck
  f.bone('beetle_10'); { const P = beetle(f, BT[9], 0.2, 34, { el: 0.52, col: { c: '#3a3b38', d: '#1e201f', l: '#70766f', h: '#a9b0a6' }, bone: { c: '#a59c80', d: '#6f6850', l: '#c9c2a6' }, feel: [-0.2, 0.3] }); B.mould(f, P(-0.2, 0.1, 0.55), 15, 9, { k: 0.8 }); B.caps(f, [[...P(0.24, 0, 0.5), 0.16, 0.42, 5, 62], [...P(0.1, 0.1, 0.5), -0.3, 0.28, -3, 40]]); }
  f.bone('mound'); lumps(f, [[486, 788, 7, 0.2], [532, 790, 8, 0.3], [300, 790, 9, 0], [330, 788, 6, 0.1], [150, 790, 9, -0.2], [398, 790, 8, 0.2], [430, 789, 6, 0.2]]);
  return W3.tidy(f);
}
module.exports = { build, beetle, heroes: [{ key: 'sexton_beetles', name: 'Sexton Beetles', tier: 'small', w: 600, h: 820, flip: true, build }] };
