// World III, the Boiling Baths: THE DRAINED CISTERN (room key `baths_cistern`), Living Ink, round 2 (group g1).
// The temple's great open reservoir on the hill above the pools, fed by the aqueduct and let down into the baths through
// the sluices. It has been drained: the company stands on its bed of sludge, under its high buttressed walls, ringed with
// the tide marks of every level the hot water stood at, cooked red-brown at the old boiling line and crusted white with
// scale below. Across the far wall's top the aqueduct still marches against the steam-white sky, one span fallen; its
// outfall, dry now, has left a frozen cascade of scale down the wall. The brute fed the leeches here.
// Encounter: "The Drained Cistern" (bath leeches, boiled brute).
// Space: open exterior, vast, below the ground line, in the empty basin; the walls converge on all three sides.
// Light: white steam-hazed noon, cool and flat; the light focus is the bright haze seen through the aqueduct's arches
// over the far wall. Shapes: aqueduct arches against the sky, buttressed walls, the sludge's curving runnels.
// Palette: light key, cool grey-green sludge, scale white, marble muted; boiled red only on the cooked tide line.
// Courses: fire (the cooked tide line, crazed and spalled marble, a baked crust on the sludge), water (scale, sludge, steam).
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'III');
const W = 1480, H = 480, ROOM = 'baths_cistern';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 2523, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#2a2a2a' });
const { P, K, sc, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, stain, smooth, chip, tone, ashlar } = S;
const PB = require('./polish_b')(S);   // the B pass: ground structure and light
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G;
const HAZE = '#c8ccc4', SKY = '#dfe2da', SLUDGE = '#5e6252', MURK = '#2a2c26';
const fog = G.fogger(HAZE, 12, 120, 0.7);
const T = G.III(fog);
const ZF = 42, XL = -18, XR = 22, TOPY = 8;           // far wall, side walls, wall top
// tide marks on a wall plane at(s,t) of length L: stained bands at each old level; the boiling line cooked red-brown,
// scale crust white under it, dried weed above the lowest
const blobPts = (x, y, rx, ry) => { const o = []; for (let k = 0; k < 12; k++) { const a = Math.PI + k / 11 * Math.PI, m = 0.85 + R() * 0.2; o.push([x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]); } o.push([x + rx, y + ry * 0.3], [x - rx, y + ry * 0.3]); return o; };
function tides(at, L, o = {}) {
  let s = '';
  for (const [y, c, w, op] of [[6.4, '#8a8a7a', 0.08, 0.5], [5.0, '#6a6a5a', 0.1, 0.5], [3.3, mix(T.BOIL, '#5a4a40', 0.45), 0.22, 0.6], [1.6, '#5a5e4e', 0.12, 0.55]]) { const pts = []; for (let k = 0; k <= 40; k++) pts.push(P(...at(L * k / 40, y + Math.sin(k * 1.3) * 0.04))); s += line(pts, Math.max(1, K(at(L / 2, 0)[2]) * w * 0.5), c, op); }
  // the white scale crust below the boiling line, ragged-edged
  const top = [], bot = []; for (let k = 0; k <= 40; k++) { top.push(P(...at(L * k / 40, 3.2 - R() * 0.15))); bot.push(P(...at(L * k / 40, 2.3 + R() * 0.3))); } s += `<path d="${p2([...top, ...bot.reverse()])}" fill="${T.SCALE}" opacity="0.6"/>`;
  // the wet foot: the wall dark and slimed where the sludge still lies against it
  { const t2 = [], b2 = []; for (let k = 0; k <= 40; k++) { t2.push(P(...at(L * k / 40, 0.9 + Math.sin(k * 2.3) * 0.12 + R() * 0.1))); b2.push(P(...at(L * k / 40, 0))); } s += `<path d="${p2([...t2, ...b2.reverse()])}" fill="#2a2e24" opacity="0.55"/>`; }
  return s;
}

layer('far');
// ---- the sky: steam-white haze, brighter low; thin drifts of steam from the baths below rising across it
raw(`<rect width="${W}" height="${H}" fill="${SKY}"/>`);
raw(G.bands([[-20, '#bcc0b8'], [50, '#c6cac2'], [110, '#d0d4cc'], [160, '#dadcd4'], [200, '#e4e6de']], { amp: 10 }));
for (let i = 0; i < 6; i++) raw(G.softSteam(100 + i * 260 + R() * 80, 260, 260, 70, { n: 8, op: 0.18, inkOp: 0.18, drift: 0.2, col: '#f4f4ee' }));
// ---- the aqueduct over the far wall (Z 70): two tiers of arches marching across, each span its own width; one fallen
{
  const Z = 72, y0 = TOPY - 2, h1 = 9, h2 = 6, spans = []; let X = -60; while (X < 70) { const w = 4.2 + R() * 3.3; spans.push([X, X + w]); X += w; }
  const BREAKS = [[3, 1, 0.5], [9, 2, 0.95], [14, 1, 0.35]];   // [first span, count, depth of the break into the upper tier]
  const col = fog('#a89a92', Z);
  for (const [tier, yb, h] of [[0, y0, h1], [1, y0 + h1 + 0.6, h2]]) {
    const ops = spans.map(([a, b], i) => (tier === 1 && BREAKS.some(([f, n]) => i >= f && i < f + n)) ? null : G.arch(a + 0.6, b - 0.6, yb + h * 0.55, 'round', { rise: (b - a - 1.2) / 2, n: 8 }).map(([x, y]) => [x, y === 0 ? yb : y]));
    const outer = [[-60, yb], [X, yb], [X, yb + h + 0.6], [-60, yb + h + 0.6]].map(([x, y]) => P(x, y, Z));
    const holes = ops.filter(Boolean).map(o => p2(o.map(([x, y]) => P(x, y, Z)))).join(' ');
    // the fallen span: on the upper tier two arches gone, the channel broken off in a ragged edge
    let body = `<path fill-rule="evenodd" d="${p2(outer)} ${holes}" fill="${col}" stroke="${fog(INK, Z, 0.8)}" stroke-width="0.8"/>`;
    if (tier === 1) for (const [f, n, dep] of BREAKS) { const a = spans[f][0], b = spans[f + n - 1][1], yl = yb + h * (1 - dep); const gap = [[a + 0.3, yl], [a + 0.7, yl + h * 0.3 * dep], [a + 0.4, yb + h + 0.8], [b - 0.2, yb + h + 0.8], [b - 0.9, yl + h * 0.4 * dep], [b - 0.3, yl - 0.2], [(a + b) / 2, yl - 0.4]].map(([x, y]) => P(x, y, Z)); body += `<path d="${p2(gap)}" fill="${SKY}"/>`; for (let k = 0; k < 4; k++) { const x = a + R() * (b - a), c = P(x, yl + R() * 0.5, Z); body += `<path d="M${f1(c[0])} ${f1(c[1])} l0 ${f1(4 + R() * 8)}" stroke="${fog('#ece8de', Z)}" stroke-width="1.5"/>`; } }
    raw(body);
    raw(hatch3((s2, t) => [-60 + s2, yb + t, Z], 0, X + 60, 0, h, 0.7, { op: 0.18 }));
  }
  // the channel's lip along the top, weeds and a scale beard where it leaked
  raw(cel([P(-60, y0 + h1 + h2 + 0.6, Z), P(X, y0 + h1 + h2 + 0.6, Z), P(X, y0 + h1 + h2 + 1.1, Z), P(-60, y0 + h1 + h2 + 1.1, Z)], { Z, fill: fog('#b4a8a0', Z), band: 1, hi: false }));
  // the haze glowing through the arches: the light focus, stepped
  raw(S.GLOW(`<ellipse cx="760" cy="150" rx="420" ry="90" fill="#ffffff" opacity="0.22"/><ellipse cx="760" cy="160" rx="240" ry="55" fill="#ffffff" opacity="0.25"/>`));
}
// ---- the far wall (Z 42): rough ashlar, buttressed, its top coping lit; tide marks; the dry outfall with its scale cascade
{
  const at = (s2, t) => [-40 + s2, t, ZF];
  raw(ashlar(at, 80, TOPY, fog('#9a8a82', ZF), { scale: 1.1, rough: true, roughP: 0.4, vary: 0.22, mortar: 0.5, spall: 0.25 }));
  raw(tides(at, 80) + hatch3(at, 0, 80, 0, 2.2, 0.8, { op: 0.25 }));
  raw(cel([P(-40, TOPY, ZF - 0.2), P(40, TOPY, ZF - 0.2), P(40, TOPY + 0.35, ZF - 0.2), P(-40, TOPY + 0.35, ZF - 0.2)], { Z: ZF, fill: fog('#d0c4bc', ZF), band: 1 }));
  // buttresses: stepped counterforts standing out from the wall at uneven spacing, each with its own weathering
  for (const X of [-14.5, -6.8, 7.6, 15.2]) { const d = 1.6, w = 1.5; for (const [y0, y1, dd] of [[0, 3.4, d], [3.4, 6.2, d * 0.7], [6.2, TOPY, d * 0.4]]) { const fr = [P(X, y0, ZF - dd), P(X + w, y0, ZF - dd), P(X + w, y1, ZF - dd), P(X, y1, ZF - dd)], sd = X < 0 ? [P(X + w, y0, ZF - dd), P(X + w, y0, ZF), P(X + w, y1, ZF), P(X + w, y1, ZF - dd)] : [P(X, y0, ZF - dd), P(X, y0, ZF), P(X, y1, ZF), P(X, y1, ZF - dd)];
      raw(cel(sd, { Z: ZF, fill: fog(X < 0 ? '#7a6c66' : '#b0a29a', ZF), tex: 'url(#mottle)', texOp: 0.4, band: 1 }) + cel(fr, { Z: ZF, fill: fog('#a09088', ZF), tex: 'url(#mottle)', texOp: 0.4, band: 1 })); }
    raw(tides((s2, t) => [X + s2, t, ZF - d - 0.01], w)); }
  // the dry outfall: a round-headed culvert near the top, its frozen cascade of scale down the wall to a cone of crust
  const ox = 0.6, op = G.arch(ox - 1.3, ox + 1.3, 5.6, 'round', { n: 8 }).map(([x, y]) => [x, y === 0 ? 4.6 : y]);
  raw(`<path d="${p2(op.map(([x, y]) => P(x, y, ZF - 0.05)))}" fill="${fog('#3a3a34', ZF)}" stroke="${INK}" stroke-width="1"/>` + G.ring(op, ZF - 0.06, 0.4, fog('#b4a8a0', ZF), { v: 0.4 }));
  const cas = []; for (let k = 0; k <= 10; k++) { const t = k / 10; cas.push(P(ox - 1.1 - t * 0.9 + Math.sin(k * 2.1) * 0.15, 4.6 - t * 4.6, ZF - 0.08)); } for (let k = 10; k >= 0; k--) { const t = k / 10; cas.push(P(ox + 1.1 + t * 1.1 + Math.sin(k * 1.7) * 0.15, 4.6 - t * 4.6, ZF - 0.08)); }
  raw(`<path d="${smooth(cas, true, 0.4)}" fill="${fog('#e8e6da', ZF)}" stroke="${fog(INK, ZF, 0.7)}" stroke-width="0.8"/>`);
  for (let k = 0; k < 9; k++) { const x = ox - 1 + k * 0.28, A = P(x, 4.5, ZF - 0.09), B = P(x + (R() - 0.5) * 0.4, 0.3 + R() * 1.2, ZF - 0.09); raw(line([A, B], 1, fog('#b8b4a8', ZF), 0.7)); }
}
// ---- the side walls receding: the left in shade (it faces away from the light), the right lit; tide marks converge
{
  const atL = (s2, t) => [XL, t, ZF - s2], atR = (s2, t) => [XR, t, ZF - s2], L = ZF - 8;
  raw(ashlar(atL, L, TOPY + 0.5, fog('#6a6e62', 25), { scale: 0.7, rough: true, roughP: 0.7, vary: 0.3, mortar: 0.6, lost: 0.3, spall: 0.35 }) + tides(atL, L) + hatch3(atL, 0, L, 0, TOPY + 0.5, 0.8, { op: 0.4 }) + hatch3(atL, 0, L, 0, TOPY + 0.5, -0.7, { op: 0.3 }));
  raw(ashlar(atR, L, TOPY + 0.5, fog('#a89890', 25), { scale: 1.6, vary: 0.15, mortar: 0.4, spall: 0.3 }) + T.marble(atR, L, 2.3, fog('#b8a29c', 25), { rows: 0.8, slab: 1.8, craze: 0.4 }) + tides(atR, L) + hatch3(atR, 0, L, 0, 2, 0.8, { op: 0.2 }));
  // the keepers' stair down the left wall: a ramp of steps descending toward us, its parapet a diagonal band
  for (let k = 0; k < 40; k++) { const z = 34 - k * 0.42, y = TOPY - k * 0.2; if (y < 0) break; const q = [P(XL, y, z), P(XL + 1.2, y, z), P(XL + 1.2, y, z - 0.42), P(XL, y, z - 0.42)]; raw(`<path d="${p2(q)}" fill="${fog('#8a7c74', z)}" stroke="${fog(INK, z, 0.6)}" stroke-width="0.5"/>`); }
  // (the stair's parapet is gone: only its treads remain)
  // the wall tops: a coping, figures of statues long gone (empty plinths) along the right wall
  raw(line([P(XL, TOPY + 0.5, ZF), P(XL, TOPY + 0.5, 10)], 3, fog('#5a504a', 25), 1) + line([P(XR, TOPY + 0.5, ZF), P(XR, TOPY + 0.5, 10)], 3, fog('#c8bcb4', 25), 1));
  for (const z of [36, 28, 20]) { const b = [P(XR, TOPY + 0.5, z), P(XR, TOPY + 1.4, z), P(XR, TOPY + 1.4, z - 1), P(XR, TOPY + 0.5, z - 1)]; raw(cel(b, { Z: z, fill: fog('#b8aca4', z), band: 1 })); }
}
raw(BK.quiet(MURK, 300, 370, { steps: [0.05, 0.06, 0.08, 0.1], hop: 0.06 }));
raw(G.edges('#3a3c34', { l: 160, r: 120, t: 0, steps: [0.12, 0.14, 0.16, 0.18] }));
// ---- the sludge bed: grey-green muck, wetter toward the middle; a baked cracked crust near the walls; runnels curving to the
// central sump; puddles holding the white sky; leech trails; scale rings where pools dried
{
  const at = (s2, t) => [XL + s2, 0, 3 + t], Lx = XR - XL, Lz = ZF - 3;
  raw(`<path d="${pp([at(0, 0), at(Lx, 0), at(Lx, Lz), at(0, Lz)])}" fill="${SLUDGE}"/><path d="${pp([at(0, 0), at(Lx, 0), at(Lx, Lz), at(0, Lz)])}" fill="url(#mottle)" opacity="0.6"/>`);
  // the baked crust: polygon cracks in the drying mud, bigger near us
  for (let k = 0; k < 140; k++) { const near = R() < 0.5, X = near ? (R() < 0.5 ? XL + R() * 5 : XR - R() * 5) : XL + R() * Lx, Z = 3.2 + Math.pow(R(), 1.2) * 30, sz = 0.35 + R() * 0.8; if (Math.abs(X - 1) < 2 + Z * 0.1 && Z > 9) continue; const pts = []; for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283 + R() * 0.4; pts.push(P(X + Math.cos(a) * sz * 0.5, 0.002, Z + Math.sin(a) * sz * 0.4)); } raw(`<path d="${p2(pts)}" fill="none" stroke="${fog('#2e3026', Z)}" stroke-width="${f1(Math.max(0.5, K(Z) * 0.012))}" opacity="0.32"/>`); }
  // runnels: shallow wet channels curving in from both sides to the sump in the middle distance
  const sump = [1, 22];
  for (let k = 0; k < 7; k++) { const sx = XL + 2 + k * (Lx - 4) / 6, sz = 4 + R() * 3, pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push(P(sx + (sump[0] - sx) * u + Math.sin(u * 3 + k) * 1.2 * (1 - u), 0.003, sz + (sump[1] - sz) * Math.pow(u, 0.8))); } raw(line(pts, Math.max(1.5, 6 - k * 0.2), '#3a3e32', 0.7) + line(pts.map(([x, y]) => [x, y - 0.8]), 1, '#e0e4da', 0.35)); }
  { const c = P(sump[0], 0.004, sump[1]), k = K(sump[1]); raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(k * 1.3)}" ry="${f1(k * 0.2)}" fill="#1a1c16" stroke="${INK}" stroke-width="1"/>`); for (let j = -3; j <= 3; j++) raw(line([[c[0] + j * k * 0.33, c[1] - k * 0.18], [c[0] + j * k * 0.36, c[1] + k * 0.18]], 1.6, '#3a3a36', 1)); }
  for (const [X, Z, w] of [[-6, 7.2, 2.4], [5.2, 8.0, 2.0], [-1.2, 11.5, 2.8], [8.5, 13, 1.8], [-10, 12, 2.2]]) raw(G.puddle(X, Z, w, w * 0.32, '#8a9088', '#f4f6ee'));
  // what water is left: a black-green standing pool round the sump, the far wall and the white haze lying in it, scale
  // crusted in rings round its shrinking edge; the sludge darker and wetter as it slopes down to it
  { const c = [1, 0, 20], pool = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283, m = 0.85 + R() * 0.25 + 0.15 * Math.sin(a * 3); pool.push(P(c[0] + Math.cos(a) * 11 * m, 0.006, c[2] + Math.sin(a) * 6.5 * m)); }
    for (const [sc, col, op] of [[1.5, '#3e4236', 0.5], [1.25, '#363a2e', 0.55]]) { const q = pool.map(([x, y]) => { const C = P(...c); return [C[0] + (x - C[0]) * sc, C[1] + (y - C[1]) * sc]; }); raw(`<path d="${smooth(q, true, 0.6)}" fill="${col}" opacity="${op}"/>`); }
    for (const sc of [1.18, 1.1]) { const q = pool.map(([x, y]) => { const C = P(...c); return [C[0] + (x - C[0]) * sc, C[1] + (y - C[1]) * sc]; }); raw(`<path d="${smooth(q, true, 0.6)}" fill="none" stroke="${T.SCALE}" stroke-width="1.4" opacity="0.45"/>`); }
    const pd = smooth(pool, true, 0.6), cid = S.id('pl'); raw(`<path d="${pd}" fill="#1e2620"/><clipPath id="${cid}"><path d="${pd}"/></clipPath><g clip-path="url(#${cid})">`);
    // reflections: the white haze, the far wall's coping as a pale band, the culvert's cascade as a pale streak
    const yW = P(0, 0, ZF)[1]; raw(`<rect x="0" y="${f1(yW)}" width="${W}" height="${f1(H - yW)}" fill="#5a6458" opacity="0.5"/>`);
    for (let k = 0; k < 14; k++) { const y = yW + 4 + k * 3.2 + R() * 2, x0 = 200 + R() * 400, x1 = x0 + 300 + R() * 500; raw(line([[x0, y], [x1, y]], 1, '#e8ece2', 0.2 + R() * 0.2)); }
    { const cx = P(0.6, 0, ZF)[0]; raw(`<rect x="${f1(cx - 14)}" y="${f1(yW)}" width="28" height="40" fill="#e8e6da" opacity="0.35"/>`); }
    raw('</g>' + `<path d="${pd}" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.8"/>` + line(pool.slice(17, 26), 1.2, '#e8ece2', 0.5)); }
  // hummocks of sludge heaped by the last flow, each with a wet lit back and a dark front
  for (const [X, Z, w] of [[-9, 9, 1.6], [7.5, 10.5, 1.3], [-4, 15, 1.1], [12, 16, 1.4], [-14, 6.4, 1.8]]) { const c = P(X, 0, Z), k = K(Z), q = blobPts(c[0], c[1] - k * 0.08, k * w, k * 0.16); raw(cel(q, { Z, fill: '#4a5040', band: k * 0.05 }) + line(q.slice(1, 6), 1, '#d4dccc', 0.4)); }
  // leech trails: sinuous furrows across the sludge
  for (let k = 0; k < 10; k++) { let X = -10 + R() * 20, Z = 4 + R() * 9; const pts = [], a = R() * 6.28; for (let j = 0; j < 14; j++) { X += Math.cos(a + Math.sin(j * 0.9) * 0.8) * 0.25; Z += Math.sin(a + Math.sin(j * 0.9) * 0.8) * 0.18; pts.push(P(X, 0.004, Z)); } raw(line(pts, Math.max(1, K(Z) * 0.03), '#3a3c30', 0.6)); }
  raw(S.occBand((s2, t) => [XL + s2, 0, 3 + t], Lx, 1.0, { op: 0.3 }));
}

// ======================================================================== MID: the brute's trough, a broken sluice gate, low and dark
// the B pass: the sludge has form: drying ridges with a pale crust on their crests, wetter dark troughs taking the sky
raw(PB.snow(-14, 14, 3.4, 20, { n: 140, lit: '#c8ccb8', shade: '#3a4232', drifts: 6, streaks: 30, ang: 0.4 }) + PB.sand(-14, 14, 3.4, 12, { wet: '#2a3226', sheen: '#e4e8de', wrack: '#232a1e', ripples: 40 }));
layer('mid');
{
  // the feeding trough (after review: a perfect box): a marble trough sunk askew in the sludge, one end broken off, its rim
  // chipped, its inner face seen over the near lip, bones and offal crusted in it, leeches on its lip; sludge lapped over
  // its foot in a wavy line
  { const Z = 9.6, x0 = -7.2, x1 = -4.4, tl = 0.08, Hh = 0.55;
    const front = [P(x0, -0.05, Z), P(x1 - 0.25, -0.05, Z - 0.1), P(x1 - 0.2, Hh * 0.6, Z - 0.1), P(x1 - 0.32, Hh * 0.75, Z - 0.1), P(x1 - 0.5, Hh + tl, Z - 0.08), P(x0 + 0.9, Hh + 0.02, Z - 0.03), P(x0 + 0.55, Hh - 0.03, Z - 0.02), P(x0 + 0.3, Hh, Z), P(x0, Hh, Z)];
    const inner = [P(x0 + 0.1, Hh, Z + 0.08), P(x1 - 0.55, Hh + tl, Z + 0.02), P(x1 - 0.6, Hh + tl, Z + 0.62), P(x0 + 0.12, Hh, Z + 0.68)];
    raw(cel(inner, { Z, fill: '#3a2a24', band: 1, hi: false }) + cel(front, { Z, fill: '#8a7e76', tex: 'url(#mottle)', texOp: 0.45, band: 1.5 }));
    raw(line([P(x0, Hh, Z), P(x0 + 0.3, Hh, Z), P(x0 + 0.55, Hh - 0.03, Z - 0.02), P(x0 + 0.9, Hh + 0.02, Z - 0.03), P(x1 - 0.5, Hh + tl, Z - 0.08)], 1.6, '#c8bcb2', 0.8));
    raw(line([P(x1 - 0.32, Hh * 0.75, Z - 0.1), P(x1 - 0.45, Hh * 0.3, Z - 0.1), P(x1 - 0.38, 0.05, Z - 0.1)], 1, INK, 0.6));
    const sl = []; for (let j = 0; j <= 10; j++) { const t = j / 10; sl.push(P(x0 - 0.2 + (x1 - x0 + 0.1) * t, 0.1 + Math.sin(t * 9) * 0.04 + R() * 0.03, Z - 0.12)); } raw(`<path d="${smooth([...sl, P(x1, -0.1, Z - 0.12), P(x0 - 0.2, -0.1, Z - 0.12)], true, 0.4)}" fill="#2e3626"/>`);
    for (let k = 0; k < 7; k++) { const c = P(x0 + 0.3 + R() * 2.0, Hh + 0.05, Z + 0.1), l = 4 + R() * 5; raw(line([[c[0] - l / 2, c[1] - 1], [c[0] + l / 2, c[1] - 2]], 2.4, INK, 1) + line([[c[0] - l / 2, c[1] - 1], [c[0] + l / 2, c[1] - 2]], 1.2, '#d0c8b4', 1)); } }
  // a fallen sluice gate (after review: a flat box): oak boards bound in iron lying tilted, each board its own width with
  // a broken, splintered end; two iron straps; its chain still running up out of sight
  { const z2 = 10.2, x0 = 3.6, x1 = 6.4; let ya = 0;
    for (let k = 0; k < 4; k++) { const yb = ya + 0.16 + R() * 0.04, e1 = x1 - R() * 0.35 - (k === 2 ? 0.5 : 0), bd = [P(x0 + R() * 0.08, ya, z2), P(e1, ya, z2 + 0.4), P(e1 + 0.06, (ya + yb) / 2, z2 + 0.4), P(e1 - 0.04, yb, z2 + 0.4), P(x0 + R() * 0.06, yb + 0.03, z2)];
      raw(cel(bd, { Z: z2, fill: tone('#3e3428', 0.15), band: 1.2, tex: 'url(#mottle)', texOp: 0.5 }) + line([P(x0 + 0.2, (ya + yb) / 2, z2 + 0.03), P(e1 - 0.2, (ya + yb) / 2 + 0.01, z2 + 0.37)], 0.7, '#2a2218', 0.6)); ya = yb; }
    for (const u of [0.18, 0.72]) { const X = x0 + (x1 - x0) * u, zz = z2 + 0.4 * u; raw(line([P(X, -0.02, zz), P(X - 0.02, ya + 0.02, zz)], 3, '#2a2a2a', 0.95)); }
    const sl = []; for (let j = 0; j <= 8; j++) { const t = j / 8; sl.push(P(x0 - 0.1 + (x1 - x0 + 0.2) * t, 0.06 + Math.sin(t * 7) * 0.03, z2 + 0.4 * t - 0.05)); } raw(`<path d="${smooth([...sl, P(x1, -0.1, z2 + 0.4), P(x0, -0.1, z2)], true, 0.4)}" fill="#2e3626"/>`); }
}

raw(G.barrel(1.2, 9.2, { side: true, col: '#5a5444', hoop: '#3a3a36' }));   // scale cue: a sludge-crusted cask
// ======================================================================== FORE: the foot of the side stair at the left with its sluice wheel; a sludge heap right
layer('fore');
{
  // left: the bottom landing of a stair down the near wall, steps rising out of frame; a bronze sluice wheel on its post
  // (after review: the old fore stair was a stack of flat screen rectangles, and no stair stands there: the keepers' stair
  // comes down the far left wall and ends well back.) Left: a heap of masonry fallen from the wall top, half buried in
  // the dredged sludge, broken blocks of their own shapes lying every way, slime on their feet; the bronze sluice wheel
  // on its iron standard rising out of the heap, its rod running down into the sludge
  { const pts = []; for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push([-20 + t * 250, H - 6 - Math.sin(t * Math.PI * 0.9 + 0.2) * (70 + R() * 14) * (1.1 - t * 0.6)]); }
    raw(G.rockMass([[-30, H + 4], ...pts, [250, H + 4]], 3.2, '#3e4236', { fiss: 3, hop: 0.45 }));
    raw(line(pts.slice(1, 8).map(([x, y]) => [x, y + 3]), 2.2, T.SCALE, 0.45));
    // broken blocks: irregular outlines (a chipped face, a broken end), their top lit, a side in shade
    for (const [cx, cy, w, h, a] of [[40, H - 70, 92, 54, -0.12], [150, H - 40, 70, 40, 0.2], [-6, H - 18, 80, 44, 0.05], [96, H - 16, 54, 30, -0.3]]) {
      const ca = Math.cos(a), sa = Math.sin(a), Q = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
      const out = [Q(-w / 2, h / 2), Q(-w / 2 + w * 0.04, -h * 0.2), Q(-w * 0.3, -h / 2 + R() * 4), Q(w * 0.1, -h / 2 - R() * 3), Q(w * 0.35, -h / 2 + R() * 6), Q(w / 2, -h * 0.15), Q(w / 2 - w * 0.06, h * 0.2), Q(w * 0.38, h / 2), Q(-w * 0.1, h / 2 + 3)];
      const topF = [out[1], out[2], out[3], out[4], out[5], Q(w * 0.42, -h * 0.25), Q(-w * 0.38, -h * 0.28)];
      const sideF = [out[5], out[6], out[7], Q(w * 0.3, h * 0.1), Q(w * 0.42, -h * 0.25)];
      raw(cel(out, { Z: 3.2, fill: tone('#5e5650', 0.12), band: 3, tex: 'url(#mottle)', texOp: 0.5 }) + `<path d="${p2(topF)}" fill="#8a8078" opacity="0.8"/>` + `<path d="${p2(sideF)}" fill="#2e2824" opacity="0.7"/>`);
      raw(`<path d="${smooth([out[0], Q(-w * 0.2, h * 0.3), Q(w * 0.2, h * 0.35), out[7], out[8]], true, 0.5)}" fill="#2e3626" opacity="0.75"/>`);
      raw(line([Q(-w * 0.2, -h * 0.35), Q(-w * 0.05, -h * 0.05), Q(-w * 0.12, h * 0.25)], 1, INK, 0.5)); }
    // the sluice wheel on its iron standard, its foot in the heap, the rod down into the sludge
    const fb = [168, H - 58], hb = [172, 236], wr = 32;
    raw(line([fb, hb], 7, INK) + line([fb, hb], 4, '#34302c') + line([[fb[0] - 2, fb[1]], [fb[0] + 6, H + 6]], 5, INK) + line([[fb[0] - 2, fb[1]], [fb[0] + 6, H + 6]], 3, '#34302c'));
    raw(`<path d="${smooth(S.blobST(fb[0], fb[1] + 4, 26, 7, 9, 0.3), true, 0.5)}" fill="#2a3226"/>`);
    const wc = [hb[0], hb[1] - 2];
    raw(`<ellipse cx="${f1(wc[0])}" cy="${f1(wc[1])}" rx="${f1(wr * 0.5)}" ry="${f1(wr)}" fill="none" stroke="${INK}" stroke-width="${f1(wr * 0.2)}"/><ellipse cx="${f1(wc[0])}" cy="${f1(wc[1])}" rx="${f1(wr * 0.5)}" ry="${f1(wr)}" fill="none" stroke="${T.BRONZE}" stroke-width="${f1(wr * 0.1)}"/><ellipse cx="${f1(wc[0] - wr * 0.05)}" cy="${f1(wc[1] - wr * 0.04)}" rx="${f1(wr * 0.45)}" ry="${f1(wr * 0.94)}" fill="none" stroke="#d8b070" stroke-width="${f1(Math.max(1, wr * 0.03))}" opacity="0.6"/>`);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.3, e = [wc[0] + Math.cos(a) * wr * 0.5, wc[1] + Math.sin(a) * wr]; raw(line([wc, e], Math.max(2, wr * 0.09), INK) + line([wc, e], Math.max(1, wr * 0.05), T.BRONZE)); }
    raw(`<circle cx="${f1(wc[0])}" cy="${f1(wc[1])}" r="${f1(wr * 0.12)}" fill="${T.BRONZE}" stroke="${INK}" stroke-width="1.2"/>`); }
  // right: a heap of dredged sludge, crusted white, a broken amphora in it, leeches dried on it
  const pts = []; for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push([W - 260 + t * 280, H - 8 - Math.sin(t * Math.PI) * (54 + R() * 10) * (0.6 + t * 0.5)]); } raw(G.rockMass([[W - 270, H + 4], ...pts, [W + 20, H + 4]], 3.2, '#4a4c40', { fiss: 4, hop: 0.45 }));
  raw(line(pts.slice(2, 8).map(([x, y]) => [x, y + 3]), 2.2, T.SCALE, 0.5));
  const am = [W - 120, H - 52]; raw(cel([[am[0] - 14, am[1]], [am[0] + 10, am[1] - 18], [am[0] + 24, am[1] - 10], [am[0] + 4, am[1] + 14]], { Z: 3.2, fill: T.CLAY, band: 4 }) + `<path d="M${am[0] + 10} ${am[1] - 18} l8 -12 l6 4 l-2 8 Z" fill="${T.CLAY}" stroke="${INK}" stroke-width="1.2"/>`);
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), S.svgLayer(l));
fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +sc(6).toFixed(4) } }, null, 1));
console.log(ROOM, 'layers written');
