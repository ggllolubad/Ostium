// Top-down plans of the abbey yard (Cole, 2026-12-05: "keep the roughly circular courtyard for easy traversal to all
// stores, but not a residential cul-de-sac, a perfect circle with shops equidistant from each other and the centre").
// Each layout is drawn from the real buildings (town3d.js footprints, their doors), with its wall, paths, lanes, green
// and trees; a line from the middle of the yard (where the player stands) to every door, red where something blocks it;
// buildings that overlap ringed red. Usage: node art/abbey_mock/plan.js <out dir> [layout ...]
'use strict';
const fs = require('fs');
const path = require('path');
const Kit = require('../cover/paint/kit');
const Elev = require('./elev');
const Town3D = require('./town3d');
const D2R = Math.PI / 180;
const polar = (az, r) => [r * Math.sin(az * D2R), r * Math.cos(az * D2R)];

const GROUP = { church: 'Descend', scriptorium: 'Knowledge', sacristy: 'Knowledge', chapter: 'Knowledge', guesthouse: 'Recover', infirmarium: 'Recover', smithy: 'Gear up', almonry: 'Gear up', cellarium: 'Gear up' };
const GCOL = { Descend: '#c8a050', Knowledge: '#6a7aa8', Recover: '#6a9a6a', 'Gear up': '#b86a40' };
const NAME = { church: 'Church', scriptorium: 'Scriptorium', sacristy: 'Sacristy', chapter: 'Chapter House', guesthouse: 'Guesthouse', infirmarium: 'Infirmarium', smithy: 'Smithy', almonry: 'Almonry', cellarium: 'Cellarium' };

// [key, azimuth (0 = north, + clockwise), radius m, yaw deg (turn away from squarely facing the middle)]
const LAYOUTS = {
  current: { title: 'Now: the perfect ring', blurb: 'Every house the same distance out, evenly spaced, squared to the middle; a round wall.',
    ring: [['church', 0, 18, 0], ['sacristy', 38, 15.5, 0], ['chapter', 66, 15.5, 0], ['guesthouse', 101, 15.5, 0], ['infirmarium', 139, 15.5, 0], ['smithy', -139, 15.5, 0], ['almonry', -104, 15.5, 0], ['cellarium', -72, 15.5, 0], ['scriptorium', -42, 15.5, 0]],
    wall: Array.from({ length: 36 }, (_, k) => [k * 10, 33]), gate: 180, cart: [-88, 12.2, 0], well: [119, 10.5], memorial: [160, 9.5],
    yews: [[-52, 16.5], [48, 16.5], [82, 16.8], [-84, 16.8], [158, 17], [-158, 17], [119, 18], [-119, 18]], centre: { r: 3.4 } },
  A: { title: 'A. Grown round the church', blurb: 'The church set back behind its own forecourt, the sacristy leaning on its flank and the scriptorium tight beside it; the stores close together down the west side like a street; the east side opened out, the infirmarium well back behind its herb garden, the guesthouse stepped forward toward the gate. A many-sided wall that pinches in at the gate. One main way from the gate to the church; worn tracks off it to each door; lanes between the houses to the back gardens.',
    ring: [['church', 0, 21, 0], ['sacristy', 31, 18.4, -24], ['scriptorium', -30, 17.2, -12], ['chapter', 58, 15, 12], ['guesthouse', 130, 13.8, 18], ['infirmarium', 97, 19.8, -8], ['smithy', -143, 14.6, -14], ['almonry', -108, 15, 6], ['cellarium', -78, 16.6, 12]],
    wall: [[0, 36], [38, 33], [72, 31.5], [112, 29], [148, 30], [180, 27.5], [210, 27], [238, 30.5], [270, 29], [300, 32], [330, 35]], gate: 180, cart: [-126, 11.5, 30], well: [150, 8.5], memorial: [205, 8.5],
    yews: [[-14, 20], [16, 21], [112, 14], [-56, 17], [-125, 17.5], [52, 17.5]], garden: [97, 13.4, 6, 3, -8], trees: [[138, 21, 3.4], [-160, 22, 2.8], [44, 27, 3], [160, 15, 2.2]],
    lanes: [[48, 18], [-126, 17], [136, 17], [-55, 19]], centre: { r: 4.2, blob: 0.45, off: [0.6, -0.4] },
    main: [[0, -26], [0.8, -12], [1.2, -3], [0.2, 4], [0, 15.5]] },
  B: { title: 'B. Two courts in one yard', blurb: 'An oval stretched from the gate to the church. The holy end narrow and paved: scriptorium and sacristy close on either side of the church, the chapter house beyond. The working end wide and muddy: the smithy and the guesthouse by the gate where carts and travellers come in, the almonry and cellarium down the west side, the infirmarium apart to the east behind its garden. The main way runs straight up the middle; the working end is one trodden open space.',
    ring: [['church', 0, 22, 0], ['sacristy', 30, 19, -12], ['scriptorium', -37, 17.6, 12], ['chapter', 62, 15.6, 8], ['infirmarium', 98, 16.5, -4], ['guesthouse', 140, 19, 18], ['smithy', -140, 19.5, -16], ['almonry', -104, 15.5, 0], ['cellarium', -68, 16.2, 6]],
    wall: [[0, 34], [30, 31], [60, 26], [90, 24.5], [120, 27], [150, 31], [180, 32], [210, 31], [240, 27], [270, 24.5], [300, 26], [330, 31]], gate: 180, cart: [-160, 13.5, 40], well: [178, 8], memorial: [42, 10],
    yews: [[-16, 21.5], [16, 21.5], [-48, 17], [44, 16], [82, 15], [-86, 17]], trees: [[118, 22, 3], [-122, 22.5, 2.6]], garden: [98, 11.8, 4.6, 2.2, -4],
    lanes: [[-122, 18], [118, 18]], centre: { r: 3.4, blob: 0.3, off: [0, -0.8] }, court: [[-6.5, 4], [6.5, 4], [7.5, 15], [-7.5, 15]],
    main: [[0, -30], [0, -10], [0, 4], [0, 17]] },
  C: { title: 'C. The green', blurb: 'A rough oval round a village green, the player on the path across it. The west side a run of shopfronts along a straight stretch of wall (smithy, almonry, cellarium), each a step forward or back; the east side looser, houses angled to the paths, gardens before them; an old oak and the well on the green, off the middle; a pond by the scriptorium. A track runs round the green; the doors come off it.',
    ring: [['church', 2, 20, -2], ['sacristy', 34, 16.6, -18], ['scriptorium', -40, 17.4, 8], ['chapter', 70, 17.4, 18], ['guesthouse', 104, 14.4, -20], ['infirmarium', 142, 16.8, 6], ['smithy', -136, 17.6, 18], ['almonry', -108, 15.4, 4], ['cellarium', -76, 17.2, -12]],
    wall: [[0, 34], [35, 31], [68, 32], [100, 28.5], [138, 31], [180, 29], [215, 28], [238, 27.4], [258, 25.2], [282, 25.4], [305, 28.5], [335, 32.5]], gate: 180, cart: [156, 17.5, 62], well: [86, 7.5], memorial: [160, 11],
    yews: [[-58, 19], [52, 18.5], [-18, 19.5], [122, 16.5], [88, 18.5]], trees: [[-161, 18, 2.4], [25, 28.5, 2.8]], green: { r: 9.5, blob: 0.25 },   // (the infirmarium's herbs are in beds by its door now)
    lanes: [[52, 18], [-152, 17], [122, 18]], centre: { r: 2.4, blob: 0.3, off: [0, 0] }, pond: [-22, 8.6, 1.8], loop: 10.6,
    main: [[0, -28], [-0.6, -10], [0, 0], [0.6, 10], [0, 15]] },
};

function wallR(L, az) {   // the wall's distance from the middle at an azimuth (the many-sided wall between its corners)
  const v = L.wall, a = ((az % 360) + 360) % 360;
  for (let k = 0; k < v.length; k++) { const [a0, r0] = v[k], [a1_, r1] = v[(k + 1) % v.length], a1 = a1_ <= a0 ? a1_ + 360 : a1_;
    if (a >= a0 && a <= a1) { const p0 = polar(a0, r0), p1 = polar(a1, r1), d = polar(a, 1);
      const den = d[0] * (p1[1] - p0[1]) - d[1] * (p1[0] - p0[0]), t = (p0[0] * (p1[1] - p0[1]) - p0[1] * (p1[0] - p0[0])) / den; return t; } }
  return v[0][1];
}
function hull(pts) { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segX = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
const segPoly = (a, b, poly) => inPoly(a, poly) || inPoly(b, poly) || poly.some((q, i) => segX(a, b, q, poly[(i + 1) % poly.length]));
const blobPts = (c, r, amp, seed, n = 28) => Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2, rr = r * (1 + amp * (0.5 * Math.sin(3 * t + seed) + 0.3 * Math.sin(5 * t + seed * 2) + 0.2 * Math.sin(7 * t + 1))); return [c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr]; });

function plan(key) {
  const L = LAYOUTS[key], S = 15, SZ = 1240, C = SZ / 2;
  const K = Kit(1, { W: 100, H: 100, HZ: 50, E: 2, FL: 100 }), EL = Elev(K), T = Town3D(K, { cx: 0, cz: 0, E: 2.4, HZ: 50, th: 0, FL: 100, warm: [] }, EL.EM);
  const X = ([x, z]) => `${(C + x * S).toFixed(1)} ${(C - z * S).toFixed(1)}`, D = pts => 'M' + pts.map(X).join(' L') + ' Z';
  const B = []; const foot = b => { const pts = []; for (const u of b.units) for (const so of [...(u.parts || []), u.slabs || []]) for (const f of so) for (const p of f.p) { const w = b.W(p); pts.push([w[0], w[2]]); } return hull(pts); };
  for (const [k, az, r, yaw] of L.ring) { const H = T.B[k](az, r, yaw), d = H.door || [0, -1.5], dw = H.b.W([d[0], 0, 0]); B.push({ k, az, r, yaw, poly: foot(H.b), door: [dw[0], dw[2]], b: H.b }); }
  const gate = T.B.gate(L.gate, wallR(L, L.gate) - 0.2), gp = foot(gate.b), gd = gate.b.W([0, 0, 0]);
  const cart = L.cart ? T.B.cart(L.cart[0], L.cart[1], L.cart[2]) : null, well = T.B.well(...L.well), mem = T.B.memorial(...L.memorial);
  const obst = [...B.map(q => q.poly), cart && foot(cart.b), foot(well.b), foot(mem.b)].filter(Boolean);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${SZ}" height="${SZ + 150}" viewBox="0 0 ${SZ} ${SZ + 150}"><rect width="${SZ}" height="${SZ + 150}" fill="#1c1e22"/>`;
  s += `<defs><pattern id="hx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="7" stroke="#000" stroke-width="1.2" opacity="0.25"/></pattern></defs>`;
  // fields outside, the yard inside the wall
  const wallPts = []; for (let a = 0; a < 360; a += 1) wallPts.push(polar(a, wallR(L, a)));
  s += `<path d="${D(wallPts)}" fill="#4a463c"/>`;
  if (L.green) s += `<path d="${D(blobPts([0, 0], L.green.r, L.green.blob, 2))}" fill="#3e5a36" stroke="#2a3a24" stroke-width="2"/>`;
  if (L.pond) { const [pa, pr, prr] = L.pond, pc = polar(pa, pr); s += `<path d="${D(blobPts(pc, prr, 0.3, 5))}" fill="#3a4a6a" stroke="#1a2030" stroke-width="2"/>`; }
  if (L.garden) { const [ga, gr, gw, gd2, gy] = L.garden, c = polar(ga, gr), f = (ga + gy) * D2R, R = [Math.cos(f), -Math.sin(f)], Bv = [Math.sin(f), Math.cos(f)], q = [[-gw / 2, -gd2 / 2], [gw / 2, -gd2 / 2], [gw / 2, gd2 / 2], [-gw / 2, gd2 / 2]].map(([u, v]) => [c[0] + R[0] * u + Bv[0] * v, c[1] + R[1] * u + Bv[1] * v]);
    s += `<path d="${D(q)}" fill="#4a6a3a" stroke="#2a3a20" stroke-width="2"/>`; for (let i = 1; i < 5; i++) { const a = [q[0][0] + (q[1][0] - q[0][0]) * i / 5, q[0][1] + (q[1][1] - q[0][1]) * i / 5], b = [q[3][0] + (q[2][0] - q[3][0]) * i / 5, q[3][1] + (q[2][1] - q[3][1]) * i / 5]; s += `<path d="M${X(a)} L${X(b)}" stroke="#2a3a20" stroke-width="1.5"/>`; } }
  // paths: from the middle to every door and to the gate, bending a little; lanes off between the houses
  const cen = L.centre || { r: 3 }, cc = cen.off || [0, 0];
  const pathTo = (p, w, seed) => { const mid = [(cc[0] + p[0]) / 2, (cc[1] + p[1]) / 2], n = [-(p[1] - cc[1]), p[0] - cc[0]], ln = Math.hypot(...n), bend = (Math.sin(seed * 12.9) * 0.9); const m = [mid[0] + n[0] / ln * bend, mid[1] + n[1] / ln * bend];
    const pts = []; for (let t = 0; t <= 1.0001; t += 0.1) pts.push([(1 - t) ** 2 * cc[0] + 2 * (1 - t) * t * m[0] + t * t * p[0], (1 - t) ** 2 * cc[1] + 2 * (1 - t) * t * m[1] + t * t * p[1]]);
    return `<path d="M${pts.map(X).join(' L')}" fill="none" stroke="#8a8270" stroke-width="${w * S}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`; };
  const curve = (pts, w, col = '#8a8270', op = 0.85) => `<path d="M${pts.map(X).join(' L')}" fill="none" stroke="${col}" stroke-width="${w * S}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  let net = [];
  if (L.main) { const m = []; for (let k = 0; k < L.main.length - 1; k++) for (let t = 0; t < 1; t += 0.1) m.push([L.main[k][0] + (L.main[k + 1][0] - L.main[k][0]) * t, L.main[k][1] + (L.main[k + 1][1] - L.main[k][1]) * t]); m.push(L.main[L.main.length - 1]); net = net.concat(m); s += curve(m, 3.2); }
  if (L.loop) { const lp = blobPts([0, 0], L.loop, 0.18, 2, 48); net = net.concat(lp); s += `<path d="${D(lp)}" fill="none" stroke="#8a8270" stroke-width="${2 * S}" opacity="0.85"/>`; }
  if (L.court) { s += `<path d="${D(L.court)}" fill="#9a9280" opacity="0.55"/>`; for (let x = -7; x <= 7; x += 1.2) s += `<path d="M${X([x, 4])} L${X([x * 1.12, 15])}" stroke="#2a2620" stroke-width="1" opacity="0.35"/>`; for (let z = 5; z < 15; z += 1.2) s += `<path d="M${X([-6.5 - (z - 4) / 11, z])} L${X([6.5 + (z - 4) / 11, z])}" stroke="#2a2620" stroke-width="1" opacity="0.35"/>`; }
  if (!net.length) for (const q of B) s += pathTo(q.door, q.k === 'church' ? 3.4 : 2.0, q.az);
  else for (const q of B) { if (L.court && inPoly(q.door, L.court.map(([x, z]) => [x * 1.2, z * 1.1]))) continue;
    let best = net[0], bd = 1e9; for (const p of net) { const d = Math.hypot(p[0] - q.door[0], p[1] - q.door[1]); if (d < bd) { bd = d; best = p; } }
    const mid = [(best[0] + q.door[0]) / 2 + Math.sin(q.az) * 0.8, (best[1] + q.door[1]) / 2 + Math.cos(q.az) * 0.8], sp = []; for (let t = 0; t <= 1.0001; t += 0.125) sp.push([(1 - t) ** 2 * best[0] + 2 * (1 - t) * t * mid[0] + t * t * q.door[0], (1 - t) ** 2 * best[1] + 2 * (1 - t) * t * mid[1] + t * t * q.door[1]]);
    s += curve(sp, q.k === 'church' ? 3 : 1.7); }
  if (!L.main) s += pathTo([gd[0], gd[2]], 3, 7);
  for (const [la, lr] of L.lanes || []) { const a = polar(la, lr - 4), b = polar(la, wallR(L, la) - 0.5); s += `<path d="M${X(a)} L${X(b)}" stroke="#6a6252" stroke-width="${1.4 * S}" stroke-linecap="round" stroke-dasharray="${0.1 * S} ${0}" opacity="0.8"/>`; }
  s += `<path d="${D(blobPts(cc, cen.r, cen.blob || 0, 3))}" fill="#9a9280" stroke="#2a2620" stroke-width="2"/>`;
  // the wall, the gate, the road out
  s += `<path d="${D(wallPts)}" fill="none" stroke="#14161a" stroke-width="${1.8 * S}" stroke-linejoin="round"/><path d="${D(wallPts)}" fill="none" stroke="#5a5e68" stroke-width="${1.2 * S}" stroke-linejoin="round"/>`;
  for (const [a] of L.wall) if (L.wall.length < 20) { const p = polar(a, wallR(L, a) + 0.5); s += `<circle cx="${(C + p[0] * S).toFixed(1)}" cy="${(C - p[1] * S).toFixed(1)}" r="${1.4 * S}" fill="#5a5e68" stroke="#14161a" stroke-width="3"/>`; }
  s += `<path d="${D(gp)}" fill="#7a7e88" stroke="#14161a" stroke-width="3"/>`;
  // trees and yews; cart, well, stone
  for (const [a, r, rr] of L.trees || []) { const p = polar(a, r); s += `<path d="${D(blobPts(p, rr, 0.2, a))}" fill="#3a5a34" stroke="#1a2a18" stroke-width="2"/><path d="${D(blobPts(p, rr, 0.2, a))}" fill="url(#hx)"/>`; }
  for (const [a, r] of L.yews) { const p = polar(a, r); s += `<circle cx="${(C + p[0] * S).toFixed(1)}" cy="${(C - p[1] * S).toFixed(1)}" r="${0.9 * S}" fill="#24402a" stroke="#0e1a10" stroke-width="2"/>`; }
  for (const o of [cart, well, mem].filter(Boolean)) s += `<path d="${D(foot(o.b))}" fill="#6a5a44" stroke="#14100c" stroke-width="2"/>`;
  // sight lines from the middle to each door: red where blocked
  let blocked = 0;
  for (const q of B) { const a = [q.door[0] * 0.08, q.door[1] * 0.08], b = [q.door[0] * 0.97, q.door[1] * 0.97], hit = obst.some(pl => pl !== q.poly && segPoly(a, b, pl)); if (hit) blocked++;
    s += `<path d="M${X([0, 0])} L${X(q.door)}" stroke="${hit ? '#ff3030' : '#f0e0b0'}" stroke-width="${hit ? 3 : 1.2}" stroke-dasharray="6 5" opacity="${hit ? 0.95 : 0.5}"/>`; }
  // the houses, coloured by what they are for, named, their doors marked
  for (const q of B) { const g = GROUP[q.k], over = B.some(o => o !== q && (o.poly.some(p => inPoly(p, q.poly)) || q.poly.some(p => inPoly(p, o.poly))));
    s += `<path d="${D(q.poly)}" fill="${GCOL[g]}" stroke="${over ? '#ff3030' : '#14100c'}" stroke-width="${over ? 5 : 2.5}"/><path d="${D(q.poly)}" fill="url(#hx)"/>`;
    s += `<circle cx="${(C + q.door[0] * S).toFixed(1)}" cy="${(C - q.door[1] * S).toFixed(1)}" r="6" fill="#ffd890" stroke="#14100c" stroke-width="2"/>`;
    const c = q.poly.reduce((a, p) => [a[0] + p[0] / q.poly.length, a[1] + p[1] / q.poly.length], [0, 0]), dd = Math.hypot(...q.door).toFixed(1);
    s += `<text x="${(C + c[0] * S).toFixed(1)}" y="${(C - c[1] * S - 4).toFixed(1)}" text-anchor="middle" font-family="DejaVu Sans" font-size="17" font-weight="bold" fill="#fff" stroke="#14100c" stroke-width="4" paint-order="stroke">${NAME[q.k]}</text>`;
    s += `<text x="${(C + c[0] * S).toFixed(1)}" y="${(C - c[1] * S + 15).toFixed(1)}" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="#f0e8d0" stroke="#14100c" stroke-width="3.5" paint-order="stroke">${g} · ${dd} m</text>`; }
  s += `<circle cx="${C}" cy="${C}" r="9" fill="#ff8040" stroke="#14100c" stroke-width="3"/><text x="${C}" y="${C + 26}" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="#ffc090" stroke="#14100c" stroke-width="3" paint-order="stroke">you</text>`;
  s += `<text x="${C}" y="24" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="#c8c0a8">N</text><text x="${C}" y="${SZ - 10}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="#c8c0a8">gate · S</text>`;
  // scale bar, title, blurb
  s += `<path d="M30 ${SZ - 30} h${10 * S}" stroke="#c8c0a8" stroke-width="3"/><text x="30" y="${SZ - 38}" font-family="DejaVu Sans" font-size="13" fill="#c8c0a8">10 m</text>`;
  const ds = B.map(q => Math.hypot(...q.door)), spread = (Math.max(...ds) - Math.min(...ds)).toFixed(1);
  s += `<text x="24" y="${SZ + 36}" font-family="DejaVu Sans" font-size="26" font-weight="bold" fill="#f0e8d0">${L.title}</text>`;
  const words = L.blurb.split(' '), lines = ['']; for (const w of words) { if ((lines[lines.length - 1] + ' ' + w).length > 118) lines.push(''); lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + w; }
  lines.forEach((ln, i) => { s += `<text x="24" y="${SZ + 66 + i * 21}" font-family="DejaVu Sans" font-size="15" fill="#c8c0a8">${ln}</text>`; });
  s += `<text x="${SZ - 24}" y="${SZ + 36}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${blocked ? '#ff6060' : '#9ac890'}">doors ${Math.min(...ds).toFixed(0)}–${Math.max(...ds).toFixed(0)} m out · ${blocked ? blocked + ' blocked' : 'all in sight'}</text>`;
  return s + '</svg>';
}
if (require.main === module) {
  const [dir, ...keys] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  for (const k of keys.length ? keys : Object.keys(LAYOUTS)) { fs.writeFileSync(path.join(dir, `plan_${k}.svg`), plan(k)); console.log('plan', k); }
}
module.exports = { LAYOUTS, wallR, plan, blobPts, hull };
