// The crypt beneath the church (tutorial descent, data/crypt.json): THE FOUNDERS' VAULT (battle room `crypt_vault`,
// fights 3 and 4). Art brief 2026-12-03 (claude/ostium/art-crypt-brief.md).
// Deeper: the burial vault of the abbey's founders, under the church's high altar. A square vault of groins on four
// short, fat Romanesque columns with cushion capitals. Centre back: a low stone altar with a faded red cloth, a plain
// iron cross and two tall candles (the brightest point of the room). In the walls three founders' tomb effigies in
// shallow arched recesses, stone abbots lying with hands folded, noses worn smooth. From the vault's centre hangs the
// bronze sanctuary lamp on three chains, unlit, its red glass cracked (the Votive Lamp is its twin). Floor: grave slabs
// in a pattern, a drain grate, a puddle of old wax. The sexton's corner at the right (his den): handcart, spade, a cage
// trap, sacks. Light: warm and low, the altar and the candle rack; the corners in deep shadow.
// Usage: node scenes/bg_crypt_vault.js [outDir]
'use strict';
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'crypt');
const W = 1480, H = 480, ROOM = 'crypt_vault';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 3201, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#1c1610' });
const { P, K, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G;
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, BONE, WAX, AMBER, RED, IRON, WOOD } = C;

const ZB = 18.5, XW = 9.0, SPR = 2.05, CAP = 2.45;          // back wall, side walls, the vault's springing, capitals' top
const XS = [-XW, -3.3, 3.3, XW], ZS = [1.2, 5.5, 10.6, 15.0, ZB];   // a front bay too, so the vault runs on over our heads to the frame's top
const LTS = [[4.6, 0.35, 9.0, 0.9, 5], [-0.8, 1.6, 17.9, 1.3, 7], [0.8, 1.6, 17.9, 1.3, 7], [-4.6, 1.0, 8.9, 0.9, 5], [-8.7, 1.3, 12.5, 0.5, 4], [-6.75, 0.9, ZB - 0.6, 0.55, 3.2], [6.75, 0.9, ZB - 0.6, 0.55, 3.2], [8.4, 0.9, 11.7, 0.5, 3]];
LTS.forEach(([X, Y, Z, I, r]) => S.addLight(X, Y, Z, I, r));
const warm = (X, Y, Z) => Math.min(1, LTS.reduce((s, [x, y, z, I, r]) => { const d = Math.hypot(X - x, (Y - y) * 0.8, Z - z); return s + (d < r ? I * Math.pow(1 - d / r, 1.6) : 0); }, 0));
const shade = (col, X, Y, Z) => C.lit(col, warm(X, Y, Z), 0);
const crownY = (xa, xb, za, zb) => CAP + Math.max(xb - xa, zb - za) / 2 * 0.42;

// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the vault: groin cells over every bay, each of its four webs a plane of its own, lighter near the altar
{
  for (let zi = ZS.length - 2; zi >= 0; zi--) for (let xi = 0; xi < XS.length - 1; xi++) {
    const xa = XS[xi], xb = XS[xi + 1], za = ZS[zi], zb = ZS[zi + 1], xm = (xa + xb) / 2, zm = (za + zb) / 2, top = crownY(xa, xb, za, zb);
    const cr = [xm, top, zm], cs = [[xa, CAP, za], [xb, CAP, za], [xb, CAP, zb], [xa, CAP, zb]];
    const tn = [0.2, 0.35, 0.1, 0.5];
    for (let k = 0; k < 4; k++) { const p0 = cs[k], p1 = cs[(k + 1) % 4], mid = [(p0[0] + p1[0]) / 2, CAP + (k % 2 ? zb - za : xb - xa) / 2 * 0.32, (p0[2] + p1[2]) / 2]; const poly = [p0, mid, p1, cr].map(p => P(...p));
      raw(cel(poly, { Z: zm, fill: C.lit(mix(LIME, '#0a0806', tn[k] * 0.6), Math.max(0.34, warm(xm, top, zm)), 0), band: 1, hi: false, tex: 'url(#mottle)', texOp: 0.35 }) + `<path d="${p2(poly)}" fill="${S.hatchA(zm)}" opacity="${f1(0.15 + tn[k] * 0.4)}"/>`);   // the webs: stone, a little candlelight reaching up even far from the lamps
      for (let j = 1; j < 5; j++) { const u = j / 5, A = p0.map((v, i) => v + (cr[i] - v) * u), B = p1.map((v, i) => v + (cr[i] - v) * u), M = [(A[0] + B[0]) / 2 + (mid[0] - (p0[0] + p1[0]) / 2) * (1 - u), (A[1] + B[1]) / 2 + (mid[1] - CAP) * (1 - u) * 0.9, (A[2] + B[2]) / 2 + (mid[2] - (p0[2] + p1[2]) / 2) * (1 - u)]; raw(line([P(...A), P(...M), P(...B)], 0.6, INK, 0.4)); } }
    for (const p of cs) raw(line([P(...p), P((p[0] + cr[0]) / 2, (CAP + top) / 2 + 0.2, (p[2] + cr[2]) / 2), P(...cr)], Math.max(0.8, K(zm) * 0.03), shade('#4a4236', xm, top, zm), 0.8));
  }
  // the central boss over the lamp, and its iron ring
  const bc = P(0, crownY(-3.3, 3.3, 10.6, 15.0), 12.8); raw(`<ellipse cx="${f1(bc[0])}" cy="${f1(bc[1])}" rx="${f1(K(12.8) * 0.28)}" ry="${f1(K(12.8) * 0.12)}" fill="${shade(LIME, 0, 3, 12.8)}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${f1(bc[0])}" cy="${f1(bc[1] + 3)}" rx="${f1(K(12.8) * 0.08)}" ry="${f1(K(12.8) * 0.04)}" fill="none" stroke="${INK}" stroke-width="2"/>`);
}
// ---- the back wall: ashlar, the altar's own recess and two founders' tombs, a candle niche each side of the altar
{
  const at = (s, t) => [-XW + s, t, ZB];
  raw(ashlar(at, 2 * XW, 4.2, shade(LIMED, 0, 1.5, ZB), { scale: 0.62, vary: 0.2, mortar: 0.62 }) + hatch3(at, 0, 2 * XW, 2.4, 4.2, 0.7, { op: 0.4, ragged: 0.3 }));
  // a shallow apse-like recess behind the altar, its arch picked out, a faded painted cross on its back
  const op = G.arch(-1.9, 1.9, 1.6, 'round', { n: 12 }); raw(`<path d="${pp(op.map(([x, y]) => [x, y, ZB]))}" fill="${shade(mix(LIMED, '#3a2a1e', 0.3), 0, 1.5, ZB)}" stroke="${INK}" stroke-width="1.6"/>` + G.ring(op, ZB - 0.03, 0.26, shade(mix(LIME, '#d8ccb0', 0.15), 0, 2, ZB), { v: 0.24 }));
  raw(C.pl([P(0, 1.0, ZB), P(0, 3.0, ZB)], K(ZB) * 0.06, mix(RED, '#5a4a3a', 0.45), 0.55) + C.pl([P(-0.6, 2.4, ZB), P(0.6, 2.4, ZB)], K(ZB) * 0.06, mix(RED, '#5a4a3a', 0.45), 0.55));
  raw(C.effigy(at, 0.5, 3.5, ZB, shade) + C.effigy(at, 2 * XW - 4.0, 3.5, ZB, shade));
  // a votive stub or two on the floor before each founder, lit by whoever comes down here
  for (const X of [-6.2, -7.4, 6.4, 7.2]) { const c = P(X, 0.0, ZB - 0.5); raw(C.candle(c[0], c[1], K(ZB) * (0.08 + R() * 0.06), K(ZB) * 0.028, { Z: ZB, gop: 0.35 })); }
  for (const X of [-2.8, 2.8]) { const o = G.arch(X - 0.3, X + 0.3, 1.4, 'round', { n: 6 }).map(([x, y]) => P(x, Math.max(1.0, y), ZB)); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>` + S.soot((s, t) => [X - 0.35 + s, t, ZB - 0.01], 0, 0.7, 1.4, 2.4, { op: 0.45 })); const c = P(X, 1.02, ZB - 0.1); raw(C.candle(c[0], c[1], K(ZB) * 0.16, K(ZB) * 0.03, { Z: ZB })); }
}
// ---- the side walls: the left with a candle niche and a memorial tablet, the right with the third founder's tomb
{
  const L = (s, t) => [-XW, t, ZB - s], Rw = (s, t) => [XW, t, ZB - s];
  raw(ashlar(L, ZB - 5.5, 4.0, shade(LIMED, -XW, 1.4, 12), { scale: 0.62, vary: 0.2, mortar: 0.62 }) + hatch3(L, 0, ZB - 5.5, 0, 4, 0.8, { op: 0.35, ragged: 0.2 }));
  raw(ashlar(Rw, ZB - 5.5, 4.0, shade(LIMED, XW, 1.4, 12), { scale: 0.62, vary: 0.2, mortar: 0.62 }) + hatch3(Rw, 0, ZB - 5.5, 0, 4, 0.8, { op: 0.5, ragged: 0.2 }) + hatch3(Rw, 0, ZB - 5.5, 0, 4, -0.7, { op: 0.35, ragged: 0.2 }));
  raw(C.effigy(Rw, 3.2, 3.6, 13.5, shade));
  { const c = P(8.5, 0, 11.7); raw(C.candle(c[0], c[1], K(11.7) * 0.1, K(11.7) * 0.03, { Z: 11.7, gop: 0.35 }) + glow(c[0], c[1] - 10, 80, 60, AMBER, 0.25)); }
  // left: a candle niche and a slate memorial tablet with worn lettering
  { const o = G.arch(5.6, 6.3, 1.65, 'round', { n: 6 }).map(([s, t]) => P(...L(s, Math.max(1.2, t)))); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>`); const c = P(-XW + 0.1, 1.22, ZB - 5.95); raw(C.candle(c[0], c[1], K(12.5) * 0.15, K(12.5) * 0.03, { Z: 12.5 }) + glow(c[0], c[1] - 8, 90, 70, AMBER, 0.3)); }
  { const q = [P(...L(8.4, 1.0)), P(...L(10.0, 1.0)), P(...L(10.0, 1.9)), P(...L(8.4, 1.9))]; raw(cel(q, { Z: 9.5, fill: shade('#3a3632', -XW, 1.4, 9.5), band: 1.5 })); for (let k = 0; k < 4; k++) { let u = 8.6; while (u < 9.8) { const l = 0.06 + R() * 0.1; if (R() > 0.2) raw(C.pl([P(...L(u, 1.7 - k * 0.18)), P(...L(u + l, 1.7 - k * 0.18))], 1.1, '#8a8070', 0.5)); u += l + 0.04; } } }
}
// ---- the piers and the transverse arches on them, far to near
for (const Z of [15.0, 10.6]) for (const X of [-3.3, 3.3]) raw(C.pier(X, Z, 0.55, SPR, shade(mix(LIME, '#2a2218', 0.15), X, 1, Z)));
for (const Z of [15.0, 10.6]) for (let xi = 0; xi < XS.length - 1; xi++) { const xa = XS[xi] + 0.6, xb = XS[xi + 1] - 0.6; raw(C.roundArch((s, t) => [s, t, Z - 0.3], xa, xb, CAP, 0.36, shade(LIMED, (xa + xb) / 2, 3, Z), Z)); }
// ---- the floor: slabs laid in a pattern (a border round the central bay, the founders' slabs in a row), drain, wax
{
  raw(G.flags(-XW, XW, 3.4, ZB, '#4a4238', { size: 0.9, cracks: 8, vary: 0.16, fog: (c, Z) => shade(c, 0, 0, Z) }));
  for (const [X, Z, k] of [[-1.3, 12.0, 'cross'], [0, 12.0, 'seal'], [1.3, 12.0, 'cross'], [-1.3, 14.2, 'text'], [1.3, 14.2, 'text']]) raw(C.graveSlab(X, Z, 1.0, 1.9, k, shade));
  // the border of darker stone round the central bay
  raw(`<path d="${pp([[-3.3, 0.005, 10.6], [3.3, 0.005, 10.6], [3.3, 0.005, 15.0], [-3.3, 0.005, 15.0]])}" fill="none" stroke="${shade('#2a241c', 0, 0, 12)}" stroke-width="${f1(K(12) * 0.12)}"/>`);
  // the drain grate: an iron grid in a square stone, the dark under it
  { const g = [P(2.6, 0.006, 8.6), P(3.2, 0.006, 8.6), P(3.2, 0.006, 9.2), P(2.6, 0.006, 9.2)]; raw(`<path d="${p2(g)}" fill="#0a0806" stroke="${INK}" stroke-width="1.4"/>`); for (let k = 1; k < 5; k++) raw(C.pl([P(2.6 + k * 0.12, 0.007, 8.6), P(2.6 + k * 0.12, 0.007, 9.2)], 2, IRON)); }
  // a puddle of old wax, pale and rippled, a stub sunk in it
  { const c = P(-2.0, 0.006, 9.6), k = K(9.6), pts = C.blob(c[0], c[1], k * 0.45, k * 0.08, 14, 0.35); raw(C.fillS(pts, mix(WAX, '#5a4a3a', 0.35)) + C.inkS(pts, 1, 0.6) + C.pl([[c[0] - k * 0.25, c[1]], [c[0] + k * 0.1, c[1] - k * 0.015]], 1.2, mix(WAX, '#fff4dc', 0.2), 0.6) + C.candle(c[0] + k * 0.12, c[1] - 1, k * 0.06, k * 0.02, { Z: 9.6, out: true })); }
  raw(C.pool(0, 17.2, 3.2, AMBER, 0.1) + C.pool(4.6, 9.0, 2.4, AMBER) + C.pool(-4.6, 8.9, 2.2, AMBER) + C.pool(-8.4, 12.5, 1.4, AMBER));
  raw(S.occBand((s, t) => [-XW + s, 0, ZB - t], 2 * XW, 0.7, { op: 0.35, cross: true }));
}
// ---- the altar: the brightest point
raw(C.altar(0, 17.2, shade));
// ---- the sanctuary lamp hanging from the boss, unlit
{ const top = P(0, crownY(-3.3, 3.3, 10.6, 15.0), 12.8), c = P(0, 2.55, 12.8); raw(C.lamp(c[0], c[1], K(12.8) * 0.3, top[1] + 4)); }
// ---- darkness: stepped veils, deep in the corners
raw(C.veils(LTS, [[0.22, 1.5], [0.2, 1.05], [0.18, 0.75], [0.14, 0.5]]));
raw(G.edges(MURK, { l: 200, r: 220, t: 110, steps: [0.2, 0.22, 0.24, 0.28] }));

// ======================================================================== MID: low things behind the fighters
layer('mid');
raw(C.rack(-4.6, 8.9, shade));
raw(C.coil(-1.2, 8.0, shade));
// the sexton's corner, his den: the handcart, the spade against the wall, a cage trap, a pile of sacks
raw(C.spade(8.4, 10.6, shade) + C.sacks(7.4, 9.6, shade) + C.cart(5.6, 9.4, shade) + C.cage(6.9, 8.3, shade));
// the sexton's own light on the floor by his cart: a cluster of candle ends stuck in their wax on a flag (lights the foes' side)
{ const c = P(4.6, 0, 9.0), k = K(9.0); raw(glow(c[0], c[1] - k * 0.2, k * 1.1, k * 0.7, AMBER, 0.4)); for (const [dx, h] of [[-0.12, 0.16], [0.0, 0.24], [0.1, 0.12], [0.2, 0.19]]) { const q = P(4.6 + dx, 0, 9.0 + dx * 0.4); raw(C.candle(q[0], q[1], k * h, k * 0.035, { Z: 9 })); } }

// ======================================================================== FORE
layer('fore');
raw(C.column(-10, 96, H, '#16110c') + C.column(W - 92, W + 10, H, '#16110c'));
raw(C.pl([[96, 150], [150, 150]], 6, INK) + C.pl([[96, 150], [150, 150]], 3, '#2a2420') + C.censer(146, 150, 120));
raw(C.pl([[W - 92, 120], [W - 140, 120]], 6, INK) + C.pl([[W - 92, 120], [W - 140, 120]], 3, '#2a2420') + C.censer(W - 136, 120, 104));
// cobwebs draped in the two upper corners, from the columns
raw(C.cornerWeb(96, 0, 120, 1) + C.cornerWeb(W - 92, 0, 110, -1));

C.write(OUT, ROOM);
