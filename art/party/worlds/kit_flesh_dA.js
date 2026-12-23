// The Drowned Kingdom at the newest standard (2026-12-22, art/process/GRADING.md): flesh, hands, faces and wet cloth for the
// foes of the first world. Everything is drawn as a form with a light side and a dark side whose border is an edge (never
// an airbrushed glow), hatched along the form, inked only where the form really ends.
// Skin here is drowned skin: bled white, blue where the blood has settled, puckered at the hands and feet.
'use strict';
const K = require('../kit');
const KI = require('./kit_I_c');
const { E, INK, chain } = K;
const { add, sub, mul, lerp, rot, mix, ell, norm, smooth, lp } = E;
const { clipDraw } = KI;
const { split, side } = require('../dirAC');

// colours of one material: c base, d shade, dd core, l light
const pal = (c, o = {}) => ({ c, d: o.d || mix(c, '#232a44', 0.5), dd: o.dd || mix(c, '#141626', 0.78), l: o.l || mix(c, '#f2f4e8', 0.5) });
const clip = (f, poly, draw) => clipDraw(f, typeof poly === 'string' ? poly : smooth(poly, true), draw);
// a shape with an edge
const plane = (f, pts, col, op = 0.4) => f.flat(pts, col, { op });
// draw with every pen line k times as heavy (a figure three times a man's size)
const heavy = (f, k, draw) => { const l = f.line, s = f.stroke; f.line = function (p, w = 1.4, c, o) { return l.call(this, p, w * k, c, o); }; f.stroke = function (p, w = 3, c, o) { return s.call(this, p, w * k, c, o); }; const v = draw(); delete f.line; delete f.stroke; return v; };
// run the draw with its own random numbers, so the same thing can be drawn twice (for two bones) and match
const seeded = (f, seed, draw) => { const r = f.r; f.r = E.rng(seed); const v = draw(); f.r = r; return v; };
// hatching that follows a form: n strokes between two rails a and b (each a list of points), bowed by `bow`
function hatch(f, a, b, n, o = {}) {
  const at = (p, t) => { const k = Math.min(p.length - 1.0001, t * (p.length - 1)), i = Math.floor(k); return lerp(p[i], p[i + 1], k - i); };
  for (let i = 0; i < n; i++) { const t = (i + 0.5 + (f.r() - 0.5) * 0.5) / n, p = at(a, t), q = at(b, Math.min(1, t + (o.lean ?? 0))), m = lerp(p, q, 0.5), d = norm(sub(q, p)), e = lerp(p, q, 0.82 + f.r() * 0.18);
    f.line([p, add(m, mul([-d[1], d[0]], o.bow ?? 3)), e], (o.w ?? 1.3), o.col || INK, { op: o.op ?? 0.45 }); }
}
// one outline: filled with no ink, then inked along the edges given ([points, width])
function open(f, pts, look, edges) { f.part(pts, Object.assign({}, look, { inkW: 0, inkHeavy: 0 })); for (const [e, w] of edges) f.line(e, w, INK); }
const flesh = (f, p, o = {}) => Object.assign({ fill: p.c, shadow: p.d, light: p.l, shade: 0.28, maxShade: 14, tex: 'mottle' + f.o.seed, texOp: 0.16, hi: 0.05, gritOp: 0.34 }, o);
const cloth = (f, p, o = {}) => Object.assign({ fill: p.c, shadow: p.d, light: p.l, shade: 0.28, maxShade: 16, tex: 'weave' + f.o.seed, texOp: 0.38, hi: 0.05 }, o);
const leather = (f, p, o = {}) => Object.assign({ fill: p.c, shadow: p.d, light: p.l, shade: 0.34, maxShade: 12, tex: 'mottle' + f.o.seed, texOp: 0.3, hi: 0.07 }, o);

// a finger, toe, strand of flesh: a tube through its joints with a round end, swelling at the joints
function tube(pts, ws, o = {}) {
  const b = chain(pts, ws, Object.assign({ steps: 5 }, o)), n = b.length / 2, e = pts[pts.length - 1], d = norm(sub(e, pts[pts.length - 2])), w = ws[ws.length - 1] / 2, q = [-d[1], d[0]];
  return [...b.slice(0, n), add(add(e, mul(q, w * 0.62)), mul(d, w * 0.8)), add(e, mul(d, w * 1.12)), add(add(e, mul(q, -w * 0.62)), mul(d, w * 0.8)), ...b.slice(n)];
}

// HAND. W wrist, ang the way it points, L wrist to middle fingertip, p skin colours. Its own space: u along the hand, v across
// (thumb at -v; fl: -1 puts the thumb on the other side). view 'back' or 'palm'. curls: bend per joint of index..little, cdir:
// which way (+1 toward +v on screen). thumb: [angle from the hand's line, bend]. sq: narrowed by turning. fat: swollen.
// web: colour of the skin grown between the fingers. nail: length past the tip (claws). order: which finger lies on top.
function hand(f, W, ang, L, p, o = {}) {
  const fl = o.fl ?? 1, sq = o.sq ?? 1, fat = o.fat ?? 1, F = q => q.map(z => { const r = add(W, rot([z[0] * L, z[1] * L * sq * fl], ang)); return z[2] ? [r[0], r[1], 1] : r; }), S = q => F([q])[0];
  const back = (o.view || 'back') === 'back', spread = o.spread ?? 0.12, curls = o.curls || [0.12, 0.16, 0.2, 0.28], cd = o.cdir ?? 1, fw = [0.125, 0.13, 0.122, 0.104].map(x => x * fat);
  const v0 = o.v || [-0.165, -0.055, 0.055, 0.155], u0 = [0.47, 0.5, 0.48, 0.43], l0 = o.len || [0.42, 0.48, 0.45, 0.35], look = (x = {}) => flesh(f, p, Object.assign({ shade: 0.36, maxShade: Math.max(3, L * 0.09), inkW: 1.1, inkHeavy: 2, cast: false, texOp: 0.1, hatch: false }, x));
  const dk = p.d, w1 = o.w1 || Math.max(0.8, L / 46);
  const J = v0.map((v, i) => { const a = (i - 1.5) * spread + (o.lean ?? 0), c = curls[i] * cd, b = [u0[i] - 0.05, v], k0 = [u0[i], v], k1 = add(k0, rot([l0[i] * 0.44, 0], a + c * 0.5)), k2 = add(k1, rot([l0[i] * 0.31, 0], a + c * 1.5)), k3 = add(k2, rot([l0[i] * 0.22, 0], a + c * 2.4)); return { b, k0, k1, k2, k3, a, c, w: fw[i], e: a + c * 2.4 }; });
  const claw = (k, e, w) => { if (!o.nail) { if (back) { const n = add(k, rot([-0.01, 0], e)); f.flat(F(ell(n, 0.05, w * 0.27, e, 9)), o.nailC || mix(p.c, '#3a4068', 0.42), { op: 0.9 }); f.line(F([add(n, rot([-0.04, -w * 0.2], e)), add(n, rot([-0.05, 0], e)), add(n, rot([-0.04, w * 0.2], e))]), w1 * 0.7, INK, { op: 0.6 }); } return; }
    const n = o.nail, q = x => add(k, rot(x, e)), cv = (o.nailBend ?? 0.3) * cd; f.part(F([q([-0.03, -w * 0.33]), q([0.05, -w * 0.3]), q([n * 0.6, -w * 0.14 + cv * n * 0.3]), [...q([n, cv * n * 0.9]), 1], q([n * 0.5, w * 0.2 + cv * n * 0.3]), q([0.03, w * 0.32]), q([-0.03, w * 0.3])]), { fill: o.nailC || '#565a58', shadow: '#1c2028', light: '#a8aea4', shade: 0.4, inkW: 0.9, inkHeavy: 1.4, cast: false, hatch: false }); };
  const finger = g => {
    f.part(F(tube([g.b, g.k0, g.k1, g.k2, g.k3], [g.w * 0.98, g.w, g.w * 0.98, g.w * 0.86, g.w * 0.62], { bp: [[1, 1, 0.1, 0.12], [2, 0, 0.1, 0.12], [2, 1, 0.1, 0.14]], bq: [[1, 1, 0.1, 0.12], [2, 0, 0.1, 0.12], [2, 1, 0.1, 0.14]] })), look());
    for (const [k, a, w] of [[g.k1, g.a + g.c, g.w * 0.94], [g.k2, g.a + g.c * 2, g.w * 0.82]]) { const n = rot([0, 1], a);
      if (back) { f.flat(F(ell(add(k, rot([0, -0.012], a)), 0.034, w * 0.3, a, 8)), p.l, { op: 0.5 }); for (const d of [-0.016, 0.014]) f.line(F([add(add(k, mul(n, -w * 0.3)), rot([d, 0], a)), add(k, rot([d * 1.5, 0], a)), add(add(k, mul(n, w * 0.3)), rot([d, 0], a))]), w1 * 0.8, INK, { op: 0.45 }); }
      else f.line(F([add(k, mul(n, -w * 0.42)), add(k, rot([0.012, 0], a)), add(k, mul(n, w * 0.42))]), w1, INK, { op: 0.6 }); }
    if (!back) f.flat(F(ell(lerp(g.k2, g.k3, 0.5), 0.05, g.w * 0.28, g.e, 8)), p.l, { op: 0.4 });
    claw(g.k3, g.e, g.w);
  };
  const th = o.thumb || [-0.75, 0.3], t0 = [0.1, -0.13], t1 = add([0.15, -0.17], rot([0.16, 0], th[0])), t2 = add(t1, rot([0.2, 0], th[0] + th[1] * 0.6)), t3 = add(t2, rot([0.15, 0], th[0] + th[1] * 1.7));
  const thumb = () => { if (o.thumb === null) return; f.part(F(tube([t0, t1, t2, t3], [0.19 * fat, 0.17 * fat, 0.135 * fat, 0.09 * fat], { bp: [[1, 0.95, 0.12, 0.14]], bq: [[1, 0.95, 0.12, 0.14]] })), look()); const e = th[0] + th[1] * 1.7;
    f.line(F([add(t2, rot([0, -0.045], e)), add(t2, rot([0.012, 0], e)), add(t2, rot([0, 0.045], e))]), w1, INK, { op: 0.5 }); if (back || o.nail) claw(t3, e, 0.12 * fat); };
  const pm = [[-0.07, -0.135], [0.08, -0.17], [0.24, -0.225], [0.4, -0.24], [0.5, -0.215], [0.535, -0.165], [0.52, -0.11], [0.56, -0.055], [0.54, 0.0], [0.545, 0.055], [0.515, 0.105], [0.5, 0.155], [0.44, 0.205], [0.3, 0.215], [0.12, 0.185], [-0.07, 0.145]].map(q => [q[0], q[1] * (0.7 + 0.3 * fat)]);
  if (o.web) for (let i = 0; i < 3; i++) { const a = J[i], b = J[i + 1], pa = lerp(a.k1, a.k2, o.webTo ?? 0.7), pb = lerp(b.k1, b.k2, o.webTo ?? 0.7), m = add(lerp(lerp(a.k1, b.k1, 0.5), lerp(pa, pb, 0.5), 0.2), [-0.02, 0]); f.flat(F([a.k0, a.k1, pa, m, pb, b.k1, b.k0]), o.web, { op: 0.95 }); f.line(F([pa, m, pb]), w1 * 1.3, INK, { op: 0.8 }); f.line(F([lerp(a.k0, b.k0, 0.5), m]), w1 * 0.8, INK, { op: 0.35 }); }
  if (o.thumbUnder) thumb();
  for (const i of o.order || [3, 2, 1, 0]) finger(J[i]);
  // the body of the hand laid over the roots of the fingers: inked down its two sides only
  f.part(F(pm), look({ inkW: 0, inkHeavy: 0, maxShade: L * 0.12 }));
  f.line(F(pm.slice(0, 5)), 1.6, INK); f.line(F(pm.slice(11)), 2.4, INK);
  if (back) { for (let i = 0; i < 4; i++) { const k = J[i].k0; f.flat(F(ell(add(k, [-0.02, -0.008]), 0.05, 0.036, 0, 8)), p.l, { op: 0.55 }); f.line(F([add(k, [0.035, -0.05]), add(k, [0.055, 0]), add(k, [0.03, 0.05])]), w1 * 1.1, INK, { op: 0.6 }); f.stroke(F([add(k, [-0.07, 0.022]), lerp(k, [0.0, 0.02], 0.45), lerp(k, [0.0, 0.02], 0.8)]), L * 0.035, dk, { op: 0.6 }); }
    plane(f, F([[-0.05, 0.05], [0.2, 0.08], [0.42, 0.13], [0.42, 0.2], [0.3, 0.21], [0.12, 0.18], [-0.05, 0.14]]), dk, 0.45);
  } else { plane(f, F([[0.02, -0.14], [0.18, -0.19], [0.32, -0.16], [0.3, -0.05], [0.14, -0.01]]), p.l, 0.32); plane(f, F([[0.06, 0.16], [0.28, 0.18], [0.36, 0.12], [0.2, 0.05]]), p.l, 0.22);
    for (const [q, w] of [[[[0.3, -0.21], [0.24, -0.07], [0.12, 0.0], [0.02, 0.0]], 1.5], [[[0.33, -0.2], [0.33, -0.02], [0.26, 0.13]], 1.2], [[[0.44, 0.19], [0.4, 0.06], [0.43, -0.09]], 1.3], [[[0.2, 0.1], [0.32, 0.17]], 0.9]]) f.line(F(q), w1 * w, INK, { op: 0.6 });
    for (let i = 0; i < 4; i++) f.line(F([add(J[i].k0, [-0.005, -0.05]), add(J[i].k0, [0.01, 0]), add(J[i].k0, [-0.005, 0.05])]), w1 * 1.2, INK, { op: 0.65 }); }
  if (!o.thumbUnder) thumb();
  return { F, J, tips: J.map(g => S(g.k3)), tt: S(t3), S };
}

// a FIST closed on a pole. C: where the pole's middle passes through it, ax: the pole's angle, W: the wrist, s: the hand's size (its
// four fingers side by side take 1.08 s of pole). view 'back': we see the back of the hand and the fingers going over and away;
// 'tips': the hand is beyond the pole and the fingers come over it toward us (draw part 'behind' before the pole, 'over' after it)
function fist(f, C, ax, W, s, p, o = {}) {
  const lo = rot(sub(W, C), -ax), sy = lo[1] > 0 ? -1 : 1, F = q => q.map(z => { const r = add(C, rot([z[0] * s, z[1] * s * sy], ax)); return z[2] ? [...r, 1] : r; }), w0 = [lo[0] / s, lo[1] / s * sy], fat = o.fat ?? 1, ts = o.thumbSide ?? 1, view = o.view || 'back', r = (o.r ?? 7) / s;
  const look = (x = {}) => flesh(f, p, Object.assign({ shade: 0.36, maxShade: s * 0.11, inkW: 1.1, inkHeavy: 2.1, cast: false, texOp: 0.1, hatch: false }, x)), wd = 0.27 * fat, ww = o.ww ?? 0.32;
  const wn = norm(sub([0, -0.45], w0)), wq = [-wn[1], wn[0]], kn = -r - 0.2;   // y of the knuckle row
  const back = () => { const a = add(w0, mul(wq, ww * (wq[0] > 0 ? 1 : -1))), b = add(w0, mul(wq, -ww * (wq[0] > 0 ? 1 : -1))), sd = a[0] > b[0] ? [a, b] : [b, a];
    const o1 = [sd[1], lerp(sd[1], [-0.56, kn], 0.5), [-0.57, kn - 0.02], [-0.5, kn + 0.12], [-0.27, kn + 0.17], [0, kn + 0.18], [0.27, kn + 0.17], [0.5, kn + 0.11], [0.57, kn - 0.04], lerp(sd[0], [0.56, kn], 0.5), sd[0]];
    f.part(F(o1), look({ inkW: 0, inkHeavy: 0 })); f.line(F(o1.slice(0, 4)), 2, INK); f.line(F(o1.slice(7)), 2, INK);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.27, k = [x, kn + 0.04]; f.flat(F([[x - 0.08, kn + 0.05], [x - 0.03, kn - 0.06], [x + 0.05, kn - 0.06], [x + 0.08, kn + 0.04], [x, kn + 0.09]]), p.l, { op: 0.4 }); f.line(F([[x - 0.1, kn + 0.1], [x, kn + 0.16], [x + 0.1, kn + 0.1]]), 1.2, INK, { op: 0.6 }); f.stroke(F([lerp(k, w0, 0.22), lerp(k, w0, 0.45), lerp(k, w0, 0.72)].map(q => add(q, [0.06, 0]))), s * 0.05, p.d, { op: 0.7 }); } };
  const fingers = tips => { for (const i of o.order || [0, 1, 2, 3]) { const x = (i - 1.5) * 0.27, l = [0.0, 0.03, 0.02, -0.05][ts > 0 ? 3 - i : i];
      const q = tips ? [[x * 1.02, -r - 0.24], [x, -r - 0.08], [x * 0.98, r * 0.4], [x * 0.96, r + 0.12 + l]] : [[x, kn - 0.02], [x * 1.01, -r * 0.4], [x * 0.99, r + 0.12 + l], [x * 0.95, r + 0.24 + l]];
      f.part(F(tube(q, [wd, wd * 1.02, wd * 0.96, wd * 0.72], { bp: [[1, 0.5, 0.06, 0.3]], bq: [[1, 0.5, 0.06, 0.3]] })), look());
      const m = tips ? [x, -r - 0.02] : [x, -r * 0.1 + 0.02]; f.flat(F(ell(m, wd * 0.3, 0.08, 0, 8)), p.l, { op: 0.55 }); for (const d of [-0.035, 0.04]) f.line(F([[m[0] - wd * 0.28, m[1] + d], [m[0], m[1] + d * 1.5], [m[0] + wd * 0.28, m[1] + d]]), 1, INK, { op: 0.5 });
      if (tips) { const n = [x * 0.96, r + 0.1 + l]; f.flat(F([[n[0] - wd * 0.26, n[1] - 0.07], [n[0] + wd * 0.26, n[1] - 0.07], [n[0] + wd * 0.24, n[1] + 0.07], [n[0], n[1] + 0.12], [n[0] - wd * 0.24, n[1] + 0.07]]), o.nailC || mix(p.c, '#3a4068', 0.45), { op: 0.9 }); f.line(F([[n[0] - wd * 0.24, n[1] - 0.07], [n[0], n[1] - 0.09], [n[0] + wd * 0.24, n[1] - 0.07]]), 0.9, INK, { op: 0.6 }); } } };
  const thumb = tips => { const x = 0.52 * ts, q = tips ? [[x * 0.8, 0.42], [x * 1.0, r + 0.02], [x * 1.05, -r * 0.6], [x * 0.92, -r - 0.18]] : [lerp([x * 0.95, kn], w0, 0.3), [x * 1.12, kn + 0.12], [x * 1.3, -r * 0.4], [x * 1.42, r * 0.5]]; f.part(F(tube(q, [wd * 1.2, wd * 1.14, wd, wd * 0.72])), look()); f.line(F([add(q[2], [-0.1, 0]), add(q[2], [0, 0.03]), add(q[2], [0.1, 0])]), 1, INK, { op: 0.55 }); };
  if (view === 'back') { if (o.part !== 'over') thumb(false); if (o.part !== 'behind') { fingers(false); back(); } }
  else { if (o.part !== 'over') { back(); } if (o.part !== 'behind') { fingers(true); } }
  return F;
}

// LIMB of bare flesh over one bent joint, in one outline shared by its two bones. ws: widths at the root, the muscle, the joint,
// the second muscle, the end. arm: shoulder cap, biceps over triceps, the elbow's bone; leg: thigh, kneecap, calf.
// o.root false: the root is hidden (no cap). o.after({pu, pv, h}): more, inside the outline
function limb2(f, S, J, W, ws, p, bones, o = {}) {
  const u = norm(sub(S, J)), v = norm(sub(W, J)), bi = Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.08 ? (o.out ? mul(o.out, -1) : [u[1], -u[0]]) : norm(add(u, v)), out = mul(bi, -1), h = ws.map(x => x / 2), leg = !!o.leg;
  const nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1;
  const pu = (t, k) => add(lerp(S, J, t), mul(nu, su * k)), pv = (t, k) => add(lerp(J, W, t), mul(nv, sv * k)), bl = (a, k) => add(J, add(mul(out, h[2] * k), mul(a, h[2] * 0.55)));
  const L = norm(f.o.light), au = (nu[0] * L[0] + nu[1] * L[1]) * su > 0 ? -1 : 1, av = (nv[0] * L[0] + nv[1] * L[1]) * sv > 0 ? -1 : 1;   // the side of each half that turns from the light
  const hd = E.len(sub(J, S)), cz = -h[0] * 0.8 / hd;   // the round head of the limb, so it can turn at its root
  const O = [pu(cz, 0), pu(cz * 0.82, h[0] * 0.56), pu(cz * 0.3, h[0] * 0.94), pu(0.06, h[0] * 1.03), pu(0.2, h[0] * 0.97), pu(0.36, h[1] * 0.88), pu(0.54, h[1] * 0.98), pu(0.72, h[1] * 0.84), pu(0.88, h[2] * 0.94), bl(u, 1.05), bl(v, 1.02), pv(0.15, h[3] * 0.96), pv(0.3, h[3] * 1.04), pv(0.52, h[3] * 0.88), pv(0.78, h[4] * 1.14), pv(1.02, h[4])];
  let I = [pv(1.02, -h[4]), pv(0.8, -h[4] * 1.1), pv(0.58, -h[3] * 0.88), pv(0.36, -h[3] * 1.14), pv(0.18, -h[3] * 1.02), [...add(J, mul(bi, h[2] * 0.98)), 1], pu(0.74, -h[1] * 0.86), pu(0.52, -h[1] * 1.12), pu(0.34, -h[1] * 1.1), pu(0.18, -h[0] * 0.9), pu(0.04, -h[0] * 0.98), pu(cz * 0.36, -h[0] * 0.92), pu(cz * 0.84, -h[0] * 0.54)];
  // a limb folded hard on itself: its two inner edges would cross before the joint, so they stop where they meet
  { let done = false; for (let i = 0; i < 5 && !done; i++) for (let j = I.length - 2; j > 5 && !done; j--) { const A = I[i], B = I[i + 1], C = I[j], Dd = I[j + 1], r1 = sub(B, A), r2 = sub(Dd, C), q = r1[0] * r2[1] - r1[1] * r2[0], e = sub(C, A), t = (e[0] * r2[1] - e[1] * r2[0]) / q, z = (e[0] * r1[1] - e[1] * r1[0]) / q; if (t > 0 && t < 1 && z > 0 && z < 1) { I = [...I.slice(0, i + 1), [...lerp(A, B, t), 1], ...I.slice(j + 1)]; done = true; } } }
  const poly = [...O, ...I], r = h[2] * 1.5, dd = p.dd;
  split(f, () => {
    f.part(poly, flesh(f, p, { shade: 0, inkW: 0, inkHeavy: 0, hatch: false, hi: 0, texOp: o.texOp ?? 0.14, castOp: 0.3 }));
    clip(f, poly, () => {
      // the dark side: one long plane with an edge that swells over each muscle, hatched across the form
      const eU = [pu(-0.12, au * h[0] * 0.2), pu(0.1, au * h[0] * 0.42), pu(0.3, au * h[1] * 0.3), pu(0.54, au * h[1] * 0.44), pu(0.8, au * h[2] * 0.3), pu(1.02, au * h[2] * 0.25)], eV = [pv(-0.02, av * h[2] * 0.25), pv(0.14, av * h[3] * 0.26), pv(0.34, av * h[3] * 0.42), pv(0.62, av * h[3] * 0.24), pv(1.03, av * h[4] * 0.2)];
      const xU = [pu(-0.14, au * h[0] * 1.5), pu(0.5, au * h[1] * 1.5), pu(1.04, au * h[2] * 1.5)], xV = [pv(-0.04, av * h[2] * 1.5), pv(0.5, av * h[3] * 1.5), pv(1.04, av * h[4] * 1.6)];
      plane(f, [...eU, ...xU.slice().reverse()], p.d, 0.86); plane(f, [...eV, ...xV.slice().reverse()], p.d, 0.86);
      const cU = eU.map((q, i) => lerp(q, pu([-0.12, 0.1, 0.3, 0.54, 0.8, 1.02][i], au * h[1] * 1.2), 0.5)), cV = eV.map((q, i) => lerp(q, pv([-0.02, 0.14, 0.34, 0.62, 1.03][i], av * h[3] * 1.2), 0.5));
      plane(f, [...cU, ...xU.slice().reverse()], dd, 0.34); plane(f, [...cV, ...xV.slice().reverse()], dd, 0.34);
      const nU = Math.round(E.len(sub(J, S)) / 6), nV = Math.round(E.len(sub(W, J)) / 6); hatch(f, eU, xU, nU, { op: 0.42, lean: 0.06, bow: au * su * 2 }); hatch(f, eV, xV, nV, { op: 0.42, lean: 0.06, bow: av * sv * 2 });
      // the lit planes: over the shoulder's cap or thigh, over the long muscle, down the bone of the second half
      const lU = au < 0 ? 1 : -1, lV = av < 0 ? 1 : -1;
      if (!leg) plane(f, [pu(-0.02, lU * h[0] * 0.2), pu(0.06, lU * h[0] * 0.8), pu(0.24, lU * h[0] * 0.74), pu(0.33, lU * h[1] * 0.5), pu(0.18, lU * h[0] * 0.12)], p.l, 0.6);
      plane(f, [pu(0.38, lU * h[1] * 0.3), pu(0.46, lU * h[1] * 0.78), pu(0.7, lU * h[1] * 0.66), pu(0.84, lU * h[2] * 0.42), pu(0.6, lU * h[1] * 0.2)], p.l, 0.5);
      plane(f, [pv(0.12, lV * h[3] * 0.24), pv(0.24, lV * h[3] * 0.78), pv(0.5, lV * h[3] * 0.7), pv(0.86, lV * h[4] * 0.62), pv(0.9, lV * h[4] * 0.2), pv(0.5, lV * h[3] * 0.22)], p.l, 0.52);
      // the bone at the joint and the crease in the bend
      if (leg) { f.stroke([pu(0.8, h[2] * 0.1), pu(0.92, h[2] * 0.3), add(J, mul(out, h[2] * 0.2)), pv(0.12, h[2] * 0.36)], 2, dd, { op: 0.7 }); plane(f, [pu(0.86, h[2] * 0.95), pu(0.9, h[2] * 0.4), add(J, mul(out, h[2] * 0.34)), pv(0.1, h[2] * 0.5), pv(0.08, h[2] * 0.95)], p.l, 0.45); }
      else { f.stroke([pu(0.2, h[0] * 0.98), pu(0.33, h[1] * 0.45), pu(0.35, -h[1] * 0.1), pu(0.27, -h[1] * 0.62)], 2.1, dd, { op: 0.75 }); f.stroke([pu(0.36, -h[1] * 0.1), pu(0.58, h[1] * 0.1), pu(0.82, -h[2] * 0.25)], 2, dd, { op: 0.6 }); plane(f, [bl(u, 0.96), add(J, mul(out, h[2] * 0.55)), bl(v, 0.96), add(J, mul(out, h[2] * 1.1))], p.l, 0.6); f.stroke([add(bl(u, 0.5), mul(u, 2)), add(J, mul(out, h[2] * 0.42)), add(bl(v, 0.5), mul(v, 3))], 1.7, dd, { op: 0.7 }); }
      f.stroke([add(J, mul(bi, h[2] * 1.0)), add(J, mul(bi, h[2] * 0.4)), add(J, add(mul(bi, h[2] * 0.15), mul(v, 5)))], 2.6, dd, { op: 0.9 }); f.stroke([add(J, add(mul(bi, h[2] * 0.95), mul(v, 5))), add(J, add(mul(bi, h[2] * 0.5), mul(v, 7)))], 1.6, dd, { op: 0.7 });
      f.stroke([pv(0.16, -h[3] * 0.16), pv(0.42, h[3] * 0.1), pv(0.72, h[4] * 0.1)], 1.7, dd, { op: 0.6 }); f.line([pv(0.6, -h[4] * 0.3), pv(0.98, -h[4] * 0.34)], 1.1, dd, { op: 0.55 });
      if (o.after) o.after({ pu, pv, h });
    });
    f.line(O, au > 0 ? 3.1 : 1.7, INK); f.line(I, au > 0 ? 1.7 : 3.1, INK);
  }, [[bones[0], side(J, u, r)], [bones[1], side(J, v, r)]]);
  return { pu, pv, h, O, I };
}

// a cloth SLEEVE over a bent arm, one outline shared by its two bones: round over the shoulder, slack hung under the upper arm, every
// fold starting in the crook of the elbow and dying toward the point of it, long quiet ones down the forearm. full: how loose
function sleeve(f, S, J, W, ws, p, bones, o = {}) {
  const V = require('./kit_vessel2'), u = norm(sub(S, J)), v = norm(sub(W, J)), bi = norm(add(u, v)), out = mul(bi, -1), h = ws.map(x => x / 2), k = (o.full ?? 0.4) * 0.2, hd = E.len(sub(J, S)), cz = -h[0] * 0.8 / hd;
  const nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1, pu = (t, x) => add(lerp(S, J, t), mul(nu, su * x)), pv = (t, x) => add(lerp(J, W, t), mul(nv, sv * x));
  const L = norm(f.o.light), au = (nu[0] * L[0] + nu[1] * L[1]) * su > 0 ? -1 : 1, av = (nv[0] * L[0] + nv[1] * L[1]) * sv > 0 ? -1 : 1;
  const O = [pu(cz, 0), pu(cz * 0.8, h[0] * 0.58), pu(cz * 0.25, h[0] * 0.96), pu(0.16, h[0] * (1.02 + k * 0.4)), pu(0.4, h[1] * (0.98 + k)), pu(0.62, h[1] * (0.9 + k)), pu(0.86, h[2] * (0.98 + k)), add(J, mul(out, h[2] * (1.08 + k * 0.6))), pv(0.13, h[2] * (0.99 + k)), pv(0.36, h[3] * (0.98 + k)), pv(0.64, h[3] * (0.84 + k)), pv(1, h[4])];
  const I = [pv(1, -h[4]), pv(0.76, -h[4] * (1.06 + k)), pv(0.5, -h[3] * (0.92 + k * 1.5)), pv(0.28, -h[3] * (1.02 + k)), [...add(J, mul(bi, h[2] * 0.8)), 1], pu(0.74, -h[2] * (1.04 + k * 1.5)), pu(0.5, -h[1] * (1.0 + k * 1.3)), pu(0.24, -h[1] * (1.0 + k * 0.4)), pu(0.04, -h[0] * 0.98), pu(cz * 0.4, -h[0] * 0.88), pu(cz * 0.84, -h[0] * 0.52)], poly = [...O, ...I], r = h[2] * 1.5, ck = add(J, mul(bi, h[2] * 0.72));
  split(f, () => {
    f.part(poly, cloth(f, p, { inkW: 0, inkHeavy: 0, maxShade: 13, castOp: 0.35, tex: o.tex === undefined ? 'weave' + f.o.seed : o.tex, texOp: o.texOp ?? 0.34 }));
    clip(f, poly, () => {
      plane(f, [pu(cz * 0.7, -au * h[0] * 0.1), pu(cz * 0.4, -au * h[0] * 0.7), pu(0.14, -au * h[0] * 0.8), pu(0.46, -au * h[1] * 0.74), pu(0.6, -au * h[1] * 0.4), pu(0.3, -au * h[1] * 0.22), pu(0.06, -au * h[0] * 0.16)], p.l, 0.42);
      plane(f, [pv(0.16, -av * h[3] * 0.2), pv(0.22, -av * h[3] * 0.74), pv(0.58, -av * h[3] * 0.72), pv(0.84, -av * h[4] * 0.6), pv(0.66, -av * h[3] * 0.18)], p.l, 0.42);
      plane(f, [pu(-0.1, au * h[0] * 0.4), pu(0.4, au * h[1] * 0.5), pu(1, au * h[2] * 0.4), pu(1, au * h[2] * 1.5), pu(-0.1, au * h[0] * 1.5)], p.d, 0.45); plane(f, [pv(0, av * h[2] * 0.4), pv(0.4, av * h[3] * 0.5), pv(1, av * h[4] * 0.4), pv(1, av * h[4] * 1.6), pv(0, av * h[2] * 1.6)], p.d, 0.45);
      const F = (q, w, x = {}) => V.fold(f, q, w, p, x), z = h[2] / 26;
      F([pu(cz * 0.3, -h[0] * 0.5), pu(0.2, -h[1] * 0.1), pu(0.42, h[1] * 0.55)], 6 * z); F([pu(0.3, -h[1] * 1.0), pu(0.46, -h[1] * 0.3), pu(0.58, h[1] * 0.3)], 6.5 * z);
      F([lerp(ck, pu(0.84, -h[2] * 0.7), 0.5), pu(0.8, -h[2] * 0.05), pu(0.76, h[2] * 0.62)], 6.5 * z); F([ck, lerp(ck, add(J, mul(out, h[2])), 0.45), add(J, add(mul(out, h[2] * 0.68), mul(u, 3)))], 6 * z); F([lerp(ck, pv(0.18, -h[2] * 0.6), 0.6), pv(0.17, h[2] * 0.0), pv(0.16, h[2] * 0.6)], 6 * z);
      F([pv(0.34, -h[3] * 0.95), pv(0.54, -h[3] * 0.1), pv(0.82, h[4] * 0.42)], 5.5 * z); F([pv(0.5, h[3] * 0.9), pv(0.7, h[3] * 0.5), pv(0.96, h[4] * 0.62)], 4.5 * z);
      f.stroke([ck, lerp(ck, J, 0.5), J], 3.4, INK, { op: 0.9 });
      if (o.after) o.after({ pu, pv, h });
    });
    f.line(O, au > 0 ? 3.2 : 1.8, INK); f.line(I, au > 0 ? 1.8 : 3.2, INK);
  }, [[bones[0], side(J, u, r)], [bones[1], side(J, v, r)]]);
  return { pu, pv, h };
}

// the tools of a face, in head units (HC the middle of the head, H its height, facing right)
function face(f, HC, hA, H, kk) {
  const hf = E.frame(HC, hA, H), k = kk || H / 94;
  const T = {
    hf, k,
    P: (pts, o) => f.part(hf(pts), Object.assign({ cast: false, hatch: false, k: 0.95 }, o)),
    FL: (pts, c, op = 1) => f.flat(hf(pts), c, { op }),
    LN: (pts, w = 1.4, c = INK, op = 1) => f.line(hf(pts), w * k, c, { op }),
    ST: (pts, w = 2.4, c = INK, op = 1) => f.stroke(hf(pts), w * k, c, { op }),
    clip: (pts, draw) => clip(f, smooth(hf(pts), true), draw),
    // strokes from the shadow's edge round to the front of the face
    wrap: (a, b, n, op = 0.35, w = 1.2) => hatch(f, hf(a), hf(b), n, { op, w: w * k, bow: 1.6 * k }),
  };
  return T;
}
// marbling: the vessels of a body a week in the water, showing dark through the skin, forking as they go
function marbling(f, p, a, l, col, w = 2, d = 0) { if (d > 3 || l < 6) return; const q = add(p, rot([l, 0], a)), m = add(lerp(p, q, 0.5), rot([0, (f.r() - 0.5) * l * 0.55], a)); f.line([p, m, q], w * (1 - d * 0.2), col, { op: 0.62 - d * 0.1 }); marbling(f, q, a + 0.4 + f.r() * 0.45, l * 0.72, col, w, d + 1); if (d < 3) marbling(f, q, a - 0.4 - f.r() * 0.45, l * 0.62, col, w, d + 1); }
// a shore crab with a real carapace: domed, toothed along the front, legs jointed and folded, claws unequal. c middle, s half width
function crab(f, c, s, ang, o = {}) {
  const F = E.frame(c, ang, s), col = o.col || '#5f5a38', dk = '#23231a', lt = '#a49c6c', look = { fill: col, shadow: dk, light: lt, shade: 0.4, maxShade: s * 0.3, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.3 };
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { if (o.hide && sd === o.hide && i > 1) continue; const y = -0.02 + i * 0.13, k = 1.25 + 0.16 * Math.sin(i * 1.4 + 0.6), q = F([[sd * 0.7, y], [sd * (0.7 + k * 0.32), y - 0.26 + i * 0.12], [sd * (0.7 + k * 0.62), y + 0.06 + i * 0.17], [sd * (0.72 + k * 0.6), y + 0.36 + i * 0.17]]); f.part(tube(q, [s * 0.17, s * 0.15, s * 0.1, s * 0.03]), Object.assign({}, look, { inkW: 0.9, inkHeavy: 1.4 })); }
  const shell = [[-0.86, -0.08], [-0.78, -0.32], [-0.55, -0.46], [-0.24, -0.52], [0, -0.5], [0.24, -0.52], [0.55, -0.46], [0.78, -0.32], [0.86, -0.08], [0.66, 0.26], [0.34, 0.48], [0, 0.54], [-0.34, 0.48], [-0.66, 0.26]];
  f.part(F(shell), look); clip(f, smooth(F(shell), true), () => { f.flat(F([[-0.5, -0.36], [0, -0.42], [0.5, -0.36], [0.44, -0.16], [0, -0.1], [-0.44, -0.16]]), lt, { op: 0.5 }); f.line(F([[-0.36, 0.44], [-0.24, 0.1], [-0.4, -0.12]]), 1.2, dk, { op: 0.8 }); f.line(F([[0.36, 0.44], [0.24, 0.1], [0.4, -0.12]]), 1.2, dk, { op: 0.8 }); f.line(F([[-0.24, 0.12], [0, 0.18], [0.24, 0.12]]), 1.1, dk, { op: 0.7 }); });
  for (const sd of [-1, 1]) for (const x of [0.4, 0.58, 0.72]) f.flat(F([[sd * (x - 0.07), -0.46 + (x - 0.4) * 0.5], [sd * (x + 0.02), -0.62 + (x - 0.4) * 0.7, 1], [sd * (x + 0.07), -0.4 + (x - 0.4) * 0.5]]), mix(col, dk, 0.3));
  for (const sd of [-1, 1]) { f.line(F([[sd * 0.16, -0.48], [sd * 0.19, -0.64]]), 2.4, INK); f.flat(F(ell([sd * 0.19, -0.66], 0.055, 0.05, 0, 7)), '#0d0c0a'); }
  for (const sd of o.claws || [-1, 1]) { const g = sd > 0 ? 1.12 : 0.86, a = [sd * 0.62, -0.3], b = [sd * 1.0, -0.62], d = [sd * 0.78, -0.98 * g]; f.part(F(tube([a, b], [0.24, 0.2])), look); const C = E.frame(F([b])[0], ang, s * g), M = q => C(q.map(z => [z[0] * sd, z[1], z[2]]));
    f.part(M([[0.12, 0.08], [0.16, -0.18], [0.02, -0.4], [-0.24, -0.62], [-0.36, -0.62, 1], [-0.22, -0.4], [-0.2, -0.3], [-0.16, -0.04], [-0.02, 0.1]]), look); f.part(M([[-0.16, -0.06], [-0.26, -0.22], [-0.42, -0.4], [-0.44, -0.52, 1], [-0.24, -0.36], [-0.14, -0.24], [-0.06, -0.12]]), look); f.line(M([[0.08, -0.12], [-0.04, -0.34], [-0.2, -0.5]]), 1.1, lt, { op: 0.8 }); }
}
// water standing on a surface and running off it: a dark track, a bright edge, a bead at its end
function runlet(f, pts, w = 2.4, op = 0.6) { f.stroke(pts, w + 1, '#1c2a38', { op: op * 0.55 }); f.stroke(pts.map(q => add(q, [0.7, -0.3])), w * 0.6, '#bcd6e0', { op }); const e = pts[pts.length - 1]; f.flat(ell(add(e, [0, 1.5]), w * 0.6, w * 0.95, 0, 7), '#a9c6d4', { op: op + 0.2 }); }
// threads still holding across a burst seam: from a to b rails
function threads(f, a, b, n, col = '#cdbf98') { const at = (p, t) => { const k = Math.min(p.length - 1.0001, t * (p.length - 1)), i = Math.floor(k); return lerp(p[i], p[i + 1], k - i); }; for (let i = 0; i < n; i++) { const t = (i + 0.7) / (n + 0.4), p = at(a, t), q = at(b, t + (i % 2 ? 0.04 : -0.03)); if (i % 3 === 2) { f.line([p, add(lerp(p, q, 0.4), [1, 4])], 1, col, { op: 0.9 }); } else f.line([p, add(lerp(p, q, 0.5), [0, 1.5]), q], 1.1, col, { op: 0.9 }); for (const z of [p, q]) f.flat(ell(z, 1.3, 1.1, 0, 6), INK, { op: 0.8 }); } }

// a swept body along control points with a half-width at each: { C, W, N, at(i, v), near(p), poly, band(a, b, v0, v1) }, v: +1 the side
// on the left of its travel, -1 the other
function sweep(ctrl, hw, step = 5) {
  const C = [], W = [], sp = KI.spline(ctrl, step), seg = ctrl.map(c => { let b = 0, bd = 1e9; sp.forEach((q, i) => { const d = E.len(sub(q, c)); if (d < bd) { bd = d; b = i; } }); return b; });
  sp.forEach((q, i) => { let k = 0; while (k < seg.length - 2 && i > seg[k + 1]) k++; const t = Math.max(0, Math.min(1, (i - seg[k]) / Math.max(1, seg[k + 1] - seg[k]))), u = t * t * (3 - 2 * t); C.push(q); W.push(hw[k] + (hw[k + 1] - hw[k]) * u); });
  const N = C.map((q, i) => { const d = norm(sub(C[Math.min(C.length - 1, i + 2)], C[Math.max(0, i - 2)])); return [d[1], -d[0]]; }), at = (i, v) => { i = Math.max(0, Math.min(C.length - 1, Math.round(i))); return add(C[i], mul(N[i], W[i] * v)); };
  const near = p => { let b = 0, bd = 1e9; C.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const band = (a, b, v0, v1, st = 2) => { const p = [], q = [], g = (v, i) => typeof v === 'function' ? v(i) : v; for (let i = a; i <= b; i += st) { p.push(at(i, g(v0, i))); q.push(at(i, g(v1, i))); } return [...p, ...q.reverse()]; };
  return { C, W, N, at, near, band, n: C.length, poly: [...C.map((_, i) => at(i, 1)).filter((_, i) => i % 2 === 0 || i === C.length - 1), ...C.map((_, i) => at(i, -1)).filter((_, i) => i % 2 === 0 || i === C.length - 1).reverse()] };
}
// the round of a swept body under the light: a shaded side with an edge, a deeper core in it, a lit band, wet glints. a..b in steps
function roundOff(f, B, p, a, b, o = {}) {
  const L = norm(f.o.light), dot = i => B.N[i][0] * L[0] + B.N[i][1] * L[1], wob = (i, k) => 0.05 * Math.sin(i * 0.55 + k); let i = a;
  while (i < b) { const sg = dot(i) >= 0 ? 1 : -1; let j = i; while (j < b && (dot(j) >= 0 ? 1 : -1) === sg) j++; const t = z => { const d = Math.abs(dot(Math.min(B.n - 1, z))); return 0.34 / Math.hypot(d, 0.34); }, e = Math.min(j + 1, b);
    if (e - i > 1) { f.flat(B.band(i, e, z => -sg * (t(z) + wob(z, 0)), z => -sg * 1.3, 1), p.d, { op: 0.85 }); f.flat(B.band(i, e, z => -sg * (t(z) + 0.34 + wob(z, 2)), z => -sg * 1.3, 1), p.dd, { op: 0.5 });
      f.flat(B.band(i, e, z => sg * (0.62 - 0.4 * t(z)) + wob(z, 1), z => sg * (0.62 - 0.4 * t(z)) + sg * (0.3 * (1 - t(z) * 0.6)) + wob(z, 3), 1), p.l, { op: o.lit ?? 0.34 }); }
    i = j; }
  if (o.glint) { let k = a + 1; while (k < b - 3) { const n = 3 + Math.floor(f.r() * 5), s = []; if (Math.abs(dot(k)) > 0.3) { const sg = dot(k) > 0 ? 1 : -1; for (let q = k; q < Math.min(b, k + n); q++) s.push(B.at(q, sg * (0.58 + 0.05 * Math.sin(q)))); if (s.length > 2) f.stroke(s, B.W[k] * 0.16, '#f2f8f4', { op: o.glint }); } k += n + 2 + Math.floor(f.r() * 5); } }
}
// SCALES over a swept body from i = a to b: each row wraps the form, so they crowd toward the edges; toward b they thin out. size px
function scales(f, B, a, b, size, p, o = {}) {
  const L = norm(f.o.light); let row = 0;
  for (let i = a; i < b; i += Math.max(1, Math.round(size * 0.72 / (o.step || 5)))) { row++; const n = Math.max(3, Math.round(B.W[i] * Math.PI * 0.5 / size * 1.35)), fade = o.fade ? Math.min(1, (b - i) / o.fade) : 1;
    for (let k = 0; k < n; k++) { const th = ((k + (row % 2 ? 0.5 : 0)) / n - 0.5) * Math.PI, v = Math.sin(th), w = Math.cos(th); if (w < 0.12 || f.r() > fade) continue; const c = B.at(i, v), d = norm(sub(B.at(i + 2, v), B.at(i - 2, v))), q = [-d[1], d[0]], s = size * 0.56, lit = (B.N[i][0] * L[0] + B.N[i][1] * L[1]) * v;
      const u = [add(c, add(mul(q, -s * w), mul(d, s * 0.7))), add(c, add(mul(q, -s * w * 0.75), mul(d, -s * 0.25))), add(c, mul(d, -s * 0.75)), add(c, add(mul(q, s * w * 0.75), mul(d, -s * 0.25))), add(c, add(mul(q, s * w), mul(d, s * 0.7)))];
      if ((k * 5 + row * 3) % 7 === 0) f.flat(u, (k + row) % 2 ? p.dd : p.l, { op: 0.26 }); if (lit > 0.1) f.line(u.slice(1, 4).map(z => add(z, mul(d, 2))), 1.2, p.l, { op: 0.35 + lit * 0.35 }); f.line(u, 1.1, INK, { op: 0.62 }); } }
}
// a LOCK of long wet hair or weed along a curve: tapered to a point, a dark side and a lit one, a few strands following it
function lock(f, ctrl, w, p, o = {}) {
  const C = KI.spline(ctrl, 7), n = C.length, wd = t => w / 2 * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * t)), 0.75) * (1 + 0.16 * Math.sin(t * 7 + (o.ph || 0))) + 0.5, L = norm(f.o.light), P = [], Q = [], A = [], M = [];
  C.forEach((c, i) => { const d = norm(sub(C[Math.min(n - 1, i + 1)], C[Math.max(0, i - 1)])), q = [-d[1], d[0]], x = wd(i / (n - 1)), sg = q[0] * L[0] + q[1] * L[1] > 0 ? 1 : -1; P.push(add(c, mul(q, x))); Q.push(add(c, mul(q, -x))); A.push(add(c, mul(q, sg * x * 0.42))); M.push(add(c, mul(q, -sg * x * 0.35))); });
  const poly = [...P, ...Q.slice().reverse()]; f.part(poly, { fill: p.c, shade: 0, hi: 0, inkW: o.inkW ?? 1.3, inkHeavy: 0, cast: false, hatch: false, k: 0.9 });
  clip(f, poly, () => { f.stroke(M, w * 0.75, p.dd, { op: 0.6 }); f.stroke(A.slice(Math.floor(n * 0.08), Math.floor(n * 0.86)), w * 0.3, p.l, { op: o.lit ?? 0.5 }); f.line(C.slice(1, n - 2), 1, INK, { op: 0.6 }); if (w > 12) { f.line(P.map((q, i) => lerp(q, C[i], 0.45)).slice(1, n - 3), 0.9, INK, { op: 0.45 }); f.line(A.map((q, i) => lerp(q, C[i], 0.4)).slice(2, Math.floor(n * 0.7)), 0.9, p.l, { op: 0.5 }); }
    if (w > 34) for (let k = 0; k < Math.round(w / 7); k++) { const u = (k + 0.5) / Math.round(w / 7) * 2 - 1, g = C.map((c, i) => add(c, mul(sub(P[i], c), u * 0.92 + 0.06 * Math.sin(i * 0.3 + k)))).slice(1 + k % 3, n - 2 - (k * 5) % 7); f.line(g, k % 3 ? 1.3 : 2, k % 3 === 1 ? p.l : INK, { op: k % 3 === 1 ? 0.42 : 0.5 }); } });
  return C;
}

// a TORN EDGE along pts: no two tears alike: a few long strips, shallow bites between them, corners that hang. depth px, dir the way it hangs
function torn(f, pts, depth, dir = [0, 1], o = {}) {
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + E.len(sub(pts[i], pts[i - 1])));
  const T = S[S.length - 1], at = s => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; return lerp(pts[i - 1], pts[i], (s - S[i - 1]) / (S[i] - S[i - 1] || 1)); }, out = [pts[0]], st = o.step ?? depth * 1.1; let s = st * (0.4 + f.r() * 0.6), k = 0;
  while (s < T - st * 0.35) { const long = f.r() < 0.34, d = depth * (long ? 0.95 + f.r() * 0.5 : 0.15 + f.r() * 0.4), w = st * (0.3 + f.r() * 0.35), n = [dir[0] + (f.r() - 0.5) * 0.35, dir[1] + (f.r() - 0.5) * 0.35];
    out.push(add(at(s), mul(dir, -depth * 0.12 * f.r()))); if (long) { const q = Math.min(T, s + w * 2.2), b = mul(n, d); out.push(add(at(s + w * 0.2), mul(n, d * 0.6))); out.push([...add(at(s + w * 0.35), b), 1]); out.push([...add(at(Math.min(T, s + w * (0.9 + f.r() * 0.5))), mul(b, 0.72 + f.r() * 0.2)), 1]); out.push(add(at(q), mul(n, d * 0.35))); s += w * 1.5; } else out.push([...add(at(Math.min(T, s + w * 0.6)), mul(n, d)), 1]);
    s += st * (0.65 + f.r() * 0.9); k++; }
  out.push(pts[pts.length - 1]); return out;
}
// a sleeve or trouser end torn off round a limb: from a to b, widths wa, wb
function tornTube(f, a, b, wa, wb, depth, o = {}) { const l = E.limb(a, b, wa, wb, { steps: 10, capB: false, capA: o.capA, capK: o.capK, p: o.p, q: o.q }), d = norm(sub(b, a)), i = 10, bow = mul(d, wb * 0.1); const e = [l[i], add(lerp(l[i], l[i + 1], 0.3), bow), add(lerp(l[i], l[i + 1], 0.7), bow), l[i + 1]]; return [...l.slice(0, i), ...torn(f, e, depth, d, o), ...l.slice(i + 2)]; }

module.exports = { heavy, roundOff, sweep, scales, lock, torn, tornTube, K, KI, E, INK, pal, clip, plane, seeded, hatch, open, flesh, cloth, leather, tube, hand, fist, sleeve, limb2, face, marbling, crab, runlet, threads, split, side };
