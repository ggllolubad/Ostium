// Arms for the figures drawn in solid() (kit_fleet2, kit_coast2), made for the blind review of 2026-12-23: a near sleeve that was a shell or an egg.
//   setIn  a sleeve set into its coat: the shoulder slopes to the neck and has no edge against the body, the armhole seam shows, the upper arm is slimmer than the shoulder,
//          the elbow has a point, folds fan out of the crook and hang from the armpit. S shoulder, J elbow, C cuff; r: [shoulder, mid upper, elbow, mid fore, cuff]
//          o.neck: where the shoulder's slope starts at the neck, o.nr: its half thickness there
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, solid, cap, egg, ridge, folds, share, clipDraw } = Q;
const { add, sub, mul, lerp, norm, len, mix } = E;
function setIn(f, S, J, C, r, tones, bones, o = {}) {
  const u = norm(sub(J, S)), v = norm(sub(C, J)), nu = [-u[1], u[0]], nv = [-v[1], v[0]], s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1, out = norm(sub(u, v)), LU = len(sub(J, S));   // out: the elbow's side
  const a = (t, k = 0) => add(lerp(S, J, t), mul(nu, -k * s * r[1])), b = (t, k = 0) => add(lerp(J, C, t), mul(nv, -k * s * r[3]));   // +k: the elbow's side, -k: the crook's
  const cr = add(J, mul(out, -r[2] * 0.6)), w = r[2] * 0.2 * (o.cloth ?? 1.2), dn = nv[1] * -s > 0 ? 1 : -1, sl = o.slack ?? 0.35, base = { step: o.step, pen: o.pen, tex: o.tex };
  if (o.neck) { const n = o.neck, d = norm(sub(S, n)), up = d[0] > 0 ? [d[1], -d[0]] : [-d[1], d[0]]; f.bone(o.torso || 'torso');   // the slope from the neck, part of the coat: ink on its upper edge only
    solid(f, [cap([n, lerp(n, S, 0.55), S, a(0.16, 0.05)], [o.nr || r[0] * 0.5, r[0] * 0.78, r[0] * 0.92, r[0] * 0.8]), ...folds([[[lerp(n, S, 0.2), add(lerp(n, S, 0.7), mul(up, -r[0] * 0.2)), add(S, mul(up, -r[0] * 0.7))], w, 0.8]], f.L)], tones, { ...base, soft: r[0] * 0.5, open: p => { const q = sub(p, n); return q[0] * up[0] + q[1] * up[1] < r[0] * 0.3 || q[0] * d[0] + q[1] * d[1] < 0; } }); }
  const M = [cap([a(-0.02), a(0.3, 0.04), a(0.62), a(0.9)], [r[0] * 0.86, r[1] * 1.03, r[1] * 0.94, r[2] * 0.92]), egg(add(J, mul(out, r[2] * 0.3)), r[2] * 0.72, r[2] * 0.66, Math.atan2(out[1], out[0]), r[2] * 0.74),
    cap([J, b(0.32), b(0.7), C], [r[2] * 0.84, r[3], r[3] * 0.97, r[4]]), ...(sl ? [cap([b(0.16, dn * 0.2), b(0.46, dn * (0.2 + sl)), b(0.84, dn * 0.1)], [r[3] * 0.68, r[3] * 0.72, r[4] * 0.7], 0.8)] : []),
    ...folds([[[cr, add(J, mul(out, -r[2] * 0.04)), add(J, mul(out, r[2] * 0.6))], w * 1.25, 1.2], [[cr, add(J, mul(u, -r[2] * 0.45)), add(add(J, mul(out, r[2] * 0.5)), mul(u, -r[2] * 0.95))], w * 1.15, 1.15], [[cr, a(0.66, -0.1), a(0.44, 0.72)], w * 1.1, 1.05],
      [[cr, add(J, mul(v, r[2] * 0.5)), add(add(J, mul(out, r[2] * 0.42)), mul(v, r[2] * 0.95))], w * 1.1, 1.1], [[cr, b(0.42, 0.05), b(0.62, 0.7)], w, 0.95],
      [[a(0.08, -0.85), a(0.3, -0.2), a(0.5, 0.86)], w * 1.05, 1, { open: true }], [[a(0.1, -0.55), a(0.4, -0.45), a(0.72, -0.62)], w * 0.9, 0.85], [[a(-0.02, 0.35), a(0.16, 0.62), a(0.34, 0.8)], w * 0.85, 0.8],
      [[b(0.99, 0.5), b(0.82, 0.1), b(0.66, 0.5)], w * 0.8, 0.85], [[b(1, -0.45), b(0.84, -0.2), b(0.7, -0.6)], w * 0.8, 0.85]], f.L), ...(o.f ? o.f({ a, b, u, v, out, cr }) : [])];
  const m = norm(add(u, v)), lap = Math.max(o.lap || 0, r[2] * 1.06); let I;
  share(f, () => { I = solid(f, M, tones, { ...base, soft: r[2] * 0.32, cast: o.cast ?? true, open: p => len(sub(p, a(-0.06))) < r[0] * 1.02 && !(o.ink && o.ink(p)), after: i => {
      // the crook is dark, the point of the elbow rubbed pale
      f.flat([add(cr, mul(u, -r[2] * 0.7)), add(J, mul(out, -r[2] * 0.12)), add(cr, mul(v, r[2] * 0.7)), add(cr, mul(out, -r[2] * 0.7))], tones[4], { op: 0.5 }); for (const k of [-0.5, 0, 0.45]) f.stroke([cr, add(J, mul(out, r[2] * 0.1)), add(J, add(mul(out, r[2] * 0.55), mul(m, k * r[2])))], w * 0.5, tones[4], { op: 0.6, taper: 'end' });
      const e = add(J, mul(out, r[2] * 0.55)); for (let q = 0; q < 9; q++) { const p = add(e, [(f.r() - 0.5) * r[2] * 0.9, (f.r() - 0.5) * r[2] * 0.9]); f.stroke([p, add(p, mul(m, r[2] * (0.12 + f.r() * 0.16)))], Math.max(1.4, w * 0.22), tones[0], { op: 0.5 }); }
      // the armhole: a sunk seam and its stitches
      const am = [a(0.02, 1.15), a(0.13, 0.5), a(0.16, -0.1), a(0.1, -0.7), a(0.0, -1.1)]; f.stroke(am, w * 0.55, tones[4], { op: 0.75, taper: 'both' }); f.stroke(am.map(p => add(p, mul(u, w * 0.5))), w * 0.3, tones[0], { op: 0.55, taper: 'both' }); for (let q = 0; q < 8; q++) { const t = (q + 0.6) / 8, i0 = Math.min(3, Math.floor(t * 4)), p = lerp(am[i0], am[i0 + 1], t * 4 - i0); f.line([add(p, mul(u, -w * 0.4)), add(p, mul(u, w * 0.45))], Math.max(1.1, w * 0.13), tones[0], { op: 0.7 }); }
      if (o.after) o.after({ a, b, u, v, out, cr, I: i }); } }); }, [[bones[0], Q.half(J, mul(m, -1), lap)], [bones[1], Q.half(J, m, lap)]]);
  return { I, a, b, u, v, out, cr };
}
module.exports = { setIn };
