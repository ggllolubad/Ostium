// World V, the Crucible (ruler), redrawn (2026-12-23). "It was tipped to pour the great bell when the storm struck. It has been
// pouring ever since, and the bell is not finished." Same idea and layout as before: the great pot tipped on its trunnion, hung
// from the crane by a bail and two welded chains, its three pourers fast to the tipping bar. What is new is that everything is held:
// the bar is socketed into the base band, the stream leaves the lowest point of the lip and falls plumb into the runner cup of the
// bell's own clay mould, which stands on the floor bound in hoops, and the ladder leans on the mould. The metal in the pot lies level.
// Geometry: the pot is a real round pot. u runs down its axis from base to mouth, v across it; ring(u) is the circle there, seen a
// little end-on. Bands, crusts, the rim and the mouth are all taken from it. Bones as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, P, HOT, F3, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const S = 2.6, GY = 2166;

function crucible() {
  const f = G.big(new Fig(G.foeBase(520, { groundY: GY, grimeY: 2020, inkW: 4, inkHeavy: 8.5, wobble: 4, shadowTint: '#1a100e' })), S);
  const IR = P.iron, CL = { c: '#54463e', d: '#2e2522', dd: '#140f0e', l: '#8a7667', h: '#c9b49e' }, B = (p, o = {}) => G.bronze(f, p, Object.assign({ s: S, facet: 20, col: IR }, o)), rv = (l, r = 3.4, c = IR) => G.rivets(f, l, r * S, c), al = G.alongLine, FL = (p, c, op) => f.flat(p, c, { op });
  const B0 = [1100, 300], pA = 0.9, pF = frame(B0, pA, 1), e = 0.28, MU = 1030;
  const prof = [[0, 400], [50, 486], [180, 552], [420, 584], [650, 572], [850, 546], [960, 552], [1000, 574], [MU, 580]];
  const r = u => { for (let i = 1; i < prof.length; i++) if (u <= prof[i][0]) { const [u0, r0] = prof[i - 1], [u1, r1] = prof[i]; return r0 + (r1 - r0) * (u - u0) / (u1 - u0); } return prof[prof.length - 1][1]; };
  const ring = (u, t0 = -90, t1 = 90, n = 18, k = 1) => { const R = r(u) * k, o = []; for (let i = 0; i <= n; i++) { const t = (t0 + (t1 - t0) * i / n) * Math.PI / 180; o.push(pF([[u + e * R * Math.cos(t), R * Math.sin(t)]])[0]); } return o; };
  const uv = p => { const q = rot(sub(p, B0), -pA), v = q[1], R = r(Math.max(0, Math.min(MU, q[0]))); return [q[0] - e * Math.sqrt(Math.max(0, R * R - v * v)), v / R]; };
  const TR = pF([[500, 0]])[0], hook = [1500, -900], lipP = pF([[MU + 14, 584]])[0], spout = [1240.3, 1554.6], barRoot = [743.6, 633.8], barEnd = [40, 590];
  f.joint('swing', hook).joint('pot', TR, 'swing').joint('bar', barRoot, 'pot').joint('pour', spout, 'pot').joint('chains', hook, 'swing');
  const PX = [160, 400, 630].map(x => [x, lerp(barEnd, barRoot, (x - barEnd[0]) / (barRoot[0] - barEnd[0]))[1]]);
  PX.forEach((h, i) => f.joint(`pourer_${i + 1}`, h, 'bar').joint(`legs_${i + 1}`, add(h, [0, 548 * [1, 0.98, 1.02][i]]), `pourer_${i + 1}`)); f.joint('bucket', [645.1, 627.7], 'bar');
  const CX = 1246, CY = 1868;   // the runner cup, plumb under the lip

  // ================= root: the bell's mould, standing on the casting floor
  f.bone('root');
  G.floor(f, [1240, GY - 6], 800, 34, { bits: 0 });
  { // spilt bronze gone cold round the mould's foot, still hot at the middle
    const pool = [[640, GY - 8], [760, GY - 34], [900, GY - 30], [1240, GY - 44], [1560, GY - 32], [1720, GY - 38], [1880, GY - 10], [1700, GY + 14], [1240, GY + 20], [800, GY + 14]]; G.crust(f, pool, { size: 40, col: { c: '#6a4c2c', d: '#3a2819', dd: '#1a110b', l: '#a87c48', h: '#e8c080' }, heat: p => Math.max(0, 0.95 - Math.abs(p[0] - 1330) / 330), gapHot: 13, edgeW: 5 });
    const md = [[846, GY - 6, 1], [872, GY - 60], [930, GY - 140], [980, GY - 200], [1040, GY - 244], [1120, GY - 262], [1246, GY - 268], [1372, GY - 262], [1452, GY - 244], [1512, GY - 200], [1562, GY - 140], [1620, GY - 60], [1646, GY - 6, 1]], cx = 1246;
    const mlit = p => ((p[0] - cx) / 400) * 0.9 - 0.05;
    G.crust(f, md, { size: 62, col: CL, lit: mlit, heat: p => Math.max(0, 1 - G.dline(p, [[1246, GY - 268], [1270, GY - 200], [1236, GY - 130], [1290, GY - 60], [1270, GY]]) / 46, 0.7 - G.dline(p, [[1270, GY - 200], [1380, GY - 150], [1420, GY - 90]]) / 40), gap: 4, gapHot: 14, ink: 2.6, edgeW: 7 });
    clip(f, md, () => { FL([[830, GY - 280], [1040, GY - 280], [1010, GY - 180], [990, GY], [830, GY]], CL.dd, 0.55); for (const x of [1100, 1180, 1430, 1500]) f.stroke([[x, GY - 250], [x + (x - cx) * 0.12, GY - 130], [x + (x - cx) * 0.2, GY - 10]], 12, CL.dd, { op: 0.4 }); });
    for (const [y, hw, b] of [[GY - 196, 270, 22], [GY - 108, 342, 26], [GY - 30, 388, 26]]) { const h = [-1, -0.6, -0.2, 0.2, 0.6, 1].map(t => [cx + hw * t, y + b * (1 - t * t)]); f.line(h, 40, INK); f.line(h, 32, IR.c); f.line(h.map(q => add(q, [0, -10])), 5, IR.h, { op: 0.55 }); f.line(h.map(q => add(q, [0, 10])), 8, IR.dd, { op: 0.6 }); f.line(h.slice(0, 3), 32, IR.dd, { op: 0.5 }); rv(al(h, 9, 0.04, 0.96), 2.8); }
    // where the clay has fallen away: the bell itself, bronze, with the first letters of its legend
    { const gap = [[1330, GY - 196], [1372, GY - 214], [1420, GY - 206], [1452, GY - 214], [1486, GY - 186], [1516, GY - 176], [1530, GY - 142], [1500, GY - 128], [1440, GY - 122], [1396, GY - 128], [1352, GY - 122], [1340, GY - 156]].map(q => [...q, 1]); f.flat(gap.map(q => add(q, [-7, 9])), '#0b0706'); B(gap, { col: P.bronze, rim: 0, facets: 0, shade: 0 }); clip(f, gap, () => { FL([[1310, GY - 230], [1392, GY - 226], [1380, GY - 110], [1310, GY - 110]], P.bronze.d, 0.75); FL([[1440, GY - 220], [1480, GY - 210], [1500, GY - 110], [1450, GY - 110]], P.bronze.l, 0.65); for (const y of [-186, -178, -140]) { f.line([[1320, GY + y], [1430, GY + y + 5], [1540, GY + y - 2]], 5, P.bronze.dd, { op: 0.8 }); f.line([[1320, GY + y - 5], [1430, GY + y], [1540, GY + y - 7]], 2.6, P.bronze.h, { op: 0.6 }); }
G.letters(f, 'VOX', u => [1486 - 100 * u, GY - 160, 1], 12, 12, q => { f.line(q.map(z => add(z, [-2, 2])), 7, '#3a2412', { straight: true }); f.line(q, 3.6, P.bronze.h, { straight: true }); }); }); f.line([...gap, gap[0]], 7, INK, { straight: true }); }
    // the runner cup: fired clay, brim-full
    const cup = [[CX - 106, CY - 34], [CX + 106, CY - 38], [CX + 84, CY + 14], [CX + 62, CY + 46], [CX - 62, CY + 46], [CX - 84, CY + 14]]; f.part(cup, { fill: CL.c, shadow: CL.dd, light: CL.l, shade: 0.4, maxShade: 26, inkW: 5, inkHeavy: 8, hatch: false }); G.heatOn(f, [[CX - 90, CY - 30], [CX + 92, CY - 34], [CX + 70, CY + 6], [CX - 70, CY + 8]], 0.8, [[CX - 50, CY - 30], [CX + 60, CY - 32], [CX + 40, CY - 6], [CX - 40, CY - 6]]);
    f.flat(ell([CX, CY - 36], 104, 20, -0.02, 20), HOT.deep, { stroke: INK, sw: 5 }); f.flat(ell([CX, CY - 36], 86, 14, -0.02, 18), HOT.mid); f.flat(ell([CX + 4, CY - 36], 58, 9, 0, 16), HOT.hot); G.drips(f, [[CX - 74, CY + 2, 70, 15], [CX + 66, CY - 2, 98, 17, 1], [CX - 40, CY + 26, 46, 12], [CX + 96, CY - 24, 60, 12]], { col: { c: '#8a5c2c', d: '#4c3019', dd: '#24150c', l: '#c08a48', h: '#ffdf9c' } });
    // the ladder: leaned on the mould's shoulder, its side burnt, two rungs gone
    const a = [[760, GY - 4], [1002, 1742]], b = [[852, GY + 2], [1078, 1752]], wd = { c: '#7a5c38', d: '#42301e', dd: '#1c130c', l: '#ae8850', h: '#dcb87a' };
    for (let i = 1; i < 9; i++) { if (i === 4 || i === 6) { f.line([lerp(...a, i / 9), add(lerp(...a, i / 9), [34, 12])], 17, INK); f.line([lerp(...a, i / 9), add(lerp(...a, i / 9), [32, 11])], 10, wd.c); continue; } const q = [lerp(...a, i / 9), lerp(...b, i / 9)]; f.line(q, 19, INK); f.line(q, 12, wd.c); f.line(q.map(z => add(z, [0, -3])), 3, wd.l, { op: 0.8 }); }
    for (const [l, k] of [[a, 0], [b, 1]]) { G.bar(f, l, 24, wd, { straight: true }); f.line([lerp(...l, 0.62), lerp(...l, 1)], 24, '#100b08', { op: 0.72 }); f.line([lerp(...l, 0.62), lerp(...l, 0.8)], 5, HOT.deep, { op: 0.9, dash: '18 12 6 14' }); }
    G.clog(f, [560, GY - 60], 170, GY - 2, wd); }

  // ================= the chains: every link welded into the next
  f.bone('chains');
  for (const [dx, d] of [[70, 1], [-58, 0]]) { const c = d ? { c: '#38363a', d: '#1e1d20', dd: '#0d0c0e', l: '#66656a', h: '#9a9a98' } : IR, a = [1450 + dx, -10], z = [1500 + dx * 0.5, -910]; G.links(f, [a, lerp(a, z, 0.5), z], 47, c, { rust: true }); for (let i = 1; i < 9; i++) { const q = lerp(a, z, (i + 0.2) / 9); G.blobs(f, [[q[0] + (f.r() - 0.5) * 22, q[1], 15 + f.r() * 8, i % 3 === 0 ? 0.5 : 0]], { col: IR }); } }

  // ================= the pot
  f.bone('pot');
  const top = prof.map(([u]) => pF([[u, -r(u)]])[0]), bot = prof.map(([u]) => pF([[u, r(u)]])[0]), rimO = ring(MU, -90, 90, 20, 1.0), base = ring(0, 90, 270, 14).slice(1, -1), pot = [...top, ...rimO.slice(1, -1), ...bot.slice().reverse(), ...base];
  {
    const cr = [[[420, -0.8], [470, -0.3], [560, 0.0], [640, 0.3], [700, 0.72]], [[560, 0.0], [700, -0.12], [820, -0.02], [930, 0.12]], [[180, -0.6], [260, -0.2], [250, 0.2], [340, 0.5], [320, 0.86]], [[250, 0.2], [420, 0.24], [560, 0.0]], [[340, 0.5], [520, 0.62], [640, 0.3]]].map(l => l.map(([u, v]) => pF([[u + e * r(u) * Math.sqrt(1 - v * v), v * r(u)]])[0]));
    const heat = p => { const [u] = uv(p); return Math.max(0, 1.12 - Math.max(0, u + 40) / 230, 1 - Math.min(...cr.map(l => G.dline(p, l))) / 32); };
    G.crust(f, pot, { size: 74, col: CL, thin: 0.3, lit: p => { const v = uv(p)[1]; return -v * 0.95 - 0.12; }, heat, gap: 4.6, gapHot: 17, ink: 3, edgeW: 9 });
    clip(f, pot, () => { // the turned-away side in one dark with an edge, a deeper one inside it, reflected furnace light along the very edge
      const strip = (v0, v1) => [...prof.map(([u]) => pF([[u + e * r(u) * Math.sqrt(1 - Math.min(1, v0 * v0)), v0 * r(u)]])[0]), ...prof.slice().reverse().map(([u]) => pF([[u + e * r(u) * Math.sqrt(Math.max(0, 1 - Math.min(1, v1 * v1))), v1 * r(u)]])[0])];
      FL(strip(0.36, 1.2), '#120b0a', 0.42); FL(strip(0.7, 1.2), '#0c0706', 0.42); FL(strip(-0.86, -0.58), CL.h, 0.13);
      FL([...ring(620, 40, 90, 8), ...ring(1030, 50, 90, 8).reverse()], HOT.deep, 0.42); FL([...ring(840, 58, 90, 8), ...ring(1030, 60, 90, 8).reverse()], HOT.mid, 0.36);
      for (const [u, v, a, l] of [[330, -0.5, 1.2, 150], [660, -0.5, 0.4, 170], [600, 0.1, 2.8, 150], [900, 0.3, 3.6, 130]]) G.fern(f, pF([[u + e * r(u) * Math.sqrt(1 - v * v), v * r(u)]])[0], a, l, 6, { metal: true, depth: 3 }); });
    // iron bands, shrunk on hot: each runs round the pot, so it is an arc; its two ends turn out of sight
    const bandAt = (u, w, o = {}) => { const o1 = ring(u - w / 2, -90, 90, 16, 1.018), o2 = ring(u + w / 2, -90, 90, 16, 1.018), pts = [[...o1[0], 1], ...o1.slice(1, -1), [...o1[16], 1], [...o2[16], 1], ...o2.slice(1, -1).reverse(), [...o2[0], 1]]; f.line(o2.map(q => add(q, rot([13, 0], pA))), 22, '#0c0706', { op: 0.55 });
      B(pts, { rim: 3, facet: 17, after: c => { FL([...o1.slice(9), ...o2.slice(9).reverse()], c.dd, 0.55); FL([...o1.slice(12), ...o2.slice(12).reverse()], '#0b0808', 0.5); FL([...o1.slice(1, 5), ...o2.slice(1, 5).reverse()], c.l, 0.5); FL([...o1.slice(2, 4), ...o2.slice(2, 4).reverse()], c.h, 0.35); if (o.hot) FL([...o1.slice(0, 17), ...o2.slice(0, 17).reverse()], HOT.deep, 0.4); if (o.after) o.after(); } }); rv(al(ring(u, -78, 78, 16, 1.018), o.n || 11), 4.4); };
    bandAt(150, 62, { hot: true }); bandAt(392, 74); bandAt(690, 74); bandAt(930, 60);
    // struck where the bands cross the light: metal run down from the rivets
    for (const [u, v, l] of [[392, -0.42, 90], [690, -0.1, 120], [690, 0.36, 80], [930, -0.5, 60], [392, 0.2, 70]]) { const q = pF([[u + 36 + e * r(u) * Math.sqrt(1 - v * v), v * r(u)]])[0]; G.drips(f, [[q[0], q[1], l, 13, u === 690 ? 1 : 0]], { col: IR }); }
    // the pourers' tally, chalked on the second band; the guild's hammer struck into the one below it; a hammer wedged under it
    { const q0 = al(ring(392, -58, -24, 8, 1.018), 9); q0.forEach((q, i) => { const d = rot([i % 5 === 4 ? 0 : 22, i % 5 === 4 ? 30 : 0], pA); f.line([sub(q, d), add(q, d)], 5, '#d8d2c2', { op: 0.75, straight: true }); });
      const c = pF([[690 + e * 572 * 0.93, -0.36 * 572]])[0], M = frame(c, pA - 1.2, 1); f.flat(M([[-30, -22, 1], [30, -22, 1], [30, 0, 1], [8, 0, 1], [8, 30, 1], [-8, 30, 1], [-8, 0, 1], [-30, 0, 1]]), '#0e0b0c'); f.line(M([[-28, 3], [-10, 3]]), 4, IR.h, { straight: true }); f.line(M([[-26, -25], [28, -25]]), 3, IR.h, { op: 0.8, straight: true });
      const h0 = pF([[430 + e * 580 * 0.96, 0.24 * 580]])[0], K = frame(h0, pA + 0.5, 1); G.bar(f, K([[-10, 0], [210, 14]]), 24, { c: '#7a5c38', dd: '#1c130c', h: '#cda468' }); B(K([[-46, -52, 1], [2, -56, 1], [6, 54, 1], [-42, 58, 1]]), { facets: 0, rim: 2 }); }
    // the trunnion: a cast boss riveted over the middle band, the pin through it, the near arm of the bail on the pin
    f.flat(ell(add(TR, [-14, 18]), 176, 168, 0, 20), '#0c0706', { op: 0.55 });
    B(ell(TR, 162, 156, 0, 20), { facet: 22, rim: 5, after: c => { FL([[-170, -60], [-40, -40], [-20, 60], [60, 170], [-170, 170]].map(q => add(TR, q)), c.d, 0.75); FL([[10, -140], [110, -100], [140, 0], [80, 10], [40, -60]].map(q => add(TR, q)), c.l, 0.5); } }); rv(Array.from({ length: 8 }, (_, i) => add(TR, rot([130, 0], i * Math.PI / 4 + 0.2))), 5);
    f.bone('chains');   // the bail hangs from the chains and the pot turns in it
    const ba = [[1396, -70, 1], [1510, -70, 1], [1500, 200], [1490, 460], [1496, 640], [1470, 760], [1412, 792], [1352, 760], [1330, 660], [1362, 460], [1386, 200]]; B(ba, { rim: 5, facet: 24, after: c => { FL([[1300, -80], [1430, -80], [1424, 300], [1400, 560], [1390, 800], [1300, 800]], c.d, 0.75); FL([[1300, -80], [1404, -80], [1398, 300], [1370, 560], [1350, 800], [1300, 800]], c.dd, 0.5); FL([[1462, -50], [1494, -50], [1482, 300], [1476, 600], [1450, 600], [1458, 300]], c.l, 0.5); G.fern(f, [1450, 20], 1.6, 190, 7, { metal: true, depth: 4 }); } }); rv([[1452, -20], [1448, 120], [1440, 280], [1432, 440]], 5.4);
    B([[1370, -110, 1], [1540, -112, 1], [1552, -40, 1], [1362, -36, 1]], { rim: 4 }); rv([[1400, -74], [1512, -76]], 6);
    G.blobs(f, [[1392, -40, 24, 0.5], [1512, -30, 20]], { col: IR });
    f.bone('pot');
    f.flat(ell(add(TR, [4, 4]), 70, 70, 0, 8).map(q => [...q, 1]), IR.c, { stroke: INK, sw: 9 }); f.flat(ell(add(TR, [14, -8]), 48, 46, 0, 8).map(q => [...q, 1]), IR.l); f.line([add(TR, [-36, 30]), add(TR, [40, -26])], 9, INK, { straight: true }); G.blobs(f, [[TR[0] - 78, TR[1] + 62, 26, 0.6], [TR[0] + 70, TR[1] + 78, 20]], { col: IR }); }

  // ---- the mouth: a thick lip, the wall inside it lit from below, the bronze lying dead level in it
  { const c = pF([[MU, 0]])[0], R = r(MU), full = (k, du = 0) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2; return pF([[MU + du + e * R * k * Math.cos(t), R * k * Math.sin(t)]])[0]; });
    const lip = full(1.07, 26), inn = full(0.9, 20);
    f.flat(full(1.07, 0), CL.dd, { stroke: INK, sw: 8 });
    G.crust(f, lip, { size: 46, col: CL, lit: p => { const v = rot(sub(p, c), -pA)[1] / R; return -v * 1.0 + 0.1; }, heat: p => Math.max(0, 1 - E.len(sub(p, lipP)) / 330), gap: 4, gapHot: 14, ink: 3, edgeW: 9 });
    f.flat(inn, '#170b08', { stroke: INK, sw: 9 });
    clip(f, inn, () => { const yL = 1384;
      FL(full(0.92, -40), '#2a120a', 1); // the far wall, courses of clay lit by the metal
      FL([[1240, 1090], [1480, 960], [1760, 1010], [1900, 900], [1960, 1000], [1700, 1300], [1500, 1460], [1240, 1520]], '#4c260f', 0.95); FL([[1240, 1180], [1420, 1080], [1600, 1130], [1720, 1080], [1700, 1240], [1540, 1420], [1240, 1500]], HOT.deep, 0.95); FL([[1240, 1270], [1400, 1190], [1540, 1240], [1620, 1210], [1580, 1330], [1240, 1460]], HOT.mid, 0.95); FL([[1260, 1330], [1390, 1280], [1500, 1320], [1540, 1306], [1520, 1390], [1260, 1420]], HOT.hot, 0.9);
      for (const [a, b] of [[[1500, 960], [1420, 1290]], [[1650, 940], [1540, 1290]], [[1800, 880], [1660, 1220]], [[1930, 800], [1780, 1100]]]) f.stroke([a, add(lerp(a, b, 0.5), [14, 0]), b], 16, '#170b08', { op: 0.6 });
      // the pool: a level face, crusting over in plates that drift to the lip
      FL([[1200, yL], [1620, yL], [1560, yL + 60], [1400, yL + 170], [1200, yL + 170]], HOT.hot, 1); FL([[1200, yL + 8], [1560, yL + 8], [1480, yL + 60], [1300, yL + 130], [1200, yL + 130]], HOT.white, 0.95); for (const q of [[[1470, yL + 6], [1580, yL + 4], [1552, yL + 26], [1480, yL + 28]], [[1380, yL + 18], [1430, yL + 14], [1440, yL + 32], [1394, yL + 38]], [[1500, yL + 34], [1530, yL + 34], [1510, yL + 50]]]) { f.flat(q.map(z => [...z, 1]), '#5a2a12'); f.line([q[0], q[1]], 4, '#2a120a', { straight: true }); } f.line([[1200, yL], [1640, yL]], 6, '#fffbe6', { straight: true }); });
    // slag frozen in curtains from the upper lip; sparks
    for (const [t, l, w, h] of [[76, 90, 15, 1], [67, 150, 18, 0], [59, 80, 13, 0], [49, 190, 20, 1], [41, 100, 15, 0], [28, 150, 18, 0], [19, 76, 13, 1], [4, 120, 16, 0], [-14, 70, 13, 0]]) { const a = t * Math.PI / 180, q = pF([[MU + 26 + e * R * 1.07 * Math.cos(a), R * 1.07 * Math.sin(a)]])[0]; G.drips(f, [[q[0], q[1] - 6, l, w, h]], { col: CL }); }
    // the skimming rod, hooked over the lip and fused there
    { const tp = pF([[MU + 20, -R * 1.05]])[0], q = [[-34, 40], [-30, -16], [2, -40], [34, -14], [38, 60], [34, 470]].map(z => add(tp, z)); f.line(q, 27, INK); f.line(q, 17, IR.c); f.line(q.slice(3).map(z => add(z, [5, 0])), 4, IR.h, { op: 0.8 }); f.line([add(tp, [-16, -30]), add(tp, [10, -34])], 4, IR.h, { op: 0.8 });
      f.part([[-34, 462], [100, 458], [90, 506], [60, 534], [6, 534], [-22, 508]].map(z => add(tp, z)), { fill: IR.c, shadow: IR.dd, light: IR.l, shade: 0.4, maxShade: 22, inkW: 5, inkHeavy: 9, hatch: false }); f.flat(ell(add(tp, [33, 461]), 66, 11, -0.02, 14), '#141012', { stroke: INK, sw: 5 }); G.drips(f, [[tp[0] + 20, tp[1] + 530, 70, 12, 1]], { col: CL }); }
    // the spout: the lip broken down where it pours
    const sp = [add(lipP, [-70, -30]), add(lipP, [-14, -66]), add(lipP, [70, -40]), add(lipP, [84, 20]), add(lipP, [40, 56]), add(lipP, [-52, 60]), add(lipP, [-84, 20])]; G.crust(f, sp, { size: 30, col: CL, heat: () => 0.85, gapHot: 11, ink: 3, edgeW: 7 }); }

  // ================= the stream: leaves the lip, draws in, twists, and drives into the cup
  f.bone('pour');
  { const x0 = lipP[0] + 6, y0 = lipP[1] - 26, C = [[x0 + 16, y0 - 6], [x0 + 2, y0 + 54], [CX - 6, y0 + 150], [CX + 3, y0 + 250], [CX - 2, CY - 38]], W = [60, 50, 37, 31, 40]; G.aura(f, [CX, CY - 60], 250, 0.42); G.aura(f, [CX, 1640], 190, 0.26);
    const lay = (k, dx, col, st) => f.flat([...C.map((q, i) => add(q, [W[i] * k + dx + (i % 2 ? 4 : -3) * k, 0])), ...C.map((q, i) => add(q, [-W[i] * k + dx + (i % 2 ? -3 : 4) * k, 0])).reverse()], col, st);
    lay(1.06, 0, HOT.deep, { stroke: INK, sw: 6 }); lay(0.84, 2, HOT.mid); lay(0.6, 5, HOT.hot); lay(0.3, 8, HOT.white);
    for (const l of [[[-34, 70], [-14, 140], [-22, 220]], [[30, 120], [12, 200], [18, 280]], [[-20, 230], [-6, 290], [-14, 330]]]) f.stroke(l.map(([x, y]) => [CX + x, y0 + y]), 11, '#7a3210', { op: 0.75 });
    const sp = [[-92, 4], [-78, -30], [-60, -12], [-50, -62], [-34, -22], [-14, -46], [6, -18], [30, -58], [42, -20], [66, -40], [74, -10], [94, 4], [50, 12], [-50, 12]].map(([x, y]) => [CX + x, CY - 36 + y]); f.flat(sp.map((q, i) => [...q, i % 2 ? 1 : 0]), HOT.mid, { stroke: INK, sw: 4 }); f.flat(sp.map(([x, y]) => [CX + (x - CX) * 0.66, CY - 34 + (y - CY + 36) * 0.62]), HOT.white);
    G.sparks(f, [CX, CY - 56], -Math.PI / 2, 2.7, 34, 60, 250, 3.4); G.sparks(f, [x0 + 20, y0 + 20], 1.1, 1.6, 12, 40, 150, 3); for (const [x, y, q] of [[-84, 180, 9], [76, 230, 8], [-60, 270, 6], [92, 120, 6]]) { f.flat(ell([CX + x, y0 + y], q, q * 1.7, 0, 9), HOT.mid, { stroke: INK, sw: 3 }); f.flat(ell([CX + x + 1, y0 + y - 2], q * 0.45, q * 0.9, 0, 7), HOT.white); } }

  // ================= the tipping bar, socketed into the base band, and what hangs on it
  f.bone('bar');
  { const sk = [[690, 570, 1], [850, 520, 1], [900, 590], [872, 700], [700, 700, 1]]; B(sk, { rim: 5 }); rv([[720, 600], [820, 566], [728, 672], [836, 660]], 5.4); G.bar(f, [barEnd, barRoot], 40, IR, { straight: true }); B([[18, 556, 1], [58, 556, 1], [62, 626, 1], [18, 624, 1]], { facets: 0, rim: 3 }); }
  f.bone('bucket');
  { const c = [688, 636]; G.links(f, [[c[0], c[1]], [c[0] + 2, c[1] + 130]], 15, IR); f.line([[c[0] - 50, c[1] + 196], [c[0] - 30, c[1] + 140], [c[0] + 34, c[1] + 140], [c[0] + 54, c[1] + 196]], 13, INK); f.line([[c[0] - 50, c[1] + 196], [c[0] - 30, c[1] + 140], [c[0] + 34, c[1] + 140], [c[0] + 54, c[1] + 196]], 7, IR.c);
    const b = [[-62, 190], [66, 188], [54, 270], [46, 330], [-40, 332], [-50, 268]].map(q => add(c, q)); f.part(b, F3.leather(f, P.hide, { inkW: 5, inkHeavy: 9, maxShade: 30, hatch: false })); f.flat(ell(add(c, [2, 190]), 63, 13, -0.02, 16), '#170f0b', { stroke: INK, sw: 5 }); f.line([[-56, 262], [0, 274], [58, 260]].map(q => add(c, q)), 11, INK); f.line([[-54, 261], [0, 272], [56, 259]].map(q => add(c, q)), 6, P.hide.l); G.drips(f, [[c[0] - 20, c[1] + 330, 40, 8]], { col: P.hide }); }
  // ---- the three: fired like the pot, crusted, each hanging as he died
  const CH = { c: '#625d5a', d: '#343031', dd: '#161415', l: '#a39c93', h: '#dcd4c8' }, HD = P.hide;
  const man = (i, o) => { const h = PX[i], b = `pourer_${i + 1}`, lb = `legs_${i + 1}`, k = o.k, X = (x, y) => add(h, [x * k, y * k]), hip = X(o.sway, 548);
    const hands = o.one ? [[34, 6], [70, 330]] : [[-44, 8], [42, 6]], SHf = X(-58 + o.sway * 0.3, 214), SHn = X(60 + o.sway * 0.3, 214), J = (a, c, u, s) => add(lerp(a, c, 0.5), [s * u * k, 0]);
    // legs first: they hang from the hips, one ahead of the other
    f.bone(lb); const legs = o.legs.map(([kx, ky, ax, ay]) => [X(o.sway + kx, 548 + ky), X(o.sway + ax, 548 + ay)]), HP = [X(o.sway - 34, 560), X(o.sway + 32, 560)], tr = { c: '#4c423a', d: '#2a2321', dd: '#130f0e', l: '#7c6e5e' };
    legs.forEach(([K_, A], n) => { const far = n === 0; const c = far ? { c: '#3a322d', d: '#221c1b', dd: '#100c0c', l: '#5f5449' } : tr; G.leg(f, HP[n], K_, A, [88 * k, 58 * k, 42 * k], c, [lb, lb], { slump: true });
      f.bone(lb); const bare = o.shoeless === n; if (bare) { f.part([[-16, -18], [18, -16], [22, 20], [30, 58], [20, 84], [-6, 82], [-14, 40]].map(q => add(A, mul(q, k))), { fill: CH.c, shadow: CH.d, light: CH.l, shade: 0.4, maxShade: 12, inkW: 4, inkHeavy: 7, hatch: false }); for (const x of [0, 9, 17]) f.line([add(A, mul([x, 66], k)), add(A, mul([x + 1, 82], k))], 3, INK); } else { f.part([[-24, -26], [24, -24], [28, 14], [40, 56], [38, 92], [8, 102], [-14, 80], [-22, 30]].map(q => add(A, mul(q, k))), { fill: '#6e5434', shadow: '#33251a', light: '#a8844e', shade: 0.4, maxShade: 16, inkW: 4, inkHeavy: 7, hatch: false, tex: 'wood520', texOp: 0.5 }); f.line([[-20, 6], [0, 12], [26, 4]].map(q => add(A, mul(q, k))), 5, INK, { op: 0.8 }); } });
    // his apron's skirt, burnt to rags
    f.bone(lb); { const a = [[-62, 540], [58, 540], [68, 640], [70, 730], [52, 716], [42, 792], [22, 726], [2, 760], [-16, 708], [-38, 772], [-52, 700], [-70, 716], [-68, 620]].map(([x, y], n) => [...X(x + o.sway, y), n > 2 && n % 2 ? 1 : 0]), d = f.part(a, F3.leather(f, HD, { inkW: 4.6, inkHeavy: 8, shade: 0.14, maxShade: 14, hatch: false })); clip(f, d, () => { FL([X(-90 + o.sway, 540), X(-30 + o.sway, 540), X(-24 + o.sway, 800), X(-90 + o.sway, 800)], HD.d, 0.8); FL([X(24 + o.sway, 550), X(46 + o.sway, 552), X(50 + o.sway, 660), X(28 + o.sway, 660)], HD.l, 0.5); for (const x of [-22, 14, 44]) G.fold(f, [X(x + o.sway, 548), X(x * 1.1 + o.sway, 640), X(x * 1.2 + o.sway, 740)], 15 * k, HD); FL([X(-90 + o.sway, 690), X(0 + o.sway, 676), X(90 + o.sway, 700), X(90 + o.sway, 820), X(-90 + o.sway, 820)], '#120c0a', 0.7); f.line([X(-70 + o.sway, 690), X(0 + o.sway, 678), X(72 + o.sway, 698)], 5, HOT.deep, { op: 0.9, dash: '20 14 8 14' }); }); }
    f.bone(b);
    const pc = { c: CH.c, d: CH.d, dd: CH.dd, l: CH.l }, arm = (s, H, far) => { const Hp = X(...H); const D = { c: far ? '#454140' : CH.c, d: far ? '#272425' : CH.d, dd: CH.dd, l: far ? '#726c67' : CH.l }; if (o.one && !far) F3.limb2(f, s, X(96, 330), X(82, 446), [62 * k, 52 * k, 38 * k, 42 * k, 28 * k], D, [b, b], { out: [1, 0] }); else F3.limb2(f, s, J(s, Hp, far ? 16 : 20, far ? -1 : 1), add(Hp, [0, 26 * k]), [58 * k, 50 * k, 36 * k, 40 * k, 28 * k], D, [b, b], { out: [far ? -1 : 1, 0] }); f.bone(b); };
    arm(SHf, o.one ? [-10, 8] : hands[0], true);
    // the trunk: hung out long, ribs standing, belly drawn in under them
    { const sw = o.sway, t = [[-76, 226], [-50, 196], [0, 186], [50, 196], [80, 226], [84, 290], [74, 380], [54 + sw * 0.5, 460], [60 + sw, 560], [-64 + sw, 560], [-52 + sw * 0.5, 460], [-76, 370], [-84, 290]].map(q => X(...q)), d = f.part(t, F3.flesh(f, pc, { shade: 0.1, maxShade: 10, inkW: 4.6, inkHeavy: 8, hatch: false })); clip(f, d, () => { FL([X(-100, 180), X(-20, 200), X(-14, 330), X(-20 + sw, 480), X(-16 + sw, 580), X(-100, 580)], CH.d, 0.8); FL([X(-100, 220), X(-52, 240), X(-48, 380), X(-40 + sw, 580), X(-100, 580)], CH.dd, 0.55); FL([X(16, 226), X(62, 234), X(64, 288), X(22, 296)], CH.l, 0.5); for (let n = 0; n < 5; n++) { const y = 312 + n * 22; f.stroke([X(-60, y + 16), X(-12, y), X(20, y + 2), X(64, y + 20)], 8, CH.dd, { op: 0.75 }); f.stroke([X(8, y - 8), X(40, y - 2), X(66, y + 9)], 6, CH.l, { op: 0.5 }); } FL([X(-34, 440), X(34, 440), X(40 + sw, 520), X(-30 + sw, 520)], CH.dd, 0.5); for (const l of o.cracks) { const z = l.flatMap((q, i) => i < l.length - 1 ? [X(...q), add(X(...lerp(q, l[i + 1], 0.5)), [(i % 2 ? -1 : 1) * 9, 0])] : [X(...q)]); G.burn(f, z, 5.5); G.burnTree(f, z[2], 0.3 + f.r(), 30, 4, { depth: 1 }); G.burnTree(f, z[1], 2.6 + f.r(), 26, 4, { depth: 1 }); } });
      // what the fire left of his shirt, and the apron's bib on its strap
      const bb = [[-30, 330], [40, 326], [52, 420], [60 + sw, 548], [-52 + sw, 548], [-40, 420]].map(q => X(...q)), bd = f.part(bb, F3.leather(f, HD, { inkW: 4, inkHeavy: 7, shade: 0.14, maxShade: 12, hatch: false })); clip(f, bd, () => { FL([X(-70, 320), X(-14, 330), X(-10 + sw, 560), X(-70, 560)], HD.d, 0.8); G.fold(f, [X(14, 336), X(10, 430), X(20 + sw, 540)], 15 * k, HD); FL([X(24, 340), X(38, 340), X(46, 430), X(28, 430)], HD.l, 0.5); FL([[20, 556], [30, 520], [36, 534], [46, 500], [54, 526], [70, 512], [80, 560]].map(q => [...X(...q), 1]), '#120c0a', 0.75); }); f.line([X(-26, 332), X(-20, 250), X(-8, 200)], 15, INK); f.line([X(-26, 332), X(-20, 250), X(-8, 200)], 9, HD.c); f.line([X(36, 328), X(30, 250), X(14, 200)], 15, INK); f.line([X(36, 328), X(30, 250), X(14, 200)], 9, HD.c); const bl = [X(-62 + sw, 536), X(0 + sw, 552), X(62 + sw, 534)]; f.line(bl, 22, INK); f.line(bl, 14, '#3a281b'); f.line(bl.map(q => add(q, [0, -4])), 3, HD.l); }
    // the head
    { const HC = X(...o.head), H = 128 * k, hF = frame(HC, o.ha, H); f.part([X(-22, 214), X(26, 210), lerp(X(24, 200), HC, 0.6), lerp(X(-20, 204), HC, 0.6)], F3.flesh(f, pc, { inkW: 4, inkHeavy: 7, hatch: false }));
      for (let n = 0; n < 15; n++) { const a = -2.9 + n * 0.165, p0 = hF([[Math.cos(a) * 0.42 - 0.05, Math.sin(a) * 0.42 - 0.06]])[0], l = (34 + f.r() * 34) * k, d = rot([l, 0], o.ha + a + (f.r() - 0.5) * 0.3); f.stroke([p0, add(p0, mul(d, 0.5)), add(p0, d)], 13 * k, INK); f.stroke([p0, add(p0, mul(d, 0.5)), add(p0, mul(d, 0.94))], 7 * k, n % 3 ? '#8a8074' : '#5c534a'); }
      G.F2.head(f, hF, { c: CH.c, d: CH.d, dd: CH.dd, l: CH.l }, { gaunt: 1, old: 0.6, lid: 1, eye: '#2a211e', mouth: 'slack', gape: o.gape, brow: 'grief', ear: true }); for (const l of o.face) { const z = hF(l); G.burn(f, [z[0], add(lerp(z[0], z[1], 0.5), [5, 2]), z[1], add(lerp(z[1], z[2], 0.5), [-5, 1]), z[2]], 4.6 * k); } }
    if (!o.noNear) arm(SHn, hands[1], false);
    // gauntlets, welded to the bar: the leather has run round the iron
    const gl = (H, far) => { const p0 = X(H[0], 0); G.drips(f, [[p0[0] - 12 * k, p0[1] + 26, 36, 9]], { col: HD }); f.part([[-34, -34], [0, -46], [34, -34], [40, 0], [34, 40], [28, 84], [-28, 86], [-34, 40], [-40, 2]].map(q => add(p0, mul(q, k))), F3.leather(f, far ? { c: '#4a3422', d: '#281b12', dd: '#120c08', l: '#75543a' } : HD, { inkW: 4.4, inkHeavy: 8, maxShade: 14, hatch: false })); for (const x of [-22, -7, 8, 23]) { f.part([[x - 9, -42], [x + 8, -42], [x + 9, 4], [x, 14], [x - 9, 4]].map(q => add(p0, mul(q, k))), F3.leather(f, far ? { c: '#4a3422', d: '#281b12', dd: '#120c08', l: '#75543a' } : HD, { inkW: 3, inkHeavy: 5, maxShade: 6, hatch: false, cast: false })); } f.line([[-36, 52], [0, 60], [34, 50]].map(q => add(p0, mul(q, k))), 4, INK, { op: 0.8 }); };
    if (o.one) gl([-10, 0], false); else { gl(hands[0], true); gl(hands[1], false); }
    if (o.one) F3.hand(f, X(82, 446), 1.5, 96 * k, pc, { view: 'back', curls: [0.5, 0.6, 0.6, 0.7], fl: -1 }); };
  man(0, { k: 0.98, sway: -8, head: [30, 168], ha: 0.75, gape: 0.1, legs: [[-14, 200, -40, 372], [22, 206, 4, 396]], cracks: [[[-10, 260], [14, 300], [2, 352]], [[40, 420], [22, 460], [36, 500]]], face: [[[0.3, -0.3], [0.2, -0.12], [0.28, 0.1]]] });
  man(1, { k: 0.95, sway: 16, one: true, noNear: false, head: [38, 178], ha: 1.0, gape: 0.05, shoeless: 1, legs: [[-20, 196, 10, 366], [30, 190, -16, 350]], cracks: [[[30, 230], [6, 280], [22, 320]]], face: [[[0.0, -0.36], [0.1, -0.2], [0.02, 0.0]]] });
  man(2, { k: 1.0, sway: 4, head: [-6, 150], ha: -0.7, gape: 0.16, legs: [[10, 204, 34, 380], [18, 200, -22, 374]], cracks: [[[-20, 240], [-2, 290], [-16, 330]], [[30, 250], [44, 300]]], face: [[[0.22, 0.12], [0.1, 0.22], [0.12, 0.4]]] });
  return f;
}
module.exports = { crucible, heroes: [{ key: 'crucible', name: 'The Crucible', tier: 'ruler', w: 2300, h: 2200, flip: true, build: crucible }] };
