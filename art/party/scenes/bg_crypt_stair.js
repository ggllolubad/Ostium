// The crypt beneath the church (tutorial descent, data/crypt.json): THE STEPS DOWN (battle room `crypt_stair`, fights
// 1 and 2). Art brief 2026-12-03 (claude/ostium/art-crypt-brief.md).
// The foot of the stair down from the abbey church, opening into the old ossuary. Home ground, not a world: the order's
// own undercroft, worn and cared for, a little neglected; candles lit by someone recently. Nothing cursed or elemental.
// Space: a low hall under a barrel vault (its axis across the frame, transverse ribs coming toward us); the stair comes
// down along the left from the church above (upper left, off frame), the only cool light a thin shaft of daylight on
// its last steps; the back wall opens centre-right onto a barrel-vaulted passage receding into the dark; along the right
// wall and the back wall's right half, the ossuary: skulls and long bones set in neat courses in arched recesses by the
// monks (devotion, not horror). Floor: big worn flags, inscribed grave slabs with a cross or the abbey seal.
// Palette: warm candle amber on cool limestone grey-brown; the abbey's red only on a faded cloth. No world colours.
// Usage: node scenes/bg_crypt_stair.js [outDir]
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'crypt');
const W = 1480, H = 480, ROOM = 'crypt_stair';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 3101, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#1c1610' });
const { P, K, sc, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G;
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, BONE, WAX, AMBER, DAY, RED, IRON, WOOD } = C;

const ZB = 14.0, ZR = 9.0;                       // the back wall; the right wall's near end (it runs back along X = 8.2)
const XR = 8.2, XL = -8.6;
const vaultY = Z => 2.1 + 1.6 * Math.sin(Math.min(1, Math.max(0, (ZB - Z) / (ZB - 3.0))) * Math.PI * 0.62);
// the lights: candles in the niches and on the tree, the daylight on the stair foot
const LTS = [[-3.2, 1.6, 8.4, 1.0, 5.5], [1.2, 1.3, ZB - 0.2, 0.7, 4.5], [5.6, 1.2, ZB - 0.2, 0.6, 4], [7.9, 1.0, 11.2, 0.6, 4], [-1.2, 0.9, ZB - 0.2, 0.5, 3.5], [2.4, 1.4, 22, 0.35, 4]];
LTS.forEach(([X, Y, Z, I, r]) => S.addLight(X, Y, Z, I, r));
const warm = (X, Y, Z) => Math.min(1, LTS.reduce((s, [x, y, z, I, r]) => { const d = Math.hypot(X - x, (Y - y) * 0.8, Z - z); return s + (d < r ? I * Math.pow(1 - d / r, 1.6) : 0); }, 0));
const DAYF = [-5.4, 0.6, 8.8];                    // the daylight's foot on the stair
const cool = (X, Y, Z) => Math.max(0, 1 - Math.hypot(X - DAYF[0], (Y - DAYF[1]) * 0.6, (Z - DAYF[2]) * 0.8) / 3.2);
const shade = (col, X, Y, Z) => C.lit(col, warm(X, Y, Z), cool(X, Y, Z));

// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the passage beyond the back wall's opening: a barrel vault receding, rib after rib, one candle far down it
const OPX = [0.2, 4.6], OPY = 1.0;                 // springing low enough that the arch's crown (3.2 m) clears the vault where it meets the wall
{
  for (let Z = 30; Z > ZB + 0.3; Z -= 1.7) { const q = G.arch(OPX[0] - 0.2, OPX[1] + 0.2, OPY + 0.1, 'round', { n: 10 }).map(([x, y]) => P(x, y, Z)); const col = mix(LIMED, MURK, Math.min(0.9, (Z - ZB) / 18) + 0.15);
    raw(`<path d="${p2(q, false)}" fill="none" stroke="${INK}" stroke-width="${f1(Math.max(1.2, K(Z) * 0.16))}"/><path d="${p2(q, false)}" fill="none" stroke="${shade(col, 2.4, 2, Z)}" stroke-width="${f1(Math.max(0.6, K(Z) * 0.09))}"/>`); }
  // its floor and walls in the dark, a candle on a far ledge, its pool
  raw(`<path d="${pp([[OPX[0], 0, ZB], [OPX[1], 0, ZB], [OPX[1] - 0.2, 0, 30], [OPX[0] + 0.2, 0, 30]])}" fill="${mix(LIMED, MURK, 0.7)}"/>`);
  for (let Z = ZB + 1; Z < 30; Z += 1.3) raw(line([P(OPX[0] + 0.1, 0.002, Z), P(OPX[1] - 0.1, 0.002, Z)], 0.6, INK, 0.5));
  const c = P(2.4, 0.9, 22); raw(C.candle(c[0], c[1], K(22) * 0.18, K(22) * 0.035, { Z: 22 }) + glow(c[0], c[1] - 4, 70, 50, AMBER, 0.35) + glow(c[0], c[1] + 20, 110, 24, AMBER, 0.18));
}
// ---- the back wall: limestone ashlar, the passage opening, two candle niches, the ossuary recesses on its right half
{
  const at = (s, t) => [-16 + s, t, ZB];
  const op = G.arch(OPX[0], OPX[1], OPY, 'round', { n: 12 });
  const OSS = [[5.6, 7.4, 1.2], [7.7, 9.5, 1.2], [5.6, 7.4, 0.15], [7.7, 9.5, 0.15]];
  const holes = [op, ...OSS.map(([a, b, y]) => G.arch(a, b, y + 0.8, 'round', { n: 8 }).map(([x, yy]) => [x, Math.max(y, yy)]))];
  raw(G.holedWall(ZB, -16, 16, 0, 4.2, holes, shade(LIME, 1, 1.4, ZB), { ash: { scale: 0.7, vary: 0.22, mortar: 0.62 }, shadeH: 0.4, shadeOp: 0.35 }));
  raw(G.soffit(op, ZB, ZB + 0.6, shade(LIMED, 2.4, 2, ZB)) + G.ring(op, ZB - 0.03, 0.32, shade(mix(LIME, '#d8ccb0', 0.15), 2.4, 2, ZB), { v: 0.28 }));
  // the ossuary in the back wall's recesses: skulls in a row on a ledge over long bones laid in courses
  for (const [a, b, y] of OSS) { const o = G.arch(a, b, y + 0.8, 'round', { n: 8 }); raw(G.ring(o.map(([x, yy]) => [x, Math.max(y, yy)]), ZB - 0.03, 0.18, shade(LIMED, (a + b) / 2, y, ZB), { v: 0.2 }));
    raw(C.boneCourse((s, t) => [a + s, y + t, ZB + 0.35], b - a, 0.95, { shade, skulls: [0.62], dim: 0.4 })); }
  // candle niches: small round-headed recesses with stubs burning in them, soot above
  for (const [X, Y] of [[-1.2, 0.95], [-6.6, 1.3], [11.2, 1.0]]) { const o = G.arch(X - 0.35, X + 0.35, Y + 0.45, 'round', { n: 6 }).map(([x, y]) => P(x, Math.max(Y, y), ZB)); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>`);
    raw(S.soot((s, t) => [X - 0.4 + s, t, ZB - 0.01], 0, 0.8, Y + 0.6, Y + 1.6, { op: 0.45 }));
    const c = P(X, Y, ZB - 0.15); for (let i = 0; i < 2; i++) raw(C.candle(c[0] - 5 + i * 10, c[1], K(ZB) * (0.12 + i * 0.07), K(ZB) * 0.03, { Z: ZB }));
    raw(glow(c[0], c[1] - 10, 90, 70, AMBER, 0.32)); }
  raw(hatch3(at, 0, 32, 2.8, 4.2, 0.7, { op: 0.4, ragged: 0.3 }) + hatch3(at, 0, 32, 3.4, 4.2, -0.8, { op: 0.35, ragged: 0.3 }));
}
// ---- the right wall: running from the back wall toward us at X = 8.2, three tiers of ossuary recesses
{
  const at = (s, t) => [XR, t, ZB - s];
  raw(ashlar(at, ZB - ZR + 0.6, 4.0, shade(LIMED, XR, 1.4, 11.5), { scale: 0.7, vary: 0.2, mortar: 0.62 }));
  for (const z0 of [9.6, 11.6]) for (const t0 of [0.15, 1.25]) { const q = [P(XR, t0, z0), P(XR, t0, z0 + 1.6), P(XR, t0 + 0.9, z0 + 1.6), P(XR, t0 + 0.9, z0)]; raw(`<path d="${p2(q)}" fill="#0c0906" stroke="${INK}" stroke-width="1.4"/>`);
    raw(C.boneCourse((s, t) => [XR + 0.3, t0 + t, z0 + 1.6 - s], 1.6, 0.85, { shade, skulls: [0.6], side: true, dim: 0.4 })); }
  raw(hatch3(at, 0, ZB - ZR + 0.6, 0, 4, 0.8, { op: 0.3, ragged: 0.2 }));
  // a candle on the recess ledge near us, its warmth on the bones
  const c = P(7.95, 1.0, 11.2); raw(C.candle(c[0], c[1], K(11.2) * 0.16, K(11.2) * 0.035, { Z: 11.2 }) + glow(c[0], c[1] - 6, 110, 80, AMBER, 0.3));
}
// ---- the left wall and the stair: the flight comes down from the church (upper left, off frame) against the left wall,
// its substructure a solid block of masonry facing us, the treads worn hollow, the daylight on the last steps
const STEPS = 12, SX0 = -11.6, SX1 = -4.6, SZ0 = 8.0, SZ1 = 9.7, RISE = 0.22;
const stepX = i => SX0 + (SX1 - SX0) * i / STEPS, stepY = i => (STEPS - i) * RISE;
{
  // the left wall behind the stair (Z 10.7), dark
  raw(ashlar((s, t) => [-16 + s, t, SZ1 + 0.02], 12, 4.2, mix(shade(LIMED, -9, 1.5, SZ1), MURK, 0.35), { scale: 0.5, vary: 0.2, mortar: 0.65 }) + hatch3((s, t) => [-16 + s, t, SZ1 + 0.02], 0, 12, 0, 4.2, 0.7, { op: 0.5, ragged: 0.2 }) + hatch3((s, t) => [-16 + s, t, SZ1 + 0.02], 0, 12, 0, 4.2, -0.8, { op: 0.4, ragged: 0.2 }));
  // that wall's return: its end face turning back to the back wall, catching the candle-tree's light
  { const at = (s, t) => [-4.0, t, SZ1 + 0.02 + s]; raw(ashlar(at, ZB - SZ1 - 0.02, 4.2, shade(LIME, -4, 1.2, 11), { scale: 0.5, vary: 0.2, mortar: 0.62 }) + hatch3(at, 0, ZB - SZ1, 0, 4.2, 0.8, { op: 0.22, ragged: 0.2 }) + line([P(-4, 0, SZ1 + 0.02), P(-4, 4.2, SZ1 + 0.02)], 2, INK, 0.9)); }
  // the opening at the stair's head, up in the left wall: the church's daylight
  { const q = [P(-13.2, 2.6, SZ1), P(-11.2, 2.6, SZ1), P(-11.2, 4.6, SZ1), P(-13.2, 4.6, SZ1)]; raw(`<path d="${p2(q)}" fill="#a8b4b8"/>` + glow((q[0][0] + q[1][0]) / 2, q[0][1] - 20, 120, 80, DAY, 0.35)); }
  // treads and risers, far first; each tread a worn slab with a hollow trodden in its middle
  for (let i = 0; i < STEPS; i++) {
    const x0 = stepX(i), x1 = stepX(i + 1), y = stepY(i), yN = stepY(i + 1);
    const tread = [P(x0, y, SZ0), P(x1 + 0.02, y, SZ0), P(x1 + 0.02, y, SZ1), P(x0, y, SZ1)], riser = [P(x1, y, SZ0), P(x1, yN, SZ0), P(x1, yN, SZ1), P(x1, y, SZ1)];
    const lt = warm(x1, y, SZ0) * 0.6, cl = cool(x1, y, (SZ0 + SZ1) / 2);
    raw(cel(chip(tread, 0.3), { Z: SZ0, fill: C.lit(mix(LIME, '#d8ccb0', 0.18), lt, cl * 1.2), band: 1, tex: 'url(#mottle)', texOp: 0.4 }));
    if (y > 1.25) continue;   // above the eye the riser faces away
    raw(cel(riser, { Z: SZ0, fill: C.lit(LIMED, lt, cl), band: 1 }));
    // the trodden hollow and its lip catching the light
    const h0 = P(x0 + (x1 - x0) * 0.25, y, SZ0 + 0.5), h1 = P(x0 + (x1 - x0) * 0.75, y, SZ0 + 1.2); raw(`<ellipse cx="${f1((h0[0] + h1[0]) / 2)}" cy="${f1((h0[1] + h1[1]) / 2)}" rx="${f1(Math.abs(h1[0] - h0[0]) * 0.6)}" ry="${f1(Math.abs(h1[1] - h0[1]) * 0.4 + 1)}" fill="#000" opacity="0.18"/>`);
  }
  // the stair's substructure: a solid wall of coursed blocks under the flight, facing us (plane Z = 9.0)
  const sub = (s, t) => [SX0 - 1 + s, t, SZ0 - 0.01];
  const top = []; for (let i = 0; i <= STEPS; i++) { top.push(P(stepX(i), stepY(i), SZ0)); if (i < STEPS) top.push(P(stepX(i + 1), stepY(i), SZ0)); }
  const blk = [P(SX0 - 1, 0, SZ0), ...top, P(SX1, 0, SZ0)];
  const cid = S.id('stsub'); S.DEFS.push(`<clipPath id="${cid}"><path d="${p2(blk)}"/></clipPath>`);
  raw(`<path d="${p2(blk)}" fill="${mix(LIMED, MURK, 0.3)}"/>` + `<g clip-path="url(#${cid})">` + ashlar(sub, SX1 - SX0 + 1, 3.2, mix(shade(LIME, -7.5, 0.8, SZ0), '#d8ccb0', 0.1), { scale: 0.42, vary: 0.2, mortar: 0.6 }) + hatch3(sub, 0, SX1 - SX0 + 1, 0, 3.2, 0.7, { op: 0.28, ragged: 0.2, keep: (s, t) => s < 5.5 || t > 1.2 }) + '</g>');
  raw(`<path d="${p2(blk)}" fill="none" stroke="${INK}" stroke-width="2.6"/>` + line(top.map(([x, y]) => [x, y + 2]), 1.4, '#e8dcc0', 0.45));
  // the daylight: a thin cool shaft from the opening down onto the last steps, three nested steps, dust turning in it
  const top0 = P(-12.2, 3.6, SZ1 - 0.3), foot = P(DAYF[0], DAYF[1] - 0.1, DAYF[2]);
  const wT = K(SZ1) * 0.75, wF = K(DAYF[2]) * 1.05;
  raw(G.shaft(top0[0] - wT / 2, top0[1], wT, foot[1] - top0[1], (foot[0] - top0[0]) / (foot[1] - top0[1]), DAY, { op: 0.32, fill: 0.14, spread: (wF - wT) / 2, gap: 3 }));
  raw(G.shaft(top0[0] - wT * 0.2, top0[1], wT * 0.4, foot[1] - top0[1], (foot[0] - top0[0]) / (foot[1] - top0[1]), '#eef4f6', { op: 0.26, fill: 0.12, spread: 4, gap: 2.5 }));
  let m = ''; for (let k = 0; k < 70; k++) { const u = R(), x = top0[0] + (foot[0] - top0[0]) * u + (R() - 0.5) * (wT + (wF - wT) * u), y = top0[1] + (foot[1] - top0[1]) * u; m += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.4 + R() * 0.9)}" fill="#eef2f0" opacity="${f1(0.25 + R() * 0.5)}"/>`; } raw(m);
  raw(glow(foot[0], foot[1] - 10, 150, 60, DAY, 0.22));
}
// ---- the vault overhead: a segmental barrel vault running back over the hall (axis into the frame), its courses
// converging on the passage; transverse ribs arch across it toward us, the nearest cut by the frame's top
const ARC = X => 2.25 + 1.45 * Math.cos(Math.min(1, Math.abs(X) / 10.5) * Math.PI / 2.4);
{
  const atV = (s, t) => { const X = -11 + s; return [X, ARC(X), ZB - t]; };
  raw(ashlar(atV, 22, ZB - 3.2, shade(LIMED, 0, 3.4, 9), { scale: 0.85, vary: 0.25, mortar: 0.66, courses: [0.5, 0.35, 0.45, 0.3, 0.55] }));
  for (let k = 0; k < 3; k++) raw(hatch3(atV, 0, 22, 0, ZB - 3.2, [0.8, -0.8, 0.25][k], { op: 0.36, ragged: 0.3, keep: (s, t) => warm(-11 + s, 3, ZB - t) < 0.22 + k * 0.1 }));
  for (const Z of [12.6, 10.2, 7.8, 5.4]) {
    const pts = []; for (let X = -11; X <= 11.01; X += 0.5) pts.push(P(X, ARC(X) - 0.02, Z));
    const lo = pts.map(([x, y]) => [x, y + K(Z) * 0.32]);
    const col = shade(mix(LIME, '#cfc2a4', 0.08), 0, 3.4, Z);
    raw(`<path d="${p2([...pts, ...lo.reverse()])}" fill="${col}" stroke="${INK}" stroke-width="${f1(Math.max(1.2, K(Z) * 0.025))}"/>`);
    // voussoir joints across the rib, its soffit darker on the side away from the light
    for (let i = 1; i < pts.length - 1; i += 2) raw(line([pts[i], [pts[i][0], pts[i][1] + K(Z) * 0.32]], Math.max(0.6, K(Z) * 0.01), INK, 0.7));
    raw(`<path d="${p2([...pts.map(([x, y]) => [x, y + K(Z) * 0.24]), ...pts.map(([x, y]) => [x, y + K(Z) * 0.32]).reverse()])}" fill="${mix(col, MURK, 0.55)}"/>`);
    raw(line(pts.map(([x, y]) => [x, y + 1.5]), Math.max(0.8, K(Z) * 0.012), '#d8ccb0', 0.4));
  }
}
// ---- the floor: big worn flags, dust in the joints, inscribed grave slabs, the candle pools on the stone
{
  raw(G.flags(-14, 14, 3.2, ZB, '#4a4238', { size: 1.0, cracks: 10, vary: 0.18, fog: (c, Z) => shade(c, 0, 0, Z) }));
  for (const [X, Z, k] of [[-1.4, 9.6, 'cross'], [2.6, 10.4, 'seal'], [-2.6, 12.2, 'text'], [5.0, 12.4, 'cross'], [0.6, 7.4, 'text']]) raw(C.graveSlab(X, Z, 0.8, 1.8, k, shade));
  // dust drifted into the joints and the corners, soft and pale
  for (let k = 0; k < 40; k++) { const X = -13 + R() * 26, Z = 4 + R() * 9.5, [x, y] = P(X, 0.003, Z), w = K(Z) * (0.2 + R() * 0.5); raw(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * 0.12)}" fill="#a89a80" opacity="${f1(0.05 + R() * 0.07)}"/>`); }
  // the warm pools round the candle-tree and the niches (stepped), and the cool one at the stair foot
  raw(C.pool(-3.2, 8.4, 2.6, AMBER) + C.pool(-1.2, ZB - 0.4, 1.4, AMBER) + C.pool(7.6, 11.0, 1.6, AMBER) + C.pool(-4.4, 9.7, 1.4, DAY, 0.07));
  raw(S.occBand((s, t) => [-14 + s, 0, ZB - t], 28, 0.8, { op: 0.35, cross: true }));
}
// ---- the dark: stepped veils from the frame's edges, cut back round the lights (never a gradient)
raw(C.veils(LTS.concat([[DAYF[0], DAYF[1], DAYF[2], 0.9, 4.0]]), [[0.22, 1.6], [0.2, 1.15], [0.18, 0.8], [0.14, 0.55]]));
raw(G.edges(MURK, { l: 160, r: 180, t: 120, steps: [0.18, 0.2, 0.22, 0.26] }));

// ======================================================================== MID: low things behind the fighters
layer('mid');
{
  // behind the foe side: a sarcophagus lid leaning against the right wall, its carved cross worn, a chip off its corner
  raw(C.lidLeaning(7.55, 10.4, shade));
  // a heap of long bones and skulls tumbled from a collapsed shelf at the right (where the Ossuary Grub lives)
  raw(C.boneHeap(8.0, 8.2, 1.8, 0.42, shade));   // (behind the fighters' band's right end, clear of the grub's own heap)
  // behind the hero side: an iron candle-tree of five candles, its pool on the flags
  raw(C.candleTree(-3.2, 8.4, shade));
  // broken pots: an urn on its side, a cracked bowl, shards
  raw(C.pot(-1.0, 7.6, 0.28, shade, { broken: true }) + C.pot(2.6, 7.9, 0.22, shade, { tipped: true }) + C.shards(-0.4, 7.4, shade));
}

// ======================================================================== FORE: framing at the edges, near-black
layer('fore');
{
  // left: the stair's stone balustrade end, a squat newel post, a rope hand-line running up from it out of frame
  raw(C.newel(0, 108, H, "#17120d"));
  raw(C.rope([[150, 236], [120, 170], [70, 110], [20, 66], [-10, 46]], 5, "#3a2c1e"));
  // right: a thick column base in silhouette, its torus moulding and plinth
  raw(C.columnBase(W - 118, W + 10, H, '#16110c'));
  // from the top: a short iron lantern on a chain (lit, small), a hanging rope with a knot
  raw(C.hangLantern(300, 0, 118, true) + C.hangRope(1150, 0, 140));
}
raw(BK.quiet ? '' : '');

C.write(OUT, ROOM);
