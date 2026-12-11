// World I, the Drowned Kingdom: THE BELFRY (boss room `belfry`, The Bell Below), Living Ink, round 2 (group g1).
// Lore (bible + LORE_CHANGES 2026-11-23): the abbey church has no bell. Its bell was dropped through the first door and became
// the Bell Below; it rings for every soul that drowned. It hangs here, in the drowned cathedral's bell tower, from a broken
// chain that rises out of a torn absence in the tower wall: the way it came. The tower's ringing floors have fallen; the
// ringers' ropes hang cut at every height; the toll has pressed rings into the silt round its lip.
// Space: vertical and vast: the foot of a round tower, its curved wall wrapping the stage, the joists of the fallen floors
// jutting overhead. Light: the most dramatic in the world: hard cold shafts from the louvred bell openings high on the left,
// crossing the shaft and striking the curved wall and the bell's stage. Shapes: curves (the tower's coursing bends round),
// verticals of hanging ropes. Boss stage: the right 45%, the curved wall and the absence behind the bell's crown, uncluttered.
// Also hosts "The Drowned Belfry" (bellringer, choirboy, thrall).
// Courses: water (silt, kelp, barnacles, verdigris drips), void (the torn absence; one rope cut clean by a smaller one).
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'I');
const W = 1480, H = 480, ROOM = 'belfry';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 2331, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#141c22' });
const { P, K, sc, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, stain, smooth, chip, tone, ashlar } = S;
const PB = require('./polish_b')(S);   // the B pass: ground structure and light
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G, I = G.I;
const MURK = '#0a1216', STONE = '#4e5a5c', SH = '#d4e8e0';
const XC = 1.5, ZC = 11, RAD = 14;                 // the tower: centre and radius (m)
const TH0 = Math.PI * 0.99, TH1 = Math.PI * 1.99;     // the visible arc, left (near) round the back to the right
const wallAt = (s, t) => { const th = TH0 + s / RAD; return [XC + RAD * Math.cos(th), t, ZC - RAD * Math.sin(th)]; };
const ARC = (TH1 - TH0) * RAD;
// facing of the wall at arc position s: lit where it faces the key light (from the left), dark where it faces away
// a bronze bell drawn on screen: centre (cx, cy), height h px, rot (rad: 0 = mouth down), Z for ink weights.
// o.mouth: draw the open mouth (lying bells), o.clapper, o.verd (verdigris amount)
function bell(cx, cy, h, rot, Z, o = {}) {
  const prof = [[0, 0.2], [0.05, 0.29], [0.18, 0.32], [0.42, 0.33], [0.62, 0.37], [0.78, 0.44], [0.9, 0.54], [1, 0.6]];
  const ca = Math.cos(rot), sa = Math.sin(rot), T = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
  const right = prof.map(([t, w]) => T(w * h, -h / 2 + t * h)), left = prof.map(([t, w]) => T(-w * h, -h / 2 + t * h)).reverse();
  const col = o.col || '#4e5240', body = [...right, ...left];
  let s = cel(body, { Z, fill: col, band: Math.max(2, h * 0.09), tex: 'url(#mottle)', texOp: 0.4 });
  // the sound-bow wires and the waist line, following the swell
  for (const t of [0.2, 0.8, 0.86]) { const w = prof.reduce((a, [tt, ww], i) => (tt <= t ? ww : a), 0.3) + 0.01; const a = T(-w * h, -h / 2 + t * h), b = T(w * h, -h / 2 + t * h), m = T(0, -h / 2 + t * h + h * 0.04); s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${INK}" stroke-width="${f1(Math.max(0.8, h * 0.012))}" opacity="0.8"/>`; }
  // a lit stripe down the side toward the key light, verdigris runs
  const L0 = T(-0.2 * h, -h * 0.4), L1 = T(-0.34 * h, h * 0.35); s += line([L0, L1], Math.max(1.2, h * 0.035), '#a8b098', 0.25);
  for (let i = 0; i < (o.verd ?? 6); i++) { const u = (R() - 0.5) * 0.5, v0 = -0.4 + R() * 0.5, A = T(u * h, v0 * h), B = T((u + (R() - 0.5) * 0.06) * h, (v0 + 0.15 + R() * 0.3) * h); s += line([A, B], Math.max(1, h * (0.015 + R() * 0.02)), I.VERD, 0.35 + R() * 0.2); }
  // the crown's canons: loops on the head
  for (const u of [-0.12, 0, 0.12]) { const a = T(u * h - h * 0.04, -h / 2), b = T(u * h + h * 0.04, -h / 2), c = T(u * h, -h / 2 - h * 0.1); s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0] * 2 - (a[0] + b[0]) / 2)} ${f1(c[1] * 2 - (a[1] + b[1]) / 2)} ${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${INK}" stroke-width="${f1(Math.max(1.6, h * 0.045))}"/><path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0] * 2 - (a[0] + b[0]) / 2)} ${f1(c[1] * 2 - (a[1] + b[1]) / 2)} ${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.8, h * 0.025))}"/>`; }
  if (o.mouth) { // the open mouth seen at a slant: dark inside, the lip's thickness lit, the clapper lying in it
    const m = T(0, h / 2), rx = 0.6 * h, ry = 0.2 * h, deg = rot * 180 / Math.PI;
    s += `<ellipse cx="${f1(m[0])}" cy="${f1(m[1])}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(deg)} ${f1(m[0])} ${f1(m[1])})" fill="${mix(o.col || '#4e5240', '#c8ccb0', 0.18)}" stroke="${INK}" stroke-width="${f1(Math.max(1, h * 0.02))}"/>`;
    s += `<ellipse cx="${f1(m[0] - Math.sin(rot) * -h * 0.01)}" cy="${f1(m[1])}" rx="${f1(rx * 0.88)}" ry="${f1(ry * 0.7)}" transform="rotate(${f1(deg)} ${f1(m[0])} ${f1(m[1])})" fill="#07100f"/>`;
    if (o.clapper) { const a = T(0.05 * h, h * 0.15), b = T(0.18 * h, h * 0.5); s += line([a, b], Math.max(2, h * 0.06), INK, 1) + `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(h * 0.07)}" fill="#2a2e24" stroke="${INK}" stroke-width="1"/>`; }
  }
  return s;
}
const faceLit = s => { const th = TH0 + s / RAD, nx = -Math.cos(th); return nx; };   // inward normal x: >0 faces right (away from the light)

layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the tower wall: coursed ashlar bent round the curve; courses read as curves; tide and salt bands; dark where it turns away
{
  raw(ashlar(wallAt, ARC, 15, STONE, { scale: 1.0, rough: true, roughP: 0.3, vary: 0.26, mortar: 0.6, lost: 0.2, spall: 0.25, weather: { algae: 0.25, salt: 0.35, saltCol: '#b4bcb0' }, barnBands: [[0.0, 0.6, 140], [3.4, 3.8, 90]], barnCol: '#8a8c80' }));
  // shading by facing: the left of the arc faces away from the light (heavy crosshatch), the back half-lit, the right lit
  const n = 40; for (let i = 0; i < n; i++) { const s0 = ARC * i / n, s1 = ARC * (i + 1) / n, f = faceLit((s0 + s1) / 2); if (f > -0.2) raw(hatch3(wallAt, s0, s1 + 0.05, 0, 15, 0.75, { op: Math.min(0.6, 0.25 + f * 0.4), ragged: 0.15 })); if (f > 0.35) raw(hatch3(wallAt, s0, s1 + 0.05, 0, 15, -0.8, { op: Math.min(0.5, f * 0.45), ragged: 0.15 })); }
  // a dark band low on the wall (the fighters' quiet band), stepped
  for (const [y, op] of [[3.2, 0.12], [2.4, 0.14], [1.6, 0.16], [0.8, 0.16]]) { const pts = []; for (let k = 0; k <= 40; k++) pts.push(P(...wallAt(ARC * k / 40, y + Math.sin(k * 1.3) * 0.1))); raw(`<path d="${p2([...pts, P(...wallAt(ARC, -0.5)), P(...wallAt(0, -0.5))])}" fill="${MURK}" opacity="${op}"/>`); }
  // the sockets of the fallen ringing floor: square holes in a course round the tower, snapped joists in some, kelp from them
  for (let k = 1; k < 18; k++) { const s = ARC * k / 18 + (R() - 0.5) * 0.4, Y = 5.6 + (R() - 0.5) * 0.1, a = wallAt(s - 0.14, Y), b = wallAt(s + 0.14, Y + 0.3); const q = [P(a[0], a[1], a[2]), P(b[0], a[1], b[2]), P(b[0], b[1], b[2]), P(a[0], b[1], a[2])]; raw(`<path d="${p2(q)}" fill="#05090b" stroke="${INK}" stroke-width="1"/>`);
    if (R() < 0.5) { const c = wallAt(s, Y + 0.15), l = 0.6 + R() * 1.2, dx = XC - c[0], dz = ZC - c[2], d = Math.hypot(dx, dz), e = [c[0] + dx / d * l, Y + 0.15 - l * 0.15, c[2] + dz / d * l]; raw(line([P(...c), P(...e)], Math.max(2, K(c[2]) * 0.26), INK, 1) + line([P(...c), P(...e)], Math.max(1, K(c[2]) * 0.18), '#3a3026', 1)); }
    if (R() < 0.35) raw(I.kelp(wallAt(s, 0)[0], Y, wallAt(s, 0)[2] - 0.1, 0.6 + R() * 1.6, { w: 0.06 })); }
  // a second, higher course of sockets, half seen at the top of the frame
  for (let k = 0; k < 14; k++) { const s = ARC * (k + 0.5) / 14, a = wallAt(s - 0.15, 9.0), b = wallAt(s + 0.15, 9.3); raw(`<path d="${p2([P(a[0], a[1], a[2]), P(b[0], a[1], b[2]), P(b[0], b[1], b[2]), P(a[0], b[1], a[2])])}" fill="#05090b"/>`); }
  // verdigris runs from the iron cramps
  for (let i = 0; i < 18; i++) { const s = R() * ARC, top = 4 + R() * 4, A = P(...wallAt(s, top)), B = P(...wallAt(s, top - 1.5 - R() * 2)); raw(line([A, B], 1.5 + R() * 2.5, I.VERD, 0.18 + R() * 0.15)); }
}
// ---- the way it came: a torn absence in the tower wall, high behind the bell's crown; the chain rises out of it
{
  const s0 = ARC * 0.585;   // polish: left of the bell's shoulder, above the heads, where it stays visible
  raw(BK.tornVoid((s, t) => wallAt(s0 + (s - 0), t), 0, 9.2, 3.6, 2.4, { n: 56, rot: 0.15, lobes: [[3.5, 1.0, 0.5], [0.3, 0.8, 0.45], [5.0, 0.6, 0.35], [1.7, 0.7, 0.3]], fray: [[3.3, 6, 0.5], [0.0, 5, 0.45], [4.6, 4, 0.35]], fraySize: 0.35, depth: 0.9, dir: [0.4, 0, 1], cut: '#1c2628', fissures: 5, fissLen: 1.0, fissW: 0.04, violet: true, lip: '#c8d4cc' }).svg);
  // a rope cut clean where a smaller absence crossed it: its upper part simply not there
  const rx = wallAt(ARC * 0.2, 0)[0] + 2.4, rz = 9.5, cut = 4.4; raw(line([P(rx, 12, rz), P(rx + 0.02, cut + 0.25, rz)], Math.max(1.6, K(rz) * 0.05), INK, 1) + line([P(rx, 12, rz), P(rx + 0.02, cut + 0.25, rz)], Math.max(0.8, K(rz) * 0.03), '#5a4a34', 1));
  raw(BK.tornVoid((s, t) => [rx - 0.3 + s, t, rz + 0.01], 0.3, cut, 0.16, 0.22, { rot: 0.4, fray: [[0.2, 3, 0.1]], depth: 0.1, cut: '#1c2628', fissures: 0 }).svg);
  raw(line([P(rx + 0.02, cut - 0.22, rz), P(rx, 1.7, rz)], Math.max(1.6, K(rz) * 0.05), INK, 1) + line([P(rx + 0.02, cut - 0.22, rz), P(rx, 1.7, rz)], Math.max(0.8, K(rz) * 0.03), '#5a4a34', 1));
}
// ---- the ringers' ropes: hanging out of the dark above, cut at every height; one with its woollen sally; a ladder
for (const [X, Z, end, sally] of [[-5.2, 11, 2.2, true], [-3.1, 12.5, 3.4, false], [-1.0, 13.5, 1.0, false], [1.2, 12.2, 4.6, false]]) {
  const top = P(X + 0.1, 12, Z), e = P(X, end, Z); raw(line([top, e], Math.max(1.6, K(Z) * 0.05), INK, 1) + line([top, e], Math.max(0.8, K(Z) * 0.03), '#5a4a34', 1));
  for (let k = 0; k < 5; k++) raw(line([e, [e[0] + (k - 2) * 1.2, e[1] + 4 + R() * 4]], 0.7, '#7a6a4c', 0.8));
  if (sally) { const a = P(X, end + 1.3, Z), b = P(X, end + 0.5, Z); raw(line([a, b], Math.max(4, K(Z) * 0.14), INK, 1) + line([a, b], Math.max(2.6, K(Z) * 0.1), '#3a4a5a', 1) + line([a, b], Math.max(2.6, K(Z) * 0.1), '#c8c0a8', 0.6, ' stroke-dasharray="2 3"')); }
}
{ // a ladder leaning to the fallen floor's sockets, rungs gone in places
  const a0 = P(-6.6, 0, 12.4), a1 = P(-6.0, 5.6, 13.6), b0 = P(-5.9, 0, 12.2), b1 = P(-5.4, 5.6, 13.4);
  raw(line([a0, a1], 3.4, INK, 1) + line([a0, a1], 1.8, '#3a3026', 1) + line([b0, b1], 3.4, INK, 1) + line([b0, b1], 1.8, '#3a3026', 1));
  for (let k = 1; k < 14; k++) { if (k === 5 || k === 9 || k === 10) continue; const u = k / 14; raw(line([[a0[0] + (a1[0] - a0[0]) * u, a0[1] + (a1[1] - a0[1]) * u], [b0[0] + (b1[0] - b0[0]) * u, b0[1] + (b1[1] - b0[1]) * u]], 2.4, INK, 1)); }
}
// ---- what is left of the bell frame: its lowest beam still spans the tower, the old bell's headstock under it with the
// gudgeon straps torn open, and the bell's wheel hanging off one end, spokes broken, its rope run off the rim to the floor
{
  const ZB = 12.4, y0 = 5.25, y1 = 5.85;
  const beam = [P(-9, y1, ZB), P(8, y1 + 0.15, ZB), P(8, y0 + 0.15, ZB), P(-9, y0, ZB)];
  raw(cel(beam, { Z: ZB, fill: '#2a241c', tex: 'url(#mottle)', texOp: 0.5, band: 5 }) + `<path d="${p2(beam)}" fill="${S.hatchA(4)}" opacity="0.35"/>`);
  for (let k = 0; k < 7; k++) { const X = -8 + k * 2.4 + R() * 0.8, A = P(X, y1 - 0.05, ZB), B = P(X + 0.9 + R(), y1 - 0.12, ZB); raw(line([A, B], 1, '#4a3e2e', 0.7)); }
  // braces down to the wall sockets
  for (const [x0, x1] of [[-9.5, -7.2], [8.4, 6.2]]) { const q = [P(x0, 3.6, ZB + 0.2), P(x1, y0 + 0.05, ZB), P(x1 + (x1 > 0 ? -0.5 : 0.5), y0 + 0.05, ZB), P(x0 + (x1 > 0 ? -0.3 : 0.3), 3.6, ZB + 0.2)]; raw(cel(q, { Z: ZB, fill: '#241e18', band: 3 })); }
  // the headstock: a short heavy block under the beam, its iron straps hanging open, nothing in them
  const hs = [P(-1.4, y0, ZB - 0.3), P(0.9, y0, ZB - 0.3), P(0.9, y0 - 0.55, ZB - 0.3), P(-1.4, y0 - 0.55, ZB - 0.3)];
  raw(cel(hs, { Z: ZB, fill: '#30281e', band: 4, tex: 'url(#mottle)', texOp: 0.5 }));
  for (const [X, a] of [[-1.0, -0.25], [-0.2, 0.15], [0.55, 0.32]]) { const A = P(X, y0 - 0.5, ZB - 0.35), B = P(X + Math.sin(a) * 0.9, y0 - 0.5 - Math.cos(a) * 0.9, ZB - 0.35); raw(line([A, B], 4.2, INK, 1) + line([A, B], 2.4, '#3c4a40', 1)); raw(`<circle cx="${f1(B[0])}" cy="${f1(B[1])}" r="2.6" fill="#3c4a40" stroke="${INK}" stroke-width="1"/>`); }
  // the wheel: a timber rim in a vertical plane, turned to us at a slant; spokes, two broken; the rope groove on the rim
  const WC = [1.7, 3.55, ZB - 0.6], WR = 1.65, ph = 0.8, at = (u, v) => [WC[0] + u * Math.cos(ph), WC[1] + v, WC[2] + u * Math.sin(ph)];
  const ring = (r, a0 = 0, a1 = Math.PI * 2, n = 64) => { const o = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push(P(...at(Math.cos(a) * r, Math.sin(a) * r))); } return o; };
  const outer = ring(WR), inner = ring(WR * 0.86).reverse();
  // a gap in the rim (broken out, lower left): draw the rim as an arc band
  const g0 = 3.55, g1 = 4.15, arcO = ring(WR, g1, g0 + Math.PI * 2, 70), arcI = ring(WR * 0.86, g1, g0 + Math.PI * 2, 70).reverse();
  raw(cel([...arcO, ...arcI], { Z: ZB, fill: '#3a2e20', band: 3, hi: true }));
  raw(`<path d="${smooth(ring(WR * 0.93, g1, g0 + Math.PI * 2, 70), false, 0.3)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.7"/>`);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; if (k === 3) continue; const len = k === 6 ? 0.5 : 0.86; const A = P(...at(Math.cos(a) * 0.14, Math.sin(a) * 0.14)), B = P(...at(Math.cos(a) * WR * len, Math.sin(a) * WR * len)); raw(line([A, B], 4.6, INK, 1) + line([A, B], 2.8, '#33291d', 1)); }
  const hub = ring(0.2); raw(cel(hub, { Z: ZB, fill: '#2a2218', band: 2 }));
  // the stock arm from the hub up to the headstock's end
  { const A = P(...at(0, 0)), B = P(0.85, y0 - 0.3, ZB - 0.3); raw(line([A, B], 6, INK, 1) + line([A, B], 4, '#2c2418', 1)); }
  // its rope: off the rim at the bottom right, hanging to the silt and coiled there
  const rs = P(...at(Math.cos(0.9) * WR, -Math.sin(0.9) * WR)), re = P(3.2, 0.05, ZB - 0.6);
  raw(`<path d="M${f1(rs[0])} ${f1(rs[1])} Q${f1(rs[0] + 4)} ${f1((rs[1] + re[1]) / 2)} ${f1(re[0])} ${f1(re[1])}" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M${f1(rs[0])} ${f1(rs[1])} Q${f1(rs[0] + 4)} ${f1((rs[1] + re[1]) / 2)} ${f1(re[0])} ${f1(re[1])}" fill="none" stroke="#5a4a34" stroke-width="1.4"/>`);
  for (let k = 0; k < 3; k++) raw(`<ellipse cx="${f1(re[0] + 6 + k * 2)}" cy="${f1(re[1] - 1 - k * 1.5)}" rx="${f1(14 - k * 3)}" ry="${f1(3.5 - k * 0.6)}" fill="none" stroke="${INK}" stroke-width="2.2"/><ellipse cx="${f1(re[0] + 6 + k * 2)}" cy="${f1(re[1] - 1 - k * 1.5)}" rx="${f1(14 - k * 3)}" ry="${f1(3.5 - k * 0.6)}" fill="none" stroke="#5a4a34" stroke-width="1.1"/>`);
  for (let i = 0; i < 4; i++) raw(I.kelp(-6 + i * 3.6 + R(), y0 - 0.1, ZB - 0.2, -(0.5 + R() * 1.1), { w: 0.05, col: '#162016' }));
}
raw(`<rect width="${W}" height="${H}" fill="${MURK}" opacity="0.34"/>` + G.edges(MURK, { l: 380, t: 140, steps: [0.14, 0.14, 0.16, 0.18] }));
// ---- the shafts from the bell openings above the left: hard, cold, crossing the tower to the right wall and the stage
for (const [x, w, len, op, sk] of [[180, 70, 520, 0.32, 1.25], [320, 110, 560, 0.36, 1.2], [470, 60, 520, 0.26, 1.15], [40, 40, 420, 0.2, 1.3]]) raw(G.shaft(x, -10, w, len, sk, SH, { op, fill: 0.09, spread: 40, gap: 4 }));
// where the shafts strike the curved wall: pale lit patches, stepped
for (const [s, y, w, h] of [[ARC * 0.62, 3.6, 2.4, 2.2], [ARC * 0.72, 2.4, 3.0, 2.0], [ARC * 0.9, 1.4, 2.2, 1.6]]) { const pts = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, m = 0.8 + R() * 0.3; pts.push(P(...wallAt(s + Math.cos(a) * w / 2 * m + Math.sin(a) * 0.5, y + Math.sin(a) * h / 2 * m))); } const c = P(...wallAt(s, y)); raw(S.glow(c[0], c[1], K(wallAt(s, y)[2]) * w * 0.7, K(wallAt(s, y)[2]) * h * 0.6, SH, 0.2)); }   // soft, not cut-out blobs
raw(I.motes(220, 0, 400, '#c8dcd4') + I.bubbles(26, 0, W, 20, 300, 1.4));
raw(G.edges(MURK, { l: 240, r: 60, t: 50, steps: [0.16, 0.18, 0.2, 0.22] }));
// ---- the floor: flags under drifted silt; the toll's rings pressed into the silt round the bell's lip; rope ends, a fallen sally
{
  raw(G.flags(-12, 16, 3.2, 14, '#4a5250', { size: 0.95, cracks: 14, vary: 0.18 }));
  // drifted silt: soft banks over most of the flags, thick against the wall and round the heap, thin where feet have
  // scuffed it; only a few flags still show clean
  for (let i = 0; i < 34; i++) { const X = -12 + R() * 28, Z = 3.4 + Math.pow(R(), 0.8) * 11, rx = 1.2 + R() * 2.8, rz = 0.5 + R() * 1.4, pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, m = 0.75 + R() * 0.45; pts.push(P(X + Math.cos(a) * rx * m, 0.01, Z + Math.sin(a) * rz * m)); } const c = R() < 0.5 ? '#525a52' : '#5e6458'; raw(`<path d="${smooth(pts, true, 0.6)}" fill="${c}" opacity="${f1(0.45 + R() * 0.3)}"/>`); raw(`<path d="${smooth(pts.slice(9, 15), false, 0.5)}" fill="none" stroke="#a8b4a8" stroke-width="1" opacity="0.3"/>`); }
  raw(`<path d="${pp([[-12, 0.005, 11.5], [16, 0.005, 11.5], [16, 0.005, 16], [-12, 0.005, 16]])}" fill="#5a6058" opacity="0.55"/>`);
  // silt over most of it, thinning toward the front, its surface rippled in rings round the bell's stage (X 9, Z 6.6)
  const bx = 9.2, bz = 6.8;
  for (let r = 1.2; r < 9; r += 0.55 + r * 0.06) { const pts = []; for (let k = 0; k <= 48; k++) { const a = Math.PI * 0.95 + k / 48 * Math.PI * 1.1, X = bx + Math.cos(a) * r * 1.4, Z = bz - Math.sin(a) * r * 0.8; if (Z < 3.4) continue; pts.push(P(X, 0.01, Z)); } if (pts.length > 3) raw(line(pts, Math.max(0.8, 2.2 - r * 0.15), INK, 0.45) + line(pts.map(([x, y]) => [x, y - 1.2]), 1, '#a8b8b0', 0.35)); }
  raw(`<path d="${pp([[-12, 0.005, 9.5], [16, 0.005, 9.5], [16, 0.005, 14], [-12, 0.005, 14]])}" fill="#7a8278" opacity="0.18"/>`);
  for (let i = 0; i < 8; i++) { const X = -11 + R() * 26, Z = 4 + R() * 9; raw(G.puddle(X, Z, 0.6 + R() * 0.8, 0.3, '#0c1416', '#9ab4aa')); }
  raw(S.occBand((s, t) => [-12 + s, 0, 3.2 + t], 28, 1.0, { op: 0.4 }));
  for (const [z1, op] of [[14, 0.18], [8, 0.14], [5.5, 0.14], [4.2, 0.16]]) raw(`<path d="${pp([[-14, 0, 3.0], [18, 0, 3.0], [18, 0, z1], [-14, 0, z1]])}" fill="${MURK}" opacity="${op}"/>`);
}

// ======================================================================== MID: the fallen ringing floor heaped low at the left
// the B pass: where the shafts strike the silt they lie on it in pale bars, the ripples catching the light
raw(PB.pool(1, 9, 5, 1.8, '#d4e8e0', 0.42) + PB.pool(5, 7.5, 4, 1.4, '#d4e8e0', 0.35) + PB.pool(-3, 11, 4, 1.4, '#d4e8e0', 0.3));
layer('mid');
{
  const Z = 10.2; const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(P(-8 + t * 7, Math.sin(t * Math.PI) * (0.9 - t * 0.4) + (R() - 0.5) * 0.06, Z)); }
  raw(`<path d="${smooth([P(-8.3, 0, Z), ...pts, P(-0.8, 0, Z)], true, 0.4)}" fill="#1a1c1a" stroke="${INK}" stroke-width="1"/>`);
  for (let k = 0; k < 9; k++) { const X = -7.8 + R() * 6, Y = R() * 0.6, l = 1.5 + R() * 2.5, a = (R() - 0.5) * 0.9, A = P(X, Y, Z - 0.3), B = P(X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.4 + 0.2, Z - 0.3 + R()); raw(line([A, B], K(Z) * 0.2, INK, 1) + line([A, B], K(Z) * 0.13, '#2e2820', 1)); }
  raw(I.kelp(-5, 0.5, Z - 0.4, -0.5, { w: 0.05, col: '#141c14' }) + I.barnacles(...P(-4, 0.3, Z - 0.5), 12, 8, Z, '#5a5c54'));
  // a lesser bell of the ring, fallen with the floor: on its side in the silt at the heap's end, mouth to us, clapper in it
  { const c = P(-8.4, 0.5, 10.6), k = K(10.6); raw(bell(c[0], c[1] - 2, k * 1.15, -1.95, 10.6, { mouth: true, clapper: true, verd: 7, col: '#34382a' })); raw(`<path d="${smooth([[c[0] - k * 1.0, c[1] + k * 0.5], [c[0] - k * 0.6, c[1] + k * 0.18], [c[0], c[1] + k * 0.26], [c[0] + k * 0.7, c[1] + k * 0.3], [c[0] + k * 1.1, c[1] + k * 0.52]], false, 0.5)} Z" fill="#3c443e" stroke="${INK}" stroke-width="1"/>`); }
  // a ringer's hand bell dropped in the silt, verdigris; a coil of rope
  const c = P(-0.6, 0.1, 9.0), k = K(9); raw(cel([[c[0] - k * 0.12, c[1]], [c[0] + k * 0.12, c[1]], [c[0] + k * 0.08, c[1] - k * 0.18], [c[0], c[1] - k * 0.22], [c[0] - k * 0.08, c[1] - k * 0.18]], { Z: 9, fill: '#2e4a40', band: 1 }));
}

// ======================================================================== FORE: joists of the first floor overhead, the stair turret door at the left
layer('fore');
{
  // the first floor's joists, snapped, jutting from the near wall over the top of the frame; a hanging board, kelp
  const ZN = 4.2;
  for (const [x0, y0, l, a, w] of [[-4.6, 2.6, 1.7, 0.1, 0.26], [-4.6, 3.0, 1.1, -0.05, 0.24], [-4.6, 2.25, 2.3, 0.18, 0.28], [4.8, 2.85, 0.8, Math.PI - 0.1, 0.26]]) {
    const A = [x0, y0], B = [x0 + Math.cos(a) * l, y0 + Math.sin(a) * l * 0.3], q = [[A[0], A[1]], [B[0], B[1]], [B[0], B[1] + w], [A[0], A[1] + w]].map(([x, y]) => P(x, y, ZN));
    raw(cel(q, { Z: ZN, fill: '#1c1812', tex: 'url(#mottle)', texOp: 0.5, band: 5 }) + `<path d="${p2(q)}" fill="${S.hatchA(3)}" opacity="0.45"/>`);
    const e = P(B[0], B[1] + w / 2, ZN); raw(`<path d="M${f1(e[0])} ${f1(e[1] - 12)} l${f1(Math.cos(a) * 14)} 4 l${f1(-Math.cos(a) * 6)} 4 l${f1(Math.cos(a) * 12)} 5 l${f1(-Math.cos(a) * 14)} 3 Z" fill="#6a5a40" stroke="${INK}" stroke-width="1"/>`);
    raw(I.kelp(B[0] - Math.cos(a) * 0.4, B[1], ZN - 0.05, 0.3 + R() * 0.4, { w: 0.04, col: '#141c14' }));
  }
  // the stair turret's door at the left edge: a round-headed dark doorway, the newel steps winding up inside, ashlar jamb
  const Zd = 4.6, at = (s, t) => [-6.4 + s, t, Zd];
  raw(ashlar(at, 1.6, 4.5, '#2a3234', { scale: 0.7, rough: true, vary: 0.2 }) + hatch3(at, 0, 1.6, 0, 4.5, 0.8, { op: 0.45 }) + hatch3(at, 0, 1.6, 0, 4.5, -0.7, { op: 0.35 }));
  const dq = G.arch(-6.2, -5.15, 1.8, 'round', { n: 6 }).map(([x, y]) => P(x, y, Zd)); raw(`<path d="${p2(dq)}" fill="#05080a" stroke="${INK}" stroke-width="2.4"/>`);
  for (let k = 0; k < 5; k++) { const y = 2.0 - k * 0.32, A = P(-6.15, y, Zd + 0.5), B = P(-5.4 - k * 0.08, y + 0.1, Zd + 0.5); raw(line([A, B], 2, '#3a4446', 0.8)); }
  raw(I.barnacles(...P(-5.6, 0.3, Zd), 30, 16, Zd, '#5a5c54'));
  for (const [cx, sd] of [[60, -1], [W - 50, 1]]) { const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([cx + sd * (t - 0.5) * 180, H - 10 - Math.sin(t * Math.PI) * (20 + R() * 8)]); } raw(G.rockMass([[cx - 100, H + 4], ...pts, [cx + 100, H + 4]], 3.5, '#121a1c', { fiss: 3, hop: 0.6 })); }
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), S.svgLayer(l));
fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +sc(6).toFixed(4) }, boss_stage: { x_from: 814, x_to: 1480, note: 'right 45%: ruler centred about x 1165 at 1x' } }, null, 1));
console.log(ROOM, 'layers written');
