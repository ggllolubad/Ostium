// The crypt beneath the church (tutorial descent, data/crypt.json): THE CHARNEL GALLERY (battle room `crypt_stair`,
// fights 1 and 2). Redrawn from the ground up (Cole, 2026-12-03: new concepts, sound architecture).
// A long, low charnel gallery running straight away from us under the church: two thick side walls, a segmental
// barrel vault sprung from them, and a heavy transverse rib every bay, each rib carried down the wall by its own
// pilaster to the floor (so every arch visibly stands on something). Between the pilasters the walls are cut into
// loculi, three tiers of shelf-niches stacked with long bones and skulls. At the far end the gallery's end wall, and
// in it the arched door of the stair we came down by, its steps climbing away inside to a lit landing. The floor:
// worn flags and grave slabs down the middle. Light: candles in two wall niches, a candle stand, the stair's lamp at
// the top; ambient enough that the stone reads everywhere. Usage: node scenes/bg_crypt_stair.js [outDir]
'use strict';
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'crypt');
const W = 1480, H = 480, ROOM = 'crypt_stair';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 3111, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#1c1610' });
const { P, K, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
const PB = require('./polish_b')(S);   // the B pass: ground structure and light
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G;
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, BONE, WAX, AMBER, RED, IRON, WOOD } = C;

// ---- the structure (metres): side walls at X = ±XW, the end wall at ZB; the vault springs at SPR and rises RISE as
// a segment of one circle; ribs (and their pilasters) every bay
const XW = 6.4, ZB = 19.0, SPR = 2.3, RISE = 1.5, RIB = 0.5, PIL = 0.32;
const VR = (XW * XW + RISE * RISE) / (2 * RISE), VC = SPR + RISE - VR;      // the vault's circle: radius, centre height
const VY = X => VC + Math.sqrt(Math.max(0, VR * VR - X * X));               // the vault's height over X (SPR at the walls)
const BAYS = [3.4, 6.6, 9.8, 13.0, 16.2];                                    // the ribs' near faces
// the lights: two wall niches, the candle stand, the lamp up the stair; plus an ambient floor so nothing is black
const LTS = [[-XW + 0.2, 1.4, 11.4, 0.8, 4.2], [XW - 0.2, 1.4, 14.6, 0.7, 4], [-4.6, 0.4, 17.2, 0.7, 4], [0.0, 2.6, ZB + 3.2, 0.8, 5.5]];
LTS.forEach(([X, Y, Z, I, r]) => S.addLight(X, Y, Z, I, r));
const warm = (X, Y, Z) => Math.min(1, 0.17 + LTS.reduce((s, [x, y, z, I, r]) => { const d = Math.hypot(X - x, (Y - y) * 0.8, Z - z); return s + (d < r ? I * Math.pow(1 - d / r, 1.5) : 0); }, 0));
const shade = (col, X, Y, Z) => C.lit(col, warm(X, Y, Z), 0);
const STONE = mix(mix(LIME, LIMED, 0.35), '#6e7880', 0.28);   // limestone, a little cool; amber only where the candles reach

// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- beyond the end wall's door: the stair climbing away inside its own little barrel, a lamp at the landing
const DX = [-1.15, 1.15], DS = 1.7;                                          // the door's jambs and springing (crown 2.85)
{
  const stepY = i => 0.19 * i, stepZ = i => ZB + 0.6 + 0.3 * i, N = 11;
  // the stair tunnel's walls and vault, receding
  for (let Z = stepZ(N) + 0.4; Z > ZB + 0.3; Z -= 0.6) { const y0 = Math.max(0, stepY((Z - ZB - 0.6) / 0.3)); const q = G.arch(DX[0], DX[1], DS + y0, 'round', { n: 10 }).map(([x, y]) => P(x, y === 0 ? y0 : y, Z));
    raw(`<path d="${p2(q)}" fill="${shade(mix(LIMED, MURK, 0.2), 0, DS + y0, Z)}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.5"/>`); }
  // the landing at the top, lit by its lamp: a door ajar, warm
  { const Zt = stepZ(N) + 0.4, y0 = stepY(N); const q = G.arch(-0.6, 0.6, y0 + 1.5, 'round', { n: 8 }).map(([x, y]) => P(x, y === 0 ? y0 : y, Zt)); raw(`<path d="${p2(q)}" fill="#d8a860"/>` + glow(P(0, y0 + 1.2, Zt)[0], P(0, y0 + 1.2, Zt)[1], 120, 90, AMBER, 0.45)); }
  // the steps, top first: treads and risers, worn at their nosings
  for (let i = N - 1; i >= 0; i--) {
    const z0 = stepZ(i), z1 = stepZ(i + 1), y = stepY(i + 1), y0 = stepY(i), lt = warm(0, y, z0);
    raw(cel([P(DX[0] + 0.08, y0, z0), P(DX[1] - 0.08, y0, z0), P(DX[1] - 0.08, y, z0), P(DX[0] + 0.08, y, z0)], { Z: z0, fill: shade(mix(STONE, '#1a140e', 0.6), 0, y, z0), band: 0.6 }));
    raw(cel([P(DX[0] + 0.08, y, z0), P(DX[1] - 0.08, y, z0), P(DX[1] - 0.08, y, z1), P(DX[0] + 0.08, y, z1)], { Z: z0, fill: shade(mix(STONE, '#d8c8a0', 0.1), 0, y, z0), band: 0.6 }));
    raw(C.pl([P(DX[0] + 0.12, y, z0), P(DX[1] - 0.12, y, z0)], Math.max(0.8, K(z0) * 0.012), '#f0e2c0', 0.2 + lt * 0.4));
  }
}
// ---- the end wall: ashlar up into the vault's curve, the stair door in it with its arch ring, two loculi beside it
{
  const top = []; for (let X = XW; X >= -XW - 0.01; X -= 0.4) top.push([X, VY(X)]);
  const door = G.arch(DX[0], DX[1], DS, 'round', { n: 12 });
  const cid = 'endw';
  raw(`<clipPath id="${cid}"><path d="${pp([[-XW, 0, ZB], [XW, 0, ZB], ...top.map(([x, y]) => [x, y, ZB])])}"/></clipPath><g clip-path="url(#${cid})">` + G.holedWall(ZB, -XW, XW, 0, SPR + RISE, [door], shade(STONE, 0, 1.6, ZB), { ash: { scale: 0.6, vary: 0.2, mortar: 0.62, lost: 0, spall: 0.1 }, shadeH: 0.3, shadeOp: 0.3 }) + '</g>');
  raw(G.soffit(door, ZB, ZB + 0.6, shade(LIMED, 0, 2.4, ZB)) + G.ring(door, ZB - 0.03, 0.34, shade(mix(LIME, '#d8ccb0', 0.15), 0, 2.4, ZB), { v: 0.26 }));
  // the wall's own loculi either side of the door, and an inscription over it
  for (const [a, b] of [[-5.2, -3.0], [3.0, 5.2]]) for (const y of [0.3, 1.25]) { const q = [P(a, y, ZB), P(b, y, ZB), P(b, y + 0.75, ZB), P(a, y + 0.75, ZB)]; raw(`<path d="${p2(q)}" fill="#0c0906" stroke="${INK}" stroke-width="1.4"/>`); raw(C.boneCourse((s, t) => [a + s, y + t, ZB + 0.3], b - a, 0.72, { shade, skulls: [0.62], dim: 0.35 })); }
  { const q = [P(-1.4, 3.0, ZB), P(1.4, 3.0, ZB), P(1.4, 3.5, ZB), P(-1.4, 3.5, ZB)]; raw(cel(q, { Z: ZB, fill: shade('#4a443a', 0, 3.2, ZB), band: 1 })); for (let k = 0; k < 2; k++) { let u = -1.25; while (u < 1.2) { const l = 0.05 + R() * 0.09; if (R() > 0.2) raw(C.pl([P(u, 3.36 - k * 0.2, ZB), P(u + l, 3.36 - k * 0.2, ZB)], 1, '#9a907c', 0.5)); u += l + 0.04; } } }
}
// ---- the side walls between the end wall and us: ashlar to the springing; in each bay, three tiers of loculi
const side = (sg) => {
  const X = sg * XW, at = (s, t) => [X, t, ZB - s];
  raw(ashlar(at, ZB - 1.0, SPR, shade(STONE, X, 1.2, 10), { scale: 0.6, vary: 0.2, mortar: 0.62 }) + hatch3(at, 0, ZB - 1.0, 0, SPR, sg < 0 ? 0.8 : -0.8, { op: 0.28, ragged: 0.2 }));
  // the loculi: between each pair of pilasters, three tiers of shelf-niches with bones and a skull or two
  const bays = [[BAYS[4] + RIB + PIL, ZB - 0.3], ...BAYS.slice(1).map((z, i) => [BAYS[i] + RIB + PIL, z - PIL]).reverse()];
  for (const [z0, z1] of bays) for (const y of [0.15, 0.85, 1.55]) {
    const za = z0 + 0.25, zb = z1 - 0.25; if (zb - za < 0.6) continue;
    const X2 = sg * (XW + 0.4), zc = (za + zb) / 2;
    const q = [P(X, y, za), P(X, y, zb), P(X, y + 0.55, zb), P(X, y + 0.55, za)];
    raw(`<path d="${p2(q)}" fill="#0b0805"/>`);
    // inside the niche: its back face, the far jamb (the side we see into, catching a little light), its ceiling
    raw(`<path d="${p2([P(X2, y, za), P(X2, y, zb), P(X2, y + 0.55, zb), P(X2, y + 0.55, za)])}" fill="${mix(shade(STONE, X, y, zc), MURK, 0.7)}"/>`);
    raw(C.boneCourse((s, t) => [X2 - sg * 0.12, y + t, zb - s], zb - za, 0.5, { shade, skulls: [0.6], side: true, dim: 0.45 }));
    raw(`<path d="${p2([P(X, y, zb), P(X2, y, zb), P(X2, y + 0.55, zb), P(X, y + 0.55, zb)])}" fill="${mix(shade(STONE, X, y, zb), MURK, 0.3)}" stroke="${INK}" stroke-width="0.8"/>`);
    raw(`<path d="${p2([P(X, y + 0.55, za), P(X2, y + 0.55, za), P(X2, y + 0.55, zb), P(X, y + 0.55, zb)])}" fill="${mix(shade(STONE, X, y, zc), MURK, 0.55)}"/>`);
    raw(`<path d="${p2(q)}" fill="none" stroke="${INK}" stroke-width="1.4"/>`);
    raw(C.pl([P(X - sg * 0.02, y, za), P(X - sg * 0.02, y, zb)], Math.max(1, K((za + zb) / 2) * 0.03), shade('#5e564a', X, y, (za + zb) / 2), 0.9));   // the shelf's lip
  }
  // a candle niche in one bay of each wall
  const cz = sg < 0 ? 11.4 : 14.6; { const o = G.arch(cz - 0.35, cz + 0.35, 1.5, 'round', { n: 6 }).map(([z, y]) => P(X, Math.max(1.15, y), z)); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>`); const c = P(X - sg * 0.1, 1.16, cz); raw(C.candle(c[0], c[1], K(cz) * 0.14, K(cz) * 0.03, { Z: cz }) + glow(c[0], c[1] - 8, 90, 70, AMBER, 0.32) + S.soot((s, t) => [X - sg * 0.01, t, cz + 0.4 - s], 0, 0.8, 1.6, 2.3, { op: 0.4 })); }
};
side(-1); side(1);
for (const sg of [-1, 1]) raw(`<path d="${pp([[sg * XW, 0, 1.0], [sg * XW, 0, BAYS[1]], [sg * XW, SPR, BAYS[1]], [sg * XW, SPR, 1.0]])}" fill="#0a0705" opacity="0.3"/>`);   // the nearest bays, far from any candle
// ---- the vault between the ribs: a segmental barrel of coursed stone, its courses running along the gallery
const vaultBay = (z0, z1) => {
  // coursed stone, drawn stone by stone: courses run along the gallery (constant X bands round the arc), stones of
  // staggered length along Z, each its own tone, the mortar joints inked; lit a little from the candles below
  const NC = 16, xs = []; for (let k = 0; k <= NC; k++) xs.push(-XW + k / NC * 2 * XW);
  const Q = (X, Z) => P(X, VY(X) - 0.002, Z);
  for (let k = 0; k < NC; k++) {
    const xa = xs[k], xb = xs[k + 1], xm = (xa + xb) / 2;
    let z = z0 - (k % 2 ? 0.45 : 0);
    while (z < z1) { const za = Math.max(z0, z), zb = Math.min(z1, z + 0.85 + R() * 0.2); z = zb;
      if (zb - za < 0.05) continue;
      const base = mix(STONE, '#3a342c', 0.1 + R() * 0.2), col = C.lit(base, Math.max(0.38, warm(xm, VY(xm), (za + zb) / 2)), 0);
      raw(`<path d="${p2([Q(xa, za), Q(xb, za), Q(xb, zb), Q(xa, zb)])}" fill="${col}" stroke="${mix(col, INK, 0.6)}" stroke-width="${f1(Math.max(0.6, K((za + zb) / 2) * 0.012))}"/>`);
      if (R() < 0.35) raw(C.pl([Q(xa + (xb - xa) * 0.15, za + 0.05), Q(xb - (xb - xa) * 0.15, za + 0.05)], Math.max(0.5, K(za) * 0.008), '#f0e4c8', 0.3));   // a lit lip
    }
  }
  const at = (s2, t) => { const a2 = -XW + s2; return [a2, VY(a2) - 0.003, z1 - t]; };
  raw(hatch3(at, 0, 2 * XW, 0, z1 - z0, 0.75, { op: 0.16, ragged: 0.3 }));
};
{ const zs = [1.0, ...BAYS.map(z => z + RIB), ZB]; const near = [1.0, ...BAYS]; for (let i = zs.length - 2; i >= 0; i--) vaultBay(Math.max(zs[i], 1.0), i + 1 < near.length ? near[i + 1] : ZB); }
// ---- the ribs and their pilasters, far to near: each rib a heavy band under the vault, its ends coming down onto a
// pilaster that stands out from the wall down to its own plinth on the floor
for (let i = BAYS.length - 1; i >= 0; i--) {
  const z = BAYS[i], z1 = z + RIB, col = shade(mix(LIME, '#d8ccb0', 0.08), 0, SPR + RISE, z);
  for (const sg of [-1, 1]) {
    const x0 = sg * XW, x1 = sg * (XW - PIL);
    // the pilaster: its front face (toward us), its inner face (toward the gallery), its plinth, its impost block
    raw(cel([P(x1, 0, z), P(x0, 0, z), P(x0, SPR, z), P(x1, SPR, z)], { Z: z, fill: mix(shade(STONE, x1, 1, z), MURK, 0.22), band: 1.2, tex: 'url(#mottle)', texOp: 0.15 }));
    raw(cel([P(x1, 0, z), P(x1, 0, z1), P(x1, SPR, z1), P(x1, SPR, z)], { Z: z, fill: shade(mix(STONE, '#2a2218', 0.3), x1, 1, z), band: 1 }) + hatch3((s, t) => [x1, t, z + s], 0, RIB, 0, SPR, 0.8, { op: 0.35 }));
    for (let y = 0.35; y < SPR - 0.2; y += 0.35) raw(C.pl([P(x1, y, z), P(x0, y, z)], 0.8, INK, 0.45));
    raw(cel([P(x1 - sg * 0.08, SPR - 0.2, z - 0.06), P(x0, SPR - 0.2, z - 0.06), P(x0, SPR, z - 0.06), P(x1 - sg * 0.08, SPR, z - 0.06)], { Z: z, fill: shade(mix(LIME, '#e0d4b8', 0.1), x1, SPR, z), band: 1 }));
    raw(cel([P(x1 - sg * 0.06, 0, z - 0.05), P(x0, 0, z - 0.05), P(x0, 0.22, z - 0.05), P(x1 - sg * 0.06, 0.22, z - 0.05)], { Z: z, fill: shade(mix(STONE, '#2a2218', 0.2), x1, 0.1, z), band: 1 }));
  }
  // the rib: its front face (a band of voussoirs following the vault, RIB deep) and its soffit (underside)
  const N = 14, xs = []; for (let k = 0; k <= N; k++) xs.push(-(XW - PIL) + k / N * 2 * (XW - PIL));
  const lo = X => VY(X) - 0.26;
  raw(`<path d="${p2([...xs.map(X => P(X, lo(X), z)), ...xs.slice().reverse().map(X => P(X, lo(X), z1))])}" fill="${shade(mix(STONE, '#2a2218', 0.25), 0, SPR + RISE, z)}" stroke="${INK}" stroke-width="1"/>`);
  for (let k = 0; k < N; k++) { const a = xs[k], b = xs[k + 1]; raw(cel(chip([P(a, lo(a), z), P(b, lo(b), z), P(b, VY(b) + 0.02, z), P(a, VY(a) + 0.02, z)], 0.2), { Z: z, fill: tone(col, 0.14), band: 1, tex: 'url(#mottle)', texOp: 0.15 })); }
  raw(C.pl(xs.map(X => P(X, lo(X) + 0.03, z)), Math.max(1, K(z) * 0.018), '#f0e4c8', 0.35));
}
// ---- the floor: worn flags, a line of grave slabs down the middle, the light pooled round the candles
{
  raw(G.flags(-XW, XW, 1.2, ZB, '#4a4238', { size: 0.95, cracks: 3, vary: 0.12, fog: (c, Z) => shade(c, 0, 0, Z) }));
  for (const [Z, k] of [[10.5, 'cross'], [12.8, 'text'], [15.1, 'seal'], [17.3, 'cross']]) raw(C.graveSlab(0, Z, 1.1, 1.9, k, shade));
  raw(C.pool(-4.6, 17.2, 2.0, AMBER, 0.08) + C.pool(0, 9.0, 3.0, AMBER, 0.05) + C.pool(0, ZB + 0.2, 1.6, AMBER, 0.08));
  raw(S.occBand((s, t) => [-XW + s, 0, ZB - t], 2 * XW, 0.6, { op: 0.3, cross: true }));
}
raw(C.veils(LTS.map(([X, Y, Z, I, r]) => [X, Y, Z, I, r]), [[0.18, 1.6], [0.15, 1.1], [0.12, 0.75]]));

// ======================================================================== MID
// the B pass: the lantern light from the stair at the vault's end runs down the floor toward us
raw(PB.pool(0, 15, 2.6, 7, '#f0b870', 0.28) + PB.pool(0, 19, 1.6, 2, '#ffd8a0', 0.3));
layer('mid');
// a low cluster of candle ends on the flags beside the fallen bones, in the far bay (nothing tall in the fighters' band)
{ const c = P(-4.6, 0, 17.2), k = K(17.2); raw(glow(c[0], c[1] - k * 0.15, k * 0.9, k * 0.5, AMBER, 0.24)); for (const [dx, h] of [[-0.14, 0.12], [0.0, 0.2], [0.12, 0.1], [0.24, 0.16]]) { const q = P(-4.6 + dx, 0, 17.2 + dx * 0.3); raw(C.candle(q[0], q[1], k * h, k * 0.04, { Z: 17.2 })); } }
// against the left wall in the far bay: a coffin lid propped; at the right, a few bones fallen from a loculus
raw(C.lidLeaning(5.9, 17.8, (c, X, Y, Z) => mix(shade(c, X, Y, Z), MURK, 0.4)));   // in the far corner, behind the last pilaster, in shadow
raw(C.boneHeap(-5.3, 17.8, 0.9, 0.24, shade));
raw(C.pot(4.9, 12.2, 0.22, shade) + C.shards(-4.8, 12.6, shade));

// ======================================================================== FORE
layer('fore');
// the nearest rib's pilasters at the frame's edges, in silhouette, and the rib itself across the top corners
{
  const z = 2.2, col = '#16110c';
  for (const sg of [-1, 1]) { const a = P(sg * XW, 0, z), b = P(sg * (XW - PIL - 0.2), SPR, z); raw(`<path d="${p2([[a[0], H + 10], [b[0], H + 10], [b[0], -10], [a[0], -10]])}" fill="${col}"/>`); raw(C.pl([[b[0], -10], [b[0], H + 10]], 2, '#3a3028', 0.6)); }
  raw(G.edges('#0a0705', { l: 190, r: 190, t: 60, steps: [0.22, 0.24, 0.28, 0.34] }));   // the near walls fade to near-black at the frame's edges, the corners darkest
}
raw(C.hangLantern(230, -10, 140, true));
C.write(OUT, ROOM);
