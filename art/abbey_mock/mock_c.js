// Abbey mock-up C, the plan (Cole, 2026-12-05): the whole abbey seen from high above the gate, like an illuminated map
// of the house. The organisation is the picture: the walls hold three quarters, each with its own ground and banner
// (Gear up down the west range, Recover down the east, Knowledge across the north beside the church), the camp just
// inside the gate, and the one lit path from it to the church door. Cold dusk over all, warm where people are.
// Usage: node art/abbey_mock/mock_c.js <out.svg> [layout.json]
'use strict';
const fs = require('fs');
const FLc = 2300, Ec = 164, HZc = -1556;
const K = require('../cover/paint/kit')(5151, { W: 1600, H: 1000, HZ: HZc, E: Ec, FL: FLc });
const E = require('./elev')(K);
const { W, H, R, raw, mix, lin, rad, blur, motes, glow, f1, INK } = K;
const P = K.S.P;
const LAY = {};
const G = (x, z) => P(x, 0, z);
const ground = pts => E.P2(pts.map(([x, z]) => G(x, z)));
const sc = z => FLc / z;   // px per metre at depth z

// ---- the land round the abbey: dark fields, a road up to the gate, the Grey's mist pooled in the hollows
raw(`<rect width="${W}" height="${H}" fill="#1a2024"/>`);
raw(`<path d="${ground([[-120, 260], [120, 260], [120, 120], [-120, 120]])}" fill="${lin(0, 0, 0, H, [[0, '#2a3430'], [1, '#1a2220']])}"/>`);
raw(`<path d="${ground([[-120, 260], [120, 260], [120, 120], [-120, 120]])}" fill="url(#mottle)" opacity="0.6"/>`);
for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 200, z = 130 + R() * 120, p = G(x, z), s = sc(z);   // field strips
  raw(`<path d="${ground([[x, z], [x + 8 + R() * 10, z], [x + 8 + R() * 10, z + 3 + R() * 3], [x, z + 3]])}" fill="${mix('#2e3a30', '#3a4436', R())}" opacity="0.6"/>`); }
for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 220, z = 128 + R() * 120; if (Math.abs(x) < 40 && z > 148 && z < 216) continue; const p = G(x, z), s = sc(z) * 0.9;   // trees
  raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1] + 0.6 * s)}" rx="${f1(1.6 * s)}" ry="${f1(0.7 * s)}" fill="#05080a" opacity="0.5"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 1.4 * s)}" r="${f1(1.5 * s)}" fill="${mix('#1e2c24', '#2c3c30', R())}" stroke="${INK}" stroke-width="1.4"/>`); }
// the road coming up to the gate
raw(`<path d="${ground([[-2.4, 152], [2.4, 152], [5, 120], [-5, 120]])}" fill="#4a4636" stroke="${INK}" stroke-width="1.4"/>`);

// ---- inside the walls: the yard, flagged; each quarter's ground tinted to its kind
const X0 = -34, X1 = 34, Z0 = 152, Z1 = 212;
raw(`<path d="${ground([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]])}" fill="#5a5a56"/>`);
raw(`<path d="${ground([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]])}" fill="url(#mottle)" opacity="0.5"/>`);
for (let z = Z0 + 2; z < Z1; z += 2.2) { const a = G(X0, z), b = G(X1, z); raw(E.ln(a[0], a[1], b[0], b[1], 1, INK, 0.18)); }
for (let x = X0 + 2; x < X1; x += 2.6) { const a = G(x, Z0), b = G(x, Z1); raw(E.ln(a[0], a[1], b[0], b[1], 1, INK, 0.12)); }
const QUART = { gear: [[X0, 154], [-17, 154], [-17, 192], [X0, 192], '#c0783a'], heal: [[17, 154], [X1, 154], [X1, 192], [17, 192], '#5a9a8a'], know: [[X0, 192], [X1, 192], [X1, Z1], [X0, Z1], '#7a7ab8'] };
for (const q of Object.values(QUART)) raw(`<path d="${ground(q.slice(0, 4))}" fill="${q[4]}" opacity="0.22" stroke="${q[4]}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="10 8"/>`);
// the garth's green in the middle, a cross of paths over it, the path from gate to church door
raw(`<path d="${ground([[-12, 168], [12, 168], [12, 188], [-12, 188]])}" fill="#3a4a34" stroke="${INK}" stroke-width="1.6"/>`);
raw(`<path d="${ground([[-12, 177.3], [12, 177.3], [12, 178.7], [-12, 178.7]])}" fill="#6a6656" stroke="${INK}" stroke-width="1"/>`);
raw(`<path d="${ground([[-1.8, Z0], [1.8, Z0], [1.8, 198], [-1.8, 198]])}" fill="${lin(0, G(0, 198)[1], 0, G(0, Z0)[1], [[0, '#ffe0a0'], [1, '#a8987a']])}" stroke="${INK}" stroke-width="1.6"/>`);
for (let z = Z0 + 1.5; z < 198; z += 1.5) { const a = G(-1.8, z), b = G(1.8, z); raw(E.ln(a[0], a[1], b[0], b[1], 1, INK, 0.4)); }
raw(`<path d="${ground([[-1.8, Z0], [1.8, Z0], [1.8, 198], [-1.8, 198]])}" fill="${lin(0, G(0, 198)[1], 0, G(0, Z0)[1], [[0, '#ffd890', 0.5], [1, '#ffd890', 0]])}"/>`);
for (let z = Z0 + 4; z < 197; z += 3) for (const sd of [-1, 1]) { const p = G(sd * 2.4, z), s = sc(z) / 40;
  raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(18 * s)}" fill="${rad(p[0], p[1], 18 * s, [[0, '#ffb860', 0.55], [1, '#ffb860', 0]])}"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 3 * s)}" r="${f1(2.6 * s)}" fill="#ffd070"/>`); }

// ---- boxes for the walls and towers: the faces of a block that look at us
function box(x0, x1, z0, z1, h, col, crenel = true) {
  let s = '';
  const face = (pts, dark) => { const q = pts.map(p => P(...p)); return `<path d="${E.P2(q)}" fill="${col}"/>` + E.tex(q, 0.4) + `<path d="${E.P2(q)}" fill="#0a0c14" opacity="${dark}"/><path d="${E.P2(q)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`; };
  if (0 < x0) s += face([[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]], 0.45);
  if (0 > x1) s += face([[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]], 0.45);
  s += face([[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], 0.25);
  s += face([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], 0.0);
  if (crenel) { const long = (x1 - x0) > (z1 - z0);
    for (let t = 0.6; t < (long ? x1 - x0 : z1 - z0) - 0.4; t += 1.6) { const [a, b] = long ? [[x0 + t, z0], [x0 + t + 0.8, z0 + 0.6]] : [[x0, z0 + t], [x0 + 0.6, z0 + t + 0.8]];
      s += `<path d="${E.P2([P(a[0], h, a[1]), P(b[0], h, a[1]), P(b[0], h + 0.8, a[1]), P(a[0], h + 0.8, a[1])])}" fill="${col}" stroke="${INK}" stroke-width="1.2"/>`; } }
  return s;
}
const WALL = '#5a5e68';
raw(box(X0 - 1.5, X1 + 1.5, Z1, Z1 + 1.5, 5, WALL));   // north
raw(box(X0 - 1.5, X0, Z0, Z1, 5, WALL));                 // west
raw(box(X1, X1 + 1.5, Z0, Z1, 5, WALL));                 // east
for (const [x, z] of [[X0 - 1.5, Z1], [X1 - 1, Z1]]) raw(box(x, x + 3, z - 0.5, z + 2.5, 8, '#62666e'));

// ---- the buildings, far to near: [key, X, Z, yaw]
const H2 = Math.PI / 2;
const BLD = [
  ['church', 0, 205, 0], ['scriptorium', -16, 203, 0.12], ['sacristy', 12.2, 204, -0.08], ['chapter', 23, 202, -0.25],
  ...[['cellarium', -27.5, 188], ['guesthouse', 27, 186], ['almonry', -27.5, 175.5], ['infirmarium', 27, 170], ['smithy', -27.5, 163]].map(([k, x, z]) => [k, x, z, Math.atan2(-x, z - 150)]),
];
for (const [k, X, Z, yaw] of BLD.sort((a, b) => b[2] - a[2])) {
  const b = E.B[k](), r = E.building3d(b, X, Z, yaw), s = sc(Z);
  raw(`<path d="${E.P2([G(X - 4, Z + 4), G(X + 4, Z + 4), G(X + 6, Z - 2), G(X - 2, Z - 2)])}" fill="#05060a" opacity="0.25" filter="${blur(5)}"/>`);
  raw(r.svg);
  raw(`<ellipse cx="${f1(r.door[0])}" cy="${f1(r.door[1])}" rx="${f1(3 * s)}" ry="${f1(1.4 * s)}" fill="${rad(r.door[0], r.door[1], 3 * s, [[0, '#ffb860', 0.5], [1, '#ffb860', 0]])}"/>`);
  LAY[k] = { x: r.top[0], top: r.top[1], door: r.door };
}
// the memorial stone, aside on the green; the well
{ const p = G(8, 172), s = sc(172); raw(`<path d="M${f1(p[0] - 0.5 * s)} ${f1(p[1])} L${f1(p[0] - 0.45 * s)} ${f1(p[1] - 1.4 * s)} Q${f1(p[0])} ${f1(p[1] - 1.8 * s)} ${f1(p[0] + 0.45 * s)} ${f1(p[1] - 1.4 * s)} L${f1(p[0] + 0.5 * s)} ${f1(p[1])} Z" fill="#8a8e96" stroke="${INK}" stroke-width="1.4"/>`);
  LAY.memorial = { x: p[0], top: p[1] - 2 * s }; }
{ const b = E.B.well(), r = E.building3d(b, -7, 182, 0, { d: 1.8 * 40 }); raw(r.svg); }

// ---- the camp just inside the gate, left of the path
const F = G(-5.5, 161), cs = sc(161) / 40;
raw(`<ellipse cx="${f1(F[0])}" cy="${f1(F[1])}" rx="${f1(260 * cs)}" ry="${f1(140 * cs)}" fill="${rad(F[0], F[1], 260 * cs, [[0, '#ff9a48', 0.55], [1, '#ff9a48', 0]])}"/>`);
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; raw(`<ellipse cx="${f1(F[0] + Math.cos(a) * 34 * cs)}" cy="${f1(F[1] + Math.sin(a) * 22 * cs)}" rx="${f1(9 * cs)}" ry="${f1(7 * cs)}" fill="#5a5a60" stroke="${INK}" stroke-width="1.2"/>`); }
raw(`<g transform="translate(${f1(F[0])} ${f1(F[1])}) scale(${f1(cs)})"><path d="M-22 -6 C-26 -40 -8 -50 -4 -74 C6 -54 26 -44 20 -6 Z" fill="#ff9a3a" stroke="${INK}" stroke-width="1.8"/><path d="M-10 -6 C-12 -26 0 -34 2 -48 C8 -32 14 -24 10 -6 Z" fill="#ffe08a"/></g>`);
raw(E.sparks(F[0], F[1] - 40 * cs, 12, 120 * cs));
LAY.fire = [F[0], F[1] - 20 * cs];
const hs = sc(161);
LAY.heroes = [{ rig: 'bulwark', x: F[0] - 70 * cs, y: F[1] + 20 * cs, h: 1.95 * hs, skip: ['bedroll'] }, { rig: 'duelist', x: F[0] + 70 * cs, y: F[1] + 16 * cs, h: 1.8 * hs, flip: true },
  { rig: 'elementalist', x: F[0] - 45 * cs, y: F[1] - 36 * cs, h: 1.7 * hs }, { rig: 'hexweaver', x: F[0] + 45 * cs, y: F[1] - 38 * cs, h: 1.65 * hs, flip: true }];

// ---- the south wall and gatehouse, nearest: drawn last, the gate open on the path
raw(box(X0 - 1.5, -4, Z0 - 1.5, Z0, 2.6, WALL));
raw(box(4, X1 + 1.5, Z0 - 1.5, Z0, 2.6, WALL));
for (const x of [-6.5, 3.5]) raw(box(x, x + 3, Z0 - 2.5, Z0 + 0.5, 4.6, '#62666e'));
{ const a = P(-3.5, 6.2, Z0 - 2.5), b = P(3.5, 4.6, Z0 - 2.5); raw(`<path d="${E.P2([P(-3.5, 4.6, Z0 - 2.5), P(3.5, 4.6, Z0 - 2.5), P(3.5, 4.6, Z0 + 0.5), P(-3.5, 4.6, Z0 + 0.5)])}" fill="#6a6e78" stroke="${INK}" stroke-width="1.6"/><path d="${E.P2([P(-3.5, 4.6, Z0 - 2.5), P(3.5, 4.6, Z0 - 2.5), P(3.5, 3.4, Z0 - 2.5), P(-3.5, 3.4, Z0 - 2.5)])}" fill="#4e525c" stroke="${INK}" stroke-width="1.6"/>`); }
for (const [x, z] of [[X0 - 1.5, Z0 - 2], [X1 - 1.5, Z0 - 2]]) raw(box(x, x + 3, z, z + 3, 4.2, '#62666e'));

// ---- the quarters' banners, painted on the ground's edge like a map's legend
LAY.banners = [{ x: G(-25, 154)[0], y: G(-25, 154)[1] + 30, name: 'Gear up', col: QUART.gear[4] }, { x: G(25, 154)[0], y: G(25, 154)[1] + 30, name: 'Recover', col: QUART.heal[4] },
  { x: G(-29, Z1)[0] + 10, y: G(-29, Z1)[1] - 6, name: 'Knowledge', col: QUART.know[4] }];

// ---- dusk over it all: a cold wash, the edges falling into dark, motes
raw(`<rect width="${W}" height="${H}" fill="#0a1430" opacity="0.28"/>`);
raw(motes(50, 0, 0, W, H, '#ffd890', 1.1, 0.4));
raw(`<rect width="${W}" height="${H}" fill="${rad(W / 2, H * 0.5, W * 0.7, [[0.5, '#000', 0], [1, '#05060a', 0.8]])}"/>`);

const SUBS = { church: ['The Church', 'Descend', null, 1], almonry: ['Almonry', 'Stock & belt', 'new'], smithy: ['Smithy', 'Arms & runes'], cellarium: ['Cellarium', 'Provisions'],
  infirmarium: ['Infirmarium', 'Healing', 'hurt'], guesthouse: ['Guesthouse', 'The roster'], scriptorium: ['Scriptorium', 'The Codex'], sacristy: ['Sacristy', 'Relics & Teeth'], chapter: ['Chapter House', 'Unlocks & vows', 'vow'] };
LAY.plaques = Object.entries(SUBS).map(([k, [name, sub, marker, big]]) => ({ name, sub, marker, big, x: LAY[k].x, y: LAY[k].top - (big ? 12 : 4) }));
K.write(process.argv[2]);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(LAY, null, 1));
