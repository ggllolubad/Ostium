// Arms for the figures drawn in solid() (kit_fleet2, kit_coast2), made for the blind review of 2026-12-23: a near sleeve that was a shell or an egg.
//   setIn  a sleeve set into its coat: the shoulder slopes to the neck and has no edge against the body, the armhole seam shows, the upper arm is slimmer than the shoulder,
//          the elbow has a point, folds fan out of the crook and hang from the armpit. S shoulder, J elbow, C cuff; r: [shoulder, mid upper, elbow, mid fore, cuff]
//   clasp  a hand closed on a bar, hand and bar as one thing. C: middle of the hand on the bar, ax: the bar's direction toward the thumb's end, W: the wrist, s: width of the four
//          knuckles along the bar, h: half the bar's thickness, o.dn (+1/-1): the side of the bar the fingers go round on (+1: 90 degrees clockwise of ax on the canvas; else the side away from the wrist).
//          view 'back': back of the hand to us, fingers go over the bar and turn away under it. view 'tips': the bar lies in front of the palm, the fingers come round it toward us,
//          the thumb closes over them; call it twice, with part 'under' before the bar is drawn and part 'over' after it.
//          o.neck: where the shoulder's slope starts at the neck, o.nr: its half thickness there
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, solid, cap, egg, ridge, bump, folds, share, clipDraw } = Q;
const { add, sub, mul, lerp, norm, len, mix } = E;
function setIn(f, S, J, C, r, tones, bones, o = {}) {
  if (!o.gloss) tones = [mix(tones[1], tones[0], 0.12), mix(tones[1], tones[2], 0.4), ...tones.slice(2)];   // cloth takes no shine: a bright shoulder read as a polished ball (blind review, 2026-12-23)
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
      const am = [a(0.02, 1.15), a(0.13, 0.5), a(0.16, -0.1), a(0.1, -0.7), a(0.0, -1.1)]; f.stroke(am.slice(0, 4), w * 0.5, tones[4], { op: 0.6, taper: 'both' }); if (o.stitch) { f.stroke(am.map(p => add(p, mul(u, w * 0.5))), w * 0.3, tones[0], { op: 0.55, taper: 'both' }); for (let q = 0; q < 8; q++) { const t = (q + 0.6) / 8, i0 = Math.min(3, Math.floor(t * 4)), p = lerp(am[i0], am[i0 + 1], t * 4 - i0); f.line([add(p, mul(u, -w * 0.4)), add(p, mul(u, w * 0.45))], Math.max(1.1, w * 0.13), tones[0], { op: 0.7 }); } }
      if (o.after) o.after({ a, b, u, v, out, cr, I: i }); } }); }, [[bones[0], Q.half(J, mul(m, -1), lap)], [bones[1], Q.half(J, m, lap)]]);
  return { I, a, b, u, v, out, cr };
}
const five = p => Array.isArray(p) ? p : [p.l, mix(p.l, p.c, 0.5), p.c, p.d, p.dd];
function clasp(f, C, ax, W, s, h, pal, o = {}) {
  const t = five(pal), low = t.map((v, i) => t[Math.min(4, i + 1)]), ux = [Math.cos(ax), Math.sin(ax)], dn = o.dn ?? (-ux[1] * (C[0] - W[0]) + ux[0] * (C[1] - W[1]) >= 0 ? 1 : -1), uy = [-ux[1] * dn, ux[0] * dn], P = (x, y) => add(C, add(mul(ux, x * s), mul(uy, y * s))), H = h / s, step = Math.max(0.9, s / 26), pen = o.pen ?? Math.max(0.8, s / 46);
  const S = (M, tn, x = {}) => solid(f, M, tn, { step, pen, soft: s * 0.05, cast: false, grit: 0.2, ...x }), X = [0.37, 0.13, -0.12, -0.35], L = [0, 0.05, 0.03, -0.05], lean = o.lean ?? 0.05, R = [0.138, 0.144, 0.138, 0.12], w = P(0, 0), wl = [(W[0] - C[0]) * ux[0] + (W[1] - C[1]) * ux[1], (W[0] - C[0]) * uy[0] + (W[1] - C[1]) * uy[1]].map(v => v / s); void w;
  const wr = o.wrist ?? s * 0.3, dW = norm(sub(P(wl[0] * 0.3, -0.2), W)), nW = [-dW[1], dW[0]];
  const W0 = add(W, mul(dW, -s * 0.55)), cutW = [add(add(W, mul(dW, -s * 0.12)), mul(nW, -s * 3)), add(add(W, mul(dW, -s * 0.12)), mul(nW, s * 3)), add(add(W, mul(dW, s * 6)), mul(nW, s * 3)), add(add(W, mul(dW, s * 6)), mul(nW, -s * 3))].map(q => [...q, 1]), grow = d => Q.fade(f, add(W, mul(dW, -s * 0.1)), add(W, mul(dW, s * 0.22)), d);   // it grows out of the forearm
  const openW = p => { const q = sub(p, W); return q[0] * dW[0] + q[1] * dW[1] < s * 0.1; };
  if (o.view === 'tips') {
    if (o.part !== 'over') {   // behind the bar: palm, heel of the hand, the knuckles showing past the bar's far edge
      grow(() => S([cap([W0, W, lerp(W, P(0, -0.1), 0.55), P(0.02, 0)], [wr, wr, s * 0.36, s * 0.42], s * 0.3), cap([P(0.3, 0), P(-0.3, 0)], [s * 0.4, s * 0.36], s * 0.3), ...(o.folds === false ? [] : folds([[[P(0.1, -H - 0.34), P(-0.05, -H - 0.2), P(-0.3, -H - 0.16)], s * 0.035, 0.8]], f.L))], t, { open: openW, within: [cutW] })); return P; }
    f.flat([P(-0.5, -H * 0.2), P(0.52, -H * 0.2), P(0.54, H + 0.02), P(-0.5, H + 0.02)], '#120c0b', { op: 0.45 });   // the hand's shade on the bar
    for (let i = 3; i >= 0; i--) { const x = X[i], r = R[i] * s, top = -H * 0.5 - 0.06 + L[i] * -0.6, k = lean * (i - 1.5) * 0.4;
      S([cap([P(x + k, H + 0.06), P(x + 0.01, H * 0.35)], [r * 1.02, r * 1.0], r), cap([P(x + 0.01, H * 0.35), P(x + 0.03, top)], [r * 0.98, r * 0.84], r * 0.95), bump(P(x + k, H + 0.08), r * 0.8, r * 0.7, ax, r * 0.22), ...folds([[[P(x - 0.1, H * 0.3), P(x + 0.01, H * 0.36 + 0.02), P(x + 0.12, H * 0.3)], s * 0.018, 0.9]], f.L)], t);
      const n = P(x + 0.03, top + 0.02), q = (a, b) => add(n, add(mul(ux, a * r), mul(uy, b * r))); f.flat([q(-0.46, 0.34), q(-0.5, -0.2), q(-0.26, -0.62), q(0.26, -0.62), q(0.5, -0.2), q(0.46, 0.34), q(0, 0.46)], mix(t[0], '#d8c8b0', 0.35), { stroke: t[4], sw: pen * 0.9, op: 0.9 }); }
    // the thumb comes over the top and lies across the first two
    S([cap([P(0.3, -H - 0.36), P(0.44, -H - 0.12), P(0.34, -H * 0.45 - 0.1), P(0.1, -H * 0.2 - 0.06)], [s * 0.17, s * 0.165, s * 0.145, s * 0.115], s * 0.15), ...folds([[[P(0.28, -H - 0.06), P(0.42, -H * 0.8), P(0.52, -H - 0.02)], s * 0.02, 0.9]], f.L)], t, { open: p => { const q = sub(p, P(0.3, -H - 0.36)); return q[0] * uy[0] + q[1] * uy[1] < s * 0.02; } });
    return P;
  }
  // 'back'. The bar is drawn already. Its shade, then the thumb along the bar, then the fingers going round it, the back of the hand over their roots
  const y1 = o.len ?? H + 0.03, Ht = Math.min(H, 0.17);   // on a thick beam the thumb lies on its face
  f.flat([P(-0.56, -H), P(0.62, -H), P(0.6, H), P(-0.56, H)], '#120c0b', { op: 0.4 });
  if (o.thumb !== false) { S([cap([P(-0.02, -Ht - 0.2), P(0.32, -Ht - 0.13), P(0.6, -Ht - 0.03), P(0.76, -Ht + 0.06)], [s * 0.19, s * 0.155, s * 0.14, s * 0.105], s * 0.14), ...folds([[[P(0.5, -Ht - 0.2), P(0.53, -Ht - 0.06), P(0.5, -Ht + 0.1)], s * 0.018, 0.9]], f.L)], t); const n = P(0.72, -Ht), q = (a, b) => add(n, add(mul(ux, a * s), mul(uy, b * s))); f.flat([q(-0.05, -0.075), q(0.06, -0.05), q(0.08, 0.0), q(0.0, 0.0), q(-0.06, -0.025)], mix(t[0], '#d8c8b0', 0.35), { stroke: t[4], sw: pen * 0.8, op: 0.9 }); }
  for (let i = 3; i >= 0; i--) { const x = X[i], r = R[i] * s, y = y1 + L[i], k = lean * (i - 1.5) * 0.5;
    S([cap([P(x - k, y + 0.02), P(x - k * 1.6 + 0.02, y + 0.16)], [r * 0.86, r * 0.7], r * 0.6)], low.map(v => mix(v, '#0e0a0b', 0.3)));   // the next joint, already turning in under the bar
    S([cap([P(x + k * 0.4, -0.16), P(x - k * 0.5, y * 0.5 - 0.04), P(x - k, y)], [r * 1.04, r * 0.96, r * 1.04], r), bump(P(x - k, y - 0.01), r * 0.7, r * 0.5, ax, r * 0.2)], t, { after: () => { f.flat([P(x - k - 0.2, y + 0.05), P(x - k, y + 0.075), P(x - k + 0.2, y + 0.05), P(x - k + 0.2, y + 0.3), P(x - k - 0.2, y + 0.3)], t[4], { op: 0.55 }); for (const e of [-0.02, 0.022]) f.stroke([P(x - k - 0.07, y + e), P(x - k, y + e + 0.014), P(x - k + 0.07, y + e)], pen * 0.9, t[4], { op: 0.6 }); } }); }
  const kn = X.map((x, i) => P(x + lean * (i - 1.5) * 0.2, -0.13 + Math.abs(L[i]) * -0.3)), mid = lerp(W, P(0, -0.24), 0.62);
  grow(() => S([cap([W0, W, mid, P(0, -0.27)], [wr, wr, s * 0.35, s * 0.4], s * 0.22), cap([P(0.3, -0.24), P(-0.3, -0.24)], [s * 0.2, s * 0.17], s * 0.2), ...kn.map((q, i) => bump(q, R[i] * s * 0.95, R[i] * s * 0.8, ax, s * 0.075)), ...kn.slice(0, 4).map((q, i) => ridge([lerp(q, W, 0.12), lerp(q, W, 0.42), lerp(q, W, 0.7)], [s * 0.035, s * 0.028, s * 0.015], s * 0.03 * (i === 3 ? 0.6 : 1)))], t, { open: openW, within: [cutW], soft: s * 0.07, after: () => {
    for (let i = 0; i < 3; i++) { const m = lerp(kn[i], kn[i + 1], 0.5); f.stroke([add(m, mul(uy, s * 0.1)), add(m, mul(uy, -s * 0.02)), lerp(m, W, 0.25)], pen * 1.7, t[4], { op: 0.65, taper: 'end' }); }
    for (const q of kn) f.stroke([add(q, add(mul(ux, -s * 0.06), mul(uy, s * 0.02))), add(q, mul(uy, s * 0.045)), add(q, add(mul(ux, s * 0.06), mul(uy, s * 0.02)))], pen, t[4], { op: 0.5 });
    for (const v of [-0.5, 0.1, 0.55]) f.stroke([add(W, add(mul(dW, s * 0.12), mul(nW, v * wr))), add(W, add(mul(dW, s * 0.17), mul(nW, v * wr * 1.05 + s * 0.06)))], pen, t[4], { op: 0.45 }); } }));
  return P;
}
module.exports = { setIn, clasp, five };
