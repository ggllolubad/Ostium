// The abbey's houses as real solids (Cole, 2026-12-05: "draw the builds as 3d so that they do not look like boring
// jpegs or flat surfaces when panning in a circle"). Every house is built from convex volumes (wall boxes, gabled house
// prisms, roof slabs, an octagon and its spire, towers, buttresses, chimneys, porches, hanging signs), each face lit by
// the moon and drawn in the Living Ink manner; windows and doors are cut into their faces with real depth (a reveal, the
// glass or the lit room set back behind it, door leaves swung open into the room), so they shift against the wall as
// the camera turns. Used by ring.js (mock-up D, the ring town).
'use strict';
const { rng } = require('../party/engine');
const D2R = Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const avg = ps => mul(ps.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / ps.length);

const STONE = '#6a6e78', STONE2 = '#72767f', STONE3 = '#666a72', PLASTER = '#b4ac9c', WHITE = '#c4c0b4', SLATE = '#3c4250', TILE = '#6a3e30',
  TIMBER = '#3a2a22', WOOD = '#4a3424', WARM = '#ffb860';

module.exports = function Town3D(K, cam, EM) {
  const { f1, INK, mix, lin, rad } = K;
  const FL = cam.FL, NEAR = 0.3;
  const cs = Math.cos(cam.th), sn = Math.sin(cam.th), camW = [cam.cx, cam.E, cam.cz];
  const toC = p => { const dx = p[0] - cam.cx, dz = p[2] - cam.cz; return [dx * cs - dz * sn, p[1], dx * sn + dz * cs]; };
  const prj = c => K.S.P(c[0], c[1], c[2]);
  const P2 = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
  const MOON = norm([-0.43, 0.41, 0.8]);
  function clipC(c) {
    const out = [];
    for (let k = 0; k < c.length; k++) { const a = c[k], b = c[(k + 1) % c.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); } }
    return out.length >= 3 ? out : null;
  }
  const projW = wp => { const c = clipC(wp.map(toC)); return c ? c.map(prj) : null; };
  const ptW = p => { const c = toC(p); return c[2] > NEAR ? prj(c) : null; };
  function lineW(a, b) {
    let A = toC(a), B = toC(b);
    if (A[2] < NEAR && B[2] < NEAR) return null;
    if (A[2] < NEAR) { const t = (NEAR - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, NEAR]; }
    else if (B[2] < NEAR) { const t = (NEAR - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, NEAR]; }
    return [prj(A), prj(B)];
  }
  const seg = (l, w, col = INK, op = 1) => l ? `<path d="M${f1(l[0][0])} ${f1(l[0][1])} L${f1(l[1][0])} ${f1(l[1][1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>` : '';
  const pxmAt = w => { const z = toC(w)[2]; return FL / Math.max(z, 0.5); };
  const inkW = pxm => Math.max(0.6, Math.min(2.6, pxm * 0.05));
  const ybox = q => { let a = 1e9, b = -1e9; for (const p of q) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } return [a, b]; };

  // ---- a house's own frame: at (az, r) round the yard, its front (local z = 0) facing the middle, local x to the right
  function Building(az, r, seed) {
    const a = az * D2R, O = [r * Math.sin(a), 0, r * Math.cos(a)], R = [Math.cos(a), 0, -Math.sin(a)], B = [Math.sin(a), 0, Math.cos(a)];
    return { az, r, O, rnd: rng(seed), units: [], W: p => [O[0] + R[0] * p[0] + B[0] * p[2], p[1], O[2] + R[2] * p[0] + B[2] * p[2]], Wd: v => [R[0] * v[0] + B[0] * v[2], v[1], R[2] * v[0] + B[2] * v[2]] };
  }

  // ---- solids: faces with outward normals; slabs are thin two-sided planes (roofs, hoods, awnings)
  function solid(faces, slab = false) {
    const c = avg(faces.flatMap(f => f.p));
    for (const f of faces) {
      let n = norm(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (slab ? n[1] < 0 : dot(n, sub(avg(f.p), c)) < 0) n = mul(n, -1);
      f.n = n;
    }
    return faces;
  }
  const F = (p, mat, deco) => ({ p, mat, deco: deco || [] });
  function box(x0, x1, y0, y1, z0, z1, mat, d = {}) {
    return solid([F([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], mat, d.front), F([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], mat, d.back),
      F([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], mat, d.left), F([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], mat, d.right),
      F([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], d.topMat || mat, d.top), ...(d.bottom ? [F([[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], mat, null)] : [])]);
  }
  // a gabled house: ridge along z (gable to the front) or along x (eaves to the front)
  function house(x0, x1, y0, h, rise, z0, z1, mat, d = {}, ridge = 'z') {
    const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    if (ridge === 'z') return solid([F([[x0, y0, z0], [x1, y0, z0], [x1, h, z0], [xm, h + rise, z0], [x0, h, z0]], mat, d.front), F([[x1, y0, z1], [x0, y0, z1], [x0, h, z1], [xm, h + rise, z1], [x1, h, z1]], mat, d.back),
      F([[x0, y0, z1], [x0, y0, z0], [x0, h, z0], [x0, h, z1]], mat, d.left), F([[x1, y0, z0], [x1, y0, z1], [x1, h, z1], [x1, h, z0]], mat, d.right),
      ...(d.bottom ? [F([[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], mat, null)] : [])]);
    return solid([F([[x0, y0, z0], [x1, y0, z0], [x1, h, z0], [x0, h, z0]], mat, d.front), F([[x1, y0, z1], [x0, y0, z1], [x0, h, z1], [x1, h, z1]], mat, d.back),
      F([[x0, y0, z1], [x0, y0, z0], [x0, h, z0], [x0, h + rise, zm], [x0, h, z1]], mat, d.left), F([[x1, y0, z0], [x1, y0, z1], [x1, h, z1], [x1, h + rise, zm], [x1, h, z0]], mat, d.right)]);
  }
  function roof(x0, x1, h, rise, z0, z1, mat, ov = 0.45, ridge = 'z') {
    const deco = [roofLines], t = rise / ((ridge === 'z' ? x1 - x0 : z1 - z0) / 2);
    if (ridge === 'z') { const xm = (x0 + x1) / 2, yl = h - ov * t;
      return [solid([F([[x0 - ov, yl, z0 - ov], [xm, h + rise + 0.08, z0 - ov], [xm, h + rise + 0.08, z1 + ov], [x0 - ov, yl, z1 + ov]], mat, deco)], true)[0],
        solid([F([[x1 + ov, yl, z1 + ov], [xm, h + rise + 0.08, z1 + ov], [xm, h + rise + 0.08, z0 - ov], [x1 + ov, yl, z0 - ov]], mat, deco)], true)[0]]; }
    const zm = (z0 + z1) / 2, yl = h - ov * t;
    return [solid([F([[x1 + ov, yl, z0 - ov], [x1 + ov, h + rise + 0.08, zm], [x0 - ov, h + rise + 0.08, zm], [x0 - ov, yl, z0 - ov]], mat, deco)], true)[0],
      solid([F([[x0 - ov, yl, z1 + ov], [x0 - ov, h + rise + 0.08, zm], [x1 + ov, h + rise + 0.08, zm], [x1 + ov, yl, z1 + ov]], mat, deco)], true)[0]];
  }
  const slab = (pts, mat, deco) => solid([F(pts, mat, deco)], true)[0];
  // n-sided prism (an octagon, a barrel, a well) and its pyramid; rot turns it so a face, not a corner, looks forward
  function ngon(cx, cz, r, n, rot = Math.PI / n) { return Array.from({ length: n }, (_, k) => { const a = -Math.PI / 2 + rot + k * 2 * Math.PI / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; }); }
  function prismN(cx, cz, r, n, y0, y1, mat, decoOf = () => [], top = null) {
    const g = ngon(cx, cz, r, n), fs = g.map((p, k) => { const q = g[(k + 1) % n]; return F([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], mat, decoOf(k)); });
    if (top) fs.push(F(g.map(p => [p[0], y1, p[1]]), top, null));
    return solid(fs);
  }
  function pyramidN(cx, cz, r, n, y0, rise, mat) {
    const g = ngon(cx, cz, r, n), apex = [cx, y0 + rise, cz];
    return solid(g.map((p, k) => { const q = g[(k + 1) % n]; return F([[p[0], y0, p[1]], [q[0], y0, q[1]], apex], mat, [roofLines]); }));
  }

  // ---- drawing a face: lit by the moon, mottled, its decoration clipped to it, inked round
  function faceCtx(b, f, q) {
    const n = f.n; const ey = Math.abs(n[1]) < 0.95 ? norm(sub([0, 1, 0], mul(n, n[1]))) : [0, 0, 1];
    const ex = cross(n, ey), c = avg(f.p);
    const uv = f.p.map(p => { const d = sub(p, c); return [dot(d, ex), dot(d, ey)]; });
    const vmin = Math.min(...uv.map(t => t[1])), o = add(c, mul(ey, vmin));
    const poly2 = uv.map(([u, v]) => [u, v - vmin]);
    const L = (u, v, off = 0) => add(add(add(o, mul(ex, u)), mul(ey, v)), mul(n, off));
    const Wp = (u, v, off = 0) => b.W(L(u, v, off));
    const pxm = pxmAt(b.W(c));
    return { b, f, q, n, ex, ey, poly2, L, Wp, pxm, lw: inkW(pxm), umin: Math.min(...poly2.map(t => t[0])), umax: Math.max(...poly2.map(t => t[0])), vmax: Math.max(...poly2.map(t => t[1])),
      proj: (uvs, off = 0) => projW(uvs.map(([u, v]) => Wp(u, v, off))), P: (u, v, off = 0) => ptW(Wp(u, v, off)),
      line: (u0, v0, u1, v1, off = 0, w = 1, col = INK, op = 1) => seg(lineW(Wp(u0, v0, off), Wp(u1, v1, off)), w, col, op) };
  }
  function drawFace(b, f, under) {
    const wp = f.p.map(b.W), q = projW(wp);
    if (!q) return '';
    const nW = b.Wd(f.n), lit = Math.max(0, dot(nW, MOON)) * (under ? 0 : 1);
    const roofy = f.mat.roof;
    let col = mix(f.mat.c, '#0a0e1c', roofy ? 0.42 - 0.3 * lit : 0.5 - 0.4 * lit);
    if (under) col = mix(f.mat.c, '#05060a', 0.72);
    const [ya, yb] = ybox(q);
    let s = `<path d="${P2(q)}" fill="${yb - ya > 2 ? lin(0, ya, 0, yb, [[0, mix(col, '#c8d0e8', 0.07)], [1, mix(col, '#05060a', roofy ? 0.12 : 0.32)]]) : col}"/>`;
    if (!under && f.mat.tex !== false) s += `<path d="${P2(q)}" fill="url(#mottle)" opacity="0.35"/>`;
    const x = faceCtx(b, f, q);
    if (!under && f.deco.length && x.pxm > 3) {
      const id = K.id('fc');
      s += `<clipPath id="${id}"><path d="${P2(q)}"/></clipPath><g clip-path="url(#${id})">` + f.deco.map(d => d(x)).join('') + `</g>`;
    }
    if (!under && lit < 0.15 && !roofy) s += `<path d="${P2(q)}" fill="${K.S.hatchA(3)}" opacity="0.22"/>`;
    s += `<path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 1.1)}" stroke-linejoin="round"/>`;
    if (f.slabEdge !== false && roofy && !under) { const l = lineW(wp[0], wp[wp.length - 1]); s += seg(l, x.lw * 2.4, mix(f.mat.c, '#000', 0.5)); }
    return s;
  }
  // a unit: its solids drawn in order (each back-face culled), roof slabs seen from below drawn first, from above last
  function unit(b, parts, slabs = [], o = {}) {
    const pts = [...parts.flat(), ...slabs].flatMap(f => f.p);
    b.units.push({ c: o.c || avg(pts), bias: o.bias || 0, draw: () => {
      const vis = f => dot(sub(camW, b.W(f.p[0])), b.Wd(f.n)) > 0;
      let s = o.pre ? o.pre() : '';
      for (const f of slabs) if (!vis(f)) s += drawFace(b, f, true);
      for (const so of parts) for (const f of so) if (vis(f)) s += drawFace(b, f, false);
      for (const f of slabs) if (vis(f)) s += drawFace(b, f, false);
      return s + (o.post ? o.post() : ''); } });
  }

  // ---- decorations, in a face's own (u along it, v up it, off out of it) metres
  const M = (c, extra = {}) => Object.assign({ c }, extra);
  const mats = { stone: M(STONE), stone2: M(STONE2), stone3: M(STONE3), plaster: M(PLASTER), white: M(WHITE), slate: M(SLATE, { roof: true }), tile: M(TILE, { roof: true }),
    timber: M(TIMBER), wood: M(WOOD), step: M('#8a8474'), iron: M('#2a2a30', { tex: false }), cloth: M('#7a2228', { tex: false }), green: M('#2a3a2a') };
  function courses(seed, step = 0.42) {
    return x => { if (x.pxm < 7) return ''; const r = rng(seed); let s = '';
      for (let v = step, k = 0; v < x.vmax; v += step, k++) { s += x.line(x.umin - 1, v, x.umax + 1, v, 0, x.lw * 0.55, INK, 0.5);
        if (x.pxm > 13) for (let u = x.umin + (k % 2) * 0.35 + r() * 0.3; u < x.umax; u += 0.65 + r() * 0.45) s += x.line(u, v - step, u, v, 0, x.lw * 0.45, INK, 0.4); }
      return s; };
  }
  function roofLines(x) { if (x.pxm < 5) return ''; let s = ''; for (let v = 0.36; v < x.vmax; v += 0.36) s += x.line(x.umin - 1, v, x.umax + 1, v, 0, x.lw * 0.5, INK, 0.45); return s; }
  function opening(u, v0, w, h, shape) {
    if (shape === 'rect') return [[u - w / 2, v0], [u + w / 2, v0], [u + w / 2, v0 + h], [u - w / 2, v0 + h]];
    if (shape === 'circle') return Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return [u + Math.cos(a) * w / 2, v0 + h / 2 + Math.sin(a) * h / 2]; });
    const vs = shape === 'pointed' ? v0 + h - w * 0.8 : v0 + h - w / 2, out = [[u - w / 2, v0], [u + w / 2, v0], [u + w / 2, vs]];
    if (shape === 'pointed') { for (let k = 1; k <= 6; k++) { const t = k / 6, c = [u + w / 2, vs + (v0 + h - vs) * 0.7]; out.push([(1 - t) * (1 - t) * (u + w / 2) + 2 * (1 - t) * t * c[0] + t * t * u, (1 - t) * (1 - t) * vs + 2 * (1 - t) * t * c[1] + t * t * (v0 + h)]); }
      for (let k = 5; k >= 0; k--) { const t = k / 6, c = [u - w / 2, vs + (v0 + h - vs) * 0.7]; out.push([(1 - t) * (1 - t) * (u - w / 2) + 2 * (1 - t) * t * c[0] + t * t * u, (1 - t) * (1 - t) * vs + 2 * (1 - t) * t * c[1] + t * t * (v0 + h)]); } }
    else for (let k = 1; k < 10; k++) { const a = k / 10 * Math.PI; out.push([u + Math.cos(a) * w / 2, vs + Math.sin(a) * w / 2]); }
    out.push([u - w / 2, vs]);
    return out;
  }
  const halo = (x, u, v, r, col = WARM, op = 0.38) => { const p = x.P(u, v, 0); if (!p) return ''; const rr = r * x.pxm; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rr)}" ry="${f1(rr * 1.1)}" fill="${rad(p[0], p[1], rr * 1.1, [[0, col, op], [1, col, 0]])}"/>`; };
  // a window cut into the wall: its reveal, the glass set back behind it, mullions on the glass, a sill
  const win = (u, v0, w, h, o = {}) => x => {
    const shape = o.shape || 'round', lit = o.lit !== false, out = opening(u, v0, w, h, shape), q = x.proj(out, 0);
    if (!q) return '';
    let s = lit ? halo(x, u, v0 + h / 2, Math.max(w, h) * 0.95) : '';
    const id = K.id('wn');
    s += `<path d="${P2(q)}" fill="#18161c"/><clipPath id="${id}"><path d="${P2(q)}"/></clipPath><g clip-path="url(#${id})">`;
    const gi = x.proj(out, -(o.depth || 0.22));
    if (gi) { const [a, bb] = ybox(gi); s += `<path d="${P2(gi)}" fill="${lit ? lin(0, a, 0, bb, [[0, '#ffe6a8'], [1, '#e8923a']]) : '#12161e'}"/>`;
      if (o.mull !== false && shape !== 'circle') s += x.line(u, v0, u, v0 + h, -(o.depth || 0.22), x.lw * 0.9) + x.line(u - w / 2, v0 + h * 0.55, u + w / 2, v0 + h * 0.55, -(o.depth || 0.22), x.lw * 0.8);
      if (shape === 'circle') for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI; s += x.line(u - Math.cos(a) * w / 2, v0 + h / 2 - Math.sin(a) * h / 2, u + Math.cos(a) * w / 2, v0 + h / 2 + Math.sin(a) * h / 2, -(o.depth || 0.22), x.lw * 0.9); } }
    s += `</g><path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}" stroke-linejoin="round"/>`;
    if (shape !== 'circle') s += x.line(u - w / 2 - 0.08, v0, u + w / 2 + 0.08, v0, 0.04, x.lw * 2.2);
    return s;
  };
  // a doorway: the reveal, the lit room behind it, the leaves swung open into the room (or one shut leaf)
  const door = (u, w, h, o = {}) => x => {
    const shape = o.shape || 'round', open = o.open !== false, out = opening(u, 0, w, h, shape), q = x.proj(out, 0);
    if (!q) return '';
    const dep = o.depth || 0.9;
    let s = open ? halo(x, u, h * 0.45, w * 1.5, WARM, 0.45) : '';
    const id = K.id('dr');
    s += `<path d="${P2(q)}" fill="#1a1612"/><clipPath id="${id}"><path d="${P2(q)}"/></clipPath><g clip-path="url(#${id})">`;
    const back = x.proj(out, -dep);
    if (back) { const [a, bb] = ybox(back); s += `<path d="${P2(back)}" fill="${open ? (o.fire ? lin(0, a, 0, bb, [[0, '#ffcf70'], [0.6, '#ff7a2a'], [1, '#a8301a']]) : lin(0, a, 0, bb, [[0, '#ffefc0'], [1, '#e8923a']])) : WOOD}"/>`; }
    if (o.inner) s += o.inner(x, -dep);
    const hs = shape === 'rect' ? h : h - w * (shape === 'pointed' ? 0.8 : 0.5);
    const leaves = open ? (o.leaves || 1) : 0;
    for (let k = 0; k < leaves; k++) {   // hinged at the jamb, swung 70 degrees into the room
      const sg = k === 0 ? 1 : -1, uh = u - sg * w / 2, lw_ = w / (o.leaves || 1), a = 70 * D2R;
      const fu = uh + sg * lw_ * Math.cos(a), fo = -0.1 - lw_ * Math.sin(a);
      const pts = [x.Wp(uh, 0, -0.1), x.Wp(uh, hs, -0.1), x.Wp(fu, hs, fo), x.Wp(fu, 0, fo)], lq = projW(pts);
      if (lq) { s += `<path d="${P2(lq)}" fill="#3a2414" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
        for (const t of [0.33, 0.66]) s += seg(lineW(x.Wp(uh + sg * lw_ * Math.cos(a) * t, 0, -0.1 - lw_ * Math.sin(a) * t), x.Wp(uh + sg * lw_ * Math.cos(a) * t, hs, -0.1 - lw_ * Math.sin(a) * t)), x.lw * 0.6); }
    }
    if (!open) for (const t of [-0.25, 0, 0.25]) s += x.line(u + t * w, 0, u + t * w, h, -0.06, x.lw * 0.6);
    s += `</g><path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 1.4)}" stroke-linejoin="round"/>`;
    return s;
  };
  const banner = (u, vt, w, len, col = '#7a2228') => x => { const q = x.proj([[u - w / 2, vt], [u + w / 2, vt], [u + w / 2, vt - len], [u, vt - len + w * 0.45], [u - w / 2, vt - len]], 0.06);
    return (q ? `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` : '') + x.line(u - w / 2 - 0.12, vt, u + w / 2 + 0.12, vt, 0.08, x.lw * 1.6) + x.line(u, vt - len * 0.45, u, vt - len * 0.45 + 0.01, 0.07, x.lw * 3, '#e8c070'); };
  // timber framing: posts, rails and braces laid on a plaster face
  const timber = (posts, rails, braces = []) => x => {
    const bw = 0.2; let s = '';
    const beam = (u0, v0, u1, v1) => { const d = Math.hypot(u1 - u0, v1 - v0), nu = -(v1 - v0) / d * bw / 2, nv = (u1 - u0) / d * bw / 2, q = x.proj([[u0 + nu, v0 + nv], [u1 + nu, v1 + nv], [u1 - nu, v1 - nv], [u0 - nu, v0 - nv]], 0.03);
      return q ? `<path d="${P2(q)}" fill="${TIMBER}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>` : ''; };
    for (const u of posts) s += beam(u, -1, u, x.vmax + 1);
    for (const v of rails) s += beam(x.umin - 1, v, x.umax + 1, v);
    for (const [u0, v0, u1, v1] of braces) s += beam(u0, v0, u1, v1);
    return s;
  };
  const band = (v0, v1, col) => x => { const q = x.proj([[x.umin - 1, v0], [x.umax + 1, v0], [x.umax + 1, v1], [x.umin - 1, v1]], 0.01); return q ? `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.4"/>` : ''; };
  const emblem = (em, uc, vc, size) => x => {   // a sign's picture, laid on the board by the affine of its centre
    const p0 = x.P(uc, vc, 0.01), pu = x.P(uc + 1, vc, 0.01), pd = x.P(uc, vc - 1, 0.01);
    if (!p0 || !pu || !pd) return '';
    const k = size / 44, bq = x.proj([[uc - size * 0.52, vc - size * 0.44], [uc + size * 0.52, vc - size * 0.44], [uc + size * 0.52, vc + size * 0.44], [uc - size * 0.52, vc + size * 0.44]], 0.01);
    return (bq ? `<path d="${P2(bq)}" fill="#d8c8a0" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>` : '') +
      `<g transform="matrix(${[(pu[0] - p0[0]) * k, (pu[1] - p0[1]) * k, (pd[0] - p0[0]) * k, (pd[1] - p0[1]) * k, p0[0], p0[1]].map(v => f1(v * 100) / 100).join(' ')})">${EM[em]}</g>`;
  };
  // a board hung from an iron bracket, out from the wall at local (x, y) on the front, square to it
  function sign(b, x0, y0, em) {
    const arm = [[x0, y0, 0], [x0, y0, -1.25]], brace = [[x0, y0 - 0.6, 0], [x0, y0, -0.7]];
    const board = box(x0 - 0.035, x0 + 0.035, y0 - 0.86, y0 - 0.12, -1.12, -0.28, mats.wood, { left: [emblem(em, 0, 0.37, 0.8)], right: [emblem(em, 0, 0.37, 0.8)] });
    unit(b, [board], [], { pre: () => { const wa = b.W(arm[0]); const lw = inkW(pxmAt(wa)); return seg(lineW(b.W(arm[0]), b.W(arm[1])), lw * 2.2) + seg(lineW(b.W(brace[0]), b.W(brace[1])), lw * 1.4) +
      seg(lineW(b.W([x0, y0, -0.32]), b.W([x0, y0 - 0.12, -0.32])), lw) + seg(lineW(b.W([x0, y0, -1.08]), b.W([x0, y0 - 0.12, -1.08])), lw); } });
  }
  // a glow on the ground before a door
  function pool(b, u, z, r, op = 0.45) {
    b.units.push({ c: [u, 0, z], bias: 6, draw: () => { const ring = Array.from({ length: 16 }, (_, k) => b.W([u + Math.cos(k / 16 * Math.PI * 2) * r, 0.01, z + Math.sin(k / 16 * Math.PI * 2) * r * 0.8])), q = projW(ring), c = ptW(b.W([u, 0, z]));
      if (!q || !c) return ''; const rr = Math.max(...q.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))); return `<path d="${P2(q)}" fill="${rad(c[0], c[1], rr, [[0, WARM, op], [1, WARM, 0]])}"/>`; } });
  }
  function smokeAt(b, p, sparks = false) {
    return () => { const c = ptW(b.W(p)); if (!c) return ''; const s = pxmAt(b.W(p)); let o = '';
      for (let i = 0; i < 6; i++) o += `<circle cx="${f1(c[0] + Math.sin(i * 1.3) * 0.25 * s + i * 0.15 * s)}" cy="${f1(c[1] - i * 0.55 * s)}" r="${f1((0.25 + i * 0.14) * s)}" fill="#8a8e98" opacity="${f1(0.3 - i * 0.04)}"/>`;
      if (sparks) { const r = rng(5); for (let i = 0; i < 12; i++) o += `<circle cx="${f1(c[0] + (r() - 0.5) * 0.8 * s)}" cy="${f1(c[1] - r() * 2.4 * s)}" r="${f1(Math.max(0.8, 0.05 * s))}" fill="#ffc060" opacity="${f1(0.5 + r() * 0.5)}"/>`; }
      return o; };
  }

  // ---- the houses
  const B = {};
  B.church = (az, r) => {   // nave gable to the yard, a tall tower at its left shoulder, buttresses, steps, the rose window
    const b = Building(az, r, 11), w = 5.6, h = 9, rise = 5, d = 14;
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone, { front: [courses(1), door(0, 3.2, 5.4, { shape: 'pointed', leaves: 2, depth: 1.4 }), win(-3.3, 2.6, 0.95, 3.6, { shape: 'pointed' }), win(3.3, 2.6, 0.95, 3.6, { shape: 'pointed' }),
      win(0, 10.1, 2.8, 2.8, { shape: 'circle', depth: 0.3 }), banner(-2.15, 6.9, 0.7, 2.6), banner(2.15, 6.9, 0.7, 2.6)],
      left: [courses(2), ...[2.5, 6, 9.5, 12.5].map(z => win(z - d / 2, 3.2, 0.9, 3.4, { shape: 'pointed' }))], right: [courses(3), ...[2.5, 6, 9.5, 12.5].map(z => win(z - d / 2, 3.2, 0.9, 3.4, { shape: 'pointed' }))], back: [courses(4)] })],
      roof(-w, w, h, rise, 0, d, mats.slate, 0.5));
    unit(b, [box(w - 0.05, w + 0.75, 0, 3.4, -0.9, 0.4, mats.stone2, { front: [courses(5)], left: [courses(6)], right: [courses(7)] }), box(w + 0.05, w + 0.65, 3.4, 6.6, -0.45, 0.4, mats.stone2, { front: [courses(5)], left: [courses(6)], right: [courses(7)] })], [slab([[w - 0.05, 3.4, -0.95], [w + 0.75, 3.4, -0.95], [w + 0.75, 3.9, -0.45], [w - 0.05, 3.9, -0.45]], mats.slate), slab([[w + 0.05, 6.6, -0.5], [w + 0.65, 6.6, -0.5], [w + 0.65, 7.2, 0.4], [w + 0.05, 7.2, 0.4]], mats.slate)]);
    const tx0 = -w - 3.8, tx1 = -w + 0.05;
    unit(b, [box(tx0, tx1, 0, 16, 0.2, 4, mats.stone2, { front: [courses(8), win(0, 6.4, 0.7, 1.4), win(0, 12.4, 1.1, 2.2, { lit: false, depth: 0.5 }), door(0, 1.1, 2.3, { open: false })],
      left: [courses(9), win(0, 12.4, 1.1, 2.2, { lit: false, depth: 0.5 }), win(0, 8.4, 0.6, 1.2)], right: [courses(10), win(0, 12.4, 1.1, 2.2, { lit: false, depth: 0.5 })], back: [courses(11)] }),
    pyramidN((tx0 + tx1) / 2, 2.1, 2.75, 4, 16, 7.5, mats.slate)], [], { post: () => { const top = b.W([(tx0 + tx1) / 2, 23.5, 2.1]), l = lineW(top, b.W([(tx0 + tx1) / 2, 24.6, 2.1])); return seg(l, inkW(pxmAt(top)) * 1.4, '#d8b070'); } });
    for (const [k, dz, hh, ww] of [[0, 1.6, 0.18, 3.4], [1, 1.1, 0.36, 3.0], [2, 0.6, 0.54, 2.6]]) unit(b, [box(-ww, ww, 0, hh, -dz, 0, M(mix('#8a8474', '#ffd890', 0.25 + k * 0.08)), {})], [], { bias: -2 - k });
    unit(b, [], [], { c: [0, 14.4, 0], post: () => { const a = b.W([0, h + rise + 0.1, -0.1]), lw = inkW(pxmAt(a)) * 1.5; return seg(lineW(a, b.W([0, h + rise + 1.6, -0.1])), lw, '#d8b070') + seg(lineW(b.W([-0.45, h + rise + 1.1, -0.1]), b.W([0.45, h + rise + 1.1, -0.1])), lw, '#d8b070'); } });
    pool(b, 0, -2.5, 3.4, 0.55);
    return { b, top: 15.6, door: [0, -2] };
  };
  B.scriptorium = (az, r) => {   // stone, two tall lancets glowing where the brothers write, a bellcote on the gable
    const b = Building(az, r, 21), w = 3, h = 6.4, rise = 3.2, d = 9;
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone2, { front: [courses(21), win(-1.6, 1.4, 0.9, 3.8, { shape: 'pointed' }), win(1.6, 1.4, 0.9, 3.8, { shape: 'pointed' }), door(0, 1.1, 2.3, { open: false }), win(0, 7.0, 0.8, 0.8, { shape: 'circle' })],
      left: [courses(22), ...[2, 4.5, 7].map(z => win(z - d / 2, 2, 0.8, 2.8, { shape: 'pointed' }))], right: [courses(23), ...[2, 4.5, 7].map(z => win(z - d / 2, 2, 0.8, 2.8, { shape: 'pointed' }))], back: [courses(24)] })],
      roof(-w, w, h, rise, 0, d, mats.slate));
    unit(b, [box(-0.5, 0.5, h + rise - 0.4, h + rise + 1.3, 0.1, 0.9, mats.stone2, { front: [win(0, 0.6, 0.5, 0.9, { lit: false })] })], [slab([[-0.75, h + rise + 1.3, 0], [0, h + rise + 1.9, 0], [0, h + rise + 1.9, 1.0], [-0.75, h + rise + 1.3, 1.0]], mats.slate), slab([[0.75, h + rise + 1.3, 1.0], [0, h + rise + 1.9, 1.0], [0, h + rise + 1.9, 0], [0.75, h + rise + 1.3, 0]], mats.slate)], { bias: -0.5 });
    sign(b, w - 0.4, 3.4, 'quill');
    pool(b, 0, -1.6, 2.2, 0.3);
    return { b, top: h + rise + 2, door: [0, -1.5] };
  };
  B.sacristy = (az, r) => {   // small and stone, a round window, candles on its step, the relic board
    const b = Building(az, r, 31), w = 2.2, h = 5, rise = 2.6, d = 7;
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone, { front: [courses(31), win(0, 3.4, 1.1, 1.1, { shape: 'circle' }), door(0, 1.1, 2.3)], left: [courses(32), win(-1, 1.8, 0.6, 1.5)], right: [courses(33), win(1, 1.8, 0.6, 1.5)], back: [courses(34)] })],
      roof(-w, w, h, rise, 0, d, mats.slate));
    unit(b, [box(-1.0, 1.0, 0, 0.2, -0.6, 0, mats.step, {})], [], { bias: -1 });
    sign(b, w - 0.3, 3.3, 'relic');
    pool(b, 0, -1.4, 2, 0.4);
    return { b, top: h + rise + 0.4, door: [0, -1.3] };
  };
  B.chapter = (az, r) => {   // the polygonal chapter house, a lancet in every face, the door between two banners, a spire
    const b = Building(az, r, 41), R = 3.7, n = 8, h = 6.2, cz = R * Math.cos(Math.PI / n);
    unit(b, [prismN(0, cz, R, n, 0, h, mats.stone2, k => k === 0 ? [courses(41 + k), door(0, 1.3, 2.6), banner(-1.05, 4.8, 0.5, 2.0), banner(1.05, 4.8, 0.5, 2.0), win(0, 3.6, 0.6, 1.6, { shape: 'pointed' })] : [courses(41 + k), win(0, 1.8, 0.7, 2.8, { shape: 'pointed' })])],
      [], {});
    unit(b, [pyramidN(0, cz, R + 0.45, n, h, 4.6, mats.slate)], [], { bias: -0.01, post: () => { const t = b.W([0, h + 4.6, cz]), lw = inkW(pxmAt(t)); return seg(lineW(t, b.W([0, h + 5.5, cz])), lw * 1.4, '#d8b070'); } });
    b.units[b.units.length - 1].c = [0, 2, cz];   // the spire goes on after its walls
    pool(b, 0, -1.4, 2.2, 0.35);
    return { b, top: h + 5.6, door: [0, -1.3] };
  };
  B.guesthouse = (az, r) => {   // stone below, three storeys of timber over a jetty, every window lit, a porch with a lantern
    const b = Building(az, r, 51), w = 3.2, d = 8, j = 0.45;
    unit(b, [box(-w, w, 0, 2.7, 0, d, mats.stone, { front: [courses(51), door(-1.0, 1.1, 2.2, { shape: 'rect' }), win(1.7, 0.9, 0.9, 1.1, { shape: 'rect' })], left: [courses(52)], right: [courses(53), win(-1.5, 0.9, 0.8, 1.0, { shape: 'rect' })], back: [courses(54)] }),
      house(-w - 0.15, w + 0.15, 2.7, 8.2, 3.6, -j, d, mats.plaster, { bottom: true, front: [timber([-3.3, -1.1, 1.1, 3.3], [2.95, 5.55, 8.0], [[-3.3, 3.0, -1.1, 5.5], [3.3, 3.0, 1.1, 5.5]]), ...[-2.2, 0, 2.2].flatMap(u => [win(u, 0.9, 0.8, 1.1, { shape: 'rect', lit: u !== 2.2 }), win(u, 3.5, 0.8, 1.1, { shape: 'rect' })]), win(0, 6.2, 0.7, 0.9)],
        left: [timber([0.5, 3, 5.5, 8], [2.95, 5.55]), win(-1.2, 1, 0.7, 1, { shape: 'rect' })], right: [timber([0.5, 3, 5.5, 8], [2.95, 5.55]), win(1.2, 1, 0.7, 1, { shape: 'rect' }), win(-1.2, 3.6, 0.7, 1, { shape: 'rect' })], back: [timber([-2, 0, 2], [2.95, 5.55])] })],
      roof(-w - 0.15, w + 0.15, 8.2, 3.6, -j, d, mats.tile));
    unit(b, [box(-1.95, -1.83, 0, 2.4, -1.0, -0.88, mats.timber, {}), box(-0.17, -0.05, 0, 2.4, -1.0, -0.88, mats.timber, {})], [slab([[-2.15, 2.35, -1.15], [0.15, 2.35, -1.15], [0.15, 2.75, 0], [-2.15, 2.75, 0]], mats.tile)], { bias: -0.3 });
    sign(b, w - 0.2, 3.7, 'bed');
    pool(b, -1, -1.6, 2.2, 0.4);
    return { b, top: 12.2, door: [-1, -1.5] };
  };
  B.infirmarium = (az, r) => {   // long, whitewashed, eaves to the yard, a row of warm windows, a hooded door, herb beds
    const b = Building(az, r, 61), w = 5, h = 4.2, rise = 3, d = 6;
    const wins = [-3.9, -1.95, 1.95, 3.9].map((u, k) => win(u, 1.0, 0.8, 1.7, { lit: k !== 3 }));
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.white, { front: [band(0, 0.6, STONE3), ...wins, door(0, 1.3, 2.6)], back: [band(0, 0.6, STONE3)], left: [band(0, 0.6, STONE3), win(0, 1.2, 0.7, 1.4)], right: [band(0, 0.6, STONE3), win(0, 1.2, 0.7, 1.4)] }, 'x')],
      roof(-w, w, h, rise, 0, d, mats.slate, 0.45, 'x'));
    unit(b, [], [slab([[-1.2, 3.0, -0.8], [1.2, 3.0, -0.8], [1.2, 3.35, 0], [-1.2, 3.35, 0]], mats.tile)], { bias: -0.4 });
    for (const u0 of [-4.4, 1.3]) unit(b, [box(u0, u0 + 3.1, 0, 0.45, -1.3, -0.3, mats.wood, { top: [x => { let s = ''; const r = rng(u0 * 10 + 99); for (let i = 0; i < 12; i++) { const u = x.umin + 0.2 + i * (x.umax - x.umin - 0.4) / 11; s += x.line(u, 0.2, u + (r() - 0.5) * 0.2, 0.75, 0.02, x.lw * 1.6, '#4a7a3a'); } return s; }] })], [], { bias: -0.5 });
    sign(b, -2.9, 3.4, 'mortar');
    pool(b, 0, -1.8, 2.4, 0.4);
    return { b, top: h + rise + 0.3, door: [0, -1.5] };
  };
  B.smithy = (az, r) => {   // a low stone forge, the furnace mouth glowing, a chimney with sparks, a trough
    const b = Building(az, r, 71), w = 3.5, h = 4.2, rise = 2.6, d = 7;
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone3, { front: [courses(71), door(-0.6, 3.0, 2.9, { fire: true, depth: 1.6, leaves: 0, inner: (x, off) => { const q = x.proj([[-1.5, 0], [0.3, 0], [0.3, 0.7], [-1.5, 0.7]], off * 0.55); return q ? `<path d="${P2(q)}" fill="#2a2a30" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` : ''; } }), win(2.4, 1.3, 0.7, 1.0, { shape: 'rect' })],
      left: [courses(72), win(0, 1.3, 0.7, 1.0, { shape: 'rect' })], right: [courses(73)], back: [courses(74)] })], roof(-w, w, h, rise, 0, d, mats.tile));
    unit(b, [box(w, w + 1.1, 0, 8.4, 2.6, 3.8, mats.stone2, { front: [courses(75)], right: [courses(76)], back: [courses(77)], left: [courses(78)] })], [], { post: smokeAt(b, [w + 0.55, 8.6, 3.2], true) });
    unit(b, [box(-3.2, -1.8, 0, 0.7, -1.6, -0.9, mats.wood, { top: [x => { const q = x.proj([[x.umin + 0.08, 0.08], [x.umax - 0.08, 0.08], [x.umax - 0.08, x.vmax - 0.08], [x.umin + 0.08, x.vmax - 0.08]], 0.01); return q ? `<path d="${P2(q)}" fill="#3a4a5a"/>` : ''; }] })], [], { bias: -0.5 });
    sign(b, 1.2, 3.2, 'anvil');
    pool(b, -0.6, -1.8, 3.2, 0.55);
    return { b, top: h + rise + 0.3, door: [-0.6, -1.6] };
  };
  B.almonry = (az, r) => {   // the stall: a counter under a striped awning, shelves lit inside, timber above, the purse board
    const b = Building(az, r, 81), w = 3, d = 7, j = 0.4;
    unit(b, [box(-w, w, 0, 3, 0, d, mats.stone, { front: [courses(81), door(-0.4, 3.4, 2.4, { shape: 'rect', leaves: 0, depth: 1.5, inner: (x, off) => { let s = ''; for (const v of [0.9, 1.5, 2.1]) s += x.line(-2, v, 1.3, v, off * 0.98, x.lw * 1.6, '#5a3a22'); for (const [u, v, c] of [[-1.6, 1.05, '#c88a3a'], [-1.2, 1.05, '#d8a84a'], [0.4, 1.65, '#8a5a30'], [0.8, 1.65, '#c88a3a'], [-0.6, 2.25, '#e8d0a0']]) { const p = x.P(u, v, off * 0.98); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.13 * x.pxm)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; } return s; } }),
      door(2.35, 0.9, 2.1, { shape: 'rect', open: false })], left: [courses(82)], right: [courses(83)], back: [courses(84)] }),
    house(-w - 0.1, w + 0.1, 3, 6.4, 2.8, -j, d, mats.plaster, { bottom: true, front: [timber([-3.1, -1.0, 1.0, 3.1], [3.3, 6.2], [[-3.1, 3.3, -1.0, 6.2], [3.1, 3.3, 1.0, 6.2]]), win(-2, 0.8, 0.8, 1.2, { shape: 'rect' }), win(2, 0.8, 0.8, 1.2, { shape: 'rect', lit: false }), win(0, 4.0, 0.6, 0.8)],
      left: [timber([0.5, 3, 5.5], [3.3])], right: [timber([0.5, 3, 5.5], [3.3]), win(0.5, 1, 0.7, 1, { shape: 'rect' })], back: [timber([-1.5, 1.5], [3.3])] })], roof(-w - 0.1, w + 0.1, 6.4, 2.8, -j, d, mats.tile));
    unit(b, [box(-2.2, 1.4, 0, 0.95, -0.7, 0, mats.wood, { front: [x => { let s = ''; for (let u = x.umin + 0.45; u < x.umax; u += 0.45) s += x.line(u, 0, u, 0.95, 0, x.lw * 0.6); return s; }] })], [], { bias: -0.6 });
    unit(b, [], [slab([[-2.4, 2.35, -1.4], [1.6, 2.35, -1.4], [1.6, 2.95, 0], [-2.4, 2.95, 0]], M('#e8dcc0', { tex: false }), [x => { let s = ''; for (let k = 0; k < 8; k += 2) { const q = x.proj([[x.umin + k * (x.umax - x.umin) / 8, -1], [x.umin + (k + 1) * (x.umax - x.umin) / 8, -1], [x.umin + (k + 1) * (x.umax - x.umin) / 8, x.vmax + 1], [x.umin + k * (x.umax - x.umin) / 8, x.vmax + 1]], 0.01); if (q) s += `<path d="${P2(q)}" fill="#9a2a2a"/>`; } return s; }])], { bias: -0.7 });
    sign(b, w - 0.2, 3.9, 'purse');
    pool(b, -0.4, -1.8, 2.8, 0.45);
    return { b, top: 9.6, door: [-0.4, -1.6] };
  };
  B.cellarium = (az, r) => {   // the store: great doors open on barrels, a hoist beam over a loft door, barrels outside
    const b = Building(az, r, 91), w = 3.75, h = 5, rise = 3, d = 9;
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone3, { front: [courses(91), door(0, 2.8, 3.0, { shape: 'rect', leaves: 2, depth: 2.2, inner: (x, off) => { let s = ''; for (const u of [-0.9, -0.2, 0.5, 1.0]) { const q = x.proj(opening(u, 0, 0.6, 0.9, 'rect').map(([a, v]) => [a, v]), off * 0.8); if (q) s += `<path d="${P2(q)}" fill="#8a5a30" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; } return s; } }), win(0, 5.3, 1.0, 1.2, { shape: 'rect', lit: false, depth: 0.4 })],
      left: [courses(92), win(-2, 1.6, 0.6, 0.8, { shape: 'rect' })], right: [courses(93)], back: [courses(94)] })], roof(-w, w, h, rise, 0, d, mats.slate));
    unit(b, [box(-0.13, 0.13, 7.0, 7.3, -1.7, 0.4, mats.timber, {})], [], { bias: -0.4, post: () => { const a = b.W([0, 7.0, -1.55]), lw = inkW(pxmAt(a)); return seg(lineW(a, b.W([0, 5.1, -1.55])), lw); } });
    unit(b, [box(-0.35, 0.35, 4.4, 5.1, -1.9, -1.2, mats.wood, {})], [], { bias: -0.45 });
    for (const [u, z, y] of [[w + 0.7, -0.6, 0], [w + 0.7, -1.6, 0], [w + 1.6, -1.1, 0]]) unit(b, [prismN(u, z, 0.42, 8, y, y + 0.95, mats.wood, () => [x => x.line(x.umin - 1, 0.2, x.umax + 1, 0.2, 0.01, x.lw * 1.4, '#2a2a30') + x.line(x.umin - 1, 0.75, x.umax + 1, 0.75, 0.01, x.lw * 1.4, '#2a2a30')], mats.wood)], []);
    sign(b, -w + 0.3, 3.4, 'barrel');
    pool(b, 0, -2, 2.8, 0.45);
    return { b, top: h + rise + 0.3, door: [0, -1.8] };
  };
  B.gate = (az, r) => {   // the gatehouse in the wall's line: two towers, the arch between, the portcullis up
    const b = Building(az, r, 101);
    const merl = (x0, x1, y, z0, z1, mat) => { const out = []; for (let x = x0 + 0.15; x < x1 - 0.5; x += 1.3) out.push(box(x, x + 0.7, y, y + 0.9, z0, z1, mat, {})); return out; };
    unit(b, [box(-4.6, 4.6, 0, 7.4, -0.3, 2.2, mats.stone3, { front: [courses(101), door(0, 3.6, 4.8, { leaves: 0, depth: 2.6, inner: (x, off) => { let s = ''; for (let k = -4; k <= 4; k++) s += x.line(k * 0.4, 3.0, k * 0.4, 4.8, -0.4, x.lw * 1.6, '#2a2a30'); return s + x.line(-1.8, 3.0, 1.8, 3.0, -0.4, x.lw * 2, '#2a2a30'); } }), banner(0, 7.0, 0.8, 1.7)] }), ...merl(-4.6, 4.6, 7.4, -0.3, 0.3, mats.stone3)], []);
    for (const s of [-1, 1]) unit(b, [box(s < 0 ? -6.8 : 4.6, s < 0 ? -4.6 : 6.8, 0, 9.4, -0.9, 2.6, mats.stone2, { front: [courses(102 + s), win(0, 5.5, 0.5, 1.2, { lit: s < 0 })], left: [courses(104)], right: [courses(105)] }), ...merl(s < 0 ? -6.8 : 4.6, s < 0 ? -4.6 : 6.8, 9.4, -0.9, -0.4, mats.stone2)], []);
    return { b, top: 10, door: [0, -1] };
  };
  B.well = (az, r) => {
    const b = Building(az, r, 111);
    unit(b, [prismN(0, 0.9, 0.85, 8, 0, 0.9, mats.stone, () => [courses(112, 0.3)], M('#14161c'))], []);
    unit(b, [box(-0.95, -0.8, 0, 2.3, 0.8, 1.0, mats.timber, {}), box(0.8, 0.95, 0, 2.3, 0.8, 1.0, mats.timber, {})], [slab([[-1.2, 2.2, 0.1], [0, 2.75, 0.1], [0, 2.75, 1.7], [-1.2, 2.2, 1.7]], mats.tile), slab([[1.2, 2.2, 1.7], [0, 2.75, 1.7], [0, 2.75, 0.1], [1.2, 2.2, 0.1]], mats.tile)], { bias: -0.1, post: () => { const a = b.W([-0.9, 1.9, 0.9]), lw = inkW(pxmAt(a)); return seg(lineW(a, b.W([0.9, 1.9, 0.9])), lw * 2) + seg(lineW(b.W([0, 1.9, 0.9]), b.W([0, 1.2, 0.9])), lw * 0.8); } });
    return { b };
  };
  B.memorial = (az, r) => {
    const b = Building(az, r, 121);
    unit(b, [box(-0.45, 0.45, 0, 1.5, 0, 0.25, M('#7a7e86'), { front: [x => x.line(0, 0.95, 0, 1.35, 0.01, x.lw * 1.4) + x.line(-0.15, 1.2, 0.15, 1.2, 0.01, x.lw * 1.4)] })], []);
    return { b };
  };

  return { B, ptW, toC, camW };
};
