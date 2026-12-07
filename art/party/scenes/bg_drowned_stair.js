// World I, the Drowned Kingdom: THE SEA STAIR (room key `stair`), Living Ink, round 2 (group g1); reworked 2026-12-06.
// The processional stair from the cathedral's west door down through the drowned lower town to the harbour and the trench.
// The company stands on the top landing, two paces from where the stair drops away; behind the foes the stair falls through
// terraces of drowned houses to the harbour, where the masts of the royal fleet still stand, and past it the trench.
// Encounters: thralls shambling up from below (the fleet's sailors), eels and lampreys in the pools where the landing's flags
// have dropped, and the Grasping Deep reaching up through a breach at the landing's edge.
// Space: open exterior, vast, high above a descent. Light: diffuse daylight from the surface far above, brightest in a pale
// "window" at the upper left, shafts slanting down; the trench black below (lightest key of the world, cold blue).
// Courses: water (kelp, barnacles, verdigris, silt), void (a torn absence through a saint's statue on the newel and through
// a house in the lower town). Gold: none (no holy gold object here). No eyes.
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'I');
const W = 1480, H = 480, ROOM = 'stair';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 2311, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#18242a' });
const { P, K, sc, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, stain, smooth, chip, tone, ashlar } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G, I = G.I;
const AIR = '#4e6a6c', MURK = '#0e171b';
const fog = G.fogger(AIR, 8, 140, 0.82);
const EDGE = 8.5;                 // the landing's back edge (Z); the stair climbs away from it

layer('far');
// ---- the water column above: stepped bands, brightest at the top where the surface is; the surface "window" upper left
raw(`<rect width="${W}" height="${H}" fill="#22302f"/>`);
raw(G.sky([[0, '#64807e'], [0.25, '#56726f'], [0.45, '#48625f'], [0.62, '#3a5050'], [0.75, '#2c3e3e'], [1, '#1a2628']]));   // polish: a smooth gradient water column
{ // the window: nested ragged blobs of pale light, a net of caustic lines in it
  S.DEFS.push(`<radialGradient id="swin"><stop offset="0" stop-color="#dcece4" stop-opacity="0.85"/><stop offset="0.35" stop-color="#a8c4bc" stop-opacity="0.5"/><stop offset="1" stop-color="#7a9894" stop-opacity="0"/></radialGradient>`); raw(S.GLOW(`<ellipse cx="290" cy="-10" rx="380" ry="130" fill="url(#swin)"/>`));   // polish: the surface window as a soft glow
  let cn = ''; for (let i = 0; i < 70; i++) { const x = 60 + R() * 480, y = R() * 95, l = 14 + R() * 26, a = R() * 3; cn += `M${f1(x)} ${f1(y)} q${f1(Math.cos(a) * l * 0.5 + 4)} ${f1(Math.sin(a) * l * 0.2 - 3)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l * 0.35)} `; }
  raw(`<path d="${cn}" stroke="#e0ece4" stroke-width="0.8" fill="none" opacity="0.35"/>`);
}
for (const [x, w, len, op] of [[120, 70, 420, 0.24], [300, 110, 440, 0.26], [520, 60, 380, 0.2], [700, 90, 360, 0.16], [980, 50, 330, 0.12]]) raw(G.shaft(x, -5, w, len, 0.55, '#c8dcd4', { op, fill: 0.06, spread: 30 }));
// ---- rework (Cole, 2026-12-06: "the flooded stair environment needs a total rework"; it read as a flat street with no
// stair in it). Now the Sea Stair itself is the room: the company holds a landing partway up, and behind the foes the
// great processional stair climbs in two flights between saint-crowned balustrades to the parvis and the drowned
// cathedral's west front, which rises out of the frame. The lower town steps up the hill either side of the stair.
const SR = 0.17, ST = 0.34, SW = 3.4;                              // a step's rise and tread (m), the stair's half width
const FLIGHTS = [[EDGE, 0, 28], [EDGE + 28 * ST + 2.6, 28 * SR, 28]];   // [first riser Z, foot Y, steps]
const TOPZ = FLIGHTS[1][0] + 28 * ST, TOPY = 56 * SR, CATHZ = TOPZ + 9;
const stairY = Z => Z < EDGE ? 0 : Z < FLIGHTS[1][0] ? Math.min(28 * SR, Math.ceil((Z - EDGE) / ST) * SR) : Math.min(TOPY, 28 * SR + Math.ceil((Z - FLIGHTS[1][0]) / ST) * SR);
// ---- distance: the hill's upper town against the water's light, and the cathedral's west front at the stair's head
{
  // the upper town's ridge: roofs and gables in silhouette, a bell-tower, the light coming through behind
  const zR = 70, sil = [P(-140, 6, zR)]; let X = -140;
  while (X < 140) { const w = 3 + R() * 6, y0 = 10 + R() * 5 + Math.max(0, 12 - Math.abs(X) * 0.12); sil.push(P(X, y0, zR), P(X + w * 0.5, y0 + 2 + R() * 2.5, zR), P(X + w, y0, zR)); if (R() < 0.08) { sil.push(P(X + w, y0 + 9, zR), P(X + w + 2, y0 + 9, zR)); } X += w; }
  sil.push(P(140, 6, zR));
  raw(`<path d="${p2(sil)}" fill="${fog('#2e4040', zR)}" stroke="${fog(INK, zR, 0.9)}" stroke-width="0.6"/>`);
  raw(G.softBank(-10, W + 10, 190, 30, { col: AIR, op: 0.3, ph: 1, below: 30 }));
  // the cathedral's west front: a gabled nave front between two towers (the left one snapped), a deep portal of five
  // orders, a rose window gone dark, a row of kings in niches, all of it furred with weed and crusted white with salt
  const Z = CATHZ, y0 = TOPY, fc = (c, k = 1) => fog(c, Z, k);
  const front = [[-7, y0], [7, y0], [7, y0 + 18], [0, y0 + 26], [-7, y0 + 18]].map(([x, y]) => P(x, y, Z));
  raw(cel(front, { Z, fill: fc('#5a6a66'), tex: 'url(#mottle)', texOp: 0.45, band: 1.4 }) + ashlar((s, t) => [-7 + s, y0 + t, Z], 14, 18, fc('#5a6a66'), { scale: 1.4, rough: true, vary: 0.18, mortar: 0.5 }));
  for (const [x0, x1, top, broken] of [[-12.5, -7, y0 + 34, true], [7, 12.5, y0 + 44, false]]) {
    const tw = broken ? [[x0, y0], [x1, y0], [x1, top - 3], [x1 - 1.2, top + 1], [x1 - 2.6, top - 1.5], [x0 + 1.4, top + 2], [x0, top - 1]] : [[x0, y0], [x1, y0], [x1, top], [x0, top]];
    raw(cel(tw.map(([x, y]) => P(x, y, Z - 0.6)), { Z, fill: fc('#526260'), tex: 'url(#mottle)', texOp: 0.45, band: 1.4 }) + ashlar((s, t) => [x0 + s, y0 + t, Z - 0.6], x1 - x0, top - y0 - 2, fc('#526260'), { scale: 1.4, rough: true, vary: 0.18, mortar: 0.5 }));
    for (let k = 0; k < 3; k++) { const yy = y0 + 9 + k * 9, xm = (x0 + x1) / 2; if (yy + 5 > top - 1) break; raw(`<path d="${p2(G.arch(xm - 0.9, xm + 0.9, yy + 4, 'point', { n: 5 }).map(([x, y]) => P(x, y === 0 ? yy : y, Z - 0.62)))}" fill="${fc('#0c1416')}" stroke="${INK}" stroke-width="0.8"/>`); }
    // buttress lines and a string course
    for (const xx of [x0 + 0.3, x1 - 0.3]) raw(line([P(xx, y0, Z - 0.7), P(xx, top - 2, Z - 0.7)], Math.max(1, K(Z) * 0.25), fc('#3e4c4a'), 1));
  }
  // the portal: orders stepping in, the doors long gone, only dark water within; a faint cold light deep inside
  for (let k = 0; k < 5; k++) { const hw = 3.2 - k * 0.42, h = 9.5 - k * 0.6, z = Z - 0.2 + k * 0.25, q = G.arch(-hw, hw, h - hw * 0.6, 'point', { n: 8 }).map(([x, y]) => P(x, y === 0 ? y0 : y0 + y, z));
    raw(`<path d="${p2(q)}" fill="${k < 4 ? fc(['#4e5e5a', '#465654', '#3e4e4c', '#364644'][k]) : fc('#0a1214')}" stroke="${INK}" stroke-width="${f1(Math.max(0.6, K(Z) * 0.04))}"/>`); }
  raw(glow(...P(0, y0 + 2.5, Z + 1.5), K(Z) * 2.4, K(Z) * 3.2, '#9ec4bc', 0.18));
  // the rose: tracery spokes in a dark wheel, weed through it
  { const c = P(0, y0 + 15.5, Z - 0.05), r = K(Z) * 3.1; raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * 1.12)}" fill="${fc('#4a5a56')}" stroke="${INK}" stroke-width="1"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${fc('#0e181a')}" stroke="${INK}" stroke-width="0.9"/>`);
    let sp = ''; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; sp += `M${f1(c[0])} ${f1(c[1])} L${f1(c[0] + Math.cos(a) * r)} ${f1(c[1] + Math.sin(a) * r)} `; }
    raw(`<path d="${sp}" stroke="${fc('#4a5a56')}" stroke-width="${f1(Math.max(1, r * 0.07))}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * 0.55)}" fill="none" stroke="${fc('#4a5a56')}" stroke-width="${f1(Math.max(1, r * 0.06))}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * 0.16)}" fill="${fc('#4a5a56')}"/>`);
    raw(I.kelp(1.2, y0 + 13, Z - 0.1, 2.2, { w: 0.1, col: fc('#1e2a1c') })); }
  // the kings' gallery over the portal: eight crowned figures in niches, two fallen out (their heads lie on the landing)
  for (let k = 0; k < 8; k++) { const x = -5.6 + k * 1.6; if (k === 2 || k === 6) { raw(`<path d="${p2(G.arch(x - 0.55, x + 0.55, y0 + 12.2, 'round', { n: 5 }).map(([a, b]) => P(a, b === 0 ? y0 + 10.6 : b, Z - 0.05)))}" fill="${fc('#0e181a')}"/>`); continue; }
    raw(`<path d="${p2(G.arch(x - 0.55, x + 0.55, y0 + 12.2, 'round', { n: 5 }).map(([a, b]) => P(a, b === 0 ? y0 + 10.6 : b, Z - 0.05)))}" fill="${fc('#1a2426')}"/>` + cel([[x - 0.35, y0 + 10.6], [x + 0.35, y0 + 10.6], [x + 0.28, y0 + 11.9], [x + 0.2, y0 + 12.2], [x, y0 + 12.5], [x - 0.2, y0 + 12.2], [x - 0.28, y0 + 11.9]].map(([a, b]) => P(a, b, Z - 0.08)), { Z, fill: fc('#6a7a74'), band: 0.8, inkW: 0.5 })); }
  // salt crust along the ledges and weed streaming up from them
  for (const yy of [y0 + 10.4, y0 + 18]) raw(line([P(-7, yy, Z - 0.1), P(7, yy, Z - 0.1)], Math.max(1, K(Z) * 0.18), fc('#c4ccc0'), 0.7));
  for (let k = 0; k < 9; k++) raw(I.kelp(-6.5 + R() * 13, y0 + 10.4 + (R() < 0.5 ? 0 : 7.6), Z - 0.12, 0.8 + R() * 1.6, { w: 0.06, col: fc('#1e2a1c') }));
  // the parvis before it: flags, two drowned lamp standards, the light from the surface falling on it
  raw(G.flags(-14, 14, TOPZ, CATHZ - 0.2, fc('#5e6e6a'), { size: 1.2, long: 1.3, heave: 0.2, cracks: 8, vary: 0.2, Y: TOPY }));
}
// ---- middle (Z 14-75), polish round (Cole): the lower town as real houses on four terraces falling away to the harbour.
// Every house is a solid (walls, an optional jettied upper storey, a pitched roof sitting on its walls, a chimney), each
// its own: gable to the street or eaves to the street, limewash, stone, tarred boards or timber frame; doors, shuttered
// windows (one hanging), shop signs on brackets, salt crust on the ridges, slipped slates, weed and barnacles; drowned
// laundry lines between upper windows with the washing streaming upward in the water; stairs between the terraces;
// wrecked boats lodged on roofs and capsized in the street.
{
  const fogA = G.fogger(AIR, 14, 75, 0.75), fogM = (c, Z, k = 1) => fogA(mix(c, '#142022', Math.max(0, 0.38 - (Z - 14) * 0.012)), Z, k);   // near houses darker, far ones lift into the water's light
  const TER = [[13, -1.6, 30], [22, 1.2, 38], [32, 4.8, 48], [44, 8.6, 62]];   // [front Z, ground Y, half-width X]: the town climbs the hill beside the stair (rework)
  const WALLS = [['#7e8c88', 'lime'], ['#58625f', 'stone'], ['#2e3634', 'tar'], ['#9a9e94', 'frame'], ['#6a7470', 'lime']];
  const SIGNS = ['fish', 'boot', 'cup', 'anchor', 'shears'];
  const UPPER = [];
  const win = (x, y, z, w, h, o2 = {}) => { const q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => P(a, b, z)); let s = `<path d="${p2(q)}" fill="${fogM('#0c1416', z, 0.6)}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, K(z) * 0.03))}"/>`;
    if (o2.shut !== false) { const sh = R(); const lq = sh < 0.35 ? [[x - w * 0.5, y + 0.05], [x, y], [x, y + h], [x - w * 0.5, y + h - 0.05]] : sh < 0.6 ? [[x, y], [x + w * 0.5, y - 0.02], [x + w * 0.45, y + h * 0.9], [x, y + h]] : [[x - w * 0.42, y - 0.2], [x, y + 0.02], [x, y + h], [x - w * 0.42, y + h - 0.3]];
      s += cel(lq.map(([a, b]) => P(a, b, z - 0.02)), { Z: z, fill: fogM(['#3a4a46', '#4a3a2a', '#2e3e3a'][Math.floor(R() * 3)], z), band: 0.8, inkW: 0.5 });
      if (R() < 0.6) s += cel([[x + w, y], [x + w * 1.5, y + 0.03], [x + w * 1.5, y + h], [x + w, y + h]].map(([a, b]) => P(a, b, z - 0.02)), { Z: z, fill: fogM('#3a4a46', z), band: 0.8, inkW: 0.5 }); }
    if (R() < 0.4) s += I.kelp(x + w * 0.5, y, z - 0.05, 0.3 + R() * 0.6, { w: 0.03, col: fogM('#1e2a1c', z) });
    return s; };
  const sign = (x, y, z, kind) => { const a = P(x, y, z - 0.05), b = P(x - 0.7, y, z - 0.6), k = K(z); let s = line([a, b], Math.max(1, k * 0.05), INK, 1);
    const c = [b[0], b[1] + k * 0.22], r = k * 0.22; s += line([b, [c[0], c[1] - r]], 0.6, INK, 1);
    const shapes = { fish: [[c[0] - r, c[1]], [c[0] - r * 0.2, c[1] - r * 0.5], [c[0] + r * 0.6, c[1]], [c[0] + r, c[1] - r * 0.4], [c[0] + r, c[1] + r * 0.4], [c[0] + r * 0.6, c[1]], [c[0] - r * 0.2, c[1] + r * 0.5]], boot: [[c[0] - r * 0.4, c[1] - r], [c[0] + r * 0.1, c[1] - r], [c[0] + r * 0.1, c[1] + r * 0.3], [c[0] + r * 0.8, c[1] + r * 0.4], [c[0] + r * 0.8, c[1] + r * 0.8], [c[0] - r * 0.4, c[1] + r * 0.8]], cup: [[c[0] - r * 0.6, c[1] - r], [c[0] + r * 0.6, c[1] - r], [c[0] + r * 0.4, c[1] + r * 0.3], [c[0] + r * 0.1, c[1] + r * 0.4], [c[0] + r * 0.1, c[1] + r * 0.8], [c[0] - r * 0.4, c[1] + r * 0.8], [c[0] - r * 0.1, c[1] + r * 0.4], [c[0] - r * 0.4, c[1] + r * 0.3]], anchor: [[c[0] - r * 0.1, c[1] - r], [c[0] + r * 0.1, c[1] - r], [c[0] + r * 0.1, c[1] + r * 0.5], [c[0] + r * 0.7, c[1] + r * 0.1], [c[0] + r * 0.5, c[1] + r * 0.8], [c[0] - r * 0.5, c[1] + r * 0.8], [c[0] - r * 0.7, c[1] + r * 0.1], [c[0] - r * 0.1, c[1] + r * 0.5]], shears: [[c[0] - r * 0.8, c[1] - r * 0.6], [c[0] + r * 0.8, c[1] + r * 0.6], [c[0] + r * 0.5, c[1] + r * 0.8], [c[0], c[1] + r * 0.1], [c[0] - r * 0.5, c[1] + r * 0.8], [c[0] - r * 0.8, c[1] + r * 0.6], [c[0] + r * 0.8, c[1] - r * 0.6]] };
    return s + cel(shapes[kind], { Z: z, fill: fogM('#4e6a5e', z), band: 0.8, inkW: 0.6 }) + I.barnacles(c[0], c[1], r * 0.4, 3, z); };
  function townHouse(X0, w, Z0, d, base) {
    const st = 1 + Math.floor(R() * (base > -1.5 ? 1.8 : 2.6)), h1 = 2.5 + R() * 0.4, h = h1 * st + R() * 0.4, jetty = st >= 2 && R() < 0.55, gz = R() < 0.55, [wc, kind] = WALLS[Math.floor(R() * WALLS.length)];
    const roofC = ['#283034', '#34383a', '#3e4440', '#24302e'][Math.floor(R() * 4)], X1 = X0 + w, jz = jetty ? 0.4 : 0, zf = Z0 - jz, yT = base + h, rise = (gz ? w : d) / 2 * (0.65 + R() * 0.5), ov = 0.3;
    let s = '';
    const frontLower = () => { let o2 = ''; const z = Z0 - 0.01;
      if (R() < 0.85) { const dx = X0 + 0.4 + R() * (w - 1.6), dq = G.arch(dx, dx + 1.0, base + 1.6, R() < 0.5 ? 'round' : 'point', { n: 5 }).map(([x, y]) => P(x, y === 0 ? base : y, z)); o2 += `<path d="${p2(dq)}" fill="${fogM('#081012', z, 0.5)}" stroke="${INK}" stroke-width="${f1(Math.max(0.6, K(z) * 0.035))}"/>`; if (R() < 0.4) for (let k = 0; k < 3; k++) { const a = P(dx + 0.05, base + 0.3 + k * 0.45, z - 0.02), b = P(dx + 0.95, base + 0.4 + k * 0.42, z - 0.02); o2 += line([a, b], Math.max(1.2, K(z) * 0.1), fogM('#3a3024', z), 1); } }
      if (w > 3) o2 += win(X1 - 1.4, base + 1.2, z, 0.75, 1.0);
      o2 += I.barnacles(...P(X0 + w / 2, base + 0.2, z), K(z) * w * 0.4, 6, z);
      if (kind === 'frame') for (const u of [0, 0.5, 1]) o2 += line([P(X0 + w * u, base, z), P(X0 + w * u, base + h1, z)], Math.max(1, K(z) * 0.1), fogM('#2a241c', z), 1);
      if (R() < 0.5) o2 += sign(X1 - 0.1, base + h1 - 0.4, z, SIGNS[Math.floor(R() * SIGNS.length)]);
      return o2; };
    const frontUpper = (zz, yb) => () => { let o2 = ''; const z = zz - 0.01; for (let k = 0; k < Math.max(1, Math.round(w / 2)); k++) { const x = X0 + 0.5 + k * (w - 1.2) / Math.max(1, Math.round(w / 2) - 0.6 || 1); if (x + 0.7 > X1) break; o2 += win(x, yb + 0.9, z, 0.65, 0.95); UPPER.push([x + 0.3, yb + 1.9, z, Z0]); }
      if (kind === 'frame') { o2 += line([P(X0 - jz * 0.3, yb + 0.1, z), P(X1 + jz * 0.3, yb + 0.1, z)], Math.max(1, K(z) * 0.1), fogM('#2a241c', z), 1); for (const u of [0, 0.33, 0.66, 1]) o2 += line([P(X0 + w * u, yb, z), P(X0 + w * u, yb + h - h1, z)], Math.max(1, K(z) * 0.08), fogM('#2a241c', z), 1); }
      if (jetty) for (let k = 0; k <= w / 0.5; k++) { const a = P(X0 + k * 0.5, yb - 0.05, zz), b = P(X0 + k * 0.5, yb - 0.05, Z0); o2 += line([a, b], Math.max(1, K(zz) * 0.08), INK, 1); }
      return o2; };
    s += G.solid(G.box(X0, X1, base, base + h1, Z0, Z0 + d, wc, { front: frontLower }), { fog: fogM, stone: true });
    if (st >= 2) s += G.solid(G.box(X0 - jz * 0.3, X1 + jz * 0.3, base + h1, yT, zf, Z0 + d, wc, { front: frontUpper(zf, base + h1) }), { fog: fogM, stone: true });
    // the roof, sitting on the walls: gable to the street (ridge along Z) or eaves to the street (ridge along X)
    const xa = X0 - jz * 0.3 - (gz ? ov : ov * 0.6), xb = X1 + jz * 0.3 + (gz ? ov : ov * 0.6), za = zf - ov, zb = Z0 + d + ov, yE = yT - 0.12;
    const roofDeco = (ps, n, Z) => { let o2 = ''; const c = ps.reduce((a, p) => [a[0] + p[0] / ps.length, a[1] + p[1] / ps.length], [0, 0]); for (let k = 1; k < 6; k++) { const u = k / 6; o2 += `<path d="M${f1(ps[0][0] + (ps[3][0] - ps[0][0]) * u)} ${f1(ps[0][1] + (ps[3][1] - ps[0][1]) * u)} L${f1(ps[1][0] + (ps[2][0] - ps[1][0]) * u)} ${f1(ps[1][1] + (ps[2][1] - ps[1][1]) * u)}" stroke="${INK}" stroke-width="0.5" opacity="0.5"/>`; }
      if (R() < 0.5) { const hw = Math.abs(ps[1][0] - ps[0][0]) * 0.12, hh = Math.abs(ps[3][1] - ps[0][1]) * 0.18, cx = c[0] + (R() - 0.5) * hw * 3, cy = c[1] + (R() - 0.5) * hh; o2 += `<path d="M${f1(cx - hw)} ${f1(cy - hh)} L${f1(cx + hw)} ${f1(cy - hh * 0.8)} L${f1(cx + hw * 0.8)} ${f1(cy + hh)} L${f1(cx - hw * 0.9)} ${f1(cy + hh * 0.9)} Z" fill="#080c0e"/>` + line([[cx - hw * 0.4, cy - hh], [cx - hw * 0.4, cy + hh]], 1, '#3a3026', 0.9) + line([[cx + hw * 0.3, cy - hh], [cx + hw * 0.3, cy + hh]], 1, '#3a3026', 0.9); }
      o2 += stain(c[0] + (R() - 0.5) * 10, c[1], Math.abs(ps[1][0] - ps[0][0]) * 0.15, '#1e2a1c', 0.5); return o2; };
    let roof;
    if (gz) roof = [{ pts: [[xa, yE, za], [xa, yE, zb], [(X0 + X1) / 2, yT + rise, zb], [(X0 + X1) / 2, yT + rise, za]], col: roofC, deco: roofDeco, roof: true }, { pts: [[xb, yE, za], [xb, yE, zb], [(X0 + X1) / 2, yT + rise, zb], [(X0 + X1) / 2, yT + rise, za]], col: roofC, deco: roofDeco, roof: true },
      { pts: [[xa, yE, za], [xb, yE, za], [(X0 + X1) / 2, yT + rise, za]], col: mix(wc, '#000', 0.1), deco: () => R() < 0.6 ? win((X0 + X1) / 2 - 0.3, yT + 0.2, za + 0.02, 0.6, Math.min(0.8, rise * 0.5), { shut: false }) : '' }, { pts: [[xa, yE, zb], [xb, yE, zb], [(X0 + X1) / 2, yT + rise, zb]], col: wc }];
    else roof = [{ pts: [[xa, yE, za], [xb, yE, za], [xb, yT + rise, (za + zb) / 2], [xa, yT + rise, (za + zb) / 2]], col: roofC, deco: roofDeco, roof: true }, { pts: [[xa, yE, zb], [xb, yE, zb], [xb, yT + rise, (za + zb) / 2], [xa, yT + rise, (za + zb) / 2]], col: roofC, deco: roofDeco, roof: true },
      { pts: [[xa, yE, za], [xa, yE, zb], [xa, yT + rise, (za + zb) / 2]], col: wc }, { pts: [[xb, yE, za], [xb, yE, zb], [xb, yT + rise, (za + zb) / 2]], col: wc }];
    s += G.solid(roof, { fog: fogM });
    // salt crust and weed along the ridge
    const r0 = gz ? P((X0 + X1) / 2, yT + rise, za) : P(xa, yT + rise, (za + zb) / 2), r1 = gz ? P((X0 + X1) / 2, yT + rise, zb) : P(xb, yT + rise, (za + zb) / 2);
    s += line([r0, r1], Math.max(1, K(Z0) * 0.07), fogM('#c8ccc0', Z0), 0.6) + I.kelp((X0 + X1) / 2 + (R() - 0.5) * w * 0.6, yE, za - 0.05, 0.4 + R() * 1.0, { w: 0.05, col: fogM('#1e2a1c', Z0) });
    // a chimney on the roof, stone, one broken off
    if (R() < 0.75) { const cxx = X0 + w * (0.2 + R() * 0.6), czz = gz ? Z0 + d * (0.3 + R() * 0.4) : (za + zb) / 2 + (R() < 0.5 ? -0.4 : 0.4), top = yT + rise + 0.6 + R() * 1.0;
      s += G.solid(G.box(cxx - 0.3, cxx + 0.3, yT, top, czz - 0.3, czz + 0.3, fogM('#4a5250', Z0)), { fog: fogM }); if (R() < 0.5) s += G.solid(G.box(cxx - 0.38, cxx + 0.38, top, top + 0.12, czz - 0.38, czz + 0.38, '#3a4240'), { fog: fogM }); }
    return s;
  }
  const items = [];
  TER.forEach(([Zt, base, hw], ti) => { let X = -hw - R() * 3; while (X < hw) { const w = 2.8 + R() * 2.6, d = 4 + R() * 2.5, gap = 0.3 + R() * 1.4; const zOff = R() * 2.5; if (!(X + w > -6.8 - ti * 0.6 && X < 6.8 + ti * 0.6)) items.push(['house', X, w, Zt + 0.5 + zOff, d, base]); X += w + gap; } });
  // the parish church: nave and broken spire on the third terrace, left
  items.push(['church', -24, 0, 34, 0, 4.8]);
  items.sort((a, b) => b[3] - a[3]);
  // terrace retaining walls (drawn just in front of each terrace's houses) and the stairs between terraces
  const walls = TER.map(([Zt, base, hw], ti) => [Zt, () => { const at = (s2, t) => [-hw - 10 + s2, base - 3.2 + t, Zt]; let o2 = ''; for (const [x0, x1] of [[-hw - 10, -SW - 1.2], [SW + 1.2, hw + 10]]) { const at = (s2, t) => [x0 + s2, base - 3.2 + t, Zt]; o2 += ashlar(at, x1 - x0, 3.2, mix(fogM('#46524f', Zt), MURK, 0.35), { scale: 1.2, rough: true, vary: 0.2, mortar: 0.55 }) + hatch3(at, 0, x1 - x0, 0, 3.2, 0.7, { op: 0.35 }) + line([P(x0, base, Zt), P(x1, base, Zt)], Math.max(1, K(Zt) * 0.08), fogM('#7a8478', Zt), 0.7); } return o2; }]);
  // each terrace's retaining wall drawn in its place among the houses, far to near: in front of its own terrace's houses,
  // behind the nearer terraces' (rework: the town climbs, so the walls stand behind the houses below them)
  let wi = walls.length - 1;
  for (const it of items) {
    while (wi >= 0 && walls[wi][0] > it[3]) { raw(walls[wi][1]()); wi--; }
    if (it[0] === 'church') { const [, X, , Z, , base] = it; raw(G.solid(G.box(X, X + 7, base, base + 6, Z, Z + 12, '#4e5a58'), { fog: fogM }) + G.solid([{ pts: [[X - 0.3, base + 5.9, Z - 0.3], [X - 0.3, base + 5.9, Z + 12.3], [X + 3.5, base + 9, Z + 12.3], [X + 3.5, base + 9, Z - 0.3]], col: '#2a3234' }, { pts: [[X + 7.3, base + 5.9, Z - 0.3], [X + 7.3, base + 5.9, Z + 12.3], [X + 3.5, base + 9, Z + 12.3], [X + 3.5, base + 9, Z - 0.3]], col: '#2a3234' }, { pts: [[X - 0.3, base + 5.9, Z - 0.3], [X + 7.3, base + 5.9, Z - 0.3], [X + 3.5, base + 9, Z - 0.3]], col: '#4e5a58' }], { fog: fogM }));
      const tz = Z - 3, tw = [[X + 2, base], [X + 5, base], [X + 5, base + 15], [X + 4.6, base + 17.5], [X + 3.9, base + 21], [X + 3.2, base + 18.2], [X + 2, base + 16]].map(([x, y]) => P(x, y, tz)); raw(cel(tw, { Z: tz, fill: fogM('#4a5654', tz), band: 1, tex: 'url(#mottle)', texOp: 0.4 }) + hatch3((s2, t) => [X + 3.5 + s2, base + t, tz], 0, 1.5, 0, 16, 0.8, { op: 0.35 }));
      raw(`<path d="${p2(G.arch(X + 3, X + 4, base + 12, 'point', { n: 4 }).map(([x, y]) => P(x, y === 0 ? base + 11 : y, tz - 0.01)))}" fill="${fogM('#0e1618', tz)}"/>`);
      raw(BK.tornVoid((s2, t) => [X + 2 + s2, base + t, tz - 0.02], 1.6, 17.6, 0.6, 0.85, { rot: 0.2, lobes: [[0.5, 0.3, 0.6]], fray: [[0.4, 3, 0.3]], depth: 0.4, cut: fogM('#2a3436', tz), fissures: 1 }).svg); continue; }
    const [, X, w, Z, d, base] = it; raw(townHouse(X, w, Z, d, base));
  }
  while (wi >= 0) { raw(walls[wi][1]()); wi--; }
  // (rework: the small stairs between the terraces went with the old street; the Sea Stair is the way up now)
  // drowned laundry lines between upper windows of neighbours: the washing streams upward, as cloth does under water
  UPPER.sort((a, b) => a[3] - b[3] || a[0] - b[0]);
  for (let i = 0; i < UPPER.length - 1; i++) { const a = UPPER[i], b = UPPER[i + 1]; if (a[3] !== b[3] && Math.abs(a[2] - b[2]) > 3) continue; if (Math.abs(b[0] - a[0]) > 6 || Math.abs(b[0] - a[0]) < 1.2 || R() < 0.45) continue;
    const A = P(a[0], a[1], a[2] - 0.1), B = P(b[0], b[1], b[2] - 0.1), sag = K(a[2]) * 0.2; raw(G.hang(A, B, sag, 0.6, fogM('#4a4234', a[2])));
    for (let k = 1; k < 5; k++) { if (R() < 0.3) continue; const u = k / 5, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * sag, cw = K(a[2]) * (0.25 + R() * 0.2), ch = K(a[2]) * (0.4 + R() * 0.4), lean = (R() - 0.3) * cw;
      raw(cel([[x - cw / 2, y], [x + cw / 2, y], [x + cw / 2 + lean, y - ch], [x + lean * 0.5, y - ch * 1.15], [x - cw / 2 + lean, y - ch * 0.9]], { Z: a[2], fill: fogM(['#8a9088', '#5a6a72', '#9a9478', '#6a5a4a'][Math.floor(R() * 4)], a[2]), band: 0.8, inkW: 0.5 })); } }
  // wrecked boats: one lodged across a second-terrace roof, one capsized in the near street
  for (const [X, Y, Z, l, tilt, cap] of [[13.5, 8.4, 25, 6, -0.25, false], [-12.5, -1.2, 15.5, 5, 0.05, true]]) { const k = K(Z), c = P(X, Y, Z), L2 = l * k / 2, Hh = k * 0.8, ca = Math.cos(tilt), sa = Math.sin(tilt), rot = ([u, v]) => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
    const hull = cap ? [[-L2, 0], [-L2 * 0.8, -Hh * 0.8], [0, -Hh], [L2 * 0.85, -Hh * 0.8], [L2, 0]] : [[-L2, -Hh * 0.9], [-L2 * 0.7, 0], [L2 * 0.7, 0], [L2, -Hh * 1.1], [L2 * 0.6, -Hh * 0.6], [-L2 * 0.6, -Hh * 0.55]];
    raw(cel(hull.map(rot), { Z, fill: fogM('#3a3024', Z), band: 1.5, tex: 'url(#mottle)', texOp: 0.5 }));
    for (let j = 1; j < 4; j++) raw(line([rot([-L2 * (1 - j * 0.1), -Hh * j / 4]), rot([L2 * (1 - j * 0.08), -Hh * j / 4])], 0.7, INK, 0.6));
    if (!cap) { raw(line([rot([0, -Hh * 0.6]), rot([L2 * 0.1, -Hh * 3.2])], Math.max(1.4, k * 0.12), INK, 1)); raw(I.barnacles(...rot([0, -Hh * 0.3]), L2 * 0.4, 6, Z)); }
    raw(I.kelp(X + l * 0.3, Y, Z - 0.1, 0.8, { w: 0.05, col: fogM('#1e2a1c', Z) })); }
}
// ---- the Sea Stair: two flights of broad steps rising away behind the landing, a half-landing between them, balustrades
// either side with a saint on every newel; drawn far to near, step by step, so each tread overlaps the one above it
{
  const sf = (c, Z, k = 1) => mix(fog(c, Z, k * 0.9), MURK, Math.max(0, 0.42 - (Z - EDGE) * 0.035));   // the steps nearest the fighters sink toward the murk
  const steps = [];
  for (const [z0, y0, n] of FLIGHTS) for (let k = 0; k < n; k++) steps.push([z0 + k * ST, y0 + k * SR]);
  // the half-landing and the top: flat flags at their level
  const halfZ = FLIGHTS[0][0] + 28 * ST;
  const landing = (za, zb, y) => { const q = [P(-SW, y, za), P(SW, y, za), P(SW, y, zb), P(-SW, y, zb)]; return `<path d="${p2(q)}" fill="${sf('#6a7a76', za)}" stroke="${INK}" stroke-width="0.7"/>` + line([P(-SW, y, za), P(SW, y, za)], Math.max(1, K(za) * 0.05), sf('#a8b8b0', za), 0.8); };
  const bal = (Za, Ya, Zb, Yb, X) => {   // a balustrade run: the inner face of the plinth wall, balusters, the coping rail
    let s = '';
    const pl = [P(X, Ya - 0.05, Za), P(X, Yb - 0.05, Zb), P(X, Yb + 0.18, Zb), P(X, Ya + 0.18, Za)];
    s += `<path d="${p2(pl)}" fill="${sf('#4c5a58', Za)}" stroke="${INK}" stroke-width="0.6"/>`;
    const n = Math.max(1, Math.round((Zb - Za) / 0.34));
    for (let k = 0; k < n; k++) { if (R() < 0.12) continue; const u = (k + 0.5) / n, Z = Za + (Zb - Za) * u, Y = Ya + (Yb - Ya) * u, a = P(X, Y + 0.18, Z), b = P(X, Y + 0.82, Z), w = Math.max(0.8, K(Z) * 0.055);
      s += `<path d="M${f1(a[0] - w)} ${f1(a[1])} C${f1(a[0] - w * 1.9)} ${f1(a[1] + (b[1] - a[1]) * 0.35)} ${f1(a[0] - w * 0.6)} ${f1(a[1] + (b[1] - a[1]) * 0.7)} ${f1(b[0] - w * 0.7)} ${f1(b[1])} L${f1(b[0] + w * 0.7)} ${f1(b[1])} C${f1(a[0] + w * 0.6)} ${f1(a[1] + (b[1] - a[1]) * 0.7)} ${f1(a[0] + w * 1.9)} ${f1(a[1] + (b[1] - a[1]) * 0.35)} ${f1(a[0] + w)} ${f1(a[1])} Z" fill="${sf('#6a7a76', Z)}" stroke="${INK}" stroke-width="0.5"/>`; }
    const rt = [P(X, Ya + 0.82, Za), P(X, Yb + 0.82, Zb), P(X, Yb + 0.98, Zb), P(X, Ya + 0.98, Za)];
    s += `<path d="${p2(rt)}" fill="${sf('#76867f', Za)}" stroke="${INK}" stroke-width="0.7"/>` + line([P(X, Ya + 0.98, Za), P(X, Yb + 0.98, Zb)], Math.max(0.8, K(Za) * 0.04), sf('#c4ccc0', Za), 0.6);
    return s; };
  const saint = (X, Y, Zn, h, arm, broken) => {   // a newel post and its saint: plinth, robed figure, a hand raised or snapped off
    let s = cel([[X - 0.42, Y], [X + 0.42, Y], [X + 0.42, Y + 1.3], [X - 0.42, Y + 1.3]].map(([x, y]) => P(x, y, Zn)), { Z: Zn, fill: sf('#4a5654', Zn), tex: 'url(#mottle)', texOp: 0.45, band: 1 });
    const b = Y + 1.3, fig = [[-0.3, 0], [0.3, 0], [0.26, h * 0.55], [0.2, h * 0.8], [0.12, h * 0.86], [0.14, h * 0.97], [0, h], [-0.14, h * 0.97], [-0.12, h * 0.86], [-0.2, h * 0.8], [-0.27, h * 0.5]];
    s += cel(fig.map(([x, y]) => P(X + x, b + y, Zn)), { Z: Zn, fill: sf('#66766f', Zn), tex: 'url(#mottle)', texOp: 0.5, band: Math.max(0.8, K(Zn) * 0.05) });
    for (const u of [0.25, 0.5, 0.7]) s += line([P(X - 0.05 + u * 0.1, b + 0.05, Zn - 0.01), P(X - 0.08 + u * 0.12, b + h * 0.7, Zn - 0.01)], 0.7, INK, 0.6);   // the robe's folds
    if (!broken) { const sh = P(X + arm * 0.18, b + h * 0.78, Zn - 0.02), hd = P(X + arm * 0.42, b + h * 1.02, Zn - 0.02); s += line([sh, hd], Math.max(1.4, K(Zn) * 0.09), INK, 1) + line([sh, hd], Math.max(0.8, K(Zn) * 0.05), sf('#66766f', Zn), 1); }
    else { const sh = P(X + arm * 0.18, b + h * 0.78, Zn - 0.02), st = P(X + arm * 0.27, b + h * 0.86, Zn - 0.02); s += line([sh, st], Math.max(1.4, K(Zn) * 0.09), INK, 1); }
    s += line([P(X - 0.3, b + h, Zn - 0.02), P(X + 0.3, b + h, Zn - 0.02)], 0.6, sf('#c4ccc0', Zn), 0.6) + I.kelp(X + 0.2, b + h * 0.85, Zn - 0.05, 0.4 + R() * 0.5, { w: 0.04 }) + I.barnacles(...P(X, Y + 0.3, Zn), K(Zn) * 0.25, 6, Zn);
    return s; };
  // far to near: the top flight, the half-landing, the bottom flight
  const list = steps.slice().reverse();
  raw(landing(TOPZ, TOPZ + 1.2, TOPY));
  for (const sd of [-1, 1]) raw(saint(sd * (SW + 0.2), TOPY, TOPZ + 0.3, 1.9, -sd, sd > 0));
  for (const [z, y] of list) {
    if (Math.abs(z - (halfZ - ST)) < 0.01) { raw(landing(halfZ, FLIGHTS[1][0], 28 * SR)); for (const sd of [-1, 1]) raw(bal(halfZ, 28 * SR, FLIGHTS[1][0], 28 * SR, sd * (SW + 0.15))); }
    // the riser, faced toward us, and the tread on top of it (seen only below the eye); the nosing catches the light
    const yt = y + SR, rq = [P(-SW, y, z), P(SW, y, z), P(SW, yt, z), P(-SW, yt, z)], tq = [P(-SW, yt, z), P(SW, yt, z), P(SW, yt, z + ST), P(-SW, yt, z + ST)];
    const worn = 0.5 + 0.5 * Math.sin(z * 2.3);
    raw(`<path d="${p2(tq)}" fill="${sf(mix('#7a8a84', '#9aaaa2', worn * 0.5), z)}" stroke="${INK}" stroke-width="0.5"/>`);
    raw(`<path d="${p2(rq)}" fill="${sf('#4a5856', z)}" stroke="${INK}" stroke-width="0.6"/>` + line([P(-SW, yt, z), P(SW, yt, z)], Math.max(0.8, K(z) * 0.03), sf('#b8c8c0', z), 0.75));
    // silt drifted against the risers' ends, weed and the odd barnacle crust on the treads
    if (R() < 0.35) { const x = (R() < 0.5 ? -1 : 1) * (SW - 0.3 - R() * 0.8); raw(I.barnacles(...P(x, yt, z + 0.1), K(z) * 0.18, 4, z)); }
    if (R() < 0.18) raw(I.kelp(-SW + 0.4 + R() * (SW * 2 - 0.8), yt, z + 0.12, 0.25 + R() * 0.4, { w: 0.035, col: sf('#1e2a1c', z) }));
    // the balustrades rise with the flight
    for (const sd of [-1, 1]) raw(bal(z, y, z + ST, y + SR, sd * (SW + 0.15)));
  }
  // saints on the newels at the foot of each flight (the left one at the landing with its hand raised in blessing)
  for (const sd of [-1, 1]) raw(saint(sd * (SW + 0.25), 28 * SR, FLIGHTS[1][0] - 0.2, 1.9, -sd, sd < 0));
  for (const sd of [-1, 1]) raw(saint(sd * (SW + 0.35), 0, EDGE + 0.1, 2.1, -sd, sd > 0) + (sd < 0 ? BK.tornVoid((s, t) => [sd * (SW + 0.35) - 0.4 + s, 1.3 + t, EDGE + 0.02], 0.5, 0.75, 0.2, 0.24, { rot: -0.4, lobes: [[3.6, 0.12, 0.5]], fray: [[0.3, 3, 0.1]], depth: 0.3, cut: '#26302f', fissures: 1, fissLen: 0.2, violet: true }).svg : ''));
  // the surface's light falling down the stair: a soft cold shaft over the upper flight
  raw(G.shaft(...P(-2, 30, 24), K(24) * 3.6, 260, 0.45, '#c8dcd4', { op: 0.16, fill: 0.08, spread: 40 }));
}
// ---- the stepped quiet band behind the fighters, and dark frame edges
raw(BK.quiet(MURK, 318, 392, { steps: [0.1, 0.12, 0.14, 0.18], hop: 0.14 }));
raw(G.edges(MURK, { l: 150, r: 220, t: 0, steps: [0.14, 0.16, 0.18, 0.2] }));
// ---- the top landing: big flags heaved and silted, joints converging; pools where flags have dropped (the eels' holes)
{
  const holes = [[-5.3, 7.4, 1.1, 0.8], [2.2, 7.8, 1.4, 0.7]];
  raw(G.flags(-14, 14, 3.4, EDGE, '#56625e', { size: 0.85, long: 1.3, heave: 0.3, cracks: 22, vary: 0.2, skip: (X, Z) => holes.some(([x, z, w, d]) => Math.abs(X - x) < w * 0.45 && Math.abs(Z - z) < d * 0.45) }));
  for (const [x, z, w, d] of holes) raw(G.puddle(x, z, w, d, '#081014', '#7a9a92') + I.barnacles(...P(x - w * 0.45, 0, z - d * 0.45), 8, 6, z) + I.kelp(x + 0.2, 0, z, -0.5, { w: 0.05 }));
  // silt drifted against the balustrade foot, rippled; low contrast
  for (let i = 0; i < 9; i++) { const X = -12 + i * 3 + R(), Z = 4 + R() * 4, w = 1.2 + R() * 2, pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(P(X + w * t, 0.005, Z + Math.sin(t * Math.PI) * 0.35)); } for (let k = 8; k >= 0; k--) { const t = k / 8; pts.push(P(X + w * t, 0.005, Z - Math.sin(t * Math.PI) * 0.18)); } raw(`<path d="${smooth(pts, true, 0.6)}" fill="#7a8278" opacity="0.28"/>`); }
  // the landing's lip: a moulded coping, chipped, over the drop
  const lip = [P(-14, 0, EDGE), P(14, 0, EDGE), P(14, -0.25, EDGE), P(-14, -0.25, EDGE)]; raw(cel(lip, { Z: EDGE, fill: '#4a5654', tex: 'url(#mottle)', texOp: 0.4 }));
  raw(S.occBand((s, t) => [-14 + s, 0, 3.4 + t], 28, 0.9, { op: 0.35 }));
}
raw(I.bubbles(30, 0, W, 10, 280, 1.6) + I.motes(160, 0, 380, '#b8d0c8'));

// ======================================================================== MID: low, dark things on the landing behind the fighters
layer('mid');
{
  // the breach at the landing's edge, right of centre: the flags broken and tipped into the drop, black water welling in it
  const Z = 8.0, cx = 5.6, br = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, m = 0.75 + R() * 0.35; br.push(P(cx + Math.cos(a) * 1.5 * m, 0.004, Z + Math.sin(a) * 0.45 * m)); }
  raw(`<path d="${smooth(br, true, 0.3)}" fill="#04080a" stroke="${INK}" stroke-width="1"/>`);
  for (let k = 0; k < 6; k++) { const a = R() * 6.283, c = P(cx + Math.cos(a) * 1.4, 0.05, Z + Math.sin(a) * 0.35), w = K(Z) * (0.25 + R() * 0.2); raw(cel(chip([[c[0] - w, c[1]], [c[0] + w, c[1] - w * 0.35 * (R() - 0.3)], [c[0] + w * 0.8, c[1] - w * 0.5], [c[0] - w * 0.9, c[1] - w * 0.3]], 0.5), { Z, fill: '#3a4644', band: 1 })); }
  raw(BK.ripples(...P(cx, 0.01, Z), K(Z) * 1.0, 4, '#4a6260', 0.4));
  // a fallen iron lamp standard across the landing, verdigris, its cage crushed; a coil of mooring rope
  const a = P(-9.5, 0.08, 7.6), b = P(-6.2, 0.1, 8.2); raw(line([a, b], K(8) * 0.07, INK, 1) + line([a, b], K(8) * 0.04, '#34504a', 1));
  raw(cel(chip([[b[0] - 5, b[1] - 8], [b[0] + 6, b[1] - 9], [b[0] + 7, b[1] + 1], [b[0] - 6, b[1] + 1]], 0.5), { Z: 8, fill: '#2a3e3a', band: 1.2 }));
  let rp = ''; for (let k = 0; k < 4; k++) rp += `<ellipse cx="${f1(P(9.6, 0, 7.4)[0])}" cy="${f1(P(9.6, 0, 7.4)[1] - k * 1.6)}" rx="${f1(K(7.4) * (0.45 - k * 0.07))}" ry="${f1(K(7.4) * 0.08)}" fill="none" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${f1(P(9.6, 0, 7.4)[0])}" cy="${f1(P(9.6, 0, 7.4)[1] - k * 1.6)}" rx="${f1(K(7.4) * (0.45 - k * 0.07))}" ry="${f1(K(7.4) * 0.08)}" fill="none" stroke="#4a4232" stroke-width="1.4"/>`; raw(rp);
  raw(I.kelp(-7, 0, 8.3, -0.4, { w: 0.04 }) + I.kelp(8.6, 0, 8.2, -0.5, { w: 0.05 }));
}

raw(G.barrel(-1.0, 8.2, { side: true, col: '#34403a', hoop: '#2a3a34', extra: I.barnacles(...P(-1.0, 0.3, 8.2), 10, 6, 8.2) }));   // scale cue: a drowned cask
// ======================================================================== FORE: the west porch's arch over the top left, a fallen royal statue head, a lamp
layer('fore');
{
  // the porch arch's underside across the top: voussoirs seen from below, deep in shadow, kelp hanging from the joints
  const ZN = 3.2, pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([-4.3 + u * 2.9, 1.9 + Math.pow(u, 1.5) * 1.4]); }
  const top = pts.map(([x, y]) => P(x, y + 2, ZN)), bot = pts.map(([x, y]) => P(x, y, ZN));
  raw(`<path d="${p2([...top, ...bot.reverse()])}" fill="#141c20" stroke="${INK}" stroke-width="2"/>`);
  for (let k = 0; k < 12; k++) { const A = P(pts[k][0], pts[k][1], ZN), B = P(pts[k][0], pts[k][1] + 2, ZN); raw(`<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0] - 10)} ${f1(B[1])}" stroke="${INK}" stroke-width="1.6"/>`); }
  raw(`<path d="${p2([...pts.map(([x, y]) => P(x, y + 2, ZN)), ...pts.map(([x, y]) => P(x, y, ZN)).reverse()])}" fill="${S.hatchA(3)}" opacity="0.55"/>`);
  for (let k = 0; k < 5; k++) { const p = pts[1 + Math.floor(R() * 7)]; raw(I.kelp(p[0] + R() * 0.2, p[1], ZN - 0.05, 0.25 + R() * 0.35, { w: 0.05, col: '#141c14' })); }
  // a drowned king's statue head on the landing at the left, fallen from somewhere above: crowned, barnacled, face up
  const c = P(-4.35, 0.3, 4.2), k = K(4.2) * 0.36;
  raw(G.rockMass([[c[0] - k, c[1] + k * 0.9], [c[0] - k * 1.05, c[1] - k * 0.1], [c[0] - k * 0.6, c[1] - k * 0.8], [c[0] + k * 0.2, c[1] - k * 0.95], [c[0] + k * 0.9, c[1] - k * 0.5], [c[0] + k * 1.0, c[1] + k * 0.3], [c[0] + k * 0.6, c[1] + k * 0.9]], 4.2, '#3c4846', { fiss: 2 }));
  for (let j = 0; j < 5; j++) { const x = c[0] - k * 0.7 + j * k * 0.32, y = c[1] - k * 0.75 - Math.sin(j / 4 * Math.PI) * k * 0.15; raw(cel([[x - k * 0.09, y], [x + k * 0.09, y], [x + k * 0.06, y - k * 0.16], [x, y - k * 0.22], [x - k * 0.06, y - k * 0.17]], { Z: 4.2, fill: '#4a5a54', band: 1 })); }
  raw(line([[c[0] - k * 0.5, c[1] - k * 0.1], [c[0] - k * 0.1, c[1] - k * 0.05]], 1.6, INK, 0.8) + line([[c[0] + k * 0.15, c[1] - k * 0.05], [c[0] + k * 0.5, c[1] - k * 0.1]], 1.6, INK, 0.8) + line([[c[0] - k * 0.05, c[1] + k * 0.15], [c[0] + k * 0.2, c[1] + k * 0.35]], 1.4, INK, 0.7));
  raw(I.barnacles(c[0] + k * 0.4, c[1] + k * 0.4, k * 0.5, 14, 4.2) + `<path d="M${f1(c[0] - k * 0.4)} ${f1(c[1] + k * 0.6)} q${f1(k * 0.4)} ${f1(-k * 0.2)} ${f1(k * 0.9)} 0" stroke="${I.VERD}" stroke-width="3" opacity="0.4" fill="none"/>`);
  // the right edge: an iron lamp standard on the balustrade, verdigris, its lantern dark, a mooring ring and chain
  const L0 = P(4.55, 0, 4.6), L1 = P(4.55, 2.5, 4.6); raw(line([L0, L1], 9, INK, 1) + line([L0, L1], 6, '#2c3c38', 1) + line([[L0[0] - 1.5, L0[1]], [L1[0] - 1.5, L1[1]]], 1.2, '#5a8070', 0.5));
  const lc = P(4.05, 2.15, 4.6); raw(line([L1, [lc[0] - 10, L1[1] + 4], lc], 5, INK, 1) + line([L1, [lc[0] - 10, L1[1] + 4], lc], 3, '#2c3c38', 1));
  raw(cel([[lc[0] - 14, lc[1] + 4], [lc[0] + 14, lc[1] + 4], [lc[0] + 18, lc[1] + 46], [lc[0] - 18, lc[1] + 46]], { Z: 4.6, fill: '#22302c', band: 3 }) + `<path d="M${f1(lc[0])} ${f1(lc[1] + 4)} L${f1(lc[0])} ${f1(lc[1] + 46)} M${f1(lc[0] - 16)} ${f1(lc[1] + 25)} L${f1(lc[0] + 16)} ${f1(lc[1] + 25)}" stroke="${INK}" stroke-width="2"/>` + I.kelp(4.45, 2.4, 4.5, 0.5, { w: 0.05, col: '#141c14' }));
  // rubble along the bottom edge
  for (const [cx, sd] of [[60, -1], [W - 60, 1]]) { const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([cx + sd * (t - 0.5) * 200, H - 14 - Math.sin(t * Math.PI) * (26 + R() * 10)]); } raw(G.rockMass([[cx - 110, H + 4], ...pts, [cx + 110, H + 4]], 3.5, '#1a2428', { fiss: 3, hop: 0.6 })); }
  raw(I.bubbles(12, 40, W - 40, 40, H - 60, 2.2));
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), S.svgLayer(l));
fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +sc(6).toFixed(4) } }, null, 1));
console.log(ROOM, 'layers written');
