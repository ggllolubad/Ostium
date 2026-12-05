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

let W = 1600, H = 1000, FL = 760;
const NEAR = 0.4;
const D2R = Math.PI / 180;
// the houses round the yard: [key, azimuth (deg, 0 = north, + clockwise seen from above), radius m]
const RING = [['church', 0, 18], ['sacristy', 38, 15.5], ['chapter', 66, 15.5], ['guesthouse', 101, 15.5], ['infirmarium', 139, 15.5],
  ['smithy', -139, 15.5], ['almonry', -104, 15.5], ['cellarium', -72, 15.5], ['scriptorium', -42, 15.5]];
const WR = 33, WT = 1.6, WH = 6, GATE = 180, GATE_W = 14;
const Town3D = require('./town3d');
const CR = require('./creatures');
// keepers in the yard, rendered by art/party/render_rig.js worlds/keepers_yard <key> (human canvas 600 x 820, ground 790)
const KEEPER_PNG = {};
function keeperImg(key) { if (!(key in KEEPER_PNG)) { const f = path.join(__dirname, '../party/out/rig/worlds/keepers_yard_' + key + '/check.png'); KEEPER_PNG[key] = fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null; } return KEEPER_PNG[key]; }
// fixed scatter: stars, cloud bands, trees outside the wall, brothers in the yard
const r0 = rng(4242);
const STARS = Array.from({ length: 320 }, () => [r0() * Math.PI * 2, 0.06 + Math.pow(r0(), 0.8) * 1.1, 0.5 + r0() * 1.1, 0.3 + r0() * 0.6]);
const CLOUDS = Array.from({ length: 16 }, () => [r0() * Math.PI * 2, 0.05 + r0() * 0.28, 0.12 + r0() * 0.22, r0()]);
const TREES = []; while (TREES.length < 70) { const a = r0() * 360, r = 39 + r0() * 70; if (Math.abs(((a - 180 + 540) % 360) - 180) < 7) continue; TREES.push([a, r, 6 + r0() * 6, r0()]); }
const MONKS = [[-20, 9.5, '#3a3430'], [82, 9, '#4a3e30'], [160, 9, '#3a3430'], [-155, 8, '#5a4a3a']];
// yews and carts in the gaps between the houses, so the ring reads as one town
const YEWS = [[-52, 16.5], [48, 16.5], [82, 16.8], [-84, 16.8], [158, 17], [-158, 17], [119, 18], [-119, 18]];
const ease = t => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

// ---- the camera at each frame of each shot: position (cx, cz), eye height E, horizon HZ, heading th (rad)
function camera(shot, i) {
  if (shot === 'descent') {   // 5 s: from high over the road outside the gate down onto the church door
    const t = i / 149, a = ease(t);
    const cz = lerp(-80, 7, a), E = Math.exp(lerp(Math.log(100), Math.log(3), a));
    const ty = lerp(0, 4, a), tz = lerp(0, 18, a);
    return { cx: 0, cz, E, HZ: 500 - FL * (E - ty) / (tz - cz), th: 0, cloud: Math.max(0, 1 - t / 0.32), t: i / 30 };
  }
  if (shot === 'pullback') {   // 3 s: back from the door to the middle of the yard, the church rising into view
    const a = ease(i / 89);
    return { cx: 0, cz: lerp(7, 0, a), E: lerp(3, 2.4, a), HZ: lerp(569, 600, a), th: 0, cloud: 0, t: 5.7 + i / 30 };
  }
  // the Almonry slice (2026-12-05): from the church, turn left to the Almonry (3.5 s), hold on it (2 s), walk in toward
  // its door (2.4 s), the last half second fading
  const ALM = -104 * D2R;
  if (shot === 'slice_turn') { const a = ease(i / 104); return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: ALM * a, cloud: 0, t: 20 + i / 30 }; }
  if (shot === 'slice_hold') return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: ALM, cloud: 0, t: 23.5 + i / 30, hover: 'almonry' };
  if (shot === 'slice_fly') { const t = i / 71, a = t * t * (3 - 2 * t), d = lerp(0, 11.2, a);
    return { cx: d * Math.sin(ALM), cz: d * Math.cos(ALM), E: lerp(2.4, 1.75, a), HZ: lerp(600, 560, a), th: ALM, cloud: 0, t: 25.5 + i / 30, hover: 'almonry', fade: Math.max(0, (t - 0.72) / 0.28) }; }
  // the panorama bake (pano.py): 16 narrow views round the middle of the yard, time stopped
  if (shot === 'mask') return { cx: 0, cz: 0, E: 2.4, HZ: 735, th: i * Math.PI * 2 / 16, cloud: 0, t: 0, W: 360, H: 1270, FL: 760, pano: true, mask: true };
  if (shot === 'pano') return { cx: 0, cz: 0, E: 2.4, HZ: 735, th: i * Math.PI * 2 / 16, cloud: 0, t: 0, W: 360, H: 1270, FL: 760, pano: true };
  // turn, 14 s: all the way round, to the right, settling on the church again
  const a = ease(i / 419);
  return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: a * Math.PI * 2, cloud: 0, t: 8.7 + i / 30 };
}

function frame(shot, i, extra = {}) {
  const cam = Object.assign(camera(shot, i), extra), { cx, cz, E, HZ, th } = cam, TT = cam.t || 0;
  W = cam.W || 1600; H = cam.H || 1000; FL = cam.FL || 760;
  const K = Kit(7373, { W, H, HZ, E, FL });
  CR.bind(K.S.DEFS, 'yard');   // the props and animals as figure-kit sprites, each embedded once in this frame's defs
  const EL = Elev(K);
  const { mix, lin, rad, blur, f1, INK } = K;
  // the hover mask (pano.py --mask): every building flat in its own colour, everything else black
  const raw = cam.mask ? () => {} : K.raw;
  if (cam.mask) K.raw(`<rect x="-10" y="-10" width="${W + 20}" height="${H + 20}" fill="#000"/>`);
  // every elevation, every frame, in the same order (their random stonework stays put)
  // the warm lights that fall across the walls: the lantern posts by the doors, the doorways themselves, the wall lanterns
  const warm = [];
  for (const [k, az, r] of [...RING, ['gate', GATE, WR]]) { const a = az * D2R, X0 = (r - 2.6) * Math.sin(a), Z0 = (r - 2.6) * Math.cos(a);
    warm.push({ p: [X0 + Math.cos(a) * 2.2, 2.35, Z0 - Math.sin(a) * 2.2], r: 4.2, k: 0.36 }, { p: [(r - 0.6) * Math.sin(a), 1.3, (r - 0.6) * Math.cos(a)], r: 2.6, k: 0.22 }); }
  { const a = -104 * D2R, O = [15.5 * Math.sin(a), 15.5 * Math.cos(a)], Rv = [Math.cos(a), -Math.sin(a)], Bv = [Math.sin(a), Math.cos(a)]; warm.push({ p: [O[0] + Rv[0] * 2.97 + Bv[0] * -0.33, 2.33, O[1] + Rv[1] * 2.97 + Bv[1] * -0.33], r: 3.2, k: 0.4 }); }
  cam.warm = warm;
  const T = Town3D(K, { ...cam, FL }, EL.EM);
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
  // bats over the wall, flitting
  { const rb = rng(31); for (let i = 0; i < 5; i++) { const az0 = rb() * Math.PI * 2, sp = (rb() - 0.5) * 0.25, az = az0 + TT * sp + Math.sin(TT * 1.3 + i) * 0.05, el = 0.1 + rb() * 0.16 + Math.sin(TT * 2.2 + i * 2) * 0.02, p = sky(az, el);
    if (!p) continue; const fl = Math.sin(TT * 14 + i * 3), w = 7 + rb() * 3; raw(`<path d="M${f1(p[0] - w)} ${f1(p[1] - fl * 4)} Q${f1(p[0] - w * 0.5)} ${f1(p[1] - 2)} ${f1(p[0])} ${f1(p[1])} Q${f1(p[0] + w * 0.5)} ${f1(p[1] - 2)} ${f1(p[0] + w)} ${f1(p[1] - fl * 4)}" stroke="#0a0a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>`); } }
  // far hills right round the horizon
  if (HZ > -40) { const pts = [[0, H]]; for (let x = 0; x <= W; x += 16) { const a = Math.atan((x - W / 2) / FL), az = a + th, el = 0.03 + 0.018 * Math.sin(3 * az + 1) + 0.01 * Math.sin(7 * az + 2) + 0.006 * Math.sin(13 * az);
      pts.push([x, HZ - FL * Math.tan(el) / Math.cos(a)]); } pts.push([W, H]);
    raw(`<path d="${K.smooth(pts, true, 0.5)}" fill="#3a4254" stroke="${INK}" stroke-width="1.4"/>`); }

  // ---- the land: dark fields to the horizon, the road to the gate, the round yard inside the wall
  const gy = Math.max(HZ, -10);
  raw(`<rect y="${f1(gy)}" width="${W}" height="${f1(H - gy)}" fill="${lin(0, gy, 0, H, [[0, '#2a3230'], [1, '#161a1c']])}"/>`);
  { const tx = Math.round((-th * FL) % 420 - 420); raw(`<g transform="translate(${tx} 0)"><rect x="${-tx - 1}" y="${f1(gy)}" width="${W + 2}" height="${f1(H - gy)}" fill="url(#mottle)" opacity="0.5"/></g>`); }
  for (let k = 0; k < 8; k++) { const a = k * 45 + 20, [x0, z0] = polar(a, 40), [x1, z1] = polar(a + 22, 90); raw(poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], mix('#2e3a30', '#3a4436', k / 8), ' opacity="0.5"')); }
  raw(poly([[-2.6, 0, -WR], [2.6, 0, -WR], [5, 0, -160], [-5, 0, -160]], '#4a4636', ` stroke="${INK}" stroke-width="1.4"`));
  const disc = r => Array.from({ length: 96 }, (_, k) => { const [x, z] = polar(k * 3.75, r); return [x, 0, z]; });
  raw(poly(disc(WR + 0.2), '#3e3a32'));
  raw(poly(disc(WR + 0.2), 'url(#mottle)', ' opacity="0.5"'));
  for (let r = 4; r < 0; r += 2) { const q = clipProj(disc(r)); if (q) raw(`<path d="${EL.P2(q)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.16"/>`); }
  // the yard's wear: grass at the wall's foot and in the corners, cobbles about the middle, puddles holding the moon
  const rg = rng(909);
  for (let i = 0; i < 70; i++) { const rg = rng(5000 + i), az = rg() * 360, r = (i < 50 ? WR - 0.4 - rg() * 4 : 15 + rg() * 3), w = 0.8 + rg() * 2.2, [x, z] = polar(az, r);
    const q = clipProj(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2; return [x + Math.cos(a) * w * (0.6 + rg() * 0.5), 0.01, z + Math.sin(a) * w * 0.6 * (0.6 + rg() * 0.5)]; }));
    if (q) raw(`<path d="${EL.P2(q)}" fill="${mix('#26302a', '#34402e', rg())}" opacity="0.75"/>`); }
  // the yard's floor near us: cobbles bedded in trodden mud, on a fixed world grid (so they stay put as we turn), each its
  // own size, tone and hue, as the reference rooms' floors; the paths' flags and the mud lie over them
  { const cell = 0.3, R2 = 13 * 13, base = mix('#4a463e', '#2a2620', 0.3), ccs = [];
    const onPath = (x, z) => { const az = Math.atan2(x, z) / D2R, r = Math.hypot(x, z); if (r < 3.5) return true; for (const [k, a0] of [...RING, ['gate', GATE]]) { let d = Math.abs(((az - a0 + 540) % 360) - 180) * D2R * r; if (d < (k === 'church' ? 1.85 : 1.15)) return true; } return false; };
    const x0 = Math.floor((cx - 13) / cell), x1 = Math.ceil((cx + 13) / cell), z0 = Math.floor((cz - 13) / cell), z1 = Math.ceil((cz + 13) / cell);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      const rc = rng(((gx + 500) * 7919 + (gz + 500) * 104729) >>> 0), x = gx * cell + (rc() - 0.5) * cell * 0.5, z = gz * cell + (rc() - 0.5) * cell * 0.5, rr = cell * (0.36 + rc() * 0.2), tone = rc(), hue = rc(), sk = rc();
      if ((x - cx) ** 2 + (z - cz) ** 2 > R2 || Math.hypot(x, z) > WR - 0.5 || onPath(x, z)) continue;
      const c = toCam(x, z); if (c[1] < 0.8 || Math.abs(c[0] / c[1]) > 1.25) continue;
      const q = clipProj(Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2 + sk * 3; return [x + Math.cos(a) * rr * (0.85 + 0.15 * Math.sin(k * 2.1 + sk * 9)), 0.008, z + Math.sin(a) * rr * (0.85 + 0.15 * Math.cos(k * 1.7 + sk * 7))]; }));
      if (!q) continue;
      const c0 = mix('#5a5650', tone < 0.5 ? '#141210' : '#a8a498', Math.abs(tone - 0.5) * 0.7), col = hue < 0.3 ? mix(c0, '#6a5438', 0.3) : hue < 0.55 ? mix(c0, '#3e4a60', 0.28) : c0;
      ccs.push(`<path d="${EL.P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, Math.min(1.1, 0.06 * FL / c[1])))}" stroke-opacity="0.75"/>`); }
    raw(ccs.join('')); }
  for (const [az, r, w] of [[-60, 9, 1.4], [25, 12, 1.1], [150, 6.5, 1.6], [-150, 13, 1.2], [95, 13.5, 0.9], [-95, 6, 1.0]]) { const [x, z] = polar(az, r);
    const q = clipProj(Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2; return [x + Math.cos(a) * w * (1 + 0.15 * Math.sin(k * 2.3)), 0.015, z + Math.sin(a) * w * 0.6]; }));
    if (q) { const [ya, yb] = [Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[1]))]; raw(`<path d="${EL.P2(q)}" fill="${lin(0, ya, 0, yb, [[0, '#4a5a7a'], [1, '#26304a']])}" stroke="${INK}" stroke-width="0.8" opacity="0.85"/>`); } }
  // mud: churned and wet where feet and wheels go, along the paths and before the doors; the cart's ruts round from the
  // gate to the stores; straw trodden into it by the Almonry and the Cellarium
  const blob = (x, z, w, d, n, rr) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return [x + Math.cos(a) * w * (0.65 + rr() * 0.5), 0.012, z + Math.sin(a) * d * (0.65 + rr() * 0.5)]; });
  const mud = []; for (let i = 0; i < 90; i++) { const rg = rng(9000 + i), [k, az0, r0_] = [...RING, ['gate', GATE, WR]][i % 10], az = az0 + (rg() - 0.5) * (i < 50 ? 10 : 40), r = 3 + rg() * (r0_ - 3.5), [x, z] = polar(az, r);
    const q = clipProj(blob(x, z, 0.6 + rg() * 1.8, 0.4 + rg() * 1.2, 10, rg)); if (q) mud.push(`<path d="${EL.P2(q)}" fill="${mix('#1e1a14', '#3a3224', rg())}" opacity="${f1(0.45 + rg() * 0.3)}"/>`); }
  raw(`<g filter="${K.blur(2.5)}">${mud.join('')}</g>`);
  for (const off of [-0.75, 0.75]) { let prev = null; for (let az = -176; az <= -80; az += 2) { const r = az < -150 ? lerp(WR - 1, 12.5, (az + 176) / 26) : 12.5 + Math.sin(az * 0.1) * 0.3, [x, z] = polar(az, r + off), A = W2C([x, 0.015, z]);
      if (prev && A[2] > NEAR && prev[2] > NEAR) { const a_ = proj(prev), b_ = proj(A), w = Math.max(1, 0.12 * FL / A[2]); raw(EL.ln(a_[0], a_[1], b_[0], b_[1], w, '#16120c', 0.7)); } prev = A; } }
  for (let i = 0; i < 160; i++) { const rg = rng(11000 + i), az = (i % 2 ? -104 : -72) + (rg() - 0.5) * 22, r = 9 + rg() * 6, [x, z] = polar(az, r), A = W2C([x, 0.015, z]); if (A[2] < 1.2 || FL / A[2] < 25) continue;
    const a2 = rg() * Math.PI, B_ = W2C([x + Math.cos(a2) * 0.25, 0.015, z + Math.sin(a2) * 0.25]); if (B_[2] < NEAR) continue; const p1 = proj(A), p2 = proj(B_); raw(EL.ln(p1[0], p1[1], p2[0], p2[1], 1.1, mix('#8a7440', '#c0a860', rg()), 0.7)); }
  // the paths from the middle to every door, flagged; the church's lit and lined with candles
  const DOORS = [...RING, ['gate', GATE, WR]];
  for (const [k, az, r] of DOORS) { const wd = k === 'church' ? 1.8 : 1.1, a = az * D2R, ux = Math.cos(a), uz = -Math.sin(a), [x0, z0] = polar(az, 3.2), [x1, z1] = polar(az, r - 0.2);
    const pts = [[x0 - ux * wd, 0, z0 - uz * wd], [x0 + ux * wd, 0, z0 + uz * wd], [x1 + ux * wd, 0, z1 + uz * wd], [x1 - ux * wd, 0, z1 - uz * wd]];
    // flagged as the reference rooms' floors are: each flag its own cel, its own tone and hue (grey-blue, brown, ochre),
    // dark joints, the odd crack, sunk or missing ones filled with mud; plain far off
    raw(poly(pts, k === 'church' ? '#4a4236' : '#3a362e', ` stroke="${INK}" stroke-width="1.4"`));
    for (let d = 3.25, n = 0; d < r - 0.3; n++) { const rf = rng(Math.round((az + 400) * 10) * 100 + n + 13000), len = 0.65 + rf() * 0.45, [px, pz] = polar(az, d), c = toCam(px, pz);
      const near = Math.hypot(px - cx, pz - cz) < 26;
      let o = -wd; const cuts = [-wd]; while (o < wd - 0.3) { o += 0.45 + rf() * 0.7; cuts.push(Math.min(o, wd)); } if (cuts[cuts.length - 1] < wd) cuts.push(wd);
      for (let j = 0; j + 1 < cuts.length; j++) { const t = (rf() - 0.5) * 0.3, hue = rf(), crack = rf(), sunk = rf(); if (!near) continue;
        const g = 0.035, a0 = cuts[j] + g, a1 = cuts[j + 1] - g, d0 = d + g, d1 = Math.min(d + len, r - 0.2) - g, [qx0, qz0] = polar(az, d0), [qx1, qz1] = polar(az, d1);
        const q = clipProj([[qx0 + ux * a0, 0.012, qz0 + uz * a0], [qx0 + ux * a1, 0.012, qz0 + uz * a1], [qx1 + ux * a1, 0.012, qz1 + uz * a1], [qx1 + ux * a0, 0.012, qz1 + uz * a0]]);
        if (!q) continue;
        const b0 = k === 'church' ? '#8a7e66' : '#6a665c', c0 = mix(b0, t < 0 ? '#0a0a0e' : '#d8d4c8', Math.abs(t) * 1.5), cc = sunk < 0.08 ? '#2a2418' : hue < 0.3 ? mix(c0, '#7a6040', 0.32) : hue < 0.55 ? mix(c0, '#3e5070', 0.3) : hue < 0.68 ? mix(c0, '#8a7848', 0.3) : c0;
        raw(`<path d="${EL.P2(q)}" fill="${cc}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.7"/>`);
        if (crack < 0.2) { const A = W2C([qx0 + ux * (a0 + a1) / 2, 0.013, qz0 + uz * (a0 + a1) / 2]), B2 = W2C([qx1 + ux * (a0 * 0.3 + a1 * 0.7), 0.013, qz1 + uz * (a0 * 0.3 + a1 * 0.7)]);
          if (A[2] > NEAR && B2[2] > NEAR) { const pa = proj(A), pb = proj(B2), m = [(pa[0] + pb[0]) / 2 + (rf() - 0.5) * 8, (pa[1] + pb[1]) / 2]; raw(`<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(m[0])} ${f1(m[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="${INK}" stroke-width="0.8" fill="none" opacity="0.6"/>`); } } }
      d += len; }
    if (k === 'church') { const q = clipProj(pts); if (q) raw(`<path d="${EL.P2(q)}" fill="#ffd890" opacity="0.22"/>`); } }
  { const ring = (r0_, r1) => [...disc(r1), ...disc(r0_).reverse()]; raw(poly(disc(3.4), '#7a7262', ` stroke="${INK}" stroke-width="1.6"`)); raw(poly(disc(1.6), '#4a4a4c', ` stroke="${INK}" stroke-width="1.4"`)); }

  // ---- the moon's shadows: the wall's on the moon side reaching into the yard, then each house's (below)
  { const L = T.MOON, off = [-L[0] / L[1] * WH, -L[2] / L[1] * WH]; let sh = '';
    for (let k = 0; k < 90; k++) { const a0 = k * 4, a1 = a0 + 4, [x0, z0] = polar(a0, WR), [x1, z1] = polar(a1, WR), am = (a0 + 2) * D2R;
      if (Math.sin(am) * L[0] + Math.cos(am) * L[2] <= 0) continue;
      if (Math.abs((((a0 + 2) - GATE + 540) % 360) - 180) < (GATE_W / 2 / WR) / D2R) continue;
      const q = clipProj([[x0, 0.02, z0], [x1, 0.02, z1], [x1 + off[0], 0.02, z1 + off[1]], [x0 + off[0], 0.02, z0 + off[1]]]); if (q) sh += `<path d="${EL.P2(q)}"/>`; }
    raw(`<g fill="#03040a" opacity="0.36" filter="${K.blur(2)}">${sh}</g>`); }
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
      if (inward && q) { const rw = rng(k * 13 + 1); for (let j = 0; j < 2; j++) if (rw() < 0.5) { const t = rw(), h0 = WH - rw() * 0.5, len = 1 + rw() * 3; const A = W2C([ix0 + (ix1 - ix0) * t, h0, iz0 + (iz1 - iz0) * t]), B2 = W2C([ix0 + (ix1 - ix0) * t, h0 - len, iz0 + (iz1 - iz0) * t]);
          if (A[2] > NEAR && B2[2] > NEAR) { const a = proj(A), b = proj(B2), w = 0.3 * FL / A[2]; s += `<path d="M${f1(a[0] - w)} ${f1(a[1])} L${f1(a[0] + w)} ${f1(a[1])} L${f1(b[0] + w * 0.3)} ${f1(b[1])} L${f1(b[0] - w * 0.3)} ${f1(b[1])} Z" fill="${lin(a[0], a[1], b[0], b[1], [[0, '#14120e', 0.4], [1, '#14120e', 0]])}"/>`; } }
        if (rw() < 0.18) { const t = rw(); const A = W2C([ix0 + (ix1 - ix0) * t, 0.2, iz0 + (iz1 - iz0) * t]); if (A[2] > NEAR) { const a = proj(A), sc = FL / A[2]; for (let j = 0; j < 12; j++) s += `<circle cx="${f1(a[0] + (rw() - 0.5) * 1.6 * sc)}" cy="${f1(a[1] - rw() * 2.6 * sc)}" r="${f1(0.22 * sc * (0.6 + rw()))}" fill="${mix('#1e2a1c', '#34442c', rw())}"/>`; } } }
      if (k % 2 === 0 && (k * 7) % 11 !== 3 && (k * 5) % 13 !== 4) { const m = clipProj([[ix0, WH, iz0], [ix1, WH, iz1], [ix1, WH + 0.9, iz1], [ix0, WH + 0.9, iz0]]); if (m) s += shadeFace(m, '#565a64', 0.2); }
      return s; } });
  }
  // the houses, the gate, the well and the stone: true solids, every unit sorted on its own
  const houses = [...RING.map(([k, az, r]) => [k, T.B[k](az, r)]), ['gate', T.B.gate(GATE, WR - 0.2)], ['cart', T.B.cart(-88, 12.2)], ['well', T.B.well(119, 10.5)], ['memorial', T.B.memorial(160, 9.5)]];
  for (const [k, H_] of houses) {
    const b = H_.b;
    items.push({ d: dist(b.O[0], b.O[2]) + 400, draw: () => T.shadowOf(b), skipMask: true });
    for (const u of b.units) { const wc = b.W(u.c), c = toCam(wc[0], wc[2]); if (c[1] < -12 || (c[1] > 0 && Math.abs(c[0] / c[1]) > 3.2 && c[1] < 40)) continue;
      items.push({ d: dist(wc[0], wc[2]) + u.bias, draw: u.draw, key: k }); }
    // its small life and loose things, and its keeper beside the door
    for (const [kind, at, dir, k2] of H_.extras || []) { const w = b.W(at), c = W2C(w); if (c[2] < 0.8) continue; const p = proj(c); if (p[0] < -200 || p[0] > W + 200) continue;
      const sdir = (W2C(b.W([at[0] + 1, at[1], at[2]]))[0] - c[0]) >= 0 ? dir : -dir;   // the building's right, as the camera sees it
      const seed = Math.floor(Math.abs(w[0] * 977 + w[2] * 131 + at[1] * 71)) + 1; items.push({ key: k, d: dist(w[0], w[2]) - 0.05, draw: () => CR[kind](p, FL / c[2], TT + at[0] * 3.1, sdir, k2, seed) }); }
    if (H_.keeper) { const w = b.W(H_.keeper.at), c = W2C(w), img = keeperImg(H_.keeper.key);
      if (img && c[2] > 0.8) { const p = proj(c), sc = FL / c[2] / 338; if (p[0] > -400 && p[0] < W + 400)
        items.push({ key: k, d: dist(w[0], w[2]), draw: () => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.45 * FL / c[2])}" ry="${f1(0.1 * FL / c[2])}" fill="#03040a" opacity="0.5"/><image href="${img}" x="${f1(p[0] - 295 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"/>` }); } }
    if (H_.top) LAYOUT.anchors = Object.assign(LAYOUT.anchors || {}, { [k]: b.W([0, H_.top, 0]) });
    if (H_.top && k !== 'gate') { const front = b.Wd([0, 0, -1]), o = b.O; if ((cx - o[0]) * front[0] + (cz - o[2]) * front[2] > 0) { const p = T.ptW(b.W([0, H_.top, 0])); if (p) LAYOUT.plaques.push({ key: k, x: p[0], y: p[1], z: toCam(o[0], o[2])[1] }); } }
  }
  // billboards: trees outside, brothers, lantern posts at the doors, candles down the church path, the well and the stone
  const bill = (X, Z, fn, zmin = NEAR + 0.5) => { const [x, z] = toCam(X, Z); if (z < zmin) return null; const p = K.S.P(x, 0, z); if (p[0] < -300 || p[0] > W + 300) return null; const it = { d: dist(X, Z), draw: () => fn(p, FL / z) }; items.push(it); return it; };
  for (const [az, r, h, k] of TREES) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - h * 0.4 * s)}" stroke="#1a1410" stroke-width="${f1(0.4 * s)}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - h * 0.62 * s)}" rx="${f1(h * 0.28 * s)}" ry="${f1(h * 0.4 * s)}" fill="${mix('#1a2620', '#2a3a2e', k)}" stroke="${INK}" stroke-width="1.4"/>`, 14); }
  for (const [az, r] of YEWS) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => CR.yew(p, s, TT, 1, 0, Math.round(az * 7 + r * 13) + 500)); }
  for (const [az0, r, col] of MONKS) { const az = az0 + TT * (r % 2 ? 1.1 : -0.9), [X, Z] = polar(az, r); bill(X, Z, (p0, s) => { const p = [p0[0], p0[1] - Math.abs(Math.sin(TT * 5 + az0)) * 0.04 * s], q = s * 1.7 / 50; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(11 * q)}" ry="${f1(3 * q)}" fill="#000" opacity="0.4"/><path d="M${f1(p[0] - 9 * q)} ${f1(p[1])} C${f1(p[0] - 10 * q)} ${f1(p[1] - 20 * q)} ${f1(p[0] - 8 * q)} ${f1(p[1] - 34 * q)} ${f1(p[0] - 5 * q)} ${f1(p[1] - 40 * q)} C${f1(p[0] - 6 * q)} ${f1(p[1] - 50 * q)} ${f1(p[0] + 6 * q)} ${f1(p[1] - 50 * q)} ${f1(p[0] + 5 * q)} ${f1(p[1] - 40 * q)} C${f1(p[0] + 8 * q)} ${f1(p[1] - 34 * q)} ${f1(p[0] + 10 * q)} ${f1(p[1] - 20 * q)} ${f1(p[0] + 9 * q)} ${f1(p[1])} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`; }); }
  for (const [k, az, r] of DOORS) { const a = az * D2R, [X0, Z0] = polar(az, r - 2.6), X = X0 + Math.cos(a) * 2.2, Z = Z0 - Math.sin(a) * 2.2;
    bill(X, Z, (p, s) => { const top = p[1] - 2.4 * s, fl = 0.96 + 0.04 * Math.sin(TT * 2.3 + az); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(2.4 * s)}" ry="${f1(0.5 * s)}" fill="${rad(p[0], p[1], 2.4 * s, [[0, '#ffb860', 0.35 * fl], [1, '#ffb860', 0]])}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(top)}" stroke="#2a1e16" stroke-width="${f1(Math.max(1.4, 0.09 * s))}"/>` + EL.lantern(p[0], top, Math.max(0.25, s / 40)); }); }
  for (let z = 4; z < 15.5; z += 2.2) for (const sd of [-1, 1]) bill(sd * 2.4, z, (p, s) => { const q = s / 40; return `<circle cx="${f1(p[0])}" cy="${f1(p[1] - 8 * q)}" r="${f1(18 * q)}" fill="${rad(p[0], p[1] - 8 * q, 18 * q, [[0, '#ffb860', 0.55], [1, '#ffb860', 0]])}"/><rect x="${f1(p[0] - 2 * q)}" y="${f1(p[1] - 10 * q)}" width="${f1(4 * q)}" height="${f1(10 * q)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 12 * q)}" r="${f1(2.4 * q)}" fill="#ffd070"/>`; });
  // mist lying low and drifting round the yard
  { const rm = rng(4040); for (let i = 0; i < 14; i++) { const az = rm() * 360 + TT * (1.2 + rm()), r = 6 + rm() * 22, [X, Z] = polar(az, r), w = 5 + rm() * 6, op = 0.1 + rm() * 0.08;
    const mi = bill(X, Z, (p, s) => { const g = K.id('mg'); K.DEFS.push(`<radialGradient id="${g}"><stop offset="0" stop-color="#9aa4b8" stop-opacity="${f1(op * 100) / 100}"/><stop offset="1" stop-color="#9aa4b8" stop-opacity="0"/></radialGradient>`);
      return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 0.4 * s)}" rx="${f1(w * s)}" ry="${f1(0.9 * s)}" fill="url(#${g})"/>`; }, 2); if (mi) mi.mist = true; } }
  if (cam.mask) {
    const MASK = { church: '#ff0000', sacristy: '#00ff00', chapter: '#0000ff', guesthouse: '#ffff00', infirmarium: '#ff00ff', smithy: '#00ffff', almonry: '#ff8000', cellarium: '#8000ff', scriptorium: '#00ff80', gate: '#808080' };
    const flt = {}; for (const [k, c] of Object.entries({ ...MASK, none: '#000000' })) { const id = 'mk_' + k; flt[k] = id;
      K.DEFS.push(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer><feFlood flood-color="${c}"/><feComposite in2="a" operator="in"/></filter>`); }
    for (const it of items.sort((a, b) => b.d - a.d)) if (!it.skipMask && !it.mist) K.raw(`<g filter="url(#${flt[MASK[it.key] ? it.key : 'none']})">${it.draw()}</g>`);
    return { K, LAYOUT };
  }
  for (const it of items.sort((a, b) => b.d - a.d)) raw(it.draw());

  // ---- the night: the near ground darker, the edges of the frame falling away; cloud as the camera drops through it
  raw(`<rect x="-10" y="-10" width="${W + 20}" height="${H + 20}" fill="#121828" opacity="0.14"/>`);   // a lower key, as the reference rooms
  if (!cam.pano) {   // (the game draws its own edge darkening over the panorama)
    if (HZ > 0) raw(`<rect y="${H - 220}" width="${W}" height="220" fill="${lin(0, H - 220, 0, H, [[0, '#05060a', 0], [1, '#05060a', 0.55]])}"/>`);
    raw(`<rect width="${W}" height="${H}" fill="${rad(W / 2, H * 0.5, W * 0.72, [[0.55, '#000', 0], [1, '#05060a', 0.7]])}"/>`); }
  if (cam.cloud > 0) { const c = cam.cloud, gr = 1 + (1 - c) * 1.6;
    const rc = rng(77); let s = '';
    for (let k = 0; k < 14; k++) { const x = W / 2 + (rc() - 0.5) * W * 1.3 * gr, y = H / 2 + (rc() - 0.5) * H * 1.2 * gr, r = (220 + rc() * 300) * gr; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${mix('#6a7286', '#a8b0c0', rc())}"/>`; }
    raw(`<g opacity="${f1(Math.min(1, c * 1.25))}" filter="${blur(40)}">${s}</g>`); }
  if (cam.fade) raw(`<rect width="${W}" height="${H}" fill="#000" opacity="${f1(Math.min(1, cam.fade) * 100) / 100}"/>`);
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
