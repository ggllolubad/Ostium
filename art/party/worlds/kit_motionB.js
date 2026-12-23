// Repairs of the foes of Mire, Baths, Pits and Coast (2026-12-23, day). New functions only.
//   wrapFist   kit_flesh3's fist for a thick thing (a column, a prop): seen from the back, the fingers go over it and round, ending
//              blunt and dark at its far edge instead of lying on it in points
//   emptySkin  a hand's skin come off whole: flat, shrunken, no hand in it. It hangs in folds, light comes through it
'use strict';
const D = require('./kit_flesh3');
const { E, INK, pal, clip, plane, flesh, tube } = D;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;

function wrapFist(f, C, ax, W, s, p, o = {}) {
  const lo = rot(sub(W, C), -ax), sy = lo[1] > 0 ? -1 : 1, F = q => q.map(z => { const r = add(C, rot([z[0] * s, z[1] * s * sy], ax)); return z[2] ? [...r, 1] : r; }), w0 = [lo[0] / s, lo[1] / s * sy], fat = o.fat ?? 1, ts = o.thumbSide ?? 1, view = o.view || 'back', r = (o.r ?? 7) / s;
  const look = (x = {}) => flesh(f, p, Object.assign({ shade: 0.36, maxShade: s * 0.11, inkW: 1.1, inkHeavy: 2.1, cast: false, texOp: 0.1, hatch: false }, x)), wd = 0.27 * fat, ww = o.ww ?? 0.32;
  const wn = norm(sub([0, -0.45], w0)), wq = [-wn[1], wn[0]], kn = -r - 0.2;   // y of the knuckle row
  const back = () => { const a = add(w0, mul(wq, ww * (wq[0] > 0 ? 1 : -1))), b = add(w0, mul(wq, -ww * (wq[0] > 0 ? 1 : -1))), sd = a[0] > b[0] ? [a, b] : [b, a];
    const o1 = [sd[1], lerp(sd[1], [-0.56, kn], 0.5), [-0.57, kn - 0.02], [-0.5, kn + 0.12], [-0.27, kn + 0.17], [0, kn + 0.18], [0.27, kn + 0.17], [0.5, kn + 0.11], [0.57, kn - 0.04], lerp(sd[0], [0.56, kn], 0.5), sd[0]];
    f.part(F(o1), look({ inkW: 0, inkHeavy: 0 })); f.line(F(o1.slice(0, 4)), 2, INK); f.line(F(o1.slice(7)), 2, INK);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.27, k = [x, kn + 0.04]; f.flat(F([[x - 0.08, kn + 0.05], [x - 0.03, kn - 0.06], [x + 0.05, kn - 0.06], [x + 0.08, kn + 0.04], [x, kn + 0.09]]), p.l, { op: 0.4 }); f.line(F([[x - 0.1, kn + 0.1], [x, kn + 0.16], [x + 0.1, kn + 0.1]]), 1.2, INK, { op: 0.6 }); f.stroke(F([lerp(k, w0, 0.22), lerp(k, w0, 0.45), lerp(k, w0, 0.72)].map(q => add(q, [0.06, 0]))), s * 0.05, p.d, { op: 0.7 }); } };
  const fingers = tips => { for (const i of o.order || [0, 1, 2, 3]) { const x = (i - 1.5) * 0.27, l = [0.0, 0.03, 0.02, -0.05][ts > 0 ? 3 - i : i];
      const q = tips ? [[x * 1.02, -r - 0.24], [x, -r - 0.08], [x * 0.98, r * 0.4], [x * 0.96, r + 0.12 + l]] : [[x, kn - 0.02], [x * 1.01, -r * 0.45], [x, r * 0.5], [x * 0.99, r + 0.05 + l * 0.6]];
      const fq = F(tube(q, tips ? [wd, wd * 1.02, wd * 0.96, wd * 0.72] : [wd, wd * 1.03, wd * 1.02, wd * 0.96], { bp: [[1, 0.5, 0.06, 0.3]], bq: [[1, 0.5, 0.06, 0.3]] })); f.part(fq, look());
      if (!tips) clip(f, fq, () => { plane(f, F([[x - wd, r * 0.45], [x, r * 0.62], [x + wd, r * 0.45], [x + wd, r + 0.4], [x - wd, r + 0.4]]), p.d, 0.75); plane(f, F([[x - wd, r * 0.86], [x, r * 0.95], [x + wd, r * 0.86], [x + wd, r + 0.4], [x - wd, r + 0.4]]), p.dd, 0.6); });
      const m = tips ? [x, -r - 0.02] : [x, -r * 0.1 + 0.02]; f.flat(F(ell(m, wd * 0.3, 0.08, 0, 8)), p.l, { op: 0.55 }); for (const d of [-0.035, 0.04]) f.line(F([[m[0] - wd * 0.28, m[1] + d], [m[0], m[1] + d * 1.5], [m[0] + wd * 0.28, m[1] + d]]), 1, INK, { op: 0.5 });
      if (tips) { const n = [x * 0.96, r + 0.1 + l]; f.flat(F([[n[0] - wd * 0.26, n[1] - 0.07], [n[0] + wd * 0.26, n[1] - 0.07], [n[0] + wd * 0.24, n[1] + 0.07], [n[0], n[1] + 0.12], [n[0] - wd * 0.24, n[1] + 0.07]]), o.nailC || mix(p.c, '#3a4068', 0.45), { op: 0.9 }); f.line(F([[n[0] - wd * 0.24, n[1] - 0.07], [n[0], n[1] - 0.09], [n[0] + wd * 0.24, n[1] - 0.07]]), 0.9, INK, { op: 0.6 }); } } };
  const thumb = tips => { const x = 0.52 * ts, q = tips ? [[x * 0.8, 0.42], [x * 1.0, r + 0.02], [x * 1.05, -r * 0.6], [x * 0.92, -r - 0.18]] : [lerp([x * 0.95, kn], w0, 0.3), [x * 1.12, kn + 0.12], [x * 1.3, -r * 0.4], [x * 1.42, r * 0.5]]; f.part(F(tube(q, [wd * 1.2, wd * 1.14, wd, wd * 0.72])), look()); f.line(F([add(q[2], [-0.1, 0]), add(q[2], [0, 0.03]), add(q[2], [0.1, 0])]), 1, INK, { op: 0.55 }); };
  if (view === 'back') { if (o.part !== 'over') thumb(false); if (o.part !== 'behind') { fingers(false); back(); } }
  else { if (o.part !== 'over') { back(); } if (o.part !== 'behind') { fingers(true); } }
  return F;
}

// W: where it still holds on; L: its length; s: +1 / -1 mirrors it; p: skin colours
function emptySkin(f, W, L, p, s = 1, o = {}) {
  const F = q => q.map(z => { const r = add(W, [z[0] * L * s * 1.3, z[1] * L]); return z[2] ? [...r, 1] : r; }), q0 = pal(mix(p.c, '#c9b48e', 0.42), { d: mix(p.d, '#6e5848', 0.4), dd: p.dd, l: mix(p.l, '#efe2bc', 0.5) }), i0 = f.out.length;
  const rib = (pts, w, k) => { const t = F(tube(pts, w)); f.part(t, flesh(f, q0, { shade: 0.2, inkW: 1.1, inkHeavy: 1.9, cast: false, hatch: false, maxShade: 3, texOp: 0.1 })); clip(f, t, () => { f.stroke(F(pts.map(z => [z[0] + 0.012, z[1]])), L * 0.02, q0.d, { op: 0.75 }); f.stroke(F(pts.map(z => [z[0] - 0.012, z[1]])), L * 0.01, q0.l, { op: 0.9 }); }); const e = pts[pts.length - 1]; if (k) f.flat(F([[e[0] - 0.02, e[1] - 0.05], [e[0] + 0.02, e[1] - 0.045], [e[0] + 0.012, e[1] - 0.005], [e[0] - 0.016, e[1] - 0.008]]), '#a58278', { stroke: INK, sw: 0.7 }); };
  // fingers: ribbons, each fallen its own way; one torn short, two clinging together, one turned inside out at its end
  rib([[0.08, 0.42], [0.12, 0.54], [0.1, 0.66], [0.13, 0.75]], [0.07, 0.05, 0.042, 0.014]);
  rib([[-0.07, 0.44], [-0.1, 0.6], [-0.06, 0.76], [-0.09, 0.9], [-0.13, 0.95]], [0.07, 0.05, 0.046, 0.034, 0.016], 1);
  rib([[0.02, 0.44], [0.03, 0.62], [-0.01, 0.8], [0.03, 0.96], [0.02, 1.04]], [0.07, 0.052, 0.044, 0.04, 0.018], 1);
  rib([[-0.02, 0.46], [-0.03, 0.6], [-0.05, 0.7]], [0.06, 0.046, 0.02]);
  rib([[0.09, 0.2], [0.15, 0.3], [0.13, 0.42], [0.17, 0.5]], [0.08, 0.05, 0.04, 0.014]);
  const pm = F([[-0.1, -0.04], [-0.085, 0.08], [-0.115, 0.2], [-0.08, 0.32], [-0.115, 0.44], [-0.09, 0.51], [-0.04, 0.47], [0.0, 0.52], [0.05, 0.47], [0.1, 0.5], [0.115, 0.4], [0.075, 0.3], [0.1, 0.18], [0.07, 0.07], [0.09, -0.04]]);
  f.part(pm, flesh(f, q0, { shade: 0.25, inkW: 1.2, inkHeavy: 2.2, cast: false, hatch: false, maxShade: L * 0.03, texOp: 0.1 }));
  clip(f, pm, () => { plane(f, F([[-0.14, -0.06], [0.14, -0.06], [0.1, 0.05], [0.03, 0.09], [-0.03, 0.04], [-0.12, 0.08]]), '#a8564a', 0.6); plane(f, F([[0.0, 0.02], [0.05, 0.12], [0.02, 0.26], [0.06, 0.42], [0.14, 0.5], [0.14, 0.0]]), q0.d, 0.7);
    for (const [q, w, c, op] of [[[[-0.05, 0.02], [-0.03, 0.16], [-0.06, 0.3], [-0.05, 0.48]], 0.03, q0.dd, 0.55], [[[0.03, 0.04], [0.06, 0.18], [0.02, 0.32], [0.05, 0.48]], 0.026, q0.dd, 0.6], [[[-0.07, 0.04], [-0.055, 0.18], [-0.085, 0.32]], 0.014, q0.l, 0.95], [[[0.005, 0.08], [0.02, 0.22], [-0.015, 0.4]], 0.016, q0.l, 0.95], [[[-0.09, 0.34], [-0.02, 0.38], [0.06, 0.35]], 0.012, INK, 0.5], [[[-0.09, 0.18], [0.0, 0.215], [0.08, 0.17]], 0.012, INK, 0.45]]) f.stroke(F(q), L * w, c, { op }); });
  const g = f.out.splice(i0).join('\n'); f.raw(`<g opacity="${o.op ?? 0.9}">${g}</g>`);
}
// A SLEEVE WITH AN ARM IN IT: full at the shoulder, drawn thin where the cloth hangs free, stretched over the point of the elbow, crushed
// in the crook, slack under the forearm by its own weight, gathered at its end. S shoulder, J elbow, C where it stops. ws: full widths at
// shoulder, middle of the upper arm, elbow, middle of the forearm, end. p: {c, d, dd, l}. Cut across the elbow's bisector for the bones.
function clothArm(f, S, J, C, ws, p, bones, o = {}) {
  const V = require('./kit_vessel2'), B = require('./kit_bathsB'), h = ws.map(x => x / 2), u = norm(sub(S, J)), v = norm(sub(C, J)), LU = E.len(sub(S, J)), LV = E.len(sub(C, J));
  const bi = Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.08 ? [u[1], -u[0]] : norm(add(u, v)), out = mul(bi, -1), nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1;
  const a = (t, k) => add(lerp(S, J, t), mul(nu, su * k)), b = (t, k) => add(lerp(J, C, t), mul(nv, sv * k)), g = (o.slack ?? 0.5) * h[3];   // a, b: +k is the elbow's side
  const oD = Math.max(0, nv[1] * sv), iD = Math.max(0, -nv[1] * sv);   // which edge of the forearm is its under side: that one bellies
  const O = [a(-h[0] * 0.95 / LU, 0), a(-h[0] * 0.7 / LU, h[0] * 0.62), a(-0.02, h[0] * 1.0), a(0.2, h[0] * 1.03), a(0.42, h[1] * 0.93), a(0.6, h[1] * 0.98), a(0.78, h[2] * 0.93), add(add(J, mul(out, h[2] * 1.12)), mul(u, h[2] * 0.42)), add(add(J, mul(out, h[2] * 1.16)), mul(v, h[2] * 0.3)), b(0.26, h[3] * (0.96 + 0.1 * oD)), b(0.46, h[3] * 0.98 + g * oD * 0.8), b(0.68, h[3] * 0.95 + g * oD), b(0.86, h[4] * 1.06 + g * oD * 0.8), b(0.96, h[4] * 1.0), b(1.02, h[4] * 0.84)];
  const cr = add(J, mul(bi, h[2] * 0.62)), I = [b(1.02, -h[4] * 0.84), b(0.95, -h[4]), b(0.82, -h[4] * 1.08 - g * iD * 0.7), b(0.62, -h[3] * 0.92 - g * iD), b(0.42, -h[3] * 1.0 - g * iD * 0.5), b(Math.min(0.3, h[2] * 1.1 / LV), -h[3] * 0.98), add(cr, mul(v, h[2] * 0.12)), [...cr, 1], add(cr, mul(u, h[2] * 0.14)), a(Math.max(0.7, 1 - h[2] * 1.15 / LU), -h[2] * 1.0), a(0.56, -h[1] * 0.98), a(0.34, -h[1] * 1.03), a(0.1, -h[0] * 0.98), a(-h[0] * 0.6 / LU, -h[0] * 0.66)];
  const q = [...O, ...I], sd = o.root ?? 0.6;
  D.split(f, () => {
    f.part(q, B.cloth(f, p, { maxShade: h[1] * 0.55, inkW: 0, inkHeavy: 0, castOp: 0.45 }));
    clip(f, q, () => {
      const L = norm(f.o.light), oU = (nu[0] * L[0] + nu[1] * L[1]) * su > 0 ? 1 : -1, oV = (nv[0] * L[0] + nv[1] * L[1]) * sv > 0 ? 1 : -1;
      plane(f, [a(-0.1, oU * h[0] * 0.2), a(0.02, oU * h[0] * 0.78), a(0.26, oU * h[0] * 0.74), a(0.42, oU * h[1] * 0.5), a(0.24, oU * h[0] * 0.12)], p.l, 0.42); plane(f, [b(0.2, oV * h[3] * 0.3), b(0.34, oV * h[3] * 0.76), b(0.62, oV * h[3] * 0.72), b(0.8, oV * h[4] * 0.5), b(0.5, oV * h[3] * 0.2)], p.l, 0.38);
      plane(f, [add(J, mul(out, h[2] * 1.0)), add(J, add(mul(out, h[2] * 0.6), mul(u, h[2] * 0.5))), add(J, mul(out, h[2] * 0.3)), add(J, add(mul(out, h[2] * 0.62), mul(v, h[2] * 0.5)))], p.l, 0.4);
      plane(f, [add(cr, mul(u, h[2] * 0.7)), add(J, mul(out, -h[2] * 0.1)), add(cr, mul(v, h[2] * 0.7)), add(cr, mul(bi, h[2]))], p.dd, 0.55);   // the dark of the crook
      const F = (z, w) => V.fold(f, z, w, p, { open: true });
      F([cr, add(J, mul(bi, h[2] * 0.1)), add(J, add(mul(out, h[2] * 0.6), mul(u, h[2] * 0.2)))], h[2] * 0.2); F([add(cr, mul(u, h[2] * 0.2)), a(0.8, 0), a(0.62, h[1] * 0.62)], h[2] * 0.19); F([add(cr, mul(v, h[2] * 0.2)), b(0.24, h[3] * 0.05), b(0.44, h[3] * 0.7)], h[2] * 0.18);
      F([a(-0.02, h[0] * 0.3), a(0.24, h[0] * 0.5), a(0.5, h[1] * 0.42)], h[0] * 0.16); F([a(0.04, -h[0] * 0.4), a(0.34, -h[1] * 0.2), a(0.66, -h[1] * 0.42)], h[0] * 0.15);
      const lo = oD > iD ? 1 : -1; F([b(0.5, -lo * h[3] * 0.5), b(0.64, lo * h[3] * 0.2), b(0.72, lo * (h[3] + g) * 0.86)], h[3] * 0.17); F([b(0.98, -lo * h[4] * 0.3), b(0.84, lo * h[4] * 0.2), b(0.76, lo * (h[4] + g) * 0.7)], h[4] * 0.16);
      for (const k of [-0.62, -0.2, 0.24, 0.66]) f.stroke([b(1.02, k * h[4] * 0.86), b(0.95, k * h[4]), b(0.87, k * h[4] * 1.1)], h[4] * 0.12, p.dd, { op: 0.6 });
      if (o.after) o.after({ a, b, h, cr });
    });
    const soft = 3; f.stroke(O.slice(0, soft + 1), 3, p.dd, { op: sd }); f.stroke(I.slice(-3), 3, p.dd, { op: sd }); f.line(O.slice(soft - 1), o.near === false ? 2.2 : 3, INK); f.line(I.slice(0, 8), 2, INK); f.line(I.slice(7, -1), 2.2, INK);
  }, [[bones[0], D.side(J, norm(sub(u, v)), h[2] * 1.06)], [bones[1], D.side(J, norm(sub(v, u)), h[2] * 1.06)]]);
  if (o.cuff !== false) { f.bone(bones[1]); const w = o.cuff ?? 0.34, R = [0, 1].map(i => [-1.06, -0.4, 0.4, 1.06].map((k, j) => add(b(0.98, k * h[4] * (i ? 1.04 : 1)), mul(v, (i ? 1 : -1) * h[4] * w * [0.7, 1, 1, 0.7][j])))), r = [...R[0], ...R[1].slice().reverse()]; f.part(r, B.cloth(f, p, { maxShade: h[4] * 0.3, inkW: 1.5, inkHeavy: 2.8, castOp: 0.5 })); clip(f, r, () => { for (const k of [-0.6, -0.1, 0.45]) f.stroke([add(b(0.98, k * h[4]), mul(v, -h[4] * w)), add(b(0.98, (k + 0.14) * h[4]), [0, 0]), add(b(0.98, (k + 0.06) * h[4]), mul(v, h[4] * w))], h[4] * 0.1, p.dd, { op: 0.6 }); f.line(R[0].map(z => add(z, mul(v, h[4] * w * 0.5))), 1.8, p.l, { op: 0.6 }); }); }
  return { a, b, h };
}
// A SLEEVED ARM FOLDED HARD, the forearm laid back over the upper arm: two forms, each whole and round at the elbow. ws: shoulder, middle
// of the upper arm, elbow, where the sleeve ends. t: how far along the forearm it is rolled. skin(): draws the bare forearm between the two
function foldSleeve(f, S, J, W, ws, t, p, bones, skin, o = {}) {
  const V = require('./kit_vessel2'), B = require('./kit_bathsB');
  const form = (bone, a, b, wa, wm, wb, capA, capB, folds) => { f.bone(bone); const d = norm(sub(b, a)), n = [-d[1], d[0]], at = (x, v) => add(lerp(a, b, x), mul(n, v)), L = E.len(sub(b, a)), q = [];
    if (capA) for (let i = 1; i < 6; i++) { const g = Math.PI * i / 6; q.push(add(a, add(mul(n, -Math.cos(g) * wa / 2), mul(d, -Math.sin(g) * wa * 0.46)))); }
    q.push(at(0.02, wa / 2), at(0.28, wa * 0.51), at(0.55, wm / 2), at(0.8, wb * 0.48), at(1, wb / 2)); if (capB) for (let i = 1; i < 6; i++) { const g = Math.PI * i / 6; q.push(add(b, add(mul(n, Math.cos(g) * wb / 2), mul(d, Math.sin(g) * wb * 0.44)))); } q.push(at(1, -wb / 2), at(0.8, -wb * 0.52), at(0.55, -wm / 2), at(0.28, -wa * 0.5), at(0.02, -wa / 2));
    f.part(q, B.cloth(f, p, { maxShade: wa * 0.26, inkW: 1.8, inkHeavy: 3.4, castOp: 0.6 })); const lt = n[0] * f.o.light[0] + n[1] * f.o.light[1] > 0 ? 1 : -1; clip(f, q, () => { plane(f, [at(0, lt * wa * 0.1), at(0.06, lt * wa * 0.38), at(0.5, lt * wm * 0.36), at(0.8, lt * wb * 0.26), at(0.4, lt * wm * 0.08)], p.l, 0.42); for (const [z, w] of folds) V.fold(f, z.map(q0 => at(q0[0], q0[1] * wm)), w * wm, p, { open: true }); }); return { at, L, d, n }; };
  form(bones[0], S, J, ws[0], ws[1], ws[2], true, true, [[[[0.0, 0.3], [0.3, 0.1], [0.62, 0.24]], 0.15], [[[0.05, -0.3], [0.36, -0.2], [0.7, -0.36]], 0.14], [[[1.1, 0.1], [0.94, -0.1], [0.78, -0.44]], 0.13], [[[0.9, 0.42], [0.8, 0.16], [0.72, 0.0]], 0.12]]);
  skin();
  const C = lerp(J, W, t), g = form(bones[1], J, C, ws[2] * 0.96, ws[2] * 0.9, ws[3], true, false, [[[[-0.3, 0.0], [0.2, 0.2], [0.7, 0.1]], 0.14], [[[-0.1, -0.4], [0.3, -0.16], [0.8, -0.24]], 0.13]]);
  for (const k of [0, 1]) { const c = add(C, mul(g.d, k * ws[3] * 0.2)), w = ws[3] * (1.1 - k * 0.05), h = ws[3] * 0.15, r = [[-0.5, -h * 0.7], [-0.2, -h], [0.2, -h], [0.5, -h * 0.7], [0.52, h * 0.6], [0.2, h], [-0.2, h], [-0.52, h * 0.6]].map(z => add(c, add(mul(g.n, z[0] * w), mul(g.d, z[1])))); f.part(r, B.cloth(f, p, { maxShade: h * 0.7, inkW: 1.4, inkHeavy: 2.4, castOp: 0.5 })); for (const x of [-0.24, 0.1, 0.32]) f.stroke([add(c, add(mul(g.n, x * w), mul(g.d, -h * 0.7))), add(c, add(mul(g.n, (x + 0.05) * w), mul(g.d, h * 0.7)))], 2, p.dd, { op: 0.6 }); }
}
// steady(kit): the kit with every drawing function given random numbers of its own, forked from the figure's by one draw. A function that draws
// more or fewer strokes when the light stands elsewhere (kit_forge2's bronze) cannot shift what comes after it between the light passes any
// more: those shifts showed in the game as dark blotches and cracks gone out. Use it as  const G = steady(require('./kit_forge2'))
const steady = K => Object.fromEntries(Object.entries(K).map(([n, v]) => [n, typeof v !== 'function' ? v : function (f, ...a) { if (!f || typeof f.r !== 'function' || !f.out) return v.call(this, f, ...a); const r = f.r; f.r = E.rng(1 + Math.floor(r() * 2e9)); try { return v.call(this, f, ...a); } finally { f.r = r; } }]));
module.exports = { wrapFist, emptySkin, clothArm, foldSleeve, steady };
