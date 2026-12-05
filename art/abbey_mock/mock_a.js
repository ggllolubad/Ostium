// Abbey mock-up A, the courtyard rebuilt (Cole, 2026-12-05). The garth as now (a yard seen from where the company
// camps) but organised: the church big at the back on the axis, its door the brightest thing; a lit path to it from
// the fire; the three houses of knowledge flanking it; the houses that gear the company down the left, those that heal
// it down the right, all turned to face the camp; the memorial stone moved aside. Cold dusk, warm only where people are.
// Usage: node art/abbey_mock/mock_a.js <out.svg> [layout.json]
'use strict';
const fs = require('fs');
const K = require('../cover/paint/kit')(7171, { W: 1600, H: 1000, HZ: 270, E: 8, FL: 700 });
const E = require('./elev')(K);
const { W, H, R, raw, mix, lin, rad, blur, motes, glow, smooth, f1, INK } = K;
const P = K.S.P;
const LAY = {};
const ground = (pts) => E.P2(pts.map(([x, z]) => P(x, 0, z)));

// ---- sky: night blue to the Grey's pale band at the horizon, moon behind the tower's shoulder
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, 420, [[0, '#0b1022'], [0.6, '#26304a'], [1, '#626a7c']])}"/>`);
for (let i = 0; i < 80; i++) raw(`<circle cx="${f1(R() * W)}" cy="${f1(R() * 220)}" r="${f1(0.6 + R() * 1)}" fill="#e8ecf8" opacity="${f1(0.3 + R() * 0.6)}"/>`);
raw(glow(330, 90, 140, 140, '#c8d4f0', 0.3) + `<circle cx="330" cy="90" r="32" fill="#e8ecf4" stroke="${INK}" stroke-width="2"/>`);
for (let i = 0; i < 6; i++) { const y = 80 + i * 40 + R() * 20, x = R() * W - 200, w = 300 + R() * 500;
  raw(`<path d="M${f1(x)} ${f1(y)} C${f1(x + w * 0.25)} ${f1(y - 16)} ${f1(x + w * 0.6)} ${f1(y - 22)} ${f1(x + w)} ${f1(y)} Z" fill="${mix('#3a4460', '#7a8298', i / 6)}" opacity="0.6" stroke="${INK}" stroke-width="1"/>`); }

// ---- the ground: the yard's earth, darker near; it runs from under our feet to the curtain wall
raw(`<path d="${ground([[-60, 46], [60, 46], [60, 4], [-60, 4]])}" fill="${lin(0, 300, 0, H, [[0, '#5a5a58'], [0.4, '#3a3a3a'], [1, '#18181c']])}"/>`);
raw(`<path d="${ground([[-60, 46], [60, 46], [60, 4], [-60, 4]])}" fill="url(#mottle)" opacity="0.5"/>`);
for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 50, z = 8 + R() * 38, p = P(x, 0, z), s = 700 / z / 40; raw(`<path d="M${f1(p[0] - 6 * s)} ${f1(p[1])} l${f1(12 * s)} 0" stroke="${INK}" stroke-width="1" opacity="0.3"/>`); }

// ---- the curtain wall behind, crenellated, and the gatehouse arch in it far left
{ const z = 44, h = 6; const a = P(-60, 0, z), b = P(60, h, z);
  raw(E.stone([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], a[0], b[1], b[0], a[1], '#454a56'));
  const m = P(0, h, z)[1], s = 700 / z;
  for (let x = -60; x < 60; x += 1.4) { const p = P(x, h, z); raw(`<rect x="${f1(p[0])}" y="${f1(m - 0.8 * s)}" width="${f1(0.8 * s)}" height="${f1(0.8 * s)}" fill="#454a56" stroke="${INK}" stroke-width="1.4"/>`); }
  raw(`<rect x="0" y="${f1(m - 0.8 * s)}" width="${W}" height="${f1(a[1] - m + 0.8 * s)}" fill="#141828" opacity="0.4"/>`); }
// haze of the Grey lying along the back of the yard
const fog = (y0, y1, a) => raw(`<rect y="${y0}" width="${W}" height="${y1 - y0}" fill="${lin(0, y0, 0, y1, [[0, '#8a92a4', 0], [0.5, '#8a92a4', a], [1, '#8a92a4', 0]])}"/>`);

// ---- the buildings, far to near. [key, X, Z, yaw]
const face = (X, Z, k = 0.85) => k * Math.atan2(-X, Z);   // turned toward the camp
const BLD = [
  ['church', 0, 34, 0],
  ['scriptorium', -12.5, 32, face(-12.5, 32, 0.9)], ['sacristy', 10.4, 32.5, face(10.4, 32.5, 0.9)], ['chapter', 16.8, 29.5, face(16.8, 29.5)],
  ['cellarium', -18, 27, face(-18, 27)], ['guesthouse', 17.6, 23.5, face(17.6, 23.5)],
  ['almonry', -16.6, 21.4, face(-16.6, 21.4)], ['infirmarium', 14.2, 17, face(14.2, 17)],
  ['smithy', -14.4, 16, face(-14.4, 16)],
];
const drawn = [];
function stand(k, X, Z, yaw) {
  const b = E.B[k](), r = E.building3d(b, X, Z, yaw);
  // its shadow on the ground, then the building, then the warm pool at its door
  const g = P(X, 0, Z), s = 700 / Z;
  raw(`<ellipse cx="${f1(g[0])}" cy="${f1(g[1] - 0.6 * s)}" rx="${f1(b.w / 40 * s * 0.62)}" ry="${f1(1.2 * s)}" fill="#05060a" opacity="0.45" filter="${blur(5)}"/>`);
  raw(r.svg);
  // the night on its walls: darker toward the foot, cooler toward the top
  raw(`<ellipse cx="${f1(r.door[0])}" cy="${f1(r.door[1])}" rx="${f1(2.4 * s)}" ry="${f1(0.7 * s)}" fill="${rad(r.door[0], r.door[1], 2.4 * s, [[0, '#ffb860', 0.45], [1, '#ffb860', 0]])}"/>`);
  LAY[k] = { x: r.top[0], top: r.top[1], door: r.door, scale: s };
  return r;
}
for (const [k, X, Z, yaw] of BLD.filter(q => q[2] >= 30)) stand(k, X, Z, yaw);
fog(P(0, 0, 40)[1] - 60, P(0, 0, 30)[1] + 10, 0.4);
// the church steps and the brightest light in the scene pouring down them
{ const d = LAY.church.door, s = LAY.church.scale; for (let k = 0; k < 3; k++) { const z = 33.6 - k * 0.5, a = P(-2.2 - k * 0.3, 0.45 - k * 0.15, z), b = P(2.2 + k * 0.3, 0.45 - k * 0.15, z), c = P(2.2 + k * 0.3, 0.3 - k * 0.15, z - 0.5), e = P(-2.2 - k * 0.3, 0.3 - k * 0.15, z - 0.5);
    raw(`<path d="${E.P2([a, b, c, e])}" fill="${mix('#8a8678', '#ffd890', 0.55 - k * 0.1)}" stroke="${INK}" stroke-width="1.4"/>`); }
  raw(glow(d[0], d[1] - 2.5 * s, 4 * s, 5 * s, '#ffe2a0', 0.5)); }

// ---- the path from the camp to the church door, flagged, lit, candles both sides
{ const pts = [[-1.8, 33], [1.8, 33], [2.8, 5.5], [-2.8, 5.5]];
  raw(`<path d="${ground(pts)}" fill="${lin(0, P(0, 0, 33)[1], 0, P(0, 0, 5.5)[1], [[0, '#c0ac80'], [1, '#6a604c']])}" stroke="${INK}" stroke-width="1.6"/>`);
  for (let z = 6; z < 33; z += 1.2) { const a = P(-2.6 + (z - 5.5) / 27.5 * 1, 0, z), b = P(2.6 - (z - 5.5) / 27.5 * 1, 0, z); raw(E.ln(a[0], a[1], b[0], b[1], 1, INK, 0.5)); }
  for (const x of [-1.3, 0, 1.3]) { const a = P(x * 0.7, 0, 33), b = P(x, 0, 9); raw(E.ln(a[0], a[1], b[0], b[1], 1, INK, 0.45)); }
  raw(`<path d="${ground(pts)}" fill="${lin(0, P(0, 0, 33)[1], 0, P(0, 0, 5.5)[1], [[0, '#ffd890', 0.45], [1, '#ffd890', 0]])}"/>`);
  for (let z = 7.5; z < 32; z += 2.4) for (const sd of [-1, 1]) { const x = sd * (3.1 - (z - 5.5) / 27.5 * 1), p = P(x, 0, z), s = 700 / z / 40;
    raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1] - 8 * s)}" r="${f1(16 * s)}" fill="${rad(p[0], p[1] - 8 * s, 16 * s, [[0, '#ffb860', 0.5], [1, '#ffb860', 0]])}"/><rect x="${f1(p[0] - 2 * s)}" y="${f1(p[1] - 10 * s)}" width="${f1(4 * s)}" height="${f1(10 * s)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(p[0])}" cy="${f1(p[1] - 12 * s)}" r="${f1(2.2 * s)}" fill="#ffd070"/>`); } }

for (const [k, X, Z, yaw] of BLD.filter(q => q[2] < 30)) stand(k, X, Z, yaw);
// the memorial stone, moved aside: a weathered slab under a yew, right of the path
{ const p = P(5.4, 0, 22), s = 700 / 22;
  raw(`<path d="M${f1(p[0] - 0.5 * s)} ${f1(p[1])} L${f1(p[0] - 0.45 * s)} ${f1(p[1] - 1.5 * s)} Q${f1(p[0])} ${f1(p[1] - 1.9 * s)} ${f1(p[0] + 0.45 * s)} ${f1(p[1] - 1.5 * s)} L${f1(p[0] + 0.5 * s)} ${f1(p[1])} Z" fill="#7a7e86" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(p[0] - 0.2 * s)} ${f1(p[1] - 1.2 * s)} l${f1(0.4 * s)} 0 M${f1(p[0])} ${f1(p[1] - 1.45 * s)} l0 ${f1(0.6 * s)}" stroke="${INK}" stroke-width="1.4"/>`);
  for (let i = 0; i < 5; i++) { const x = p[0] + (0.9 + i * 0.25) * s, y = p[1] - (1 + i * 0.9) * s; raw(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((1.6 - i * 0.25) * s)}" ry="${f1(0.7 * s)}" fill="${mix('#1e2a22', '#2e3a30', i / 5)}" stroke="${INK}" stroke-width="1.4"/>`); }
  raw(`<path d="M${f1(p[0] + 0.9 * s)} ${f1(p[1])} L${f1(p[0] + 0.9 * s)} ${f1(p[1] - 1 * s)}" stroke="#2a1e16" stroke-width="${f1(0.2 * s)}"/>`);
  LAY.memorial = { x: p[0], top: p[1] - 2 * s }; }
// the well, left of the path
{ const b = E.B.well(), r = E.building3d(b, -5.2, 19, 0.3, { d: 1.8 * 40 }); raw(r.svg); }

// ---- the camp, foreground, left of the path: fire, stones, blankets, a log
const CZ = 12, CXw = -4.6, F = P(CXw, 0, CZ), s = 700 / CZ / 62;   // s: px per cm-ish (1 = 40px per metre at Z)
raw(`<ellipse cx="${f1(F[0])}" cy="${f1(F[1])}" rx="${f1(340 * s)}" ry="${f1(110 * s)}" fill="${rad(F[0], F[1], 340 * s, [[0, '#ff9a48', 0.5], [1, '#ff9a48', 0]])}"/>`);
raw(`<g transform="translate(${f1(F[0] + 10 * s)} ${f1(F[1] - 44 * s)}) scale(${f1(s)}) rotate(-4)"><rect x="-70" y="-10" width="140" height="20" rx="9" fill="#5a3e26" stroke="${INK}" stroke-width="2"/><ellipse cx="70" cy="0" rx="7" ry="10" fill="#a08050" stroke="${INK}" stroke-width="1.6"/></g>`);
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; raw(`<ellipse cx="${f1(F[0] + Math.cos(a) * 34 * s)}" cy="${f1(F[1] + Math.sin(a) * 12 * s)}" rx="${f1(9 * s)}" ry="${f1(6 * s)}" fill="#5a5a60" stroke="${INK}" stroke-width="1.4"/>`); }
raw(`<g transform="translate(${f1(F[0])} ${f1(F[1])}) scale(${f1(s)})"><path d="M-22 -6 C-26 -40 -8 -50 -4 -74 C6 -54 26 -44 20 -6 Z" fill="#ff9a3a" stroke="${INK}" stroke-width="1.8"/><path d="M-10 -6 C-12 -26 0 -34 2 -48 C8 -32 14 -24 10 -6 Z" fill="#ffe08a"/></g>`);
raw(E.sparks(F[0], F[1] - 40 * s, 18, 160 * s));
for (const [bx, by, rot, col] of [[-150, 44, -6, '#5a4a6a'], [150, 48, 8, '#4a5a4a'], [-30, 82, 2, '#6a4a3a']]) raw(`<g transform="translate(${f1(F[0] + bx * s)} ${f1(F[1] + by * s)}) scale(${f1(s)}) rotate(${rot})"><path d="M-58 -16 L56 -18 L62 14 L-62 16 Z" fill="${col}" stroke="${INK}" stroke-width="2"/><path d="M-58 -16 L56 -18 L58 -6 L-60 -4 Z" fill="${mix(col, '#ffd0a0', 0.25)}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-50" cy="0" rx="12" ry="9" fill="#8a7650" stroke="${INK}" stroke-width="1.6"/></g>`);
LAY.fire = [F[0], F[1] - 30 * s];
const hs = 700 / CZ;   // px per metre at the camp
LAY.heroes = [{ rig: 'bulwark', x: F[0] - 110 * s, y: F[1] + 6 * s, h: 1.95 * hs, skip: ['bedroll'] }, { rig: 'duelist', x: F[0] + 100 * s, y: F[1] - 2 * s, h: 1.8 * hs, flip: true },
  { rig: 'elementalist', x: F[0] - 55 * s, y: F[1] - 54 * s, h: 1.7 * hs }, { rig: 'hexweaver', x: F[0] + 50 * s, y: F[1] - 58 * s, h: 1.65 * hs, flip: true }];

// a few brothers, small, about their work
const monk = (x, z, col = '#3a3430') => { const p = P(x, 0, z), s2 = 700 / z / 26; return `<path d="M${f1(p[0] - 9 * s2)} ${f1(p[1])} C${f1(p[0] - 10 * s2)} ${f1(p[1] - 20 * s2)} ${f1(p[0] - 8 * s2)} ${f1(p[1] - 34 * s2)} ${f1(p[0] - 5 * s2)} ${f1(p[1] - 40 * s2)} C${f1(p[0] - 6 * s2)} ${f1(p[1] - 50 * s2)} ${f1(p[0] + 6 * s2)} ${f1(p[1] - 50 * s2)} ${f1(p[0] + 5 * s2)} ${f1(p[1] - 40 * s2)} C${f1(p[0] + 8 * s2)} ${f1(p[1] - 34 * s2)} ${f1(p[0] + 10 * s2)} ${f1(p[1] - 20 * s2)} ${f1(p[0] + 9 * s2)} ${f1(p[1])} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`; };
raw(monk(-8, 22) + monk(7.5, 17, '#4a3e30') + monk(0.6, 31.6, '#5a4a3a'));

// ---- the near ground falls into the dark; the edges of the frame too
raw(`<rect y="${H - 200}" width="${W}" height="200" fill="${lin(0, H - 200, 0, H, [[0, '#05060a', 0], [1, '#05060a', 0.6]])}"/>`);
raw(motes(60, 0, 260, W, H, '#ffd890', 1.2, 0.5));
raw(`<rect width="${W}" height="${H}" fill="${rad(W / 2, H * 0.5, W * 0.72, [[0.55, '#000', 0], [1, '#05060a', 0.7]])}"/>`);

const SUBS = { church: ['The Church', 'Descend', null, 1], almonry: ['Almonry', 'Stock & belt', 'new'], smithy: ['Smithy', 'Arms & runes'], cellarium: ['Cellarium', 'Provisions'],
  infirmarium: ['Infirmarium', 'Healing', 'hurt'], guesthouse: ['Guesthouse', 'The roster'], scriptorium: ['Scriptorium', 'The Codex'], sacristy: ['Sacristy', 'Relics & Teeth'], chapter: ['Chapter House', 'Unlocks & vows', 'vow'] };
LAY.plaques = Object.entries(SUBS).map(([k, [name, sub, marker, big]]) => ({ name, sub, marker, big, x: LAY[k].x, y: LAY[k].top - (big ? 16 : 6) + (k === 'infirmarium' ? 34 : 0) }));
K.write(process.argv[2]);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(LAY, null, 1));
