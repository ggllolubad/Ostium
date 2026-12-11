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
  const TER = [[15.5, -0.6, 30], [24, 1.8, 40], [33, 4.8, 50], [44, 8.6, 62]];   // [front Z, ground Y, half-width X]: the town climbs the hill beside the stair (rework)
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
  // ---- a drowned town house (rework 2, Cole 2026-12-06: the houses read as bare geometric shapes, some clipping or
  // floating). Built as one solid on its terrace: every wall face that can be seen is dressed in its own plane (so nothing
  // floats off it): quoins at the corners, a string course at each floor, windows with stone surrounds, sills and
  // mullions, shutters lying flat against the wall (one hanging askew on its top hinge), a door with its step on the
  // ground floor, limewash fallen away in patches to the rubble under it, weed streaking down from every sill, barnacles
  // crusting the foot, the eaves' shadow along the top. The roof sits on the walls with its overhang's underside dark,
  // tiles in courses with some slipped, a ridge of capping tiles; the chimney stack is built up the gable wall.
  const STONE = ['#6c7874', '#5e6a66', '#74807a', '#56625e'];
  function dressWall(F, len, h, st, h1, wc, Z, rnd, o2 = {}) {
    // F(u, v) -> [X, Y, Z] in the face's own plane: u along it, v up from the ground
    const Q = pts => p2(pts.map(([u, v]) => P(...F(u, v)))), k = K(Z), lw = f1(Math.max(0.45, k * 0.028));
    const lime = o2.lime, stoneC = fogM(STONE[Math.floor(rnd() * 4)], Z);
    let s2 = '';
    // limewash fallen away in patches, the rubble showing under it in rough courses
    if (lime) for (let n = 0; n < 2 + Math.floor(rnd() * 3); n++) { const cu = 0.6 + rnd() * (len - 1.2), cv = 0.4 + rnd() * (h - 1.2), ru = 0.4 + rnd() * 0.9, rv = 0.3 + rnd() * 0.6, pts = [];
      for (let t = 0; t < 9; t++) { const a = t / 9 * Math.PI * 2, m = 0.7 + rnd() * 0.45; pts.push([Math.max(0.05, Math.min(len - 0.05, cu + Math.cos(a) * ru * m)), Math.max(0.05, Math.min(h - 0.05, cv + Math.sin(a) * rv * m))]); }
      s2 += `<path d="${Q(pts)}" fill="${stoneC}" stroke="${INK}" stroke-width="${lw}" stroke-opacity="0.6"/>`;
      for (let v = cv - rv; v < cv + rv; v += 0.22) { const u0 = cu - ru * 0.8, u1 = cu + ru * 0.8; s2 += `<path d="M${Q([[u0, v], [u1, v]]).slice(1)}" stroke="${INK}" stroke-width="${f1(Math.max(0.3, k * 0.012))}" opacity="0.45"/>`; } }
    // quoins up both corners
    for (const u0 of [0, len]) for (let v = 0, n = 0; v < h - 0.05; v += 0.3, n++) { const qw = n % 2 ? 0.22 : 0.36, a = u0 === 0 ? 0 : len - qw, b = u0 === 0 ? qw : len;
      s2 += `<path d="${Q([[a, v + 0.02], [b, v + 0.02], [b, Math.min(h, v + 0.28)], [a, Math.min(h, v + 0.28)]])}" fill="${fogM(mix(STONE[n % 4], '#a8b0a8', 0.2), Z)}" stroke="${INK}" stroke-width="${lw}"/>`; }
    // string courses at the floors, salt along their tops
    for (let f = 1; f < st; f++) { const v = f * h1; s2 += `<path d="${Q([[0, v - 0.06], [len, v - 0.06], [len, v + 0.1], [0, v + 0.1]])}" fill="${fogM('#7e8a84', Z)}" stroke="${INK}" stroke-width="${lw}"/>` + `<path d="M${Q([[0.1, v + 0.1], [len - 0.1, v + 0.1]]).slice(1)}" stroke="${fogM('#c8d0c4', Z)}" stroke-width="${f1(Math.max(0.6, k * 0.03))}" opacity="0.6"/>`; }
    // windows: one or two per floor, each in a stone surround with a sill, dark glass, a mullion and transom
    const door = o2.door ? 0.5 + rnd() * Math.max(0.1, len - 2.2) : -9;
    for (let f = 0; f < st; f++) {
      const nW = Math.max(1, Math.min(3, Math.floor(len / 2.3)));
      for (let n = 0; n < nW; n++) {
        const ww = 0.7 + rnd() * 0.15, wh = f === 0 ? 1.0 : 1.15, u = (n + 0.5) * len / nW - ww / 2 + (rnd() - 0.5) * 0.3, v = f * h1 + (f === 0 ? 0.95 : 0.7);
        if (f === 0 && Math.abs(u + ww / 2 - (door + 0.5)) < 1.2) continue;
        if (u < 0.45 || u + ww > len - 0.45) continue;
        s2 += `<path d="${Q([[u - 0.12, v - 0.1], [u + ww + 0.12, v - 0.1], [u + ww + 0.12, v + wh + 0.16], [u - 0.12, v + wh + 0.16]])}" fill="${fogM('#8a948e', Z)}" stroke="${INK}" stroke-width="${lw}"/>`;
        s2 += `<path d="${Q([[u, v], [u + ww, v], [u + ww, v + wh], [u, v + wh]])}" fill="${fogM('#0a1214', Z, 0.5)}" stroke="${INK}" stroke-width="${lw}"/>`;
        s2 += `<path d="M${Q([[u + ww / 2, v], [u + ww / 2, v + wh]]).slice(1)} M${Q([[u, v + wh * 0.62], [u + ww, v + wh * 0.62]]).slice(1)}" stroke="${fogM('#6a7470', Z)}" stroke-width="${f1(Math.max(0.6, k * 0.035))}"/>`;
        s2 += `<path d="${Q([[u - 0.18, v - 0.16], [u + ww + 0.18, v - 0.16], [u + ww + 0.18, v - 0.06], [u - 0.18, v - 0.06]])}" fill="${fogM('#9aa49c', Z)}" stroke="${INK}" stroke-width="${lw}"/>`;
        // shutters flat to the wall either side, planked; one hanging askew from its top hinge, some gone
        if (rnd() < 0.7) for (const sd of [-1, 1]) { if (rnd() < 0.2) continue; const ua = sd < 0 ? u - 0.14 - ww / 2 : u + ww + 0.14, ub = ua + ww / 2, ang = rnd() < 0.25 ? sd * (0.18 + rnd() * 0.2) : 0;
          const rot = ([uu, vv]) => { const pu = sd < 0 ? ub : ua, pv = v + wh; const du = uu - pu, dv = vv - pv; return [pu + du * Math.cos(ang) - dv * Math.sin(ang), pv + du * Math.sin(ang) + dv * Math.cos(ang)]; };
          const sh = [[ua, v], [ub, v], [ub, v + wh], [ua, v + wh]].map(rot), col = fogM(['#3a4a46', '#4a3a2a', '#2e3e3a', '#4e4436'][Math.floor(rnd() * 4)], Z);
          s2 += `<path d="${Q(sh)}" fill="${col}" stroke="${INK}" stroke-width="${lw}"/>`;
          for (const t of [0.33, 0.66]) s2 += `<path d="M${Q([rot([ua + (ub - ua) * t, v + 0.04]), rot([ua + (ub - ua) * t, v + wh - 0.04])]).slice(1)}" stroke="${INK}" stroke-width="${f1(Math.max(0.3, k * 0.015))}" opacity="0.6"/>`; }
        // weed streaking down from the sill
        if (rnd() < 0.7) { const su = u + ww * (0.2 + rnd() * 0.6), L = 0.5 + rnd() * 1.1; s2 += `<path d="${Q([[su - 0.12, v - 0.16], [su + 0.12, v - 0.16], [su + 0.03, Math.max(0.05, v - 0.16 - L)], [su - 0.04, Math.max(0.05, v - 0.16 - L * 0.8)]])}" fill="${fogM('#22301e', Z)}" opacity="0.55"/>`; }
      }
    }
    // the door: an arched stone surround, the leaf long gone, dark water within; a worn step before it
    if (o2.door) { const u = door, dw = 1.0, dh = 2.05, arc = G.arch(u, u + dw, dh - 0.5, rnd() < 0.5 ? 'round' : 'point', { n: 7 }).map(([a, b]) => [a, b === 0 ? 0 : b]);
      const surround = G.arch(u - 0.18, u + dw + 0.18, dh - 0.5, 'round', { n: 7 }).map(([a, b]) => [a, b === 0 ? 0 : b + 0.18]);
      s2 += `<path d="${Q(surround)}" fill="${fogM('#8a948e', Z)}" stroke="${INK}" stroke-width="${lw}"/><path d="${Q(arc)}" fill="${fogM('#060c0e', Z, 0.4)}" stroke="${INK}" stroke-width="${lw}"/>`;
      s2 += `<path d="${Q([[u - 0.25, 0], [u + dw + 0.25, 0], [u + dw + 0.25, 0.14], [u - 0.25, 0.14]])}" fill="${fogM('#7e8a84', Z)}" stroke="${INK}" stroke-width="${lw}"/>`; }
    // the eaves' shadow along the top, barnacles and silt at the foot
    s2 += `<path d="${Q([[0, h - 0.45], [len, h - 0.45], [len, h], [0, h]])}" fill="#081014" opacity="0.3"/>`;
    const bp = P(...F(len * (0.2 + rnd() * 0.6), 0.25)); s2 += I.barnacles(bp[0], bp[1], k * len * 0.3, 6, Z);
    return s2;
  }
  function townHouse(X0, w, Z0, d, base, seed) {
    const rnd = rng(seed), X1 = X0 + w;
    const st = 2 + Math.floor(rnd() * (base > 3 ? 1.6 : 2.4)), h1 = 2.7, h = h1 * st, yT = base + h, gz = rnd() < 0.55;
    const [wc, kind] = WALLS[Math.floor(rnd() * WALLS.length)], lime = kind === 'lime' || kind === 'frame';
    const roofC = ['#2c3436', '#363c3e', '#3e4440', '#28322f'][Math.floor(rnd() * 4)], rise = (gz ? w : d) / 2 * (0.75 + rnd() * 0.45), ov = 0.35;
    const center = X1 < 0 ? 'right' : 'left';   // the face toward the stair (and the camera)
    const dress = (F, len, door) => () => dressWall(F, len, h, st, h1, wc, Z0, rnd, { lime, door });
    let s3 = G.solid(G.box(X0, X1, base, yT, Z0, Z0 + d, wc, {
      front: dress((u, v) => [X0 + u, base + v, Z0 - 0.02], w, center !== 'left' || rnd() < 0.5),
      left: dress((u, v) => [X0 - 0.02, base + v, Z0 + d - u], d, center === 'left' && rnd() < 0.6),
      right: dress((u, v) => [X1 + 0.02, base + v, Z0 + u], d, center === 'right' && rnd() < 0.6) }), { fog: fogM, stone: !lime });
    // the roof on the walls: two slopes, the gables, the overhang's underside in shadow
    const xa = X0 - ov, xb = X1 + ov, za = Z0 - ov, zb = Z0 + d + ov, yE = yT - 0.1, xm = (X0 + X1) / 2, zm = Z0 + d / 2;
    const roofDeco = ps => { let o3 = ''; for (let k2 = 1; k2 < 9; k2++) { const u = k2 / 9; o3 += `<path d="M${f1(ps[0][0] + (ps[3][0] - ps[0][0]) * u)} ${f1(ps[0][1] + (ps[3][1] - ps[0][1]) * u)} L${f1(ps[1][0] + (ps[2][0] - ps[1][0]) * u)} ${f1(ps[1][1] + (ps[2][1] - ps[1][1]) * u)}" stroke="${INK}" stroke-width="0.5" opacity="0.55"/>`; }
      for (let n = 0; n < 2 + Math.floor(rnd() * 3); n++) { const u = 0.15 + rnd() * 0.7, t = 0.2 + rnd() * 0.6, c = [ps[0][0] + (ps[1][0] - ps[0][0]) * u + (ps[3][0] - ps[0][0]) * t, ps[0][1] + (ps[1][1] - ps[0][1]) * u + (ps[3][1] - ps[0][1]) * t], r2 = Math.max(1.5, Math.abs(ps[1][0] - ps[0][0]) * 0.04);
        o3 += `<path d="M${f1(c[0] - r2)} ${f1(c[1] - r2 * 0.4)} L${f1(c[0] + r2)} ${f1(c[1] - r2 * 0.5)} L${f1(c[0] + r2 * 0.8)} ${f1(c[1] + r2 * 0.6)} L${f1(c[0] - r2 * 0.9)} ${f1(c[1] + r2 * 0.5)} Z" fill="#0a0e10"/>`; }
      return o3; };
    const gableDeco = (u0, v0) => () => { const c = P(...u0), r2 = K(Z0) * 0.22; return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r2)}" fill="${fogM('#0a1214', Z0)}" stroke="${INK}" stroke-width="0.8"/>`; };
    let roof;
    if (gz) roof = [{ pts: [[xa, yE, za], [xa, yE, zb], [xm, yT + rise, zb], [xm, yT + rise, za]], col: roofC, deco: roofDeco, roof: true }, { pts: [[xb, yE, za], [xb, yE, zb], [xm, yT + rise, zb], [xm, yT + rise, za]], col: roofC, deco: roofDeco, roof: true },
      { pts: [[X0, yT, Z0], [X1, yT, Z0], [xm, yT + rise - 0.1, Z0]], col: wc, deco: gableDeco([xm, yT + rise * 0.4, Z0 - 0.03]) }, { pts: [[X0, yT, Z0 + d], [X1, yT, Z0 + d], [xm, yT + rise - 0.1, Z0 + d]], col: wc }];
    else roof = [{ pts: [[xa, yE, za], [xb, yE, za], [xb, yT + rise, zm], [xa, yT + rise, zm]], col: roofC, deco: roofDeco, roof: true }, { pts: [[xa, yE, zb], [xb, yE, zb], [xb, yT + rise, zm], [xa, yT + rise, zm]], col: roofC, deco: roofDeco, roof: true },
      { pts: [[X0, yT, Z0], [X0, yT, Z0 + d], [X0, yT + rise - 0.1, zm]], col: wc, deco: gableDeco([X0 - 0.03, yT + rise * 0.4, zm]) }, { pts: [[X1, yT, Z0], [X1, yT, Z0 + d], [X1, yT + rise - 0.1, zm]], col: wc, deco: gableDeco([X1 + 0.03, yT + rise * 0.4, zm]) }];
    // the overhang's underside, dark, under the eaves on the faces we see
    const und = gz ? [[[xa, yE, za], [X0, yT, Z0], [X1, yT, Z0], [xb, yE, za]]] : [[[xa, yE, za], [xb, yE, za], [X1, yT, Z0], [X0, yT, Z0]]];
    for (const q of und) s3 += `<path d="${p2(q.map(p => P(...p)))}" fill="${fogM('#0a1012', Z0)}" stroke="${INK}" stroke-width="0.5"/>`;
    s3 += G.solid(roof, { fog: fogM });
    // the ridge capping, salt-white along its top
    const r0 = gz ? P(xm, yT + rise, za) : P(xa, yT + rise, zm), r1 = gz ? P(xm, yT + rise, zb) : P(xb, yT + rise, zm);
    s3 += line([r0, r1], Math.max(1.2, K(Z0) * 0.1), fogM('#4a5250', Z0), 1) + line([r0, r1], Math.max(0.6, K(Z0) * 0.04), fogM('#c8ccc0', Z0), 0.6);
    // the chimney stack sitting astride the ridge (its foot hidden in the roof), capped with a projecting course
    if (rnd() < 0.75) { const cw = 0.6, top = yT + rise + 0.9 + rnd() * 0.7, cx2 = gz ? xm : X0 + w * (rnd() < 0.5 ? 0.25 : 0.75), cz2 = gz ? Z0 + d * (0.55 + rnd() * 0.25) : zm;
      s3 += G.solid(G.box(cx2 - cw / 2, cx2 + cw / 2, yT + rise - 0.3, top, cz2 - cw / 2, cz2 + cw / 2, fogM('#4e5856', Z0)), { fog: fogM, stone: true });
      s3 += G.solid(G.box(cx2 - cw / 2 - 0.08, cx2 + cw / 2 + 0.08, top, top + 0.14, cz2 - cw / 2 - 0.08, cz2 + cw / 2 + 0.08, fogM('#5e6866', Z0)), { fog: fogM }); }
    // weed streaming up from the eaves, as everything here does
    s3 += I.kelp(xm + (rnd() - 0.5) * w * 0.6, yE, za - 0.05, 0.4 + rnd() * 0.8, { w: 0.05, col: fogM('#1e2a1c', Z0) });
    return s3;
  }
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  const items = [];
  let hseed = 700; TER.forEach(([Zt, base, hw], ti) => { let X = -hw - R() * 3; while (X < hw) { const w = 3.6 + R() * 2.6, d = 5 + R() * 2, gap = 0.9 + R() * 1.2; const zOff = R() * 1.6; if (!(X + w > -6.8 - ti * 0.6 && X < 6.8 + ti * 0.6)) items.push(['house', X, w, Zt + 0.8 + zOff, d, base, hseed++]); X += w + gap; } });
  // the parish church: nave and broken spire on the third terrace, left
  items.push(['church', -24, 0, 34, 0, 4.8]);
  items.sort((a, b) => b[3] - a[3]);
  // terrace retaining walls (drawn just in front of each terrace's houses) and the stairs between terraces
  const walls = TER.map(([Zt, base, hw], ti) => [Zt, () => { const at = (s2, t) => [-hw - 10 + s2, base - 3.2 + t, Zt]; let o2 = ''; for (const [x0, x1] of [[-hw - 10, -SW - 1.2], [SW + 1.2, hw + 10]]) { const at = (s2, t) => [x0 + s2, base - 3.2 + t, Zt]; o2 += ashlar(at, x1 - x0, 3.2, mix(fogM('#46524f', Zt), MURK, 0.35), { scale: 1.2, rough: true, vary: 0.2, mortar: 0.55 }) + hatch3(at, 0, x1 - x0, 0, 3.2, 0.7, { op: 0.35 }) + line([P(x0, base, Zt), P(x1, base, Zt)], Math.max(1, K(Zt) * 0.08), fogM('#7a8478', Zt), 0.7); } return o2; }]);
  // each terrace's retaining wall drawn in its place among the houses, far to near: in front of its own terrace's houses,
  // behind the nearer terraces' (rework: the town climbs, so the walls stand behind the houses below them)
  for (let ti = TER.length - 1; ti >= 0; ti--) { const [Zt, base, hw] = TER[ti], Zn = ti + 1 < TER.length ? TER[ti + 1][0] : Zt + 14;
    for (const [x0, x1] of [[-hw - 10, -SW - 1.2], [SW + 1.2, hw + 10]]) raw(`<path d="${p2([P(x0, base, Zt), P(x1, base, Zt), P(x1, base, Zn), P(x0, base, Zn)])}" fill="${fogM('#3e4a48', Zt)}"/>`); }
  let wi = walls.length - 1;
  for (const it of items) {
    while (wi >= 0 && walls[wi][0] > it[3]) { raw(walls[wi][1]()); wi--; }
    if (it[0] === 'church') { const [, X, , Z, , base] = it; raw(G.solid(G.box(X, X + 7, base, base + 6, Z, Z + 12, '#4e5a58'), { fog: fogM }) + G.solid([{ pts: [[X - 0.3, base + 5.9, Z - 0.3], [X - 0.3, base + 5.9, Z + 12.3], [X + 3.5, base + 9, Z + 12.3], [X + 3.5, base + 9, Z - 0.3]], col: '#2a3234' }, { pts: [[X + 7.3, base + 5.9, Z - 0.3], [X + 7.3, base + 5.9, Z + 12.3], [X + 3.5, base + 9, Z + 12.3], [X + 3.5, base + 9, Z - 0.3]], col: '#2a3234' }, { pts: [[X - 0.3, base + 5.9, Z - 0.3], [X + 7.3, base + 5.9, Z - 0.3], [X + 3.5, base + 9, Z - 0.3]], col: '#4e5a58' }], { fog: fogM }));
      const tz = Z - 3, tw = [[X + 2, base], [X + 5, base], [X + 5, base + 15], [X + 4.6, base + 17.5], [X + 3.9, base + 21], [X + 3.2, base + 18.2], [X + 2, base + 16]].map(([x, y]) => P(x, y, tz)); raw(cel(tw, { Z: tz, fill: fogM('#4a5654', tz), band: 1, tex: 'url(#mottle)', texOp: 0.4 }) + hatch3((s2, t) => [X + 3.5 + s2, base + t, tz], 0, 1.5, 0, 16, 0.8, { op: 0.35 }));
      raw(`<path d="${p2(G.arch(X + 3, X + 4, base + 12, 'point', { n: 4 }).map(([x, y]) => P(x, y === 0 ? base + 11 : y, tz - 0.01)))}" fill="${fogM('#0e1618', tz)}"/>`);
      raw(BK.tornVoid((s2, t) => [X + 2 + s2, base + t, tz - 0.02], 1.6, 17.6, 0.6, 0.85, { rot: 0.2, lobes: [[0.5, 0.3, 0.6]], fray: [[0.4, 3, 0.3]], depth: 0.4, cut: fogM('#2a3436', tz), fissures: 1 }).svg); continue; }
    const [, X, w, Z, d, base, sd] = it; raw(townHouse(X, w, Z, d, base, sd));
  }
  while (wi >= 0) { raw(walls[wi][1]()); wi--; }
  // (rework: the small stairs between the terraces went with the old street; the Sea Stair is the way up now)
  // drowned laundry lines between upper windows of neighbours: the washing streams upward, as cloth does under water
  UPPER.sort((a, b) => a[3] - b[3] || a[0] - b[0]);
  for (let i = 0; i < UPPER.length - 1; i++) { const a = UPPER[i], b = UPPER[i + 1]; if (a[3] !== b[3] && Math.abs(a[2] - b[2]) > 3) continue; if (Math.abs(b[0] - a[0]) > 6 || Math.abs(b[0] - a[0]) < 1.2 || R() < 0.45) continue;
    const A = P(a[0], a[1], a[2] - 0.1), B = P(b[0], b[1], b[2] - 0.1), sag = K(a[2]) * 0.2; raw(G.hang(A, B, sag, 0.6, fogM('#4a4234', a[2])));
    for (let k = 1; k < 5; k++) { if (R() < 0.3) continue; const u = k / 5, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * sag, cw = K(a[2]) * (0.25 + R() * 0.2), ch = K(a[2]) * (0.4 + R() * 0.4), lean = (R() - 0.3) * cw;
      raw(cel([[x - cw / 2, y], [x + cw / 2, y], [x + cw / 2 + lean, y - ch], [x + lean * 0.5, y - ch * 1.15], [x - cw / 2 + lean, y - ch * 0.9]], { Z: a[2], fill: fogM(['#8a9088', '#5a6a72', '#9a9478', '#6a5a4a'][Math.floor(R() * 4)], a[2]), band: 0.8, inkW: 0.5 })); } }
  // (rework 2: the boats lodged on roofs went; they read as floating)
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
  // the landing's parapet either side of the stair's foot: a low wall with a moulded coping over the drop to the town
  for (const sd of [-1, 1]) { const xa = sd * (SW + 0.75), xb = sd * 16, ys = 0.95, Zp = EDGE + 0.05;
    const at = (s2, t) => [Math.min(xa, xb) + s2, t, Zp];
    raw(ashlar(at, Math.abs(xb - xa), ys, sf('#56625f', Zp), { scale: 0.45, rough: true, vary: 0.2, mortar: 0.5 }) + hatch3(at, 0, Math.abs(xb - xa), 0, ys, 0.7, { op: 0.3 }));
    raw(cel([P(xa, ys, Zp - 0.1), P(xb, ys, Zp - 0.1), P(xb, ys + 0.16, Zp - 0.1), P(xa, ys + 0.16, Zp - 0.1)], { Z: Zp, fill: sf('#76867f', Zp), band: 1, inkW: 0.7 }) + line([P(xa, ys + 0.16, Zp - 0.1), P(xb, ys + 0.16, Zp - 0.1)], 1, sf('#c4ccc0', Zp), 0.6));
    for (let k = 0; k < 5; k++) raw(I.barnacles(...P(xa + sd * (1 + R() * 10), 0.2 + R() * 0.5, Zp - 0.12), K(Zp) * 0.2, 5, Zp)); }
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
// it is all under the sea: the surface's light falling in a moving net of caustics over the landing, the stair's treads
// and the house fronts; a shoal turning over the town; weed streaming from every sill in the current
{ let cn = ''; for (let i = 0; i < 260; i++) { const X = -14 + R() * 28, Z = 3.6 + Math.pow(R(), 1.2) * 30, Y = Z < EDGE ? 0.01 : stairY(Z) + 0.01, a = P(X, Y, Z), l = K(Z) * (0.4 + R() * 0.7), b2 = R() * 3; cn += `M${f1(a[0])} ${f1(a[1])} q${f1(l * 0.3)} ${f1(-l * 0.08 * Math.sin(b2))} ${f1(l * 0.6)} ${f1(l * 0.03)} t${f1(l * 0.5)} ${f1(-l * 0.04)} `; }
  raw(S.GLOW(`<path d="${cn}" stroke="#dcece4" stroke-width="1.1" fill="none" opacity="0.28"/>`)); }
{ const shoal = (cx, cy, n, sz, op) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * 5 + R() * 0.6, rr = 20 + R() * 70, x = cx + Math.cos(a) * rr * 1.8, y = cy + Math.sin(a) * rr * 0.45, s2 = sz * (0.7 + R() * 0.5), d = R() < 0.5 ? 1 : -1; o += `<path d="M${f1(x - s2 * d)} ${f1(y)} q${f1(s2 * 0.8 * d)} ${f1(-s2 * 0.35)} ${f1(s2 * 1.6 * d)} 0 q${f1(-s2 * 0.8 * d)} ${f1(s2 * 0.35)} ${f1(-s2 * 1.6 * d)} 0 Z M${f1(x + s2 * 0.55 * d)} ${f1(y)} l${f1(s2 * 0.5 * d)} ${f1(-s2 * 0.3)} l0 ${f1(s2 * 0.6)} Z" fill="#1a2a2c" opacity="${op}"/>`; } return o; };
  raw(shoal(1040, 70, 34, 6, 0.55) + shoal(1180, 120, 18, 4, 0.4) + shoal(360, 150, 14, 3.5, 0.35)); }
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
