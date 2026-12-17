// Shared helpers for the relic icons (rl_defs_*.js). Everything here builds on the passed card-object tools: solid.js
// (SO: lathe, band, tube, face, slab, rivet, materials), fa_core (turned bodies, hoops, cords) and fx_real (FX: frost,
// smoke, fire). Units: q(x, y) maps metres (x right, y up from the object's foot) to figure px; SO.w(n) is n card px.
'use strict';
const FA = require('../fa_core');
const { SO, E, mix, INK, f1, ellP, part, FX } = FA;

// a band that thickens toward one point (a signet's shank swelling into its bezel), seen as an ellipse c, rx, ry turned
// by rot degrees. wAt(t) gives the band's width (px) at angle t (radians, 0 = right, PI/2 = front/bottom on screen).
// Returns the band's outline for the half [a0, a1] as a closed polygon (outer edge out, inner edge back).
function taperArc(c, rx, ry, rot, wAt, a0, a1, n = 40) {
  const r = rot * Math.PI / 180, o = [], i = [];
  const P = (t, k) => { const x = Math.cos(t) * (rx + k), y = Math.sin(t) * (ry + k * ry / rx); return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  for (let s = 0; s <= n; s++) { const t = a0 + (a1 - a0) * s / n, w = wAt(t); o.push(P(t, w / 2)); i.unshift(P(t, -w / 2)); }
  return { poly: [...o, ...i], outer: o, inner: i.slice().reverse(), P };
}
// barnacles: small volcano cones crusted on a surface along pts (px), each a pale cone with a dark slit mouth
function barnacles(f, r, pts, sz, o = {}) {
  // acorn barnacles seen side-on along the surface normal (o.dirs: unit 'up' per barnacle): a truncated cone of chalky
  // plates, wider at the foot, a narrow flat top closed by a slit; plate seams up the walls; lit left, grey right. A pale
  // crust patch spreads on the surface under the group so they read as an encrustation, not pins. No dark ovals.
  const shell = o.col || '#cdc4aa', dirs = o.dirs || [];
  if (o.crust) f.raw(`<path d="${SO.sm(o.crust)}" fill="${mix(shell, '#6a6250', 0.35)}" stroke="${INK}" stroke-width="${SO.w(2.4)}" opacity="0.95"/>` + `<path d="${SO.sm(o.crust)}" fill="none" stroke="${mix(shell, '#fff8e0', 0.3)}" stroke-width="${SO.w(1.4)}" stroke-dasharray="${SO.w(4)} ${SO.w(7)}" opacity="0.8"/>`);
  pts.forEach((p, idx) => {
    const dv = dirs[idx] || [0, -1], ang = Math.atan2(dv[1], dv[0]) * 180 / Math.PI + 90;
    const s = sz * (o.sizes ? o.sizes[idx] : 0.7 + r() * 0.6), h = s * 0.62, tw = s * 0.42;
    const body = [[-s, 0], [-s * 0.86, -h * 0.45], [-tw * 1.05, -h * 0.92], [-tw, -h], [tw, -h], [tw * 1.05, -h * 0.92], [s * 0.86, -h * 0.45], [s, 0], [s * 0.4, s * 0.12], [-s * 0.4, s * 0.12]];
    const T = pp => pp.map(([x, y]) => [p[0] + x, p[1] + y]);
    let g = `<g transform="rotate(${f1(ang)} ${f1(p[0])} ${f1(p[1])})">`;
    g += `<path d="${SO.sm(T(body))}" fill="${mix(shell, '#5a5444', 0.4)}" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/>`;
    g += `<path d="${SO.sm(T([[-s * 0.95, -s * 0.02], [-s * 0.8, -h * 0.5], [-tw * 0.95, -h * 0.95], [-tw * 0.1, -h * 0.97], [-s * 0.1, -h * 0.4], [-s * 0.25, s * 0.06]]))}" fill="${mix(shell, '#fffaea', 0.25)}"/>`;
    g += `<path d="${SO.sm(T([[tw * 0.5, -h * 0.95], [s * 0.82, -h * 0.4], [s * 0.92, 0], [s * 0.45, s * 0.08]]))}" fill="${mix(shell, '#3a3428', 0.45)}" opacity="0.8"/>`;
    let seams = ''; for (const k of [-0.62, -0.2, 0.22, 0.6]) seams += `M${f1(p[0] + k * s)} ${f1(p[1] + s * 0.06)} L${f1(p[0] + k * tw * 1.05)} ${f1(p[1] - h * 0.95)} `;
    g += `<path d="${seams}" stroke="${INK}" stroke-width="${SO.w(1.5)}" opacity="0.55" fill="none"/>`;
    // the flat top seen nearly edge-on, and the slit across it
    g += `<path d="M${f1(p[0] - tw)} ${f1(p[1] - h)} Q${f1(p[0])} ${f1(p[1] - h - s * 0.12)} ${f1(p[0] + tw)} ${f1(p[1] - h)}" fill="${mix(shell, '#fffaea', 0.15)}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`;
    g += `<path d="M${f1(p[0] - tw * 0.55)} ${f1(p[1] - h - s * 0.04)} L${f1(p[0] + tw * 0.55)} ${f1(p[1] - h - s * 0.05)}" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`;
    f.raw(g + '</g>');
  });
}
// bladderwrack: a flat olive-brown frond along pts (px) that tapers and forks at its tip, a darker midrib, paired air
// bladders as long swellings of the frond itself (never round beads), a wet highlight along its lit edge
function wrack(f, pts0, w0, col = '#4e4a22') {
  const sp = []; for (let i = 0; i < pts0.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, a = pts0[i], b = pts0[i + 1]; sp.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } sp.push(pts0[pts0.length - 1]);
  const L = sp.length, left = [], right = [], nrmA = [];
  const bl = k => { let w = 0; for (const c of [0.38, 0.66]) w += Math.exp(-Math.pow((k / L - c) / 0.05, 2)); return w; };
  for (let k = 0; k < L; k++) { const a = sp[Math.max(0, k - 1)], b = sp[Math.min(L - 1, k + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l];
    const w = w0 * (1 - 0.45 * k / L) * (1 + 0.55 * bl(k)) * (k > L * 0.86 ? 0.7 : 1); nrmA.push(n);
    left.push([sp[k][0] + n[0] * w, sp[k][1] + n[1] * w]); right.push([sp[k][0] - n[0] * w, sp[k][1] - n[1] * w]); }
  // the forked tip: two short lobes
  const e = sp[L - 1], n = nrmA[L - 1], d = [-n[1], n[0]], tipA = [e[0] + d[0] * w0 * 1.1 + n[0] * w0 * 0.7, e[1] + d[1] * w0 * 1.1 + n[1] * w0 * 0.7], tipB = [e[0] + d[0] * w0 * 1.2 - n[0] * w0 * 0.6, e[1] + d[1] * w0 * 1.2 - n[1] * w0 * 0.6];
  const outline = [...left, tipA, e, tipB, ...right.slice().reverse()];
  f.raw(`<path d="${SO.sm(outline)}" fill="${col}" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`);
  f.raw(`<path d="${SO.sm(right.slice(0, -2), false)}" fill="none" stroke="${mix(col, '#0a0804', 0.5)}" stroke-width="${f1(w0 * 0.5)}" opacity="0.45"/>`);
  f.raw(`<path d="${SO.sm(sp, false)}" fill="none" stroke="${mix(col, '#140c04', 0.55)}" stroke-width="${SO.w(3)}"/>`);
  // bladders: a lighter long swelling each side of the midrib with a soft edge highlight
  for (const c of [0.38, 0.66]) { const k = Math.round(c * L), a = Math.max(0, k - 4), b = Math.min(L - 1, k + 4);
    f.raw(`<path d="${SO.sm(left.slice(a, b + 1).map((p, i) => [p[0] * 0.75 + sp[a + i][0] * 0.25, p[1] * 0.75 + sp[a + i][1] * 0.25]), false)}" fill="none" stroke="${mix(col, '#e0d080', 0.4)}" stroke-width="${SO.w(4)}" stroke-linecap="round" opacity="0.75"/>`); }
  f.raw(`<path d="${SO.sm(left.slice(2, -3).map((p, i) => [p[0] * 0.85 + sp[i + 2][0] * 0.15, p[1] * 0.85 + sp[i + 2][1] * 0.15]), false)}" fill="none" stroke="#f4f0d0" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`);
}
// tarnish caught in the low places: soft dark blots clipped to a shape
function grime(f, r, clipD, spots, col = '#14100c', op = 0.5) {
  const cl = SO.clipTo(f, clipD);
  let g = ''; for (const [x, y, rr] of spots) { const pts = Array.from({ length: 10 }, (_, k) => { const t = k / 10 * Math.PI * 2; return [x + Math.cos(t) * rr * (0.7 + r() * 0.6), y + Math.sin(t) * rr * (0.7 + r() * 0.6)]; }); g += `<path d="${SO.sm(pts)}" fill="${col}" opacity="${op}"/>`; }
  f.raw(`<g ${cl}>${g}</g>`);
}
// seeded random for a def (its own stream, so a relic always comes out the same)
function rngOf(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

module.exports = { taperArc, barnacles, wrack, grime, rngOf, FA, SO, E, mix, INK, f1, ellP, part, FX };

// ---- a metal ring seen at an angle, cel-banded round its circumference by how each part faces the light
// c, rx, ry, rot: the ring's centre line as a turned ellipse; wAt(t): band width (px) round it; m: SO material.
// depth: [dx, dy] px, the band's thickness as seen (its far wall shows through the hole, darker).
// Returns the taper geometry (P(t, k) gives a point at angle t, k px out from the centre line).
function ringBand(f, c, rx, ry, rot, wAt, m, o = {}) {
  const K = require('./rl_kit');
  const T = K.taperArc(c, rx, ry, rot, wAt, 0, Math.PI * 2, 96), D = SO.defs(f), dv = o.depth || [SO.w(6), SO.w(-5)];
  const ring = d => d;
  const outerD = SO.pd(T.outer), innerD = SO.pd(T.inner);
  const bandD = outerD + ' ' + innerD;
  // the far wall: the inner edge pushed back, seen through the hole
  const back = T.inner.map(p => [p[0] + dv[0], p[1] + dv[1]]);
  f.raw(`<g ${SO.clipTo(f, innerD)}><path d="${SO.pd(back)} ${innerD}" fill="${m.deep}" fill-rule="evenodd"/><path d="${innerD}" fill="${m.sh}" opacity="0.9"/><path d="${SO.pd(back)}" fill="none" stroke="${INK}" stroke-width="${SO.w(INKM_)}"/></g>`);
  // the band: cel bands by the outward normal against the light
  const L = SO.LIGHT, n = T.outer.length; let g = `<path d="${bandD}" fill="${m.mid}" fill-rule="evenodd"/>`;
  const segs = 96, col = lum => lum > 0.78 ? m.lit : lum > 0.56 ? mix(m.lit, m.mid, 0.5) : lum > 0.38 ? m.mid : lum > 0.2 ? mix(m.mid, m.sh, 0.5) : m.sh;
  for (let s = 0; s < segs; s++) { const t0 = s / segs * Math.PI * 2, t1 = (s + 1.05) / segs * Math.PI * 2, tm = (t0 + t1) / 2;
    const a = T.P(tm, 1), b = T.P(tm, 0), nn = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...nn) || 1, lum = 0.5 + 0.5 * (-(nn[0] / l) * L[0] - (nn[1] / l) * L[1]);
    const q = [T.P(t0, wAt(t0) / 2), T.P(t1, wAt(t1) / 2), T.P(t1, -wAt(t1) / 2), T.P(t0, -wAt(t0) / 2)];
    g += `<path d="${SO.pd(q)}" fill="${col(lum)}"/>`;
    if (lum < 0.4) g += `<path d="${SO.pd(q)}" fill="${D.hatch}" opacity="${f1((0.45 - lum) * m.hatch * 1.8 * 100) / 100}"/>`; }
  // the crown of the band: a lit line along its middle on the lit half, a reflected line on the shadow half
  const mid = (a0, a1, k) => Array.from({ length: 30 }, (_, i) => T.P(a0 + (a1 - a0) * i / 29, k(a0 + (a1 - a0) * i / 29)));
  g += `<path d="${SO.sm(mid(Math.PI * 0.95, Math.PI * 1.55, t => wAt(t) * 0.18), false)}" fill="none" stroke="${m.spec ? m.spec[2] : mix(m.lit, '#ffffff', 0.5)}" stroke-width="${SO.w(3)}" stroke-linecap="round" opacity="0.9"/>`;
  g += `<path d="${SO.sm(mid(Math.PI * 0.05, Math.PI * 0.6, t => -wAt(t) * 0.3), false)}" fill="none" stroke="${m.refl}" stroke-width="${SO.w(2.2)}" stroke-linecap="round" opacity="0.8"/>`;
  if (o.over) g += o.over(T);
  const cid = `rlc${f.o.seed}_${(f._rln = (f._rln || 0) + 1)}`; f.defs.push(`<clipPath id="${cid}"><path d="${bandD}" clip-rule="evenodd"/></clipPath>`);
  f.raw(`<g clip-path="url(#${cid})">${g}</g>`);
  f.raw(`<path d="${bandD}" fill="none" stroke="${INK}" stroke-width="${SO.w(SO.INKH)}" stroke-linejoin="round" fill-rule="evenodd"/>`);
  return T;
}
const INKM_ = 4.2;
module.exports.ringBand = ringBand;

// ---- a little 3D: points [x, y, z] in px about an origin, x right, y down, z toward the camera; orthographic view.
// Rule 7: build the object where it really is, then draw what the camera sees.
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  // rotate about x (pitch, + tips the top away), then y (yaw, + turns the right side away), then x again (tilt, + the
  // top toward us: a camera looking down), then z (roll, in the picture plane)
  rot: (p, { pitch = 0, yaw = 0, tilt = 0, roll = 0 } = {}) => { const r = d => d * Math.PI / 180; let [x, y, z] = p;
    let c = Math.cos(r(pitch)), s = Math.sin(r(pitch)); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(r(yaw)); s = Math.sin(r(yaw)); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(r(tilt)); s = Math.sin(r(tilt)); [y, z] = [y * c + z * s, -y * s + z * c];   // tilt: after yaw, + brings the top toward us (we look down on it)
    c = Math.cos(r(roll)); s = Math.sin(r(roll)); [x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; },
};
// the key light, as the figures and props: from the upper left and toward the camera
const L3 = V.norm([-0.55, -0.7, 0.45]);
// how lit a surface with normal n is, 0..1 (a little wrap so the turned-away side is not black)
const lumOf = n => Math.max(0, Math.min(1, 0.5 + 0.62 * V.dot(V.norm(n), L3)));
// a cel colour for a lum on a material. Metal is not a smooth ramp: polished metal mirrors its surroundings, so it
// shows a hard spec, a bright band, then a DARK reflection band (the dark ground reflected) before the lit-from-below
// shade picks up again (Ironbound's hoops, the passed brass props). Matte stuff is a plain ramp.
function celOf(m, lum) {
  if (m.kind === 'metal') return lum > 0.88 ? mix(m.lit, '#ffffff', 0.55) : lum > 0.74 ? m.lit : lum > 0.6 ? mix(m.lit, m.mid, 0.5) : lum > 0.5 ? m.mid : lum > 0.45 ? mix(m.sh, m.deep, 0.5) : lum > 0.3 ? mix(m.sh, m.mid, 0.45) : lum > 0.15 ? m.sh : mix(m.sh, m.deep, 0.6);
  return lum > 0.84 ? m.lit : lum > 0.66 ? mix(m.lit, m.mid, 0.4) : lum > 0.5 ? m.mid : lum > 0.36 ? mix(m.mid, m.sh, 0.5) : lum > 0.2 ? m.sh : m.deep;
}

// a band (ring, bracelet, hoop) in 3D. O: centre px [x, y]; R: radius px; hAt(t): band height (along the axis) px;
// thAt(t): thickness px; pose: {pitch, yaw, tilt, roll}. t runs round the ring (0 = +x, PI/2 = +y, down, in the ring's
// own frame before posing). The visible surface (outer where it faces us, inner where the far side shows through the
// hole) is cut into quads round the ring AND strips across its width, each strip lit by the real normal of a slightly
// crowned band (the outward normal tipped toward the axis at the edges), so the shading follows the form across the band
// as well as round it. Quads are drawn far to near; each run's rims are inked as one continuous line afterwards at the
// same depth, so no beads. extra: [{z, draw()}] items drawn at their depth (a bezel, a stone). Returns at(t, out, along),
// P(p3) -> screen, nrm(t), ax.
function band3d(f, O, R, hAt, thAt, pose, m, o = {}) {
  const N = o.n || 320, ST = o.strips || 26, crown = o.crown ?? 0.75, D = SO.defs(f);
  const ax = V.rot([0, 0, 1], pose), at = (t, out = 0, along = 0) => V.rot([Math.cos(t) * (R + out), Math.sin(t) * (R + out), along], pose);
  const nrm = t => V.rot([Math.cos(t), Math.sin(t), 0], pose), P = p => [O[0] + p[0], O[1] + p[1]];
  const items = [], inkW = SO.w(o.ink || 5.5);
  for (let s = 0; s < N; s++) {
    const t0 = s / N * Math.PI * 2, t1 = (s + 1) / N * Math.PI * 2, tm = (t0 + t1) / 2, n = nrm(tm);
    // the inner surface shows where the band faces away; the outer surface is carried a little past its silhouette
    // (n.z down to -0.18) and drawn nearer, so where a steeply posed ring turns from its outer to its inner surface the
    // outer covers the seam instead of leaving a crossing tail (the 'split ring' read)
    for (const outer of [false, true]) { if (outer ? n[2] < -0.18 : n[2] >= 0) continue;
    const rr = t => outer ? thAt(t) : 0, sgn = outer ? 1 : -1;
    const z = V.dot(at(tm, rr(tm)), [0, 0, 1]) + (outer ? 0.5 : -0.5);
    items.push({ z, draw: () => { let g = '';
      for (let k = 0; k < ST; k++) { const v0 = -1 + 2 * k / ST, v1 = -1 + 2 * (k + 1) / ST, vm = (v0 + v1) / 2;
        const q = [at(t0, rr(t0), v0 * hAt(t0) / 2), at(t1, rr(t1), v0 * hAt(t1) / 2), at(t1, rr(t1), v1 * hAt(t1) / 2), at(t0, rr(t0), v1 * hAt(t0) / 2)].map(P);
        const nn = V.add(V.mul(n, sgn * Math.cos(vm * crown)), V.mul(ax, Math.sin(vm * crown) * (outer ? 1 : -1)));
        const lum = lumOf(nn) * (outer ? 1 : 0.7), col = celOf(m, lum), d = SO.pd(q);
        g += `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/>`;
        if (lum < 0.42) g += `<path d="${d}" fill="${D.hatch}" opacity="${f1(Math.min(0.7, (0.46 - lum) * 2.4) * 100) / 100}"/>`; }
      if (o.over) g += o.over(tm, outer, P, n, at);
      f.raw(g); } });
    // the two rims of this quad, inked as their own item a little nearer than the fills round it, so the next quads'
    // fills cannot nick them (that left a stitched, beaded line) but the band's near side still covers its far rims
    items.push({ z: z + R * 0.06, draw: () => { const ext = 0.02, e0 = t0 - ext, e1 = t1 + ext; let g = '';
      for (const sd of [1, -1]) { const a = P(at(e0, rr(e0), sd * hAt(e0) / 2)), c = P(at(tm, rr(tm), sd * hAt(tm) / 2)), b = P(at(e1, rr(e1), sd * hAt(e1) / 2)); g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])} L${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${INK}" stroke-width="${f1(inkW)}" stroke-linecap="butt" stroke-linejoin="round"/>`; }
      f.raw(g); } });
    }
    // the band's edge face (its thickness) on the rim that faces us
    for (const sd of [1, -1]) { const e = V.mul(ax, sd); if (e[2] <= 0.05) continue;
      const qq = [at(t0, 0, sd * hAt(t0) / 2), at(t1, 0, sd * hAt(t1) / 2), at(t1, thAt(t1), sd * hAt(t1) / 2), at(t0, thAt(t0), sd * hAt(t0) / 2)], zz = Math.max(...qq.map(p => p[2])) + 0.6;
      const lm = lumOf(e);
      items.push({ z: zz, draw: () => { const p2 = qq.map(P), col = celOf(m, lm); f.raw(`<path d="${SO.pd(p2)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}"/>`); } });
      items.push({ z: zz + R * 0.06, draw: () => { const ext = 0.02, e0 = t0 - ext, e1 = t1 + ext; let g = '';
        for (const rad of [0, 1]) { const a = P(at(e0, rad * thAt(e0), sd * hAt(e0) / 2)), c = P(at(tm, rad * thAt(tm), sd * hAt(tm) / 2)), b = P(at(e1, rad * thAt(e1), sd * hAt(e1) / 2)); g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])} L${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${INK}" stroke-width="${f1(inkW)}" stroke-linecap="butt" stroke-linejoin="round"/>`; }
        f.raw(g); } }); }
  }
  for (const x of (o.extra || [])) items.push(x);
  items.sort((a, b) => a.z - b.z).forEach(x => x.draw());
  return { at, P, nrm, ax };
}

// an organic form (a tooth, a root, a stone, a pod) shaded by bands that follow its outline: each band is the shape
// shifted away from the light by a growing step and clipped to the shape, so the shade hugs the turned-away edge the
// way the form turns; a reflected-light rim inside the dark edge; hatching in the core shadow. No engine shading band.
// pts: closed outline (px). m: SO material (matte, wax, bone...). o.depth: how far the form turns (px of offset per band).
function organic(f, pts, m, o = {}) {
  const d = SO.sm(pts), D = SO.defs(f), dep = o.depth || SO.w(18), L = [SO.LIGHT[0], SO.LIGHT[1]];
  const cl = SO.clipTo(f, d), sh = (k) => `transform="translate(${f1(-L[0] * dep * k)},${f1(-L[1] * dep * k)})"`;
  const lift = (k) => `transform="translate(${f1(L[0] * dep * k)},${f1(L[1] * dep * k)})"`;
  let g = `<path d="${d}" fill="${m.deep}"/>`;
  g += `<path d="${d}" ${lift(0.25)} fill="${m.sh}"/>`;
  g += `<path d="${d}" ${lift(0.7)} fill="${mix(m.mid, m.sh, 0.35)}"/>`;
  g += `<path d="${d}" ${lift(1.15)} fill="${m.mid}"/>`;
  g += `<path d="${d}" ${lift(1.7)} fill="${mix(m.mid, m.lit, 0.55)}"/>`;
  g += `<path d="${d}" ${lift(2.3)} fill="${m.lit}" opacity="0.9"/>`;
  // the core shadow hatched, the reflected light a thin rim along the dark edge
  g += `<path d="${d}" fill="${D.hatch}" opacity="${o.hatch ?? 0.5}" mask="url(#${maskOut(f, d, lift(0.55))})"/>`;
  g += `<path d="${d}" ${sh(0.12)} fill="none" stroke="${m.refl}" stroke-width="${SO.w(3)}" opacity="0.7"/>`;
  if (o.over) g += o.over();
  f.raw(`<g ${cl}>${g}</g>`);
  if (!o.noInk) f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(o.ink || 6)}" stroke-linejoin="round"/>`);
  return d;
}
// a mask that is the shape minus the shape moved by tr (the rim it leaves on the far side)
function maskOut(f, d, tr) { const id = `rlm${f.o.seed}_${(f._rlm = (f._rlm || 0) + 1)}`; f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${d}" fill="#fff"/><path d="${d}" ${tr} fill="#000"/></mask>`); return id; }
// bone, enamel and other matte natural materials
const MAT2 = {
  enamel: () => SO.mat('#cdbb92', 'matte', { lit: '#f2e6c4', shade: '#5a4a30' }),
  root: () => SO.mat('#9c8660', 'matte', { lit: '#cdb890', shade: '#3e301c' }),
  seaSilver: () => SO.mat('#6c6f69', 'metal', { lit: '#d6d9cf', shade: '#262823' }),
};
// ---- polished metal by reflection (written by the batch-1 helper; shared since round 3: use it for every polished metal, inside band3d's `over` and on faces):
// a mirror-ish surface shows what it reflects, so its colour comes from the reflected view ray: the bright sky above
// (lighter toward the key on the upper left), a hard DARK band at the horizon (the dark room), the ground below, and a
// hard white spec where the reflected ray meets the key light. pal: { sky, sky2, mid, hor, gnd, spec }; occl darkens.
function envCol(n, pal, occl = 1) {
  const nn = V.norm(n), r = [2 * nn[2] * nn[0], 2 * nn[2] * nn[1], 2 * nn[2] * nn[2] - 1], e = -r[1];
  const sp = V.dot(V.norm(r), L3);
  let c;
  if (pal.smooth) { const st = [[-1, pal.gnd2 || pal.gnd], [-0.6, pal.gnd], [-0.2, pal.gnd], [-0.08, pal.hor], [0.04, pal.hor], [0.16, pal.mid], [0.3, pal.mid], [0.46, pal.sky], [1, pal.sky2]];
    let k = 0; while (k < st.length - 2 && e > st[k + 1][0]) k++; const t = Math.max(0, Math.min(1, (e - st[k][0]) / (st[k + 1][0] - st[k][0])));
    c = mix(st[k][1], st[k + 1][1], t); const sa = pal.specAt ?? 0.92, sv = Math.max(0, Math.min(1, (sp - sa) / 0.07)); if (sv > 0) c = mix(c, pal.spec, sv);
    return occl < 1 ? mix(c, '#0c0e10', 1 - occl) : c; }
  if (sp > (pal.specAt ?? 0.92)) c = pal.spec;
  else if (e > 0.34) c = mix(pal.sky, pal.sky2, Math.min(1, Math.max(0, (-r[0] + 0.2) * 0.9)));
  else if (e > 0.06) c = pal.mid;
  else if (e > -0.14) c = pal.hor;
  else if (e > -0.62) c = pal.gnd;
  else c = pal.gnd2 || pal.gnd;
  return occl < 1 ? mix(c, '#0c0e10', 1 - occl) : c;
}
// band3d `over` that repaints each quad's strips with envCol (the same quads and crowned normals band3d uses)
function envOver(pal, R, hAt, thAt, pose, o = {}) {
  const N = o.n || 320, ST = o.strips || 26, crown = o.crown ?? 0.75, ax = V.rot([0, 0, 1], pose);
  return (tm, outer, P, n, at) => {
    const t0 = tm - Math.PI / N, t1 = tm + Math.PI / N, rr = t => outer ? thAt(t) : 0, sgn = outer ? 1 : -1; let g = '';
    for (let k = 0; k < ST; k++) { const v0 = -1 + 2 * k / ST, v1 = -1 + 2 * (k + 1) / ST, vm = (v0 + v1) / 2;
      const q = [at(t0, rr(t0), v0 * hAt(t0) / 2), at(t1, rr(t1), v0 * hAt(t1) / 2), at(t1, rr(t1), v1 * hAt(t1) / 2), at(t0, rr(t0), v1 * hAt(t0) / 2)].map(P);
      const nn = V.add(V.mul(n, sgn * Math.cos(vm * crown)), V.mul(ax, Math.sin(vm * crown) * (outer ? 1 : -1)));
      const col = envCol(nn, pal, outer ? 1 : (o.inner ?? 0.72)); g += `<path d="${SO.pd(q)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/>`; }
    return g; };
}
// convex hull of screen points (monotone chain)
function convexHull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const x of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], x) <= 0) lo.pop(); lo.push(x); }
  for (const x of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], x) <= 0) up.pop(); up.push(x); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
// sea-blackened silver: cool greys, never cream
const SILVER = { sky: '#b6c0c8', sky2: '#e4eaee', mid: '#848e96', hor: '#1e2226', gnd: '#50575e', gnd2: '#6a737a', spec: '#ffffff' };


module.exports.envCol = envCol; module.exports.envOver = envOver; module.exports.convexHull = convexHull; module.exports.SILVER = SILVER;
module.exports.organic = organic; module.exports.MAT2 = MAT2; module.exports.V = V; module.exports.L3 = L3; module.exports.lumOf = lumOf; module.exports.celOf = celOf; module.exports.band3d = band3d;
