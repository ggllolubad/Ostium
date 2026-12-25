// The Venom Spires, second drawing (2026-12-23): how an insect is really put together, for every foe of the hive. Built on
// kit_spire2 (solid: an outline lit by the masses under it).
//   lapped   a body of rings: each hard plate laps over the one behind it, a step in the outline, a shadow under its lip, a green
//            hind band, soft side skin and the belly plates under it
//   leg      hip, thigh spindle, shin with spurs, five-jointed foot, two claws; every length swells and narrows, every joint is a
//            hinge with a lit knuckle
//   wing     membrane panes between veins that run the way a wasp's do, each pane catching the light its own way
//   eye      a faceted eye as part of the head's side: no ring, no pupil
//   fringe   hairs that stand from an edge in clumps
//   burn     where lightning went in: a charred tree with a white-violet thread in it
'use strict';
const Q = require('./kit_spire2');
const F3 = require('./kit_foe3');
const { E, INK, make, dense, clipDraw, edges, relief, spline, arcLen, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const T = Object.assign({}, Q.T, {
  chit: ['#cdc8e0', '#77728c', '#4a4658', '#2c2936', '#14121a'], chitF: ['#86809a', '#4b475a', '#322f3d', '#211e29', '#100e15'],
  ven: ['#d6dc9e', '#97a653', '#677a37', '#3f4d23', '#1c2412'], venF: ['#929e58', '#5f6d37', '#424f26', '#2a3419', '#14190d'],
  cop: ['#edbb90', '#8f6650', '#523c38', '#30262a', '#141015'], copF: ['#8a6552', '#4c3a36', '#33292b', '#221b20', '#0f0c11'],
  horn: ['#d9b98a', '#8a6a44', '#573f2a', '#33241a', '#170f0c'], mem: ['#efe9f3', '#bfb5c6', '#91869b', '#5e546a', '#2f2838'],
  eye: ['#eef3d4', '#77855c', '#414b38', '#232923', '#0f1210'], pap: ['#cfc6b6', '#9b9080', '#6f665a', '#474038', '#25211e'], bone: ['#f6f0dc', '#d2c6a8', '#a59878', '#6d624c', '#38312a'],
  skin: ['#efe6d6', '#cabda9', '#9f9184', '#6b5d5c', '#392f36'], cloak: ['#b7a182', '#857059', '#5f4f40', '#3e332b', '#201a18'], sash: ['#c08c7a', '#8b5045', '#653731', '#402422', '#211413'],
});
const V = { d: '#0f0b16', m: '#8f78cf', l: '#cfc2f6', c: '#fbf8ff' };
const rnd = (f, a, b) => a + (b - a) * f.r();
const kk = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

// a place for a part: origin c, angle a, scale s, mx / my -1 to mirror
function fr(c, a, s, mx = 1, my = 1) {
  const F = q => q.map(p => { const r = rot([p[0] * s * mx, p[1] * s * my], a); return p[2] ? [c[0] + r[0], c[1] + r[1], 1] : [c[0] + r[0], c[1] + r[1]]; });
  const an = t => a + (mx * my < 0 ? -t : t) + (mx < 0 ? Math.PI : 0);
  return Object.assign(F, { F, s, an, one: p => F([p])[0], e: (x, y, rx, ry, t = 0, h) => ({ c: F([[x, y]])[0], rx: rx * s, ry: ry * s, a: an(t), h: (h ?? Math.min(rx, ry)) * s }), m: (q, r, h = 1) => ({ p: F(q), r: r.map(v => v * s), h }), bump: (x, y, rx, ry, h, t = 0) => ({ c: F([[x, y]])[0], rx: rx * s, ry: ry * s, a: an(t), h: h * s, add: true }) });
}
function kit(seed, h, c, k, lw = 1, o = {}) {
  const K = make(seed, h, c, k, lw, Object.assign({ shadowTint: '#1c1a26', mud: '#262428' }, o)), f = K.f; K.T = T; K.lw = lw;
  // a solid lit over its whole curve: the light's grid reaches past the control points to where the outline really bulges
  K.solid = (o5, M, t, x = {}) => { const d = f.part(o5, { fill: t[2], shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.28, k: x.k ?? 0.95 }), D5 = dense(o5, 5), b = E.bbox(D5), m = 4 + 3 * lw, lam = relief(f, d, [b[0] - m, b[1] - m, b[2] + m, b[3] + m], M, t, K.RO(x.o)); clipDraw(f, d, () => { if (x.weave) f.raw(`<rect x="${b[0] - m}" y="${b[1] - m}" width="${b[2] - b[0] + 2 * m}" height="${b[3] - b[1] + 2 * m}" fill="url(#weave${seed})" opacity="${x.weave}"/>`); if (x.after) x.after(d, lam); }); edges(f, D5, x.open || (() => false), (x.iw || 1.6) * lw, (x.ih || 3.5) * lw); return lam; };
  K.gl = o2 => Object.assign({ th: [0.955, 0.76, 0.45, 0.17], hop: 0.4 }, o2);   // hard shell: a small hot light, a wide dark
  K.shell = (o3, M, t, x = {}) => K.solid(o3, M, t, Object.assign({}, x, { o: K.gl(x.o) }));
  K.tones = (poly, M, t, x) => { const b = E.bbox(dense(poly, 6)), pad = 4 + 2 * lw; relief(f, E.smooth(poly), [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], M, t, K.RO(K.gl(Object.assign({ hatch: 0 }, x)))); };
  // hairs from a line of points. dir(p, i, n) or null: straight out of the edge. o: len, n, w, col, clump, lean
  K.fringe = (pts, o4 = {}) => { const C = spline(pts, 3), S = arcLen(C), L = S[S.length - 1], n = o4.n || Math.round(L / ((o4.gap || 5) * lw)), len = (o4.len || 9) * (o4.abs ? 1 : lw), out = {}; const sg = o4.side ?? 1; let cl = 0, lean = 0;
    for (let i = 0; i < n; i++) { if (cl-- <= 0) { cl = Math.floor(rnd(f, 2, o4.clump || 5)); lean = rnd(f, -0.35, 0.35) + (o4.lean || 0); } const q = Q.at(C, S, L * (i + f.r() * 0.7) / n), nn = [q.d[1] * sg, -q.d[0] * sg], d = o4.dir ? norm(rot(o4.dir, lean)) : rot(nn, lean), l = len * rnd(f, 0.5, 1.15), w = (o4.w || 1.3) * Math.sqrt(lw) * rnd(f, 0.7, 1.2), p = add(q.p, mul(nn, -w)), v = [-d[1], d[0]], b = rnd(f, -0.12, 0.16) * l, m = add(add(p, mul(d, l * 0.55)), mul(v, b)), e = add(add(p, mul(d, l)), mul(v, b * 2.2)), c0 = o4.col ? (Array.isArray(o4.col) ? o4.col[Math.floor(f.r() * o4.col.length)] : o4.col) : f.r() < 0.72 ? '#121018' : '#7f7996';
      (out[c0] = out[c0] || []).push('M' + [add(p, mul(v, w * 0.6)), add(m, mul(v, w * 0.4)), e, add(m, mul(v, -w * 0.4)), add(p, mul(v, -w * 0.6))].map(z => z[0].toFixed(1) + ',' + z[1].toFixed(1)).join('L') + 'Z'); }
    for (const c1 in out) f.raw(`<path d="${out[c1].join('')}" fill="${c1}" opacity="${o4.op ?? 0.95}"/>`); };
  // lightning's mark. p where it went in, a its way, l how far, w how wide at the root
  K.burn = (p, a, l, w, dep = 3, root = true) => { const n = 5 + Math.floor(f.r() * 3), P = [p]; let b = a; for (let i = 0; i < n; i++) { b += (f.r() - 0.5) * 1.15; if (Math.abs(b - a) > 0.75) b = a; P.push(add(P[i], rot([l / n * (0.65 + f.r() * 0.7), 0], b))); }
    const tp = k2 => { const A = [], B = []; P.forEach((q, i) => { const d = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), v = [-d[1], d[0]], h2 = w * k2 * (root && i === 0 ? 0.25 : 1 - i / (n + 0.4)) / 2 + 0.2 * lw; A.push([...add(q, mul(v, h2)), 1]); B.push([...add(q, mul(v, -h2)), 1]); }); return [...A, ...B.reverse()]; };
    if (root) f.flat(ell(p, w * 1.5, w * 1.0, a, 9).map(q => add(q, [rnd(f, -w, w) * 0.4, rnd(f, -w, w) * 0.4])), V.d, { op: 0.8 });
    f.flat(tp(2.9), V.d, { op: 0.85 }); f.flat(tp(1.0), V.m, { op: 0.9 }); f.flat(tp(0.5), V.l); if (dep > 2) f.flat(tp(0.2), V.c);
    if (dep > 0) for (let i = 1; i < n; i++) if (f.r() < 0.82) K.burn(P[i], b + (i % 2 ? 1 : -1) * (0.55 + f.r() * 0.6), l * (0.26 + f.r() * 0.26), w * 0.62, dep - 1, false); };
  // small marks of wear on a shell: pin-prick punctures that thin out in the light, a few scratches
  K.wear = (pt, n, t) => { for (let i = 0; i < n; i++) { const p = pt(); f.flat(ell(p, rnd(f, 0.8, 1.7) * lw, rnd(f, 0.6, 1.2) * lw, f.r() * 3, 6), i % 4 ? t[4] : t[1], { op: 0.7 }); } };
  return K;
}

// ---- a ringed body. R: F3.rib of its centre line, front to tail. dv: which side is its back. us: where the plates end (0..1).
// o: t shell tones, st belly tones, band(i) tones or null, wrap: where back plates meet belly plates (-1 belly .. 1 back), hairs, gap(i)
function lapped(K, R, us, o = {}) {
  const f = K.f, s = K.lw, dv = o.dv ?? -1, n = us.length - 1, D = (u, v) => R.on(Math.max(0, Math.min(1, u)), dv * v), wr = o.wrap ?? -0.36, t = o.t || T.chit, st = o.st || T.chitF, bk = o.bow ?? 0.34, step = o.step ?? 0.045;
  const ue = (i, v) => us[i + 1] + (i === n - 1 ? 0 : bk * R.at(us[i + 1]).w / R.L * (1 - (v * 0.95) ** 2)), wd = i => us[i + 1] - us[i];
  const up = [], dn = []; for (let i = 0; i < n; i++) { const a = us[i], w = wd(i), last = i === n - 1; up.push([...D(a + w * 0.03, i ? 0.965 : 0.9), i ? 1 : 0], D(a + w * 0.35, 1.0), D(a + w * 0.75, 1 + step * 0.7), [...D(us[i + 1], last ? 0.7 : 1 + step), last ? 0 : 1]); dn.push([...D(a + w * 0.03, i ? -0.97 : -0.9), i ? 1 : 0], D(a + w * 0.4, -1.0), [...D(us[i + 1] - w * 0.1, last ? -0.7 : -1 - step * 0.8), last ? 0 : 1]); }
  const out = [...up, ...dn.reverse()], C = kk(0, 1, Math.max(8, Math.round(R.L / (R.at(0.4).w * 0.5)))), M = [{ p: C.map(u => R.at(u).p), r: C.map(u => R.at(u).w * 1.03 + 1), h: 1 }, ...(o.masses || [])];
  const bone = o.bones;   // [[name, u from]] : shared out to bones
  const draw = () => {
    K.solid(out, M, t, { k: 0.8, iw: o.iw || 1.6, ih: o.ih || 3.4, o: K.gl(o.rel), after: () => {
      // the belly: narrower, duller plates, each with its own lip
      const bel = [...kk(0, 1, 26).map(u => D(u, wr - 0.02)), ...kk(1, 0, 26).map(u => D(u, -1.25))]; K.tones(bel, M, st, { hatch: 9 * s });
      for (let i = 0; i < n; i++) { const e = kk(wr, -1.1, 4).map(v => D(us[i + 1] - wd(i) * 0.12 + 0.05 * wd(i) * Math.sin(v * 3), v)); f.stroke(e.map(p => add(p, mul(R.at(us[i + 1]).d, 3 * s))), 5 * s, st[4], { op: 0.75 }); f.line(e, 1.4 * s, INK, { op: 0.9 }); f.line(e.map(p => add(p, mul(R.at(us[i + 1]).d, -2.4 * s))), 1.3 * s, st[0], { op: 0.55 }); if (o.bellySpot) { const c = D((us[i] + us[i + 1]) / 2, (wr - 1) / 2 - 0.05); f.flat(ell(c, wd(i) * R.L * 0.2, R.at(us[i]).w * 0.1, R.at(us[i]).d[1], 9), o.bellySpot[2], { op: 0.8 }); } }
      for (let i = n - 1; i >= 0; i--) {
        const w = wd(i), last = i === n - 1, E0 = kk(1.25, wr, 12).map(v => D(ue(i, v), v)), b = !last && o.band && o.band(i), W = R.at(us[i + 1]).w;
        if (!last) f.flat([...E0, ...kk(wr, 1.25, 12).map(v => D(ue(i, v) + Math.min(0.26 * w, 0.3 * W / R.L), v))], t[4], { op: 0.62 });   // the lip's shadow on the next plate
        if (o.gapSkin && !last) o.gapSkin(i, D, ue, w);
        if (b) { const bw = v => w * (o.bandW ?? 0.36) * (0.72 + 0.5 * Math.abs(Math.sin(v * 3.3 + 0.35)) - (Math.abs(v - 0.42) < 0.11 ? 0.42 : 0)), q = [...E0, ...kk(wr, 1.25, 16).map(v => D(ue(i, v) - bw(v), v))]; K.tones(q, M, b); f.line(kk(1.1, wr, 16).map(v => D(ue(i, v) - bw(v), v)), 1.1 * s, INK, { op: 0.75 }); }
        // the plate's lower corner, hanging over the belly
        f.flat([D(us[i] + w * 0.1, wr + 0.05), D(us[i] + w * 0.5, wr - 0.05), D(us[i + 1] - w * 0.04, wr - 0.12), [...D(ue(i, wr), wr + 0.02), 1], D(us[i] + w * 0.6, wr + 0.1)], t[3], { op: 0.95 }); f.line([D(us[i] + w * 0.04, wr + 0.02), D(us[i] + w * 0.5, wr - 0.05), D(us[i + 1] - w * 0.03, wr - 0.12), D(ue(i, wr), wr + 0.03)], 1.5 * s, INK);
        if (!last) { f.line(E0, 1.9 * s, INK); f.line(kk(0.97, wr + 0.2, 10).map(v => D(ue(i, v) - 0.05 * w, v)), 1.5 * s, (b || t)[0], { op: 0.75 }); }
        // light on the plate's shoulder, broken; a groove behind its front edge
        f.stroke([D(us[i] + w * 0.3, 0.66), D(us[i] + w * 0.52, 0.69), D(us[i] + w * 0.78, 0.62)], W * 0.09, '#f6f3ff', { op: o.gloss ?? 0.7 }); f.stroke([D(us[i] + w * 0.36, 0.44), D(us[i] + w * 0.6, 0.45)], W * 0.05, '#f6f3ff', { op: (o.gloss ?? 0.7) * 0.6 });
        if (o.deco) o.deco(i, D, w);
      }
      K.wear(() => D(f.r(), rnd(f, wr, 0.9)), o.pits ?? Math.round(R.L / (4 * s)), t);
} });
    if (o.hair !== 0) for (let i = 0; i < n; i++) { K.fringe([D(us[i] + wd(i) * 0.2, 1), D(us[i] + wd(i) * 0.6, 1.02), D(us[i + 1], 1 + step)], { len: o.hair || 7, side: dv < 0 ? -dvSide(R) : dvSide(R), gap: 6, lean: 0.5, clump: 3 }); K.fringe([D(us[i] + wd(i) * 0.3, -1), D(us[i + 1] - wd(i) * 0.1, -1.03)], { len: (o.hair || 7) * 0.8, side: dv < 0 ? dvSide(R) : -dvSide(R), gap: 6, lean: -0.4 }); }
  };
  if (bone) split(f, draw, bone); else draw();
  return { D, ue, us, out, M };
}
const dvSide = () => 1;   // fringe's own normal already points to +v of a rib

// ---- one length of a limb: a spindle. w: half widths at 0, .2, .5, .8, 1; bend: how far its middle bows
function len_(K, a, b, w, t, o = {}) {
  const d = sub(b, a), n = norm([-d[1], d[0]]), bn = o.bend || 0, P = [a, add(lerp(a, b, 0.22), mul(n, bn * 0.7)), add(lerp(a, b, 0.5), mul(n, bn)), add(lerp(a, b, 0.8), mul(n, bn * 0.6)), b], R = F3.rib(P, w, 6), e = norm(d), out = [...R.edge(0, 1, 1, 12), add(b, mul(e, w[4] * 0.75)), ...R.edge(1, 0, -1, 12), add(a, mul(e, -w[0] * 0.6))];
  const C = kk(0, 1, 6); K.solid(out, [{ p: C.map(u => R.at(u).p), r: C.map(u => R.at(u).w + 0.6), h: 1 }, ...(o.m || [])], t, { k: 0.9, iw: o.iw || 1.4, ih: o.ih || 2.8, o: K.gl(Object.assign({ hatch: o.hatch ?? 7 * K.lw }, o.rel)), after: o.after && (() => o.after(R)) }); return R;
}
// J: [hip, end of hip, knee, ankle, toe]; w: thickness of the thigh; o: t tones, kt knee tones, spurs, hair, foot (tarsus joints), claw
function leg(K, J, w, o = {}) {
  const f = K.f, s = K.lw, t = o.t || T.chit, kt = o.kt || t, [A, B, C, D, Z] = J, L = f.L;
  const hinge = (p, r, d) => { K.solid(ell(p, r * 1.06, r, Math.atan2(d[1], d[0]), 12), [{ c: p, rx: r * 1.08, ry: r * 1.02, h: r }], kt, { iw: 1.3, ih: 2.2, o: K.gl({ hatch: 0 }) }); };
  // the foot first: it lies under the shin's end. Five short joints, heart-shaped, each set in the one before
  { const n = o.joints || 5, c = o.footBend ?? 0.12, pt = u => add(lerp(D, Z, u), mul(norm([-(Z[1] - D[1]), Z[0] - D[0]]), Math.sin(u * Math.PI) * E.len(sub(Z, D)) * c)), us = [0]; for (let i = 0; i < n; i++) us.push(us[i] + (i === 0 ? 1.7 : i === n - 1 ? 1.15 : 0.8)); const U = us.map(u => u / us[n]), tw = (o.fw ?? 0.27) * w;
    const e = pt(1), ed = norm(sub(pt(1), pt(0.85))); for (const q of [-1, 1]) { const v = rot(ed, q * 0.55), n1 = [-v[1] * q, v[0] * q]; f.stroke([add(e, mul(ed, -tw * 0.4)), add(e, mul(v, tw * 1.5)), add(add(e, mul(v, tw * 2.4)), mul(n1, -tw * -0.9))], tw * 1.15, INK); f.line([add(e, mul(v, tw * 0.5)), add(e, mul(v, tw * 1.5))], tw * 0.24, t[1]); }
    for (let i = n - 1; i >= 0; i--) { const a = pt(U[i]), b = pt(U[i + 1]), k = tw * (1.12 - i * 0.07); len_(K, a, b, [k * 0.6, k * 0.78, k * 0.9, k * 1.06, k * 0.98], o.ft || t, { iw: 1.2, ih: 2, hatch: 0 }); K.fringe([lerp(a, b, 0.4), b], { len: tw * 1.4 / s, side: -1, gap: 5, n: 3, lean: 0.4 }); } }
  // shin: thin at the knee, widening to the ankle, spurs at its end
  { const d = norm(sub(D, C)), n = [-d[1], d[0]], b = o.tb ?? 0; for (const q of o.spurs === 0 ? [] : [-1, 1]) { const p = add(D, mul(n, q * w * 0.24)); f.flat([add(p, mul(d, -w * 0.3)), add(p, mul(n, q * w * 0.14)), [...add(add(p, mul(d, w * 0.75)), mul(n, q * w * 0.34)), 1], add(p, mul(d, w * 0.12))], t[3], { stroke: INK, sw: 1.2 * s }); }
    const R = len_(K, C, D, (o.tp || [0.22, 0.27, 0.32, 0.38, 0.4]).map(v => v * w * (o.tw || 1)), o.tt || t, { bend: b, after: o.shin }); if (o.spines) for (let i = 0; i < o.spines; i++) { const u = 0.2 + 0.7 * i / o.spines, q = o.ss || 1, p = R.on(u, q * 0.9), z = R.at(u); f.flat([add(p, mul(z.d, -w * 0.09)), [...add(add(p, mul(z.n, q * w * 0.3)), mul(z.d, w * 0.3)), 1], add(p, mul(z.d, w * 0.09))], t[3], { stroke: INK, sw: 1.1 * s }); }
    if (o.hair !== 0) { K.fringe(R.edge(0.12, 0.95, 1, 8), { len: (o.hair || 6), side: 1, gap: 6, lean: 0.55 }); K.fringe(R.edge(0.12, 0.95, -1, 8), { len: (o.hair || 6) * 0.9, side: -1, gap: 6, lean: -0.55 }); } }
  hinge(C, w * 0.33, sub(D, C));
  // thigh
  { const R = len_(K, B, C, (o.fp || [0.34, 0.5, 0.52, 0.38, 0.29]).map(v => v * w), t, { bend: o.fb ?? 0, after: o.thigh }); if (o.hair !== 0) K.fringe(R.edge(0.15, 0.9, -1, 8), { len: (o.hair || 6) * 0.8, side: -1, gap: 8, lean: -0.5 }); }
  hinge(B, w * 0.34, sub(C, B));
  len_(K, A, B, [w * 0.36, w * 0.5, w * 0.52, w * 0.44, w * 0.34], t, { hatch: 0 });
}

// ---- wings. The venation of a wasp: a thick leading edge with a stigma, a closed marginal cell behind it, three small cells in a
// row, the long discal cell inside, veins bent and joined by cross-veins. x along the wing 0..1, y back from the leading edge
const FORE = { o: [[0, -0.012], [0.12, -0.03], [0.3, -0.045], [0.52, -0.062], [0.7, -0.058], [0.86, -0.035], [0.96, 0.012], [1, 0.07], [0.985, 0.125], [0.93, 0.19], [0.83, 0.242], [0.7, 0.275], [0.55, 0.278], [0.42, 0.25], [0.3, 0.195], [0.16, 0.105], [0.05, 0.035]],
  v: [[[0, 0], [0.3, -0.028], [0.52, -0.044], [0.6, -0.046]], [[0, 0.008], [0.16, 0.018], [0.31, 0.032]], [[0.43, -0.036], [0.37, 0.0], [0.31, 0.032]], [[0.31, 0.032], [0.42, 0.036], [0.55, 0.05], [0.66, 0.052], [0.76, 0.05], [0.88, 0.075]], [[0.4, -0.015], [0.5, 0.004], [0.58, 0.0], [0.68, 0.01], [0.78, 0.004], [0.87, -0.032]], [[0.5, 0.004], [0.505, 0.043]], [[0.62, 0.003], [0.6, 0.051]], [[0.72, 0.009], [0.735, 0.051]], [[0.31, 0.032], [0.33, 0.085], [0.45, 0.1], [0.6, 0.118], [0.62, 0.052]], [[0.6, 0.118], [0.72, 0.14], [0.74, 0.051]], [[0.6, 0.118], [0.62, 0.2], [0.6, 0.272]], [[0.03, 0.016], [0.16, 0.07], [0.3, 0.13], [0.33, 0.085]], [[0.3, 0.13], [0.42, 0.18], [0.5, 0.265]]],
  c: [[[0.4, -0.016], [0.5, 0.0], [0.49, 0.04], [0.33, 0.03]], [[0.34, 0.04], [0.6, 0.056], [0.59, 0.114], [0.34, 0.082]], [[0.6, -0.045], [0.84, -0.03], [0.78, 0.0], [0.6, -0.004]], [[0.75, 0.055], [0.95, 0.09], [0.9, 0.19], [0.75, 0.14]], [[0.05, 0.02], [0.3, 0.04], [0.31, 0.12], [0.16, 0.065]], [[0.64, 0.13], [0.72, 0.15], [0.86, 0.21], [0.64, 0.26]], [[0.33, 0.1], [0.58, 0.125], [0.58, 0.26], [0.44, 0.2]]] };
const HIND = { o: [[0, -0.01], [0.2, -0.04], [0.45, -0.052], [0.7, -0.04], [0.9, 0.0], [0.99, 0.06], [0.97, 0.13], [0.86, 0.2], [0.7, 0.245], [0.5, 0.255], [0.34, 0.225], [0.18, 0.15], [0.05, 0.05]],
  v: [[[0, 0], [0.25, -0.022], [0.5, -0.034], [0.7, -0.028]], [[0.02, 0.01], [0.24, 0.045], [0.42, 0.06], [0.66, 0.07], [0.86, 0.1]], [[0.46, -0.032], [0.44, 0.06]], [[0.5, 0.0], [0.7, 0.0], [0.86, 0.02]], [[0.24, 0.045], [0.34, 0.12], [0.5, 0.2]], [[0.42, 0.06], [0.52, 0.13], [0.68, 0.22]], [[0.02, 0.02], [0.16, 0.1], [0.24, 0.17]]],
  c: [[[0.1, 0.0], [0.42, -0.02], [0.4, 0.05], [0.22, 0.035]], [[0.48, 0.01], [0.8, 0.02], [0.84, 0.09], [0.5, 0.055]], [[0.3, 0.06], [0.44, 0.075], [0.6, 0.2], [0.44, 0.18]]] };
// root r, a its way, L long, m +1 / -1 which side the trailing edge falls. o: hind, w widen, far, tears [[x, depth]], singe, op, vein
function wing(K, r, a, L, m, o = {}) {
  const f = K.f, G = o.hind ? HIND : FORE, wd = o.w || 1.12, F = fr(r, a, L, 1, m), W = q => F(q.map(p => p[2] ? [p[0], p[1] * wd, 1] : [p[0], p[1] * wd])), s = K.lw, vw = o.vw || Math.max(1.1 * s, L * 0.011), dk = o.far ? 0.42 : 0, C = (c, k = dk) => mix(c, '#1d1a28', k);
  let q = G.o.slice(); for (const [x, dp] of o.tears || []) { let b = 7, bd = 9; q.forEach((p, i) => { if (p[1] > 0.1 && Math.abs(p[0] - x) < bd) { bd = Math.abs(p[0] - x); b = i; } }); const p = q[b], w2 = 0.028; q.splice(b, 1, [p[0] + w2, p[1] - 0.004, 1], [p[0] + 0.012, p[1] - dp * 0.5, 0], [p[0] - 0.006, p[1] - dp, 1], [p[0] - w2 * 0.6, p[1] - dp * 0.35, 0], [p[0] - w2, p[1] - 0.012, 1]); }
  const poly = W(q), op = o.op ?? 0.66; f.flat(poly, C('#8f8aa2'), { op });
  clipDraw(f, poly, () => {
    G.c.forEach((c, i) => { const col = ['#d9d5ea', '#6e6985', '#c4cfae', '#b3a8dc', '#7c7792', '#dfdcec', '#8d95a0'][(i + (o.k || 0)) % 7]; f.flat(W(c), C(col), { op: 0.55 }); });
    for (let i = 0; i < 5; i++) { const x = rnd(f, 0.25, 0.85), y = rnd(f, 0.02, 0.18); f.stroke(W([[x, y], [x + 0.06, y + 0.02], [x + 0.13, y + 0.055]]), L * 0.016, C('#f4f1ff'), { op: 0.7 }); }   // light sliding on the film
    f.flat(W([[0, -0.03], [0.2, 0.0], [0.3, 0.16], [0.1, 0.1]]), C('#3c374b'), { op: 0.45 });
    for (let i = 0; i < 9; i++) { const x = 0.2 + i * 0.09, e = W([[x, 0.2], [x + 0.03, 0.31]]); f.line(e, 0.7 * s, C('#4c465c'), { op: 0.5 }); }   // the fluting of the hind margin
    if (o.singe) f.flat(W([[0.84, -0.1], [0.9, -0.01], [0.86, 0.05], [0.93, 0.1], [0.88, 0.17], [0.95, 0.24], [1.1, 0.2], [1.1, -0.1]]), '#17131c', { op: 0.9 });
  });
  for (const v of G.v) f.line(W(v), vw * (v[0][0] < 0.05 ? 1.25 : 0.8), C('#241e2c', 0)); for (const v of G.v.slice(0, 3)) f.line(W(v).map(p => add(p, mul(f.L, vw * 0.3))), vw * 0.35, C('#a59dbb'), { op: 0.8 });
  f.line([...poly, poly[0]], 0.9 * vw, INK, { op: 0.9 });
  f.stroke(W(G.o.slice(0, 7)), vw * 2.6, INK); f.stroke(W(G.o.slice(1, 6)).map(p => add(p, mul(f.L, vw * 0.35))), vw * 0.7, C('#a59dbb'), { op: 0.8 });
  if (!o.hind) f.flat(W([[0.53, -0.058], [0.58, -0.062], [0.65, -0.056], [0.64, -0.038], [0.57, -0.034]]), '#221a22', { stroke: INK, sw: 0.8 * s });   // the stigma
  return F;
}

// ---- the faceted eye: an outline on the head's side, lit as one bulge; the facets show only as fine crossing rows where the light turns
function eye(K, o, M, F, x = {}) {
  const f = K.f, s = K.lw, t = x.t || T.eye, b = E.bbox(o), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], r = Math.max(b[2] - b[0], b[3] - b[1]) / 2;
  K.solid(o, M, t, { k: 1, iw: 1.5, ih: 2.6, o: { th: [0.985, 0.8, 0.5, 0.2], hatch: 0 }, after: () => { const g = x.gap || Math.max(2.6 * s, r / 9); for (const a of [0.5, -0.55]) for (let u = -r; u < r; u += g) { const p = add(c, rot([0, u], a)), v = rot([1, 0], a), bw = rot([0, 1], a), w = Math.sqrt(Math.max(0, r * r - u * u)); f.line([add(p, mul(v, -w)), add(p, mul(bw, u * 0.16)), add(p, mul(v, w))], 0.7 * s, t[4], { op: 0.42 }); }
      const h = add(c, mul(f.L, r * 0.42)); f.stroke([add(h, rot([-r * 0.3, r * 0.05], x.ha || 0)), add(h, rot([0, -r * 0.05], x.ha || 0)), add(h, rot([r * 0.3, r * 0.08], x.ha || 0))], r * 0.16, '#ffffff', { op: 0.85 }); f.stroke([sub(c, add(mul(f.L, r * 0.55), [r * 0.2, 0])), sub(c, mul(f.L, r * 0.66)), sub(c, add(mul(f.L, r * 0.5), [-r * 0.24, 0]))], r * 0.09, '#a69fd0', { op: 0.6 }); } });
}
// a feeler: a long first joint, an elbow, then short joints that thicken and thin. pts: root, elbow, ... tip
function feeler(K, pts, w, o = {}) {
  const f = K.f, t = o.t || T.chit, R = F3.rib(pts.slice(1), o.hw ? o.hw.map(v => v * w) : pts.slice(1).map((_, i, a) => w * (0.34 + 0.14 * Math.sin(i / (a.length - 1) * 2.4)) * (i === a.length - 1 ? 0.6 : 1)), 8), n = o.n || 10;
  for (let i = n - 1; i >= 0; i--) { const a = i / n, b = Math.min(1, (i + 1) / n + 0.004), m = (a + b) / 2, q = [R.on(a, 0.6), R.on(m, 1.02), R.on(b, 0.92), R.on(b, -0.92), R.on(m, -1.02), R.on(a, -0.6)]; f.flat(q, t[2], { stroke: INK, sw: 1.3 * K.lw }); const z = R.at(m), sg = z.n[0] * f.L[0] + z.n[1] * f.L[1] > 0 ? 1 : -1; f.stroke([R.on(a + 0.01, sg * 0.4), R.on(m, sg * 0.55), R.on(b - 0.01, sg * 0.4)], w * 0.17, t[0], { op: 0.85 }); f.stroke([R.on(a, -sg * 0.55), R.on(m, -sg * 0.7), R.on(b, -sg * 0.6)], w * 0.22, t[4], { op: 0.8 }); }
  const d = norm(sub(pts[1], pts[0])); len_(K, pts[0], pts[1], [w * 0.3, w * 0.36, w * 0.42, w * 0.46, w * 0.42], t, { iw: 1.3, ih: 2.2, hatch: 0 }); return R;
}
// a drop of venom: hanging from p, and its thread
function venom(K, p, r, l = 0) { const f = K.f; if (l) f.stroke([p, add(p, [0, l * 0.6]), add(p, [0, l])], r * 0.8, T.ven[1]); const q = add(p, [0, l]); f.flat([add(q, [0, -r * 0.9]), add(q, [r * 0.8, r * 0.4]), add(q, [r * 0.62, r * 1.25]), add(q, [0, r * 1.6]), add(q, [-r * 0.62, r * 1.25]), add(q, [-r * 0.8, r * 0.4])], T.ven[1], { stroke: INK, sw: 1.1 * K.lw }); f.stroke([add(q, [r * 0.15, 0]), add(q, [r * 0.42, r * 0.5]), add(q, [r * 0.3, r * 1])], r * 0.36, '#f4f9cf', { op: 0.95 }); }
// a grub: fat pale rings, a brown head
function grub(K, pts, w, o = {}) { const f = K.f, R = F3.rib(pts, pts.map((_, i, a) => w * (i === 0 ? 0.6 : i === a.length - 1 ? 0.55 : 1)), 8), n = o.n || 7, t = o.t || ['#fbf7dc', '#dbd6a6', '#b0ad78', '#77784c', '#3e4227'], e = [R.at(0), R.at(1)], out = [...R.edge(0, 1, 1, 20), add(e[1].p, mul(e[1].d, w * 0.5)), ...R.edge(1, 0, -1, 20), add(e[0].p, mul(e[0].d, -w * 0.4))]; K.solid(out, [{ p: kk(0, 1, 8).map(u => R.at(u).p), r: kk(0, 1, 8).map(u => R.at(u).w + 0.5), h: 1 }], t, { iw: 1.3, ih: 2.2, o: { hatch: 0 }, after: () => { for (let i = 1; i < n; i++) { const u = i / n; f.stroke([R.on(u, 1), R.on(u + 0.02, 0), R.on(u, -1)], w * 0.2, t[3], { op: 0.75 }); f.stroke([R.on(u + 0.05, 0.8), R.on(u + 0.07, 0.1)], w * 0.16, t[0], { op: 0.7 }); } } }); if (o.head !== false) { const h = add(e[0].p, mul(e[0].d, -w * 0.5)); K.solid(ell(h, w * 0.52, w * 0.46, 0, 9), [{ c: h, rx: w * 0.55, ry: w * 0.5, h: w * 0.5 }], T.horn, { iw: 1.2, ih: 1.8, o: { hatch: 0 } }); } return R; }
const shadow = (K, x, y, rx, ry) => { const f = K.f; f.bone('root'); f.flat(ell([x, y], rx, ry, 0, 26), '#14121a', { op: 0.42 }); f.flat(ell([x, y], rx * 0.72, ry * 0.62, 0, 22), '#14121a', { op: 0.3 }); };

// ---- a spider's leg: hip, ring, thigh, knee-piece, shin, long foot, last joint, two claws. J: [hip, ring, knee, shin's end, tip]; w its thickness.
// Hair stands off it everywhere, short and thick, with a few long spines; a band of bk tones where each length ends
function spiderLeg(K, J, w, o = {}) {
  const f = K.f, s = K.lw, t = o.t || T.chit, bk = o.bk, [A, B, C, D, Z] = J, dC = norm(sub(C, B)), dD = norm(sub(D, C)), k2 = add(C, mul(norm(add(dC, dD)), w * 0.62)), m = lerp(D, Z, 0.66), mm = add(m, mul(norm([-(Z[1] - D[1]), Z[0] - D[0]]), (o.fb ?? 0.05) * E.len(sub(Z, D))));
  const hr = (R, l, n = 1) => { for (const q of [1, -1]) { K.fringe(R.edge(0.04, 0.97, q, 8), { len: l, side: q, gap: 3.6 / n, lean: q * 0.75, clump: 4, col: o.hc || ['#121018', '#121018', '#2b2834', '#8e87a4'] }); } };
  const ring = (R, u0, u1) => { if (bk) { K.tones(R.band(u0, u1, 1.1, -1.1, 5), [{ p: kk(0, 1, 5).map(u => R.at(u).p), r: kk(0, 1, 5).map(u => R.at(u).w + 1), h: 1 }], bk); for (const u of [u0, u1]) f.stroke([R.on(u, 1), R.on(u + 0.01, 0), R.on(u, -1)], 1.8 * s, INK, { op: 0.7 }); } };
  const coat = (R, n) => { for (let i = 0; i < n; i++) { const u = rnd(f, 0.03, 0.95), v = rnd(f, -0.85, 0.85), z = R.at(u), p = R.on(u, v), d = norm(rot(z.d, rnd(f, -0.35, 0.35))), l = w * rnd(f, 0.16, 0.34); f.stroke([p, add(p, mul(d, l * 0.5)), add(p, mul(d, l))], rnd(f, 1.1, 2) * Math.sqrt(s), f.r() < 0.7 ? t[4] : t[1], { op: 0.75 }); } };
  // claws
  { const d = norm(sub(Z, mm)), n = [-d[1], d[0]]; for (const q of [-1, 1]) f.stroke([add(Z, mul(d, -w * 0.12)), add(add(Z, mul(d, w * 0.2)), mul(n, q * w * 0.1)), add(add(Z, mul(d, w * 0.3)), mul(n, q * w * 0.26))], w * 0.15, INK); }
  const seg = (a, b, wd, c, sp, u0, u1) => { const R = len_(K, a, b, wd.map(v => v * w), t, { hatch: 8 * s, bend: c }); ring(R, u0, u1); coat(R, Math.round(E.len(sub(b, a)) / (3.2 * s))); hr(R, w * 0.2 / s); for (let i = 0; i < sp; i++) { const u = 0.25 + i / sp * 0.65, q = i % 2 ? 1 : -1, z = R.at(u), p = R.on(u, q * 0.9), e = add(add(p, mul(z.n, q * w * 0.5)), mul(z.d, w * 0.42)); f.stroke([p, lerp(p, e, 0.5), e], 2.6 * Math.sqrt(s), INK); } return R; };
  seg(mm, Z, [0.15, 0.15, 0.14, 0.12, 0.1], 0, 0, 0.0, 0.0); seg(D, mm, [0.21, 0.19, 0.18, 0.17, 0.16], 0, 3, 0.78, 0.97);
  seg(k2, D, [0.27, 0.32, 0.31, 0.27, 0.23], (o.tb ?? 0), 4, 0.74, 0.95); seg(C, k2, [0.27, 0.33, 0.35, 0.33, 0.28], 0, 0, 2, 2);
  seg(B, C, [0.36, 0.5, 0.52, 0.42, 0.31], (o.bend ?? 0), 3, 0.8, 0.96); { const R = len_(K, A, B, [0.34, 0.46, 0.5, 0.46, 0.37].map(v => v * w), t, { hatch: 0 }); coat(R, 16); hr(R, w * 0.16 / s); }
}
module.exports = Object.assign({}, Q, { spiderLeg, F3, T, V, rnd, kk, fr, kit, lapped, len_, leg, wing, eye, feeler, venom, grub, shadow });
