// The crypt beneath the church (tutorial descent, data/crypt.json): THE UNDERCROFT CHAPEL (battle room
// `crypt_vault`, fights 3 and 4). Redrawn from the ground up (Cole, 2026-12-03: new concepts, sound architecture).
// The old chapel under the church's crossing: a broad hall crossed by three massive stone diaphragm arches, each a
// solid wall pierced by one wide segmental arch, standing on its own piers against the side walls; the wall over each
// arch runs up to the ceiling, and the ceiling between them is the church's floor seen from below: oak joists laid
// from one diaphragm to the next, boards across them. Everything visibly stands on something. At the back, the
// founders' altar in a round-headed apse, a tomb recess either side; the side walls plain ashlar with a candle niche
// and a memorial slab. The sexton's corner at the right (his cart, spade, cage, sacks, his candle ends), a votive
// candle rack at the left. Light: the altar and its candles, the rack, the sexton's candles; an ambient floor so the
// stone reads everywhere. Usage: node scenes/bg_crypt_vault.js [outDir]
'use strict';
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'crypt');
const W = 1480, H = 480, ROOM = 'crypt_vault';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 3211, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#1c1610' });
const { P, K, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G;
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, BONE, WAX, AMBER, RED, IRON, WOOD } = C;

// ---- the structure (metres): side walls at ±XW, the back wall at ZB, the ceiling (joists' underside) at CH; three
// diaphragm walls DT thick at DZ, each with an arch from pier to pier (piers PW wide), springing at SPR, rising RISE
const XW = 7.2, ZB = 18.0, CH = 4.7, JD = 0.26, DT = 1.0, PW = 0.95, SPR = 2.2, RISE = 1.9;   // crowned high, so through each arch the ceiling of the bay behind shows
const DZ = [4.6, 9.2, 13.8];
const AX = XW - PW, AR = (AX * AX + RISE * RISE) / (2 * RISE), AC = SPR + RISE - AR;   // the arch's circle
const AY = X => AC + Math.sqrt(Math.max(0, AR * AR - X * X));
const archPts = (n = 24) => { const o = [[-AX, 0]]; for (let k = 0; k <= n; k++) { const X = -AX + k / n * 2 * AX; o.push([X, AY(X)]); } o.push([AX, 0]); return o; };
const LTS = [[0, 1.6, ZB - 0.6, 1.2, 6.5], [-5.4, 1.1, 11.4, 0.9, 4.5], [6.2, 0.5, 11.4, 0.9, 4.5], [-XW + 0.2, 1.4, 16.0, 0.5, 3.5], [XW - 0.2, 1.4, 16.0, 0.5, 3.5]];
LTS.forEach(([X, Y, Z, I, r]) => S.addLight(X, Y, Z, I, r));
const warm = (X, Y, Z) => Math.min(1, 0.17 + LTS.reduce((s, [x, y, z, I, r]) => { const d = Math.hypot(X - x, (Y - y) * 0.8, Z - z); return s + (d < r ? I * Math.pow(1 - d / r, 1.5) : 0); }, 0));
const shade = (col, X, Y, Z) => C.lit(col, warm(X, Y, Z), 0);
const STONE = mix(mix(LIME, LIMED, 0.35), '#6e7880', 0.28), OAK = '#5a4028';
// each plane further back a step darker (depth), so the diaphragms read as walls one behind another
const depth = (col, Z) => mix(col, MURK, Math.min(0.55, Math.max(0, (Z - 4.6) / 13.4) * 0.55));

// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the ceiling between the diaphragms, far to near: boards running across, oak joists from wall to wall... no:
// joists run along the hall (from one diaphragm to the next), the boards across them; seen from below
const ceilingBay = (z0, z1) => {
  const at = (s, t) => [-XW + s, CH + JD, z1 - t];
  raw(`<path d="${pp([at(0, 0), at(2 * XW, 0), at(2 * XW, z1 - z0), at(0, z1 - z0)])}" fill="${depth(C.lit(mix(OAK, '#2a1e12', 0.2), Math.max(0.42, warm(0, CH, (z0 + z1) / 2)), 0), z0)}"/>`);
  for (let t = 0.35; t < z1 - z0; t += 0.35) raw(C.pl([P(...at(0, t)), P(...at(2 * XW, t))], Math.max(0.5, K(z1 - t) * 0.006), INK, 0.55));   // the boards' joints
  // the joists: square oak beams under the boards, their sides lit on the side toward the hall's middle
  for (let X = -XW + 0.6; X <= XW - 0.5; X += 1.1) {
    const side = X < 0 ? 1 : -1, xa = X - 0.13, xb = X + 0.13;
    raw(`<path d="${pp([[xa, CH, z1], [xb, CH, z1], [xb, CH, z0], [xa, CH, z0]])}" fill="${depth(C.lit(OAK, Math.max(0.5, warm(X, CH, (z0 + z1) / 2)), 0), z0)}" stroke="${INK}" stroke-width="0.8"/>`);
    const xs = side > 0 ? xb : xa; raw(`<path d="${pp([[xs, CH, z1], [xs, CH + JD, z1], [xs, CH + JD, z0], [xs, CH, z0]])}" fill="${shade(mix(OAK, '#1a120a', 0.45), X, CH, (z0 + z1) / 2)}" stroke="${INK}" stroke-width="0.6"/>`);
    raw(C.pl([P(X - 0.06, CH, z1), P(X - 0.06, CH, z0)], 0.8, '#8a6a48', 0.35));
  }
};
// ---- the back wall: ashlar to the ceiling; the apse with the altar; a tomb recess either side; candle niches
{
  const at = (s, t) => [-XW + s, t, ZB];
  const apse = G.arch(-2.0, 2.0, 1.9, 'round', { n: 14 });
  const tombs = [[-6.2, -3.4], [3.4, 6.2]].map(([a, b]) => G.arch(a, b, 1.3, 'round', { n: 10 }));
  raw(G.holedWall(ZB, -XW, XW, 0, CH + JD, [apse, ...tombs], depth(shade(STONE, 0, 1.6, ZB), ZB), { ash: { scale: 0.62, vary: 0.2, mortar: 0.62, lost: 0, spall: 0.1 }, shadeH: 0.25, shadeOp: 0.25 }));
  // the apse: its back wall (a half-round seen flat), painted with a faded cross; its arch ring and soffit
  { const back = apse.map(([x, y]) => [x * 0.86, y * 0.97, ZB + 1.1]); raw(`<path d="${pp(back)}" fill="${shade(mix(STONE, '#4a3a2a', 0.3), 0, 1.6, ZB + 1)}" stroke="${INK}" stroke-width="1"/>`);
    raw(G.soffit(apse, ZB, ZB + 1.1, mix(shade(mix(LIMED, '#2a2218', 0.2), 0, 2.4, ZB), MURK, 0.25)));
    // the half-dome: shadow deepening toward the crown and round the curved sides
    { const sh = apse.map(([x, y]) => [x * 0.86, y * 0.97, ZB + 1.08]); raw(`<path d="${pp(sh)}" fill="#0a0705" opacity="0.28"/>`);
      const crown = apse.filter(([x, y]) => y > 1.9).map(([x, y]) => [x * 0.86, y * 0.97, ZB + 1.07]); raw(`<path d="${pp([...crown, ...crown.slice().reverse().map(([x, y, z]) => [x * 0.8, 1.9 + (y - 1.9) * 0.55, z])])}" fill="#0a0705" opacity="0.4"/>`);
      for (const sg of [-1, 1]) raw(`<path d="${pp([[sg * 1.72, 0, ZB + 1.07], [sg * 1.4, 0, ZB + 1.07], [sg * 1.4, 2.6, ZB + 1.07], [sg * 1.72, 2.2, ZB + 1.07]])}" fill="#0a0705" opacity="0.3"/>`);
      for (const sg of [-1, 1]) raw(C.pl([P(sg * 2.0, 0.1, ZB + 0.05), P(sg * 2.0, 1.85, ZB + 0.05)], 2, '#f0b860', 0.45)); }
    // its ring: dressed voussoirs like the tombs', a keystone
    { const r = 2.0, c = 1.9, N = 13; let ring = ''; const at = (a, rr) => P(Math.cos(a) * rr, c + Math.sin(a) * rr, ZB - 0.03); const col = shade(mix(LIME, '#c8bca0', 0.1), 0, 2.4, ZB);
      ring += `<path d="${p2([...Array.from({ length: 31 }, (_, k) => at(Math.PI - k / 30 * Math.PI, r)), ...Array.from({ length: 31 }, (_, k) => at(k / 30 * Math.PI, r + 0.3))])}" fill="${mix(col, INK, 0.6)}"/>`;
      for (let k = 0; k < N; k++) { const a0 = Math.PI - k / N * Math.PI, a1 = Math.PI - (k + 1) / N * Math.PI, d = k === 6 ? 0.38 : 0.3; ring += cel([at(a0 - 0.006, r), at(a1 + 0.006, r), at(a1 + 0.006, r + d), at(a0 - 0.006, r + d)], { Z: ZB, fill: tone(col, 0.08), band: 1 }); }
      raw(ring); }
    // two worn steps up into the apse
    for (const [y, z0, z1] of [[0.12, ZB - 0.55, ZB - 0.2], [0.24, ZB - 0.2, ZB + 0.3]]) { raw(cel([P(-2.1, y, z0), P(2.1, y, z0), P(2.1, y, z1), P(-2.1, y, z1)], { Z: z0, fill: shade(mix(STONE, '#d8c8a0', 0.1), 0, y, z0), band: 0.8 })); raw(cel([P(-2.1, y - 0.12, z0), P(2.1, y - 0.12, z0), P(2.1, y, z0), P(-2.1, y, z0)], { Z: z0, fill: mix(shade(STONE, 0, y, z0), MURK, 0.35), band: 0.8 })); }
    raw(C.pl([P(0, 1.3, ZB + 1.1), P(0, 3.1, ZB + 1.1)], K(ZB) * 0.07, mix(RED, '#5a4a3a', 0.4), 0.55) + C.pl([P(-0.6, 2.6, ZB + 1.1), P(0.6, 2.6, ZB + 1.1)], K(ZB) * 0.07, mix(RED, '#5a4a3a', 0.4), 0.55)); }
  // the tomb recesses: the founders lying on their chests
  raw(C.effigy(at, 0.9, 2.9, ZB, shade) + C.effigy(at, 2 * XW - 3.8, 2.9, ZB, shade));
  for (const X of [-2.7, 2.7]) { const o = G.arch(X - 0.3, X + 0.3, 1.5, 'round', { n: 6 }).map(([x, y]) => P(x, Math.max(1.1, y), ZB)); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>` + S.soot((s, t) => [X - 0.35 + s, t, ZB - 0.01], 0, 0.7, 1.5, 2.5, { op: 0.4 })); const c = P(X, 1.12, ZB - 0.1); raw(C.candle(c[0], c[1], K(ZB) * 0.16, K(ZB) * 0.03, { Z: ZB }) + glow(c[0], c[1] - 8, 70, 50, AMBER, 0.3)); }
}
ceilingBay(DZ[2] + DT, ZB);
// ---- the side walls, back to front: ashlar to the ceiling, a candle niche and a memorial slab in the far bay
for (const sg of [-1, 1]) {
  const X = sg * XW, at = (s, t) => [X, t, ZB - s];
  raw(ashlar(at, ZB - 1.0, CH + JD, shade(STONE, X, 1.4, 12), { scale: 0.62, vary: 0.2, mortar: 0.62 }) + hatch3(at, 0, ZB - 1.0, 0, CH + JD, sg < 0 ? 0.8 : -0.8, { op: 0.3, ragged: 0.2 }));
  { const cz = 16.0, o = G.arch(cz - 0.35, cz + 0.35, 1.55, 'round', { n: 6 }).map(([z, y]) => P(X, Math.max(1.2, y), z)); raw(`<path d="${p2(o)}" fill="#0e0a07" stroke="${INK}" stroke-width="1.2"/>`); const c = P(X - sg * 0.1, 1.21, cz); raw(C.candle(c[0], c[1], K(cz) * 0.14, K(cz) * 0.03, { Z: cz }) + glow(c[0], c[1] - 8, 80, 60, AMBER, 0.3) + S.soot((s, t) => [X - sg * 0.01, t, cz + 0.4 - s], 0, 0.8, 1.7, 2.5, { op: 0.4 })); }
  { const q = [P(X, 1.0, 14.9), P(X, 1.0, 15.2), P(X, 1.9, 15.2), P(X, 1.9, 14.9)].map(p => p); const L = (s, t) => [X, t, s]; const r = [P(...L(14.7, 1.0)), P(...L(15.5, 1.0)), P(...L(15.5, 1.9)), P(...L(14.7, 1.9))]; raw(cel(r, { Z: 15, fill: shade('#3a3632', X, 1.4, 15), band: 1.2 })); }
}
// the voussoir ring of a diaphragm's arch: equal stones fanning from the arch circle's centre, a taller keystone at
// the crown, a mortar backing so no gap shows through, drawn on the wall's face
const ringStones = (z, col) => {
  const D = 0.34, a0 = Math.asin(AX / AR), N = 15; let s = '';
  const at = (ang, r) => P(Math.sin(ang) * r, AC + Math.cos(ang) * r, z - 0.02);
  const band = []; for (let k = 0; k <= 30; k++) band.push(at(-a0 + k / 30 * 2 * a0, AR)); for (let k = 30; k >= 0; k--) band.push(at(-a0 + k / 30 * 2 * a0, AR + D));
  s += `<path d="${p2(band)}" fill="${mix(col, INK, 0.6)}"/>`;
  for (let k = 0; k < N; k++) { const u0 = -a0 + k / N * 2 * a0, u1 = -a0 + (k + 1) / N * 2 * a0, g = 0.004, key = k === (N - 1) / 2, d = key ? D * 1.25 : D;
    s += cel([at(u0 + g, AR), at(u1 - g, AR), at(u1 - g, AR + d), at(u0 + g, AR + d)], { Z: z, fill: tone(col, 0.1), band: 1, tex: 'url(#mottle)', texOp: 0.12 }); }
  s += C.pl(Array.from({ length: 31 }, (_, k) => at(-a0 + k / 30 * 2 * a0, AR + 0.02)), Math.max(1, K(z) * 0.014), '#f0e4c8', 0.35);
  return s;
};
// ---- the diaphragm walls, far to near: each a solid wall across the hall with its arch cut through, the arch's
// soffit (the underside, as thick as the wall), its voussoir ring, the piers' impost blocks; the ceiling bay in front
for (let i = DZ.length - 1; i >= 0; i--) {
  const z = DZ[i], op = archPts();
  if (i < DZ.length - 1) ceilingBay(z + DT, DZ[i + 1]);
  raw(G.holedWall(z, -XW, XW, 0, CH + JD, [op], depth(shade(mix(STONE, '#d0c4a8', 0.06), 0, 2.6, z), z), { ash: { scale: [0.7, 0.56, 0.46][i], vary: 0.2, mortar: 0.62, lost: 0, spall: 0.1 }, shadeH: 0.0, shadeOp: 0 }));
  // the soffit: the arch's underside, as deep as the wall is thick, lit from the candles below; its far edge a hard
  // dark line where it meets the plane behind, its voussoir joints running back through it
  { const cur = op.slice(1, -1), fr = cur.map(([x, y]) => P(x, y, z)), bk = cur.map(([x, y]) => P(x, y, z + DT)), col = depth(shade(mix(STONE, '#e0d4b8', 0.12), 0, SPR, z), z);
    raw(`<path d="${p2([...fr, ...bk.slice().reverse()])}" fill="${col}"/>`);
    for (let k = 1; k < cur.length - 1; k += 2) raw(C.pl([fr[k], bk[k]], 0.8, INK, 0.5));
    raw(C.pl(bk, Math.max(1.4, K(z) * 0.03), '#0a0705', 0.85));
    // the shadow the arch throws on what lies behind it, deepest under the crown
    const inner = cur.map(([x, y]) => P(x * 0.97, y - 0.28 - 0.12 * (y - SPR) / RISE, z + DT + 0.02));
    raw(`<path d="${p2([...bk, ...inner.slice().reverse()])}" fill="#0a0705" opacity="0.45"/>`); }
  raw(ringStones(z, depth(shade(mix(LIME, '#d8ccb0', 0.12), 0, SPR + RISE, z), z)));
  // the piers' inner faces (the arch's jambs, seen in depth) and an impost block where the arch springs
  for (const sg of [-1, 1]) { const x = sg * AX;
    raw(cel([P(x, 0, z), P(x, 0, z + DT), P(x, SPR, z + DT), P(x, SPR, z)], { Z: z, fill: depth(mix(shade(mix(STONE, '#2a2218', 0.35), x, 1, z), MURK, 0.25), z), band: 1 }) + hatch3((s, t) => [x, t, z + s], 0, DT, 0, SPR, 0.8, { op: 0.35 }));
    const capC = depth(mix(shade(mix(STONE, '#d0c4a8', 0.06), x, SPR, z), MURK, 0.08), z);
    raw(cel([P(sg * XW, SPR - 0.22, z - 0.06), P(x - sg * 0.1, SPR - 0.22, z - 0.06), P(x - sg * 0.1, SPR, z - 0.06), P(sg * XW, SPR, z - 0.06)], { Z: z, fill: capC, band: 1 }));   // the impost: across the whole pier face
    raw(cel([P(x - sg * 0.1, SPR - 0.22, z - 0.06), P(x - sg * 0.1, SPR - 0.22, z + 0.3), P(x - sg * 0.1, SPR, z + 0.3), P(x - sg * 0.1, SPR, z - 0.06)], { Z: z, fill: mix(capC, MURK, 0.3), band: 1 }));   // its return into the arch
    raw(C.pl([P(sg * XW, SPR - 0.22, z - 0.06), P(x - sg * 0.1, SPR - 0.22, z - 0.06)], 1, INK, 0.7));
    raw(cel([P(sg * XW, 0, z - 0.05), P(x - sg * 0.1, 0, z - 0.05), P(x - sg * 0.1, 0.25, z - 0.05), P(sg * XW, 0.25, z - 0.05)], { Z: z, fill: shade(mix(STONE, '#2a2218', 0.2), x, 0.1, z), band: 1 })); }
  // the joists' ends resting on the wall's top, a stone string course under them
  raw(C.pl([P(-XW, CH - 0.05, z - 0.02), P(XW, CH - 0.05, z - 0.02)], Math.max(1.4, K(z) * 0.05), shade(mix(LIME, '#e0d4b8', 0.1), 0, CH, z), 0.9) + C.pl([P(-XW, CH - 0.1, z - 0.02), P(XW, CH - 0.1, z - 0.02)], 1, INK, 0.6));
}
ceilingBay(1.0, DZ[0]);
// the side walls in front of the first arch, out of the candles' reach: in deep shadow
for (const sg of [-1, 1]) raw(`<path d="${pp([[sg * XW, 0, 1.0], [sg * XW, 0, DZ[0]], [sg * XW, CH + JD, DZ[0]], [sg * XW, CH + JD, 1.0]])}" fill="#0a0705" opacity="0.5"/>`);
// ---- the floor: flags, the founders' slabs before the altar, a drain, old wax; light pooled under the candles
{
  raw(G.flags(-XW, XW, 1.2, ZB, '#4a4238', { size: 0.95, cracks: 3, vary: 0.12, fog: (c, Z) => shade(c, 0, 0, Z) }));
  for (const [X, Z, k] of [[-1.3, 15.6, 'cross'], [0, 15.6, 'seal'], [1.3, 15.6, 'cross']]) raw(C.graveSlab(X, Z, 1.0, 1.9, k, shade));
  { const g = [P(2.8, 0.006, 12.0), P(3.4, 0.006, 12.0), P(3.4, 0.006, 12.6), P(2.8, 0.006, 12.6)]; raw(`<path d="${p2(g)}" fill="#0a0806" stroke="${INK}" stroke-width="1.4"/>`); for (let k = 1; k < 5; k++) raw(C.pl([P(2.8 + k * 0.12, 0.007, 12.0), P(2.8 + k * 0.12, 0.007, 12.6)], 2, IRON)); }
  raw(C.pool(0, ZB - 0.8, 3.4, AMBER, 0.1) + C.pool(-5.4, 11.4, 2.2, AMBER) + C.pool(6.2, 11.4, 2.2, AMBER));
  raw(S.occBand((s, t) => [-XW + s, 0, ZB - t], 2 * XW, 0.6, { op: 0.3, cross: true }));
}
raw(C.altar(0, ZB - 0.4, shade));
raw(C.veils(LTS, [[0.16, 1.6], [0.13, 1.1], [0.1, 0.75]]));

// ======================================================================== MID
layer('mid');
// the votive candle rack against the left wall; the sexton's corner against the right, his candle ends burning
const quiet = (c, X, Y, Z) => mix(shade(c, X, Y, Z), MURK, 0.3);
raw(C.rack(-6.0, 12.4, quiet));
raw(C.spade(7.05, 13.0, quiet) + C.sacks(6.8, 12.8, quiet) + C.cart(6.4, 12.2, quiet) + C.cage(6.9, 11.6, quiet));   // tucked behind the right-hand pier of the middle arch
{ const c = P(6.2, 0, 11.4), k = K(11.4); raw(glow(c[0], c[1] - k * 0.2, k * 1.0, k * 0.6, AMBER, 0.21)); for (const [dx, h] of [[-0.12, 0.16], [0.0, 0.24], [0.1, 0.12], [0.2, 0.19]]) { const q = P(6.2 + dx, 0, 11.4 + dx * 0.4); raw(C.candle(q[0], q[1], k * h, k * 0.035, { Z: 11.4 })); } }

// ======================================================================== FORE
layer('fore');
raw(G.edges('#0a0705', { l: 230, r: 230, t: 50, steps: [0.26, 0.28, 0.3, 0.36] }));
raw(C.cornerWeb(100, 0, 110, 1) + C.cornerWeb(W - 100, 0, 100, -1));
raw(C.hangLantern(W - 250, -10, 130, true));
C.write(OUT, ROOM);
