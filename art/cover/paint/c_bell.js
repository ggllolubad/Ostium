// Cover: The Drowned Bell. Under the sea, among the drowned tracery of a sunken church, a great bronze bell lies tipped
// on the sand; in the dark of its mouth two eyes open and something reaches out. The party walks the seabed toward it in
// a bubble of the Elementalist's firelight. Usage: node art/cover/paint/c_bell.js <out.svg>
'use strict';
const K = require('./kit')(5150);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, hero, castShadow, rimmed, glow, smooth, f1, INK } = K;
const SEA = '#2a7a80', DEEP = '#061418';
const haze = (col, d) => mix(col, '#2a6a70', d);   // depth haze toward the water's colour

// ---- the water: bright under the surface, falling to black; the surface's ripple and the shafts of light
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, [[0, '#7ac8c0'], [0.18, '#3a9090'], [0.55, '#14484e'], [1, DEEP]])}"/>`);
for (let i = 0; i < 12; i++) { const y = 6 + i * 3 + R() * 3; let d = `M-10 ${f1(y)}`; for (let x = 0; x <= W + 20; x += 30) d += ` Q${f1(x + 7)} ${f1(y - 3 - R() * 3)} ${f1(x + 15)} ${f1(y)} T${f1(x + 30)} ${f1(y)}`; raw(`<path d="${d}" stroke="#d8fff4" stroke-width="${f1(0.6 + R())}" fill="none" opacity="${f1(0.5 - i * 0.035)}"/>`); }
for (let i = 0; i < 9; i++) { const x = 40 + i * 70 + R() * 40, w = 14 + R() * 30, sk = 120 + R() * 40; raw(`<path d="M${f1(x)} 0 L${f1(x + w)} 0 L${f1(x + w + sk)} ${H} L${f1(x + sk - w)} ${H} Z" fill="${lin(0, 0, 0, H, [[0, '#e8fff8', 0.22], [0.75, '#e8fff8', 0]])}"/>`); }

// ---- the drowned church behind: tracery windows and a broken spire, far off in the haze
const window_ = (cx, base, w, h, col) => { const hw = w / 2, s = base - h + hw; let d = `M${cx - hw} ${base} L${cx - hw} ${s} A${hw} ${hw * 1.25} 0 0 1 ${cx + hw} ${s} L${cx + hw} ${base} Z`; let o = `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w * 0.16)}"/>`; o += `<path d="M${cx} ${base} L${cx} ${s - hw * 0.4}" stroke="${col}" stroke-width="${f1(w * 0.08)}"/><circle cx="${cx}" cy="${f1(s - hw * 0.15)}" r="${f1(hw * 0.4)}" fill="none" stroke="${col}" stroke-width="${f1(w * 0.07)}"/>`; return o; };
raw(`<path d="M20 400 L20 210 L150 170 L150 400 Z" fill="${haze('#1a3a3e', 0.45)}" opacity="0.9"/>`);
raw(window_(58, 330, 40, 120, haze('#0e2a2e', 0.4)) + window_(116, 320, 36, 110, haze('#0e2a2e', 0.4)));
raw(`<path d="M520 400 L528 140 L560 60 L566 72 L548 150 L556 400 Z" fill="${haze('#163236', 0.5)}"/><path d="M560 60 L590 40 L584 54 Z" fill="${haze('#163236', 0.5)}"/>`);
raw(window_(200, 360, 60, 170, haze('#123034', 0.55)));
raw(motes(50, 0, 40, W, 420, '#d8fff4', 1.0, 0.35));

// ---- the seabed: dunes of pale sand, stones, kelp
raw(`<path d="${smooth([[-20, 400], [120, 384], [260, 404], [420, 388], [560, 396], [660, 384], [660, 520], [-20, 520]], true, 0.8)}" fill="${lin(0, 380, 0, H, [[0, '#5a8a7a'], [1, '#0e2622']])}"/>`);
raw(`<path d="${smooth([[-20, 440], [160, 424], [330, 446], [500, 430], [660, 444], [660, 520], [-20, 520]], true, 0.8)}" fill="${lin(0, 420, 0, H, [[0, '#3a6a5c'], [1, '#081814']])}"/>`);
for (let i = 0; i < 40; i++) { const x = R() * W, y = 400 + R() * 90; raw(`<path d="M${f1(x)} ${f1(y)} q8 -3 16 0" stroke="${INK}" stroke-width="0.8" fill="none" opacity="0.4"/>`); }
const kelp = (x, y, h, col) => { const pts = []; for (let k = 0; k <= 8; k++) pts.push([x + Math.sin(k * 0.9 + x) * 6 + k * 1.5, y - h * k / 8]); return `<path d="${smooth(pts, false, 0.8)}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${smooth(pts, false, 0.8)}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`; };
for (const [x, h] of [[24, 150], [40, 110], [602, 170], [588, 120], [618, 90], [250, 60]]) raw(kelp(x, 470, h, '#3a6a3a'));

// ---- the bell, tipped on its side in the sand
const bell = [];
const prof = [[0, -100], [16, -100], [30, -96], [44, -84], [52, -60], [56, -30], [62, 0], [72, 30], [86, 60], [96, 82], [98, 88]];
for (const p of prof) bell.push(p);
for (const p of prof.slice().reverse()) bell.push([-p[0], p[1]]);
const BX = 478, BY = 306, ROT = 56;
const bz = `translate(${BX} ${BY}) rotate(${ROT})`;
raw(glow(BX - 10, BY + 140, 170, 40, '#000', 0.6));
let b = `<g transform="${bz}">`;
b += `<path d="${smooth(bell, true, 0.8)}" fill="${lin(-98, 0, 98, 0, [[0, '#2a5a48'], [0.35, '#5a9a7a'], [0.55, '#8ab894'], [1, '#1e3a30']])}"/>`;
b += `<path d="${smooth(bell, true, 0.8)}" fill="url(#mottle)" opacity="0.8"/>`;
b += `<path d="${smooth(bell, true, 0.8)}" fill="${S_hatch()}" opacity="0.25"/>`;
for (const [y, wd] of [[-70, 48], [-58, 52], [40, 80], [52, 88]]) b += `<path d="M${-wd} ${y} Q0 ${y + 8} ${wd} ${y}" stroke="${INK}" stroke-width="1.2" fill="none" opacity="0.8"/>`;
b += `<path d="M-30 -10 Q0 -4 30 -10" stroke="#c8e8c8" stroke-width="2" fill="none" opacity="0.4"/>`;
b += `<path d="M-14 -100 C-16 -126 16 -126 14 -100" stroke="${INK}" stroke-width="10" fill="none"/><path d="M-14 -100 C-16 -126 16 -126 14 -100" stroke="#4a7a5a" stroke-width="6" fill="none"/>`;
b += `<path d="${smooth(bell, true, 0.8)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
for (let i = 0; i < 26; i++) { const t = R(), y = 20 + t * 62, x = (R() - 0.5) * 2 * (60 + t * 34) * 0.9, r = 2 + R() * 3.4; b += `<path d="M${f1(x - r)} ${f1(y + r * 0.4)} L${f1(x - r * 0.45)} ${f1(y - r * 0.8)} L${f1(x + r * 0.45)} ${f1(y - r * 0.8)} L${f1(x + r)} ${f1(y + r * 0.4)} Z" fill="#9aa890" stroke="${INK}" stroke-width="0.7"/><ellipse cx="${f1(x)}" cy="${f1(y - r * 0.8)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.18)}" fill="#1a2420"/>`; }
for (let i = 0; i < 8; i++) { const x = -40 + R() * 80, y = -80 + R() * 90; b += `<path d="M${f1(x)} ${f1(y)} q${f1(4 + R() * 8)} ${f1(10 + R() * 10)} ${f1(R() * 6)} ${f1(24 + R() * 20)}" stroke="#2a4a3a" stroke-width="${f1(1.5 + R() * 2)}" fill="none" opacity="0.7"/>`; }
// the mouth: black, two eyes in it
b += `<ellipse cx="0" cy="86" rx="97" ry="34" fill="#020808" stroke="${INK}" stroke-width="2"/>`;
b += `<ellipse cx="0" cy="86" rx="97" ry="34" fill="none" stroke="#6a9a7a" stroke-width="2.5" opacity="0.6" transform="translate(0 -2)"/>`;
b += `</g>`;
raw(b);
// the eyes in the mouth, and the arms it puts out across the sand toward the party
const mouth = (x, y) => { const a = ROT * Math.PI / 180; return [BX + x * Math.cos(a) - y * Math.sin(a), BY + x * Math.sin(a) + y * Math.cos(a)]; };
for (const [x, y] of [mouth(-34, 78), mouth(14, 80)]) raw(glow(x, y, 24, 18, '#d0ff6a', 0.7) + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="4" fill="#e8ff9a" transform="rotate(${ROT} ${f1(x)} ${f1(y)})"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.6" ry="3.6" fill="#0a1408" transform="rotate(${ROT} ${f1(x)} ${f1(y)})"/>`);
const arm = (pts, w) => { const t = K.taper(pts, w, 1.5); let o = `<path d="${t.d}" fill="${lin(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], [[0, '#2a1a30'], [1, '#6a4a6a']])}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`; o += `<path d="${t.d}" fill="${K.S.hatchA(3)}" opacity="0.3"/>`; for (let k = 1; k < 14; k++) { const q = k / 15, p = t.side(q, 0.55); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * 0.16 * (1 - q * 0.8))}" fill="#c8a8b8" stroke="${INK}" stroke-width="0.5"/>`; } return o; };
const m0 = mouth(-30, 108), m1 = mouth(20, 112), m2 = mouth(66, 104);
raw(arm([m0, [m0[0] - 36, m0[1] + 20], [m0[0] - 80, m0[1] + 18], [m0[0] - 110, m0[1] - 6], [m0[0] - 118, m0[1] - 30]], 12));
raw(arm([m1, [m1[0] - 30, m1[1] + 34], [m1[0] - 90, m1[1] + 46], [m1[0] - 150, m1[1] + 40], [m1[0] - 176, m1[1] + 24]], 13));
raw(arm([m2, [m2[0] - 10, m2[1] + 30], [m2[0] - 50, m2[1] + 50], [m2[0] - 100, m2[1] + 52]], 9));

// ---- the party on the seabed, in a bubble of firelight
const party = [['bulwark', 96, 436, 84], ['elementalist', 138, 428, 74], ['duelist', 176, 432, 78], ['hexweaver', 58, 430, 72]];
raw(glow(130, 380, 110, 90, '#ffb060', 0.5) + `<circle cx="132" cy="388" r="84" fill="none" stroke="#e8fff4" stroke-width="1.2" opacity="0.35"/>`);
for (const [k, x, foot, h] of party) raw(castShadow(x, foot, h, h * 0.3, -0.05, 0.12, 0.55));
for (const [k, x, foot, h] of party) raw(hero(k, x, foot, h, { lx: 0.2, ly: -1, rim: '#c8fff0', rimW: 1.4, fill: '#081414' }));
// bubbles rising from the party and from the bell's mouth, a school of fish
for (let i = 0; i < 26; i++) { const x = (i < 14 ? 100 + R() * 70 : 300 + R() * 160), y = 40 + R() * 340, r = 1 + R() * 3.4; raw(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#e8fff8" stroke-width="0.8" opacity="0.8"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.25)}" fill="#fff" opacity="0.8"/>`); }
for (let i = 0; i < 18; i++) { const x = 380 + R() * 200 + i * 2, y = 90 + R() * 60, s = 3 + R() * 3; raw(`<path d="M${f1(x)} ${f1(y)} q${f1(s)} ${f1(-s * 0.6)} ${f1(s * 2)} 0 q${f1(-s)} ${f1(s * 0.6)} ${f1(-s * 2)} 0 Z M${f1(x + s * 2)} ${f1(y)} l${f1(s * 0.8)} ${f1(-s * 0.5)} l0 ${f1(s)} Z" fill="${haze('#0e2a2e', 0.2)}"/>`); }

raw(`<rect y="${H - 130}" width="${W}" height="130" fill="${lin(0, H - 130, 0, H, [[0, '#020606', 0], [0.6, '#020606', 0.7], [1, '#020606', 0.9]])}"/>`);
raw(vignette(0.6, 0.45));
function S_hatch() { return K.S.hatchA(3); }
K.write(process.argv[2]);
