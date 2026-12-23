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

const FOG = '#2a3048', STONE = '#5e6068', STONE2 = '#666870', STONE3 = '#5a5c62', PLASTER = '#a09888', WHITE = '#aea898', SLATE = '#3c4250', TILE = '#6a3e30',
  TIMBER = '#3a2a22', WOOD = '#4a3424', WARM = '#ffb860';

const CRE = require('./creatures');
module.exports = function Town3D(K, cam, EM) {
  const { f1, INK, mix, lin, rad } = K;
  const FL = cam.FL, NEAR = 0.3, T = cam.t || 0, LAMPS = cam.lamps || null, WARM_LIGHTS = cam.warm || [];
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
  const pxmAt = w => FL / Math.max(0.5, Math.hypot(w[0] - camW[0], w[1] - camW[1], w[2] - camW[2]));
  const inkW = pxm => Math.max(0.6, Math.min(2.6, pxm * 0.05));
  const ybox = q => { let a = 1e9, b = -1e9; for (const p of q) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } return [a, b]; };

  // ---- a house's own frame: at (az, r) round the yard, its front (local z = 0) facing the middle, local x to the right
  // a building's frame: its origin on the ring at (az, r), its front facing the yard's middle, turned by yaw degrees
  // (2026-12-05: the yard less of a perfect circle, so not every house squares up to the middle)
  function Building(az, r, seed, yaw = 0) {
    const a = az * D2R, f = a + yaw * D2R, O = [r * Math.sin(a), 0, r * Math.cos(a)], R = [Math.cos(f), 0, -Math.sin(f)], B = [Math.sin(f), 0, Math.cos(f)];
    return { az, r, yaw, O, rnd: rng(seed), units: [], W: p => [O[0] + R[0] * p[0] + B[0] * p[2], p[1], O[2] + R[2] * p[0] + B[2] * p[2]], Wd: v => [R[0] * v[0] + B[0] * v[2], v[1], R[2] * v[0] + B[2] * v[2]] };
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
  // the underside of a pyramid roof's overhang, from the wall top out to the eave, boarded, rafter feet showing, so the
  // roof sits on its walls instead of floating over a strip of sky (Cole, 2026-12-05). Only the sides whose wall faces
  // the camera are drawn: the far ones are behind the building. Same ngon as prismN/pyramidN.
  function soffit(b, cx, cz, rIn, rOut, n, y, col = '#2a1e16', rot = Math.PI / n) {
    const gi = ngon(cx, cz, rIn, n, rot), go = ngon(cx, cz, rOut, n, rot);
    unit(b, [], [], { c: [cx, y - 1, cz], bias: -0.008, post: () => { let s2 = ''; for (let k = 0; k < n; k++) { const k1 = (k + 1) % n, mx = (gi[k][0] + gi[k1][0]) / 2, mz = (gi[k][1] + gi[k1][1]) / 2, nn = b.Wd([mx - cx, 0, mz - cz]), mw = b.W([mx, y, mz]);
      if ((camW[0] - mw[0]) * nn[0] + (camW[2] - mw[2]) * nn[2] <= 0) continue;
      const q = projW([[gi[k][0], y, gi[k][1]], [gi[k1][0], y, gi[k1][1]], [go[k1][0], y, go[k1][1]], [go[k][0], y, go[k][1]]].map(b.W)); if (!q) continue; const pw = pxmAt(mw);
      s2 += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(inkW(pw))}"/>`;
      const m = Math.max(2, Math.round(Math.hypot(gi[k1][0] - gi[k][0], gi[k1][1] - gi[k][1]) / 0.45));
      for (let j = 1; j < m; j++) { const t = j / m, a = b.W([gi[k][0] + (gi[k1][0] - gi[k][0]) * t, y, gi[k][1] + (gi[k1][1] - gi[k][1]) * t]), c2 = b.W([go[k][0] + (go[k1][0] - go[k][0]) * t, y - 0.06, go[k][1] + (go[k1][1] - go[k][1]) * t]); s2 += seg(lineW(a, c2), Math.max(1.2, 0.06 * pw), '#4a3422'); }
      s2 += seg(lineW(b.W([go[k][0], y - 0.04, go[k][1]]), b.W([go[k1][0], y - 0.04, go[k1][1]])), Math.max(1.5, 0.09 * pw), '#3a2a1c');   // the fascia
      s2 += seg(lineW(b.W([gi[k][0], y, gi[k][1]]), b.W([gi[k1][0], y, gi[k1][1]])), Math.max(1.5, 0.12 * pw), '#05060a', 0.5); }   // shadow where it meets the wall
      return s2; } }); }
  function pyramidN(cx, cz, r, n, y0, rise, mat) {
    const g = ngon(cx, cz, r, n), apex = [cx, y0 + rise, cz];
    return solid(g.map((p, k) => { const q = g[(k + 1) % n]; return F([[p[0], y0, p[1]], [q[0], y0, q[1]], apex], mat, [roofLines]); }));
  }


  // ---- name boards (Cole, 2026-12-05: "the signs aren't very visible from this perspective"): a flat board on each
  // house's front, facing the yard, so it reads from the middle: dark oak in a lighter moulded frame, nailed at the
  // corners, the house's emblem in a roundel at its left and its name in gilt (IM Fell English SC, the game's own
  // small capitals, embedded in the picture). Board coordinates: u along the front, v up from the ground, z its face.
  let fontIn = false;
  const FONT_SC = (() => { try { return require('fs').readFileSync(require('path').join(__dirname, '../../assets/fonts/IMFeENsc28P.ttf')).toString('base64'); } catch (e) { return null; } })();
  const CROSS = `<path d="M-3 -16 H3 V-6 H12 V0 H3 V16 H-3 V0 H-12 V-6 H-3 Z" fill="#c8a050" stroke="${INK}" stroke-width="1.6"/>`;
  function boardFace(x, w, h, title, em) {
    if (x.pxm < 5) return '';
    if (!fontIn && FONT_SC) { fontIn = true; K.S.DEFS.push(`<style>@font-face{font-family:'FellSC';src:url(data:font/ttf;base64,${FONT_SC}) format('truetype');}</style>`); }
    const off = 0.003, p0 = x.P(-w / 2, h, off), pu = x.P(-w / 2 + 1, h, off), pv = x.P(-w / 2, h - 1, off); if (!p0 || !pu || !pv) return '';
    const M_ = `matrix(${(pu[0] - p0[0]).toFixed(3)} ${(pu[1] - p0[1]).toFixed(3)} ${(pv[0] - p0[0]).toFixed(3)} ${(pv[1] - p0[1]).toFixed(3)} ${f1(p0[0])} ${f1(p0[1])})`;
    const lw = Math.max(0.004, 1.1 / x.pxm), fr = 0.045, gilt = '#e2c27a';
    let g = `<rect x="${fr}" y="${fr}" width="${w - 2 * fr}" height="${h - 2 * fr}" fill="#1e140c" opacity="0.55" stroke="#8a6a40" stroke-width="${(lw * 2.2).toFixed(4)}"/>`;
    g += `<rect x="${fr * 1.8}" y="${fr * 1.8}" width="${w - 3.6 * fr}" height="${h - 3.6 * fr}" fill="none" stroke="${INK}" stroke-width="${lw.toFixed(4)}" opacity="0.8"/>`;
    for (const [cx_, cy_] of [[fr, fr], [w - fr, fr], [fr, h - fr], [w - fr, h - fr]]) g += `<circle cx="${cx_}" cy="${cy_}" r="${(h * 0.035).toFixed(4)}" fill="#5a5a60" stroke="${INK}" stroke-width="${(lw * 0.7).toFixed(4)}"/>`;
    const rr = h * 0.33, ex = fr * 2.4 + rr;
    g += `<circle cx="${ex.toFixed(3)}" cy="${(h / 2).toFixed(3)}" r="${rr.toFixed(3)}" fill="#4a3220" stroke="${gilt}" stroke-width="${(lw * 1.8).toFixed(4)}"/>`;
    const sym = em === 'cross' ? CROSS : (EM && EM[em]) || ''; if (sym) g += `<g transform="translate(${ex.toFixed(3)} ${(h / 2).toFixed(3)}) scale(${(rr * 1.45 / 40).toFixed(5)})">${sym}</g>`;
    const tx = ex + rr + fr * 1.6, tw = w - tx - fr * 2.6;
    if (x.pxm > 9) g += `<text x="${tx.toFixed(3)}" y="${(h * 0.7).toFixed(3)}" textLength="${tw.toFixed(3)}" lengthAdjust="spacingAndGlyphs" font-family="FellSC, serif" font-size="${(h * 0.56).toFixed(3)}" fill="${gilt}" stroke="#140c06" stroke-width="${(lw * 1.6).toFixed(4)}" paint-order="stroke">${title}</text>`;
    return `<g transform="${M_}">${g}</g>`;
  }
  function nameBoard(b, u0, v0, w, h, z, title, em) {
    const f = box(u0 - w / 2, u0 + w / 2, v0, v0 + h, z - 0.07, z, M('#3e2c1c'), { front: [x => boardFace(x, w, h, title, em)] });
    unit(b, [f], [], { c: [u0, v0 + h / 2, z - 0.1], bias: -0.4 });
  }

  // bare oak (2026-12-22): grain running the length of the piece, a drying shake, a knot the grain bends round, the arris
  // rubbed pale along its lit edge. Every timber or plank face that carries no drawing of its own gets it.
  function woodFace(x) {
    if (x.pxm < 9) return ''; const W_ = x.umax - x.umin, H_ = x.vmax, along = W_ >= H_, L = along ? W_ : H_, T_ = along ? H_ : W_, r = rng((x.seed || 5) * 31 + 7); let s = '';
    const pt = (a, b) => along ? x.P(x.umin + a, b, 0.003) : x.P(x.umin + b, a, 0.003), n = Math.max(2, Math.min(9, Math.round(T_ / 0.035))), kn = r() < 0.6 ? [L * (0.2 + r() * 0.6), T_ * (0.3 + r() * 0.4)] : null;
    for (let i = 0; i < n; i++) { const b0 = T_ * (i + 0.5 + (r() - 0.5) * 0.5) / n, a0 = r() * L * 0.3, a1 = L * (0.55 + r() * 0.45), m = Math.max(3, Math.min(12, Math.round((a1 - a0) / 0.14))); let d = '';
      for (let j = 0; j <= m; j++) { const a = a0 + (a1 - a0) * j / m; let b = b0 + Math.sin(a * 5 + i) * T_ * 0.02; if (kn) { const dd = (a - kn[0]) / 0.09, e = b - kn[1]; b += Math.sign(e || 1) * Math.exp(-dd * dd) * Math.max(0, 0.035 - Math.abs(e) * 0.4); } const p = pt(a, Math.max(0.003, Math.min(T_ - 0.003, b))); if (p) d += (d ? ' L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }
      if (d.includes('L')) s += `<path d="${d}" fill="none" stroke="${i % 3 ? mix(x.col, '#050304', 0.6) : mix(x.col, '#c8a878', 0.3)}" stroke-width="${f1(x.lw * (i === 1 ? 0.8 : 0.4))}" opacity="${i === 1 ? 0.85 : 0.55}"/>`; }
    if (kn && x.pxm > 20) { const p = pt(...kn); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((along ? 0.022 : 0.013) * x.pxm)}" ry="${f1((along ? 0.013 : 0.022) * x.pxm)}" fill="${mix(x.col, '#050304', 0.65)}"/>`; }
    const e0 = pt(0.01, T_ - 0.006), e1 = pt(L - 0.01, T_ - 0.006); if (e0 && e1) s += seg([e0, e1], x.lw * 0.6, mix(x.col, '#e8cfa4', 0.35), 0.6);
    return s; }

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
    const nW = b.Wd(f.n);
    let lit = Math.max(0, dot(nW, MOON)) * (under ? 0 : 1);
    if (LAMPS) { const cc = avg(wp); lit = 0; for (const L of LAMPS) { const d = sub(L.p, cc), dd = Math.hypot(...d); lit += Math.max(0, dot(nW, mul(d, 1 / dd))) * L.k / (1 + dd * dd * 0.11); } lit = Math.min(1, lit) * (under ? 0.3 : 1); }
    const roofy = f.mat.roof, cW = avg(wp), dist = Math.hypot(cW[0] - camW[0], cW[1] - camW[1], cW[2] - camW[2]);
    let col = f.mat.emit ? f.mat.c : LAMPS ? mix(mix(f.mat.c, '#140c0a', 0.66 - 0.56 * lit), '#ffb060', 0.16 * lit) : mix(f.mat.c, '#0a0e1c', roofy ? 0.42 - 0.3 * lit : 0.5 - 0.4 * lit);
    if (under) col = mix(f.mat.c, '#05060a', 0.72);
    if (!f.mat.emit) col = mix(col, FOG, Math.max(0, Math.min(0.4, (dist - 22) / 80)));   // the Grey's haze with distance
    const [ya, yb] = ybox(q);
    let s = `<path d="${P2(q)}" fill="${yb - ya > 2 ? lin(0, ya, 0, yb, [[0, mix(col, '#c8d0e8', 0.07)], [1, mix(col, '#05060a', roofy ? 0.12 : 0.32)]]) : col}"/>`;
    const anc = ptW(b.W(f.p[0])) || q[0], ax = Math.round(anc[0]), ay = Math.round(anc[1]), qa = P2(q.map(p => [p[0] - ax, p[1] - ay]));
    if (!under && f.mat.tex !== false) s += `<g transform="translate(${ax} ${ay})"><path d="${qa}" fill="url(#mottle)" opacity="0.5"/><path d="${qa}" fill="url(#speck)" opacity="0.3"/></g>`;
    const x = faceCtx(b, f, q);
    x.col = col; x.seed = Math.floor(Math.abs(cW[0] * 73.1 + cW[1] * 17.3 + cW[2] * 131.7)) + 1;
    const pre = [], post = [];
    if (!under && f.mat.plaster) pre.push(mottle, wash, stains);
    if (!under && (f.mat === mats.timber || f.mat === mats.wood) && !f.deco.length) pre.push(woodFace);
    const wall = !under && !roofy && Math.abs(f.n[1]) < 0.3 && !f.mat.emit && f.mat.tex !== false;
    if (wall) post.push(grime, eave, warmPools);
    if (wall && Math.min(...f.p.map(p => p[1])) < 0.05) post.push(LAMPS ? footIn : foot);
    const decos = under ? [] : [...pre, ...f.deco, ...post];
    if (decos.length && x.pxm > 3) {
      const id = K.id('fc');
      s += `<clipPath id="${id}"><path d="${P2(q)}"/></clipPath><g clip-path="url(#${id})">` + decos.map(d => d(x)).join('') + `</g>`;
    }
    if (!under && !f.mat.emit) s += `<g transform="translate(${ax} ${ay})"><path d="${qa}" fill="${K.S.hatchA(3)}" opacity="${lit < 0.15 ? 0.34 : 0.14}"/>${lit < 0.15 && !roofy ? `<path d="${qa}" fill="${K.S.hatchB(3)}" opacity="0.18"/>` : ''}</g>`;
    s += `<path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 1.5)}" stroke-linejoin="round"/>`;
    if (f.slabEdge !== false && roofy && !under) { const l = lineW(wp[0], wp[wp.length - 1]); s += seg(l, x.lw * 2.4, mix(f.mat.c, '#000', 0.5)); }
    return s;
  }
  // a unit: its solids drawn in order (each back-face culled), roof slabs seen from below drawn first, from above last
  function unit(b, parts, slabs = [], o = {}) {
    const pts = [...parts.flat(), ...slabs].flatMap(f => f.p);
    b.units.push({ parts, slabs, c: o.c || avg(pts), bias: o.bias || 0, draw: () => {
      const vis = f => dot(sub(camW, b.W(f.p[0])), b.Wd(f.n)) > 0;
      let s = o.pre ? o.pre() : '';
      for (const f of slabs) if (!vis(f)) s += drawFace(b, f, true);
      for (const so of parts) for (const f of so) if (vis(f)) s += drawFace(b, f, false);
      for (const f of slabs) if (vis(f)) s += drawFace(b, f, false);
      return s + (o.post ? o.post() : ''); } });
  }

  // ---- decorations, in a face's own (u along it, v up it, off out of it) metres
  const M = (c, extra = {}) => Object.assign({ c }, extra);
  const mats = { stone: M(STONE), stone2: M(STONE2), stone3: M(STONE3), plaster: M(PLASTER, { plaster: true }), white: M(WHITE, { plaster: true }), slate: M(SLATE, { roof: true }), tile: M(TILE, { roof: true }),
    timber: M(TIMBER), wood: M(WOOD), lamp: M('#ffd890', { emit: true, tex: false }), straw: M('#a8904a'), sack: M('#8a7a5a'), step: M('#8a8474'), iron: M('#2a2a30', { tex: false }), cloth: M('#7a2228', { tex: false }), green: M('#2a3a2a') };
  // ashlar, as in Cole's reference rooms (2026-12-05: nave, crypt_vault, throne...): dark mortar showing between, every
  // stone its own cel with its own tone and a touch of its own hue (grey-blue, brown, ochre), a lit top edge, the odd
  // chipped corner; courses of uneven height. Far away, fewer and bigger stones.
  // ---- stone (Cole, 2026-12-05: "all reads as the same homogenous stone"): each building is built of its own stone,
  // named on its Building (b.stone) or in the courses() call, and laid its own way. The face's lit colour (x.col) is
  // tinted per kind, so the moon, the lamps and the haze still shade it.
  //   grey    the old general walling (default)
  //   ashlar  pale dressed limestone in long even courses, fine joints (the church)
  //   sand    honey sandstone, dressed but weathered: bedding lines, eroded faces, rust streaks (the scriptorium)
  //   red     dark red sandstone, squared, a few pale replacement blocks (the sacristy)
  //   flint   knapped flints set in lime with bands of pale ashlar lacing every metre (the chapter house)
  //   rubble  random rubble: irregular stones of every size in thick mortar, pinned with chips (stores, the curtain wall)
  //   granite big dark grey blocks, speckled (the cellarium, the gate, the towers)
  // Every kind also gets damp and moss rising from the foot, rain streaks, and sometimes a patch of later repair in a
  // different stone.
  const STONES = {
    grey: { mul: [1, 1, 1], step: 0.42, w: [0.36, 0.95], tv: 0.42, hues: true },
    ashlar: { mul: [1.28, 1.22, 1.08], step: 0.36, w: [0.6, 1.2], tv: 0.2, even: true, gap: 0.6 },
    sand: { mul: [1.36, 1.12, 0.82], step: 0.32, w: [0.42, 1.05], tv: 0.3, bed: true, erode: true, rust: true },
    red: { mul: [1.24, 0.84, 0.74], step: 0.34, w: [0.45, 0.95], tv: 0.26, even: true, spot: '#b8a890' },
    flint: { mul: [1.15, 1.1, 1.0], flint: true },
    rubble: { mul: [1.08, 1.02, 0.94], rubble: true },
    granite: { mul: [0.9, 0.92, 0.98], step: 0.5, w: [0.7, 1.5], tv: 0.4, speck: true, hues: true },
  };
  const scl = (col, m) => { const n = parseInt(col.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, k) => Math.max(0, Math.min(255, Math.round(v * m[k])))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  function courses(seed, step0, kind0) {
    return x => {
      if (x.pxm < 5) return '';
      const K0 = STONES[kind0 || (x.b && x.b.stone) || 'grey'] || STONES.grey, far = x.pxm < 12; let s = '';
      const base = scl(x.col || STONE, K0.mul), step = step0 || K0.step || 0.42;
      const g = Math.max(0.016, 1.5 / x.pxm) * (K0.gap || 1);
      const rp = rng(seed * 17 + 3), patch = rp() < 0.55 && x.umax - x.umin > 2.5 ? { u0: x.umin + rp() * (x.umax - x.umin - 1.6), w: 0.9 + rp() * 1.4, v0: rp() * Math.max(0.5, x.vmax - 2), h: 0.8 + rp() * 1.6, c: rp() < 0.6 ? '#8a7a5e' : '#7a7a80' } : null;
      const inPatch = (u, v) => patch && u > patch.u0 && u < patch.u0 + patch.w && v > patch.v0 && v < patch.v0 + patch.h;
      // one stone, laid (2026-12-22, the redraw): its edge knocked about, never ruled; a worn lit arris along the top and
      // the left, a shadowed foot where it overhangs its joint, one broad cel of shade falling across it, tooling or pits on
      // its face, and now and then a spalled corner or a crack that runs through it
      const blockN = { k: 0 };
      const block = (pts, c, u, v, w, h) => {
        const rb = rng((seed * 7919 + (++blockN.k) * 104729) >>> 0), cx = u + w / 2, cy = v + h / 2;
        if (!far && pts.length < 9) { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(4, Math.max(1, Math.round(L / 0.16)));
            const cr = Math.min(0.03, Math.min(w, h) * 0.12); o.push([a[0] + Math.sign(cx - a[0]) * cr * rb(), a[1] + Math.sign(cy - a[1]) * cr * rb()]);
            for (let j = 1; j < n; j++) { const t = (j + (rb() - 0.5) * 0.5) / n, k = (rb() - 0.62) * 0.022; o.push([a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / (L || 1) * k, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / (L || 1) * k]); } } pts = o; }
        const q = x.proj(pts, 0.002); if (!q) return; const P = 'M' + q.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
        s += `<path d="${P}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.5)}" stroke-opacity="0.6"/>`;
        if (far) return;
        const ins = (t, off) => pts.map(([a, b]) => [cx + (a - cx) * t + off, cy + (b - cy) * t]);
        { const cut = 0.35 + rb() * 0.4, sl = (rb() - 0.5) * 0.3, lo = ins(0.96, 0), ql = x.proj(lo.map(([a, b]) => [a, Math.min(b, v + h * cut + (a - cx) * sl)]), 0.0022); if (ql) s += `<path d="${P2(ql)}" fill="${mix(c, '#07080e', 0.5)}" opacity="${f1(0.2 + rb() * 0.22)}"/>`; }   // its shaded lower part
        const up = pts.filter(p => p[1] > cy).sort((a, b) => a[0] - b[0]), dn = pts.filter(p => p[1] <= cy).sort((a, b) => a[0] - b[0]);
        const run = (ch, dy, col, wd, op, t0, t1) => { let d = ''; const n = ch.length; for (let i = Math.floor(n * t0); i < Math.ceil(n * t1); i++) { const p = x.P(ch[i][0] + Math.sign(cx - ch[i][0]) * 0.012, ch[i][1] + dy, 0.003); if (p) d += (d ? ' L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); } return d.includes('L') ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(wd)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>` : ''; };
        s += run(up, -Math.max(0.012, g * 0.7), mix(c, '#f4ecd8', 0.34), x.lw * 0.7, 0.7, rb() * 0.25, 0.75 + rb() * 0.25) + run(dn, Math.max(0.01, g * 0.6), mix(c, '#05060a', 0.62), x.lw * 0.9, 0.6, 0, 1);
        if (x.pxm > 26) { const k = rb();   // its face: drove-tooled, pitted, or left plain
          if (k < 0.3 && w > 0.3) { const n = Math.min(7, Math.floor(w / 0.09)), a0 = u + w * (0.12 + rb() * 0.2); for (let j = 0; j < n; j++) { const uu = a0 + j * 0.075; if (uu > u + w * 0.88) break; s += x.line(uu, v + h * (0.25 + rb() * 0.15), uu + 0.05, v + h * (0.6 + rb() * 0.22), 0.003, x.lw * 0.35, mix(c, '#05060a', 0.5), 0.4); } }
          else if (k < 0.62) { let d = ''; for (let j = 0, n = 2 + Math.floor(rb() * 5); j < n; j++) { const p = x.P(u + w * (0.15 + rb() * 0.7), v + h * (0.2 + rb() * 0.6), 0.003), r = Math.max(0.6, (0.006 + rb() * 0.012) * x.pxm); if (p) d += `M${f1(p[0] - r)} ${f1(p[1])} l${f1(r)} ${f1(-r * 0.7)} l${f1(r * 1.1)} ${f1(r * 0.5)} l${f1(-r * 0.8)} ${f1(r * 0.8)} Z`; } if (d) s += `<path d="${d}" fill="${mix(c, '#05060a', 0.6)}" opacity="0.6"/>`; }
          if (rb() < 0.09) { const sg = rb() < 0.5 ? -1 : 1, ex = sg < 0 ? u + g : u + w - g, ey = v + g, a = 0.05 + rb() * Math.min(0.12, w * 0.25), b = 0.04 + rb() * h * 0.3, qs = x.proj([[ex, ey], [ex - sg * a, ey], [ex - sg * a * 0.75, ey + b * 0.45], [ex - sg * a * 0.3, ey + b * 0.6], [ex, ey + b]], 0.0032); if (qs) s += `<path d="${P2(qs)}" fill="${mix(c, '#e8dcc0', 0.16)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.4)}" stroke-opacity="0.7"/>`; }   // a spalled corner, the fresh stone paler
          if (rb() < 0.07) { let d = '', px = u + w * (0.25 + rb() * 0.5); for (let j = 0; j <= 4; j++) { const p = x.P(px, v + h * (1 - j / 4), 0.0034); if (p) d += (d ? ' L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); px += (rb() - 0.5) * 0.09; } s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 0.55)}" opacity="0.75"/>`; } } };
      if (K0.flint) {   // lime bed, flints in it, ashlar lacing bands
        const mq = x.proj([[x.umin - 1, -0.5], [x.umax + 1, -0.5], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0); if (mq) s += `<path d="${P2(mq)}" fill="${mix(base, '#c8c0a8', 0.25)}"/>`;
        const r = rng(seed * 41 + 9);
        for (let v = 0; v < x.vmax; v += 1.0) {
          for (let vv = v; vv < Math.min(v + 0.72, x.vmax); vv += far ? 0.2 : 0.12) for (let u = x.umin + r() * 0.1; u < x.umax; u += (far ? 0.2 : 0.1) + r() * 0.06) {
            const R0 = (far ? 0.08 : 0.04) + r() * 0.025, pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; pts.push([u + Math.cos(a) * R0 * (0.8 + r() * 0.4), vv + 0.06 + Math.sin(a) * R0 * 0.8 * (0.8 + r() * 0.4)]); }
            const q = x.proj(pts, 0.002); if (q) s += `<path d="${P2(q)}" fill="${mix(scl(x.col || STONE, [0.55, 0.57, 0.62]), r() < 0.3 ? '#e8e4dc' : '#14161c', r() * 0.35)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.35)}" stroke-opacity="0.5"/>`; }
          // the lacing: two courses of pale squared stone
          for (let row = 0; row < 2; row++) { const vb = v + 0.72 + row * 0.14, rr = rng(seed * 7 + v * 13 + row); for (let u = x.umin - rr() * 0.4; u < x.umax;) { const w = 0.3 + rr() * 0.4; block([[u + g, vb + g], [u + w - g, vb + g], [u + w - g, vb + 0.14 - g], [u + g, vb + 0.14 - g]], mix(scl(x.col || STONE, [1.3, 1.24, 1.12]), '#05060a', rr() * 0.15), u, vb, w, 0.14); u += w; } }
        }
      } else if (K0.rubble) {   // irregular stones of every size, thick mortar, pinned with chips
        const mq = x.proj([[x.umin - 1, -0.5], [x.umax + 1, -0.5], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0); if (mq) s += `<path d="${P2(mq)}" fill="${mix(base, '#3a3830', 0.35)}"/>`;
        for (let v = 0, k = 0; v < x.vmax; k++) { const rr = rng(seed * 131 + k * 7 + 1), h = (far ? 0.5 : 0.22) + rr() * (far ? 0.3 : 0.2);
          for (let u = x.umin - rr() * 0.5; u < x.umax;) { const big = rr() < 0.12, w = ((far ? 0.6 : 0.18) + rr() * (far ? 0.8 : 0.6)) * (big ? 1.7 : 1), hh = h * (big ? 1.5 : 0.55 + rr() * 0.45), dv = (h - hh) * rr() * (big ? 0 : 1) - (big ? h * 0.25 : 0), n = 5 + Math.floor(rr() * 3), cx = u + w / 2, cy = v + dv + hh / 2, pts = [], a0 = rr() * 6;
            for (let j = 0; j < n; j++) { const a = a0 + j / n * Math.PI * 2 + (rr() - 0.5) * 0.5, rad2 = 0.7 + rr() * 0.36, sq = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); pts.push([cx + Math.cos(a) / sq * (w / 2 - g * 1.5) * rad2, cy + Math.sin(a) / sq * (hh / 2 - g * 1.5) * rad2]); }
            const t = (rr() - 0.5) * 0.6, hue = rr(); let c = mix(inPatch(cx, cy) ? scl(x.col || STONE, [1.25, 1.1, 0.9]) : base, t < 0 ? '#05060a' : '#e8ecf4', Math.abs(t));
            c = hue < 0.3 ? mix(c, '#7a6040', 0.3) : hue < 0.45 ? mix(c, '#3e5070', 0.18) : hue < 0.55 ? mix(c, '#5a4a3a', 0.3) : c;
            block(pts, c, u, v + dv, w, hh);
            if (!far && rr() < 0.35) { const p = x.P(u + w + 0.01, v + dv + hh * rr(), 0.003); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.8, 0.025 * x.pxm))}" fill="${mix(base, '#14161c', 0.4)}"/>`; }
            u += w; }
          v += h; }
      } else {   // coursed and squared: ashlar, sandstone, red, granite, grey
        const mq = x.proj([[x.umin - 1, -0.5], [x.umax + 1, -0.5], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0);
        if (mq) s += `<path d="${P2(mq)}" fill="${mix(base, '#05060a', 0.5)}"/>`;
        const st = far ? step * 1.5 : step;
        for (let v = 0, k = 0; v < x.vmax; k++) {
          const rr = rng(seed * 131 + k * 7 + 1), h = K0.even ? st : st * (0.75 + rr() * 0.5);
          for (let u = x.umin - rr() * 0.6; u < x.umax;) {
            const w = (far ? 0.8 : K0.w[0]) + rr() * (far ? 1.0 : K0.w[1] - K0.w[0] + 0.0), tr = rr(), t = tr < 0.08 ? 0.3 + rr() * 0.12 : tr > 0.9 ? (K0.hues ? -0.32 : -0.2) : (rr() - 0.5) * K0.tv, hue = rr(), chip = rr(), j = () => (rr() - 0.5) * (K0.even ? 0.012 : 0.04);
            const pts = [[u + g + j(), v + g + j()], [u + w - g + j(), v + g + j()], [u + w - g + j(), v + h - g + j()], [u + g + j(), v + h - g + j()]];
            if (chip < 0.14) pts.splice(3, 1, [u + g + 0.1, v + h - g], [u + g, v + h - g - 0.1]);
            const pb = inPatch(u + w / 2, v + h / 2);
            let c = mix(pb ? mix(base, patch.c, 0.28) : base, t < 0 ? '#05060a' : '#e8ecf4', Math.abs(t));
            if (K0.hues) c = hue < 0.28 ? mix(c, '#7a6040', 0.3) : hue < 0.52 ? mix(c, '#3e5070', 0.16) : hue < 0.64 ? mix(c, '#8a7848', 0.28) : hue < 0.7 ? mix(c, '#4a5a40', 0.2) : c;
            else if (K0.spot && hue < 0.06) c = mix(scl(x.col || STONE, [1.4, 1.35, 1.25]), '#05060a', 0.1);   // a pale replacement block
            else if (hue < 0.2) c = mix(c, '#4a3a2a', 0.18);
            block(pts, c, u, v, w, h);
            if (!far) {
              if (K0.bed && rr() < 0.6) for (let b2 = 1; b2 < 3; b2++) s += x.line(u + g * 3, v + h * b2 / 3 + (rr() - 0.5) * 0.03, u + w - g * 3, v + h * b2 / 3 + (rr() - 0.5) * 0.03, 0.003, x.lw * 0.35, mix(c, '#2a1a10', 0.4), 0.45);
              if (K0.erode && rr() < 0.12) { const q = x.proj([[u + w * 0.2, v + h * 0.25], [u + w * 0.8, v + h * 0.3], [u + w * 0.7, v + h * 0.7], [u + w * 0.25, v + h * 0.65]], 0.003); if (q) s += `<path d="${P2(q)}" fill="${mix(c, '#14100c', 0.35)}" opacity="0.7"/>`; }
              if (K0.speck) { const r3 = rng(Math.round(u * 97 + v * 31 + seed)); for (let m = 0; m < 5; m++) { const p = x.P(u + w * r3(), v + h * r3(), 0.003); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.5, 0.012 * x.pxm))}" fill="${r3() < 0.5 ? '#14161c' : '#c8ccd4'}" opacity="0.5"/>`; } }
            }
            u += w;
          }
          v += h;
        }
      }
      if (!far) {
        // damp and moss rising from the foot, rain streaks down from the top, rust bleeding from the sandstone
        const dq = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, 0.9], [x.umin, 0.9]], 0.004); if (dq) { const [a2, b2] = ybox(dq); s += `<path d="${P2(dq)}" fill="${lin(0, b2, 0, a2, [[0, '#1a2414', 0.5], [1, '#1a2414', 0]])}"/>`; }
        const rm = rng(seed * 3 + 77); for (let k = 0; k < Math.round((x.umax - x.umin) * 1.4); k++) { const u = x.umin + rm() * (x.umax - x.umin), v = rm() * 0.5, p = x.P(u, v, 0.004); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((0.08 + rm() * 0.15) * x.pxm)}" ry="${f1((0.04 + rm() * 0.06) * x.pxm)}" fill="${rm() < 0.5 ? '#3a5a2a' : '#2a3a1e'}" opacity="${f1(0.25 + rm() * 0.25)}"/>`; }
        for (let k = 0; k < Math.round((x.umax - x.umin) * 0.6); k++) { const u = x.umin + rm() * (x.umax - x.umin), v1 = x.vmax * (0.55 + rm() * 0.45), v0 = v1 - 0.8 - rm() * 2, q = x.proj([[u - 0.04, v0], [u + 0.04, v0], [u + 0.07, v1], [u - 0.07, v1]], 0.004);
          if (q) { const [a2, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a2, 0, b2, [[0, K0.rust ? '#5a2a10' : '#0a0c10', 0.3], [1, K0.rust ? '#5a2a10' : '#0a0c10', 0]])}"/>`; } }
      }
      return s;
    };
  }
  // roof courses: slates or tiles each its own cel, every row lapping the one below, dark where one has slipped,
  // moss creeping up from the eaves; far away just the rows
  function roofLines(x) {
    if (x.pxm < 5) return ''; const base = x.col || SLATE; let s = '';
    if (x.pxm < 10) { for (let v = 0.36; v < x.vmax + 0.36; v += 0.36) s += x.line(x.umin - 1, v, x.umax + 1, v, 0, x.lw * 0.5, INK, 0.45); }
    else {
      const mq = x.proj([[x.umin - 1, -0.5], [x.umax + 1, -0.5], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0);
      if (mq) s += `<path d="${P2(mq)}" fill="${mix(base, '#05060a', 0.55)}"/>`;
      const g = Math.max(0.012, 1.2 / x.pxm);
      for (let v = -0.1, k = 0; v < x.vmax + 0.36; v += 0.34, k++) { const r = rng((x.seed || 7) * 97 + k * 13 + 3);
        for (let u = x.umin - (k % 2) * 0.17 - 0.2; u < x.umax + 0.4; u += 0.34) { const rr = r(), tt = (r() - 0.5) * 0.32, lift = r();
          if (rr < 0.025) continue;   // slipped: the dark of the battens shows
          // each slate its own cut: the tail ragged, a corner gone, hung a little crooked; the lit edge of its thickness along
          // the tail and the shadow it throws on the row below (2026-12-22)
          const sk = (r() - 0.5) * 0.035, dp = (r() - 0.5) * 0.045, w = 0.34, ch = r(), tail = [[u + g, v - 0.05 + dp - sk], [u + w * 0.3, v - 0.055 + dp + (r() - 0.5) * 0.02], [u + w * 0.68, v - 0.05 + dp + (r() - 0.5) * 0.024], [u + w - g, v - 0.05 + dp + sk]];
          if (ch < 0.1) tail.splice(3, 1, [u + w - g - 0.07, v - 0.05 + dp], [u + w - g, v + 0.04 + dp]); else if (ch > 0.92) tail.splice(0, 1, [u + g, v + 0.05 + dp], [u + g + 0.08, v - 0.045 + dp]);
          const off = 0.004 + (lift < 0.1 ? 0.03 : 0), q = x.proj([...tail, [u + w - g, v + 0.36], [u + g, v + 0.36]], off), c = mix(rr > 0.93 ? mix(base, '#6a5a48', 0.4) : rr < 0.12 ? mix(base, '#5a6a58', 0.3) : base, tt < 0 ? '#05060a' : '#c8d0e0', Math.abs(tt));
          if (q) { const sh = x.proj(tail.map(([a, b]) => [a, b - 0.028]).concat(tail.slice().reverse()), 0.002); if (sh) s += `<path d="${P2(sh)}" fill="#05060a" opacity="0.6"/>`;
            s += `<path d="${P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.4)}" stroke-opacity="0.6"/>`;
            const tq = tail.map(([a, b]) => x.P(a, b + 0.012, off)); if (x.pxm > 16 && tq.every(Boolean)) s += `<path d="M${tq.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}" fill="none" stroke="${mix(c, '#dfe6f4', 0.38)}" stroke-width="${f1(x.lw * 0.55)}" opacity="0.7"/>`;
            if (x.pxm > 30 && lift > 0.55) { const a0 = u + w * (0.25 + r() * 0.3); s += x.line(a0, v + 0.02, a0 + 0.03, v + 0.2 + r() * 0.08, off, x.lw * 0.35, mix(c, '#05060a', 0.5), 0.5); } } } }
    }
    if (x.pxm > 7) { const r = rng((x.seed || 7) + 999); for (let i = 0; i < 7; i++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * Math.min(1.8, x.vmax * 0.45), rr = 0.25 + r() * 0.55;
      const q = x.proj(Array.from({ length: 11 }, (_, k) => { const a = k / 11 * Math.PI * 2; return [u + Math.cos(a) * rr * (0.7 + r() * 0.5), v + Math.sin(a) * rr * 0.5 * (0.7 + r() * 0.5)]; }), 0.02);
      if (q) s += `<path d="${P2(q)}" fill="${mix('#3a4a2e', '#5a6a3a', r())}" opacity="0.6"/>`; } }
    return s;
  }
  // plaster: never one even colour; broad soft patches of damp and limewash, darker and lighter
  function mottle(x) {
    if (x.pxm < 5) return ''; const r = rng((x.seed || 3) + 31); let s = '';
    for (let i = 0; i < 7; i++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, w = 0.6 + r() * 1.6, h = 0.4 + r() * 1.2, t = (r() - 0.5) * 0.18;
      const q = x.proj(Array.from({ length: 14 }, (_, k) => { const a = k / 14 * Math.PI * 2, j = 0.75 + r() * 0.35; return [u + Math.cos(a) * w * j, v + Math.sin(a) * h * j]; }), 0.003);
      if (q) s += `<path d="${P2(q)}" fill="${t < 0 ? '#2a2418' : '#e8e4d8'}" opacity="${f1(Math.abs(t) * 1.6 * 100) / 100}"/>`; }
    return s;
  }
  // limewash over limewash: crisp-edged flakes of the older ochre wash showing through the newer white, the newer
  // flaking off it, rain streaks run down from every sill and rail
  function wash(x) {
    if (x.pxm < 5) return ''; const r = rng((x.seed || 3) + 41); let s = '';
    const n = Math.min(60, Math.round((x.umax - x.umin) * x.vmax * 2.2));
    for (let i = 0; i < n; i++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, w = 0.06 + r() * 0.26, h = 0.04 + r() * 0.14, old = r() < 0.55;
      const sh = Array.from({ length: 6 }, (_, k) => { const a = k / 6 * Math.PI * 2 + r() * 0.5, j = 0.4 + r() * 0.75; return [u + Math.cos(a) * w * j, v + Math.sin(a) * h * j]; });
      const q = x.proj(sh, 0.002); if (!q) continue;
      s += `<path d="${P2(q)}" fill="${old ? '#8a7048' : '#e8e2d2'}" opacity="${f1((old ? 0.16 : 0.12) + r() * 0.1)}"/>`;
      if (!old && x.pxm > 14) { const lo = sh.filter(([, c]) => c < v); for (let k = 0; k < lo.length - 1; k++) s += x.line(lo[k][0], lo[k][1], lo[k + 1][0], lo[k + 1][1], 0.003, x.lw * 0.7, '#2a2216', 0.35); } }
    for (let i = 0; i < 7; i++) { const u = x.umin + r() * (x.umax - x.umin), v0 = 0.6 + r() * Math.max(0.3, x.vmax - 0.6), L = 0.5 + r() * 1.6, w = 0.03 + r() * 0.08;
      const q = x.proj([[u - w, v0], [u + w, v0], [u + w * 0.4, v0 - L], [u - w * 0.4, v0 - L]], 0.002), a = x.P(u, v0, 0), b2 = x.P(u, v0 - L, 0);
      if (q && a && b2) s += `<path d="${P2(q)}" fill="${lin(a[0], a[1], b2[0], b2[1], [[0, '#1e1a12', f1(0.25 + r() * 0.2)], [1, '#1e1a12', 0]])}"/>`; }
    return s;
  }
  // the light of a lantern or a doorway falling across a wall: a warm pool, strongest nearest the light
  function warmPools(x) {
    if (!WARM_LIGHTS.length || x.pxm < 4) return ''; let s = '';
    const nW = x.b.Wd(x.n), p0 = x.b.W(x.L(0, 0, 0));
    for (const L of WARM_LIGHTS) { const dn = dot(sub(L.p, p0), nW); if (dn <= 0.05 || dn > L.r) continue;
      const pp = sub(L.p, mul(nW, dn)), c = ptW(pp); if (!c) continue;
      const rw = L.r * (1 - dn / L.r * 0.5), rp = rw * pxmAt(pp), op = L.k * (1 - dn / L.r);
      s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rp)}" fill="${rad(c[0], c[1], rp, [[0, '#ffb060', f1(op * 100) / 100], [0.5, '#ff9a48', f1(op * 40) / 100], [1, '#ff9a48', 0]])}"/>`; }
    return s;
  }
  // the shadow under the eaves along the top of a wall
  function eave(x) {
    if (x.f.p.length !== 4 || x.pxm < 4) return ''; const a = x.P(0, x.vmax, 0), b = x.P(0, x.vmax - 0.9, 0), q = x.proj([[x.umin - 1, x.vmax - 0.9], [x.umax + 1, x.vmax - 0.9], [x.umax + 1, x.vmax + 0.2], [x.umin - 1, x.vmax + 0.2]], 0.01);
    return a && b && q ? `<path d="${P2(q)}" fill="${lin(a[0], a[1], b[0], b[1], [[0, '#05060a', 0.45], [1, '#05060a', 0]])}"/>` : '';
  }
  // damp and wear on plaster: blotches rising from the foot, a crack or two
  function stains(x) {
    if (x.pxm < 6) return ''; const r = rng((x.seed || 3) + 5); let s = '';
    for (let i = 0; i < 5; i++) { const u = x.umin + r() * (x.umax - x.umin), h = 0.4 + r() * 0.9, w = 0.5 + r() * 1.2;
      const q = x.proj([[u - w / 2, -0.1], [u + w / 2, -0.1], [u + w * 0.35, h * 0.7], [u + w * 0.1, h], [u - w * 0.2, h * 0.8], [u - w * 0.4, h * 0.5]], 0.005);
      const op = 0.12 + r() * 0.1; if (q) s += `<path d="${P2(q)}" fill="#3e3626" opacity="${f1(op)}"/>`; }
    // where the plaster has come away: the daub behind it, and in the worst places the wattle itself, hazel rods
    // woven through upright staves; the broken edge of the plaster lit along the bottom, shadowed along the top
    { const r = rng((x.seed || 3) + 6); const n = x.pxm > 8 && x.pxm < 160 ? (r() < 0.75 ? 1 : 0) + (r() < 0.35 ? 1 : 0) : 0;
      for (let i = 0; i < n; i++) { const u = x.umin + 0.6 + r() * (x.umax - x.umin - 1.2), v = 0.6 + r() * Math.max(0.3, x.vmax - 1.8), w = 0.28 + r() * 0.38, h = 0.2 + r() * 0.3;
        const sh = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2, j = 0.62 + r() * 0.5; return [u + Math.cos(a) * w * j, v + Math.sin(a) * h * j]; });
        const q = x.proj(sh, 0.003), qi = x.proj(sh.map(([a, c]) => [u + (a - u) * 0.72, v + (c - v) * 0.7]), -0.02); if (!q) continue;
        s += `<path d="${P2(q)}" fill="#4a3a28"/>`;
        if (qi && x.pxm > 18) { s += `<path d="${P2(qi)}" fill="#2a1e14"/>`; let wv = '';
          for (let su = u - w; su <= u + w; su += 0.13) wv += x.line(su, v - h, su + 0.01, v + h, -0.025, Math.max(1, 0.03 * x.pxm), '#3a2a18');
          for (let k = -3; k <= 3; k++) { const vv = v + k * 0.07; for (let su = u - w, m = 0; su < u + w; su += 0.13, m++) wv += x.line(su, vv + ((m + k) % 2 ? 0.012 : -0.012), su + 0.13, vv + ((m + k) % 2 ? -0.012 : 0.012), -0.022, Math.max(1, 0.034 * x.pxm), mix('#7a5a36', '#a88a5a', ((m * 7 + k * 3) % 5) / 5)); }
          const cid = 'sp' + Math.floor(r() * 1e9); s += `<clipPath id="${cid}"><path d="${P2(qi)}"/></clipPath><g clip-path="url(#${cid})">${wv}</g><path d="${P2(qi)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; }
        for (let k = 0; k < 6; k++) { const pu = u + (r() - 0.5) * w, pv = v + (r() - 0.5) * h; const pq = x.proj([[pu, pv], [pu + 0.03, pv + 0.01], [pu + 0.02, pv + 0.03]], -0.01); if (pq) s += `<path d="${P2(pq)}" fill="#6a5238"/>`; }
        const lo = sh.filter(([, c]) => c < v), hi = sh.filter(([, c]) => c >= v);
        for (let k = 0; k < lo.length - 1; k++) s += x.line(lo[k][0], lo[k][1], lo[k + 1][0], lo[k + 1][1], 0.006, x.lw * 1.2, '#e0d6c0', 0.55);
        for (let k = 0; k < hi.length - 1; k++) s += x.line(hi[k][0], hi[k][1], hi[k + 1][0], hi[k + 1][1], 0.006, x.lw * 1.6, '#14100c', 0.6);
        s += `<path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; } }
    { const r = rng((x.seed || 3) + 7); if (x.pxm > 14) for (let i = 0; i < 2; i++) { let u = x.umin + 0.5 + r() * (x.umax - x.umin - 1), v = 0.8 + r() * Math.max(0.5, x.vmax - 2);
      for (let k = 0; k < 4; k++) { const u2 = u + (r() - 0.5) * 0.3, v2 = v + 0.2 + r() * 0.25; s += x.line(u, v, u2, v2, 0.005, x.lw * 0.6, '#3a3226', 0.7); u = u2; v = v2; } } }
    return s;
  }
  // the foot of a wall: darker where it meets the ground
  function foot(x) { const a = x.P(0, 0, 0), b = x.P(0, 1.1, 0), q = x.proj([[x.umin - 1, -0.2], [x.umax + 1, -0.2], [x.umax + 1, 1.1], [x.umin - 1, 1.1]], 0.01);
    if (!a || !b || !q) return ''; let s = `<path d="${P2(q)}" fill="${lin(a[0], a[1], b[0], b[1], [[0, '#05060a', 0.5], [1, '#05060a', 0]])}"/>`;
    // mud splashed up the wall from the yard, a ragged tide line
    const r = rng((x.seed || 1) + 23), pts = [[x.umin - 1, -0.1]];
    for (let u = x.umin - 1; u <= x.umax + 1; u += 0.35) pts.push([u, 0.25 + r() * 0.45 + Math.sin(u * 1.7) * 0.08]);
    pts.push([x.umax + 1, -0.1]);
    const m = x.proj(pts, 0.012); if (m) s += `<path d="${P2(m)}" fill="#2a2216" opacity="0.55"/>`;
    { const r2 = rng((x.seed || 1) + 24); if (x.pxm > 14) for (let i = 0; i < 10; i++) { const uu = x.umin + r2() * (x.umax - x.umin), vv = 0.5 + r2() * 0.6, rr = 0.5 + r2(), p = x.P(uu, vv, 0.012); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.03 * x.pxm * rr)}" fill="#2a2216" opacity="0.6"/>`; } }
    return s; }
  function footIn(x) { const a = x.P(0, 0, 0), b = x.P(0, 0.9, 0), q = x.proj([[x.umin - 1, -0.2], [x.umax + 1, -0.2], [x.umax + 1, 0.9], [x.umin - 1, 0.9]], 0.01);
    return a && b && q ? `<path d="${P2(q)}" fill="${lin(a[0], a[1], b[0], b[1], [[0, '#05040a', 0.55], [1, '#05040a', 0]])}"/>` : ''; }
  // grime and decay on a wall: rain streaks down from the top, stones fallen out, cracks
  function grime(x) {   // rain streaks; putlog holes (outside only: indoors they read as dark squares); cracks
    if (x.pxm < 5) return ''; const r = rng((x.seed || 1) + 11); let s = '';
    for (let i = 0; i < 7; i++) { const u = x.umin + r() * (x.umax - x.umin), v1 = x.vmax - r() * 0.3, len = 0.8 + r() * 2.6, w = 0.12 + r() * 0.35;
      const a = x.P(u, v1, 0.006), b = x.P(u, v1 - len, 0.006), q = x.proj([[u - w, v1 + 0.5], [u + w, v1 + 0.5], [u + w * 0.4, v1 - len], [u - w * 0.4, v1 - len]], 0.006);
      if (a && b && q) s += `<path d="${P2(q)}" fill="${lin(a[0], a[1], b[0], b[1], [[0, '#14120e', 0.32], [1, '#14120e', 0]])}"/>`; }
    { const r = rng((x.seed || 1) + 12); if (!x.f.mat.plaster && x.pxm > 10 && !LAMPS) for (let i = 0; i < 2; i++) { if (r() < 0.4) continue; const u = x.umin + 0.4 + r() * (x.umax - x.umin - 0.8), v = 0.8 + r() * Math.min(1.8, Math.max(0.2, x.vmax - 2)),   // (low on the wall only: high up they landed on clocks and windows)
        w = 0.22 + r() * 0.25, h = 0.2 + r() * 0.12;
      const q = x.proj([[u, v], [u + w, v], [u + w, v + h], [u, v + h]], 0.004), q2 = x.proj([[u, v], [u + w, v], [u + w, v + h], [u, v + h]], -0.18);
      if (q && q2) s += `<path d="${P2(q)}" fill="#121216"/><path d="${P2(q2)}" fill="#2a2a30"/>` + x.line(u, v, u + w, v, 0.004, x.lw * 0.8, '#8a8e98', 0.5); } }
    { const r = rng((x.seed || 1) + 13); if (x.pxm > 9) for (let i = 0; i < 2; i++) { let u = x.umin + 0.3 + r() * (x.umax - x.umin - 0.6), v = Math.min(x.vmax * (0.4 + r() * 0.5), 5.5);
      for (let k = 0; k < 6; k++) { const u2 = u + (r() - 0.5) * 0.35, v2 = v - 0.15 - r() * 0.3; s += x.line(u, v, u2, v2, 0.005, x.lw * 0.7, '#121010', 0.75); u = u2; v = v2; } } }
    return s;
  }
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
    let s = lit ? halo(x, u, v0 + h / 2, Math.max(w, h) * 0.95, WARM, 0.38 * (0.97 + 0.03 * Math.sin(T * 1.7 + u * 7.1 + v0 * 3.3))) : '';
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

  // the smithy's forge through its mouth: a smoke-black room, the hearth at the back with its bed of coals white at the
  // heart, flames licking up under the hood, the light thrown up the back wall; the anvil between, rimmed by the fire;
  // tongs and hammers on the side wall; sparks
  const forgeInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), dep = -off;
    const hz = [[-1.75, 0], [0.05, 0], [0.05, 0.72], [-1.75, 0.72]], hb = x.proj(hz, off * 0.85);
    const gc = P(-0.85, 1.0, off * 0.95); if (gc) { const R = 1.8 * x.pxm; s += `<circle cx="${f1(gc[0])}" cy="${f1(gc[1])}" r="${f1(R)}" fill="${rad(gc[0], gc[1], R, [[0, '#ff9a40', 0.75], [0.35, '#c85a20', 0.35], [1, '#c85a20', 0]])}"/>`; }
    // the doorway's own depth: its sides going back into the room, the near one lit by the fire, the far one dark
    for (const [u, lit] of [[-2.1, 0.55], [0.9, 0.15]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.35), x.Wp(u, 1.45, off * 0.35), x.Wp(u, 1.45, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#3a2a22', '#ff8a40', lit * 0.4)], [1, mix('#2a1c14', '#ff9a50', lit)]])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; } }
    for (let k = 0; k < 6; k++) { const v = 0.35 + k * 0.42, l = x.proj([[-2.2, v], [1.6, v]], off * 0.99); if (l) s += `<path d="M${f1(l[0][0])} ${f1(l[0][1])} L${f1(l[1][0])} ${f1(l[1][1])}" stroke="#05030a" stroke-width="${f1(x.lw * 0.8)}" opacity="0.6"/>`; }
    const hood = x.proj([[-1.9, 1.55], [0.2, 1.55], [-0.35, 3.2], [-1.35, 3.2]], off * 0.9); if (hood) s += `<path d="${P2(hood)}" fill="#1e1612" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    const hl = x.proj([[-1.9, 1.55], [0.2, 1.55], [0.2, 1.68], [-1.9, 1.68]], off * 0.88); if (hl) s += `<path d="${P2(hl)}" fill="#c86a30" opacity="0.85"/>`;
    if (hb) { const [a, b2] = ybox(hb); s += `<path d="${P2(hb)}" fill="${lin(0, a, 0, b2, [[0, '#7a4a30'], [0.25, '#4a3228'], [1, '#2a1e18']])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; for (const v of [0.24, 0.48]) s += x.line(-1.75, v, 0.05, v, off * 0.85, x.lw * 0.7, '#140c08', 0.8); for (let k = 0; k < 5; k++) { const u0 = -1.6 + k * 0.4 + (k % 2) * 0.2; s += x.line(u0, 0.24 + (k % 2) * 0.24, u0, 0.48 + (k % 2) * 0.24, off * 0.85, x.lw * 0.6, '#140c08', 0.7); } s += x.line(-1.75, 0.72, 0.05, 0.72, off * 0.85, x.lw * 2.4, '#ffb060', 0.9); }
    const bed = x.proj([[-1.65, 0.72], [-0.05, 0.72], [-0.2, 0.92], [-1.5, 0.92]], off * 0.9); if (bed) { const [a, b2] = ybox(bed); s += `<path d="${P2(bed)}" fill="${lin(0, a, 0, b2, [[0, '#fff2b0'], [0.5, '#ffb040'], [1, '#c8401a']])}"/>`; }
    const r = rng(41); const tg = (b0, h, w, sw) => 'M' + [[-w, 0], [-w * 0.8, h * 0.3], [-w * 0.35 + sw * 0.3, h * 0.62], [sw, h], [w * 0.3 + sw * 0.5, h * 0.55], [w * 0.75, h * 0.25], [w, 0]].map(([a, c]) => f1(b0[0] + a) + ' ' + f1(b0[1] - c)).join(' L') + ' Z'; let fl = '';
    for (let k = 0; k < 9; k++) { const u = -1.5 + k * 0.17 + (r() - 0.5) * 0.06, b0 = P(u, 0.85, off * 0.92); if (!b0) continue; const h = (0.28 + r() * 0.3) * x.pxm, w = (0.1 + r() * 0.04) * x.pxm, sw = (r() - 0.5) * w * 1.4;
      fl += `<path d="${tg(b0, h, w, sw)}" fill="#d8501e" opacity="0.85"/><path d="${tg(b0, h * 0.72, w * 0.66, sw * 0.7)}" fill="#ff9a30"/><path d="${tg(b0, h * 0.42, w * 0.38, sw * 0.4)}" fill="#fff0b0"/>`; }
    s += fl;
    for (let k = 0; k < 14; k++) { const p = P(-1.3 + r() * 1.2, 1.2 + r() * 1.6, off * 0.9); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.6, 0.012 * x.pxm))}" fill="#ffe0a0"/>`; }
    // the anvil on its stump, dark against the fire, its near edges caught by it
    const an = x.proj([[-1.05, 0.55], [-0.45, 0.55], [-0.35, 0.72], [-0.1, 0.76], [-0.35, 0.84], [-1.15, 0.84], [-1.0, 0.72], [-0.92, 0.62]], off * 0.4), st = x.proj([[-0.95, 0], [-0.5, 0], [-0.55, 0.55], [-0.9, 0.55]], off * 0.4);
    if (st) s += `<path d="${P2(st)}" fill="#24180f" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    if (an) s += `<path d="${P2(an)}" fill="#1a1a20" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(-1.15, 0.84, -0.35, 0.84, off * 0.4, x.lw * 1.6, '#ff9a50', 0.9);
    // the floor in the fire's light; a slack tub at the hearth's foot, a poker in the coals
    { const g0 = P(-0.85, 0.02, off * 0.6); if (g0) { const R = 1.3 * x.pxm; s += `<ellipse cx="${f1(g0[0])}" cy="${f1(g0[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g0[0], g0[1], R, [[0, '#ff8a40', 0.35], [1, '#ff8a40', 0]])}"/>`; } }
    { const tb = x.proj([[-2.05, 0], [-1.6, 0], [-1.62, 0.55], [-2.03, 0.55]], off * 0.7); if (tb) s += `<path d="${P2(tb)}" fill="#2a1e16" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(-2.05, 0.15, -1.6, 0.15, off * 0.7, x.lw * 2, '#4a4a52') + x.line(-2.04, 0.45, -1.61, 0.45, off * 0.7, x.lw * 2, '#4a4a52') + x.line(-2.03, 0.55, -1.62, 0.55, off * 0.7, x.lw * 1.4, '#ff9a50', 0.7); }
    s += x.line(-0.3, 1.0, 0.5, 1.55, off * 0.9, Math.max(1, 0.025 * x.pxm), '#1a1a20') + x.line(-0.4, 0.98, -0.3, 1.0, off * 0.9, Math.max(1, 0.03 * x.pxm), '#ffb050');
    // horseshoes hung along a bar across the back wall, glinting in the fire; chains hanging from the rafter
    for (let k = 0; k < 8; k++) { const p = P(-1.9 + k * 0.32, 2.35 + (k % 2) * 0.04, off * 0.99); if (!p) continue; const r2 = 0.07 * x.pxm; s += `<path d="M${f1(p[0] - r2)} ${f1(p[1] + r2 * 0.7)} A${f1(r2)} ${f1(r2 * 1.1)} 0 1 1 ${f1(p[0] + r2)} ${f1(p[1] + r2 * 0.7)}" fill="none" stroke="#14100c" stroke-width="${f1(r2 * 0.55 + 1.4)}"/><path d="M${f1(p[0] - r2)} ${f1(p[1] + r2 * 0.7)} A${f1(r2)} ${f1(r2 * 1.1)} 0 1 1 ${f1(p[0] + r2)} ${f1(p[1] + r2 * 0.7)}" fill="none" stroke="${k % 3 ? '#4a3a34' : '#c87a40'}" stroke-width="${f1(r2 * 0.5)}"/>`; }
    s += x.line(-2.1, 2.48, 0.9, 2.48, off * 0.99, x.lw * 2.4, '#2a1e16');
    for (const [u, len] of [[0.55, 0.9], [-2.0, 0.6]]) { const a = P(u, 2.9, off * 0.8), b2 = P(u, 2.9 - len, off * 0.8); if (a && b2) { const n = Math.round(len * 12); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, w = 0.018 * x.pxm; s += `<ellipse cx="${f1(a[0] + (b2[0] - a[0]) * t)}" cy="${f1(a[1] + (b2[1] - a[1]) * t)}" rx="${f1(k % 2 ? w * 0.4 : w)}" ry="${f1(w * 1.6)}" fill="none" stroke="#1a1a20" stroke-width="${f1(Math.max(0.8, w * 0.5))}"/>`; } } }
    // a mail shirt on its stand at the right, catching the fire; bar stock in a barrel at the left
    { const ms = x.proj([[0.22, 1.5], [0.52, 1.5], [0.62, 1.36], [0.5, 1.3], [0.5, 0.85], [0.24, 0.85], [0.24, 1.3], [0.12, 1.36]], off * 0.8); if (ms) s += x.line(0.37, 0, 0.37, 0.85, off * 0.8, Math.max(1, 0.03 * x.pxm), '#2a1e16') + `<path d="${P2(ms)}" fill="#3a3c44" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(0.24, 1.42, 0.52, 1.4, off * 0.8, x.lw * 1.4, '#ff9a50', 0.6); }
    for (let k = 0; k < 6; k++) s += x.line(-1.95 + k * 0.05, 0.55, -2.0 + k * 0.06, 1.25 + (k % 3) * 0.1, off * 0.72, Math.max(1, 0.02 * x.pxm), '#1e1e24');
    // tongs and hammers hanging on the right
    for (let k = 0; k < 4; k++) { const u = 0.95 + k * 0.17, a = P(u, 2.25, off * 0.95), b2 = P(u + 0.02, 1.45 + (k % 2) * 0.15, off * 0.95); if (a && b2) s += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#2a2a30" stroke-width="${f1(Math.max(1, 0.03 * x.pxm))}"/>` + (k % 2 ? `<rect x="${f1(b2[0] - 0.05 * x.pxm)}" y="${f1(b2[1] - 0.02 * x.pxm)}" width="${f1(0.1 * x.pxm)}" height="${f1(0.05 * x.pxm)}" fill="#3a3a42"/>` : ''); }
    return s;
  };

  // the cellarium through its great doors: a store going back into the dark in layers at real depths: the doorway's
  // own sides, sacks and a crate just inside, a lantern on a post, casks lying in tiers on their racks at the back, a
  // ham and a string of onions from the beam, the lantern's light on the floor
  const cellarInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    const L = P(0.5, 2.2, off * 0.55); if (L) { const R = 2.2 * pm; s += `<circle cx="${f1(L[0])}" cy="${f1(L[1])}" r="${f1(R)}" fill="${rad(L[0], L[1], R, [[0, '#ffc070', 0.55], [0.4, '#c88040', 0.22], [1, '#c88040', 0]])}"/>`; }
    for (const [u, lit] of [[-1.4, 0.15], [1.4, 0.45]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.4), x.Wp(u, 3.0, off * 0.4), x.Wp(u, 3.0, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#2a2018', '#ffb060', lit * 0.35)], [1, mix('#3a2a1e', '#ffb060', lit * 0.5)]])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; } }
    // the back: two tiers of casks on their racks, ends to us, each its own size and stain, hoops dark, bungs
    const cask = (u, v, r, o, k) => { const c = P(u, v, o); if (!c) return ''; const R = r * pm, tone = ['#6a4a2e', '#5a3e26', '#7a5636', '#4e3622'][k % 4];
      let t = `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R)}" ry="${f1(R)}" fill="${tone}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      for (const kk of [0.82, 0.62]) t += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R * kk)}" ry="${f1(R * kk)}" fill="none" stroke="${kk > 0.7 ? '#2a2a30' : '#2a1a10'}" stroke-width="${f1(kk > 0.7 ? x.lw * 1.6 : x.lw * 0.6)}" opacity="0.8"/>`;
      for (let j = -2; j <= 2; j++) t += `<path d="M${f1(c[0] + j * R * 0.3)} ${f1(c[1] - R * 0.78)} L${f1(c[0] + j * R * 0.3)} ${f1(c[1] + R * 0.78)}" stroke="#1a100a" stroke-width="${f1(x.lw * 0.5)}" opacity="0.6"/>`;
      t += `<circle cx="${f1(c[0] + R * 0.2)}" cy="${f1(c[1] + R * 0.35)}" r="${f1(R * 0.09)}" fill="#1a100a"/><path d="M${f1(c[0] - R * 0.8)} ${f1(c[1] - R * 0.3)} A${f1(R)} ${f1(R)} 0 0 1 ${f1(c[0] - R * 0.1)} ${f1(c[1] - R * 0.98)}" fill="none" stroke="#ffd090" stroke-width="${f1(x.lw * 1.2)}" opacity="0.5"/>`;
      return t; };
    for (let row = 0; row < 2; row++) { const v = 0.42 + row * 0.82, o = off * (0.95 - row * 0.02); const rq = x.proj([[-1.8, v - 0.42], [1.8, v - 0.42], [1.8, v - 0.36], [-1.8, v - 0.36]], o); if (rq) s += `<path d="${P2(rq)}" fill="#2a1a10"/>`;
      for (let k = 0; k < 5; k++) s += cask(-1.4 + k * 0.72 + row * 0.36, v, 0.36, o, k + row * 2); }
    // the beam with its hooks: a ham, a string of onions, a lantern on its chain
    s += x.line(-1.8, 2.55, 1.8, 2.55, off * 0.6, Math.max(2, 0.12 * pm), '#2a1c12');
    { const h = P(-0.6, 2.5, off * 0.6), r2 = 0.12 * pm; if (h) s += `<path d="M${f1(h[0])} ${f1(h[1])} L${f1(h[0])} ${f1(h[1] + r2)} M${f1(h[0] - r2 * 0.8)} ${f1(h[1] + r2 * 1.2)} Q${f1(h[0] - r2 * 1.3)} ${f1(h[1] + r2 * 3.4)} ${f1(h[0])} ${f1(h[1] + r2 * 3.8)} Q${f1(h[0] + r2 * 1.3)} ${f1(h[1] + r2 * 3.4)} ${f1(h[0] + r2 * 0.8)} ${f1(h[1] + r2 * 1.2)} Z" fill="#6a2a1c" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
    for (let k = 0; k < 6; k++) { const p = P(0.15 + (k % 2) * 0.06, 2.4 - k * 0.11, off * 0.62); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.05 * pm)}" fill="${k % 2 ? '#b8783a' : '#c89048'}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; }
    if (L) { const w = 0.1 * pm; s += `<rect x="${f1(L[0] - w)}" y="${f1(L[1] - w * 1.3)}" width="${f1(w * 2)}" height="${f1(w * 2.6)}" fill="#ffd890" stroke="#2a2a30" stroke-width="${f1(x.lw * 1.6)}"/><path d="M${f1(L[0] - w * 1.2)} ${f1(L[1] - w * 1.3)} L${f1(L[0])} ${f1(L[1] - w * 2.2)} L${f1(L[0] + w * 1.2)} ${f1(L[1] - w * 1.3)} Z" fill="#2a2a30"/>` + x.line(0.5, 2.55, 0.5, 2.45, off * 0.6, x.lw * 1.4, '#2a2a30'); }
    // the floor in the lantern's light; just inside: a stack of sacks on the left, a crate and a small cask on the right
    { const g = P(0.3, 0.02, off * 0.5); if (g) { const R = 1.6 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g[0], g[1], R, [[0, '#ffb060', 0.3], [1, '#ffb060', 0]])}"/>`; } }
    const sackAt = (u, v, w, h, o, col) => { const c = P(u, v, o); if (!c) return ''; const W = w * pm, Hh = h * pm; return `<path d="M${f1(c[0] - W)} ${f1(c[1])} Q${f1(c[0] - W * 1.15)} ${f1(c[1] - Hh * 0.6)} ${f1(c[0] - W * 0.6)} ${f1(c[1] - Hh)} L${f1(c[0] + W * 0.6)} ${f1(c[1] - Hh * 1.02)} Q${f1(c[0] + W * 1.15)} ${f1(c[1] - Hh * 0.6)} ${f1(c[0] + W)} ${f1(c[1])} Z" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="M${f1(c[0] - W * 0.5)} ${f1(c[1] - Hh * 0.85)} Q${f1(c[0])} ${f1(c[1] - Hh * 0.5)} ${f1(c[0] + W * 0.3)} ${f1(c[1] - Hh * 0.1)}" fill="none" stroke="#2a2016" stroke-width="${f1(x.lw * 0.7)}" opacity="0.6"/>`; };
    s += sackAt(-1.05, 0, 0.32, 0.36, off * 0.3, '#8a7458') + sackAt(-0.7, 0, 0.3, 0.32, off * 0.3, '#9a8466') + sackAt(-0.9, 0.34, 0.28, 0.3, off * 0.3, '#7e6a50');
    { const cq = x.proj([[0.65, 0], [1.2, 0], [1.2, 0.5], [0.65, 0.5]], off * 0.25); if (cq) { s += `<path d="${P2(cq)}" fill="#6a4a2e" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/>`; for (const v of [0.17, 0.34]) s += x.line(0.65, v, 1.2, v, off * 0.25, x.lw * 0.8, '#2a1a10'); s += x.line(0.65, 0, 1.2, 0.5, off * 0.25, x.lw * 1.4, '#3a2414'); } }
    return s;
  };

  // the infirmarium through its door: the ward going away in layers: the reveal's sides, beds down both walls with
  // their blankets (a sleeper in some), the aisle, a lamp hung from a tie-beam, the little altar at the far end with its
  // two candles, the warm light along the floor
  const wardInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    for (const [u, lit] of [[-0.9, 0.4], [0.9, 0.15]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.3), x.Wp(u, 2.2, off * 0.3), x.Wp(u, 2.2, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#3a3228', '#ffc080', lit * 0.4)], [1, mix('#6a5e4e', '#ffc080', lit * 0.5)]])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; } }
    // the far end: the altar on its step, a cross over it, two candles
    const al = x.proj([[-0.5, 0], [0.5, 0], [0.5, 0.75], [-0.5, 0.75]], off * 0.98); if (al) s += `<path d="${P2(al)}" fill="#e8e0d0" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(-0.5, 0.6, 0.5, 0.6, off * 0.98, x.lw * 2, '#8a2a24');
    s += x.line(0, 1.2, 0, 2.0, off * 0.99, Math.max(1.5, 0.05 * pm), '#6a4a2e') + x.line(-0.25, 1.75, 0.25, 1.75, off * 0.99, Math.max(1.5, 0.05 * pm), '#6a4a2e');
    for (const u of [-0.38, 0.38]) { const c = P(u, 0.95, off * 0.97); if (c) { const R = 0.3 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.6], [1, '#ffd890', 0]])}"/>` + x.line(u, 0.75, u, 0.92, off * 0.97, Math.max(1, 0.03 * pm), '#f0e6d0'); } }
    // beds down both walls, nearest last; each a frame, a pale mattress, a coloured blanket, a pillow; sleepers in some
    for (let k = 4; k >= 0; k--) { const o = off * (0.3 + k * 0.15); for (const sd of [-1, 1]) { const u0 = sd * 2.4, hw = 1.0, hb = 0.42;
      const fr = x.proj([[u0 - hw, 0], [u0 + hw, 0], [u0 + hw, hb], [u0 - hw, hb]], o); if (!fr) continue;
      s += `<path d="${P2(fr)}" fill="#4a3424" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      const bl = x.proj([[u0 - hw - 0.02, hb - 0.1], [u0 + hw + 0.02, hb - 0.1], [u0 + hw, hb + 0.12], [u0 - hw, hb + 0.12]], o * 0.99), col = ['#7a3a2e', '#4a5a6a', '#8a7a5a', '#5a6a4a', '#6a4a5a'][(k * 2 + (sd > 0 ? 1 : 0)) % 5];
      if (bl) s += `<path d="${P2(bl)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`;
      if ((k + (sd > 0 ? 1 : 0)) % 2 === 0) { const hd = P(u0 - sd * 0.25, hb + 0.2, o * 0.99); if (hd) s += `<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1])}" rx="${f1(0.11 * pm * (1 - o / off * 0.5))}" ry="${f1(0.09 * pm * (1 - o / off * 0.5))}" fill="#c8a088" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; } } }
    // a lamp from the beam halfway down, its light on the floor
    { const lp = P(0, 1.9, off * 0.5); if (lp) { const R = 1.4 * pm; s += `<circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="${f1(R)}" fill="${rad(lp[0], lp[1], R, [[0, '#ffc070', 0.45], [1, '#ffc070', 0]])}"/><rect x="${f1(lp[0] - 0.07 * pm)}" y="${f1(lp[1] - 0.09 * pm)}" width="${f1(0.14 * pm)}" height="${f1(0.18 * pm)}" fill="#ffe0a0" stroke="#2a2a30" stroke-width="${f1(x.lw * 1.4)}"/>` + x.line(0, 1.99, 0, 2.6, off * 0.5, x.lw, '#2a2a30'); } }
    return s;
  };

  // the sacristy through its door (interior_sacristy.js): the reveal's sides, the aumbry in the far wall standing open,
  // gilt in it, two candles on the credence below, the red of the sanctuary lamp, vestments hung down the left wall
  const sacInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    for (const [u, lit] of [[-0.55, 0.3], [0.55, 0.15]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.2), x.Wp(u, 2.3, off * 0.2), x.Wp(u, 2.3, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#4a3430', '#ffb060', lit)], [1, '#1a1210']])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; } }
    // the far wall, red stone warmed by the candles; the credence along it, its cloth; the aumbry over it, open, gilt within
    const bw = x.proj([[-2.1, 0], [2.1, 0], [2.1, 3.5], [-2.1, 3.5]], off * 0.995); if (bw) { const [a, b2] = ybox(bw); s += `<path d="${P2(bw)}" fill="${lin(0, a, 0, b2, [[0, '#3a2420'], [0.6, '#6a3a2a'], [1, '#2a1814']])}"/>`; }
    for (let v = 0.4; v < 3.4; v += 0.38) s += x.line(-2.1, v, 2.1, v, off * 0.994, Math.max(0.8, 0.02 * pm), '#1a0e0a', 0.6);
    const am = x.proj([[-0.7, 1.25], [0.7, 1.25], [0.7, 2.3], [-0.7, 2.3]], off * 0.99); if (am) s += `<path d="${P2(am)}" fill="#140a08" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    for (const [u, col] of [[-0.45, '#d8a840'], [-0.05, '#c89030'], [0.35, '#e8c060']]) { const q = x.proj([[u - 0.13, 1.3], [u + 0.13, 1.3], [u + 0.13, 1.62], [u, 1.78], [u - 0.13, 1.62]], off * 0.985); if (q) s += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; }
    const cr = x.proj([[-1.8, 0.95], [1.8, 0.95], [1.8, 1.05], [-1.8, 1.05]], off * 0.96), cl = x.proj([[-1.8, 0.55], [1.8, 0.55], [1.8, 0.95], [-1.8, 0.95]], off * 0.96);
    if (cl) s += `<path d="${P2(cl)}" fill="#8a2a22" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; if (cr) s += `<path d="${P2(cr)}" fill="#e0d8c8" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    for (const u of [-1.2, -0.2, 0.8, 1.5]) { const c = P(u, 1.3, off * 0.96); if (c) { const R = 0.45 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.85], [1, '#ffd890', 0]])}"/>` + x.line(u, 1.05, u, 1.27, off * 0.96, Math.max(1.2, 0.045 * pm), '#efe4c8'); } }
    // the sanctuary lamp, red, hung in the middle of the room
    { const c = P(0.1, 2.5, off * 0.6); if (c) { const R = 1.0 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ff3020', 0.45], [1, '#ff3020', 0]])}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(Math.max(1.4, 0.06 * pm))}" fill="#ff6040"/>` + x.line(0.1, 2.5, 0.1, 3.4, off * 0.6, 0.8, '#3a3a44'); } }
    // vestments hung down the side walls, nearer ones last
    for (let k = 3; k >= 0; k--) { const o = off * (0.3 + k * 0.14), col = ['#5a2a5a', '#8a2a22', '#2a5a3a', '#d8ccb0'][k]; for (const sd of [-1, 1]) { const u0 = sd * 1.7, q = x.proj([[u0 - 0.28, 0.5], [u0 + 0.28, 0.5], [u0 + 0.18, 1.75], [u0 - 0.18, 1.75]], o); if (q) s += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>` + x.line(u0, 0.55, u0, 1.7, o * 0.99, Math.max(1, 0.04 * pm), '#c8a040', 0.8); } }
    { const g = P(0, 0.02, off * 0.5); if (g) { const R = 1.4 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g[0], g[1], R, [[0, '#ffb060', 0.3], [1, '#ffb060', 0]])}"/>`; } }
    return s;
  };

  // the church through its west doors (interior_church.js): the reveal, then the nave going away in layers: the piers
  // either side, candles burning at every one, the corona over the middle, and at the far end the screen of doors in
  // two tiers, each lit by its own world, the great east window over them
  const churchInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    for (const [u, lit] of [[-1.3, 0.4], [1.3, 0.2]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.06), x.Wp(u, 3.6, off * 0.06), x.Wp(u, 3.6, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#6a6458', '#ffb060', lit)], [1, '#2a2620']])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; } }
    const ew = x.proj([[-5.6, 0], [5.6, 0], [5.6, 9], [-5.6, 9]], off * 0.99); if (ew) { const [a, b2] = ybox(ew); s += `<path d="${P2(ew)}" fill="${lin(0, a, 0, b2, [[0, '#2a2a34'], [0.5, '#5a5040'], [1, '#3a3428']])}"/>`; }
    const gw = x.proj([[-1.7, 6.0], [1.7, 6.0], [1.7, 9.5], [0, 11.4], [-1.7, 9.5]], off * 0.985); if (gw) s += `<path d="${P2(gw)}" fill="#4a5a80" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    const gal = x.proj([[-5.6, 3.2], [5.6, 3.2], [5.6, 3.55], [-5.6, 3.55]], off * 0.95); if (gal) s += `<path d="${P2(gal)}" fill="#a89c84" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`;
    const cols = ['#4a7a8a', '#9ab8d8', '#e08a3a', '#d8c890', '#c8b040', '#8a5ad8', '#e8d8a8', '#c8e0f0', '#6a8a5a', '#f0f0f8', '#7a8aa0', '#d8a830', '#a890e8', '#7aa040', '#c88ab8'];
    for (let k = 0; k < 8; k++) { const u = -4.95 + k * (9.9 / 7), q = x.proj([[u - 0.45, 0], [u + 0.45, 0], [u + 0.45, 2.3], [u, 2.7], [u - 0.45, 2.3]], off * 0.98); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix(cols[k], '#000', 0.5)], [1, cols[k]]])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}" opacity="0.7"/>`; } }
    for (let k = 0; k < 7; k++) { const u = -4.5 + k * 1.5, q = x.proj([[u - 0.45, 3.6], [u + 0.45, 3.6], [u + 0.45, 5.7], [u, 6.0], [u - 0.45, 5.7]], off * 0.98); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix(cols[8 + k], '#000', 0.5)], [1, cols[8 + k]]])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}" opacity="0.7"/>`; } }
    for (const k of [0.25, 0.5, 0.75]) for (const sg of [-1, 1]) { const o = off * k, pq = x.proj([[sg * 3.2 - 0.3, 0], [sg * 3.2 + 0.3, 0], [sg * 3.2 + 0.3, 9], [sg * 3.2 - 0.3, 9]], o); if (pq) { const [a, b2] = ybox(pq); s += `<path d="${P2(pq)}" fill="${lin(0, a, 0, b2, [[0, '#5a5448'], [1, '#1e1c18']])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
      const c = P(sg * 2.9, 1.2, o); if (c) { const R = 0.5 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.55], [1, '#ffd890', 0]])}"/>`; } }
    { const c = P(0, 4.5, off * 0.5); if (c) { const R = 2.4 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffc070', 0.35], [1, '#ffc070', 0]])}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.9 * pm)}" ry="${f1(0.15 * pm)}" fill="none" stroke="#1e1e24" stroke-width="${f1(Math.max(1.2, 0.05 * pm))}"/>`; } }
    { const g = P(0, 0.02, off * 0.4); if (g) { const R = 2.6 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.25)}" fill="${rad(g[0], g[1], R, [[0, '#ffb060', 0.35], [1, '#ffb060', 0]])}"/>`; } }
    return s;
  };

  // the chapter house through its porch door (interior_chapter.js): the porch's own sides, then the octagon beyond: the
  // central column with its hoop of candles, the Prior's seat under the far window, the stone bench round the walls
  const chapInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    for (const [u, lit] of [[-0.6, 0.3], [0.6, 0.15]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.22), x.Wp(u, 2.6, off * 0.22), x.Wp(u, 2.6, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#5a5448', '#ffb060', lit)], [1, '#1a1612']])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; } }
    const bw = x.proj([[-3, 0], [3, 0], [3, 4.5], [-3, 4.5]], off * 0.99); if (bw) { const [a, b2] = ybox(bw); s += `<path d="${P2(bw)}" fill="${lin(0, a, 0, b2, [[0, '#2a2a30'], [0.6, '#4a4438'], [1, '#2a2620']])}"/>`; }
    const wq = x.proj([[-0.5, 1.6], [0.5, 1.6], [0.5, 3.6], [0, 4.1], [-0.5, 3.6]], off * 0.985); if (wq) s += `<path d="${P2(wq)}" fill="#4a5a7a" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    const ch = x.proj([[-0.45, 0], [0.45, 0], [0.45, 1.6], [-0.45, 1.6]], off * 0.95); if (ch) s += `<path d="${P2(ch)}" fill="#5a2a22" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    const bn = x.proj([[-3, 0.45], [3, 0.45], [3, 0.6], [-3, 0.6]], off * 0.97); if (bn) s += `<path d="${P2(bn)}" fill="#8a8270" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`;
    const co = x.proj([[0.55, 0], [0.95, 0], [0.95, 4.4], [0.55, 4.4]], off * 0.5); if (co) { const [a, b2] = ybox(co); s += `<path d="${P2(co)}" fill="${lin(0, a, 0, b2, [[0, '#6a6458'], [1, '#3a362e']])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
    for (let k = 0; k < 7; k++) { const c = P(0.75 + Math.cos(k) * 0.55, 2.3, off * (0.5 + Math.sin(k) * 0.05)); if (c) { const R = 0.3 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.6], [1, '#ffd890', 0]])}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(Math.max(1, 0.03 * pm))}" fill="#fff0c0"/>`; } }
    { const g = P(0.6, 0.02, off * 0.5); if (g) { const R = 1.8 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g[0], g[1], R, [[0, '#ffb060', 0.3], [1, '#ffb060', 0]])}"/>`; } }
    return s;
  };

  // the scriptorium through its door (interior_scriptorium.js): the tall hall going back in layers: the reveal's sides,
  // the book presses filling the far wall, shelves of spines and the ladder against them, a candle burning at each carrel
  // down both sides, the iron corona hung in the middle, the floor lit under it
  const scriptInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm;
    for (const [u, lit] of [[-0.55, 0.35], [0.55, 0.15]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.25), x.Wp(u, 2.3, off * 0.25), x.Wp(u, 2.3, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#4a443a', '#ffb060', lit)], [1, '#1a1612']])}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; } }
    // the far wall: the presses, their open doors, shelves of spines in many colours
    const pr = x.proj([[-3, 0], [3, 0], [3, 4.2], [-3, 4.2]], off * 0.99); if (pr) s += `<path d="${P2(pr)}" fill="#3a2818" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    { const r = rng(71); for (let row = 0; row < 7; row++) { const v0 = 0.35 + row * 0.55; s += x.line(-3, v0, 3, v0, off * 0.985, Math.max(1, 0.05 * pm), '#24160c');
      for (let u = -2.9; u < 2.9;) { const bw = 0.05 + r() * 0.06, bh = 0.3 + r() * 0.17, q = x.proj([[u, v0 + 0.03], [u + bw, v0 + 0.03], [u + bw, v0 + 0.03 + bh], [u, v0 + 0.03 + bh]], off * 0.983);
        if (q && r() > 0.08) s += `<path d="${P2(q)}" fill="${['#6a2a22', '#3a4a2a', '#5a4a2a', '#2a3a4a', '#7a5a2a', '#4a2a3a', '#8a7a5a'][Math.floor(r() * 7)]}"/>`; u += bw + 0.005; } } }
    for (const u of [-2.0, -1.0, 0, 1.0, 2.0]) s += x.line(u, 0, u, 4.2, off * 0.98, Math.max(1, 0.06 * pm), '#24160c');
    s += x.line(-1.3, 0, -0.9, 3.4, off * 0.9, Math.max(1, 0.05 * pm), '#5a3e26') + x.line(-0.9, 0, -0.5, 3.4, off * 0.9, Math.max(1, 0.05 * pm), '#5a3e26');
    for (let k = 0; k < 7; k++) s += x.line(-1.25 + k * 0.057, 0.4 + k * 0.45, -0.85 + k * 0.057, 0.4 + k * 0.45, off * 0.9, Math.max(1, 0.03 * pm), '#5a3e26');
    // the carrels' candles down both walls, nearest last; each a little pool of light on a slanted desk
    for (let k = 2; k >= 0; k--) { const o = off * (0.3 + k * 0.25); for (const sd of [-1, 1]) { const u0 = sd * 2.4, dq = x.proj([[u0 - 0.5, 0.85], [u0 + 0.5, 0.85], [u0 + 0.5, 1.15], [u0 - 0.5, 1.15]], o); if (!dq) continue;
      s += `<path d="${P2(dq)}" fill="#4a3424" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; const c = P(u0 - sd * 0.3, 1.3, o); if (c) { const R = 0.6 * pm * (1 - k * 0.2); s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.55], [1, '#ffd890', 0]])}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(Math.max(1, 0.03 * pm))}" fill="#fff0c0"/>`; } } }
    // the corona overhead: an iron ring of candles on chains
    { const c = P(0, 2.6, off * 0.5); if (c) { const R = 1.6 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffc070', 0.4], [1, '#ffc070', 0]])}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.5 * pm)}" ry="${f1(0.1 * pm)}" fill="none" stroke="#1e1e24" stroke-width="${f1(Math.max(1.2, 0.04 * pm))}"/>`;
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, px = c[0] + Math.cos(a) * 0.5 * pm, py = c[1] + Math.sin(a) * 0.1 * pm; s += `<circle cx="${f1(px)}" cy="${f1(py - 0.06 * pm)}" r="${f1(Math.max(1, 0.025 * pm))}" fill="#fff0c0"/>`; } } }
    { const g = P(0, 0.02, off * 0.55); if (g) { const R = 1.6 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g[0], g[1], R, [[0, '#ffb060', 0.3], [1, '#ffb060', 0]])}"/>`; } }
    return s;
  };

  // the guesthouse through its door: the common room going back in layers: the reveal's sides, the beams of the
  // ceiling overhead receding, the long table's end with a bench and a traveller sitting at it, a candle, the hearth
  // glowing on the back wall, the fire's light on the floor
  const guestInside = (x, off) => {
    let s = ''; const P = (u, v, o) => x.P(u, v, o), pm = x.pxm, U = u => u - 1.0 + 1.0;   // u: the room's own x
    const hc = P(0.2, 0.7, off * 0.97); if (hc) { const R = 2.6 * pm; s += `<circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="${f1(R)}" fill="${rad(hc[0], hc[1], R, [[0, '#ff9a40', 0.6], [0.35, '#c86a30', 0.25], [1, '#c86a30', 0]])}"/>`; }
    for (const [u, lit] of [[-1.55, 0.2], [-0.45, 0.5]]) { const q = projW([x.Wp(u, 0, 0), x.Wp(u, 0, off * 0.12), x.Wp(u, 2.2, off * 0.12), x.Wp(u, 2.2, 0)]); if (q) { const [a, b2] = ybox(q); s += `<path d="${P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix('#3a3228', '#ffb060', lit * 0.4)], [1, mix('#4a4236', '#ffb060', lit * 0.5)]])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; } }
    // the hearth: its stone jambs and lintel, the fire in it, a pot hanging
    const hj = x.proj([[-0.6, 0], [1.0, 0], [1.0, 1.5], [-0.6, 1.5]], off * 0.98); if (hj) s += `<path d="${P2(hj)}" fill="#4a4038" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
    const hm = x.proj([[-0.35, 0], [0.75, 0], [0.75, 1.1], [-0.35, 1.1]], off * 0.985); if (hm) { const [a, b2] = ybox(hm); s += `<path d="${P2(hm)}" fill="${lin(0, a, 0, b2, [[0, '#1a0e08'], [0.6, '#a84a1a'], [1, '#ffb050']])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
    const r = rng(5); for (let k = 0; k < 6; k++) { const u = -0.2 + k * 0.17, b0 = P(u, 0.12, off * 0.985), t0 = P(u + (r() - 0.5) * 0.08, 0.4 + r() * 0.3, off * 0.985); if (b0 && t0) { const w = 0.07 * pm; s += `<path d="M${f1(b0[0] - w)} ${f1(b0[1])} Q${f1(b0[0])} ${f1((b0[1] + t0[1]) / 2)} ${f1(t0[0])} ${f1(t0[1])} Q${f1(b0[0] + w * 0.4)} ${f1((b0[1] + t0[1]) / 2)} ${f1(b0[0] + w)} ${f1(b0[1])} Z" fill="${k % 2 ? '#ffd070' : '#ff8a30'}"/>`; } }
    { const pc = P(0.2, 0.62, off * 0.98); if (pc) { const R = 0.2 * pm; s += `<path d="M${f1(pc[0] - R)} ${f1(pc[1] - R * 0.5)} Q${f1(pc[0])} ${f1(pc[1] + R * 1.2)} ${f1(pc[0] + R)} ${f1(pc[1] - R * 0.5)} Z" fill="#1a1a20" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(0.2, 0.55, 0.2, 1.1, off * 0.98, x.lw * 1.2, '#1a1a20'); } }
    // the ceiling's joists coming toward us
    for (let k = 0; k < 6; k++) { const o = off * (0.15 + k * 0.16); s += x.line(-2.2, 2.25, 1.5, 2.25, o, Math.max(1.5, 0.1 * pm * (1 - k * 0.12)), '#24180f'); }
    // the long table's end and its bench, a traveller sitting at it in a hooded cloak, a candle, a cup
    const tb = x.proj([[-1.2, 0.75], [-0.05, 0.75], [-0.05, 0.82], [-1.2, 0.82]], off * 0.45), tl = x.proj([[-1.1, 0], [-1.02, 0], [-1.02, 0.75], [-1.1, 0.75]], off * 0.45), tr = x.proj([[-0.22, 0], [-0.14, 0], [-0.14, 0.75], [-0.22, 0.75]], off * 0.45);
    for (const q of [tl, tr]) if (q) s += `<path d="${P2(q)}" fill="#3a2818" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`;
    { const tv = P(-1.35, 0.45, off * 0.55); if (tv) { const R = 0.23 * pm; s += `<path d="M${f1(tv[0] - R)} ${f1(tv[1] + R * 1.3)} Q${f1(tv[0] - R * 1.1)} ${f1(tv[1] - R)} ${f1(tv[0])} ${f1(tv[1] - R * 2.6)} Q${f1(tv[0] + R * 1.1)} ${f1(tv[1] - R)} ${f1(tv[0] + R)} ${f1(tv[1] + R * 1.3)} Z" fill="#3a3a2e" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="M${f1(tv[0] - R * 0.35)} ${f1(tv[1] - R * 1.6)} Q${f1(tv[0])} ${f1(tv[1] - R * 2.2)} ${f1(tv[0] + R * 0.35)} ${f1(tv[1] - R * 1.6)} Z" fill="#0a0806"/>` + x.line(-1.35, 0.45, -0.95, 0.8, off * 0.55, Math.max(1, 0.05 * pm), '#ffb060', 0.5); } }
    if (tb) s += `<path d="${P2(tb)}" fill="#6a4a2e" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(-1.2, 0.82, -0.05, 0.82, off * 0.45, x.lw * 1.2, '#ffc078', 0.6);
    { const c = P(-0.55, 0.95, off * 0.45); if (c) { const R = 0.35 * pm; s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R)}" fill="${rad(c[0], c[1], R, [[0, '#ffd890', 0.6], [1, '#ffd890', 0]])}"/>` + x.line(-0.55, 0.82, -0.55, 0.93, off * 0.45, Math.max(1, 0.03 * pm), '#f0e6d0'); } }
    { const g = P(-0.4, 0.02, off * 0.6); if (g) { const R = 1.6 * pm; s += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(R)}" ry="${f1(R * 0.3)}" fill="${rad(g[0], g[1], R, [[0, '#ff9a40', 0.3], [1, '#ff9a40', 0]])}"/>`; } }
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
    if (back) { const [a, bb] = ybox(back); s += `<path d="${P2(back)}" fill="${open ? (o.fire === 'forge' ? '#140e0a' : o.fire ? lin(0, a, 0, bb, [[0, '#ffcf70'], [0.6, '#ff7a2a'], [1, '#a8301a']]) : lin(0, a, 0, bb, [[0, '#ffefc0'], [1, '#e8923a']])) : WOOD}"/>`; }
    if (o.inner) s += o.inner(x, -dep);
    const hs = shape === 'rect' ? h : h - w * (shape === 'pointed' ? 0.8 : 0.5);
    const leaves = open ? (o.leaves ?? 1) : 0;
    for (let k = 0; k < leaves; k++) {   // hinged at the jamb, swung 70 degrees into the room
      const sg = (k === 0 ? 1 : -1) * (o.hinge === 'right' ? -1 : 1), uh = u - sg * w / 2, lw_ = w / (o.leaves || 1), a = (o.swing || 70) * D2R;
      const fu = uh + sg * lw_ * Math.cos(a), fo = -0.1 - lw_ * Math.sin(a);
      const pts = [x.Wp(uh, 0, -0.1), x.Wp(uh, hs, -0.1), x.Wp(fu, hs, fo), x.Wp(fu, 0, fo)], lq = projW(pts);
      if (lq && o.plank) { const lp = (t, v) => x.Wp(uh + sg * lw_ * Math.cos(a) * t, v, -0.1 - lw_ * Math.sin(a) * t), [ya, yb] = ybox(lq);
        s += `<path d="${P2(lq)}" fill="${lin(0, ya, 0, yb, [[0, '#6a4428'], [1, '#3a2414']])}" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/>`;
        for (let t = 0.2; t < 0.95; t += 0.2) s += seg(lineW(lp(t, 0), lp(t, hs)), x.lw * 0.8, '#1a0e08');
        for (const v of [hs * 0.18, hs * 0.78]) s += seg(lineW(lp(0, v), lp(0.82, v)), x.lw * 3.2, '#2a2a30') + seg(lineW(lp(0.82, v - 0.04), lp(0.82, v + 0.04)), x.lw * 3.2, '#2a2a30');
        { const rp = ptW(lp(0.9, hs * 0.48)); if (rp) { const rr = Math.max(2, 0.06 * x.pxm); s += `<circle cx="${f1(rp[0])}" cy="${f1(rp[1])}" r="${f1(rr)}" fill="none" stroke="#2a2a30" stroke-width="${f1(rr * 0.4)}"/>`; } }
        s += seg(lineW(lp(1, 0), lp(1, hs)), x.lw * 1.6, '#ffc078', 0.5);   // the leaf's edge catching the light from inside
        continue; }
      if (lq) { s += `<path d="${P2(lq)}" fill="#3a2414" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
        for (const t of [0.33, 0.66]) s += seg(lineW(x.Wp(uh + sg * lw_ * Math.cos(a) * t, 0, -0.1 - lw_ * Math.sin(a) * t), x.Wp(uh + sg * lw_ * Math.cos(a) * t, hs, -0.1 - lw_ * Math.sin(a) * t)), x.lw * 0.6); }
    }
    if (!open) for (const t of [-0.25, 0, 0.25]) s += x.line(u + t * w, 0, u + t * w, h, -0.06, x.lw * 0.6);
    s += `</g><path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="${f1(x.lw * 1.4)}" stroke-linejoin="round"/>`;
    return s;
  };
  const banner = (u, vt, w, len, col = '#7a2228') => x => { const q = x.proj([[u - w / 2, vt], [u + w / 2, vt], [u + w / 2, vt - len], [u, vt - len + w * 0.45], [u - w / 2, vt - len]], 0.06);
    return (q ? `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` : '') + x.line(u - w / 2 - 0.12, vt, u + w / 2 + 0.12, vt, 0.08, x.lw * 1.6) + x.line(u, vt - len * 0.45, u, vt - len * 0.45 + 0.01, 0.07, x.lw * 3, '#e8c070'); };
  // quoins: the big dressed stones at a wall's corners, long and short in turn, paler than the walling
  const quoins = (h, seed = 1) => x => { let s = ''; const r = rng(seed);
    for (let v = 0, k = 0; v < h - 0.05; v += 0.42, k++) for (const sd of [-1, 1]) { const L = (k + (sd > 0 ? 1 : 0)) % 2 ? 0.62 : 0.38, u0 = sd < 0 ? x.umin : x.umax - L, tint = r();
      const q = x.proj([[u0, v + 0.02], [u0 + L, v + 0.02], [u0 + L, v + 0.4], [u0, v + 0.4]], 0.02); if (q) s += `<path d="${P2(q)}" fill="${mix(x.col || STONE, '#d8dce8', 0.12 + tint * 0.06)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; }
    return s; };
  const strapHinges = (u, w, vs) => x => vs.map(v => x.line(u - w / 2, v, u + w * 0.3, v, 0.02, x.lw * 2.6, '#2a2a30') + x.line(u + w * 0.3, v - 0.04, u + w * 0.3, v + 0.04, 0.02, x.lw * 2.6, '#2a2a30')).join('');
  // timber framing: posts, rails and braces laid on a plaster face
  const timber = (posts, rails, braces = []) => x => {
    const bw = 0.2; let s = '';
    const beam = (u0, v0, u1, v1) => { const d = Math.hypot(u1 - u0, v1 - v0), nu = -(v1 - v0) / d * bw / 2, nv = (u1 - u0) / d * bw / 2, q = x.proj([[u0 + nu, v0 + nv], [u1 + nu, v1 + nv], [u1 - nu, v1 - nv], [u0 - nu, v0 - nv]], 0.03);
      if (!q) return ''; let o = `<path d="${P2(q)}" fill="${mix(TIMBER, '#05060a', 0.15)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.9)}"/>`;
      if (x.pxm > 12) for (const f of [-0.25, 0.1, 0.3]) o += x.line(u0 + nu * f * 2, v0 + nv * f * 2, u1 + nu * f * 2, v1 + nv * f * 2, 0.032, x.lw * 0.45, f > 0 ? '#5a4030' : '#140c08', 0.7);
      return o; };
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
  // ---- roof and gable dressing (Cole, 2026-12-05: "very plain front facades and roofs")
  // ridge caps: a row of half-round ridge tiles along the ridge, each its own cel, the odd one slipped
  function ridgeCaps(b, y, z0, z1, col = '#5a3428', seed = 1) { unit(b, [], [], { c: [0, y, (z0 + z1) / 2], bias: -0.02, post: () => { let s2 = ''; const r = rng(seed);
    // seen from beyond either gable end the ridge runs away behind that gable and is hidden by it: draw nothing
    // (it was drawn over the gable as a thin wavy line down its middle, Cole 2026-12-05)
    { const f0 = b.W([0, y, z0 + 0.45]), n0 = b.Wd([0, 0, -1]), f1w = b.W([0, y, z1 - 0.45]); if ((camW[0] - f0[0]) * n0[0] + (camW[2] - f0[2]) * n0[2] > 0 || (camW[0] - f1w[0]) * -n0[0] + (camW[2] - f1w[2]) * -n0[2] > 0) return ''; }
    for (let z = z0; z < z1 - 0.05; z += 0.42) { const a = b.W([0, y + 0.02, z]), c2 = b.W([0, y + 0.02, Math.min(z1, z + 0.4)]), m = b.W([0, y + 0.14, z + 0.2]), pa = ptW(a), pc = ptW(c2), pm2 = ptW(m); if (!pa || !pc || !pm2) continue;
      const pw = pxmAt(m), hh = Math.max(2, 0.12 * pw), cc = mix(col, r() < 0.5 ? '#000' : '#c8a080', r() * 0.25), sl = r() < 0.08 ? hh * 0.6 : 0;
      s2 += `<path d="M${f1(pa[0])} ${f1(pa[1] + sl)} Q${f1(pm2[0])} ${f1(pm2[1] - hh * 0.4 + sl)} ${f1(pc[0])} ${f1(pc[1] + sl)} L${f1(pc[0])} ${f1(pc[1] + hh * 0.5 + sl)} L${f1(pa[0])} ${f1(pa[1] + hh * 0.5 + sl)} Z" fill="${cc}" stroke="${INK}" stroke-width="${f1(inkW(pw))}"/>` + `<path d="M${f1(pa[0])} ${f1(pa[1] + sl)} Q${f1(pm2[0])} ${f1(pm2[1] - hh * 0.4 + sl)} ${f1(pc[0])} ${f1(pc[1] + sl)}" stroke="${mix(cc, '#e8d8c0', 0.35)}" stroke-width="${f1(Math.max(1, hh * 0.18))}" fill="none" opacity="0.7"/>`; }
    return s2; } }); }
  // bargeboards down both rakes of the front gable, standing a little proud of the wall, a finial post at the apex
  function bargeboards(b, w, h, rise, z = -0.5, ov = 0.45, col = '#3a281a', fin = true) { unit(b, [], [], { c: [0, h + rise * 0.6, z], bias: -0.08, post: () => { let s2 = ''; const t = rise / w;
    for (const sg of [-1, 1]) { const a = b.W([sg * (w + ov), h - ov * t - 0.05, z]), c2 = b.W([0, h + rise + 0.05, z]), pw = pxmAt(b.W([sg * w * 0.5, h + rise * 0.5, z])), wd = Math.max(2, 0.2 * pw);
      s2 += seg(lineW(a, c2), wd + 2, INK) + seg(lineW(a, c2), wd, col) + seg(lineW(b.W([sg * (w + ov), h - ov * t - 0.1, z - 0.01]), b.W([0, h + rise, z - 0.01])), Math.max(1, wd * 0.18), '#8a6a4a', 0.6); }
    if (!fin) return s2; const f0 = b.W([0, h + rise - 0.1, z - 0.02]), f1w = b.W([0, h + rise + 0.75, z - 0.02]), pw = pxmAt(f0); s2 += seg(lineW(f0, f1w), Math.max(2, 0.12 * pw) + 2, INK) + seg(lineW(f0, f1w), Math.max(2, 0.12 * pw), '#4a3220');
    const tp = ptW(f1w); if (tp) s2 += `<circle cx="${f1(tp[0])}" cy="${f1(tp[1])}" r="${f1(Math.max(2, 0.08 * pw))}" fill="#5a3e26" stroke="${INK}" stroke-width="${f1(inkW(pw))}"/>`;
    return s2; } }); }
  // a louvre on the ridge: a little boarded turret with its own gabled cap, smoke or dark between the boards
  function louvre(b, y, z, smoke = false) { unit(b, [box(-0.45, 0.45, y - 0.3, y + 0.55, z - 0.4, z + 0.4, mats.timber, { front: [x => { let s2 = ''; for (let k = 0; k < 4; k++) { const v = 0.12 + k * 0.17; s2 += x.line(x.umin + 0.05, v, x.umax - 0.05, v + 0.06, 0.01, Math.max(1.5, 0.05 * x.pxm), '#14100c'); } return s2; }] })],
      [slab([[-0.6, y + 0.5, z - 0.5], [0, y + 0.95, z - 0.5], [0, y + 0.95, z + 0.5], [-0.6, y + 0.5, z + 0.5]], mats.tile), slab([[0.6, y + 0.5, z + 0.5], [0, y + 0.95, z + 0.5], [0, y + 0.95, z - 0.5], [0.6, y + 0.5, z - 0.5]], mats.tile)], { bias: -0.03, post: smoke ? smokeAt(b, [0, y + 1.0, z], false) : undefined }); }
  // voussoirs round a round-headed opening: wedge stones, paler, a keystone at the crown
  const voussoirs = (u, w, h, seed = 1, n = 11) => x => { let s2 = ''; const r = rng(seed), R0 = w / 2, cy = h - R0, d = 0.32;
    for (let k = 0; k < n; k++) { const a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n, ext = k === (n - 1) / 2 ? 0.1 : 0, pts = [[u + Math.cos(a0) * R0, cy + Math.sin(a0) * R0], [u + Math.cos(a0) * (R0 + d + ext), cy + Math.sin(a0) * (R0 + d + ext)], [u + Math.cos(a1) * (R0 + d + ext), cy + Math.sin(a1) * (R0 + d + ext)], [u + Math.cos(a1) * R0, cy + Math.sin(a1) * R0]];
      const q = x.proj(pts.map(([a2, c2], j) => j === 0 || j === 3 ? [a2, c2] : [a2, c2]), 0.006); if (q) s2 += `<path d="${P2(q)}" fill="${mix(mix(scl(x.col || STONE, [1.3, 1.25, 1.12]), '#c8bca0', 0.3), '#05060a', r() * 0.18)}" stroke="${INK}" stroke-width="${f1(x.lw * 1.3)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`; }
    s2 += x.line(u - R0 - d, cy, u - R0, cy, 0.007, x.lw * 1.6, INK) + x.line(u + R0, cy, u + R0 + d, cy, 0.007, x.lw * 1.6, INK);
    return s2; };
  // a pair of plank shutters standing open against the wall either side of an opening, strap hinges, one hanging askew
  const shutters = (u, v, w, h, col = '#4a3220') => x => { let s2 = ''; for (const sg of [-1, 1]) { const u0 = u + sg * w / 2, u1 = u0 + sg * w / 2 * 0.95, sk = sg > 0 ? 0.06 : 0, q = x.proj([[Math.min(u0, u1), v + (sg > 0 ? sk : 0)], [Math.max(u0, u1), v], [Math.max(u0, u1), v + h - (sg > 0 ? sk : 0)], [Math.min(u0, u1), v + h]], 0.03);
      if (q) s2 += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`;
      for (let k = 1; k < 3; k++) { const uu = u0 + (u1 - u0) * k / 3; s2 += x.line(uu, v + 0.02, uu, v + h - 0.02, 0.031, x.lw * 0.8, '#1a100a', 0.7); }
      for (const vv of [v + h * 0.2, v + h * 0.8]) s2 += x.line(u0, vv, u0 + (u1 - u0) * 0.7, vv, 0.032, Math.max(1.4, 0.03 * x.pxm), '#24242c'); }
    return s2; };
  // a soot plume licked up the wall over a fire's mouth
  const soot = (u, v0, w, hgt) => x => { const q = x.proj([[u - w / 2, v0], [u + w / 2, v0], [u + w * 0.25, v0 + hgt], [u - w * 0.3, v0 + hgt]], 0.005); if (!q) return ''; const [a2, b2] = ybox(q); return `<path d="${P2(q)}" fill="${lin(0, b2, 0, a2, [[0, '#0a0806', 0.65], [1, '#0a0806', 0]])}"/>`; };
  // slit vents: a tall narrow dark slot with splayed reveals
  const slit = (u, v, h) => x => { const q = x.proj([[u - 0.05, v], [u + 0.05, v], [u + 0.05, v + h], [u - 0.05, v + h]], 0.004), q2 = x.proj([[u - 0.16, v - 0.05], [u + 0.16, v - 0.05], [u + 0.16, v + h + 0.05], [u - 0.16, v + h + 0.05]], 0.004);
    return (q2 ? `<path d="${P2(q2)}" fill="${mix(x.col || STONE, '#05060a', 0.35)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>` : '') + (q ? `<path d="${P2(q)}" fill="#050406"/>` : ''); };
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
      for (let i = 0; i < 7; i++) { const ph = ((T * 0.28 + i / 7) % 1), y = -ph * 3.6 * s, dx = (Math.sin(ph * 4 + i) * 0.2 + ph * 0.9) * s;
        o += `<circle cx="${f1(c[0] + dx)}" cy="${f1(c[1] + y)}" r="${f1((0.22 + ph * 0.9) * s)}" fill="#8a8e98" opacity="${f1(0.34 * (1 - ph) * Math.min(1, ph * 6))}"/>`; }
      if (sparks) { const r = rng(5); for (let i = 0; i < 14; i++) { const sp = 0.5 + r() * 0.6, ph = ((T * sp + r()) % 1), x0 = (r() - 0.5) * 0.5; o += `<circle cx="${f1(c[0] + (x0 + Math.sin(ph * 6 + i) * 0.15 + ph * 0.3) * s)}" cy="${f1(c[1] - ph * 2.6 * s)}" r="${f1(Math.max(0.8, 0.05 * s))}" fill="#ffc060" opacity="${f1((1 - ph) * 0.9)}"/>`; } }
      return o; };
  }

  // ---- the houses
  const B = {};
  B.church = (az, r, yaw = 0) => {   // the abbey church: a tall pale ashlar hall gable to the yard, its great portal in four moulded orders with saints in its jambs, a screen of seven saints in niches over it, the rose window in the gable, buttresses with pinnacles at the corners and down the sides, the bell tower and its spire at the left shoulder (interior_church.js is the same hall: three bays of piers, the hammerbeam roof, the doors to the worlds at the east end)
    const b = Building(az, r, 11, yaw), w = 5.6, h = 11, rise = 6.5, d = 14;
    b.stone = 'ashlar';
    const SZ = [5.3, 8.8, 12.25];   // the side windows, one in each bay between the piers inside; the right side also has one in the first bay (the tower stands against the left)
    const pale = (k) => mix('#c8c0a8', '#a89c84', (k * 37 % 10) / 14);
    // the portal: four orders of pointed arches stepping in, voussoirs pale with a dog-tooth on the second, each order on
    // its own jamb shaft with a capital; a saint stands on a corbel in each outer jamb under a canopy
    const statue = (u, v, hh, seed, off = 0.18) => x => { const r = rng(seed), pw = x.pxm, cp = x.P(u, v + hh * 0.89, off); if (!cp) return ''; let s2 = '';
      const P_ = (du, dv) => x.P(u + du, v + dv, off), poly = pts => { const q = pts.map(([a, c]) => P_(a, c)); return q.some(t => !t) ? '' : 'M' + q.map(t => f1(t[0]) + ' ' + f1(t[1])).join(' L') + ' Z'; };
      // carved stone, weathered: the lit side warm from the doors, the far side in shadow, lichen at the hem
      const wd = hh * 0.17, base = mix(scl(x.col || STONE, [1.18, 1.14, 1.05]), '#b0a68e', 0.55), lt = mix(base, '#ffe0b0', 0.25), dk = mix(base, '#14120e', 0.5), g = K.id('st');
      K.DEFS.push(`<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}"/><stop offset="0.45" stop-color="${base}"/><stop offset="1" stop-color="${lt}"/></linearGradient>`);
      // the canopy's shadow on the wall behind
      s2 += `<path d="${poly([[-wd * 1.5, hh * 0.2], [wd * 1.5, hh * 0.2], [wd * 1.5, hh * 1.05], [-wd * 1.5, hh * 1.05]]).replace(/ /g, ' ')}" fill="#05060a" opacity="0.25"/>`;
      const robe = [[-wd * 1.25, 0], [-wd * 0.4, -0.02], [wd * 0.5, 0.01], [wd * 1.25, 0], [wd * 1.12, hh * 0.3], [wd * 1.0, hh * 0.62], [wd * 0.85, hh * 0.74], [wd * 0.45, hh * 0.79], [-wd * 0.45, hh * 0.79], [-wd * 0.85, hh * 0.74], [-wd * 1.0, hh * 0.62], [-wd * 1.12, hh * 0.3]];
      s2 += `<path d="${poly(robe)}" fill="url(#${g})" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/><path d="${poly(robe)}" fill="url(#mottle)" opacity="0.6"/>`;
      // the mantle drawn across, folds falling, the hands at the breast holding the saint's attribute
      const fold = (a, c, col, w2, op) => { const A = P_(...a), C = P_(...c); return A && C ? `<path d="M${f1(A[0])} ${f1(A[1])} Q${f1((A[0] + C[0]) / 2 + 2)} ${f1((A[1] + C[1]) / 2)} ${f1(C[0])} ${f1(C[1])}" stroke="${col}" stroke-width="${f1(w2)}" fill="none" opacity="${op}"/>` : ''; };
      for (const [a0, a1] of [[-0.5, -0.8], [-0.1, -0.2], [0.3, 0.5], [0.7, 1.0]]) s2 += fold([a0 * wd, hh * 0.68], [a1 * wd, hh * 0.04], dk, Math.max(1, 0.014 * pw), 0.75);
      s2 += fold([-wd * 0.9, hh * 0.62], [wd * 0.8, hh * 0.32], dk, Math.max(1, 0.016 * pw), 0.8) + fold([-wd * 0.85, hh * 0.6], [wd * 0.75, hh * 0.3], lt, Math.max(0.8, 0.01 * pw), 0.6);
      const hn = P_(wd * 0.05, hh * 0.55); if (hn) s2 += `<ellipse cx="${f1(hn[0])}" cy="${f1(hn[1])}" rx="${f1(wd * 0.3 * pw)}" ry="${f1(wd * 0.2 * pw)}" fill="${base}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`;
      const kind = Math.floor(r() * 4), at = [[wd * 0.1, hh * 0.5], [wd * 0.25, hh * 1.05]];
      if (kind === 0) s2 += fold(at[0], at[1], dk, Math.max(1.2, 0.028 * pw), 1);   // a staff
      if (kind === 1) { const k0 = P_(wd * 0.05, hh * 0.58); if (k0) s2 += `<rect x="${f1(k0[0] - wd * 0.35 * pw)}" y="${f1(k0[1] - wd * 0.4 * pw)}" width="${f1(wd * 0.7 * pw)}" height="${f1(wd * 0.5 * pw)}" fill="${dk}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; }   // a book
      if (kind === 2) s2 += fold([wd * 0.05, hh * 0.52], [wd * 0.05, hh * 0.98], dk, Math.max(1.2, 0.022 * pw), 1) + fold([-wd * 0.25, hh * 0.85], [wd * 0.35, hh * 0.85], dk, Math.max(1.2, 0.022 * pw), 1);   // a cross
      if (kind === 3) s2 += fold([wd * 0.05, hh * 0.52], [wd * 0.55, hh * 1.0], dk, Math.max(1.2, 0.024 * pw), 1) + fold([wd * 0.4, hh * 1.0], [wd * 0.75, hh * 0.92], dk, Math.max(1.2, 0.024 * pw), 1);   // keys
      // the head, hooded or bare, its face worn: brow, the shadow of the eyes, nose, the line of the mouth
      const hd = P_(0, hh * 0.88), hr = wd * 0.48 * pw; s2 += `<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1])}" rx="${f1(hr)}" ry="${f1(hr * 1.22)}" fill="url(#${g})" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      if (r() < 0.5) s2 += `<path d="M${f1(hd[0] - hr * 1.15)} ${f1(hd[1] + hr * 1.4)} Q${f1(hd[0] - hr * 1.3)} ${f1(hd[1] - hr * 1.2)} ${f1(hd[0])} ${f1(hd[1] - hr * 1.45)} Q${f1(hd[0] + hr * 1.3)} ${f1(hd[1] - hr * 1.2)} ${f1(hd[0] + hr * 1.15)} ${f1(hd[1] + hr * 1.4)} Q${f1(hd[0])} ${f1(hd[1] + hr * 0.2)} ${f1(hd[0] - hr * 1.15)} ${f1(hd[1] + hr * 1.4)} Z" fill="${mix(base, '#000', 0.12)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.9)}"/>`;
      if (hr > 3) s2 += `<path d="M${f1(hd[0] - hr * 0.55)} ${f1(hd[1] - hr * 0.1)} L${f1(hd[0] + hr * 0.55)} ${f1(hd[1] - hr * 0.1)}" stroke="${dk}" stroke-width="${f1(hr * 0.22)}" opacity="0.7"/><path d="M${f1(hd[0] + hr * 0.05)} ${f1(hd[1] - hr * 0.05)} L${f1(hd[0] + hr * 0.12)} ${f1(hd[1] + hr * 0.4)}" stroke="${dk}" stroke-width="${f1(Math.max(0.8, hr * 0.12))}"/><path d="M${f1(hd[0] - hr * 0.3)} ${f1(hd[1] + hr * 0.65)} L${f1(hd[0] + hr * 0.3)} ${f1(hd[1] + hr * 0.65)}" stroke="${dk}" stroke-width="${f1(Math.max(0.8, hr * 0.1))}"/>`;
      if (r() < 0.6) s2 += `<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1] - hr * 0.2)}" rx="${f1(hr * 1.75)}" ry="${f1(hr * 1.75)}" fill="none" stroke="#b8963a" stroke-width="${f1(Math.max(0.8, hr * 0.15))}" opacity="0.7"/>`;
      // the corbel he stands on, carved as a head; the canopy over him, a small gabled hood with crockets
      s2 += `<path d="${poly([[-wd * 1.5, -0.01], [wd * 1.5, -0.01], [wd * 1.1, -0.16], [wd * 0.5, -0.24], [-wd * 0.5, -0.24], [-wd * 1.1, -0.16]])}" fill="${mix(base, '#000', 0.15)}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      s2 += `<path d="${poly([[-wd * 1.55, hh * 1.06], [wd * 1.55, hh * 1.06], [wd * 1.55, hh * 1.14], [0, hh * 1.32], [-wd * 1.55, hh * 1.14]])}" fill="${mix(base, '#000', 0.08)}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + `<path d="${poly([[-wd * 1.3, hh * 1.06], [wd * 1.3, hh * 1.06], [wd * 1.1, hh * 1.0], [-wd * 1.1, hh * 1.0]])}" fill="#14120e" opacity="0.6"/>`;
      const ap = P_(0, hh * 1.32); if (ap) s2 += `<circle cx="${f1(ap[0])}" cy="${f1(ap[1])}" r="${f1(Math.max(1, wd * 0.18 * pw))}" fill="${lt}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`;
      return s2; };
    const portal = x => { let s2 = ''; const W0 = 2.6, H0 = 4.6, orders = [[0.95, '#a89c84'], [0.7, '#c8c0a8'], [0.45, '#b8ae96'], [0.2, '#d0c8b0']];
      // the recess's dark behind the orders, so they read stepping back
      for (const [ex, col] of orders) { const ww = W0 + ex * 2, top = H0 + ex * 0.9, sp = top - ww * 0.62, pts = [[-ww / 2, 0], [-ww / 2, sp]]; for (let k = 0; k <= 14; k++) { const a = Math.PI * k / 14, t2 = 1 - Math.abs(Math.cos(a)); pts.push([-Math.cos(a) * ww / 2, sp + Math.sin(a) * (top - sp)]); } pts.push([ww / 2, 0]);
        const q = x.proj(pts, 0.05 + ex * 0.25); if (q) s2 += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.45"/>`;
        // the shaft in the jamb, its capital, voussoir joints round the arch, a dog-tooth on the second order
        for (const sg of [-1, 1]) { s2 += x.line(sg * (ww / 2 - 0.1), 0.15, sg * (ww / 2 - 0.1), sp, 0.06 + ex * 0.25, Math.max(2, 0.07 * x.pxm), mix(col, '#fff4e0', 0.25)) + x.line(sg * (ww / 2 - 0.13), 0.15, sg * (ww / 2 - 0.13), sp, 0.065 + ex * 0.25, Math.max(0.8, 0.015 * x.pxm), '#2a2620', 0.6);
          const cq = x.proj([[sg * (ww / 2) - 0.14, sp - 0.05], [sg * (ww / 2) + 0.02, sp - 0.05], [sg * (ww / 2) + 0.05, sp + 0.16], [sg * (ww / 2) - 0.17, sp + 0.16]].map(([a, c]) => [a - (sg > 0 ? 0.0 : 0), c]), 0.07 + ex * 0.25); if (cq) s2 += `<path d="${P2(cq)}" fill="#e0d8c0" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; }
        for (let k = 1; k < 14; k++) { const a = Math.PI * k / 14; s2 += x.line(-Math.cos(a) * ww / 2, sp + Math.sin(a) * (top - sp), -Math.cos(a) * (ww / 2 - 0.22), sp + Math.sin(a) * (top - sp - 0.22), 0.06 + ex * 0.25, x.lw * 0.7, '#2a2620', 0.6); }
        if (ex === 0.7) for (let k = 1; k < 14; k++) { const a = Math.PI * k / 14, c = x.P(-Math.cos(a) * (ww / 2 - 0.11), sp + Math.sin(a) * (top - sp - 0.11), 0.06 + ex * 0.25); if (c) { const rr = Math.max(1.2, 0.05 * x.pxm); s2 += `<path d="M${f1(c[0])} ${f1(c[1] - rr)} L${f1(c[0] + rr)} ${f1(c[1])} L${f1(c[0])} ${f1(c[1] + rr)} L${f1(c[0] - rr)} ${f1(c[1])} Z" fill="#e8e0c8" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; } } }
      // the tympanum: Christ in majesty in a mandorla, an angel either side, under the arch over the doors' lintel
      const tb = x.proj([[-W0 / 2, H0 - 1.15], [W0 / 2, H0 - 1.15], [W0 / 2, H0 - 1.0], [-W0 / 2, H0 - 1.0]], 0.04); if (tb) s2 += `<path d="${P2(tb)}" fill="#b8ae96" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      return s2; };
    const tymp = x => { let s2 = ''; const W0 = 2.6, H0 = 4.6, sp = H0 - W0 * 0.62, pts = [[-W0 / 2, H0 - 1.0], [W0 / 2, H0 - 1.0]]; for (let k = 0; k <= 12; k++) { const a = Math.PI * (12 - k) / 12; pts.push([Math.cos(a) * W0 / 2 * -1 * -1, 0]); }
      const ar = [[-W0 / 2, H0 - 1.0]]; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; ar.push([-Math.cos(a) * W0 / 2, Math.max(H0 - 1.0, sp + Math.sin(a) * (H0 - sp))]); } ar.push([W0 / 2, H0 - 1.0]);
      const q = x.proj(ar, 0.035); if (q) s2 += `<path d="${P2(q)}" fill="#c8c0a8" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`;
      const mq = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; mq.push([Math.cos(a) * 0.32, H0 - 0.55 + Math.sin(a) * 0.42]); } const m = x.proj(mq, 0.045); if (m) s2 += `<path d="${P2(m)}" fill="#d8b860" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      s2 += statue(0, H0 - 0.92, 0.7, 77, 0.05)(x);
      for (const sg of [-1, 1]) { const wq = x.proj([[sg * 0.45, H0 - 0.9], [sg * 0.95, H0 - 0.75], [sg * 0.75, H0 - 0.35], [sg * 0.5, H0 - 0.45]], 0.045); if (wq) s2 += `<path d="${P2(wq)}" fill="#e0d8c0" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; }
      return s2; };
    // the screen of saints over the portal: seven niches with trefoil heads and a saint in each, a string course over
    const screen = x => { let s2 = ''; const v0 = 6.35, hh = 2.0; const bq = x.proj([[-4.3, v0 - 0.15], [4.3, v0 - 0.15], [4.3, v0 + hh + 0.25], [-4.3, v0 + hh + 0.25]], 0.01);    // (no flat band: the saints stand in niches cut into the wall's own coursed stone)
      { const c = x.P(0, 6.0, 0.02); if (c) s2 += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(4.5 * x.pxm)}" ry="${f1(2.2 * x.pxm)}" fill="${rad(c[0], c[1], 4.5 * x.pxm, [[0, '#ffb060', 0.12], [1, '#ffb060', 0]])}"/>`; }
      for (let k = 0; k < 7; k++) { const u = -3.6 + k * 1.2, nq = []; nq.push([u - 0.45, v0], [u + 0.45, v0], [u + 0.45, v0 + hh * 0.78]); for (let j = 0; j <= 8; j++) { const a = Math.PI * j / 8; nq.push([u + Math.cos(a) * 0.45, v0 + hh * 0.78 + Math.sin(a) * 0.35]); }
        const q = x.proj(nq, -0.02); if (q) { const [a2, b2] = ybox(q); s2 += `<path d="${P2(q)}" fill="${lin(0, a2, 0, b2, [[0, mix(x.col || STONE, '#1e1610', 0.6)], [1, mix(x.col || STONE, '#3a2a1a', 0.35)]])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
        { const rim = []; for (let j = 0; j <= 8; j++) { const a = Math.PI * j / 8; rim.push([u + Math.cos(a) * 0.53, v0 + hh * 0.78 + Math.sin(a) * 0.42]); } for (let j = 0; j < 8; j++) s2 += x.line(rim[j][0], rim[j][1], rim[j + 1][0], rim[j + 1][1], 0.03, Math.max(2, 0.09 * x.pxm), scl(x.col || STONE, [1.32, 1.28, 1.16])); s2 += x.line(u - 0.53, v0, u - 0.53, v0 + hh * 0.78, 0.03, Math.max(1.5, 0.06 * x.pxm), scl(x.col || STONE, [1.25, 1.2, 1.1])) + x.line(u + 0.53, v0, u + 0.53, v0 + hh * 0.78, 0.03, Math.max(1.5, 0.06 * x.pxm), scl(x.col || STONE, [1.25, 1.2, 1.1])); }
        s2 += statue(u, v0 + 0.08, hh * 0.78, 300 + k, 0.08)(x); }
      s2 += x.line(-4.4, v0 + hh + 0.27, 4.4, v0 + hh + 0.27, 0.06, Math.max(2, 0.1 * x.pxm), scl(x.col || STONE, [1.3, 1.26, 1.15])) + x.line(-4.4, v0 - 0.18, 4.4, v0 - 0.18, 0.06, Math.max(2, 0.08 * x.pxm), scl(x.col || STONE, [1.3, 1.26, 1.15]));
      return s2; };
    // the rose: a wheel of twelve lights, an inner ring of cusped circles, a moulded rim
    const rose = (v, R0) => x => { let s2 = ''; const lw = Math.max(1.5, 0.07 * x.pxm); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; s2 += x.line(Math.cos(a) * R0 * 0.32, v + Math.sin(a) * R0 * 0.32, Math.cos(a) * R0 * 0.98, v + Math.sin(a) * R0 * 0.98, 0.02, lw, '#3a342a');
        const c = x.P(Math.cos(a + Math.PI / 12) * R0 * 0.7, v + Math.sin(a + Math.PI / 12) * R0 * 0.7, 0.02); if (c) s2 += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R0 * 0.16 * x.pxm)}" fill="none" stroke="#3a342a" stroke-width="${f1(lw * 0.7)}"/>`; }
      const c0 = x.P(0, v, 0.02); if (c0) s2 += `<circle cx="${f1(c0[0])}" cy="${f1(c0[1])}" r="${f1(R0 * 0.32 * x.pxm)}" fill="#ffd890" stroke="#3a342a" stroke-width="${f1(lw)}"/><circle cx="${f1(c0[0])}" cy="${f1(c0[1])}" r="${f1(R0 * 0.12 * x.pxm)}" fill="#c84a2a" stroke="#3a342a" stroke-width="${f1(lw * 0.6)}"/>`;
      for (let k = 0; k < 32; k++) { const a0 = k / 32 * Math.PI * 2, a1 = (k + 1) / 32 * Math.PI * 2; s2 += x.line(Math.cos(a0) * (R0 + 0.15), v + Math.sin(a0) * (R0 + 0.15), Math.cos(a1) * (R0 + 0.15), v + Math.sin(a1) * (R0 + 0.15), 0.06, Math.max(2, 0.2 * x.pxm), pale(k)) + x.line(Math.cos(a0) * (R0 + 0.15), v + Math.sin(a0) * (R0 + 0.15), Math.cos(a1) * (R0 + 0.15), v + Math.sin(a1) * (R0 + 0.15), 0.07, x.lw * 0.6, '#2a2620', 0.6); }
      return s2; };
    const plinth = band(0, 0.7, '#8a8474');
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone, { front: [courses(1), plinth, portal, door(0, 2.6, 4.6, { shape: 'pointed', leaves: 2, swing: 70, plank: true, depth: 13.5, fire: 'forge', inner: churchInside }), tymp,
        statue(-2.75, 0.75, 2.1, 11), statue(2.75, 0.75, 2.1, 12), statue(-3.75, 0.75, 2.1, 13), statue(3.75, 0.75, 2.1, 14), screen, win(0, 9.4, 4.0, 4.0, { shape: 'circle', depth: 0.4 }), rose(11.4, 2.0), banner(-4.0, 11.2, 0.7, 3.2), banner(4.3, 11.2, 0.7, 3.2)],
      left: [courses(2), plinth, ...SZ.map(z => win(z - d / 2, 3.4, 1.15, 5.2, { shape: 'pointed' }))], right: [courses(3), plinth, ...[1.8, ...SZ].map(z => win(z - d / 2, 3.4, 1.15, 5.2, { shape: 'pointed' }))], back: [courses(4), plinth, win(0, 4.0, 3.4, 7.0, { shape: 'pointed' })] })],
      roof(-w, w, h, rise, 0, d, mats.slate, 0.5));
    ridgeCaps(b, h + rise + 0.08, -0.5, d + 0.5, '#3a3e48', 11);
    // buttresses: two stepped ones at each front corner rising to crocketed pinnacles over the eaves, and one between each
    // pair of side windows (drawn only when their wall faces us); the gable's cross
    const bt = (x0, x1, z0, z1, hh, sd) => box(x0, x1, 0, hh, z0, z1, mats.stone, { front: [courses(sd, 0.36), plinth], left: [courses(sd + 1, 0.36), plinth], right: [courses(sd + 2, 0.36), plinth], back: [courses(sd + 3, 0.36)] });
    const pin = (cx, cz, y, sd) => { unit(b, [box(cx - 0.32, cx + 0.32, y, y + 1.4, cz - 0.32, cz + 0.32, mats.stone, { front: [courses(sd, 0.35)], left: [courses(sd + 1, 0.35)], right: [courses(sd + 2, 0.35)] }), pyramidN(cx, cz, 0.5, 4, y + 1.4, 2.4, mats.stone)], [], { bias: -0.3, post: () => { let s2 = ''; for (let k = 1; k < 5; k++) { const t = k / 5, yy = y + 1.4 + t * 2.4, rr = 0.42 * (1 - t); for (const sg of [-1, 1]) { const a = ptW(b.W([cx + sg * rr, yy, cz - rr])); if (a) s2 += `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(Math.max(1, 0.07 * pxmAt(b.W([cx, yy, cz]))))}" fill="#c8c0a8" stroke="${INK}" stroke-width="0.8"/>`; } } const f0 = ptW(b.W([cx, y + 3.85, cz])); if (f0) s2 += `<circle cx="${f1(f0[0])}" cy="${f1(f0[1])}" r="${f1(Math.max(1.5, 0.1 * pxmAt(b.W([cx, y + 3.8, cz]))))}" fill="#d8d0b8" stroke="${INK}" stroke-width="1"/>`; return s2; } }); };
    for (const sg of [-1, 1]) { if (sg < 0) continue;   // (the tower stands at the left corner)
      unit(b, [bt(w - 0.1, w + 0.9, -1.0, 0.6, 4.5, 31), bt(w - 0.1, w + 0.65, -0.6, 0.6, 9.0, 35), bt(w - 0.4, w + 0.4, -0.4, 0.4, 11.4, 39)], [slab([[w - 0.1, 4.5, -1.0], [w + 0.9, 4.5, -1.0], [w + 0.9, 4.9, -0.6], [w - 0.1, 4.9, -0.6]], mats.slate), slab([[w - 0.1, 9.0, -0.6], [w + 0.65, 9.0, -0.6], [w + 0.65, 9.4, -0.4], [w - 0.1, 9.4, -0.4]], mats.slate)], { bias: -0.2 });
      pin(w, 0, 11.4, 43); }
    for (const z of [3.55, 7.05, 10.5]) for (const sg of [-1, 1]) { if (sg < 0 && z < 4) continue; unit(b, [bt(Math.min(sg * w, sg * (w + 0.8)), Math.max(sg * w, sg * (w + 0.8)), z - 0.3, z + 0.3, 6.0, 50 + Math.round(z * 3)), bt(Math.min(sg * w, sg * (w + 0.5)), Math.max(sg * w, sg * (w + 0.5)), z - 0.25, z + 0.25, 10.4, 60 + Math.round(z * 3))], [], { bias: -0.1 }); const u = b.units[b.units.length - 1], d0 = u.draw, p0 = b.W([sg * w, 0, z]), n = b.Wd([sg, 0, 0]); u.draw = () => ((camW[0] - p0[0]) * n[0] + (camW[2] - p0[2]) * n[2] > 0 ? d0() : ''); }
    // the bell tower at the left shoulder: taller, a clock dial, the belfry's paired openings with louvres and a bell
    // showing, a corbelled parapet, the spire with its overhang boarded and a gilt cross
    const tx0 = -w - 4.0, tx1 = -w + 0.05, TH = 13.2;   // (the spire's cross must stay under the top of the yard's panorama)
    const belfry = x => { let s2 = ''; for (const u of [-0.75, 0.75]) { s2 += win(u, 9.9, 0.9, 2.4, { shape: 'pointed', lit: false, depth: 0.6 })(x); for (let k = 0; k < 5; k++) s2 += x.line(u - 0.42, 10.2 + k * 0.38, u + 0.42, 10.35 + k * 0.38, -0.2, Math.max(1.5, 0.06 * x.pxm), '#2a2018'); }
      s2 += x.line(x.umin - 0.1, TH - 0.4, x.umax + 0.1, TH - 0.4, 0.08, Math.max(2, 0.14 * x.pxm), '#b8b098'); for (let u = x.umin + 0.2; u < x.umax; u += 0.45) { const q = x.proj([[u - 0.08, TH - 0.75], [u + 0.08, TH - 0.75], [u + 0.1, TH - 0.45], [u - 0.1, TH - 0.45]], 0.06); if (q) s2 += `<path d="${P2(q)}" fill="#a8a088" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; }
      return s2; };
    const dial = x => { let s2 = '';
      const c = x.P(0, 8.2, 0.02); if (c) { const R0 = 0.8 * x.pxm; s2 += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R0)}" fill="#2a3448" stroke="#c8a040" stroke-width="${f1(Math.max(2, 0.06 * x.pxm))}"/>`; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; s2 += `<path d="M${f1(c[0] + Math.cos(a) * R0 * 0.78)} ${f1(c[1] + Math.sin(a) * R0 * 0.78)} L${f1(c[0] + Math.cos(a) * R0 * 0.92)} ${f1(c[1] + Math.sin(a) * R0 * 0.92)}" stroke="#c8a040" stroke-width="${f1(Math.max(1, 0.03 * x.pxm))}"/>`; } s2 += `<path d="M${f1(c[0])} ${f1(c[1])} L${f1(c[0] + R0 * 0.61)} ${f1(c[1] - R0 * 0.35)} M${f1(c[0])} ${f1(c[1])} L${f1(c[0] + R0 * 0.26)} ${f1(c[1] - R0 * 0.37)}" stroke="#d8b050" stroke-width="${f1(Math.max(1.5, 0.05 * x.pxm))}" stroke-linecap="round"/>`; }
      return s2; };   // (the clock on the front face only, at ten past one)
    unit(b, [box(tx0, tx1, 0, TH, 0.2, 4.2, mats.stone2, { front: [courses(8), plinth, win(0, 4.4, 0.6, 1.5, { shape: 'pointed' }), door(0, 1.1, 2.4, { open: false, shape: 'pointed' }), belfry, dial],
      left: [courses(9), plinth, belfry, win(0, 5.0, 0.6, 1.3)], right: [courses(10), plinth, belfry], back: [courses(11)] }),
      pyramidN((tx0 + tx1) / 2, 2.2, 3.3, 4, TH, 6.0, mats.slate)], [], { post: () => { const top = b.W([(tx0 + tx1) / 2, TH + 5.9, 2.2]), pw = pxmAt(top); return seg(lineW(top, b.W([(tx0 + tx1) / 2, TH + 7.0, 2.2])), Math.max(2, 0.12 * pw), '#d8b070') + seg(lineW(b.W([(tx0 + tx1) / 2 - 0.4, TH + 6.6, 2.2]), b.W([(tx0 + tx1) / 2 + 0.4, TH + 6.6, 2.2])), Math.max(2, 0.1 * pw), '#d8b070'); } });
    soffit(b, (tx0 + tx1) / 2, 2.2, (tx1 - tx0) / 2 * Math.SQRT2, 3.3, 4, TH);
    // the steps up to the portal, worn, warm from the doors
    // (each step's tread pale and lit from the doors, its riser in shadow, a bright worn nosing between, the joints of its
    // slabs: so they read as steps, not as a wall)
    for (const [k, dz, hh, ww] of [[0, 2.4, 0.15, 4.4], [1, 1.6, 0.3, 4.0], [2, 0.8, 0.45, 3.6]]) unit(b, [box(-ww, ww, 0, hh, -dz, 0, M(mix('#9a9080', '#ffd890', 0.2 + k * 0.06), { tex: false }), {   // (tex false: no wall eave/foot shading, which turned the low risers into one dark band)
      front: [x => { let s2 = ''; const qa = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, x.vmax], [x.umin, x.vmax]], 0.001); if (qa) { const [a2, b2] = ybox(qa); s2 += `<path d="${P2(qa)}" fill="${lin(0, a2, 0, b2, [[0, mix('#a89a80', '#ffd890', 0.3)], [1, '#5a5040']])}"/>`; }   // (the riser lit by the doors and the lanterns, darkening to its foot)
        const q = x.proj([[x.umin, x.vmax * 0.8], [x.umax, x.vmax * 0.8], [x.umax, x.vmax], [x.umin, x.vmax]], 0.002); if (q) s2 += `<path d="${P2(q)}" fill="#14100c" opacity="0.3"/>`; for (let u = x.umin + 0.5 + (k % 2) * 0.3; u < x.umax; u += 0.9) s2 += x.line(u, 0, u, x.vmax, 0.003, x.lw * 0.6, '#1a1612', 0.6); return s2 + x.line(x.umin, x.vmax - 0.01, x.umax, x.vmax - 0.01, 0.006, Math.max(2, 0.04 * x.pxm), '#fff0c8', 0.9); }],   // (the riser shaded under the nosing's lip, the nosing bright)
      top: [x => { const q = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, x.vmax], [x.umin, x.vmax]], 0.002); let s2 = q ? `<path d="${P2(q)}" fill="${mix('#b8ae98', '#ffd890', 0.25 + k * 0.08)}"/>` : ''; for (let u = x.umin + 0.6 + (k % 2) * 0.3; u < x.umax; u += 0.9) s2 += x.line(u, 0, u, x.vmax, 0.003, x.lw * 0.6, '#3a3228', 0.6); const w0 = x.proj([[-0.8, 0], [0.8, 0], [0.8, x.vmax], [-0.8, x.vmax]], 0.003); if (w0) s2 += `<path d="${P2(w0)}" fill="#5a4a38" opacity="0.18"/>`; return s2; }] })], [], { bias: -2 - k });
    unit(b, [], [], { c: [0, h + rise, 0], post: () => { const a = b.W([0, h + rise + 0.1, -0.1]), pw = pxmAt(a); return seg(lineW(a, b.W([0, h + rise + 2.2, -0.1])), Math.max(2, 0.14 * pw), '#d8b070') + seg(lineW(b.W([-0.65, h + rise + 1.5, -0.1]), b.W([0.65, h + rise + 1.5, -0.1])), Math.max(2, 0.12 * pw), '#d8b070'); } });
    pool(b, 0, -2.8, 4.0, 0.6);
    return { b, top: h + rise + 2.6, door: [0, -2.4] };
  };
  B.scriptorium = (az, r, yaw = 0) => {   // a tall stone hall, gable to the yard: two lancets over the door, three down each side between buttresses, a bellcote on the gable; Lucan writing at his desk under the lantern by the door
    const b = Building(az, r, 21, yaw), w = 3, h = 6.4, rise = 3.2, d = 9;
    b.stone = 'sand';
    const LZ = [2, 4.5, 7];   // the side lancets, one over each pair of carrels inside (interior_scriptorium.js)
    // hood moulds over the lancets: a stone label following the arch, lit along its top
    const hood = (u, v0, ww, hh) => x => { const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10, a = Math.PI * t; pts.push([u - Math.cos(a) * (ww / 2 + 0.12), v0 + hh - ww * 0.55 + Math.sin(a) * (ww * 0.75 + 0.1)]); }
      let s2 = ''; for (let k = 0; k < 10; k++) s2 += x.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 0.06, x.lw * 2.6, '#3a362e') + x.line(pts[k][0], pts[k][1] + 0.03, pts[k + 1][0], pts[k + 1][1] + 0.03, 0.07, x.lw * 0.9, '#b8b0a0', 0.6);
      return s2 + x.line(u - ww / 2 - 0.12, v0 + hh - ww * 0.55, u - ww / 2 - 0.22, v0 + hh - ww * 0.55, 0.06, x.lw * 2.6, '#3a362e') + x.line(u + ww / 2 + 0.12, v0 + hh - ww * 0.55, u + ww / 2 + 0.22, v0 + hh - ww * 0.55, 0.06, x.lw * 2.6, '#3a362e'); };
    // dressed quoins up the front corners: long and short blocks in turn, paler than the walling, a shadowed joint under each
    const quoins = x => { let s2 = ''; for (const sg of [-1, 1]) for (let k = 0; k * 0.42 < h - 0.1; k++) { const v = 0.5 + k * 0.42, L = k % 2 ? 0.38 : 0.62, u0 = sg * w, u1 = sg * (w - L), q = x.proj([[Math.min(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.4], [Math.min(u0, u1), v + 0.4]], 0.004);
      if (q) s2 += `<path d="${P2(q)}" fill="${mix('#8a8678', '#b8a888', ((k * 7) % 5) / 8)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>` + x.line(Math.min(u0, u1), v + 0.03, Math.max(u0, u1), v + 0.03, 0.005, x.lw * 1.4, '#14120e', 0.6); } return s2; };
    const sill = (u, v, ww) => x => x.line(u - ww / 2 - 0.1, v - 0.04, u + ww / 2 + 0.1, v - 0.04, 0.07, x.lw * 3, '#4a463c') + x.line(u - ww / 2 - 0.1, v - 0.01, u + ww / 2 + 0.1, v - 0.01, 0.08, x.lw, '#c8c0b0', 0.5);
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone2, {
      front: [courses(21), quoins, band(0, 0.5, STONE3), win(-1.6, 1.4, 0.9, 3.8, { shape: 'pointed' }), win(1.6, 1.4, 0.9, 3.8, { shape: 'pointed' }), hood(-1.6, 1.4, 0.9, 3.8), hood(1.6, 1.4, 0.9, 3.8), sill(-1.6, 1.4, 0.9), sill(1.6, 1.4, 0.9),
        door(0, 1.1, 2.3, { leaves: 1, hinge: 'right', swing: 80, plank: true, depth: 7, fire: 'forge', inner: scriptInside }), hood(0, 0, 1.1, 2.3), win(0, 7.0, 0.8, 0.8, { shape: 'circle' })],
      left: [courses(22), band(0, 0.5, STONE3), ...LZ.map(z => win(z - d / 2, 2, 0.8, 2.8, { shape: 'pointed' }))], right: [courses(23), band(0, 0.5, STONE3), ...LZ.map(z => win(z - d / 2, 2, 0.8, 2.8, { shape: 'pointed' }))], back: [courses(24), band(0, 0.5, STONE3)] })],
      roof(-w, w, h, rise, 0, d, mats.slate));
    // the bellcote: its opening and the bell hanging in it, its rope down the gable
    unit(b, [box(-0.5, 0.5, h + rise - 0.4, h + rise + 1.3, 0.1, 0.9, mats.stone2, { front: [win(0, 0.6, 0.5, 0.9, { lit: false }), x => { const c = x.P(0, 0.95, 0.15); if (!c) return ''; const R = 0.17 * x.pxm; return `<path d="M${f1(c[0] - R)} ${f1(c[1] + R)} Q${f1(c[0] - R * 0.9)} ${f1(c[1] - R * 0.6)} ${f1(c[0])} ${f1(c[1] - R)} Q${f1(c[0] + R * 0.9)} ${f1(c[1] - R * 0.6)} ${f1(c[0] + R)} ${f1(c[1] + R)} Z" fill="#5a4a2a" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/><path d="M${f1(c[0] - R * 0.6)} ${f1(c[1] - R * 0.3)} Q${f1(c[0] - R * 0.5)} ${f1(c[1] + R * 0.6)} ${f1(c[0] - R * 0.7)} ${f1(c[1] + R * 0.9)}" stroke="#c8b070" stroke-width="${f1(x.lw)}" fill="none" opacity="0.6"/>`; }] })],
      [slab([[-0.75, h + rise + 1.3, 0], [0, h + rise + 1.9, 0], [0, h + rise + 1.9, 1.0], [-0.75, h + rise + 1.3, 1.0]], mats.slate), slab([[0.75, h + rise + 1.3, 1.0], [0, h + rise + 1.9, 1.0], [0, h + rise + 1.9, 0], [0.75, h + rise + 1.3, 0]], mats.slate)], { bias: -0.5 });
    // buttresses down both sides between the lancets (each drawn only when its wall faces the camera, else it would sort
    // over the front)
    const warm = (op) => x => { const q = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, x.vmax], [x.umin, x.vmax]], 0.002); if (!q) return ''; const [a2, b2] = ybox(q); return `<path d="${P2(q)}" fill="${lin(0, a2, 0, b2, [[0, '#ffb060', op * 0.4], [1, '#ffb060', op]])}"/>`; };   // the lantern and the windows' light on the stone
    const butt = (x0, x1, z0, z1, hh = 3.4) => box(x0, x1, 0, hh, z0, z1, mats.stone2, { front: [courses(Math.round(x0 * 10 + z0 * 7 + 220), 0.3), warm(0.4)], left: [courses(Math.round(x0 * 7 + z0 * 10 + 320), 0.3), warm(0.3)], right: [courses(Math.round(x0 * 9 + z0 * 3 + 420), 0.3), warm(0.3)], top: [courses(Math.round(x0 * 3 + z0 * 9 + 520))] });
    for (const z of [0.6, 3.25, 5.75, 8.4]) for (const sg of [-1, 1]) { unit(b, [butt(Math.min(sg * w, sg * (w + 0.5)), Math.max(sg * w, sg * (w + 0.5)), z - 0.25, z + 0.25)], [], { bias: -0.1 }); const u = b.units[b.units.length - 1], d0 = u.draw, p0 = b.W([sg * w, 0, z]), n = b.Wd([sg, 0, 0]);
      u.draw = () => ((camW[0] - p0[0]) * n[0] + (camW[2] - p0[2]) * n[2] > 0 ? d0() : ''); }
    sign(b, w - 0.4, 3.4, 'quill');
    pool(b, -1.8, -1.6, 2.2, 0.5);
    // Lucan's lantern on an iron bracket over his desk, its light down on the page; a parchment frame against the wall
    // under the right lancet, a skin laced into it scraped pale; a bench with books strapped for carrying, a water butt
    unit(b, [], [], { c: [-2.1, 1.6, -0.3], bias: -0.6, post: () => { const a = b.W([-2.45, 2.65, 0]), c2 = b.W([-2.0, 2.65, -0.6]), lp = b.W([-2.0, 2.3, -0.6]), pw = pxmAt(lp); let s2 = seg(lineW(a, c2), Math.max(1.5, 0.04 * pw), '#1e1e24') + seg(lineW(b.W([-2.45, 2.3, 0]), b.W([-2.2, 2.65, -0.33])), Math.max(1, 0.025 * pw), '#1e1e24') + seg(lineW(c2, b.W([-2.0, 2.43, -0.6])), Math.max(1, 0.015 * pw), '#1e1e24');
      const q = ptW(lp); if (q) { const L = 0.13 * pw, H2 = 0.24 * pw; s2 += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(2.2 * pw)}" fill="${rad(q[0], q[1], 2.2 * pw, [[0, '#ffc070', 0.35], [0.4, '#ffa050', 0.12], [1, '#ffa050', 0]])}"/><path d="M${f1(q[0] - L)} ${f1(q[1] - H2 / 2)} L${f1(q[0] + L)} ${f1(q[1] - H2 / 2)} L${f1(q[0] + L * 0.85)} ${f1(q[1] + H2 / 2)} L${f1(q[0] - L * 0.85)} ${f1(q[1] + H2 / 2)} Z" fill="#ffd890" stroke="#1e1e24" stroke-width="${f1(Math.max(1.5, 0.025 * pw))}"/><path d="M${f1(q[0])} ${f1(q[1] - H2 / 2)} L${f1(q[0])} ${f1(q[1] + H2 / 2)}" stroke="#1e1e24" stroke-width="${f1(Math.max(1, 0.015 * pw))}"/><path d="M${f1(q[0] - L * 1.2)} ${f1(q[1] - H2 / 2)} L${f1(q[0])} ${f1(q[1] - H2 * 0.85)} L${f1(q[0] + L * 1.2)} ${f1(q[1] - H2 / 2)} Z" fill="#1e1e24" stroke="${INK}" stroke-width="1"/>`; }
      return s2; } });
    unit(b, [], [], { c: [1.75, 0.8, -0.25], bias: -0.55, post: () => { const fr = [[1.05, 0.05, -0.42], [2.35, 0.05, -0.42], [2.25, 1.35, -0.12], [1.15, 1.35, -0.12]].map(p => ptW(b.W(p))); if (fr.some(v => !v)) return ''; const pw = pxmAt(b.W([1.7, 0.7, -0.3])), ln = (a, c, wd, col) => `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])}" stroke="${col}" stroke-width="${f1(wd)}" stroke-linecap="round"/>`;
      const sk = [[1.25, 0.2, -0.38], [1.7, 0.12, -0.4], [2.15, 0.22, -0.37], [2.08, 0.75, -0.26], [2.12, 1.22, -0.16], [1.7, 1.17, -0.17], [1.28, 1.24, -0.16], [1.33, 0.7, -0.27]].map(p => ptW(b.W(p))); let s2 = '';
      s2 += `<path d="M${sk.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="#e0d4b4" stroke="${INK}" stroke-width="1.4"/><path d="M${sk.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="url(#mottle)" opacity="0.6"/>`;
      for (let k = 0; k < 8; k++) { const a = sk[k], c = fr[[0, 0, 1, 1, 2, 2, 3, 3][k]]; s2 += ln(a, [(a[0] * 0.3 + c[0] * 0.7), (a[1] * 0.3 + c[1] * 0.7)], Math.max(1, 0.012 * pw), '#8a7a5a'); }
      for (let k = 0; k < 4; k++) s2 += ln(fr[k], fr[(k + 1) % 4], 0.07 * pw + 2, INK) + ln(fr[k], fr[(k + 1) % 4], 0.07 * pw, '#5a3e26');
      return s2; } });
    unit(b, [box(1.0, 2.5, 0.42, 0.48, -1.55, -1.2, mats.wood, {}), box(1.05, 1.13, 0, 0.42, -1.5, -1.25, mats.wood, {}), box(2.37, 2.45, 0, 0.42, -1.5, -1.25, mats.wood, {})], [], { bias: -0.4 });
    unit(b, [prismN(2.6, -0.45, 0.34, 10, 0, 0.9, mats.wood, () => [x => x.line(x.umin, 0.15, x.umax, 0.15, 0.01, x.lw * 2, '#2a2a30') + x.line(x.umin, 0.75, x.umax, 0.75, 0.01, x.lw * 2, '#2a2a30')], M('#14181e'))], [], { bias: -0.45 });
    const extras = [['roll', [1.4, 0.48, -1.38], 1, 0], ['roll', [1.75, 0.48, -1.4], 1, 1], ['candles', [2.2, 0.48, -1.38], 1, 2], ['sack', [-0.95, 0, -0.45], 1, 6], ['cat', [0.55, 0.16, -0.3], -1], ['crow', [-0.3, h + rise + 1.95, 0.5], 1]];
    return { b, top: h + rise + 2, door: [0, -1.5], extras, keeper: { key: 'lucan', at: [-2.3, 0, -1.05] } };
  };
  B.sacristy = (az, r, yaw = 0) => {   // small, of dark red sandstone with pale quoins: a wheel window, the iron-bound door open on the treasury, Ide at the relic case under a pentice, the votive stand blazing, barred windows down the sides
    const b = Building(az, r, 31, yaw), w = 2.2, h = 5, rise = 2.6, d = 7;
    b.stone = 'red';
    const pale = x => { let s2 = ''; for (const sg of [-1, 1]) for (let k = 0; k * 0.4 < h - 0.1; k++) { const v = k * 0.4, L = k % 2 ? 0.34 : 0.56, u0 = sg * w, u1 = sg * (w - L), q = x.proj([[Math.min(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.38], [Math.min(u0, u1), v + 0.38]], 0.004);
      if (q) s2 += `<path d="${P2(q)}" fill="${mix('#8a8270', '#b8ac90', ((k * 5) % 7) / 10)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`; } return s2; };
    // a moulded ring round the wheel window, a label over the door, iron bars in the side windows
    const ring2 = (v, R0) => x => { let s2 = ''; for (let k = 0; k < 24; k++) { const a0 = k / 24 * Math.PI * 2, a1 = (k + 1) / 24 * Math.PI * 2; s2 += x.line(Math.cos(a0) * R0, v + Math.sin(a0) * R0, Math.cos(a1) * R0, v + Math.sin(a1) * R0, 0.05, x.lw * 3, '#3a3028') + (Math.sin(a0) > 0.2 ? x.line(Math.cos(a0) * (R0 + 0.03), v + Math.sin(a0) * (R0 + 0.03), Math.cos(a1) * (R0 + 0.03), v + Math.sin(a1) * (R0 + 0.03), 0.06, x.lw, '#c8b8a0', 0.5) : ''); } return s2; };
    const bars = (u, v, ww, hh) => x => { let s2 = ''; for (let k = 1; k < 4; k++) s2 += x.line(u - ww / 2 + k * ww / 4, v, u - ww / 2 + k * ww / 4, v + hh, 0.03, Math.max(1.2, 0.025 * x.pxm), '#1e1e24'); return s2 + x.line(u - ww / 2, v + hh * 0.45, u + ww / 2, v + hh * 0.45, 0.03, Math.max(1.2, 0.025 * x.pxm), '#1e1e24'); };
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone, { front: [courses(31), pale, win(0, 3.4, 1.1, 1.1, { shape: 'circle' }), ring2(3.95, 0.66), door(0, 1.1, 2.3, { leaves: 1, swing: 80, plank: true, depth: 6, fire: 'forge', inner: sacInside })],
      left: [courses(32), win(-1, 1.8, 0.6, 1.5), bars(-1, 1.8, 0.6, 1.5)], right: [courses(33), win(1, 1.8, 0.6, 1.5), bars(1, 1.8, 0.6, 1.5)], back: [courses(34)] })],
      roof(-w, w, h, rise, 0, d, mats.slate));
    sign(b, w - 0.3, 3.3, 'relic');
    pool(b, 0.6, -1.3, 2.2, 0.55);
    // the pentice over the relic case: a slate lean-to on two iron brackets off the wall, left of the door
    unit(b, [], [slab([[-2.15, 2.25, 0], [-0.68, 2.25, 0], [-0.68, 2.02, -0.75], [-2.15, 2.02, -0.75]], mats.slate)], { bias: -0.35 });
    unit(b, [], [], { c: [-1.4, 2.1, -0.4], bias: -0.34, post: () => { let s2 = ''; for (const x0 of [-2.0, -0.82]) { const a = b.W([x0, 1.7, 0]), c2 = b.W([x0, 2.06, -0.7]), m2 = b.W([x0, 2.12, 0]), pw = pxmAt(a); s2 += seg(lineW(a, c2), Math.max(1.5, 0.03 * pw), '#1e1e24') + seg(lineW(m2, c2), Math.max(1.2, 0.025 * pw), '#1e1e24'); } return s2; } });
    // the votive stand right of the door: an iron frame of three tiers of prickets, a candle on most, wax run down
    // the bars, a box for alms at its foot; its light warm on the red stone; a holy-water stoup on a corbel by the door
    unit(b, [], [], { c: [1.45, 0.8, -0.55], bias: -0.5, post: () => { let s2 = ''; const P3 = p => ptW(b.W(p)), pw = pxmAt(b.W([1.45, 0.8, -0.55])), r = rng(33), fl = 1 + 0.05 * Math.sin(T * 5);
      const L = (a, c2, wd, col) => { const A = P3(a), C2 = P3(c2); return A && C2 ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(C2[0])} ${f1(C2[1])}" stroke="${col}" stroke-width="${f1(wd)}" stroke-linecap="round"/>` : ''; };
      const gc = P3([1.45, 1.0, -0.55]); if (gc) s2 += `<circle cx="${f1(gc[0])}" cy="${f1(gc[1])}" r="${f1(2.4 * pw)}" fill="${rad(gc[0], gc[1], 2.4 * pw, [[0, '#ffc070', 0.4 * fl], [0.4, '#ffa050', 0.14], [1, '#ffa050', 0]])}"/>`;
      for (const x0 of [0.95, 1.95]) s2 += L([x0, 0, -0.55], [x0, 1.15, -0.55], 0.035 * pw + 2, INK) + L([x0, 0, -0.55], [x0, 1.15, -0.55], 0.035 * pw, '#24242c');
      const tiers = [[0.6, -0.4], [0.85, -0.55], [1.1, -0.7]];
      for (const [y, z] of tiers) { s2 += L([0.95, y, z], [1.95, y, z], 0.03 * pw + 2, INK) + L([0.95, y, z], [1.95, y, z], 0.03 * pw, '#2e2e36');
        for (let k = 0; k < 7; k++) { const x0 = 1.02 + k * 0.145, lit = r() < 0.8, hh = 0.05 + r() * 0.12, p = P3([x0, y, z]), tp = P3([x0, y + hh, z]); if (!p || !tp) continue;
          s2 += `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(tp[0])} ${f1(tp[1])}" stroke="#efe4c8" stroke-width="${f1(0.025 * pw)}" stroke-linecap="round"/>`;
          if (r() < 0.5) s2 += `<path d="M${f1(p[0])} ${f1(p[1])} l${f1(0.01 * pw)} ${f1(0.05 * pw)}" stroke="#e8dcc0" stroke-width="${f1(0.012 * pw)}" stroke-linecap="round" opacity="0.8"/>`;
          if (lit) s2 += `<circle cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.025 * pw)}" r="${f1(0.06 * pw)}" fill="#ffd890" opacity="0.4"/><ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.025 * pw)}" rx="${f1(0.008 * pw + 0.5)}" ry="${f1(0.022 * pw * (1 + 0.2 * Math.sin(T * 9 + k * 2)))}" fill="#fff0b8"/>`; } }
      const bx = [[1.25, 0, -0.42], [1.65, 0, -0.42], [1.65, 0.3, -0.42], [1.25, 0.3, -0.42]].map(P3); if (!bx.some(v => !v)) s2 += `<path d="M${bx.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="#4a3220" stroke="${INK}" stroke-width="1.4"/>` + L([1.3, 0.27, -0.43], [1.6, 0.27, -0.43], 1.4, '#24242c');
      const st = P3([0.82, 1.05, -0.08]); if (st) { const R0 = 0.13 * pw; s2 += `<path d="M${f1(st[0] - R0 * 0.35)} ${f1(st[1] + R0 * 0.5)} L${f1(st[0] + R0 * 0.35)} ${f1(st[1] + R0 * 0.5)} L${f1(st[0])} ${f1(st[1] + R0 * 1.5)} Z" fill="#6a6458" stroke="${INK}" stroke-width="1.2"/><path d="M${f1(st[0] - R0)} ${f1(st[1] - R0 * 0.3)} Q${f1(st[0])} ${f1(st[1] + R0 * 1.1)} ${f1(st[0] + R0)} ${f1(st[1] - R0 * 0.3)} Z" fill="#8a8270" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${f1(st[0])}" cy="${f1(st[1] - R0 * 0.3)}" rx="${f1(R0)}" ry="${f1(R0 * 0.3)}" fill="#2a3448" stroke="${INK}" stroke-width="1.1"/>`; }
      return s2; } });
    const extras = [['candles', [-0.6, 0.12, -0.25], 1, 3], ['candles', [0.55, 0.12, -0.3], 1, 5], ['crow', [0.3, h + rise + 0.05, 1.2], -1], ['cat', [-1.95, 0, -1.1], 1]];
    return { b, top: h + rise + 0.4, door: [0, -1.3], extras, keeper: { key: 'ide', at: [-1.85, 0, -0.95] } };
  };
  B.chapter = (az, r, yaw = 0) => {   // the octagonal chapter house of flint and pale ashlar: a tall traceried window in every face, a gabled porch on the front with the door and the banners, a corbel table under the eaves, the slate spire with hip rolls and a gilt cross; Prior Aldric at the charter's lectern by the porch
    const R = 4.2, n = 8, h = 6.4, cz = R * Math.cos(Math.PI / n), fw = 2 * R * Math.sin(Math.PI / n), b = Building(az, r, 41, yaw), FRONT = 7;   // ngon's face 7 is the one facing the yard
    b.stone = 'flint';
    // dressed angles: long-and-short pale quoins up both edges of every face
    const angles = x => { let s2 = ''; for (const sg of [-1, 1]) for (let k = 0; k * 0.4 < h - 0.1; k++) { const v = k * 0.4, L = k % 2 ? 0.3 : 0.5, u0 = sg * fw / 2, u1 = sg * (fw / 2 - L), q = x.proj([[Math.min(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.38], [Math.min(u0, u1), v + 0.38]], 0.004);
      if (q) s2 += `<path d="${P2(q)}" fill="${mix('#9a9480', '#c8bca0', ((k * 3) % 5) / 6)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`; } return s2; };
    // a string course at the sills and a corbel table under the eaves: a row of carved blocks carrying the wall-head
    const string = v => x => { const q = x.proj([[x.umin - 0.1, v], [x.umax + 0.1, v], [x.umax + 0.1, v + 0.14], [x.umin - 0.1, v + 0.14]], 0.03); return q ? `<path d="${P2(q)}" fill="#a8a088" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(x.umin - 0.1, v + 0.13, x.umax + 0.1, v + 0.13, 0.035, x.lw, '#e0d8c0', 0.5) : ''; };
    const corbels = x => { let s2 = ''; const q0 = x.proj([[x.umin, h - 0.32], [x.umax, h - 0.32], [x.umax, h], [x.umin, h]], 0.06); if (q0) s2 += `<path d="${P2(q0)}" fill="#a8a088" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      for (let u = x.umin + 0.2; u < x.umax - 0.1; u += 0.4) { const q = x.proj([[u - 0.08, h - 0.6], [u + 0.08, h - 0.6], [u + 0.1, h - 0.32], [u - 0.1, h - 0.32]], 0.05); if (q) s2 += `<path d="${P2(q)}" fill="#9a9278" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; const sh = x.proj([[u + 0.1, h - 0.6], [u + 0.18, h - 0.6], [u + 0.18, h - 0.32], [u + 0.1, h - 0.32]], 0.004); if (sh) s2 += `<path d="${P2(sh)}" fill="#05060a" opacity="0.35"/>`; }
      return s2; };
    // the windows: two pointed lights under a quatrefoil in a pointed head, a hood mould over, lit warm from inside
    const tracery = (v0, ww, hh) => x => { let s2 = ''; const lw2 = Math.max(1.5, 0.05 * x.pxm), top = v0 + hh, sp = top - ww * 0.62;
      s2 += x.line(0, v0, 0, sp + ww * 0.05, 0.02, lw2, '#3a3428');
      for (const sg of [-1, 1]) { const cx = sg * ww / 4; for (let k = 0; k < 8; k++) { const a0 = Math.PI * k / 8, a1 = Math.PI * (k + 1) / 8; s2 += x.line(cx - Math.cos(a0) * ww / 4, sp + Math.sin(a0) * ww * 0.28, cx - Math.cos(a1) * ww / 4, sp + Math.sin(a1) * ww * 0.28, 0.02, lw2 * 0.8, '#3a3428'); } }
      const fc = [0, sp + ww * 0.42], fr = ww * 0.14; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const c = x.P(fc[0] + Math.cos(a) * fr * 0.7, fc[1] + Math.sin(a) * fr * 0.7, 0.02), rr = fr * 0.62 * x.pxm; if (c) s2 += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rr)}" fill="none" stroke="#3a3428" stroke-width="${f1(lw2 * 0.7)}"/>`; }
      s2 += x.line(-ww / 2, v0 + hh * 0.42, ww / 2, v0 + hh * 0.42, 0.02, lw2 * 0.6, '#3a3428', 0.8);
      const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, a = Math.PI * t; pts.push([-Math.cos(a) * (ww / 2 + 0.12), sp + Math.sin(a) * (ww * 0.72 + 0.1)]); }
      for (let k = 0; k < 12; k++) s2 += x.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 0.06, x.lw * 2.6, '#4a4438') + x.line(pts[k][0], pts[k][1] + 0.03, pts[k + 1][0], pts[k + 1][1] + 0.03, 0.07, x.lw, '#d8d0b8', 0.5);
      return s2; };
    unit(b, [prismN(0, cz, R, n, 0, h, mats.stone2, k => k === FRONT ? [courses(41 + k), angles, string(1.5), corbels, win(0, 4.6, 0.7, 0.7, { shape: 'circle' })]
      : [courses(41 + k), angles, string(1.5), win(0, 1.65, 1.1, 3.6, { shape: 'pointed' }), tracery(1.65, 1.1, 3.6), corbels])], [], {});
    // a stepped buttress at every angle, standing out radially, so the eight sides read from the yard (from the front
    // the porch hides one face and the side faces turn away: without them it read as a hexagon); weathered tops
    for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + Math.PI / n + k * 2 * Math.PI / n, rd = [Math.cos(a), Math.sin(a)], tg = [-Math.sin(a), Math.cos(a)], at = (r0, t0, y) => [rd[0] * r0 + tg[0] * t0, y, cz + rd[1] * r0 + tg[1] * t0];
      const stage = (r0, r1, hw, y0, y1, yTop, sd) => { const q = [at(r0, -hw, y0), at(r1, -hw, y0), at(r1, hw, y0), at(r0, hw, y0)], u = [at(r0, -hw, yTop), at(r1, -hw, y1), at(r1, hw, y1), at(r0, hw, yTop)];
        const bm = mats.stone2, edge = x => { let s2 = ''; for (const sg of [-1, 1]) for (let j = 0; j * 0.4 < x.vmax; j++) { const L = j % 2 ? 0.14 : 0.24, u0 = sg > 0 ? x.umax - L : x.umin, qq = x.proj([[u0, j * 0.4 + 0.02], [u0 + L, j * 0.4 + 0.02], [u0 + L, j * 0.4 + 0.38], [u0, j * 0.4 + 0.38]], 0.004); if (qq) s2 += `<path d="${P2(qq)}" fill="${mix('#9a9480', '#c8bca0', ((j * 3 + sd) % 5) / 6)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; } return s2; };
        return solid([F([q[1], q[2], u[2], u[1]], bm, [courses(sd), edge]), F([q[0], q[1], u[1], u[0]], bm, [courses(sd + 1), edge]), F([q[2], q[3], u[3], u[2]], bm, [courses(sd + 2), edge]), F([u[0], u[1], u[2], u[3]], M('#8a8474'), [])]); };
      unit(b, [stage(R - 0.15, R + 0.65, 0.26, 0, 2.4, 2.75, 400 + k * 7), stage(R - 0.15, R + 0.38, 0.22, 2.42, 4.9, 5.2, 460 + k * 7)], [], { bias: -0.05, c: [rd[0] * (R + 0.4), 2, cz + rd[1] * (R + 0.4)] }); }
    // the spire: slate, hip rolls of lead down its eight edges, a gilt cross on top
    unit(b, [pyramidN(0, cz, R + 0.45, n, h, 6.2, mats.slate)], [], { bias: -0.01, post: () => { let s2 = ''; const ap = b.W([0, h + 6.2, cz]);
      // (only the hips between two faces at least one of which faces us: the far ones would show through the slates)
      const fn = k => { const a0 = -Math.PI / 2 + Math.PI / n + k * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, m = b.W([Math.cos((a0 + a1) / 2) * R, h + 1, cz + Math.sin((a0 + a1) / 2) * R]), nn = b.Wd([Math.cos((a0 + a1) / 2), 0.7, Math.sin((a0 + a1) / 2)]); return (camW[0] - m[0]) * nn[0] + (camW[1] - m[1]) * nn[1] + (camW[2] - m[2]) * nn[2] > 0; };
      for (let k = 0; k < n; k++) { if (!fn(k) && !fn((k + n - 1) % n)) continue; const a = -Math.PI / 2 + Math.PI / n + k * 2 * Math.PI / n, e = b.W([Math.cos(a) * (R + 0.45), h, cz + Math.sin(a) * (R + 0.45)]); s2 += seg(lineW(e, ap), Math.max(1.5, 0.08 * pxmAt(e)), '#5a6068'); }
      const c0 = b.W([0, h + 6.1, cz]), c1 = b.W([0, h + 7.3, cz]), pw = pxmAt(c0); s2 += seg(lineW(c0, c1), Math.max(2, 0.08 * pw), '#d8b070') + seg(lineW(b.W([-0.35, h + 6.9, cz]), b.W([0.35, h + 6.9, cz])), Math.max(2, 0.07 * pw), '#d8b070');
      return s2; } });
    b.units[b.units.length - 1].c = [0, 2, cz];   // the spire goes on after its walls
    soffit(b, 0, cz, R, R + 0.45, n, h);
    // the porch: a gabled stone vestibule on the front, its pointed door in three moulded orders, the door open on the
    // chapter beyond, the banners of the house either side, notices pinned by the door, a stone bench inside each side
    const PW = 1.45, PD = 1.9, PH = 3.7, PR = 1.5;
    const orders = x => { let s2 = ''; for (const [ex, col] of [[0.32, '#8a8270'], [0.2, '#a8a088'], [0.09, '#c0b8a0']]) { const ww = 1.2 + ex * 2, top = 2.6 + ex, sp = top - ww * 0.55, pts = [[-ww / 2, 0], [-ww / 2, sp]];
        for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; pts.push([-Math.cos(a) * ww / 2, sp + Math.sin(a) * (top - sp)]); } pts.push([ww / 2, 0]);
        const q = x.proj(pts, 0.01 + ex * 0.02); if (q) s2 += `<path d="${P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; }
      return s2; };
    const notices = x => { let s2 = ''; const r = rng(44); for (const [u, v, ww, hh] of [[-0.95, 1.45, 0.24, 0.32], [-0.98, 1.05, 0.2, 0.26], [0.92, 1.35, 0.26, 0.3]]) { const q = x.proj([[u - ww / 2, v], [u + ww / 2, v + 0.02], [u + ww / 2, v + hh], [u - ww / 2, v + hh - 0.01]], 0.012); if (!q) continue;
      s2 += `<path d="${P2(q)}" fill="${mix('#e0d4b0', '#b8a880', r())}" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; for (let k = 1; k < 5; k++) s2 += x.line(u - ww * 0.35, v + hh * k / 6, u + ww * (0.1 + r() * 0.25), v + hh * k / 6, 0.013, Math.max(0.7, 0.008 * x.pxm), '#3a2a20', 0.6);
      const p = x.P(u, v + hh - 0.03, 0.014); if (p) s2 += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1, 0.012 * x.pxm))}" fill="#3a3a42"/>`; } return s2; };
    unit(b, [house(-PW, PW, 0, PH, PR, -PD, 0.05, mats.stone2, { front: [courses(49), orders, door(0, 1.2, 2.6, { shape: 'pointed', leaves: 2, swing: 70, plank: true, depth: 6, fire: 'forge', inner: chapInside }), banner(-1.05, 2.9, 0.34, 1.5), banner(1.05, 2.9, 0.34, 1.5, '#2a3a5a'), notices, win(0, PH + 0.55, 0.35, 0.35, { shape: 'circle', lit: false })],
      left: [courses(48), win(0, 1.2, 0.35, 0.8, { shape: 'pointed' })], right: [courses(47), win(0, 1.2, 0.35, 0.8, { shape: 'pointed' })] })], roof(-PW, PW, PH, PR, -PD, 0.05, mats.slate, 0.3));
    bargeboards(b, PW, PH, PR, -PD - 0.05, 0.3, '#8a8474', false); ridgeCaps(b, PH + PR + 0.08, -PD - 0.3, 0.1, '#3a3e48', 41);
    pool(b, 0, -2.9, 2.4, 0.4);
    // votive stubs either side of the porch step, a crow on the wall-head
    const extras = [['crow', [2.8, h + 0.05, cz - 2.6], -1], ['candles', [0.85, 0, -2.05], 1, 4], ['candles', [-0.85, 0, -2.05], 1, 6]];
    return { b, top: h + 7.4, door: [0, -2.7], extras, keeper: { key: 'aldric', at: [-2.65, 0, -1.25] } };
  };
  B.guesthouse = (az, r, yaw = 0) => {   // stone below, three storeys of timber over a jetty, every window lit, a porch with a lantern
    const b = Building(az, r, 51, yaw), w = 3.2, d = 8, j = 0.45;
    b.stone = 'rubble';
    // the jetty: the upper storeys' floor joists run out over the stone wall, their squared ends showing in a row along
    // the bottom of the timber front, its underside boarded (only the overhang: the rest sits on the wall), braced at the
    // corners and once between the door and the window by curved brackets off the stone
    const jetty = x => { let s2 = ''; for (let u = -3.2; u <= 3.25; u += 0.45) { const q = x.proj([[u - 0.07, 0.03], [u + 0.07, 0.03], [u + 0.07, 0.19], [u - 0.07, 0.19]], 0.04); if (q) s2 += `<path d="${P2(q)}" fill="#3a281a" stroke="${INK}" stroke-width="${f1(x.lw * 0.7)}"/>`; }
      return s2 + x.line(-3.35, 0.22, 3.35, 0.22, 0.03, x.lw * 1.4, '#2a1c12'); };
    unit(b, [box(-w, w, 0, 2.7, 0, d, mats.stone, { front: [courses(51), door(-1.0, 1.1, 2.2, { shape: 'rect', leaves: 1, hinge: 'right', swing: 85, plank: true, depth: 8, fire: 'forge', inner: guestInside }), win(1.7, 0.9, 0.9, 1.1, { shape: 'rect' })], left: [courses(52)], right: [courses(53), win(-1.5, 0.9, 0.8, 1.0, { shape: 'rect' })], back: [courses(54)] }),
      house(-w - 0.15, w + 0.15, 2.7, 8.2, 3.6, -j, d, mats.plaster, { front: [jetty, timber([-3.3, -1.1, 1.1, 3.3], [2.95, 5.55, 8.0], [[-3.3, 4.85, -2.85, 5.5], [-1.1, 4.85, -1.55, 5.5], [1.1, 4.85, 1.55, 5.5], [3.3, 4.85, 2.85, 5.5], [-3.3, 7.35, -2.85, 8.0], [3.3, 7.35, 2.85, 8.0]]), ...[-2.2, 0, 2.2].flatMap(u => [win(u, 0.9, 0.8, 1.1, { shape: 'rect' }), win(u, 3.5, 0.8, 1.1, { shape: 'rect' })]), win(0, 6.2, 0.7, 0.9)],
        left: [timber([0.5, 3, 5.5, 8], [2.95, 5.55]), win(-1.2, 1, 0.7, 1, { shape: 'rect' })], right: [timber([0.5, 3, 5.5, 8], [2.95, 5.55]), win(1.2, 1, 0.7, 1, { shape: 'rect' }), win(-1.2, 3.6, 0.7, 1, { shape: 'rect' })], back: [timber([-2, 0, 2], [2.95, 5.55])] })],
      roof(-w - 0.15, w + 0.15, 8.2, 3.6, -j, d, mats.tile));
    const soff = x => { let s2 = ''; for (let k = 0; k < 16; k++) { const t = (k + 0.5) / 16; s2 += x.line(x.umin + t * (x.umax - x.umin), 0, x.umin + t * (x.umax - x.umin), x.vmax, 0.004, x.lw * 0.8, '#140c08', 0.8); } return s2; };
    unit(b, [], [slab([[-w - 0.15, 2.7, -j], [w + 0.15, 2.7, -j], [w + 0.15, 2.7, 0], [-w - 0.15, 2.7, 0]], mats.timber, [soff]), slab([[-w - 0.15, 2.7, 0], [-w, 2.7, 0], [-w, 2.7, d], [-w - 0.15, 2.7, d]], mats.timber), slab([[w, 2.7, 0], [w + 0.15, 2.7, 0], [w + 0.15, 2.7, d], [w, 2.7, d]], mats.timber)], { bias: -0.05 });
    unit(b, [], [], { c: [0, 2.4, -0.2], bias: -0.25, post: () => { let s2 = ''; for (const x of [-w + 0.05, 0.55, w - 0.05]) { const pts = [[x, 1.95, 0.01], [x, 2.3, -0.08], [x, 2.55, -0.25], [x, 2.69, -j + 0.04]].map(p => ptW(b.W(p))); if (pts.some(v => !v)) continue; const pw = pxmAt(b.W([x, 2.4, -0.2])), dd = 'M' + pts.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L');
      s2 += `<path d="${dd}" stroke="${INK}" stroke-width="${f1(0.13 * pw + 2)}" fill="none" stroke-linejoin="round"/><path d="${dd}" stroke="#4a3220" stroke-width="${f1(0.13 * pw)}" fill="none" stroke-linejoin="round"/>`; } return s2; } });
    unit(b, [box(-1.95, -1.83, 0, 2.3, -1.0, -0.88, mats.timber, {}), box(-0.17, -0.05, 0, 2.3, -1.0, -0.88, mats.timber, {})], [slab([[-2.15, 2.25, -1.15], [0.15, 2.25, -1.15], [0.15, 2.62, -j + 0.02], [-2.15, 2.62, -j + 0.02]], mats.tile)], { bias: -0.3 });
    sign(b, w - 0.2, 3.7, 'bed');
    pool(b, -1, -1.6, 2.2, 0.4);
    // the chimney up the back gable from the hall's hearth (interior_guesthouse.js), smoke going up
    unit(b, [box(-0.15, 0.95, 0, 12.6, d - 0.1, d + 0.6, mats.stone2, { front: [courses(55)], left: [courses(56)], right: [courses(57)], back: [courses(58)] })], [], { bias: 0.5, post: smokeAt(b, [0.4, 12.8, d + 0.25], false) });
    // a bench under the window, travellers' things left by it: a pack, a staff, a shield; a horse-trough, a mounting block
    unit(b, [box(0.9, 2.6, 0.42, 0.5, -0.55, -0.2, mats.wood, {}), box(0.95, 1.05, 0, 0.42, -0.5, -0.25, mats.wood, {}), box(2.45, 2.55, 0, 0.42, -0.5, -0.25, mats.wood, {})], [], { bias: -0.4 });
    unit(b, [box(2.75, 3.25, 0, 0.5, -1.3, -0.8, M('#6a6258'), { front: [courses(59, 0.25)], top: [courses(60, 0.25)] })], [], { bias: -0.3 });
    unit(b, [], [], { c: [2.2, 0.8, -0.3], bias: -0.5, post: () => { const a = b.W([2.25, 0, -0.15]), c = b.W([2.05, 1.7, -0.08]), pw = pxmAt(a); let s2 = seg(lineW(a, c), Math.max(1.5, 0.035 * pw), '#5a3e26');
      const sc = ptW(b.W([1.45, 0.55, -0.1])); if (sc) { const R = 0.32 * pw; s2 += `<ellipse cx="${f1(sc[0])}" cy="${f1(sc[1])}" rx="${f1(R * 0.8)}" ry="${f1(R)}" fill="#2e4a6a" stroke="${INK}" stroke-width="${f1(inkW(pw) * 1.4)}"/><path d="M${f1(sc[0])} ${f1(sc[1] - R)} L${f1(sc[0])} ${f1(sc[1] + R)} M${f1(sc[0] - R * 0.8)} ${f1(sc[1])} L${f1(sc[0] + R * 0.8)} ${f1(sc[1])}" stroke="#d8c8a0" stroke-width="${f1(R * 0.15)}"/><circle cx="${f1(sc[0])}" cy="${f1(sc[1])}" r="${f1(R * 0.18)}" fill="#6a6a74" stroke="${INK}" stroke-width="1"/>`; }
      return s2; } });
    const extras = [['sack', [1.9, 0.5, -0.38], 1, 5], ['sack', [-2.8, 0, -0.6], 1, 3], ['barrel', [-2.7, 0, -1.3], 1, 0], ['hen', [-2.0, 0, -2.7], 1, '#5a3a24'], ['cat', [3.0, 0.5, -1.05], -1]];
    return { b, top: 12.2, door: [-1, -1.5], extras, keeper: { key: 'hosteller', at: [0.55, 0, -1.55] } };
  };
  B.infirmarium = (az, r, yaw = 0) => {   // the long ward, gable to the yard (the hall inside runs away from the door to its altar): whitewashed, a hooded door, lancets down the right side between buttresses, herb beds
    const b = Building(az, r, 61, yaw), w = 3.5, h = 3.4, rise = 2.4, d = 12.1;
    b.stone = 'rubble';
    const LZ = [2.2, 5.0, 7.8, 10.3];   // the ward's lancets (interior_infirmarium.js), along the right wall
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.white, {
      front: [band(0, 0.6, STONE3), win(-2.05, 1.0, 0.6, 1.5, { shape: 'pointed' }), win(2.05, 1.0, 0.6, 1.5, { shape: 'pointed' }), win(0, 4.45, 0.75, 0.75, { shape: 'circle' }), door(0, 1.8, 2.75, { leaves: 2, swing: 62, plank: true, depth: 6, fire: 'forge', inner: wardInside })],
      back: [band(0, 0.6, STONE3), win(0, 3.3, 0.9, 0.9, { shape: 'circle' })],
      left: [band(0, 0.6, STONE3)],
      right: [band(0, 0.6, STONE3), ...LZ.map(z => win(z - d / 2, 1.25, 0.55, 1.75, { shape: 'pointed' }))] })],
      roof(-w, w, h, rise, 0, d, mats.slate, 0.45));
    // buttresses: at the front corners and between the lancets down both sides, stepped, stone
    const butt = (x0, z0, sx, sz) => box(Math.min(x0, x0 + sx), Math.max(x0, x0 + sx), 0, 2.6, Math.min(z0, z0 + sz), Math.max(z0, z0 + sz), mats.stone3, { front: [courses(Math.round(x0 * 10 + z0 * 7 + 200))], left: [courses(Math.round(x0 * 7 + z0 * 10 + 300))], right: [courses(Math.round(x0 * 9 + z0 * 3 + 400))] });
    // (each drawn only when its side wall faces the camera: otherwise it is behind the building and would sort over the front)
    for (const z of [3.6, 6.4, 9.05, 11.6]) for (const sg of [-1, 1]) { unit(b, [butt(sg * w, z - 0.25, sg * 0.45, 0.5)], [], { bias: -0.1 }); const u = b.units[b.units.length - 1], d0 = u.draw, p0 = b.W([sg * w, 0, z]), n = b.Wd([sg, 0, 0]);
      u.draw = () => ((camW[0] - p0[0]) * n[0] + (camW[2] - p0[2]) * n[2] > 0 ? d0() : ''); }
    unit(b, [], [slab([[-1.4, 2.95, -0.8], [1.4, 2.95, -0.8], [1.4, 3.3, 0], [-1.4, 3.3, 0]], mats.tile)], { bias: -0.4 });
    for (const u0 of [-4.6, 1.5]) unit(b, [box(u0, u0 + 3.1, 0, 0.45, -1.4, -0.5, mats.wood, { top: [x => { const q = x.proj([[x.umin + 0.06, 0.06], [x.umax - 0.06, 0.06], [x.umax - 0.06, x.vmax - 0.06], [x.umin + 0.06, x.vmax - 0.06]], 0.005); return q ? `<path d="${P2(q)}" fill="#2a2016"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.6"/>` : ''; }], front: [x => x.line(x.umin, 0.2, x.umax, 0.2, 0.005, x.lw * 0.8, '#1a120a', 0.6)] })], [], { bias: -0.5 });
    sign(b, -3.3, 2.45, 'mortar');
    pool(b, 0, -1.8, 2.4, 0.4);
    // a line of washed bandages and linen drying between two posts, sagging; the cloths lit by the windows
    unit(b, [box(2.1, 2.2, 0, 2.1, -2.0, -1.9, mats.timber, {}), box(4.6, 4.7, 0, 2.1, -2.0, -1.9, mats.timber, {})], [], { bias: -0.6 });
    unit(b, [], [], { c: [3.4, 1.7, -1.95], bias: -0.7, post: () => { let s2 = ''; const n = 12, pts = []; for (let k = 0; k <= n; k++) { const t = k / n; pts.push(b.W([2.15 + t * 2.5, 2.0 - Math.sin(t * Math.PI) * 0.22, -1.95])); }
      for (let k = 0; k < n; k++) s2 += seg(lineW(pts[k], pts[k + 1]), Math.max(1, inkW(pxmAt(pts[k]))), '#3a2a1a');
      const r = rng(61); for (let k = 1; k < n; k++) { if (r() < 0.25) continue; const a = pts[k], len = 0.35 + r() * 0.4, wd = 0.11 + r() * 0.08, q = projW([a, b.W([2.15 + k / n * 2.5 + wd, 2.0 - Math.sin(k / n * Math.PI) * 0.22, -1.95]), b.W([2.15 + k / n * 2.5 + wd + 0.02, 2.0 - Math.sin(k / n * Math.PI) * 0.22 - len, -1.95 + 0.03]), b.W([2.15 + k / n * 2.5 - 0.01, 2.0 - Math.sin(k / n * Math.PI) * 0.22 - len * 0.95, -1.95 + 0.03])]);
        if (q) s2 += `<path d="${P2(q)}" fill="${r() < 0.2 ? '#c8b8a0' : mix('#e8e0d0', '#ffd8a0', 0.15)}" stroke="${INK}" stroke-width="${f1(inkW(pxmAt(a)))}"/>` + (r() < 0.3 ? `<circle cx="${f1((q[2][0] + q[3][0]) / 2)}" cy="${f1((q[2][1] + q[3][1]) / 2 - 6)}" r="2.5" fill="#8a4a3a" opacity="0.4"/>` : ''); }
      return s2; } });
    // a stone mortar on a stump by the door, a bench under the windows with a pilgrim's bundle, bunches drying on pegs
    unit(b, [box(w + 0.1, w + 0.45, 0.42, 0.5, 0.5, 2.6, mats.wood, {}), box(w + 0.12, w + 0.43, 0, 0.42, 0.6, 0.7, mats.wood, {}), box(w + 0.12, w + 0.43, 0, 0.42, 2.4, 2.5, mats.wood, {})], [], { bias: -0.4 });
    unit(b, [prismN(-1.1, -1.5, 0.26, 9, 0, 0.5, mats.wood, () => [], M('#7a5a3a')), prismN(-1.1, -1.5, 0.2, 9, 0.5, 0.74, M('#8a8478'), () => [], M('#2a2620'))], [], { bias: -0.4 });
    const extras = [...[-4.3, -3.75, -3.15, -2.6, -1.95, 1.8, 2.4, 3.0, 3.55, 4.15].flatMap((u, k) => [['herb', [u, 0.45, -1.1], 1, 0], ['herb', [u + 0.27, 0.45, -0.7], 1, 0]]), ['sack', [w + 0.28, 0.5, 1.2], 1, 2], ['basket', [-0.6, 0, -1.9], 1], ['onions', [-1.25, 2.85, -0.35], 1, 2], ['onions', [1.25, 2.85, -0.35], 1, 4], ['cat', [w + 0.28, 0.5, 2.0], 1], ['hen', [1.2, 0, -2.9], -1, '#c8b8a0']];
    return { b, top: h + rise + 0.3, door: [0, -1.5], extras, keeper: { key: 'wenna', at: [-2.9, 0, -2.0] } };
  };
  B.smithy = (az, r, yaw = 0) => {   // a low stone forge, the furnace mouth glowing, a chimney with sparks, a trough
    const b = Building(az, r, 71, yaw), w = 3.5, h = 4.2, rise = 2.6, d = 7;
    b.stone = 'rubble';
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone3, { front: [courses(71), soot(-0.6, 2.6, 2.2, 1.7), voussoirs(-0.6, 3.0, 2.9, 711, 13), door(-0.6, 3.0, 2.9, { fire: 'forge', depth: 3.2, leaves: 0, inner: forgeInside }), win(2.4, 1.3, 0.7, 1.0, { shape: 'rect' }), win(0, 4.6, 0.8, 0.8, { shape: 'rect', lit: false, depth: 0.3 }), shutters(0, 4.6, 0.8, 0.8)],
      left: [courses(72), win(0, 1.3, 0.7, 1.0, { shape: 'rect' })], right: [courses(73)], back: [courses(74)] })], roof(-w, w, h, rise, 0, d, mats.tile));
    unit(b, [box(w, w + 1.1, 0, 8.4, 2.6, 3.8, mats.stone2, { front: [courses(75)], right: [courses(76)], back: [courses(77)], left: [courses(78)] })], [], { post: smokeAt(b, [w + 0.55, 8.6, 3.2], true) });
    unit(b, [box(-3.2, -1.8, 0, 0.7, -1.6, -0.9, mats.wood, { top: [x => { const q = x.proj([[x.umin + 0.08, 0.08], [x.umax - 0.08, 0.08], [x.umax - 0.08, x.vmax - 0.08], [x.umin + 0.08, x.vmax - 0.08]], 0.01); return q ? `<path d="${P2(q)}" fill="#3a4a5a"/>` : ''; }] })], [], { bias: -0.5 });
    sign(b, 1.2, 3.2, 'anvil');
    pool(b, -0.6, -1.8, 3.2, 0.55);
    // the roof: ridge tiles, a louvre on the ridge letting the forge's smoke out, bargeboards and a finial on the gable;
    // a tiled pentice over the window on two posts, sheltering the anvil
    ridgeCaps(b, h + rise + 0.08, -0.45, d + 0.45, '#6a3a2c', 71); louvre(b, h + rise, 4.6, true); bargeboards(b, w, h, rise, -0.48);
    unit(b, [box(1.32, 1.44, 0, 2.3, -1.12, -1.0, mats.timber, {}), box(3.5, 3.62, 0, 2.3, -1.12, -1.0, mats.timber, {})], [slab([[1.15, 2.62, 0], [3.75, 2.62, 0], [3.75, 2.28, -1.2], [1.15, 2.28, -1.2]], mats.tile, [roofLines])], { bias: -0.35 });
    // the yard work: an anvil on its oak stump, the quench barrel, iron bar stock leaning on the wall, a horseshoe nailed
    // over the forge mouth for luck, charcoal sacks by the chimney, a cart wheel waiting for its tyre
    const iron = M('#34343c'), ironL = M('#4a4a54');
    unit(b, [prismN(1.75, -1.6, 0.34, 9, 0, 0.55, mats.wood, () => [x => { let s2 = ''; for (let k = 0; k < 3; k++) s2 += x.line(x.umin, 0.12 + k * 0.15, x.umax, 0.13 + k * 0.15, 0.004, x.lw * 0.6, '#1a120a', 0.6); return s2; }], M('#7a5a3a')),
      box(1.52, 1.98, 0.55, 0.7, -1.74, -1.46, iron, {}), box(1.42, 2.08, 0.7, 0.84, -1.72, -1.48, ironL, { top: [x => x.line(x.umin + 0.05, x.vmax * 0.5, x.umax - 0.05, x.vmax * 0.5, 0.002, x.lw * 1.2, '#8a8a94', 0.8)] }),
      box(2.08, 2.32, 0.74, 0.82, -1.66, -1.54, ironL, {})], [], { bias: -0.6 });
    unit(b, [prismN(-1.25, -1.35, 0.32, 10, 0, 0.78, mats.wood, () => [x => x.line(x.umin, 0.16, x.umax, 0.16, 0.01, x.lw * 3, '#2a2a30') + x.line(x.umin, 0.62, x.umax, 0.62, 0.01, x.lw * 3, '#2a2a30')], M('#1a2430'))], [], { bias: -0.5 });
    unit(b, [box(2.75, 2.82, 0, 2.3, -0.12, -0.05, iron, {}), box(2.9, 2.96, 0, 2.15, -0.14, -0.06, iron, {}), box(3.04, 3.1, 0, 2.4, -0.1, -0.04, iron, {}), box(3.18, 3.23, 0, 1.9, -0.16, -0.1, iron, {})], [], { bias: -0.2 });
    // (a horseshoe over the mouth for luck would sit under the name board: it hangs on the chimney instead)
    const extras = [['sack', [4.2, 0, -0.6], 1, 0], ['sack', [4.65, 0, -0.2], -1, 1], ['sack', [3.95, 0, -1.2], 1, 0], ['crow', [3.5, 4.75, 0.3], -1, 0], ['hen', [0.9, 0, -2.8], -1, '#5a3a24']];
    return { b, top: h + rise + 0.3, door: [-0.6, -1.6], extras, keeper: { key: 'hild', at: [-2.65, 0, -2.2] } };
  };
  B.almonry = (az, r, yaw = 0) => {   // the stall: a counter under a striped awning, shelves lit inside, timber above, the purse board
    const b = Building(az, r, 81, yaw), w = 3, d = 7, j = 0.4;
    b.stone = 'grey';
    unit(b, [box(-w, w, 0, 3, 0, d, mats.stone, { front: [courses(81), door(-0.4, 3.4, 2.4, { shape: 'rect', leaves: 0, depth: 1.5, inner: (x, off) => { let s = ''; for (const v of [0.9, 1.5, 2.1]) s += x.line(-2, v, 1.3, v, off * 0.98, x.lw * 1.6, '#5a3a22'); for (const [u, v, c] of [[-1.6, 1.05, '#c88a3a'], [-1.2, 1.05, '#d8a84a'], [0.4, 1.65, '#8a5a30'], [0.8, 1.65, '#c88a3a'], [-0.6, 2.25, '#e8d0a0']]) { const p = x.P(u, v, off * 0.98); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.13 * x.pxm)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; } return s; } }),
      door(1.9, 0.8, 2.1, { shape: 'rect', open: false }), strapHinges(1.9, 0.8, [0.45, 1.65]), quoins(3, 85)], left: [courses(82), quoins(3, 86),
      x => { const q = x.proj([[0.6, 0.4], [1.7, 0.45], [1.68, 1.6], [0.62, 1.55]], 0.03); let s2 = q ? `<path d="${P2(q)}" fill="#4e3a26" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` : ''; for (const v of [0.68, 0.96, 1.24]) s2 += x.line(0.62, v, 1.69, v + 0.02, 0.035, x.lw * 0.7); return s2 + x.line(0.75, 0.5, 0.75, 1.5, 0.04, x.lw * 1.4, '#2a2a30') + x.line(1.55, 0.52, 1.55, 1.52, 0.04, x.lw * 1.4, '#2a2a30'); }],
      right: [courses(83), quoins(3, 87)], back: [courses(84)] }),
    house(-w - 0.1, w + 0.1, 3, 6.4, 2.8, -j, d, mats.plaster, { bottom: true, front: [timber([-3.1, -1.0, 1.0, 3.1], [3.3, 6.2], [[-3.1, 3.3, -1.0, 6.2], [3.1, 3.3, 1.0, 6.2]]), win(-2, 0.8, 0.8, 1.2, { shape: 'rect' }), win(2, 0.8, 0.8, 1.2, { shape: 'rect', lit: false }), win(0, 4.0, 0.6, 0.8)],
      left: [timber([0.5, 3, 5.5], [3.3])], right: [timber([0.5, 3, 5.5], [3.3]), win(0.5, 1, 0.7, 1, { shape: 'rect' })], back: [timber([-1.5, 1.5], [3.3])] })], roof(-w - 0.1, w + 0.1, 6.4, 2.8, -j, d, mats.tile));
    unit(b, [box(-2.2, 1.4, 0, 0.95, -0.7, 0, mats.wood, { front: [x => { let s = ''; for (let u = x.umin + 0.45; u < x.umax; u += 0.45) s += x.line(u, 0, u, 0.95, 0, x.lw * 0.6); return s; }] })], [], { bias: -0.6 });
    unit(b, [], [slab([[-2.4, 2.35, -1.4], [1.6, 2.35, -1.4], [1.6, 2.95, 0], [-2.4, 2.95, 0]], M('#b8ac90', { tex: false }), [x => { let s = ''; for (let k = 0; k < 8; k += 2) { const q = x.proj([[x.umin + k * (x.umax - x.umin) / 8, -1], [x.umin + (k + 1) * (x.umax - x.umin) / 8, -1], [x.umin + (k + 1) * (x.umax - x.umin) / 8, x.vmax + 1], [x.umin + k * (x.umax - x.umin) / 8, x.vmax + 1]], 0.01); if (q) s += `<path d="${P2(q)}" fill="#6a2824"/>`; } return s; }])], { bias: -0.7 });
    // ---- hand detail (2026-12-05 detail pass): the timbers that carry it, the roof's edges, its chimney, its repairs
    const grain = x => { let s2 = ''; const r = rng(x.seed || 3); for (let k = 0; k < 4; k++) { const v = 0.03 + r() * Math.max(0.02, x.vmax - 0.06); s2 += x.line(x.umin, v, x.umin + (x.umax - x.umin) * (0.3 + r() * 0.7), v + (r() - 0.5) * 0.02, 0.003, x.lw * 0.5, '#140c06', 0.7); } return s2; };
    unit(b, [box(-2.25, 1.45, 2.4, 2.64, -0.1, 0.12, mats.timber, { front: [grain], top: [grain] }), box(1.42, 2.36, 2.1, 2.28, -0.07, 0.1, mats.timber, { front: [grain] })], [], { bias: -0.3 });
    { const parts = [box(-w - 0.2, w + 0.2, 2.86, 3.06, -j - 0.06, -j + 0.14, mats.timber, { front: [grain], bottom: true })];
      for (let x0 = -w + 0.1; x0 < w - 0.1; x0 += 0.5) parts.push(box(x0, x0 + 0.16, 2.72, 2.88, -j, 0.05, mats.timber, { front: [] }));
      unit(b, parts, [], { bias: -0.35 }); }
    { const t = 2.8 / 3.1, zb = -j - 0.47, eL = [-w - 0.55, 6.4 - 0.45 * t], top = 6.4 + 2.8 + 0.08;
      for (const sd of [-1, 1]) { const f = slab([[sd * -eL[0], eL[1] - 0.24, zb], [0, top - 0.24, zb], [0, top + 0.02, zb], [sd * -eL[0], eL[1] + 0.02, zb]], mats.timber, [grain]); f.n = [0, 0, -1]; f.slabEdge = false;
        b.units.push({ c: [sd * 1.6, 8, zb - 0.3], bias: -0.2, draw: () => drawFace(b, f, dot(sub(camW, b.W(f.p[0])), b.Wd(f.n)) <= 0) }); } }
    unit(b, [box(-0.13, 0.13, 6.4 + 2.8 + 0.02, 6.4 + 2.8 + 0.2, -j - 0.48, d + 0.46, mats.tile, { left: [x => { let s2 = ''; for (let u = x.umin; u < x.umax; u += 0.34) s2 += x.line(u, 0, u, x.vmax, 0.003, x.lw * 0.6); return s2; }], right: [x => { let s2 = ''; for (let u = x.umin; u < x.umax; u += 0.34) s2 += x.line(u, 0, u, x.vmax, 0.003, x.lw * 0.6); return s2; }] })], [], { c: [0, 9.5, d / 2 - 0.5], bias: -0.05 });
    unit(b, [box(1.5, 2.25, 0, 10.1, 4.9, 5.6, mats.stone2, { front: [courses(88)], left: [courses(89)], right: [courses(90)], back: [courses(91)] }), box(1.42, 2.33, 10.1, 10.3, 4.82, 5.68, mats.stone, {})], [], { post: smokeAt(b, [1.88, 10.4, 5.25]) });
    unit(b, [box(-2.42, -2.34, 0, 2.4, -1.44, -1.36, mats.timber, {}), box(1.56, 1.64, 0, 2.4, -1.44, -1.36, mats.timber, {})], [], { bias: -0.8, post: () => { let s2 = ''; for (const xx of [-2.38, 1.6]) { const a = b.W([xx, 2.4, -1.4]), l = lineW(a, b.W([xx, 2.95, 0])); s2 += seg(l, inkW(pxmAt(a)) * 0.8, '#6a5a3a'); } return s2; } });
    { const f = slab([[-2.4, 2.35, -1.41], [1.6, 2.35, -1.41], [1.6, 2.15, -1.42], [-2.4, 2.15, -1.42]], M('#b8ac90', { tex: false }), [x => { let s2 = ''; const n = 16; for (let k = 0; k < n; k++) { const u0 = x.umin + k * (x.umax - x.umin) / n, u1 = u0 + (x.umax - x.umin) / n, c = Math.floor(k / 2) % 2 ? '#6a2824' : '#b8ac90';
        const q = x.proj([[u0, x.vmax + 0.1], [u1, x.vmax + 0.1], [u1, 0.06], [(u0 + u1) / 2, -0.02], [u0, 0.06]], 0.005); if (q) s2 += `<path d="${P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; }
        const tq = x.proj([[x.umin + 2.6, 0.05], [x.umin + 2.75, 0.2], [x.umin + 2.85, 0.04]], 0.01); return s2 + (tq ? `<path d="${P2(tq)}" fill="#1a1410"/>` : ''); }]); f.n = [0, 0, -1]; f.slabEdge = false;
      b.units.push({ c: [-0.4, 2.25, -1.6], bias: -0.75, draw: () => drawFace(b, f, dot(sub(camW, b.W(f.p[0])), b.Wd(f.n)) <= 0) }); }
    { const plankS = x => { let s2 = ''; for (let u = x.umin + 0.11; u < x.umax; u += 0.11) s2 += x.line(u, 0, u, x.vmax, 0.003, x.lw * 0.6); return s2 + x.line(x.umin, x.vmax * 0.25, x.umax, x.vmax * 0.22, 0.004, x.lw * 1.2, '#2a1a0e') + x.line(x.umin, x.vmax * 0.78, x.umax, x.vmax * 0.75, 0.004, x.lw * 1.2, '#2a1a0e'); };
      const sh1 = slab([[-2.43, 3.8, -j - 0.02], [-2.43, 5.02, -j - 0.02], [-2.88, 5.02, -j - 0.3], [-2.88, 3.8, -j - 0.3]], M('#3e4a3a'), [plankS]); sh1.n = norm(cross(sub(sh1.p[1], sh1.p[0]), sub(sh1.p[2], sh1.p[0]))); if (sh1.n[2] > 0) sh1.n = mul(sh1.n, -1);
      const sh2 = slab([[1.58, 3.84, -j - 0.04], [2.0, 3.95, -j - 0.05], [2.06, 4.98, -j - 0.06], [1.62, 4.9, -j - 0.05]], M('#3e4a3a'), [plankS]); sh2.n = [0, 0, -1];
      for (const f of [sh1, sh2]) { f.slabEdge = false; b.units.push({ c: avg(f.p), bias: -0.2, draw: () => drawFace(b, f, dot(sub(camW, b.W(f.p[0])), b.Wd(f.n)) <= 0) }); } }
    unit(b, [box(-2.55, -1.45, 3.62, 3.84, -j - 0.28, -j, mats.wood, { front: [grain], top: [x => { let s2 = ''; const r = rng(44); for (let k = 0; k < 14; k++) { const p = x.P(x.umin + 0.06 + r() * (x.umax - x.umin - 0.12), 0.05 + r() * 0.15, 0.02); if (p) s2 += `<circle cx="${f1(p[0])}" cy="${f1(p[1] - 0.06 * x.pxm)}" r="${f1(Math.max(1, 0.05 * x.pxm))}" fill="${r() < 0.6 ? '#3a5a2a' : r() < 0.5 ? '#a8323a' : '#c8a040'}" stroke="${INK}" stroke-width="0.6"/>`; } return s2; }] })], [], { bias: -0.3 });
    unit(b, [box(2.88, 3.06, 2.2, 2.46, -0.42, -0.24, M('#ffd890', { emit: true, tex: false }), {})], [], { bias: -0.5, post: () => { const a = b.W([2.97, 2.62, 0]), l = lineW(a, b.W([2.97, 2.62, -0.33])), l2 = lineW(b.W([2.97, 2.62, -0.33]), b.W([2.97, 2.46, -0.33])), p = ptW(b.W([2.97, 2.33, -0.33])), lw = inkW(pxmAt(a));
      return seg(l, lw * 1.6, '#2a2a30') + seg(l2, lw, '#2a2a30') + (p ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.6 * pxmAt(a))}" fill="${rad(p[0], p[1], 1.6 * pxmAt(a), [[0, WARM, 0.4], [1, WARM, 0]])}"/>` : ''); } });
    { const f = slab([[-w - 1.7, 0, 3.0], [-w - 1.48, 0, 3.0], [-w + 0.02, 2.7, 3.0], [-w + 0.02, 2.95, 3.0]], mats.timber, [grain]); f.slabEdge = false; f.n = [-0.0, 0, -1];
      b.units.push({ c: [-w - 0.9, 1.3, 2.6], bias: 0, draw: () => drawFace(b, f, false) }); }
    sign(b, w - 0.2, 3.9, 'purse');
    pool(b, -0.4, -1.8, 2.8, 0.45);
    // the day's stock brought out to be counted: crates stacked by the corner (one split, straw spilling), a barrel
    const plank = x => { let s2 = ''; for (let v = 0.12; v < x.vmax; v += 0.14) s2 += x.line(x.umin - 1, v, x.umax + 1, v, 0.003, x.lw * 0.6); return s2 + x.line(x.umin + 0.05, 0.02, x.umax - 0.05, x.vmax - 0.02, 0.004, x.lw * 0.9, '#2a1a0e'); };
    { const rc = rng(817), woods = ['#6a5034', '#5a4430', '#7a6040', '#4e3a28'];
      for (const [x0, z0, sx, sy, sz, y0] of [[-3.7, -1.6, 0.66, 0.58, 0.6, 0], [-2.95, -1.42, 0.55, 0.62, 0.52, 0], [-3.45, -1.5, 0.5, 0.42, 0.48, 0.58], [-3.8, -0.8, 0.7, 0.66, 0.62, 0], [-3.62, -0.72, 0.45, 0.34, 0.4, 0.66]]) {
        const col = M(mix(woods[Math.floor(rc() * 4)], '#1a120a', rc() * 0.25)), broken = rc() < 0.3;
        const pl = x => { let s2 = ''; const step = 0.11 + rc() * 0.06; for (let v = step; v < x.vmax; v += step) s2 += x.line(x.umin - 1, v, x.umax + 1, v, 0.003, x.lw * 0.6);
          if (broken) { const q = x.proj([[x.umin + 0.1, x.vmax * 0.45], [x.umax - 0.15, x.vmax * 0.55], [x.umax - 0.2, x.vmax * 0.72], [x.umin + 0.12, x.vmax * 0.66]], -0.02); if (q) s2 += `<path d="${P2(q)}" fill="#120c08"/>` + x.line(x.umin + 0.2, x.vmax * 0.5, x.umin + 0.35, x.vmax * 0.62, 0.01, x.lw * 0.8, '#c8a860'); }
          return s2 + x.line(x.umin + 0.04, 0.03, x.umax - 0.04, x.vmax - 0.03, 0.004, x.lw * 0.9, '#2a1a0e'); };
        unit(b, [box(x0, x0 + sx, y0, y0 + sy, z0, z0 + sz, col, { front: [pl], left: [pl], right: [pl], top: [pl] })], [], { bias: -0.2 });
        if (rc() < 0.35) unit(b, [], [slab([[x0 - 0.02, y0 + sy + 0.02, z0 + 0.1], [x0 + sx + 0.04, y0 + sy + 0.02, z0 + 0.05], [x0 + sx + 0.06, y0 + sy + 0.22, z0 + sz * 0.7], [x0, y0 + sy + 0.25, z0 + sz * 0.75]], col, [pl])], { bias: -0.25 });   // a lid prised up
      } }
    unit(b, [prismN(-2.35, -1.0, 0.36, 8, 0, 0.85, mats.wood, () => [x => x.line(x.umin - 1, 0.18, x.umax + 1, 0.18, 0.01, x.lw * 1.4, '#2a2a30') + x.line(x.umin - 1, 0.68, x.umax + 1, 0.68, 0.01, x.lw * 1.4, '#2a2a30')], M('#3a2a1a'))], [], { bias: -0.2 });
    const extras = [['sack', [-4.4, 0, -1.2], 1, 0], ['sack', [-4.05, 0, -1.9], -1, 1], ['sack', [-2.75, 0, -2.0], 1, 0], ['sack', [-4.6, 0, -2.3], -1, 0], ['sack', [-1.8, 0, -1.6], 1, 0], ['basket', [-3.3, 0, -2.2], 1], ['basket', [-1.2, 0, -1.8], -1], ['basket', [-0.9, 0.96, -0.35], 1], ['basket', [0.6, 0.96, -0.4], -1],
      ['onions', [-1.9, 2.5, -1.25], 1], ['onions', [-1.55, 2.48, -1.3], 1], ['onions', [-1.2, 2.47, -1.28], 1], ['onions', [0.9, 2.5, -1.25], 1], ['onions', [1.25, 2.49, -1.27], 1], ['cat', [0.15, 0.96, -0.3], -1],
      ['hen', [-1.6, 0, -3.0], 1, '#8a5a30'], ['hen', [-0.5, 0, -3.6], -1, '#c8b8a0'], ['hen', [0.8, 0, -2.8], -1, '#5a3a24'], ['hen', [-2.4, 0, -3.4], 1, '#8a5a30'],
      ['crow', [0.0, 9.22, -0.45], 1], ['crow', [0.3, 9.24, 2.6], -1]];
    return { b, top: 9.6, door: [-0.4, -1.6], extras, keeper: { key: 'fenn', at: [-2.55, 0, -2.5] } };
  };
  B.cellarium = (az, r, yaw = 0) => {   // the store: great doors open on barrels, a hoist beam over a loft door, barrels outside
    const b = Building(az, r, 91, yaw), w = 3.75, h = 5, rise = 3, d = 9;
    // the great doors' dressed jambs, pale long-and-short stones up both sides, and the oak lintel over them
    const jambs = x => { let s2 = ''; for (const sg of [-1, 1]) for (let k = 0; k < 7; k++) { const v = k * 0.43, L = k % 2 ? 0.3 : 0.5, u0 = sg * 1.4, u1 = sg * (1.4 + L), q = x.proj([[Math.min(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.02], [Math.max(u0, u1), v + 0.41], [Math.min(u0, u1), v + 0.41]], 0.004);
      if (q) s2 += `<path d="${P2(q)}" fill="${mix(scl(x.col || STONE, [1.35, 1.3, 1.2]), '#05060a', ((k * 3) % 5) / 25)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/><path d="${P2(q)}" fill="url(#mottle)" opacity="0.5"/>`; } return s2; };
    b.stone = 'granite';
    unit(b, [house(-w, w, 0, h, rise, 0, d, mats.stone3, { front: [courses(91), jambs, slit(-2.6, 1.3, 1.4), slit(2.6, 1.3, 1.4), door(0, 2.8, 3.0, { shape: 'rect', leaves: 2, depth: 3.6, fire: 'forge', inner: cellarInside }), win(0, 5.3, 1.0, 1.2, { shape: 'rect', lit: false, depth: 0.4 }), shutters(0, 5.3, 1.0, 1.2, '#5a3e26'),
        win(0, 7.0, 0.35, 0.35, { shape: 'circle', lit: false, depth: 0.3 }), slit(-1.3, 5.4, 0.9), slit(1.3, 5.4, 0.9)],
      left: [courses(92), win(-2, 1.6, 0.6, 0.8, { shape: 'rect' })], right: [courses(93)], back: [courses(94)] })], roof(-w, w, h, rise, 0, d, mats.slate));
    unit(b, [box(-0.13, 0.13, 7.0, 7.3, -1.7, 0.4, mats.timber, {})], [], { bias: -0.4, post: () => { const a = b.W([0, 7.0, -1.55]), lw = inkW(pxmAt(a)); return seg(lineW(a, b.W([0, 5.1, -1.55])), lw); } });
    unit(b, [box(-0.35, 0.35, 4.4, 5.1, -1.9, -1.2, mats.wood, {})], [], { bias: -0.45 });
    // (the barrels by the store are figure-kit sprites now: extras)
    sign(b, -w + 0.3, 3.4, 'barrel');
    pool(b, 0, -2, 2.8, 0.45);
    // the oak lintel over the doors; the roof: stone coping down the gable's rakes, ridge tiles, a boarded louvre to air
    // the loft; a lean-to of planks over the firewood stacked by the left corner, on two posts
    unit(b, [box(-1.75, 1.75, 2.98, 3.24, -0.14, 0, mats.timber, { front: [x => x.line(x.umin + 0.1, 0.13, x.umax - 0.1, 0.12, 0.003, x.lw, '#14100c', 0.7) + x.line(x.umin + 0.4, 0.05, x.umin + 1.2, 0.07, 0.003, x.lw * 0.7, '#14100c', 0.5)] })], [], { bias: -0.3 });
    ridgeCaps(b, h + rise + 0.08, -0.45, d + 0.45, '#3a3e48', 91); louvre(b, h + rise, 6.2, false); bargeboards(b, w, h, rise, -0.08, 0.2, '#6a6a70', false);
    unit(b, [box(-3.6, -3.5, 0, 1.75, -1.15, -1.05, mats.timber, {}), box(-2.15, -2.05, 0, 1.75, -1.15, -1.05, mats.timber, {})], [slab([[-3.85, 2.1, 0], [-1.95, 2.1, 0], [-1.95, 1.72, -1.25], [-3.85, 1.72, -1.25]], mats.wood, [x => { let s2 = ''; for (let k = 1; k < 8; k++) { const u = x.umin + k * (x.umax - x.umin) / 8; s2 += x.line(u, 0, u, x.vmax, 0.004, x.lw, '#14100c', 0.7); } return s2; }])], { bias: -0.25 });
    // a sack hanging from the hoist on its rope, being let down from the loft
    unit(b, [], [], { c: [0, 4.4, -1.6], bias: -0.6, post: () => { const top = b.W([0, 7.0, -1.55]), bot = b.W([0, 4.2, -1.55]), pt = ptW(top), pb = ptW(bot), pm = pxmAt(bot); if (!pt || !pb) return '';
      const sk = b.W([0, 3.55, -1.55]), ps = ptW(sk); return seg(lineW(top, bot), Math.max(1.2, 0.025 * pm), '#a08860') + (ps ? CRE.sack(ps, pm, 0, 1, 0, 8) : ''); } });
    // a stack of casks on their sides by the doors, chocked; a crate on a crate; a pile of firewood under the eaves
    const _cask = (u, z, y, k) => unit(b, [prismN(u, z, 0.36, 10, y, y + 0.9, M(['#6a4a2e', '#5a3e26', '#7a5636'][k % 3]), () => [x => x.line(x.umin - 1, 0.18, x.umax + 1, 0.18, 0.01, x.lw * 2, '#2a2a30') + x.line(x.umin - 1, 0.72, x.umax + 1, 0.72, 0.01, x.lw * 2, '#2a2a30') + x.line(x.umin - 1, 0.45, x.umax + 1, 0.45, 0.005, x.lw * 0.6, '#1a100a', 0.6)], M('#3a2818'))], [], { bias: -0.2 });
    unit(b, [box(1.9, 2.7, 0, 0.6, -1.0, -0.4, M('#6a4a2e'), { front: [x => x.line(x.umin, 0.3, x.umax, 0.3, 0.005, x.lw, '#2a1a10') + x.line(x.umin, 0, x.umax, x.vmax, 0.005, x.lw * 1.4, '#3a2414')] }), box(2.0, 2.55, 0.6, 1.05, -0.95, -0.5, M('#7a5636'), { front: [x => x.line(x.umin, 0, x.umax, x.vmax, 0.005, x.lw * 1.4, '#3a2414')] })], [], { bias: -0.3 });
    { const logs = []; for (let k = 0; k < 9; k++) { const row = k < 4 ? 0 : k < 7 ? 1 : 2, i = row === 0 ? k : row === 1 ? k - 4 : k - 7, u = -w + 0.45 + i * 0.3 + row * 0.15, y = 0.14 + row * 0.25; logs.push(box(u - 0.12, u + 0.12, y - 0.12, y + 0.12, -0.9, -0.15, M(['#6a5038', '#5a4230', '#7a5a40'][k % 3]), { front: [x => { const c = x.P(0, x.vmax / 2, 0.003); return c ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.09 * x.pxm)}" fill="#b89868" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.04 * x.pxm)}" fill="none" stroke="#6a4a2e" stroke-width="${f1(x.lw * 0.6)}"/>` : ''; }] })); }
      unit(b, logs, [], { bias: -0.2 }); }
    const extras = [['barrel', [-2.55, 0, -0.55], 1, 0], ['barrel', [-3.3, 0, -0.75], 1, 0], ['barrel', [-2.6, 0, -1.25], 1, 0], ['barrel', [4.5, 0, -0.7], 1, 0], ['barrel', [5.4, 0, -1.0], -1, 0], ['sack', [3.0, 0, -1.3], 1, 0], ['sack', [3.4, 0, -0.9], -1, 1], ['sack', [3.2, 0, -1.9], 1, 0], ['basket', [1.6, 0, -1.6], 1], ['hen', [-1.3, 0, -2.6], 1, '#8a5a30'], ['cat', [2.3, 1.05, -0.72], -1]];
    return { b, top: h + rise + 0.3, door: [0, -1.8], extras, keeper: { key: 'godric', at: [-1.9, 0, -1.9] } };
  };
  B.gate = (az, r, yaw = 0) => {   // the gatehouse in the wall's line: two towers, the arch between, the gate shut and the portcullis down
    const b = Building(az, r, 101, yaw);
    b.stone = 'granite';
    const merl = (x0, x1, y, z0, z1, mat) => { const out = []; for (let x = x0 + 0.15; x < x1 - 0.5; x += 1.3) out.push(box(x, x + 0.7, y, y + 0.9, z0, z1, mat, {})); return out; };
    unit(b, [box(-4.6, 4.6, 0, 7.4, -0.3, 2.2, mats.stone3, { front: [courses(101), door(0, 3.6, 4.8, { open: false, depth: 1.2, inner: (x, off) => {
      // shut for the night (Cole, 2026-12-06: the gate leads only to more of the night outside, so no warm light from it):
      // two oak leaves meeting in the middle, iron bands and studs, a wicket in the left leaf, the portcullis down in front
      let s = '';
      { const q = x.proj(opening(0, 0, 3.6, 4.8, 'round'), off + 0.01); if (q) s += `<path d="${P2(q)}" fill="#141a2c" opacity="0.5"/>`; }   // the oak in moonlight and shadow, not lamplight
      for (const v of [0.7, 1.9, 3.1]) { s += x.line(-1.8, v, 1.8, v, off + 0.02, x.lw * 3.4, '#24242a'); for (let u = -1.6; u <= 1.65; u += 0.4) { const pn = x.P(u, v, off + 0.03); if (pn) s += `<circle cx="${f1(pn[0])}" cy="${f1(pn[1])}" r="${f1(Math.max(0.8, 0.045 * x.pxm))}" fill="#3a3a42"/>`; } }
      s += x.line(0, 0, 0, 4.8, off + 0.02, x.lw * 2.2, '#120c08');
      s += x.line(-1.35, 0.05, -1.35, 1.75, off + 0.02, x.lw * 1.2, '#120c08') + x.line(-0.55, 0.05, -0.55, 1.75, off + 0.02, x.lw * 1.2, '#120c08') + x.line(-1.35, 1.75, -0.55, 1.75, off + 0.02, x.lw * 1.2, '#120c08');
      for (let k = -4; k <= 4; k++) s += x.line(k * 0.4, 0.15, k * 0.4, 4.8, -0.35, x.lw * 1.8, '#1c1c22');
      for (const v of [0.6, 1.5, 2.4, 3.3, 4.2]) s += x.line(-1.8, v, 1.8, v, -0.35, x.lw * 2, '#1c1c22');
      for (let k = -4; k <= 4; k++) { const pn = x.P(k * 0.4, 0.15, -0.35); if (pn) s += `<path d="M${f1(pn[0] - 0.05 * x.pxm)} ${f1(pn[1] - 0.12 * x.pxm)} L${f1(pn[0])} ${f1(pn[1])} L${f1(pn[0] + 0.05 * x.pxm)} ${f1(pn[1] - 0.12 * x.pxm)}" fill="#1c1c22"/>`; }
      return s; } }), banner(0, 7.0, 0.8, 1.7)] }), ...merl(-4.6, 4.6, 7.4, -0.3, 0.3, mats.stone3)], []);
    for (const s of [-1, 1]) unit(b, [box(s < 0 ? -6.8 : 4.6, s < 0 ? -4.6 : 6.8, 0, 9.4, -0.9, 2.6, mats.stone2, { front: [courses(102 + s), win(0, 5.5, 0.5, 1.2, { lit: s < 0 })], left: [courses(104)], right: [courses(105)] }), ...merl(s < 0 ? -6.8 : 4.6, s < 0 ? -4.6 : 6.8, 9.4, -0.9, -0.4, mats.stone2)], []);
    return { b, top: 10, door: [0, -1] };
  };
  B.cart = (az, r, yaw = 0) => {   // the hand-cart in its shafts, a mule between them, sacks on the bed
    const b = Building(az, r, 131, yaw), bed = M('#5a4430');
    // boards each their own tone, nailed at the ends, grain run along them; the bed lit by the stall behind
    const plank = x => { let s2 = ''; const r = rng(Math.round((x.umin + 5) * 31 + x.vmax * 17)), base = x.col || '#5a4430';
      for (let v = 0, k = 0; v < x.vmax - 0.01; v += 0.11, k++) { const t = (r() - 0.5) * 0.5, c = mix(base, t < 0 ? '#0a0604' : '#c8a070', Math.abs(t)), q = x.proj([[x.umin, v + 0.006], [x.umax, v + 0.006], [x.umax, Math.min(x.vmax, v + 0.104)], [x.umin, Math.min(x.vmax, v + 0.104)]], 0.002);
        if (q) s2 += `<path d="${P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.5)}" stroke-opacity="0.7"/>`;
        s2 += x.line(x.umin + 0.1, v + 0.04 + r() * 0.03, x.umin + (x.umax - x.umin) * (0.3 + r() * 0.6), v + 0.05, 0.003, x.lw * 0.4, mix(c, '#000', 0.45), 0.6);
        for (const u of [x.umin + 0.06, x.umax - 0.06]) { const pn = x.P(u, v + 0.055, 0.004); if (pn) s2 += `<circle cx="${f1(pn[0])}" cy="${f1(pn[1])}" r="${f1(Math.max(0.6, 0.012 * x.pxm))}" fill="#14100c"/>`; } }
      return s2; };
    unit(b, [box(-1.3, 1.0, 0.62, 0.72, -0.62, 0.62, bed, { top: [plank], front: [plank], back: [plank] }), box(-1.3, 1.0, 0.72, 1.05, -0.66, -0.6, bed, { front: [plank], top: [plank] }), box(-1.3, 1.0, 0.72, 1.05, 0.6, 0.66, bed, { back: [plank], top: [plank] }), box(-1.36, -1.3, 0.72, 1.05, -0.66, 0.66, bed, { left: [plank] })], []);
    // the wheels: an iron tyre on a wooden felloe, ten spokes to a banded hub, the yard seen through them
    const wheel = zw => () => {
      const C = [-0.15, 0.55, zw], cw = b.W(C), pm = pxmAt(cw), lw = inkW(pm), farW = Math.hypot(...sub(cw, camW)) > Math.hypot(...sub(b.W([C[0], C[1], -zw]), camW));
      const ringP = rad => { const a = []; for (let k = 0; k < 36; k++) { const t = k / 36 * Math.PI * 2, q = ptW(b.W([C[0] + Math.cos(t) * rad, C[1] + Math.sin(t) * rad, zw])); if (!q) return null; a.push(q); } return a; };
      const o = ringP(0.55), m = ringP(0.5), i = ringP(0.43), h0 = ringP(0.1), h1 = ringP(0.12); if (!o || !m || !i || !h0) return '';
      const dk = farW ? 0.45 : 0, wood = mix('#5e4228', '#05040a', 0.15 + dk), iron = mix('#34343c', '#05040a', 0.1 + dk);
      const band = (A, B2, fill) => `<path d="${P2(A)} ${P2(B2.slice().reverse())}" fill="${fill}" fill-rule="evenodd" stroke="${INK}" stroke-width="${f1(lw)}"/>`;
      let s2 = '';
      for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2 + 0.15, a1 = ptW(b.W([C[0] + Math.cos(t) * 0.11, C[1] + Math.sin(t) * 0.11, zw])), a2 = ptW(b.W([C[0] + Math.cos(t) * 0.45, C[1] + Math.sin(t) * 0.45, zw])); if (!a1 || !a2) continue;
        const l = lineW(b.W([C[0] + Math.cos(t) * 0.11, C[1] + Math.sin(t) * 0.11, zw]), b.W([C[0] + Math.cos(t) * 0.45, C[1] + Math.sin(t) * 0.45, zw])); s2 += seg(l, 0.055 * pm + lw * 2, INK) + seg(l, 0.055 * pm, mix(wood, '#c8a878', Math.sin(t) > 0 ? 0.12 : 0)); }
      s2 += band(m, i, wood) + band(o, m, iron);
      const top = o.slice(4, 15); s2 += `<path d="M${top.map(q => f1(q[0]) + ' ' + f1(q[1])).join(' L')}" fill="none" stroke="${mix('#9aa8c8', '#05040a', dk)}" stroke-width="${f1(lw * 1.4)}" opacity="0.7"/>`;
      s2 += `<path d="${P2(h1)}" fill="${iron}" stroke="${INK}" stroke-width="${f1(lw)}"/><path d="${P2(h0)}" fill="${mix(wood, '#000', 0.2)}" stroke="${INK}" stroke-width="${f1(lw * 0.8)}"/>`;
      const ax = ptW(b.W([C[0], C[1], zw + Math.sign(zw) * 0.06])); if (ax) s2 += `<circle cx="${f1(ax[0])}" cy="${f1(ax[1])}" r="${f1(0.035 * pm)}" fill="${iron}" stroke="${INK}" stroke-width="${f1(lw * 0.8)}"/>`;
      return s2; };
    b.units.push({ c: [-0.15, 0.5, -0.72], bias: 0, draw: wheel(-0.72) });
    b.units.push({ c: [-0.15, 0.5, 0.72], bias: 0, draw: wheel(0.72) });
    // the shafts, each its own unit so the mule stands between them
    for (const z of [-0.42, 0.42]) b.units.push({ c: [1.9, 0.86, z], bias: 0, draw: () => { const a = b.W([0.9, 0.82, z]), l = lineW(a, b.W([2.75, 0.94, z])); return seg(l, inkW(pxmAt(a)) * 2 + 0.075 * pxmAt(a), INK) + seg(l, 0.075 * pxmAt(a), '#6a4a2c') + seg(l, 0.02 * pxmAt(a), '#9a7a50'); } });
    return { b, extras: [['sack', [-0.8, 0.72, -0.1], 1, 0], ['sack', [-0.2, 0.72, 0.15], -1, 1], ['mule', [2.0, 0, 0.0], 1]] };
  };
  B.well = (az, r, yaw = 0) => {
    const b = Building(az, r, 111, yaw);
    b.stone = 'rubble';
    unit(b, [prismN(0, 0.9, 0.85, 8, 0, 0.9, mats.stone, () => [courses(112, 0.3)], M('#14161c'))], []);
    unit(b, [box(-0.95, -0.8, 0, 2.3, 0.8, 1.0, mats.timber, {}), box(0.8, 0.95, 0, 2.3, 0.8, 1.0, mats.timber, {})], [slab([[-1.2, 2.2, 0.1], [0, 2.75, 0.1], [0, 2.75, 1.7], [-1.2, 2.2, 1.7]], mats.tile), slab([[1.2, 2.2, 1.7], [0, 2.75, 1.7], [0, 2.75, 0.1], [1.2, 2.2, 0.1]], mats.tile)], { bias: -0.1, post: () => { const a = b.W([-0.9, 1.9, 0.9]), lw = inkW(pxmAt(a)); return seg(lineW(a, b.W([0.9, 1.9, 0.9])), lw * 2) + seg(lineW(b.W([0, 1.9, 0.9]), b.W([0, 1.2, 0.9])), lw * 0.8); } });
    return { b };
  };
  B.memorial = (az, r, yaw = 0) => {
    const b = Building(az, r, 121, yaw);
    b.stone = 'grey';
    unit(b, [box(-0.45, 0.45, 0, 1.5, 0, 0.25, M('#7a7e86'), { front: [x => x.line(0, 0.95, 0, 1.35, 0.01, x.lw * 1.4) + x.line(-0.15, 1.2, 0.15, 1.2, 0.01, x.lw * 1.4)] })], []);
    return { b };
  };

  // the moon's shadow of a house on the ground: its solids' corners pushed down the moonlight, wrapped in a hull
  function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); }
  function shadowOf(b) {
    const pts = [];
    for (const u of b.units) for (const so of [...(u.parts || []), u.slabs || []]) for (const f of so) for (const p of f.p) { const w = b.W(p); pts.push([w[0] - MOON[0] / MOON[1] * w[1], w[2] - MOON[2] / MOON[1] * w[1]]); }
    if (pts.length < 3) return '';
    const q = projW(hull(pts).map(([x, z]) => [x, 0.02, z]));
    return q ? `<g filter="${K.blur(3.5)}"><path d="${P2(q)}" fill="#03040a" opacity="0.4"/></g>` : '';   // soft-edged: the moon is not a point
  }
  return { soffit, nameBoard, pyramidN, mottle, wash, drawFace, faceCtx, halo, opening, band, roofLines, stains, grime, foot, avg, ybox, B, ptW, toC, camW, projW, lineW, seg, pxmAt, inkW, P2, MOON, shadowOf, mats, unit, box, prismN, slab, Building, sign, pool, F, solid, win, door, courses, timber, emblem };
};
