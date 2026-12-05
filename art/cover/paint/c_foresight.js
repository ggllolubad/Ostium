// Cover: Foresight. A horned colossus rears out of the dark over the party, claw raised for the blow; above its head
// burns the sign of what it is about to do (the game's whole idea: you see every move before it lands). Below, small
// against it, the party stands its ground, three cards of their hand burning in the air before them.
// Usage: node art/cover/paint/c_foresight.js <out.svg>
'use strict';
const K = require('./kit')(827);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, hero, castShadow, rimmed, card, glow, smooth, f1, INK } = K;
const FLOOR = 402;
const EMBER = '#ff8a3a', SIGN = '#ffcf6a';

// ---- the vault: cold dark, a few columns lost in it, the floor wet stone catching the fire
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, [[0, '#0c0d14'], [0.7, '#141218'], [1, '#0a0808']])}"/>`);
for (const [x, w, op] of [[30, 34, 0.5], [118, 26, 0.35], [560, 40, 0.4]]) {
  raw(`<rect x="${x}" y="0" width="${w}" height="${FLOOR}" fill="#1c1c24" opacity="${op}"/>` + line([x, 0], [x, FLOOR], 1, INK, 0.6) + line([x + w, 0], [x + w, FLOOR], 1, INK, 0.6));
  for (let y = 30 + R() * 20; y < FLOOR; y += 38) raw(line([x, y], [x + w, y], 0.8, INK, 0.4));
}
raw(`<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${lin(0, FLOOR, 0, H, [[0, '#1a1612'], [1, '#0a0807']])}"/>`);
for (let k = 0, y = FLOOR + 5; y < H; k++, y += 6 + k * 5) raw(line([0, y], [W, y], 0.9, INK, 0.55));
for (let i = -8; i <= 8; i++) raw(line([315 + i * 30, FLOOR], [315 + i * 110, H], 0.9, INK, 0.5));
raw(glow(150, 420, 240, 90, EMBER, 0.5));

// ---- the colossus: a shaggy dark bulk, a long bone skull with antlers, a gaunt arm raised with bone claws
// cold light from a broken window behind it, so its outline stands out of the dark
raw(glow(540, 120, 260, 220, '#6a7aa8', 0.45) + glow(560, 90, 110, 90, '#b8c8e8', 0.35));
const BONE = '#cdbf9c', FUR = '#1c1518';
const jag = (pts, amp, every = 3) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / every)); for (let k = 0; k < n; k++) { const t = k / n, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, sp = k % 2 ? amp * (0.3 + R() * 1.0) : -amp * 0.2; o.push([x0 + (x1 - x0) * t + nx * sp + (k % 2 ? (R() - 0.3) * amp * 0.8 : 0), y0 + (y1 - y0) * t + ny * sp]); } } o.push(pts[pts.length - 1]); return o; };
const furEdge = (([p]) => p)([[[312, 520], [318, 420], [330, 340], [356, 290], [400, 262], [452, 250], [500, 232], [540, 210], [590, 196], [630, 200], [660, 210]]]);
const body = [...furEdge, [660, 520]];
const arm = [[412, 274], [362, 250], [326, 236], [304, 206], [284, 170], [270, 148], [258, 154], [270, 188], [290, 226], [306, 262], [350, 284], [402, 312]];
const hand = [[262, 150], [252, 132], [262, 118], [280, 120], [288, 138], [280, 156]];
const claws = [[[258, 126], [232, 86], [222, 66, 1], [240, 92], [264, 124]], [[266, 118], [254, 72], [252, 50, 1], [262, 76], [272, 118]], [[276, 118], [282, 74], [290, 54, 1], [286, 80], [282, 122]], [[284, 130], [306, 98], [318, 86, 1], [304, 104], [288, 138]]];
const skull = [[466, 126], [498, 128], [520, 148], [524, 176], [512, 198], [490, 212], [470, 230], [448, 250], [426, 268], [406, 276, 1], [396, 266], [402, 248], [420, 228], [436, 204], [444, 176], [450, 146]];
const jaw = [[410, 282], [440, 270], [468, 250], [482, 254], [470, 274], [444, 294], [420, 302], [406, 296]];
// the arm: gaunt, a knob at the elbow, lit from below by the fire
raw(rimmed(`<path d="${smooth(arm, true, 0.7)}" fill="#2a1f1e"/><path d="${smooth(hand, true, 0.7)}" fill="#2a1f1e"/>`, { lx: -0.6, ly: 1, col: '#ff9a50', w: 2.2 }));
raw(`<path d="${smooth(arm, true, 0.7)}" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="${smooth(hand, true, 0.7)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`);
raw(`<circle cx="312" cy="248" r="8" fill="#3a2c28" stroke="${INK}" stroke-width="1.2"/>`);
raw(`<path d="${smooth(body, true, 0.6)}" fill="${lin(312, 0, 660, 0, [[0, '#2a1e1e'], [1, FUR]])}"/>`);
raw(`<path d="${smooth(body, true, 0.6)}" fill="${K.S.hatchA(3)}" opacity="0.4"/>`);
raw(`<path d="${smooth(body, true, 0.6)}" fill="${rad(300, 430, 300, [[0, EMBER, 0.4], [1, EMBER, 0]])}"/>`);
for (let i = 0; i < 60; i++) { const x = 340 + R() * 300, y = 260 + R() * 240; raw(`<path d="M${f1(x)} ${f1(y)} q${f1(-3 - R() * 4)} ${f1(8 + R() * 8)} ${f1(-1 - R() * 3)} ${f1(16 + R() * 10)}" stroke="${INK}" stroke-width="1" fill="none" opacity="0.6"/>`); }
// shaggy tufts hanging off the pelt's edge, each a drooping lock with its outer side inked
{ let t = '';
  for (let i = 0; i < furEdge.length - 1; i++) { const [x0, y0] = furEdge[i], [x1, y1] = furEdge[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 13);
    for (let k = 0; k < n; k++) { const q = (k + R() * 0.5) / n, bx = x0 + (x1 - x0) * q, by = y0 + (y1 - y0) * q, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, len = 20 + R() * 22, w = 12 + R() * 8;
      const tx = bx + nx * len * 0.7 - len * 0.35, ty = by + ny * len * 0.7 + len * 0.6;
      const d = `M${f1(bx - w * 0.6)} ${f1(by + 2)} Q${f1(bx + nx * len * 0.4 - w * 0.3)} ${f1(by + ny * len * 0.4)} ${f1(tx)} ${f1(ty)} Q${f1(bx + nx * len * 0.2 + w * 0.3)} ${f1(by + ny * len * 0.2 + len * 0.3)} ${f1(bx + w * 0.6)} ${f1(by + 2)} Z`;
      t += `<path d="${d}" fill="${mix('#2a1e1e', FUR, (bx - 312) / 350)}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`; } }
  raw(t); }
raw(rimmed(`<path d="${smooth(body, true, 0.6)}" fill="#000" opacity="0.01"/>`, { lx: 1, ly: -1, col: '#a8b8e0', w: 2.4 }));

for (const c of claws) raw(cel(c.map(p => [p[0], p[1]]), { Z: 2, fill: BONE, band: 1.6, inkW: 1.1, heavy: 1.6 }));
// antlers: branching tines of bone, ink under bone
const tine = (pts, w) => `<path d="${smooth(pts, false, 0.6)}" stroke="${INK}" stroke-width="${w + 2.4}" fill="none" stroke-linecap="round"/><path d="${smooth(pts, false, 0.6)}" stroke="${BONE}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${smooth(pts, false, 0.6)}" stroke="#8a7a5c" stroke-width="${w * 0.35}" fill="none" stroke-linecap="round" transform="translate(${f1(w * 0.25)} 0)"/>`;
raw(tine([[476, 132], [462, 96], [442, 70], [420, 40]], 6) + tine([[452, 82], [430, 84], [412, 76]], 3.5) + tine([[440, 66], [444, 40], [438, 18]], 3.2) + tine([[426, 46], [410, 34], [400, 16]], 2.6));
raw(tine([[504, 136], [528, 104], [556, 80], [584, 48]], 6) + tine([[532, 100], [556, 104], [574, 96]], 3.5) + tine([[558, 78], [560, 50], [570, 28]], 3.2) + tine([[578, 56], [600, 46], [612, 30]], 2.6));
// the skull: long, bone pale, its sockets burning
raw(cel(jaw, { Z: 2, fill: mix(BONE, '#5a4a3a', 0.35), band: 2.4, inkW: 1.4, heavy: 2.2 }));
raw(cel(skull, { Z: 2, fill: BONE, band: 3.4, tex: 'url(#mottle)', texOp: 0.6, inkW: 1.5, heavy: 2.6 }));
raw(`<path d="${K.P(skull)}" fill="${lin(400, 0, 524, 0, [[0, '#ff9a50', 0.25], [0.5, '#ff9a50', 0], [1, '#3a3050', 0.35]])}"/>`);
raw(line([444, 176], [500, 150], 1, INK, 0.6) + line([430, 214], [492, 190], 0.9, INK, 0.5) + `<path d="M470 140 C480 150 482 162 476 170" stroke="${INK}" stroke-width="1" fill="none" opacity="0.6"/>`);
for (const [x, y, rx, ry] of [[474, 178, 11, 8], [506, 168, 6, 7]]) raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#120a08" stroke="${INK}" stroke-width="1.2"/>` + glow(x, y, rx * 3, ry * 3, '#ff5a2a', 0.6) + `<ellipse cx="${x - 1}" cy="${y + 1}" rx="${rx * 0.35}" ry="${ry * 0.3}" fill="#ffd27a"/>`);
raw(`<path d="M414 252 L420 246 L422 256 Z" fill="#120a08"/>`);
for (let i = 0; i < 7; i++) { const t = i / 6, x = 408 + t * 64, y = 274 - t * 30; raw(`<path d="M${f1(x)} ${f1(y)} L${f1(x + 3)} ${f1(y + 9)} L${f1(x + 7)} ${f1(y - 2)} Z" fill="#ece2c8" stroke="${INK}" stroke-width="0.7"/>`); }
for (let i = 0; i < 6; i++) { const t = i / 5, x = 414 + t * 56, y = 284 - t * 26; raw(`<path d="M${f1(x)} ${f1(y)} L${f1(x + 3)} ${f1(y - 8)} L${f1(x + 6)} ${f1(y - 1)} Z" fill="#ece2c8" stroke="${INK}" stroke-width="0.7"/>`); }
// ---- the sign above its head: what it will do, drawn in light (the number is set with the title)
const IX = 360, IY = 50;
raw(glow(IX, IY, 70, 50, SIGN, 0.45));
raw(`<circle cx="${IX}" cy="${IY}" r="27" fill="#2a1a10" stroke="${SIGN}" stroke-width="3"/><circle cx="${IX}" cy="${IY}" r="22" fill="none" stroke="#8a5a2a" stroke-width="1"/>`);
for (let i = 0; i < 3; i++) raw(`<path d="M${IX - 13 + i * 9} ${IY + 14} C${IX - 10 + i * 9} ${IY + 2} ${IX - 6 + i * 9} ${IY - 8} ${IX - 2 + i * 9} ${IY - 16}" stroke="${SIGN}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
// a thread of light from the sign down to the raised claw: this is the blow it means
raw(`<path d="M${IX - 20} ${IY + 18} C330 66 300 60 280 66" stroke="${SIGN}" stroke-width="1.4" fill="none" stroke-dasharray="3 5" opacity="0.8"/>`);

// ---- the party, holding its ground; their hand of cards burning in the air before them
const party = [['elementalist', 44, 408, 112], ['hexweaver', 232, 414, 104], ['duelist', 168, 424, 122], ['bulwark', 100, 438, 136]];
for (const [k, x, foot, h] of party) raw(castShadow(x, foot, h, h * 0.3, -0.25, 0.08, 0.6));
for (const [k, x, foot, h] of party) raw(hero(k, x, foot, h, { lx: 1, ly: -0.6, rim: '#ffd0a0', rimW: 2.6, fill: '#120d0c' }));
raw(card(96, 244, 50, -14, 'shield', { glow: '#ffd27a', ground: '#4a4a52', gem: '#4a7ac8' }));
raw(card(150, 228, 54, 0, 'blade', { glow: '#ffd27a', ground: '#4a3a30' }));
raw(card(206, 246, 50, 14, 'flame', { glow: '#ffb050', ground: '#3a2418' }));
raw(motes(40, 0, 120, 360, FLOOR, '#ffcf8a', 1.2, 0.7));
raw(motes(40, 300, 0, W, FLOOR, '#c8b0ff', 0.9, 0.35));

// ---- a band of dark along the foot for the title
raw(`<rect y="${H - 120}" width="${W}" height="120" fill="${lin(0, H - 120, 0, H, [[0, '#060403', 0], [0.6, '#060403', 0.75], [1, '#060403', 0.9]])}"/>`);
raw(vignette(0.7, 0.45));
K.write(process.argv[2]);
