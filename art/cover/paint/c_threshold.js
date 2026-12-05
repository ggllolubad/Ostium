// Cover: The Threshold. A great church door in a dark wall stands ajar; through the gap a living world pours its light
// across the flags, and the party, small and black against it, walks into the beam with their shadows running back
// toward us. Usage: node art/cover/paint/c_threshold.js <out.svg>
'use strict';
const K = require('./kit')(311);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, ashlar, pointed, ring, motes, rays, vignette, hero, castShadow, glow, f1, INK } = K;

const CX = 315, SPR = 210, HW = 98, APEX = 58, FLOOR = 372;    // the doorway: centre, springing, half width, apex, sill
const GAP0 = 286, GAP1 = 352;                                   // the gap between the leaves
const LIGHT = '#ffe6b0', SUN = '#fff6dc';
const lightAt = (x, y) => Math.max(0, 1 - Math.hypot(x - (GAP0 + GAP1) / 2, (y - FLOOR) * 1.3) / 330);

// ---- the world beyond, seen through the gap: a gold evening sky, a sun low over green hills, a tree line
raw(`<rect width="${W}" height="${H}" fill="#0b0807"/>`);
raw(`<rect x="${CX - HW}" y="${APEX - 10}" width="${HW * 2}" height="${FLOOR - APEX + 10}" fill="${lin(0, APEX, 0, FLOOR, [[0, '#f6c878'], [0.55, '#ffeec8'], [1, '#fff8e4']])}"/>`);
for (let i = 0; i < 7; i++) { const y = APEX + 30 + i * 22 + R() * 8, x = CX - HW + R() * 60; raw(`<path d="M${f1(x)} ${f1(y)} C${f1(x + 40)} ${f1(y - 6)} ${f1(x + 110)} ${f1(y - 2)} ${f1(x + 150 + R() * 40)} ${f1(y + 2)}" stroke="#ffe8c0" stroke-width="${f1(2 + R() * 3)}" fill="none" stroke-linecap="round" opacity="0.7"/>`); }
raw(`<circle cx="${CX + 8}" cy="${FLOOR - 92}" r="26" fill="${SUN}"/>` + `<circle cx="${CX + 8}" cy="${FLOOR - 92}" r="70" fill="${rad(CX + 8, FLOOR - 92, 70, [[0, '#fffbe8', 0.9], [1, '#ffe6a8', 0]])}"/>`);
raw(fill([[CX - HW, FLOOR - 60], [CX - 40, FLOOR - 84], [CX + 10, FLOOR - 66], [CX + 60, FLOOR - 90], [CX + HW, FLOOR - 70], [CX + HW, FLOOR], [CX - HW, FLOOR]], '#b8b088', 0.8, true));
raw(fill([[CX - HW, FLOOR - 36], [CX - 30, FLOOR - 50], [CX + 30, FLOOR - 38], [CX + HW, FLOOR - 52], [CX + HW, FLOOR], [CX - HW, FLOOR]], '#8a9a62', 0.9, true));
for (let i = 0; i < 14; i++) { const x = CX - HW + i * 15 + R() * 8, h = 18 + R() * 20, y = FLOOR - 30 - R() * 8; raw(fill([[x - 7, y], [x - 4, y - h * 0.6], [x, y - h], [x + 4, y - h * 0.6], [x + 7, y]], '#5a6a42', 0.85, true)); }
// a far tower on the ridge, birds over the hills
raw(fill([[CX - 34, FLOOR - 74], [CX - 33, FLOOR - 118], [CX - 36, FLOOR - 118], [CX - 30, FLOOR - 136], [CX - 24, FLOOR - 118], [CX - 27, FLOOR - 118], [CX - 26, FLOOR - 74]], '#9a9478', 0.9));
for (let i = 0; i < 5; i++) { const x = CX - 20 + R() * 60, y = APEX + 80 + R() * 70, w = 3 + R() * 3; raw(`<path d="M${f1(x - w)} ${f1(y)} Q${f1(x - w / 2)} ${f1(y - w * 0.6)} ${f1(x)} ${f1(y)} Q${f1(x + w / 2)} ${f1(y - w * 0.6)} ${f1(x + w)} ${f1(y)}" stroke="#6a5a40" stroke-width="0.9" fill="none"/>`); }
raw(motes(30, CX - HW, APEX, CX + HW, FLOOR, '#fff8e0', 1.2, 0.9));

// ---- the wall: dark ashlar, lit only near the doorway
raw(`<clipPath id="wallC"><path clip-rule="evenodd" d="M0 0 L${W} 0 L${W} ${FLOOR} L0 ${FLOOR} Z ${K.P([[CX - HW - 46, FLOOR], ...pointed(CX, SPR, HW + 46, APEX - 46), [CX + HW + 46, FLOOR]])}"/></clipPath>`);
raw(`<g clip-path="url(#wallC)">` + ashlar(-20, 0, W + 20, FLOOR, (x, y, r) => mix(mix('#272019', '#1a1510', r * 0.7), '#c8955a', Math.pow(lightAt(x, y), 1.6) * 0.45)) + `</g>`);
// columns flanking the door, with shafts and capitals
for (const x of [CX - HW - 92, CX + HW + 70]) {
  raw(cel([[x, 30], [x + 22, 30], [x + 22, FLOOR], [x, FLOOR]], { Z: 3, fill: mix('#2e271f', '#c8955a', Math.pow(lightAt(x, 200), 1.5) * 0.4), band: 3, tex: 'url(#mottle)', texOp: 0.5 }));
  raw(cel([[x - 6, 24], [x + 28, 24], [x + 24, 40], [x - 2, 40]], { Z: 3, fill: '#5a4e40', band: 2 }));
  for (let y = 60; y < FLOOR; y += 46) raw(line([x + 1, y], [x + 21, y], 1, INK, 0.6));
}

// ---- the arch: three orders of voussoirs stepping in to the doorway, lit on their inner faces by the world
const orders = [[HW + 46, APEX - 46], [HW + 30, APEX - 30], [HW + 15, APEX - 15], [HW, APEX]];
for (let i = 0; i < 3; i++) {
  const o = pointed(CX, SPR, orders[i][0], orders[i][1]), n = pointed(CX, SPR, orders[i + 1][0], orders[i + 1][1]);
  raw(ring(o, n, 17 - i * 2, (x, y, k) => mix(mix(['#3e352b', '#383026', '#322a22'][i], '#1a140e', (k % 2) * 0.3), '#ffc878', 0.08 + i * 0.12)));
  // jamb shafts under each order
  const xo = CX - orders[i][0], xi = CX - orders[i + 1][0];
  for (const [a, b] of [[xo, xi], [2 * CX - xi, 2 * CX - xo]]) raw(cel([[a, SPR], [b, SPR], [b, FLOOR], [a, FLOOR]], { Z: 3, fill: mix(['#30281f', '#2c241c', '#282018'][i], '#ffc878', 0.06 + i * 0.12), band: 2, tex: 'url(#mottle)', texOp: 0.45 }));
}
// capitals at the springing
for (const x of [CX - HW - 46, CX + HW]) raw(cel([[x - 4, SPR - 8], [x + 50, SPR - 8], [x + 46, SPR + 6], [x, SPR + 6]], { Z: 3, fill: '#3e3428', band: 2 }));

// ---- the leaves: heavy oak, swung inward, their inner faces edge-on and lit by the world
const doorway = [[CX - HW, FLOOR], ...pointed(CX, SPR, HW, APEX), [CX + HW, FLOOR]];
raw(`<clipPath id="dwC"><path d="${K.P(doorway)}"/></clipPath><g clip-path="url(#dwC)">`);
for (const side of [-1, 1]) {
  // a leaf from the jamb to the gap, its top following the arch, foreshortened as it swings in
  const xj = side < 0 ? CX - HW : CX + HW, xg = side < 0 ? GAP0 : GAP1;
  const q = [[xj, FLOOR + 4], [xj, APEX - 10], [xg, APEX + 14], [xg, FLOOR - 8]];
  raw(cel(q, { Z: 3, fill: '#22180f', band: 4, tex: 'url(#mottle)', texOp: 0.6 }));
  for (let i = 1; i < 6; i++) { const x = xj + (xg - xj) * i / 6; raw(line([x, APEX], [x, FLOOR], 1.1, INK, 0.75)); }
  for (const t of [0.3, 0.72]) { const yj = APEX + (FLOOR - APEX) * t, yg = APEX + 14 + (FLOOR - 8 - APEX - 14) * t; raw(cel([[xj, yj], [xg, yg], [xg, yg + 9], [xj, yj + 11]], { Z: 3, fill: '#2a2826', band: 1.5 })); for (let k = 1; k < 6; k++) raw(`<circle cx="${f1(xj + (xg - xj) * k / 6)}" cy="${f1(yj + (yg - yj) * k / 6 + 5)}" r="1.6" fill="#6a6660" stroke="${INK}" stroke-width="0.6"/>`); }
  // the leaf's thick edge, blazing
  raw(line([xg, APEX + 14], [xg, FLOOR - 8], 3, LIGHT, 0.95));
  raw(`<path d="${K.P(q)}" fill="${lin(xg, 0, xj, 0, [[0, '#ffd890', 0.3], [0.2, '#ffd890', 0]])}"/>`);
}
raw(`</g>`);
raw(ink(doorway, 2.2, false));

// ---- the floor: flags in perspective toward the door, the beam laid across them
raw(`<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#1a1410"/>`);
const VP = [CX, FLOOR - 140];
for (let i = -12; i <= 12; i++) { const x = CX + i * 70; raw(line([CX + i * 9, FLOOR], [x * 1.0 + (x - VP[0]) * 0.9, H + 10], 1, INK, 0.7)); }
for (let k = 0, y = FLOOR + 6; y < H; k++, y += 8 + k * 7) raw(line([0, y], [W, y], 0.9, INK, 0.6));
// the beam on the floor
const beam = [[GAP0 - 4, FLOOR], [GAP1 + 4, FLOOR], [560, H], [90, H]];
raw(`<path d="${K.P(beam)}" fill="${lin(0, FLOOR, 0, H, [[0, '#ffe6b0', 0.85], [1, '#ffd48a', 0.35]])}"/>`);
raw(`<path d="${K.P(beam)}" fill="${lin(90, 0, 560, 0, [[0, '#000', 0.5], [0.22, '#000', 0], [0.78, '#000', 0], [1, '#000', 0.5]])}"/>`);
// the beam in the air: a wedge of haze and rays out of the gap
raw(`<path d="M${GAP0} ${APEX + 20} L${GAP1} ${APEX + 20} L600 ${H} L40 ${H} Z" fill="${lin(0, APEX, 0, H, [[0, '#fff0c8', 0.18], [1, '#fff0c8', 0.04]])}"/>`);
raw(rays((GAP0 + GAP1) / 2, FLOOR - 150, 0.75, 2.4, 22, 520, '#fff2cc', 0.1));
raw(motes(70, 70, 200, 560, H, '#fff2d0', 1.3, 0.75));

// ---- the party, walking into the light, shadows thrown back toward us
const party = [['bulwark', 232, 468, 118], ['elementalist', 292, 440, 98], ['duelist', 352, 450, 104], ['hexweaver', 412, 474, 108]];
for (const [k, x, foot, h] of party) raw(castShadow(x, foot, h, h * 0.36, (x - CX) * 0.004, 0.42, 0.85));
raw(K.glow(320, 400, 200, 90, '#ffe0a0', 0.35));
for (const [k, x, foot, h] of party) raw(hero(k, x, foot, h, { lx: (CX - x) * 0.01, ly: -1, rim: '#fff0c8', rimW: 2.2, }));

// ---- dark round the edges, the top kept clear for the title
raw(`<rect width="${W}" height="150" fill="${lin(0, 0, 0, 150, [[0, '#060403', 0.75], [1, '#060403', 0]])}"/>`);
raw(vignette(0.75, 0.62));
K.write(process.argv[2]);
