// Abbey mock-up B, the panorama (Cole, 2026-12-05: options for a stronger first impression). The abbey seen from the
// side like a stage: on a raised terrace at the back the church and its three houses of knowledge (Scriptorium,
// Sacristy, Chapter House); in front, to the left, the houses that gear the company (Almonry, Smithy, Cellarium), to
// the right those that heal it (Infirmarium, Guesthouse); the camp in the middle of the yard, the path from it up the
// steps to the church door. Cold dusk all round in the Grey; warm only where people are.
// Usage: node art/abbey_mock/mock_b.js <out.svg> [layout.json]
'use strict';
const fs = require('fs');
const K = require('../cover/paint/kit')(9191, { W: 1600, H: 1000, HZ: 500 });
const E = require('./elev')(K);
const { W, H, R, raw, mix, lin, rad, blur, motes, glow, smooth, f1, INK } = K;
const LAY = {};

// ---- sky: deep blue falling to the grey of the Grey at the horizon, a moon, a few stars, bands of cloud
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, 640, [[0, '#0c1224'], [0.55, '#28324c'], [1, '#6a7080']])}"/>`);
for (let i = 0; i < 90; i++) raw(`<circle cx="${f1(R() * W)}" cy="${f1(R() * 300)}" r="${f1(0.6 + R() * 1.1)}" fill="#e8ecf8" opacity="${f1(0.3 + R() * 0.6)}"/>`);
raw(glow(1240, 150, 160, 160, '#c8d4f0', 0.35) + `<circle cx="1240" cy="150" r="38" fill="#e8ecf4" stroke="${INK}" stroke-width="2"/><circle cx="1228" cy="140" r="9" fill="#c8ccd8" opacity="0.6"/><circle cx="1252" cy="164" r="6" fill="#c8ccd8" opacity="0.6"/>`);
for (let i = 0; i < 7; i++) { const y = 120 + i * 50 + R() * 30, x = R() * W * 0.8 - 200, w = 300 + R() * 500;
  raw(`<path d="M${f1(x)} ${f1(y)} C${f1(x + w * 0.2)} ${f1(y - 18)} ${f1(x + w * 0.5)} ${f1(y - 26)} ${f1(x + w * 0.7)} ${f1(y - 10)} C${f1(x + w * 0.85)} ${f1(y - 16)} ${f1(x + w)} ${f1(y - 4)} ${f1(x + w)} ${f1(y)} Z" fill="${mix('#3a4460', '#8a92a8', i / 7)}" opacity="0.7" stroke="${INK}" stroke-width="1.2"/>`); }
// far hills going grey, the Grey's mist lying in the valleys
for (const [y0, col, amp] of [[470, '#4a5266', 40], [520, '#3a4256', 30]]) { const pts = [[0, H]]; for (let x = 0; x <= W; x += 40) pts.push([x, y0 - Math.sin(x / 210 + y0) * amp - Math.sin(x / 77) * amp * 0.3]); pts.push([W, H]); raw(`<path d="${smooth(pts, true, 0.6)}" fill="${col}" stroke="${INK}" stroke-width="1.2"/>`); }
raw(`<rect y="430" width="${W}" height="160" fill="${lin(0, 430, 0, 590, [[0, '#9aa0ac', 0], [0.6, '#9aa0ac', 0.45], [1, '#9aa0ac', 0.15]])}"/>`);

// ---- the terrace at the back: a stone retaining wall, steps up the middle to the church
const TB = 560, FB = 700;
raw(E.stone([[380, TB], [1220, TB], [1260, TB + 60], [340, TB + 60]], 340, TB, 1260, TB + 60, '#5a5e68'));
raw(`<rect x="340" y="${TB - 6}" width="920" height="8" fill="#6a6e78" stroke="${INK}" stroke-width="1.6"/>`);
// the curtain wall of the abbey running behind everything, crenellated
const wallTop = 470;
raw(E.stone([[0, wallTop], [W, wallTop], [W, TB + 20], [0, TB + 20]], 0, wallTop, W, TB + 20, '#4a4e5a'));
for (let x = 0; x < W; x += 34) raw(`<rect x="${x}" y="${wallTop - 16}" width="20" height="18" fill="#4a4e5a" stroke="${INK}" stroke-width="1.6"/>`);
raw(`<rect y="${wallTop}" width="${W}" height="${TB + 20 - wallTop}" fill="#1a1e2c" opacity="0.35"/>`);

// ---- the back row, on the terrace: the knowledge houses about the church
const place = (key, x, base, sc, haze = 0) => { const b = E.B[key](); raw(`<g transform="translate(${f1(x)} ${base}) scale(${sc})">${b.svg}</g>`);
  if (haze) raw(`<g transform="translate(${f1(x)} ${base}) scale(${sc})" opacity="${haze}"><path d="M-200 50 L${b.w + 200} 50 L${b.w + 200} ${-(b.h + b.rise) - 1200} L-200 ${-(b.h + b.rise) - 1200} Z" fill="none"/></g>`);
  raw(`<g transform="translate(${f1(x)} ${base}) scale(${sc})"><rect x="-2" y="${-(b.h + b.rise) - 4}" width="${b.w + 4}" height="${b.h + b.rise + 4}" fill="${lin(0, -(b.h + b.rise), 0, 0, [[0, '#0a1020', 0.05], [0.6, '#0a1020', 0.18], [1, '#05060a', 0.5]])}" style="mix-blend-mode:multiply"/></g>`);
  LAY[key] = { x: x + b.w * sc / 2, base, top: base - (b.h + b.rise) * sc, w: b.w * sc, door: x + b.door[0] * sc }; return b; };
const bsc = 0.47;
place('scriptorium', 470, TB, bsc);
place('church', 700, TB, bsc);
place('sacristy', 1000, TB, bsc);
place('chapter', 1090, TB, bsc);
// the steps from the yard up to the church door, lit by the portal
{ const cx = LAY.church.door, w0 = 120, w1 = 200; for (let k = 0; k < 6; k++) { const y = TB + k * 10, w = w0 + (w1 - w0) * k / 6;
  raw(`<path d="M${f1(cx - w / 2)} ${y} L${f1(cx + w / 2)} ${y} L${f1(cx + w / 2 + 6)} ${y + 10} L${f1(cx - w / 2 - 6)} ${y + 10} Z" fill="${mix('#8a8678', '#ffd890', 0.45 - k * 0.06)}" stroke="${INK}" stroke-width="1.4"/>`); } }

// ---- the yard: earth and flags, darker toward us; the path from the camp to the steps
raw(`<path d="M0 ${TB + 60} L${W} ${TB + 60} L${W} ${H} L0 ${H} Z" fill="${lin(0, TB + 60, 0, H, [[0, '#4a4a48'], [1, '#1a1a1e']])}"/>`);
raw(`<path d="M0 ${TB + 60} L${W} ${TB + 60} L${W} ${H} L0 ${H} Z" fill="url(#mottle)" opacity="0.5"/>`);
for (let i = 0; i < 70; i++) { const x = R() * W, y = TB + 70 + R() * (H - TB - 70); raw(`<path d="M${f1(x)} ${f1(y)} l${f1(4 + R() * 8)} 0" stroke="${INK}" stroke-width="1" opacity="0.35"/>`); }
{ const cx = LAY.church.door; const path = [[cx - 100, TB + 60], [cx + 100, TB + 60], [cx + 220, H], [cx - 220, H]];
  raw(`<path d="${E.P2(path)}" fill="${lin(0, TB + 60, 0, H, [[0, '#a89a7a'], [1, '#5a5244']])}" stroke="${INK}" stroke-width="1.6"/>`);
  for (let k = 0, y = TB + 72; y < H; k++, y += 14 + k * 3) { const t = (y - TB - 60) / (H - TB - 60); raw(E.ln(cx - 100 - 120 * t, y, cx + 100 + 120 * t, y, 1, INK, 0.6)); }
  for (let i = -3; i <= 3; i++) raw(E.ln(cx + i * 28, TB + 60, cx + i * 62, H, 1, INK, 0.5));
  raw(`<path d="${E.P2(path)}" fill="${lin(0, TB + 60, 0, H, [[0, '#ffd890', 0.4], [1, '#ffd890', 0]])}"/>`);
  // candles lining it
  for (let k = 0; k < 7; k++) { const t = k / 7, y = TB + 70 + t * (H - TB - 90), dx = 110 + 125 * t, s = 0.7 + t;
    for (const sd of [-1, 1]) { const x = cx + sd * dx; raw(`<circle cx="${f1(x)}" cy="${f1(y - 10 * s)}" r="${f1(14 * s)}" fill="${rad(x, y - 10 * s, 14 * s, [[0, '#ffb860', 0.5], [1, '#ffb860', 0]])}"/><rect x="${f1(x - 2 * s)}" y="${f1(y - 9 * s)}" width="${f1(4 * s)}" height="${f1(9 * s)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(x)}" cy="${f1(y - 11 * s)}" r="${f1(2 * s)}" fill="#ffd070"/>`); } } }

// ---- the front row: gear on the left, healing on the right
const fsc = 0.6;
let x = 18;
for (const k of ['almonry', 'smithy', 'cellarium']) { const b = place(k, x, FB, fsc); x += b.w * fsc + 22; }
x = W - 18;
for (const k of ['guesthouse', 'infirmarium']) { const b = E.B[k](); x -= b.w * fsc; place(k, x, FB, fsc); x -= 34; }
// ground shadows at every building's foot
for (const k of Object.keys(LAY)) { const L = LAY[k]; raw(`<ellipse cx="${f1(L.x)}" cy="${L.base + 4}" rx="${f1(L.w * 0.62)}" ry="10" fill="#06080e" opacity="0.4" filter="${blur(4)}"/>`); }

// ---- the camp in the middle of the yard: a fire ringed with stones, bedrolls, the door-shield leant on a crate
const CX = LAY.church.door - 330, CY = 880;
raw(`<ellipse cx="${CX}" cy="${CY}" rx="260" ry="80" fill="${rad(CX, CY, 260, [[0, '#ff9a48', 0.45], [1, '#ff9a48', 0]])}"/>`);
raw(`<g transform="translate(${CX + 10} ${CY - 46}) rotate(-4)"><rect x="-70" y="-10" width="140" height="20" rx="9" fill="#5a3e26" stroke="${INK}" stroke-width="2"/><ellipse cx="70" cy="0" rx="7" ry="10" fill="#a08050" stroke="${INK}" stroke-width="1.6"/><path d="M-40 -6 l20 2 M0 4 l24 -2" stroke="${INK}" stroke-width="1"/></g>`);
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; raw(`<ellipse cx="${f1(CX + Math.cos(a) * 34)}" cy="${f1(CY + Math.sin(a) * 12)}" rx="9" ry="6" fill="#5a5a60" stroke="${INK}" stroke-width="1.4"/>`); }
for (const [dx, dy, r] of [[-14, -4, 18], [12, -2, 16], [0, -10, 14]]) raw(`<path d="M${CX + dx - 16} ${CY + dy} L${CX + dx + 16} ${CY + dy - 6}" stroke="#3a2416" stroke-width="7" stroke-linecap="round"/>`);
raw(`<path d="M${CX - 22} ${CY - 6} C${CX - 26} ${CY - 40} ${CX - 8} ${CY - 50} ${CX - 4} ${CY - 74} C${CX + 6} ${CY - 54} ${CX + 26} ${CY - 44} ${CX + 20} ${CY - 6} Z" fill="#ff9a3a" stroke="${INK}" stroke-width="1.8"/><path d="M${CX - 10} ${CY - 6} C${CX - 12} ${CY - 26} ${CX} ${CY - 34} ${CX + 2} ${CY - 48} C${CX + 8} ${CY - 32} ${CX + 14} ${CY - 24} ${CX + 10} ${CY - 6} Z" fill="#ffe08a"/>`);
raw(E.sparks(CX, CY - 40, 18, 140));
// blankets laid out on the ground round the fire, a pack at the head of each, and a log to sit on
for (const [bx, by, rot, col] of [[CX - 150, CY + 44, -6, '#5a4a6a'], [CX + 150, CY + 48, 8, '#4a5a4a'], [CX - 40, CY + 78, 2, '#6a4a3a']]) raw(`<g transform="translate(${bx} ${by}) rotate(${rot})"><path d="M-58 -16 L56 -18 L62 14 L-62 16 Z" fill="${col}" stroke="${INK}" stroke-width="2"/><path d="M-58 -16 L56 -18 L58 -6 L-60 -4 Z" fill="${mix(col, '#ffd0a0', 0.25)}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-50" cy="0" rx="12" ry="9" fill="#8a7650" stroke="${INK}" stroke-width="1.6"/></g>`);
// the foreground: a fallen stretch of old wall bottom left, a hand-cart bottom right, tufts, all in near-black
raw(E.stone([[0, 900], [150, 912], [210, 960], [230, H], [0, H]], 0, 900, 230, H, '#2a2c34'));
raw(`<g transform="translate(1390 930)"><path d="M-80 -10 L90 -20 L96 22 L-74 30 Z" fill="#2a2018" stroke="${INK}" stroke-width="2.4"/><circle cx="-40" cy="34" r="30" fill="none" stroke="#1a140e" stroke-width="7"/><circle cx="-40" cy="34" r="30" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M90 -20 L200 -60" stroke="#2a2018" stroke-width="7"/><path d="M-60 -14 l20 -30 l30 4 l-6 26 Z" fill="#3a3024" stroke="${INK}" stroke-width="1.6"/></g>`);
for (let i = 0; i < 40; i++) { let x = R() * W; const y = H - R() * 90; if (Math.abs(x - LAY.church.door) < 260) x += 520; raw(`<path d="M${f1(x)} ${f1(y)} l${f1(-4 - R() * 4)} ${f1(-10 - R() * 12)} M${f1(x)} ${f1(y)} l${f1(R() * 3)} ${f1(-14 - R() * 10)} M${f1(x)} ${f1(y)} l${f1(4 + R() * 4)} ${f1(-8 - R() * 10)}" stroke="#14161c" stroke-width="2" stroke-linecap="round"/>`); }
// lanterns on posts before the front row, so the shop fronts have their own warm pools
for (const k of ['almonry', 'smithy', 'cellarium', 'infirmarium', 'guesthouse']) { const L = LAY[k], x = L.door + 46, y = FB + 30;
  raw(`<ellipse cx="${f1(x)}" cy="${y}" rx="70" ry="18" fill="${rad(x, y, 70, [[0, '#ffb860', 0.35], [1, '#ffb860', 0]])}"/><path d="M${f1(x)} ${y} L${f1(x)} ${y - 56}" stroke="#2a1e16" stroke-width="3.4"/>` + E.lantern(x, y - 56, 0.8)); }
LAY.camp = { x: CX, y: CY };
// the well, off to the right of the path
{ const b = E.B.well(); raw(`<g transform="translate(${LAY.church.door + 230} 800) scale(0.75)">${b.svg}</g>`); }
// a few brothers about the yard, small, hooded
const monk = (x, y, s, col = '#3a3430') => `<path d="M${x - 9 * s} ${y} C${x - 10 * s} ${y - 20 * s} ${x - 8 * s} ${y - 34 * s} ${x - 5 * s} ${y - 40 * s} C${x - 6 * s} ${y - 50 * s} ${x + 6 * s} ${y - 50 * s} ${x + 5 * s} ${y - 40 * s} C${x + 8 * s} ${y - 34 * s} ${x + 10 * s} ${y - 20 * s} ${x + 9 * s} ${y} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x}" cy="${y + 2}" rx="${10 * s}" ry="${3 * s}" fill="#000" opacity="0.4"/>`;
raw(monk(560, 760, 1.2) + monk(1080, 740, 1.1, '#4a3e30') + monk(1260, 760, 1.2) + monk(LAY.church.door + 40, TB - 2, 0.8, '#5a4a3a'));

// ---- the night: motes, the edges falling into dark, the near ground darkest
raw(motes(70, 0, 300, W, H, '#ffd890', 1.2, 0.5));
raw(`<rect width="${W}" height="${H}" fill="${rad(W / 2, H * 0.52, W * 0.72, [[0.55, '#000', 0], [1, '#05060a', 0.75]])}"/>`);

// ---- for compose.py: the company round the fire, and the plaques over the doors
const SUBS = { church: ['The Church', 'Descend', null, 1], almonry: ['Almonry', 'Stock & belt', 'new'], smithy: ['Smithy', 'Arms & runes'], cellarium: ['Cellarium', 'Provisions'],
  infirmarium: ['Infirmarium', 'Healing', 'hurt'], guesthouse: ['Guesthouse', 'The roster'], scriptorium: ['Scriptorium', 'The Codex'], sacristy: ['Sacristy', 'Relics & Teeth'], chapter: ['Chapter House', 'Unlocks & vows', 'vow'] };
LAY.plaques = Object.entries(SUBS).map(([k, [name, sub, marker, big]]) => ({ name, sub, marker, big, x: LAY[k].x, y: LAY[k].top - (big ? 18 : 8) }));
LAY.fire = [CX, CY - 30];
LAY.heroes = [{ rig: 'bulwark', x: CX - 105, y: CY + 6, h: 104, skip: ['bedroll'] }, { rig: 'duelist', x: CX + 95, y: CY - 2, h: 96, flip: true },
  { rig: 'elementalist', x: CX - 55, y: CY - 52, h: 90 }, { rig: 'hexweaver', x: CX + 50, y: CY - 56, h: 88, flip: true }];
K.write(process.argv[2]);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(LAY, null, 1));
