// Abbey mock-up D, the ring (Cole, 2026-12-05): the abbey as one round town inside a round curtain wall, every house
// facing the yard at its middle. The camera comes down out of the sky onto the church door, pulls back to the middle of
// the yard, then turns all the way round: Knowledge beside the church, Recover to the right, the gate behind, Gear up to
// the left. Every frame is drawn in the Living Ink manner from the same world; ring_film.py turns them into the film.
// Usage: node art/abbey_mock/ring.js <out dir> <shot> <first> <last>   shots: descent, pullback, turn (frames at 30 fps)
'use strict';
const fs = require('fs');
const path = require('path');
const Kit = require('../cover/paint/kit');
const Elev = require('./elev');
const { rng } = require('../party/engine');

const W = 1600, H = 1000, FL = 760, NEAR = 0.4;
const D2R = Math.PI / 180;
// the houses round the yard: [key, azimuth (deg, 0 = north, + clockwise seen from above), radius m]
const RING = [['church', 0, 21], ['sacristy', 37, 15.5], ['chapter', 66, 15.5], ['guesthouse', 101, 15.5], ['infirmarium', 139, 15.5],
  ['smithy', -139, 15.5], ['almonry', -105, 15.5], ['cellarium', -73, 15.5], ['scriptorium', -42, 15.5]];
const DEPTH = { church: 12 };   // the church stands into the wall's line, not through it
const WR = 25, WT = 1.6, WH = 6, GATE = 180, GATE_W = 9;
// fixed scatter: stars, cloud bands, trees outside the wall, brothers in the yard
const r0 = rng(4242);
const STARS = Array.from({ length: 320 }, () => [r0() * Math.PI * 2, 0.06 + Math.pow(r0(), 0.8) * 1.1, 0.5 + r0() * 1.1, 0.3 + r0() * 0.6]);
const CLOUDS = Array.from({ length: 16 }, () => [r0() * Math.PI * 2, 0.05 + r0() * 0.28, 0.12 + r0() * 0.22, r0()]);
const TREES = []; while (TREES.length < 70) { const a = r0() * 360, r = 29 + r0() * 70; if (Math.abs(((a - 180 + 540) % 360) - 180) < 7) continue; TREES.push([a, r, 6 + r0() * 6, r0()]); }
const MONKS = [[-20, 9.5, '#3a3430'], [82, 9, '#4a3e30'], [160, 9, '#3a3430'], [-155, 8, '#5a4a3a']];
// yews and carts in the gaps between the houses, so the ring reads as one town
const YEWS = [[-52, 16.5], [48, 16.5], [82, 16.8], [-84, 16.8], [158, 17], [-158, 17], [119, 18], [-119, 18]];
const ease = t => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

// ---- the camera at each frame of each shot: position (cx, cz), eye height E, horizon HZ, heading th (rad)
function camera(shot, i) {
  if (shot === 'descent') {   // 5 s: from high over the road outside the gate down onto the church door
    const t = i / 149, a = ease(t);
    const cz = lerp(-68, 10, a), E = Math.exp(lerp(Math.log(86), Math.log(3), a));
    const ty = lerp(0, 4, a), tz = lerp(0, 21, a);
    return { cx: 0, cz, E, HZ: 500 - FL * (E - ty) / (tz - cz), th: 0, cloud: Math.max(0, 1 - t / 0.32) };
  }
  if (shot === 'pullback') {   // 3 s: back from the door to the middle of the yard, the church rising into view
    const a = ease(i / 89);
    return { cx: 0, cz: lerp(10, 0, a), E: lerp(3, 2.4, a), HZ: lerp(569, 600, a), th: 0, cloud: 0 };
  }
  // turn, 14 s: all the way round, to the right, settling on the church again
  const a = ease(i / 419);
  return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: a * Math.PI * 2, cloud: 0 };
}

function gateElev(EL, K) {
  const S = EL.S, w = GATE_W * S, h = 7.4 * S, { f1, INK } = K;
  let s = EL.stone([[0, 0], [w, 0], [w, -h], [0, -h]], 0, -h, w, 0, '#5e626c');
  for (let x = 0; x < w - 0.3 * S; x += 1.4 * S) s += EL.rect(x, -h, x + 0.8 * S, -h - 0.9 * S, '#5e626c', 1.8);
  const cx = w / 2, aw = 3.6 * S, ah = 4.8 * S;
  const arch = [[cx - aw / 2, 0], [cx - aw / 2, -ah + aw / 2], ...Array.from({ length: 11 }, (_, k) => { const a = Math.PI + Math.PI * k / 10; return [cx + Math.cos(a) * aw / 2, -ah + aw / 2 + Math.sin(a) * aw / 2]; }), [cx + aw / 2, -ah + aw / 2], [cx + aw / 2, 0]];
  s += `<path d="${EL.P2(arch)}" fill="${K.lin(0, -ah, 0, 0, [[0, '#0e1220'], [1, '#2a2c34']])}" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < 9; k++) s += EL.ln(cx - aw / 2 + 0.2 * S + k * 0.4 * S, -ah + 0.3 * S, cx - aw / 2 + 0.2 * S + k * 0.4 * S, -ah * 0.62, 2.4, '#2a2a30');   // the portcullis, drawn up
  s += EL.ln(cx - aw / 2, -ah * 0.62, cx + aw / 2, -ah * 0.62, 3, '#2a2a30');
  for (const x of [cx - aw / 2 - 0.9 * S, cx + aw / 2 + 0.9 * S]) s += EL.lantern(x, -2.6 * S);
  s += `<path d="M${f1(cx - 0.6 * S)} ${f1(-h + 0.4 * S)} L${f1(cx + 0.6 * S)} ${f1(-h + 0.4 * S)} L${f1(cx + 0.6 * S)} ${f1(-h + 2.6 * S)} L${f1(cx)} ${f1(-h + 2.1 * S)} L${f1(cx - 0.6 * S)} ${f1(-h + 2.6 * S)} Z" fill="#7a2228" stroke="${INK}" stroke-width="2"/>`;
  return { w, h, rise: 0, front: 'gable', d: 3.2 * S, wall: '#5e626c', roof: '#5e626c', svg: s, door: [cx, aw] };
}

function frame(shot, i) {
  const cam = camera(shot, i), { cx, cz, E, HZ, th } = cam;
  const K = Kit(7373, { W, H, HZ, E, FL });
  const EL = Elev(K);
  const { raw, mix, lin, rad, blur, f1, INK } = K;
  // every elevation, every frame, in the same order (their random stonework stays put)
  const B = {}; for (const [k] of RING) B[k] = EL.B[k](); B.gate = gateElev(EL, K); B.well = EL.B.well();
  const cs = Math.cos(th), sn = Math.sin(th);
  const toCam = (X, Z) => { const dx = X - cx, dz = Z - cz; return [dx * cs - dz * sn, dx * sn + dz * cs]; };
  const W2C = ([X, Y, Z]) => { const [x, z] = toCam(X, Z); return [x, Y, z]; };
  const proj = c => K.S.P(c[0], c[1], c[2]);
  const polar = (az, r) => [r * Math.sin(az * D2R), r * Math.cos(az * D2R)];
  const dist = (X, Z) => Math.hypot(X - cx, Z - cz);
  // a world polygon, clipped at the near plane, projected; null when nothing is left
  function clipProj(pts) {
    const c = pts.map(W2C), out = [];
    for (let k = 0; k < c.length; k++) { const a = c[k], b = c[(k + 1) % c.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); } }
    return out.length >= 3 ? out.map(proj) : null;
  }
  const poly = (pts, fill, extra = '') => { const q = clipProj(pts); return q ? `<path d="${EL.P2(q)}" fill="${fill}"${extra}/>` : ''; };
  const sky = (az, el) => { let a = az - th; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.cos(a) < 0.2) return null; return [W / 2 + FL * Math.tan(a), HZ - FL * Math.tan(el) / Math.cos(a)]; };
  const LAYOUT = { cam, plaques: [] };

  // ---- the sky, its stars, the moon and the cloud bands, all fixed to the heavens as the camera turns
  raw(`<rect width="${W}" height="${H}" fill="${lin(0, HZ - 760, 0, HZ, [[0, '#0a0e20'], [0.6, '#232c48'], [1, '#5e6678']])}"/>`);
  for (const [az, el, r, o] of STARS) { const p = sky(az, el); if (p && p[1] > -5 && p[1] < HZ && p[0] > -5 && p[0] < W + 5) raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#e8ecf8" opacity="${f1(o)}"/>`); }
  { const p = sky(-28 * D2R, 0.42); if (p) raw(K.glow(p[0], p[1], 150, 150, '#c8d4f0', 0.3) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="34" fill="#e8ecf4" stroke="${INK}" stroke-width="2"/><circle cx="${f1(p[0] - 11)}" cy="${f1(p[1] - 8)}" r="8" fill="#c8ccd8" opacity="0.6"/>`); }
  for (const [az, el, len, k] of CLOUDS) { const pts = []; for (let j = 0; j <= 10; j++) { const p = sky(az + len * j / 10, el + Math.sin(j / 10 * Math.PI) * 0.025); if (p) pts.push(p); }
    if (pts.length > 3) raw(`<path d="${K.smooth(pts, false, 0.8)}" stroke="${mix('#3a4460', '#7a8298', k)}" stroke-width="${f1(10 + k * 18)}" fill="none" stroke-linecap="round" opacity="0.55"/>`); }
  // far hills right round the horizon
  if (HZ > -40) { const pts = [[0, H]]; for (let x = 0; x <= W; x += 16) { const a = Math.atan((x - W / 2) / FL), az = a + th, el = 0.03 + 0.018 * Math.sin(3 * az + 1) + 0.01 * Math.sin(7 * az + 2) + 0.006 * Math.sin(13 * az);
      pts.push([x, HZ - FL * Math.tan(el) / Math.cos(a)]); } pts.push([W, H]);
    raw(`<path d="${K.smooth(pts, true, 0.5)}" fill="#3a4254" stroke="${INK}" stroke-width="1.4"/>`); }

  // ---- the land: dark fields to the horizon, the road to the gate, the round yard inside the wall
  const gy = Math.max(HZ, -10);
  raw(`<rect y="${f1(gy)}" width="${W}" height="${f1(H - gy)}" fill="${lin(0, gy, 0, H, [[0, '#2a3230'], [1, '#161a1c']])}"/>`);
  raw(`<rect y="${f1(gy)}" width="${W}" height="${f1(H - gy)}" fill="url(#mottle)" opacity="0.5"/>`);
  for (let k = 0; k < 8; k++) { const a = k * 45 + 20, [x0, z0] = polar(a, 40), [x1, z1] = polar(a + 22, 90); raw(poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], mix('#2e3a30', '#3a4436', k / 8), ' opacity="0.5"')); }
  raw(poly([[-2.6, 0, -WR], [2.6, 0, -WR], [5, 0, -160], [-5, 0, -160]], '#4a4636', ` stroke="${INK}" stroke-width="1.4"`));
  const disc = r => Array.from({ length: 96 }, (_, k) => { const [x, z] = polar(k * 3.75, r); return [x, 0, z]; });
  raw(poly(disc(WR + 0.2), '#56544e'));
  raw(poly(disc(WR + 0.2), 'url(#mottle)', ' opacity="0.5"'));
  for (let r = 4; r < WR; r += 2) { const q = clipProj(disc(r)); if (q) raw(`<path d="${EL.P2(q)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.16"/>`); }
  // the paths from the middle to every door, flagged; the church's lit and lined with candles
  const DOORS = [...RING, ['gate', GATE, WR]];
  for (const [k, az, r] of DOORS) { const wd = k === 'church' ? 1.8 : 1.1, a = az * D2R, ux = Math.cos(a), uz = -Math.sin(a), [x0, z0] = polar(az, 3.2), [x1, z1] = polar(az, r - 0.2);
    const pts = [[x0 - ux * wd, 0, z0 - uz * wd], [x0 + ux * wd, 0, z0 + uz * wd], [x1 + ux * wd, 0, z1 + uz * wd], [x1 - ux * wd, 0, z1 - uz * wd]];
    raw(poly(pts, k === 'church' ? '#9a8a6c' : '#7a7262', ` stroke="${INK}" stroke-width="1.4"`));
    if (k === 'church') { const q = clipProj(pts); if (q) raw(`<path d="${EL.P2(q)}" fill="#ffd890" opacity="0.22"/>`); } }
  { const ring = (r0_, r1) => [...disc(r1), ...disc(r0_).reverse()]; raw(poly(disc(3.4), '#7a7262', ` stroke="${INK}" stroke-width="1.6"`)); raw(poly(disc(1.6), '#4a4a4c', ` stroke="${INK}" stroke-width="1.4"`)); }

  // ---- everything that stands up, far to near: the wall's bays, the gate, the houses, trees, brothers, lights
  const items = [];
  const shadeFace = (q, col, dark, stroke = true) => `<path d="${EL.P2(q)}" fill="${col}"/>` + EL.tex(q, 0.4) + `<path d="${EL.P2(q)}" fill="#0a0c14" opacity="${dark}"/>` + (stroke ? `<path d="${EL.P2(q)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : '');
  const NB = 90;
  for (let k = 0; k < NB; k++) {
    const a0 = k * 360 / NB, a1 = (k + 1) * 360 / NB, am = (a0 + a1) / 2;
    if (Math.abs(((am - GATE + 540) % 360) - 180) < (GATE_W / 2 / WR) / D2R + 2) continue;
    const [ix0, iz0] = polar(a0, WR), [ix1, iz1] = polar(a1, WR), [ox0, oz0] = polar(a0, WR + WT), [ox1, oz1] = polar(a1, WR + WT), [mx, mz] = polar(am, WR + WT / 2);
    items.push({ d: dist(mx, mz), draw: () => {
      let s = '';
      const inward = (cx - mx) * -Math.sin(am * D2R) + (cz - mz) * -Math.cos(am * D2R) > 0;
      const face = inward ? [[ix0, 0, iz0], [ix1, 0, iz1], [ix1, WH, iz1], [ix0, WH, iz0]] : [[ox0, 0, oz0], [ox1, 0, oz1], [ox1, WH, oz1], [ox0, WH, oz0]];
      const q = clipProj(face); if (q) { s += shadeFace(q, '#565a64', inward ? 0.22 : 0.4, false);
        const c = face.map(W2C); if (c[2][2] > NEAR && c[3][2] > NEAR) { const a = proj(c[3]), b = proj(c[2]); s += EL.ln(a[0], a[1], b[0], b[1], 2, INK); }
        if (c[0][2] > NEAR && c[1][2] > NEAR) { const a = proj(c[0]), b = proj(c[1]); s += EL.ln(a[0], a[1], b[0], b[1], 1.6, INK); }
        // stone courses
        for (const y of [1.5, 3, 4.5]) { const f = [[face[0][0], y, face[0][2]], [face[1][0], y, face[1][2]]].map(W2C); if (f[0][2] > NEAR && f[1][2] > NEAR) { const a = proj(f[0]), b = proj(f[1]); s += EL.ln(a[0], a[1], b[0], b[1], 1, INK, 0.35); } } }
      if (E > WH) { const t = clipProj([[ix0, WH, iz0], [ix1, WH, iz1], [ox1, WH, oz1], [ox0, WH, oz0]]); if (t) s += shadeFace(t, '#6a6e78', 0.05); }
      if (k % 2 === 0) { const m = clipProj([[ix0, WH, iz0], [ix1, WH, iz1], [ix1, WH + 0.9, iz1], [ix0, WH + 0.9, iz0]]); if (m) s += shadeFace(m, '#565a64', 0.2); }
      return s; } });
  }
  // the houses and the gate
  const place = (k, az, r) => {
    const [X, Z] = polar(az, r), yaw = -az * D2R + th, [xc, zc] = toCam(X, Z), b = B[k];
    const m = 1 / EL.S, w = b.w * m, d = (DEPTH[k] || b.d * m), n = [Math.sin(yaw), -Math.cos(yaw)], u = [Math.cos(yaw), Math.sin(yaw)];
    const corners = [[-w / 2, 0], [w / 2, 0], [-w / 2, d], [w / 2, d]].map(([s_, t]) => [xc + u[0] * s_ - n[0] * t, zc + u[1] * s_ - n[1] * t]);
    if (corners.some(c => c[1] < NEAR + 0.4)) return;
    const sx = corners.map(c => W / 2 + FL * c[0] / c[1]); if (Math.max(...sx) < -100 || Math.min(...sx) > W + 100) return;
    items.push({ d: dist(X, Z) + (k === 'gate' ? 1 : 0), draw: () => {
      const r3 = EL.building3d(b, xc, zc, yaw, DEPTH[k] ? { d: DEPTH[k] * EL.S } : {});
      let s = r3.svg;
      if (r3.door) { const sc = FL / zc; s += `<ellipse cx="${f1(r3.door[0])}" cy="${f1(r3.door[1])}" rx="${f1(2.6 * sc)}" ry="${f1(0.8 * sc)}" fill="${rad(r3.door[0], r3.door[1], 2.6 * sc, [[0, '#ffb860', 0.4], [1, '#ffb860', 0]])}"/>`; }
      if (k !== 'gate' && !r3.back) LAYOUT.plaques.push({ key: k, x: r3.top[0], y: r3.top[1], z: zc });
      return s; } });
  };
  for (const [k, az, r] of RING) place(k, az, r);
  place('gate', GATE, WR + WT / 2 - 0.4);
  // billboards: trees outside, brothers, lantern posts at the doors, candles down the church path, the well and the stone
  const bill = (X, Z, fn, zmin = NEAR + 0.5) => { const [x, z] = toCam(X, Z); if (z < zmin) return; const p = K.S.P(x, 0, z); if (p[0] < -300 || p[0] > W + 300) return; items.push({ d: dist(X, Z), draw: () => fn(p, FL / z) }); };
  for (const [az, r, h, k] of TREES) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - h * 0.4 * s)}" stroke="#1a1410" stroke-width="${f1(0.4 * s)}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - h * 0.62 * s)}" rx="${f1(h * 0.28 * s)}" ry="${f1(h * 0.4 * s)}" fill="${mix('#1a2620', '#2a3a2e', k)}" stroke="${INK}" stroke-width="1.4"/>`, 14); }
  for (const [az, r] of YEWS) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => { let o = `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(1.4 * s)}" ry="${f1(0.35 * s)}" fill="#000" opacity="0.45"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - 0.8 * s)}" stroke="#2a1e16" stroke-width="${f1(0.22 * s)}"/>`;
    for (let j = 0; j < 5; j++) o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - (1.3 + j * 0.95) * s)}" rx="${f1((1.3 - j * 0.2) * s)}" ry="${f1(0.62 * s)}" fill="${mix('#18241c', '#2a3a2e', j / 5)}" stroke="${INK}" stroke-width="1.4"/>`; return o; }); }
  for (const [az, r, col] of MONKS) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => { const q = s * 1.7 / 50; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(11 * q)}" ry="${f1(3 * q)}" fill="#000" opacity="0.4"/><path d="M${f1(p[0] - 9 * q)} ${f1(p[1])} C${f1(p[0] - 10 * q)} ${f1(p[1] - 20 * q)} ${f1(p[0] - 8 * q)} ${f1(p[1] - 34 * q)} ${f1(p[0] - 5 * q)} ${f1(p[1] - 40 * q)} C${f1(p[0] - 6 * q)} ${f1(p[1] - 50 * q)} ${f1(p[0] + 6 * q)} ${f1(p[1] - 50 * q)} ${f1(p[0] + 5 * q)} ${f1(p[1] - 40 * q)} C${f1(p[0] + 8 * q)} ${f1(p[1] - 34 * q)} ${f1(p[0] + 10 * q)} ${f1(p[1] - 20 * q)} ${f1(p[0] + 9 * q)} ${f1(p[1])} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`; }); }
  for (const [k, az, r] of DOORS) { const a = az * D2R, [X0, Z0] = polar(az, r - 2.6), X = X0 + Math.cos(a) * 2.2, Z = Z0 - Math.sin(a) * 2.2;
    bill(X, Z, (p, s) => { const top = p[1] - 2.4 * s; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(2.4 * s)}" ry="${f1(0.5 * s)}" fill="${rad(p[0], p[1], 2.4 * s, [[0, '#ffb860', 0.35], [1, '#ffb860', 0]])}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(top)}" stroke="#2a1e16" stroke-width="${f1(Math.max(1.4, 0.09 * s))}"/>` + EL.lantern(p[0], top, Math.max(0.25, s / 40)); }); }
  for (let z = 4; z < 19.5; z += 2.2) for (const sd of [-1, 1]) bill(sd * 2.4, z, (p, s) => { const q = s / 40; return `<circle cx="${f1(p[0])}" cy="${f1(p[1] - 8 * q)}" r="${f1(18 * q)}" fill="${rad(p[0], p[1] - 8 * q, 18 * q, [[0, '#ffb860', 0.55], [1, '#ffb860', 0]])}"/><rect x="${f1(p[0] - 2 * q)}" y="${f1(p[1] - 10 * q)}" width="${f1(4 * q)}" height="${f1(10 * q)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 12 * q)}" r="${f1(2.4 * q)}" fill="#ffd070"/>`; });
  { const [X, Z] = polar(119, 10.5); bill(X, Z, (p, s) => `<g transform="translate(${f1(p[0] - 0.9 * s)} ${f1(p[1])}) scale(${f1(s / 40)})">${B.well.svg}</g>`); }
  { const [X, Z] = polar(-119, 10.5); bill(X, Z, (p, s) => `<path d="M${f1(p[0] - 0.5 * s)} ${f1(p[1])} L${f1(p[0] - 0.45 * s)} ${f1(p[1] - 1.5 * s)} Q${f1(p[0])} ${f1(p[1] - 1.9 * s)} ${f1(p[0] + 0.45 * s)} ${f1(p[1] - 1.5 * s)} L${f1(p[0] + 0.5 * s)} ${f1(p[1])} Z" fill="#7a7e86" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(p[0] - 0.2 * s)} ${f1(p[1] - 1.15 * s)} l${f1(0.4 * s)} 0 M${f1(p[0])} ${f1(p[1] - 1.4 * s)} l0 ${f1(0.6 * s)}" stroke="${INK}" stroke-width="1.4"/>`); }
  for (const it of items.sort((a, b) => b.d - a.d)) raw(it.draw());

  // ---- the night: the near ground darker, the edges of the frame falling away; cloud as the camera drops through it
  if (HZ > 0) raw(`<rect y="${H - 220}" width="${W}" height="220" fill="${lin(0, H - 220, 0, H, [[0, '#05060a', 0], [1, '#05060a', 0.55]])}"/>`);
  raw(`<rect width="${W}" height="${H}" fill="${rad(W / 2, H * 0.5, W * 0.72, [[0.55, '#000', 0], [1, '#05060a', 0.7]])}"/>`);
  if (cam.cloud > 0) { const c = cam.cloud, gr = 1 + (1 - c) * 1.6;
    const rc = rng(77); let s = '';
    for (let k = 0; k < 14; k++) { const x = W / 2 + (rc() - 0.5) * W * 1.3 * gr, y = H / 2 + (rc() - 0.5) * H * 1.2 * gr, r = (220 + rc() * 300) * gr; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${mix('#6a7286', '#a8b0c0', rc())}"/>`; }
    raw(`<g opacity="${f1(Math.min(1, c * 1.25))}" filter="${blur(40)}">${s}</g>`); }
  return { K, LAYOUT };
}

if (require.main === module) {
  const [dir, shot, a, b] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = +a; i <= +b; i++) {
    const { K, LAYOUT } = frame(shot, i);
    const n = path.join(dir, `${shot}_${String(i).padStart(4, '0')}`);
    K.write(n + '.svg');
    fs.writeFileSync(n + '.json', JSON.stringify(LAYOUT));
  }
}
module.exports = { frame, camera };
