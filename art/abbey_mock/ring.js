// (2026-12-22: the game's yard is now yard3d/; this file still holds the plan it is built from)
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
// (Cole, 2026-12-05: "not a residential cul-de-sac"; layout C, "the green", chosen from the plans in plan.js, which is
// where the layout lives: houses at their own distances and angles round a village green, a many-sided wall)
const PLAN = require('./plan');
const LY = PLAN.LAYOUTS.C;
const RING = LY.ring;   // [key, azimuth, radius, yaw]
const wallR = az => PLAN.wallR(LY, az);
const WT = 1.6, WH = 6, GATE = LY.gate, GATE_W = 14, WR = wallR(GATE);
const DOOR_U = { church: 0, scriptorium: 0, sacristy: 0, chapter: 0, guesthouse: -1, infirmarium: 0, smithy: -0.6, almonry: -0.4, cellarium: 0, gate: 0 };
// a house's frame on the ground: its origin, its right and its back (out from the yard), as the houses are built (town3d)
const frameOf = (az, r, yaw = 0) => { const a = az * Math.PI / 180, f = a + yaw * Math.PI / 180; return { O: [r * Math.sin(a), r * Math.cos(a)], R: [Math.cos(f), -Math.sin(f)], B: [Math.sin(f), Math.cos(f)] }; };
const onFrame = (F, u, v) => [F.O[0] + F.R[0] * u + F.B[0] * v, F.O[1] + F.R[1] * u + F.B[1] * v];
const GREEN = PLAN.blobPts([0, 0], LY.green.r, LY.green.blob, 2), POND = PLAN.blobPts((([a, r]) => [r * Math.sin(a * Math.PI / 180), r * Math.cos(a * Math.PI / 180)])(LY.pond), LY.pond[2], 0.3, 5);
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// the ways: the main way from the gate across the green to the church, a track round the green, a worn spur off the
// nearest of those to every door, lanes out between the houses to the back gardens
const densify = (pts, step = 0.5) => { const o = []; for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 0; i < n; i++) o.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); } o.push(pts[pts.length - 1]); return o; };
const MAIN = densify(LY.main.map(([x, z], k) => k === 0 ? [x, -wallR(180) + 0.5] : [x, z])), LOOP = densify([...PLAN.blobPts([0, 0], LY.loop, 0.18, 2, 48), PLAN.blobPts([0, 0], LY.loop, 0.18, 2, 48)[0]]);
const SPURS = RING.filter(([k]) => k !== 'church').map(([k, az, r, yaw]) => { const F = frameOf(az, r, yaw), door = onFrame(F, DOOR_U[k], -0.1);
  let best = MAIN[0], bd = 1e9; for (const p of [...MAIN, ...LOOP]) { const d = Math.hypot(p[0] - door[0], p[1] - door[1]); if (d < bd) { bd = d; best = p; } }
  const mid = [(best[0] + door[0]) / 2 + Math.sin(az) * 0.8, (best[1] + door[1]) / 2 + Math.cos(az) * 0.8], sp = []; for (let t = 0; t <= 1.0001; t += 0.0625) sp.push([(1 - t) ** 2 * best[0] + 2 * (1 - t) * t * mid[0] + t * t * door[0], (1 - t) ** 2 * best[1] + 2 * (1 - t) * t * mid[1] + t * t * door[1]]);
  return { k, pts: sp, door }; });
{ const cF = frameOf(RING[0][1], RING[0][2], RING[0][3]), cd = onFrame(cF, 0, -0.1); MAIN.push(...densify([MAIN[MAIN.length - 1], cd]).slice(1)); }
const LANES = (LY.lanes || []).map(([la, lr]) => densify([[(lr - 4) * Math.sin(la * Math.PI / 180), (lr - 4) * Math.cos(la * Math.PI / 180)], [(wallR(la) - 0.6) * Math.sin(la * Math.PI / 180), (wallR(la) - 0.6) * Math.cos(la * Math.PI / 180)]]));
const WAYS = [{ pts: MAIN, w: 1.6 }, { pts: LOOP, w: 1.0 }, ...SPURS.map(sp => ({ pts: sp.pts, w: 0.85 })), ...LANES.map(pts => ({ pts, w: 0.7 }))];
const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const onWay = (x, z, pad = 0) => WAYS.some(w => { for (let i = 0; i < w.pts.length - 1; i++) if (segD([x, z], w.pts[i], w.pts[i + 1]) < w.w + pad) return true; return false; });
const Town3D = require('./town3d');
const CR = require('./creatures');
// keepers in the yard, rendered by art/party/render_rig.js worlds/keepers_yard <key> (human canvas 600 x 820, ground 790)
const KEEPER_PNG = {};
function keeperImg(key) { if (!(key in KEEPER_PNG)) { const f = path.join(__dirname, '../party/out/rig/worlds/keepers_yard_' + key + '/check.png'); KEEPER_PNG[key] = fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null; } return KEEPER_PNG[key]; }
// fixed scatter: stars, cloud bands, trees outside the wall, brothers in the yard
const r0 = rng(4242);
const STARS = Array.from({ length: 320 }, () => [r0() * Math.PI * 2, 0.06 + Math.pow(r0(), 0.8) * 1.1, 0.5 + r0() * 1.1, 0.3 + r0() * 0.6]);
const CLOUDS = Array.from({ length: 16 }, () => [r0() * Math.PI * 2, 0.05 + r0() * 0.28, 0.12 + r0() * 0.22, r0()]);
// a fuller night (Cole, 2026-12-05: more stars and cloud): fine star dust, a few bright stars with a glint, and banks of
// cloud lit silver along their tops by the moon; kept under the panorama's top (the shader carries the sky on above it)
const r1 = rng(5151);
const DUST = Array.from({ length: 1400 }, () => [r1() * Math.PI * 2, 0.04 + Math.pow(r1(), 0.9) * 0.74, 0.55 + r1() * 0.6, 0.25 + r1() * 0.5, r1()]);
const BRIGHT = Array.from({ length: 34 }, () => [r1() * Math.PI * 2, 0.1 + r1() * 0.62, 1.4 + r1() * 1.1, r1()]);
const BANKS = Array.from({ length: 22 }, () => { const az = r1() * Math.PI * 2, el = 0.08 + Math.pow(r1(), 1.3) * 0.48, len = 0.18 + r1() * 0.4, puffs = [];
  const n = 5 + Math.floor(len * 16); for (let j = 0; j < n; j++) { const u = j / (n - 1), sw = Math.sin(u * Math.PI); puffs.push([az + len * u + (r1() - 0.5) * 0.025, el + (r1() - 0.4) * 0.02 * sw, 0.01 + sw * (0.012 + r1() * 0.034)]); }
  // billows heaped on the middle of the bank, so its moonlit top is lumpy rather than one smooth line
  const m = 2 + Math.floor(r1() * 4); for (let j = 0; j < m; j++) { const u = 0.2 + r1() * 0.6, sw = Math.sin(u * Math.PI); puffs.push([az + len * u, el + 0.02 + r1() * 0.03 * sw, 0.012 + r1() * 0.022 * sw]); }
  return { az, el, puffs, k: r1() }; });
// thin high wisps, silvered by the moon
const WISPS = Array.from({ length: 26 }, () => [r1() * Math.PI * 2, 0.3 + r1() * 0.38, 0.15 + r1() * 0.35, r1()]);
const TREES = []; while (TREES.length < 70) { const a = r0() * 360, r = 39 + r0() * 70; if (Math.abs(((a - 180 + 540) % 360) - 180) < 7) continue; TREES.push([a, r, 6 + r0() * 6, r0()]); }
const MONKS = [[-20, 10.6, '#3a3430'], [82, 10.9, '#4a3e30'], [160, 10.4, '#3a3430'], [-155, 11.1, '#5a4a3a']];   // walking the track round the green
// yews and carts in the gaps between the houses, so the ring reads as one town
const YEWS = LY.yews;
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
  const SL = RING.find(q => q[0] === (process.env.SLICE || 'almonry')), ALM = SL[1] * D2R, FLY = SL[2] - 4.2;   // the building turned to and walked into (SLICE=smithy ...)
  if (shot === 'slice_turn') { const a = ease(i / 104); return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: ALM * a, cloud: 0, t: 20 + i / 30 }; }
  if (shot === 'slice_hold') return { cx: 0, cz: 0, E: 2.4, HZ: 600, th: ALM, cloud: 0, t: 23.5 + i / 30, hover: SL[0] };
  if (shot === 'slice_fly') { const t = i / 71, a = t * t * (3 - 2 * t), d = lerp(0, FLY, a);
    return { cx: d * Math.sin(ALM), cz: d * Math.cos(ALM), E: lerp(2.4, 1.75, a), HZ: lerp(600, 560, a), th: ALM, cloud: 0, t: 25.5 + i / 30, hover: SL[0], fade: Math.max(0, (t - 0.72) / 0.28) }; }
  // the panorama bake (pano.py): 16 narrow views round the middle of the yard, time stopped
  if (shot === 'mask') return { cx: 0, cz: 0, E: 2.4, HZ: 735, th: i * Math.PI * 2 / 16, cloud: 0, t: 0, W: 440, H: 1270, FL: 760, pano: true, mask: true };
  if (shot === 'pano') return { cx: 0, cz: 0, E: 2.4, HZ: 735, th: i * Math.PI * 2 / 16, cloud: 0, t: 0, W: 440, H: 1270, FL: 760, pano: true };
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
  for (const [k, az, r, yaw = 0] of [...RING, ['gate', GATE, WR, 0]]) { const F = frameOf(az, r, yaw), lp = onFrame(F, DOOR_U[k] + 2.2, -2.6), dp = onFrame(F, DOOR_U[k], -0.6);
    warm.push({ p: [lp[0], 2.35, lp[1]], r: 4.2, k: 0.36 }); if (k !== 'gate') warm.push({ p: [dp[0], 1.3, dp[1]], r: 2.6, k: 0.22 }); }   // the shut gate throws no light
  { const q = RING.find(v => v[0] === 'almonry'), wl = onFrame(frameOf(q[1], q[2], q[3]), 2.97, -0.33); warm.push({ p: [wl[0], 2.33, wl[1]], r: 3.2, k: 0.4 }); }
  cam.warm = warm;
  const T = Town3D(K, { ...cam, FL }, EL.EM);
  const houses = [...RING.map(([k, az, r, yaw]) => [k, T.B[k](az, r, yaw)]), ['gate', T.B.gate(GATE, WR - 0.2)], ['cart', T.B.cart(...LY.cart)], ['well', T.B.well(...LY.well)], ['memorial', T.B.memorial(...LY.memorial)]];
  // every house's name on a flat board on its front, facing the yard: [u, v, width, height, face z], emblem
  const BOARDS = { church: [0, 5.62, 2.9, 0.62, 0, 'cross'], scriptorium: [0, 5.45, 2.6, 0.66, 0, 'quill'], sacristy: [0, 2.4, 1.95, 0.58, 0, 'relic'], chapter: [0, 3.1, 2.1, 0.5, -1.9, 'seal'],
    guesthouse: [1.1, 3.0, 2.4, 0.56, -0.45, 'bed'], infirmarium: [0, 3.45, 2.6, 0.6, 0, 'mortar'], smithy: [-0.6, 3.6, 2.4, 0.62, 0, 'anvil'], almonry: [0, 3.12, 2.1, 0.58, -0.4, 'purse'], cellarium: [0, 3.2, 2.6, 0.64, 0, 'barrel'] };
  const TITLES = { church: 'The Church', scriptorium: 'Scriptorium', sacristy: 'Sacristy', chapter: 'Chapter House', guesthouse: 'Guesthouse', infirmarium: 'Infirmarium', smithy: 'Smithy', almonry: 'Almonry', cellarium: 'Cellarium' };
  for (const [k, H_] of houses) if (BOARDS[k]) { const [u, v, w, h, z, em] = BOARDS[k]; T.nameBoard(H_.b, u, v, w, h, z, TITLES[k], em); }
  // round towers where the wall turns a corner, capped in slate
  LY.wall.forEach(([az], i) => { if (Math.abs(((az - GATE + 540) % 360) - 180) < 14) return; const b = T.Building(az, wallR(az) + 0.7, 700 + i); b.stone = 'granite';
    T.unit(b, [T.prismN(0, 0, 1.7, 12, 0, WH + 1.6, T.mats.stone, () => [T.courses(700 + i)]), T.pyramidN(0, 0, 2.0, 12, WH + 1.6, 2.2, T.mats.slate)], [], { bias: -1 }); T.soffit(b, 0, 0, 1.7, 2.0, 12, WH + 1.6); houses.push(['tower', { b }]); });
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
  // what the game's yard life needs (scripts/yard_life.gd, via pano.py): the eye height, the ways people walk, the doors,
  // the warm lights that fall on them, the places they work; all in yard metres (X east, Z north, from the yard's centre)
  { const r2 = v => Math.round(v * 100) / 100, pt = p => [r2(p[0]), r2(p[1])];
    LAYOUT.life = { eye: cam.E, main: MAIN.filter((_, k) => k % 2 === 0).map(pt), loop: LOOP.filter((_, k) => k % 2 === 0).map(pt), spurs: Object.fromEntries(SPURS.map(sp => [sp.k, sp.pts.map(pt)])),
      doors: Object.fromEntries([...RING, ['gate', GATE, WR, 0]].map(([k, az, r, yaw = 0]) => [k, pt(onFrame(frameOf(az, r, yaw), DOOR_U[k], -0.6))])),
      warm: (cam.warm || []).map(w => [r2(w.p[0]), r2(w.p[1]), r2(w.p[2]), w.r, w.k]),
      keepers: [], places: { well: pt(polar(...LY.well)), memorial: pt(polar(...LY.memorial)), cart: pt(polar(LY.cart[0], LY.cart[1])), pond: pt(polar(LY.pond[0], LY.pond[1])) } }; }

  // ---- the sky, its stars, the moon and the cloud bands, all fixed to the heavens as the camera turns
  raw(`<rect width="${W}" height="${H}" fill="${lin(0, HZ - 760, 0, HZ, [[0, '#0a0e20'], [0.6, '#232c48'], [1, '#5e6678']])}"/>`);
  for (const [az, el, r, o] of STARS) { const p = sky(az, el); if (p && p[1] > -5 && p[1] < HZ && p[0] > -5 && p[0] < W + 5) raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#e8ecf8" opacity="${f1(o)}"/>`); }
  { const p = sky(-28 * D2R, 0.42); if (p) raw(K.glow(p[0], p[1], 150, 150, '#c8d4f0', 0.3) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="34" fill="#e8ecf4" stroke="${INK}" stroke-width="2"/><circle cx="${f1(p[0] - 11)}" cy="${f1(p[1] - 8)}" r="8" fill="#c8ccd8" opacity="0.6"/>`); }
  // star dust and bright stars (the dust tinted a little warm or cool), then the cloud banks over them
  { let o = ''; for (const [az, el, r, op, tint] of DUST) { const p = sky(az, el); if (p && p[1] > -5 && p[1] < HZ - 20 && p[0] > -5 && p[0] < W + 5) o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${tint < 0.2 ? '#f0e0c8' : tint > 0.8 ? '#c8d8ff' : '#e8ecf8'}" opacity="${f1(op)}"/>`; } raw(o); }
  for (const [az, el, r, tw] of BRIGHT) { const p = sky(az, el); if (!p || p[1] < -10 || p[1] > HZ - 40 || p[0] < -10 || p[0] > W + 10) continue;
    const L = r * (3.2 + tw * 2.5), c = tw < 0.25 ? '#ffe8c8' : '#e8f0ff';
    raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * 4)}" fill="${rad(p[0], p[1], r * 4, [[0, c, 0.35], [1, c, 0]])}"/><path d="M${f1(p[0] - L)} ${f1(p[1])} L${f1(p[0] + L)} ${f1(p[1])} M${f1(p[0])} ${f1(p[1] - L)} L${f1(p[0])} ${f1(p[1] + L)}" stroke="${c}" stroke-width="0.7" opacity="0.55"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#fbfcff"/>`); }
  for (const [az, el, len, k] of WISPS) { const pts = []; for (let j = 0; j <= 14; j++) { const p = sky(az + len * j / 14, el + Math.sin(j / 14 * Math.PI * 1.3 + k * 3) * 0.012); if (p) pts.push(p); }
    if (pts.length > 4) { const near = Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(az + len / 2 + 28 * D2R), Math.cos(az + len / 2 + 28 * D2R))) / 1.3);
      raw(`<path d="${K.smooth(pts, false, 0.8)}" stroke="${mix('#465070', '#a8b4d0', near)}" stroke-width="${f1(12 + k * 16)}" fill="none" stroke-linecap="round" opacity="${f1(0.12 + near * 0.2)}" filter="${blur(5 + k * 4)}"/>`); } }
  { const MZ = -28 * D2R;
    // each puff is an ellipse on the sky itself (traced through sky(), not drawn flat), so a bank lines up where two
    // of the panorama's views meet
    const puff = (az, el, rx, ry) => { const q = []; for (let j = 0; j < 18; j++) { const t = j / 18 * Math.PI * 2, p = sky(az + Math.cos(t) * rx, el + Math.sin(t) * ry); if (!p) return ''; q.push(p); } return `<path d="${K.smooth(q, true, 0.8)}"/>`; };
    for (const B of BANKS) { if (!B.puffs.some(([az, el]) => sky(az, el))) continue;
      const dm = Math.abs(Math.atan2(Math.sin(B.az + 0.15 - MZ), Math.cos(B.az + 0.15 - MZ))), near = Math.max(0, 1 - dm / 1.2);
      const lit = mix('#4a5470', '#b8c2dc', 0.25 + near * 0.75), body = mix('#1c2236', '#2e3650', B.k), under = '#141828';
      let rim = '', bod = '', und = '';
      for (const [az, el, rr] of B.puffs) { rim += puff(az, el + rr * 0.22, rr * 1.5, rr); bod += puff(az, el, rr * 1.5, rr * 0.92); und += puff(az, el - rr * 0.35, rr * 1.6, rr * 0.55); }
      raw(`<g opacity="${f1(0.72 + B.k * 0.2)}"><g fill="${lit}" filter="${blur(1.8)}">${rim}</g><g fill="${body}" filter="${blur(2.2)}">${bod}</g><g fill="${under}" opacity="0.6" filter="${blur(4)}">${und}</g></g>`); } }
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
  const yardPoly = d => Array.from({ length: 120 }, (_, k) => { const [x, z] = polar(k * 3, wallR(k * 3) + d); return [x, 0, z]; });
  const disc = r => Array.from({ length: 96 }, (_, k) => { const [x, z] = polar(k * 3.75, r); return [x, 0, z]; });
  raw(poly(yardPoly(0.2), '#3e3a32'));
  raw(poly(yardPoly(0.2), 'url(#mottle)', ' opacity="0.5"'));
  for (let r = 4; r < 0; r += 2) { const q = clipProj(disc(r)); if (q) raw(`<path d="${EL.P2(q)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.16"/>`); }
  // the yard's wear: grass at the wall's foot and in the corners, cobbles about the middle, puddles holding the moon
  const rg = rng(909);
  for (let i = 0; i < 70; i++) { const rg = rng(5000 + i), az = rg() * 360, r = (i < 50 ? wallR(az) - 0.4 - rg() * 4 : 15 + rg() * 3), w = 0.8 + rg() * 2.2, [x, z] = polar(az, r);
    const q = clipProj(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2; return [x + Math.cos(a) * w * (0.6 + rg() * 0.5), 0.01, z + Math.sin(a) * w * 0.6 * (0.6 + rg() * 0.5)]; }));
    if (q) raw(`<path d="${EL.P2(q)}" fill="${mix('#26302a', '#34402e', rg())}" opacity="0.75"/>`); }
  // the green: rough grass on a fixed world grid near us (tufts of blades, darker at the root, the moon on their tips),
  // worn bare at its edges and where feet cut across it; plain turf far off
  { const q = clipProj(GREEN.map(([x, z]) => [x, 0.006, z])); if (q) raw(`<path d="${EL.P2(q)}" fill="#2c3a26" stroke="${INK}" stroke-width="1.2"/><path d="${EL.P2(q)}" fill="url(#mottle)" opacity="0.55"/>`); }
  { const cell = 0.3, tf = []; const x0 = Math.floor((cx - 15) / cell), x1 = Math.ceil((cx + 15) / cell), z0 = Math.floor((cz - 15) / cell), z1 = Math.ceil((cz + 15) / cell);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const rc = rng(((gx + 700) * 7919 + (gz + 700) * 104729) >>> 0), x = gx * cell + (rc() - 0.5) * cell, z = gz * cell + (rc() - 0.5) * cell;
      if ((x - cx) ** 2 + (z - cz) ** 2 > 225 || !inPoly([x, z], GREEN) || onWay(x, z, 0.15) || inPoly([x, z], POND)) continue;
      const c = toCam(x, z); if (c[1] < 0.7 || Math.abs(c[0] / c[1]) > 1.25) continue; const pxm = FL / c[1]; if (pxm < 18) continue;
      const n = 3 + Math.floor(rc() * 3), tone = rc();
      for (let k = 0; k < n; k++) { const bx = x + (rc() - 0.5) * 0.12, bz = z + (rc() - 0.5) * 0.08, h = 0.07 + rc() * 0.12, lean = (rc() - 0.5) * 0.08, A = W2C([bx, 0.01, bz]), B_ = W2C([bx + lean, h, bz]); if (A[2] < NEAR || B_[2] < NEAR) continue;
        const a_ = proj(A), b_ = proj(B_); tf.push(`<path d="M${f1(a_[0])} ${f1(a_[1])} Q${f1((a_[0] + b_[0]) / 2 + lean * pxm * 0.6)} ${f1((a_[1] + b_[1]) / 2)} ${f1(b_[0])} ${f1(b_[1])}" stroke="${mix('#1e2a18', '#6a8a5a', tone * 0.6 + k * 0.08)}" stroke-width="${f1(Math.max(0.7, 0.012 * pxm))}" fill="none" stroke-linecap="round"/>`); }
      if (rc() < 0.04) { const A = W2C([x, 0.02, z]); if (A[2] > NEAR) { const a_ = proj(A); tf.push(`<circle cx="${f1(a_[0])}" cy="${f1(a_[1] - 0.06 * pxm)}" r="${f1(Math.max(0.8, 0.012 * pxm))}" fill="#e8e4d0" opacity="0.8"/>`); } } }   // a daisy shut for the night
    raw(tf.join('')); }
  // the pond: black water with the moon in it, a lip of stones, reeds standing at its edge
  { const q = clipProj(POND.map(([x, z]) => [x, 0.01, z])); if (q) { const [ya, yb] = [Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[1]))], xs = q.map(p => p[0]), xm = (Math.min(...xs) + Math.max(...xs)) / 2;
      raw(`<path d="${EL.P2(q)}" fill="${lin(0, ya, 0, yb, [[0, '#2e3a58'], [1, '#121626']])}" stroke="${INK}" stroke-width="2"/><ellipse cx="${f1(xm)}" cy="${f1(ya + (yb - ya) * 0.45)}" rx="${f1((Math.max(...xs) - Math.min(...xs)) * 0.16)}" ry="${f1(Math.max(1, (yb - ya) * 0.12))}" fill="#c8d4f0" opacity="0.35"/>`);
      const rp = rng(555); for (let k = 0; k < POND.length; k++) { const [x, z] = POND[k], A = W2C([x, 0.02, z]); if (A[2] < NEAR) continue; const a_ = proj(A), pxm = FL / A[2];
        raw(`<ellipse cx="${f1(a_[0])}" cy="${f1(a_[1])}" rx="${f1(0.13 * pxm)}" ry="${f1(0.06 * pxm)}" fill="${mix('#4a4a4c', '#8a8a84', rp())}" stroke="${INK}" stroke-width="1"/>`);
        if (rp() < 0.5) for (let j = 0; j < 5; j++) { const h = 0.4 + rp() * 0.6, B_ = W2C([x + (rp() - 0.5) * 0.3, h, z + (rp() - 0.5) * 0.2]); if (B_[2] < NEAR) continue; const b_ = proj(B_); raw(`<path d="M${f1(a_[0] + (rp() - 0.5) * 4)} ${f1(a_[1])} Q${f1((a_[0] + b_[0]) / 2 + 3)} ${f1((a_[1] + b_[1]) / 2)} ${f1(b_[0])} ${f1(b_[1])}" stroke="${mix('#2a3a20', '#7a8a5a', rp())}" stroke-width="${f1(Math.max(0.8, 0.02 * pxm))}" fill="none"/>`); if (rp() < 0.3) raw(`<ellipse cx="${f1(b_[0])}" cy="${f1(b_[1] + 0.06 * pxm)}" rx="${f1(0.025 * pxm)}" ry="${f1(0.07 * pxm)}" fill="#3a2a1a" stroke="${INK}" stroke-width="0.8"/>`); } } } }
  // the infirmarium's herb garden: dug beds in a wattle edge, the plants themselves stand up among the billboards
  const GARDEN = !LY.garden ? null : (() => { const [ga, gr, gw, gd, gy] = LY.garden, F = frameOf(ga, gr, gy), q = [[-gw / 2, -gd / 2], [gw / 2, -gd / 2], [gw / 2, gd / 2], [-gw / 2, gd / 2]].map(([u, v]) => onFrame(F, u, v)); return { F, q, gw, gd }; })();
  if (GARDEN) { const q = clipProj(GARDEN.q.map(([x, z]) => [x, 0.012, z])); if (q) raw(`<path d="${EL.P2(q)}" fill="#2a2016" stroke="#4a3a24" stroke-width="3"/><path d="${EL.P2(q)}" fill="url(#mottle)" opacity="0.6"/>`);
    for (let k = 1; k < 4; k++) { const a = onFrame(GARDEN.F, -GARDEN.gw / 2, -GARDEN.gd / 2 + k * GARDEN.gd / 4), b2 = onFrame(GARDEN.F, GARDEN.gw / 2, -GARDEN.gd / 2 + k * GARDEN.gd / 4), A = W2C([a[0], 0.015, a[1]]), B_ = W2C([b2[0], 0.015, b2[1]]); if (A[2] > NEAR && B_[2] > NEAR) { const a_ = proj(A), b_ = proj(B_); raw(EL.ln(a_[0], a_[1], b_[0], b_[1], Math.max(1, 0.1 * FL / A[2]), '#4a3e2a', 0.8)); } } }
  // the yard's floor near us: cobbles bedded in trodden mud, on a fixed world grid (so they stay put as we turn), each its
  // own size, tone and hue, as the reference rooms' floors; the paths' flags and the mud lie over them
  { const cell = 0.3, R2 = 13 * 13, base = mix('#4a463e', '#2a2620', 0.3), ccs = [];
    const onPath = (x, z) => onWay(x, z, 0.1) || inPoly([x, z], GREEN) || inPoly([x, z], POND) || (GARDEN && inPoly([x, z], GARDEN.q));
    const x0 = Math.floor((cx - 13) / cell), x1 = Math.ceil((cx + 13) / cell), z0 = Math.floor((cz - 13) / cell), z1 = Math.ceil((cz + 13) / cell);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      const rc = rng(((gx + 500) * 7919 + (gz + 500) * 104729) >>> 0), x = gx * cell + (rc() - 0.5) * cell * 0.5, z = gz * cell + (rc() - 0.5) * cell * 0.5, rr = cell * (0.36 + rc() * 0.2), tone = rc(), hue = rc(), sk = rc();
      if ((x - cx) ** 2 + (z - cz) ** 2 > R2 || Math.hypot(x, z) > wallR(Math.atan2(x, z) / D2R) - 0.5 || onPath(x, z)) continue;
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
  { const cF = frameOf(...LY.cart), cp = onFrame(cF, -1.4, 0), g = [0, -WR + 1.5], m = [(g[0] + cp[0]) / 2 + 2, (g[1] + cp[1]) / 2], rut = densify([g, m, cp], 0.4);   // the cart's ruts in from the gate
    for (const off of [-0.75, 0.75]) { let prev = null; for (let i = 0; i < rut.length; i++) { const a2 = rut[Math.max(0, i - 1)], b2 = rut[Math.min(rut.length - 1, i + 1)], dx = b2[0] - a2[0], dz = b2[1] - a2[1], l = Math.hypot(dx, dz) || 1, A = W2C([rut[i][0] - dz / l * off, 0.015, rut[i][1] + dx / l * off]);
      if (prev && A[2] > NEAR && prev[2] > NEAR) { const a_ = proj(prev), b_ = proj(A), w = Math.max(1, 0.12 * FL / A[2]); raw(EL.ln(a_[0], a_[1], b_[0], b_[1], w, '#16120c', 0.7)); } prev = A; } } }
  for (let i = 0; i < 160; i++) { const rg = rng(11000 + i), az = RING.find(q => q[0] === (i % 2 ? 'almonry' : 'cellarium'))[1] + (rg() - 0.5) * 22, r = 9 + rg() * 6, [x, z] = polar(az, r), A = W2C([x, 0.015, z]); if (A[2] < 1.2 || FL / A[2] < 25) continue;
    const a2 = rg() * Math.PI, B_ = W2C([x + Math.cos(a2) * 0.25, 0.015, z + Math.sin(a2) * 0.25]); if (B_[2] < NEAR) continue; const p1 = proj(A), p2 = proj(B_); raw(EL.ln(p1[0], p1[1], p2[0], p2[1], 1.1, mix('#8a7440', '#c0a860', rg()), 0.7)); }
  // the ways. Tracks of trodden earth and grit round the green, off it to the doors, and out between the houses: soft
  // edged, darker where the wet lies, stones worked up through them near us
  const strip = (pts, wd) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, n = [-dz / l, dx / l];
    L.push([pts[i][0] + n[0] * wd, 0.011, pts[i][1] + n[1] * wd]); R.push([pts[i][0] - n[0] * wd, 0.011, pts[i][1] - n[1] * wd]); } return [...L, ...R.reverse()]; };
  { let tr = ''; for (const [pts, wd] of [[LOOP, 1.0], ...SPURS.map(sp => [sp.pts, 0.85]), ...LANES.map(p => [p, 0.7])]) for (let i = 0; i + 1 < pts.length; i += 6) { const q = clipProj(strip(pts.slice(i, i + 7), wd)); if (q) tr += `<path d="${EL.P2(q)}"/>`; }
    raw(`<g fill="#5a4e3c" filter="${K.blur(1.6)}">${tr}</g>`); raw(`<g fill="url(#mottle)" opacity="0.5">${tr}</g>`);
    const rp = rng(808); for (const [pts, wd] of [[LOOP, 1.0], ...SPURS.map(sp => [sp.pts, 0.85])]) for (let i = 0; i < pts.length; i++) for (let j = 0; j < 3; j++) { const x = pts[i][0] + (rp() - 0.5) * wd * 1.6, z = pts[i][1] + (rp() - 0.5) * wd * 1.6, A = W2C([x, 0.013, z]); if (A[2] < 1 || FL / A[2] < 30) continue;
      const a_ = proj(A), pxm = FL / A[2]; raw(`<ellipse cx="${f1(a_[0])}" cy="${f1(a_[1])}" rx="${f1(0.05 * pxm * (0.6 + rp()))}" ry="${f1(0.025 * pxm * (0.6 + rp()))}" fill="${mix('#6a665c', '#9a948a', rp())}" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.7"/>`); } }
  // the main way, flagged from the gate across the green to the church door: each flag its own cel, its own tone and hue,
  // dark joints, the odd crack, sunk ones filled with mud; plain far off; the church's end lit; doorsteps flagged
  const flagWay = (pts, wd, b0, seed) => { const Ls = [0]; for (let i = 1; i < pts.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = Ls[Ls.length - 1];
    const at = (d, o) => { let i = 0; while (i < pts.length - 2 && Ls[i + 1] < d) i++; const t = (d - Ls[i]) / ((Ls[i + 1] - Ls[i]) || 1), a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [a[0] + dx * t - dz / l * o, a[1] + dz * t + dx / l * o]; };
    { const q = clipProj(strip(pts, wd)); if (q) raw(`<path d="${EL.P2(q)}" fill="${mix(b0, '#000', 0.45)}" stroke="${INK}" stroke-width="1.4"/>`); }
    for (let d = 0, n = 0; d < tot - 0.1; n++) { const rf = rng(seed * 1000 + n), len = 0.65 + rf() * 0.45, d1 = Math.min(d + len, tot), mid = at((d + d1) / 2, 0);
      if (Math.hypot(mid[0] - cx, mid[1] - cz) < 26) { let o = -wd; const cuts = [-wd]; while (o < wd - 0.3) { o += 0.45 + rf() * 0.7; cuts.push(Math.min(o, wd)); } if (cuts[cuts.length - 1] < wd) cuts.push(wd);
        for (let j = 0; j + 1 < cuts.length; j++) { const t = (rf() - 0.5) * 0.3, hue = rf(), crack = rf(), sunk = rf(), g = 0.035, a0 = cuts[j] + g, a1 = cuts[j + 1] - g, e0 = d + g, e1 = d1 - g;
          const corners = [at(e0, a0), at(e0, a1), at(e1, a1), at(e1, a0)], q = clipProj(corners.map(([x, z]) => [x, 0.013, z])); if (!q) continue;
          const c0 = mix(b0, t < 0 ? '#0a0a0e' : '#d8d4c8', Math.abs(t) * 1.5), cc = sunk < 0.08 ? '#2a2418' : hue < 0.3 ? mix(c0, '#7a6040', 0.32) : hue < 0.55 ? mix(c0, '#3e5070', 0.3) : hue < 0.68 ? mix(c0, '#8a7848', 0.3) : c0;
          raw(`<path d="${EL.P2(q)}" fill="${cc}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.7"/>`);
          if (crack < 0.2) { const A = W2C([...[at((e0 + e1) / 2, (a0 + a1) / 2)].map(([x, z]) => [x, 0.014, z])[0]]), B2 = W2C([...[at(e1 - 0.05, a0 * 0.3 + a1 * 0.7)].map(([x, z]) => [x, 0.014, z])[0]]);
            if (A[2] > NEAR && B2[2] > NEAR) { const pa = proj(A), pb = proj(B2); raw(`<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1((pa[0] + pb[0]) / 2 + (rf() - 0.5) * 8)} ${f1((pa[1] + pb[1]) / 2)} L${f1(pb[0])} ${f1(pb[1])}" stroke="${INK}" stroke-width="0.8" fill="none" opacity="0.6"/>`); } } } }
      d += len; } };
  flagWay(MAIN, 1.6, '#7a7262', 77);
  for (const sp of SPURS) flagWay(sp.pts.slice(-4), 0.8, '#6a665c', 91 + sp.k.length);
  { const q = clipProj(strip(MAIN.filter(p => p[1] > 8), 1.6)); if (q) raw(`<path d="${EL.P2(q)}" fill="#ffd890" opacity="0.18"/>`); }

  // ---- the moon's shadows: the wall's on the moon side reaching into the yard, then each house's (below)
  { const L = T.MOON, off = [-L[0] / L[1] * WH, -L[2] / L[1] * WH]; let sh = '';
    for (let k = 0; k < 90; k++) { const a0 = k * 4, a1 = a0 + 4, [x0, z0] = polar(a0, wallR(a0)), [x1, z1] = polar(a1, wallR(a1)), am = (a0 + 2) * D2R;
      if (Math.sin(am) * L[0] + Math.cos(am) * L[2] <= 0) continue;
      if (Math.abs((((a0 + 2) - GATE + 540) % 360) - 180) < (GATE_W / 2 / WR) / D2R) continue;
      const q = clipProj([[x0, 0.02, z0], [x1, 0.02, z1], [x1 + off[0], 0.02, z1 + off[1]], [x0 + off[0], 0.02, z0 + off[1]]]); if (q) sh += `<path d="${EL.P2(q)}"/>`; }
    raw(`<g fill="#03040a" opacity="0.36" filter="${K.blur(2)}">${sh}</g>`); }
  // ---- everything that stands up, far to near: the wall's bays, the gate, the houses, trees, brothers, lights
  const items = [];
  const shadeFace = (q, col, dark, stroke = true) => `<path d="${EL.P2(q)}" fill="${col}"/>` + EL.tex(q, 0.4) + `<path d="${EL.P2(q)}" fill="#0a0c14" opacity="${dark}"/>` + (stroke ? `<path d="${EL.P2(q)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : '');
  // the curtain wall: each straight run between two corners one solid, its ends carried past the corner so the runs
  // overlap there (a round tower stands over every corner), cut cleanly either side of the gatehouse; ashlar on its yard
  // face, merlons in pairs along the top with the odd one fallen. (It was 4-degree slabs, which opened into gaps where
  // the wall turned.)
  { const V = LY.wall.map(([az]) => polar(az, wallR(az))), gp = polar(GATE, WR);
    const run = (p0, p1, seed) => { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < 0.5) return; const t = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L], out = [-t[1], t[0]], mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      const azm = Math.atan2(mid[0], mid[1]) / D2R, f = Math.atan2(out[0], out[1]) / D2R, yaw = ((f - azm + 540) % 360) - 180, b = T.Building(azm, Math.hypot(...mid), seed, yaw);
      b.stone = ['rubble', 'rubble', 'granite', 'rubble', 'grey'][seed % 5];   // mostly rubble, a stretch rebuilt in squared granite, one in the old grey
      const parts = [T.box(-L / 2, L / 2, 0, WH, 0, WT, T.mats.stone, { front: [T.courses(seed)] })], rm = rng(seed + 50);
      for (let u = -L / 2 + 0.9; u < L / 2 - 0.5; u += 1.9) if (rm() > 0.1) parts.push(T.box(u - 0.36, u + 0.36, WH, WH + 0.85, 0.05, WT, T.mats.stone, {}));
      T.unit(b, parts, [], { bias: 2 }); houses.push(['wall', { b, noShadow: true }]); };
    for (let i = 0; i < V.length; i++) { const a = V[i], c = V[(i + 1) % V.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], ext = WT * 0.9;
      const A = [a[0] - t[0] * ext, a[1] - t[1] * ext], C = [c[0] + t[0] * ext, c[1] + t[1] * ext];
      // does the gate stand on this run? cut the run short of it either side
      const s0 = (gp[0] - a[0]) * t[0] + (gp[1] - a[1]) * t[1], off = Math.abs((gp[0] - a[0]) * -t[1] + (gp[1] - a[1]) * t[0]);
      if (s0 > 0 && s0 < L && off < 2) { const h = GATE_W / 2 - 0.4; run(A, [a[0] + t[0] * (s0 - h), a[1] + t[1] * (s0 - h)], 900 + i * 2); run([a[0] + t[0] * (s0 + h), a[1] + t[1] * (s0 + h)], C, 901 + i * 2); }
      else run(A, C, 900 + i * 2); } }
  // the houses, the gate, the well and the stone: true solids, every unit sorted on its own
  for (const [k, H_] of houses) {
    const b = H_.b;
    if (!H_.noShadow) items.push({ d: dist(b.O[0], b.O[2]) + 400, draw: () => T.shadowOf(b), skipMask: true });
    for (const u of b.units) { const wc = b.W(u.c), c = toCam(wc[0], wc[2]); if (c[1] < -12 || (c[1] > 0 && Math.abs(c[0] / c[1]) > 3.2 && c[1] < 40)) continue;
      items.push({ d: dist(wc[0], wc[2]) + u.bias, draw: u.draw, key: k }); }
    // its small life and loose things, and its keeper beside the door
    for (const [kind, at, dir, k2] of H_.extras || []) { const w = b.W(at), c = W2C(w); if (c[2] < 0.8) continue; const p = proj(c); if (p[0] < -200 || p[0] > W + 200) continue;
      const sdir = (W2C(b.W([at[0] + 1, at[1], at[2]]))[0] - c[0]) >= 0 ? dir : -dir;   // the building's right, as the camera sees it
      const seed = Math.floor(Math.abs(w[0] * 977 + w[2] * 131 + at[1] * 71)) + 1; items.push({ key: k, d: dist(w[0], w[2]) - 0.05, draw: () => CR[kind](p, FL / c[2], TT + at[0] * 3.1, sdir, k2, seed) }); }
    if (H_.keeper && cam.pano) { const w = b.W(H_.keeper.at); LAYOUT.keepers = (LAYOUT.keepers || []).concat([{ key: H_.keeper.key, X: Math.round(w[0] * 100) / 100, Z: Math.round(w[2] * 100) / 100 }]); }   // live in the game (yard_life.gd)
    if (H_.keeper && !cam.pano) { const w = b.W(H_.keeper.at), c = W2C(w), img = keeperImg(H_.keeper.key);
      if (img && c[2] > 0.8) { const p = proj(c), sc = FL / c[2] / 338; if (p[0] > -400 && p[0] < W + 400)
        items.push({ key: k, d: dist(w[0], w[2]), draw: () => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.45 * FL / c[2])}" ry="${f1(0.1 * FL / c[2])}" fill="#03040a" opacity="0.5"/><image href="${img}" x="${f1(p[0] - 295 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"/>` }); } }
    if (H_.top) LAYOUT.anchors = Object.assign(LAYOUT.anchors || {}, { [k]: b.W([0, H_.top, 0]) });
    if (H_.top && k !== 'gate') { const front = b.Wd([0, 0, -1]), o = b.O; if ((cx - o[0]) * front[0] + (cz - o[2]) * front[2] > 0) { const p = T.ptW(b.W([0, H_.top, 0])); if (p) LAYOUT.plaques.push({ key: k, x: p[0], y: p[1], z: toCam(o[0], o[2])[1] }); } }
  }
  // billboards: trees outside, brothers, lantern posts at the doors, candles down the church path, the well and the stone
  const bill = (X, Z, fn, zmin = NEAR + 0.5) => { const [x, z] = toCam(X, Z); if (z < zmin) return null; const p = K.S.P(x, 0, z); if (p[0] < -300 || p[0] > W + 300) return null; const it = { d: dist(X, Z), draw: () => fn(p, FL / z) }; items.push(it); return it; };
  for (const [az, r, h, k] of TREES) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - h * 0.4 * s)}" stroke="#1a1410" stroke-width="${f1(0.4 * s)}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - h * 0.62 * s)}" rx="${f1(h * 0.28 * s)}" ry="${f1(h * 0.4 * s)}" fill="${mix('#1a2620', '#2a3a2e', k)}" stroke="${INK}" stroke-width="1.4"/>`, 14); }
  for (const [az, r] of LY.trees || []) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => CR.oak(p, s, TT, 1, 0, Math.round(az * 3 + r * 7))); }
  if (GARDEN) { let n = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const [X, Z] = onFrame(GARDEN.F, -GARDEN.gw / 2 + (i + 0.5) * GARDEN.gw / 4, -GARDEN.gd / 2 + (j + 0.5) * GARDEN.gd / 3), sd = 31 + n++; bill(X, Z, (p, s) => CR.herb(p, s, TT, 1, 0, sd)); } }
  for (const [az, r] of YEWS) { const [X, Z] = polar(az, r); bill(X, Z, (p, s) => CR.yew(p, s, TT, 1, 0, Math.round(az * 7 + r * 13) + 500)); }
  // (the brothers walking the track are live in the game now, scripts/yard_life.gd: the panorama leaves them out)
  if (!cam.pano) MONKS.forEach(([az0, r], i) => { const sp = i % 2 ? 1.1 : -0.9, az = az0 + TT * sp, [X, Z] = polar(az, r), [X2, Z2] = polar(az + sp * 0.5, r), c1 = toCam(X, Z), c2 = toCam(X2, Z2), dir = (c2[0] / Math.max(0.1, c2[1]) - c1[0] / Math.max(0.1, c1[1])) >= 0 ? 1 : -1;
    bill(X, Z, (p, s) => CR.monk(p, s, TT, dir, 0, i)); });
  for (const [k, az, r, yaw = 0] of [...RING, ['gate', GATE, WR, 0]]) { const [X, Z] = onFrame(frameOf(az, r, yaw), DOOR_U[k] + 2.2, -2.6);
    bill(X, Z, (p, s) => { const top = p[1] - 2.4 * s, fl = 0.96 + 0.04 * Math.sin(TT * 2.3 + az); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(2.4 * s)}" ry="${f1(0.5 * s)}" fill="${rad(p[0], p[1], 2.4 * s, [[0, '#ffb860', 0.35 * fl], [1, '#ffb860', 0]])}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0])} ${f1(top)}" stroke="#2a1e16" stroke-width="${f1(Math.max(1.4, 0.09 * s))}"/>` + EL.lantern(p[0], top, Math.max(0.25, s / 40)); }); }
  for (let z = 4; z < 15.5; z += 2.2) for (const sd of [-1, 1]) if (!POND.some(([px, pz]) => Math.hypot(px - sd * 2.4, pz - z) < 1.0) && !inPoly([sd * 2.4, z], POND)) bill(sd * 2.4, z, (p, s) => { const q = s / 40; return `<circle cx="${f1(p[0])}" cy="${f1(p[1] - 8 * q)}" r="${f1(18 * q)}" fill="${rad(p[0], p[1] - 8 * q, 18 * q, [[0, '#ffb860', 0.55], [1, '#ffb860', 0]])}"/><rect x="${f1(p[0] - 2 * q)}" y="${f1(p[1] - 10 * q)}" width="${f1(4 * q)}" height="${f1(10 * q)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 12 * q)}" r="${f1(2.4 * q)}" fill="#ffd070"/>`; });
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
module.exports = { frame, camera, LY, RING, DOOR_U, GREEN, POND, MAIN, LOOP, SPURS, LANES, WAYS, WR, WT, WH, GATE, GATE_W, wallR };
