// World II, the Rotmire: THE PEAT BOG (room key `mire_bog`), Living Ink, polish round (group g1; replaces the round 2
// "peat cutting" trench on Cole's note). The open moss away from the stilt villages: wet hummocky bog to the horizon,
// eroded peat hags standing up out of it with black pools between them, cut turf stacked to dry in clamps, the old timber
// trackway winding out across it on its posts with a little bridge over a channel; cotton-grass, sphagnum, sedge. The bog
// keeps everything it is given: a tanned face and hand show in a hag's eroded face, a body lies under a pool's skin.
// Encounters: "The Sunken Path" (bog bodies, leeches), "The Peat Cutting" (bog body, fen hag, mire toad), "Under the
// Bridge" (leeches, bog troll).
// Space: open exterior, flat and wide, low horizon, no walls. Light: DUSK (Cole, 2026-12-08: redone to sit with the other
// Rotmire rooms): the sun just down behind the far end of the trackway, a dull amber and rose band under heavy cloud, the
// pools holding it, horn lanterns lit along the track; everything else low-key green-grey and peat. Shapes: the hags' low broken banks, the trackway's line of posts, flat pools; horizontals.
// Courses: toxin (bile scum, toadstools, mould on the turf), water (tanned bodies, black pools, nothing rots).
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'II');
const W = 1480, H = 480, ROOM = 'mire_bog';
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 2442, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#1c1a10' });
const { P, K, sc, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, stain, smooth, chip, tone } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK), { line } = G, II = G.II;
const FOG = '#4e5646', MURK = '#14160e', SPH = '#36381e', PEATC = '#261c12', GLOWC = '#d09a52', ROSE = '#a8705a';
const fog = G.fogger(FOG, 8, 90, 0.8);
const SUNX = 790, SUNY = 304;   // the sun just under the horizon, behind the trackway's far end

// cotton-grass: thin stalks with white tufted heads
const cotton = (x, y, h, n) => { let s = ''; for (let i = 0; i < n; i++) { const dx = (R() - 0.5) * h * 0.6, hh = h * (0.6 + R() * 0.5), tip = [x + dx + (R() - 0.5) * h * 0.2, y - hh]; s += line([[x + dx * 0.3, y], tip], 0.6, '#3a3a22', 0.9) + `<ellipse cx="${f1(tip[0])}" cy="${f1(tip[1] - h * 0.04)}" rx="${f1(Math.max(0.7, h * 0.035))}" ry="${f1(Math.max(0.9, h * 0.05))}" fill="#b4ae98" stroke="${INK}" stroke-width="0.35"/>`; } return s; };
// a peat hag: an eroded island of peat standing above the bog, its top an irregular sward overhanging, its near face a
// steep dark bank with strata and roots; o.body: a tanned face and hand in the face
function hag(X, Z, w, d, h, o = {}) {
  // the plan: an irregular island; every rim point its own height, so the top dips and humps and the face's top edge with
  // it (2026-12-08: the old flat-topped hags read as boxes)
  const top = [], n = 24; for (let k = 0; k < n; k++) { const a = k / n * 6.283, m = 0.7 + R() * 0.4 + 0.12 * Math.sin(a * 3 + X); top.push([X + Math.cos(a) * w / 2 * m, Z + Math.sin(a) * d / 2 * m, h * (0.72 + R() * 0.3 + 0.12 * Math.sin(a * 2.3 + Z)) * (k % 7 === 3 ? 0.7 : 1)]); }
  const front = top.filter(([, z]) => z <= Z + d * 0.1).sort((a, b) => a[0] - b[0]);
  const ft = front.map(([x, z, y]) => P(x, y, z)), fb = front.map(([x, z]) => P(x + (R() - 0.5) * 0.15, 0, z - 0.08)).reverse();
  let s = `<path d="${smooth([...ft, ...fb], true, 0.3)}" fill="${fog(PEATC, Z)}"/><path d="${smooth([...ft, ...fb], true, 0.3)}" fill="url(#mottle)" opacity="0.55"/>`;
  const cid = S.id('hg'); s += `<clipPath id="${cid}"><path d="${smooth([...ft, ...fb], true, 0.3)}"/></clipPath><g clip-path="url(#${cid})">`;
  // strata: broken, wavy bands of paler and darker peat that run part way across and stop
  for (const [t, c] of [[0.2, '#3a2a1a'], [0.38, '#4e3a24'], [0.55, '#2a1c10'], [0.72, '#5a462c'], [0.86, '#3e2e1c']]) { const i0 = Math.floor(R() * front.length * 0.4), i1 = Math.min(front.length, i0 + 3 + Math.floor(R() * front.length * 0.8));
    if (i1 - i0 >= 2) s += line(front.slice(i0, i1).map(([x, z, y]) => P(x, y * t + (R() - 0.5) * 0.04, z - 0.05)), Math.max(1, K(Z) * (0.04 + R() * 0.06)), fog(c, Z), 0.55 + R() * 0.3); }
  // the undercut foot, where the water eats into it: a dark ragged band
  s += `<path d="${smooth([...front.map(([x, z, y]) => P(x, y * (0.1 + R() * 0.08), z - 0.06)), ...fb], true, 0.3)}" fill="${fog('#0c0804', Z)}" opacity="0.7"/>`;
  s += `<path d="${smooth([...ft, ...fb], true, 0.3)}" fill="${S.hatchA(Z)}" opacity="0.45"/>`;
  // erosion: rain-cut gullies down the face (a dark slot with a lit lip on its left), and slabs slumped off the foot
  for (let g = 0; g < Math.max(1, Math.round(w * 0.6)); g++) { const i2 = 1 + Math.floor(R() * (ft.length - 2)), a2 = ft[i2], gb = fb[fb.length - 1 - i2] || a2, len = 0.45 + R() * 0.4, gw = K(Z) * (0.03 + R() * 0.04), bend = (R() - 0.5) * K(Z) * 0.25;
    const y0 = a2[1] + K(Z) * 0.06, y1 = a2[1] + (gb[1] - a2[1]) * len, m = [a2[0] + bend, (y0 + y1) / 2];
    s += `<path d="M${f1(a2[0] - gw)} ${f1(y0)} Q${f1(m[0] - gw * 1.4)} ${f1(m[1])} ${f1(a2[0] + bend * 1.6 - gw * 2.4)} ${f1(y1)} L${f1(a2[0] + bend * 1.6 + gw * 2.4)} ${f1(y1)} Q${f1(m[0] + gw * 1.4)} ${f1(m[1])} ${f1(a2[0] + gw)} ${f1(y0)} Z" fill="${fog('#120c06', Z)}" opacity="0.6"/>`; }
  for (let k = 0; k < 6; k++) { const i = Math.floor(R() * (ft.length - 1)), a = ft[i], l = K(Z) * (0.15 + R() * 0.3); s += line([a, [a[0] + 2, a[1] + l], [a[0] - 1, a[1] + l * 1.6]], Math.max(0.5, K(Z) * 0.012), '#1e140c', 0.8); }
  if (o.body) { const i = Math.floor(ft.length / 2), c = [(ft[i][0] + fb[fb.length - 1 - i][0]) / 2, (ft[i][1] * 0.6 + fb[fb.length - 1 - i][1] * 0.4)]; s += II.peatBody(c[0], c[1], K(Z), 'face', fog(II.TAN, Z, 0.6)) + II.peatBody(c[0] + K(Z) * 0.45, c[1] + K(Z) * 0.1, K(Z), 'hand', fog(II.TAN, Z, 0.6)); }
  s += `</g><path d="${smooth([...ft, ...fb], true, 0.3)}" fill="none" stroke="${INK}" stroke-width="${f1(Math.max(0.6, K(Z) * 0.025))}"/>`;
  for (let k = 0; k < Math.max(2, Math.round(w)); k++) { const x = front[0][0] + R() * (front[front.length - 1][0] - front[0][0]), c = P(x, 0, Z - 0.35 - R() * 0.3), kk = K(Z), ww = kk * (0.25 + R() * 0.35), hh = kk * (0.12 + R() * 0.15);
    s += cel(chip([[c[0] - ww, c[1]], [c[0] + ww, c[1]], [c[0] + ww * 0.8, c[1] - hh], [c[0] - ww * 0.7, c[1] - hh * 1.1]], 0.5), { Z, fill: fog(tone('#2e2014', 0.2), Z), band: 1, tex: 'url(#mottle)', texOp: 0.5 }) + line([[c[0] - ww * 0.7, c[1] - hh * 1.1], [c[0] + ww * 0.8, c[1] - hh]], Math.max(0.6, kk * 0.02), fog(SPH, Z), 0.8); }   // slumped slabs, moss still on top
  // the top sward: sedge and heather overhanging the edge, sphagnum, cotton-grass
  const tp = top.map(([x, z, y]) => P(x, y, z)); s += `<path d="${smooth(tp, true, 0.4)}" fill="${fog(SPH, Z)}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, K(Z) * 0.02))}"/><path d="${smooth(tp, true, 0.4)}" fill="url(#mottle)" opacity="0.5"/>`;
  { const back = top.filter(([, z]) => z > Z).sort((a2, b2) => a2[0] - b2[0]).map(([x, z, y]) => P(x, y + 0.02, z)), c0 = P(X, h, Z), nr = Math.max(0, 1 - Math.abs(c0[0] - SUNX) / 520);
    if (back.length > 2) s += line(back, Math.max(0.8, K(Z) * 0.03), mix('#6a6040', GLOWC, nr), 0.35 + nr * 0.4); }   // the afterglow along the far rim
  { const lip = ft.map(([x, y]) => [x + (R() - 0.5) * 2, y + K(Z) * (0.05 + R() * 0.06)]); s += `<path d="${smooth([...ft.map(([x, y]) => [x, y - K(Z) * 0.03]), ...lip.slice().reverse()], true, 0.4)}" fill="${fog('#2c2c16', Z)}" stroke="${INK}" stroke-width="${f1(Math.max(0.6, K(Z) * 0.02))}"/>`;
    { const xs = lip.map(p => p[0]), yl = lip.reduce((a, p) => a + p[1], 0) / lip.length; s += require('./materials_v2')(S).hangRoots(Math.min(...xs) + 2, Math.max(...xs) - 2, yl, Z, { n: Math.max(4, Math.round(w * 1.5)), len: K(Z) * 0.35, w: Math.max(0.8, K(Z) * 0.025), col: '#2a1e12', depth: 1, seed: Math.round(X * 31 + Z * 7) + 3 }); }   // materials v2 roots
    if (o.cut) { const fx0 = front[0][0], fx1 = front[front.length - 1][0]; for (let x = fx0 + 0.15; x < fx1 - 0.1; x += 0.12 + R() * 0.06) { const A = P(x, h * (0.15 + R() * 0.1), Z - 0.2), B = P(x, h * (0.6 + R() * 0.15), Z - 0.2); s += `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${INK}" stroke-width="0.6" opacity="0.4"/>`; } } }
  for (let k = 0; k < Math.max(3, w * 2); k++) { const [x, z] = top[Math.floor(R() * top.length)], c = P(X + (x - X) * R(), h * 0.86, Z + (z - Z) * R()); s += II.reeds(c[0], c[1], K(Z) * (0.25 + R() * 0.25), 3, fog(R() < 0.5 ? '#5a5a36' : '#6a5a34', Z), { heads: 0 }); }
  for (let k = 0; k < w; k++) { const c = P(X + (R() - 0.5) * w * 0.7, h * 0.86, Z + (R() - 0.5) * d * 0.5); s += cotton(c[0], c[1], K(Z) * 0.35, 3); }
  if (R() < 0.5) { const c = P(X + (R() - 0.5) * w * 0.4, h * 0.86, Z); s += BK.toadstools(c[0], c[1], Math.max(1.5, K(Z) * 0.07), 3, fog('#b0a070', Z)); }
  return s;
}
// a black bog pool in the floor plane at dusk: near-black water holding the sky in broken horizontal strokes, the amber of
// the afterglow where the pool lies under it (strongest far off, where the eye looks along the water), the grey cloud
// elsewhere; a scum skin; a rim of sphagnum; the cotton-grass and sedge at its edge doubled upside down
function pool(X, Z, w, d, o = {}) {
  const pts = []; for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283, m = 0.75 + R() * 0.35; pts.push(P(X + Math.cos(a) * w / 2 * m, 0.002, Z + Math.sin(a) * d / 2 * m)); }
  const c = P(X, 0.002, Z), k = K(Z), near = Math.max(0, 1 - Math.abs(c[0] - SUNX) / (260 + Z * 6)), far = Math.min(1, Z / 40);
  let s = `<path d="${smooth(pts, true, 0.5)}" fill="${mix('#0c100a', '#2a2418', near * far * 0.6)}" stroke="${fog('#2e2e1a', Z)}" stroke-width="${f1(Math.max(1, K(Z) * 0.08))}"/>`;
  const cid = S.id('pl'); s += `<clipPath id="${cid}"><path d="${smooth(pts, true, 0.5)}"/></clipPath><g clip-path="url(#${cid})">`;
  for (let i = 0; i < 12 + w * 5; i++) { const yy = c[1] + (R() - 0.5) * k * d * 0.32, ww = k * w * (0.06 + R() * 0.3), xx = c[0] - ww / 2 + (R() - 0.5) * k * w * 0.6, nr = Math.max(0, 1 - Math.abs(xx + ww / 2 - SUNX) / (220 + Z * 5));
    const col = R() < 0.25 ? '#080a06' : mix('#5a5c4a', R() < 0.5 ? GLOWC : '#e0b070', Math.min(1, nr * (0.5 + far)));
    s += `<path d="M${f1(xx)} ${f1(yy)} l${f1(ww)} 0" stroke="${col}" stroke-width="${f1(Math.max(0.6, k * 0.012))}" opacity="${f1(0.35 + R() * 0.45 + nr * 0.2)}"/>`; }
  s += '</g>';
  // the sedge on the near rim, and its reflection
  for (let i = 0; i < Math.max(3, w * 1.2); i++) { const a = Math.PI * (0.15 + R() * 0.7), q = P(X + Math.cos(a) * w / 2 * 0.95, 0, Z - Math.sin(a) * d / 2 * 0.95); s += II.reeds(q[0], q[1], k * (0.18 + R() * 0.12), 3, fog('#3e3e24', Z), { heads: 0.1 }); }
  if (o.scum) s += `<ellipse cx="${f1(c[0] + k * w * 0.15)}" cy="${f1(c[1])}" rx="${f1(k * w * 0.18)}" ry="${f1(k * d * 0.05)}" fill="${II.BILED}" opacity="0.55"/>`;
  if (o.body) { const b = P(X - w * 0.1, 0.004, Z); s += `<path d="${smooth([[b[0] - k * 0.8, b[1]], [b[0] - k * 0.3, b[1] - k * 0.05], [b[0] + k * 0.5, b[1] - k * 0.04], [b[0] + k * 0.7, b[1] + k * 0.02], [b[0], b[1] + k * 0.06]], true, 0.5)}" fill="${II.TAN}" opacity="0.45" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.5"/>`; }
  return s;
}
// a turf clamp: turves stacked crosswise into a low ridge to dry, mould-furred, its top capped with sods
function clamp(X, Z, l, o = {}) {
  // turves set to dry in a loose tapering ridge (2026-12-08: the even rows read as brick walls): each turf its own size,
  // tilt and tone, gaps between them, the top row capped with sods still green
  let s = ''; const rows = 3 + Math.floor(R() * 2), n0 = Math.max(2, Math.round(l / 0.36));
  for (let r = 0; r < rows; r++) { const n = n0 - r * 1.3, x0 = X + (n0 - n) * 0.18; let x = x0;
    for (let k = 0; k < n; k++) { const w = 0.24 + R() * 0.14, hh = 0.11 + R() * 0.07, y = r * 0.15 + (R() - 0.5) * 0.03, tilt = (R() - 0.5) * 0.06;
      const q = [P(x, y + tilt, Z), P(x + w, y - tilt, Z), P(x + w - 0.02, y + hh - tilt, Z), P(x + 0.02, y + hh + tilt, Z)];
      s += cel(chip(q, 0.7), { Z, fill: fog(tone(r === rows - 1 ? '#3a3020' : '#2c2016', 0.3), Z), band: 0.7, tex: 'url(#mottle)', texOp: 0.55, inkW: Math.max(0.4, K(Z) * 0.008) });
      s += line([q[3], q[2]], Math.max(0.5, K(Z) * 0.008), fog(r === rows - 1 ? '#4a4c28' : '#4a3a26', Z), 0.7);   // the dried top edge
      x += w + 0.03 + R() * 0.05; } }
  return s + `<path d="${pp([[X, 0, Z], [X + l, 0, Z], [X + l, 0, Z + 0.8], [X, 0, Z + 0.8]])}" fill="${fog('#1a140c', Z)}" opacity="0.5"/>`;
}

layer('far');
// ---- the sky at dusk: heavy dark overcast pressing down, a low band of dull amber and rose where the sun has just gone,
// cloud banks of every size lit from beneath near the glow, dark and hatched in their bellies away from it
raw(`<rect width="${W}" height="${H}" fill="#181a14"/>`);
raw(G.sky([[0, '#121410'], [0.2, '#1a1c16'], [0.36, '#262820'], [0.48, '#363628'], [0.56, '#4e4a34'], [0.6, '#6e5e3e'], [0.625, '#8e7044'], [0.64, '#a07a48'], [1, '#2a2618']]));
S.DEFS.push(`<radialGradient id="sunh"><stop offset="0" stop-color="#f0c27a" stop-opacity="0.9"/><stop offset="0.25" stop-color="#d89a56" stop-opacity="0.55"/><stop offset="0.6" stop-color="${ROSE}" stop-opacity="0.18"/><stop offset="1" stop-color="${ROSE}" stop-opacity="0"/></radialGradient>`);
raw(S.GLOW(`<ellipse cx="${SUNX}" cy="${SUNY}" rx="430" ry="120" fill="url(#sunh)"/>`));
{ // cloud banks far (low, small, lit) to near (high, big, dark); the lit bellies face the glow
  const CL = []; for (let i = 0; i < 15; i++) { const y = 26 + Math.pow(R(), 0.8) * 240; CL.push([y, R() * W * 1.1 - 60]); }
  CL.sort((a, b) => a[0] - b[0]);
  for (const [cy, cx] of CL) { const depth = (cy - 30) / 250, near = Math.max(0, 1 - Math.abs(cx - SUNX) / 620) * Math.pow(depth, 1.5), kind = R();
    const w = Math.max(240, (480 - depth * 240) * (kind < 0.5 ? 1.8 : 0.9 + R() * 0.6)), h = Math.max(18, (70 - depth * 44) * (kind < 0.5 ? 0.45 : 0.8 + R() * 0.4));
    const col = mix(mix('#1c1e18', '#4a4636', Math.pow(depth, 1.2)), '#6e5a3c', near * 0.6);
    raw(G.softCloud(cx, cy, w, h, col, { n: Math.max(14, Math.round(w / 16)), op: 0.85, lit: mix(col, near > 0.15 ? GLOWC : '#8a8a72', 0.35 + near * 0.3), dark: mix(col, '#0a0a08', 0.45) }));
    }
  raw(`<rect x="0" y="0" width="${W}" height="250" fill="${S.hatchA(40)}" opacity="0.12"/><rect x="0" y="0" width="${W}" height="140" fill="${S.hatchB(40)}" opacity="0.1"/>`);
  // (no ray fan: it read as a cartoon sunburst)
}
// ---- distance: the flat bog to the horizon: low hummock lines in layers, a far row of turf clamps, stunted birches, a
// line of the hags' marker posts, mist lying on it
{
  for (const [y, c, a] of [[298, '#3a3a2c', 3], [302, '#2e2e22', 5], [308, '#24241a', 7]]) raw(`<path d="${smooth([[-10, y + 10], ...Array.from({ length: 34 }, (_, i) => [i * 45, y - R() * a - Math.sin(i * 0.9) * a * 0.5]), [W + 10, y + 10], [W + 10, 330], [-10, 330]], true, 0.6)}" fill="${c}"/>`);
  for (const [X, Z] of [[-38, 70], [-30, 62], [26, 66], [40, 74], [55, 80]]) { const t = G.otree(X, -0.3, Z, 3 + R() * 2.5, { kind: 'birch', col: fog('#5a5a4e', Z), roots: false }); raw(t.svg); }
  for (let i = 0; i < 9; i++) { const X = -30 + i * 7.5 + R() * 3, Z = 55 + R() * 15; raw(clamp(X, Z, 2 + R() * 2)); }
  for (let i = 0; i < 7; i++) { const X = 6 + i * 2.8, Z = 30 + i * 6; raw(II.post(X, 0, 1.4, Z, 0.12, fog('#1e1810', Z))); }
  raw(G.softBank(-10, W + 10, 300, 16, { col: '#6a6a54', op: 0.32, below: 8 }));
  raw(S.GLOW(`<ellipse cx="${SUNX}" cy="301" rx="300" ry="7" fill="${GLOWC}" opacity="0.35"/>`));   // the glow lying along the horizon
}
raw(BK.quiet(MURK, 300, 390, { steps: [0.04, 0.05, 0.06, 0.08], hop: 0.06 }));
// ---- the bog itself (floor plane Y 0, Z 3 to the horizon): sphagnum and sedge, hummocks, worn wet hollows
{
  const at = (s2, t) => [-60 + s2, 0, 3 + t];
  raw(`<path d="${pp([at(0, 0), at(120, 0), at(120, 140), at(0, 140)])}" fill="#2a2a1a"/><path d="${pp([at(0, 0), at(120, 0), at(120, 140), at(0, 140)])}" fill="url(#mottle)" opacity="0.6"/>`);
  for (const [z1, op] of [[60, 0.22], [35, 0.18], [22, 0.14], [14, 0.1]]) raw(`<path d="${pp([at(0, z1 - 3), at(120, z1 - 3), at(120, 140), at(0, 140)])}" fill="${FOG}" opacity="${op}"/>`);
  // hummocks: low mounds of sphagnum and sedge, everywhere, smaller and paler with distance
  for (let i = 0; i < 320; i++) { const Z = 3.5 + Math.pow(R(), 1.6) * 45, X = -30 + R() * 60, k = K(Z), c = P(X, 0, Z), w = k * (0.4 + R() * 0.6), h = k * (0.1 + R() * 0.15);
    raw(`<path d="${smooth([[c[0] - w, c[1]], [c[0] - w * (0.5 + R() * 0.3), c[1] - h * (0.6 + R() * 0.4)], [c[0] + (R() - 0.5) * w * 0.4, c[1] - h], [c[0] + w * (0.5 + R() * 0.3), c[1] - h * (0.5 + R() * 0.4)], [c[0] + w, c[1]], [c[0] + w * 0.3, c[1] + h * 0.15], [c[0] - w * 0.4, c[1] + h * 0.12]], true, 0.5)}" fill="${fog(R() < 0.5 ? '#36361e' : '#30301c', Z)}" opacity="0.9"/>` + line([[c[0] - w * 0.6, c[1] - h * 0.7], [c[0], c[1] - h * 1.02], [c[0] + w * 0.5, c[1] - h * 0.75]], Math.max(0.6, k * 0.015), fog(Math.abs(c[0] - SUNX) < 300 ? '#6a5a36' : '#4a4a2c', Z), 0.5));
    if (R() < 0.3) raw(II.reeds(c[0], c[1] - h * 0.5, k * 0.3, 3, fog('#3e3e24', Z), { heads: 0 })); if (R() < 0.1) raw(cotton(c[0], c[1] - h, k * 0.35, 2)); }
}
// ---- the firm bank the company stands on (Cole, 2026-12-09: "so it doesn't look like we're all just standing on water"):
// a broad raised bank of trodden peat and short moor turf, warmer and lighter than the bog behind; its back a cut lip
// with a dark peat face dropping to the wet moss; tufts and heather along the lip, stones, roots, boot prints. The
// trackway starts on it and runs off its back over the bog.
const EDGE = []; for (let X = -24; X <= 24.01; X += 0.5) EDGE.push([X, 8.6 + Math.sin(X * 0.37) * 0.45 + Math.sin(X * 1.3) * 0.15 + (R() - 0.5) * 0.08]);
const edgeZ = X => { const i = Math.max(0, Math.min(EDGE.length - 2, Math.floor((X + 24) / 0.5))), u = (X + 24) / 0.5 - i; return EDGE[i][1] + (EDGE[i + 1][1] - EDGE[i][1]) * u; };
{
  const lip = EDGE.map(([X, Z]) => P(X, 0, Z));
  // beyond the lip the bog lies lower: the black wet peat at the bank's foot, in its shadow, is what shows the drop
  raw(`<path d="${p2([...lip, ...EDGE.slice().reverse().map(([X, Z]) => P(X, 0, Z + 0.9 + Math.sin(X * 0.8) * 0.2))])}" fill="#0e0c06" opacity="0.85"/>`);
  for (let i = 0; i < 70; i++) { const X = -22 + R() * 44, Z = edgeZ(X) + 0.2 + R() * 0.6, q = P(X, 0.001, Z), ww = K(Z) * (0.2 + R() * 0.6); raw(`<path d="M${f1(q[0])} ${f1(q[1])} l${f1(ww)} 0" stroke="${R() < 0.5 ? '#5a5240' : '#8a6c44'}" stroke-width="0.9" opacity="${f1(0.25 + R() * 0.35)}"/>`); }   // wet, catching the sky
  const top = [...lip, P(24, 0, 3.0), P(-24, 0, 3.0)];
  raw(`<path d="${p2(top)}" fill="#54462e"/><path d="${p2(top)}" fill="url(#mottle)" opacity="0.55"/>`);
  // the bank's skin: short turf, bare trodden peat, a few wet hollows, each a patch with its own edge
  for (let i = 0; i < 60; i++) { const X = -20 + R() * 40, Z = 3.4 + R() * 5.0, w = 0.8 + R() * 2.6, d = 0.3 + R() * 0.8, kind = R(), pts = [];
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, m = 0.75 + R() * 0.4, x = X + Math.cos(a) * w / 2 * m; pts.push(P(x, 0.001, Math.min(edgeZ(x) - 0.08, Z + Math.sin(a) * d / 2 * m))); }
    const col = kind < 0.5 ? tone('#5c5a32', 0.15) : kind < 0.92 ? tone('#5e4630', 0.15) : '#2a2012';
    raw(`<path d="${smooth(pts, true, 0.5)}" fill="${col}" opacity="0.85" stroke="${mix(col, INK, 0.5)}" stroke-width="0.6" stroke-opacity="0.5"/>`); }
  // grass blades all over it, thicker toward the lip, a few catching the dusk
  for (let i = 0; i < 1400; i++) { const X = -20 + R() * 40, Z = 3.4 + Math.pow(R(), 0.7) * 5.2; if (Z > edgeZ(X) - 0.05) continue;
    const [x, y] = P(X, 0, Z), k = K(Z), l = k * (0.03 + R() * 0.05), lean = (R() - 0.5) * l * 0.6, lit = R() < 0.18;
    raw(`<path d="M${f1(x)} ${f1(y)} q${f1(lean * 0.3)} ${f1(-l * 0.6)} ${f1(lean)} ${f1(-l)}" stroke="${lit ? '#9a8a56' : R() < 0.5 ? '#6a6838' : '#44401e'}" stroke-width="${f1(Math.max(0.5, k * 0.004))}" fill="none" opacity="0.8"/>`); }
  // stones pressed into the bank, half sunk
  for (let i = 0; i < 34; i++) { const X = -16 + R() * 32, Z = 5.4 + R() * 3; if (Z > edgeZ(X) - 0.2) continue; const c = P(X, 0, Z), k = K(Z), w = k * (0.06 + R() * 0.08), h = w * (0.45 + R() * 0.3);
    raw(cel(chip([[c[0] - w, c[1]], [c[0] + w, c[1]], [c[0] + w * 0.7, c[1] - h], [c[0] - w * 0.6, c[1] - h * 1.1]], 0.5), { Z, fill: tone('#6a6454', 0.2), band: 0.8, inkW: 0.7 })); }
  // boot prints along the worn way, each holding a little water and a glint of the sky
  for (let i = 0; i < 9; i++) { const Z = 4.5 + R() * 3.5, X = -1 + Math.sin(Z * 0.6) * 1.5 + (R() - 0.5) * 1.6, c = P(X, 0.002, Z), k = K(Z);
    raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(k * 0.07)}" ry="${f1(k * 0.018)}" fill="#1e160c" opacity="0.5"/>`); }
  // the lip: lit along its top by the afterglow, tufts of moor grass, cotton-grass and heather standing on it, roots hanging
  raw(line(lip, 1.6, INK, 1) + line(lip.map(([x, y]) => [x, y - 0.8]), 1.1, '#7a6a42', 0.8));
  for (const [X, Z] of EDGE) { const c = P(X + (R() - 0.5) * 0.4, 0, Z - 0.05), k = K(Z);
    if (R() < 0.9) raw(II.reeds(c[0], c[1], k * (0.16 + R() * 0.2), 5 + Math.floor(R() * 5), R() < 0.5 ? '#4a4a28' : '#5a5430', { heads: 0.05 }));
    if (R() < 0.35) { for (let j = 0; j < 5; j++) raw(`<circle cx="${f1(c[0] + (R() - 0.5) * k * 0.2)}" cy="${f1(c[1] - k * (0.02 + R() * 0.05))}" r="${f1(Math.max(0.8, k * 0.015))}" fill="${R() < 0.4 ? '#6a3a48' : '#3a2a22'}" stroke="${INK}" stroke-width="0.4"/>`); }   // heather
    if (R() < 0.2) raw(cotton(c[0], c[1], k * 0.22, 2));
    if (R() < 0.5) { const r0 = P(X, -0.02, Z + 0.02); raw(line([r0, [r0[0] + (R() - 0.5) * 3, r0[1] + K(Z) * (0.06 + R() * 0.12)]], 0.7, '#3a2a18', 0.8)); } }
}
// ---- the middle: peat hags standing out of the bog, black pools between them, turf clamps, the trackway and its bridge
{
  const T = [];
  for (const [X, Z, w, d, h, o] of [[-8.8, 10.6, 6.5, 2.4, 1.9, {}], [9.5, 12.8, 4.5, 2, 1.45, { cut: true, body: true }], [-14, 22, 7, 3, 1.6, { body: true }], [-4, 30, 5, 2.5, 1.2, {}], [9, 26, 6, 2.8, 1.8, {}], [18, 19, 5, 2.4, 1.4, {}], [-22, 34, 6, 3, 1.3, {}], [24, 36, 7, 3, 1.5, {}], [-9, 44, 6, 2.6, 1.1, {}], [3, 17.5, 3.5, 1.6, 0.9, {}], [-30, 26, 5, 2, 1.0, {}], [32, 28, 6, 2.4, 1.2, {}], [-1, 52, 8, 3, 1.0, {}]]) T.push([Z, () => hag(X, Z, w, d, h, o)]);
  for (const [X, Z, w, d, o] of [[-9.5, 9.2, 3, 0.8, {}], [7.5, 9.6, 3.6, 0.9, { scum: true }], [3, 12.2, 2.5, 0.7, {}], [-6, 16, 5, 1.6, { scum: true }], [5, 21, 8, 2.4, { body: true }], [-16, 27, 5, 1.8, {}], [14, 30, 9, 2.6, { scum: true }], [-2, 37, 12, 3, {}], [-20, 15, 3, 1, {}], [1, 14.5, 2, 0.6, {}], [20, 24, 4, 1.2, {}], [-26, 40, 10, 2.5, {}], [12, 46, 14, 3, {}]]) T.push([Z + 0.01, () => pool(X, Z, w, d, o)]);
  for (const [X, Z, l] of [[-11, 13, 2.4], [6.5, 12.5, 1.9], [12, 17, 2.6], [-19, 19, 2.2], [-6.6, 13.8, 2.0], [-7.4, 15.4, 2.4], [1.2, 19.5, 2.4], [1.6, 21, 2.0], [-12, 24, 2.8]]) T.push([Z, () => clamp(X, Z, l)]);   // clamps in rows by the track
  for (const [X, Z, h] of [[-19, 18, 4.2], [-17.5, 19.5, 3.0], [14, 21, 3.6], [22, 29, 4.4], [-6, 26, 3.2], [27, 33, 3.0]]) T.push([Z + 0.02, () => G.otree(X, 0, Z, h, { kind: 'birch', col: fog('#8a867a', Z), lean: (R() - 0.5) * 0.3 }).svg]);   // stunted birches, rooted
  for (const [x0, x1, y, h] of [[300, 900, 312, 8], [700, 1300, 318, 10], [-20, 500, 322, 9], [1000, 1500, 309, 7]]) T.push([40 - y / 20, () => G.softBank(x0, x1, y, h, { col: '#5e6250', op: 0.4, below: 4 })]);   // mist in the hollows
  // the trackway (Cole, 2026-12-08: the room's line, leading the eye out to the afterglow): split oak planks laid
  // crosswise on two rails, each plank its own cel and tone with a dark gap to the next, trenail heads at the ends, the
  // rails and the short stakes that pin them showing under the deck; horn lanterns on tall poles along it
  const path = []; for (let z = 7.6; z < 64; z += 0.05) path.push([-6 + Math.sin(z * 0.12) * 4 + (z - 9) * 0.18, z]);
  const xAt = z => path[Math.max(0, Math.min(path.length - 1, Math.round((z - 7.6) / 0.05)))][0];
  const DY = 0.14, HW = 0.62;
  for (let z = 7.6; z < 62; z += 1.2) { const z2 = Math.min(62, z + 1.25); T.push([z + 0.05, () => { let s2 = ''; for (const sd of [-1, 1]) { const pts = []; for (let zz = z; zz <= z2 + 0.001; zz += 0.25) pts.push(P(xAt(zz) + sd * (HW - 0.08), DY - 0.09, zz)); s2 += line(pts, Math.max(1, K(z) * 0.05), fog('#1a120a', z), 1); }
    if (z < 24 && Math.floor(z / 1.2) % 3 === 0) for (const sd of [-1, 1]) s2 += II.post(xAt(z) + sd * (HW + 0.02), -0.1, DY + 0.1, z, 0.07, fog('#20180e', z));   // the stakes that pin the rails
    return s2; }]); }
  { // the planks, far to near; nearer than 22 m one plank at a time, beyond that two or three to a cel
    let z = 7.6;
    while (z < 62) { const dz = z < 22 ? 0.27 : z < 36 ? 0.5 : 0.9, z0 = z, z1 = z + dz * 0.86, x0 = xAt(z0), x1 = xAt(z1);
      const skew = (R() - 0.5) * 0.05, len = HW + (R() - 0.5) * 0.08, base = R() < 0.1 ? '#3a2e20' : R() < 0.4 ? '#6e583a' : R() < 0.7 ? '#625034' : '#564630', split = R(), moss = R();
      T.push([z0, () => { const q = [P(x0 - len, DY, z0 + skew), P(x0 + len, DY, z0 - skew), P(x1 + len, DY, z1 - skew), P(x1 - len, DY, z1 + skew)], k = K(z0);
        let s2 = cel(q, { Z: z0, fill: fog(tone(base, 0.18), z0), band: Math.max(0.6, k * 0.012), inkW: Math.max(0.35, k * 0.008), hi: false, tex: 'url(#mottle)', texOp: 0.4 });
        const e = [P(x0 - len, DY, z0 + skew), P(x0 + len, DY, z0 - skew), P(x0 + len, DY - 0.05, z0 - skew), P(x0 - len, DY - 0.05, z0 + skew)];
        s2 += `<path d="${p2(e)}" fill="${fog('#24180c', z0)}"/>`;   // the plank's thickness on the near side
        if (z0 < 40) s2 += line([q[3], q[2]], Math.max(0.5, k * 0.008), fog(mix('#7a6040', GLOWC, 0.45), z0), 0.75);   // the far edge catching the afterglow
        if (z0 < 18) { for (const u of [0.08, 0.92]) { const a = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; s2 += `<circle cx="${f1((a[0] + b[0]) / 2)}" cy="${f1((a[1] + b[1]) / 2)}" r="${f1(Math.max(0.5, k * 0.012))}" fill="#0e0a06"/>`; }   // trenails
          if (split < 0.35) { const a = [q[0][0] + (q[1][0] - q[0][0]) * (0.2 + split), q[0][1]], b = [a[0] + k * 0.15, a[1] + (q[3][1] - q[0][1]) * 0.7]; s2 += line([a, b], Math.max(0.4, k * 0.005), '#120c06', 0.7); }   // a split along the grain
          if (moss < 0.15) s2 += `<ellipse cx="${f1((q[0][0] + q[2][0]) / 2)}" cy="${f1((q[0][1] + q[2][1]) / 2)}" rx="${f1(k * 0.18)}" ry="${f1(k * 0.025)}" fill="#3a4a22" opacity="0.5"/>`; }   // moss in a hollow
        return s2; }]);
      z += dz; }
  }
  // dead bog oaks standing behind the near hags, black against the dusk; they break the sky above the fighters
  for (const [X, Z, h, kind] of [[9.8, 15.5, 7.5, 'dead'], [12.5, 17, 5.2, 'snag'], [-9.8, 14.5, 6.2, 'dead'], [-12.5, 16, 4.2, 'snag']]) T.push([Z + 0.03, () => G.otree(X, 0, Z, h, { kind, col: fog('#2a2418', Z), lean: (R() - 0.5) * 0.2 }).svg]);
  // an offering pole by the track: a tall black post, braided cords and rag strips tied up it, a weighted bundle hung
  T.push([12.6, () => { const z = 12.6, X = xAt(z) + 6.3, k = K(z); let s2 = II.post(X, -0.2, 3.3, z, 0.12, fog('#18120a', z), { carve: 2 });
    for (const [y, col] of [[2.9, '#5a2418'], [2.45, '#6a6046'], [1.7, '#3a3624']]) { const p = P(X + 0.06, y, z), l = k * (0.25 + R() * 0.2); s2 += `<path d="M${f1(p[0])} ${f1(p[1])} q${f1(k * 0.05)} ${f1(l * 0.5)} ${f1(k * 0.02)} ${f1(l)} l${f1(k * 0.04)} ${f1(-k * 0.02)} q${f1(k * 0.02)} ${f1(-l * 0.5)} ${f1(-k * 0.03)} ${f1(-l)} Z" fill="${col}" stroke="${INK}" stroke-width="0.6"/>`; }   // rag strips tied on
    const b0 = P(X, 3.1, z), b1 = P(X - 0.55, 2.9, z), b2 = P(X - 0.55, 2.2, z); s2 += line([b0, b1], Math.max(0.8, k * 0.02), '#18120a', 1) + line([b1, b2], 0.8, '#8a7a58', 0.9) + `<ellipse cx="${f1(b2[0])}" cy="${f1(b2[1] + k * 0.08)}" rx="${f1(k * 0.06)}" ry="${f1(k * 0.08)}" fill="#4a3a24" stroke="${INK}" stroke-width="0.8"/>`;
    return s2; }]);
  // horn lanterns on tall poles, alternate sides, a lit pool on the planks under each
  for (const [z, sd] of [[9.4, -1], [15.6, 1], [23.5, -1], [34, 1], [48, -1]]) T.push([z + 0.02, () => {
    const X = xAt(z) + sd * (HW + 0.18), k = K(z), top = P(X, 2.6, z), arm = P(X - sd * 0.45, 2.55, z);
    let s2 = II.post(X, -0.2, 2.65, z, 0.1, fog('#1c140c', z)) + line([top, arm], Math.max(0.7, k * 0.035), fog('#1c140c', z), 1);
    const L = P(X - sd * 0.42, 2.15, z); s2 += II.hornLantern(L[0], L[1], Math.max(3, k * 0.2), { r: 5, gop: 0.3 });
    { const g = P(X - sd * 0.42, DY + 0.001, z); s2 += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(k * 0.7)}" ry="${f1(k * 0.08)}" fill="${II.AMBER}" opacity="0.12"/>`; }   // the lantern's light on the planks
    return s2; }]);
  // the little bridge where the trackway crosses a channel: handrails, the deck humped, posts deep in black mud
  T.push([14.2, () => { const Z = 14, y = 0.6, xb = path.find(([, z]) => z >= 14)[0]; let s2 = ''; for (const dz of [0, 1.4]) s2 += II.post(xb - 0.7, -0.4, y + 0.9, Z + dz, 0.16, fog('#1e1810', Z)) + II.post(xb + 0.7, -0.4, y + 0.9, Z + dz, 0.16, fog('#1e1810', Z));
    s2 += line([P(xb - 0.7, y + 0.85, Z), P(xb - 0.7, y + 0.85, Z + 1.4)], Math.max(1.4, K(Z) * 0.06), fog('#2a2016', Z), 1) + line([P(xb + 0.7, y + 0.85, Z), P(xb + 0.7, y + 0.85, Z + 1.4)], Math.max(1.4, K(Z) * 0.06), fog('#2a2016', Z), 1);
    const ch = []; for (let x = -30; x <= 30; x += 2) ch.push([x, 14.7 + Math.sin(x * 0.3) * 0.3]); let wat = `<path d="${p2([...ch.map(([x, z]) => P(x, 0.001, z - 0.4)), ...ch.slice().reverse().map(([x, z]) => P(x, 0.001, z + 0.4))])}" fill="#0c0e08" opacity="0.9"/>`;
    for (let k2 = 0; k2 < 40; k2++) { const x = -26 + R() * 52, q = P(x, 0.002, 14.7 + (R() - 0.5) * 0.5), ww = K(14) * (0.3 + R() * 1.2), nr = Math.max(0, 1 - Math.abs(q[0] - SUNX) / 300); wat += `<path d="M${f1(q[0])} ${f1(q[1])} l${f1(ww)} 0" stroke="${mix('#4a4c3c', GLOWC, nr)}" stroke-width="1" opacity="${f1(0.3 + R() * 0.4)}"/>`; }
    s2 = wat + s2; return s2; }]);
  T.sort((a, b) => b[0] - a[0]); for (const [, fn] of T) raw(fn());
}
// ---- bog-cotton patches: dense white clusters in the wet hollows, smaller with distance
for (const [X, Z, n] of [[-3, 12, 14], [7, 15, 18], [-12, 18, 16], [15, 23, 20], [-4, 24, 14], [3, 33, 20], [-18, 30, 16]]) for (let i = 0; i < n; i++) { const c = P(X + (R() - 0.5) * 3, 0, Z + (R() - 0.5) * 1.2); raw(cotton(c[0], c[1], K(Z) * (0.25 + R() * 0.15), 2)); }
// ---- the near ground in the fighters' band: wet sphagnum, a worn path of trodden black peat, puddles, cut turves
{
  for (let i = 0; i < 20; i++) { const X = -12 + R() * 24, Z = 4 + R() * 6, [x, y] = P(X, 0.003, Z), l = K(Z) * (0.3 + R() * 0.8); raw(`<path d="M${f1(x - l / 2)} ${f1(y)} l${f1(l)} 0" stroke="#1e1a10" stroke-width="${f1(Math.max(0.8, K(Z) * 0.03))}" opacity="0.4"/>`); }
  for (let i = 0; i < 90; i++) { const X = -14 + R() * 28, Z = 3.4 + Math.pow(R(), 1.3) * 7, c = P(X, 0, Z), k = K(Z); if (R() < 0.5) raw(II.reeds(c[0], c[1], k * (0.12 + R() * 0.18), 4 + Math.floor(R() * 4), R() < 0.5 ? '#3e3e22' : '#34301c', { heads: 0.05 })); else raw(stain(c[0], c[1], k * (0.2 + R() * 0.4), R() < 0.5 ? '#1e1c10' : '#2a2c16', 0.3)); }
  const wp = []; for (let z = 3.2; z < 9.5; z += 0.5) wp.push([-1 + Math.sin(z * 0.6) * 1.5, z]); raw(`<path d="${p2([...wp.map(([x, z]) => P(x - 1.2, 0.002, z)), ...wp.slice().reverse().map(([x, z]) => P(x + 1.2, 0.002, z))])}" fill="#33261a" opacity="0.55"/>`);
  for (const [X, Z, w] of [[-6.5, 7.6, 0.8], [5.2, 7.9, 0.9]]) raw(G.puddle(X, Z, w, 0.3, '#0e120a', '#8a7a52'));
  for (let i = 0; i < 12; i++) { const X = -10 + R() * 20, Z = 4 + R() * 5, c = P(X, 0, Z), k = K(Z); raw(cel(chip([[c[0] - k * 0.18, c[1]], [c[0] + k * 0.18, c[1]], [c[0] + k * 0.16, c[1] - k * 0.1], [c[0] - k * 0.17, c[1] - k * 0.1]], 0.5), { Z, fill: tone('#2e2216', 0.2), band: 1 })); }
  raw(S.occBand((s2, t) => [-20 + s2, 0, 3 + t], 40, 1.0, { op: 0.3 }));
}

// ======================================================================== MID: low things in the fighters' band
layer('mid');
{
  // a turf barrow (scale cue: 1.5 m long) loaded with fresh turves, its wheel sunk; a turf spade stuck upright by it
  const Z = 9.2, a = P(-8.4, 0.05, Z), b = P(-6.9, 0.45, Z), k = K(Z); raw(cel([[a[0], a[1] - k * 0.35], [b[0], b[1] - k * 0.15], [b[0], b[1] + k * 0.05], [a[0] + k * 0.1, a[1] - k * 0.1]], { Z, fill: '#3a2c1c', band: 1.5 }));
  raw(`<ellipse cx="${f1(b[0])}" cy="${f1(b[1] + k * 0.1)}" rx="${f1(k * 0.18)}" ry="${f1(k * 0.18)}" fill="none" stroke="${INK}" stroke-width="2"/>` + line([[a[0], a[1] - k * 0.25], [a[0] - k * 0.5, a[1] - k * 0.05]], 2, INK, 1));
  for (let j = 0; j < 4; j++) { const x = a[0] + k * 0.15 + j * k * 0.28; raw(cel([[x, a[1] - k * 0.36 - j * 2], [x + k * 0.26, a[1] - k * 0.38 - j * 2], [x + k * 0.26, a[1] - k * 0.5 - j * 2], [x, a[1] - k * 0.48 - j * 2]], { Z, fill: '#2a1e12', band: 0.8 })); }
  const sp = P(-5.9, 0, 9.4); raw(line([sp, [sp[0] + 4, sp[1] - K(9.4) * 1.2]], 2.4, INK, 1) + line([sp, [sp[0] + 4, sp[1] - K(9.4) * 1.2]], 1.2, '#5a4a30', 1));
  // a peat-cutter's sledge abandoned on the bog, runners sunk, a few turves still on it, the slane (turf spade) across it
  { const Z = 10.4, a = P(2.0, 0.02, Z), b = P(4.2, 0.02, Z), k = K(Z); raw(line([[a[0] - k * 0.1, a[1] - k * 0.15], a, b, [b[0] + k * 0.15, b[1] - k * 0.12]], 3, INK, 1) + line([[a[0] - k * 0.1, a[1] - k * 0.15], a, b, [b[0] + k * 0.15, b[1] - k * 0.12]], 1.6, '#4a3a26', 1));
    raw(cel([[a[0], a[1] - k * 0.12], [b[0], b[1] - k * 0.12], [b[0], b[1] - k * 0.2], [a[0], a[1] - k * 0.2]], { Z, fill: '#3a2c1c', band: 1 }));
    for (let j = 0; j < 4; j++) { const x = a[0] + k * 0.2 + j * k * 0.45; raw(cel([[x, a[1] - k * 0.2], [x + k * 0.38, a[1] - k * 0.2], [x + k * 0.38, a[1] - k * 0.34], [x, a[1] - k * 0.34]], { Z, fill: '#2a1e12', band: 0.8 })); }
    raw(line([[a[0] + k * 0.3, a[1] - k * 0.45], [b[0] + k * 0.4, b[1] - k * 0.25]], 2.4, INK, 1) + line([[a[0] + k * 0.3, a[1] - k * 0.45], [b[0] + k * 0.4, b[1] - k * 0.25]], 1.2, '#5a4a30', 1) + `<path d="M${f1(b[0] + k * 0.4)} ${f1(b[1] - k * 0.3)} l${f1(k * 0.2)} 2 l-2 ${f1(k * 0.12)} l${f1(-k * 0.2)} -2 Z" fill="#4a4a46" stroke="${INK}" stroke-width="0.8"/>`); }
  // (the troll's wallow, a flat black ellipse that read as a hole in the floor, is gone: Cole, 2026-12-08)
}

// ======================================================================== FORE: a near hummock with cotton-grass and a hag's charm stake; reeds
layer('fore');
{
  for (const [cx, sd, h] of [[120, -1, 80], [W - 80, 1, 64]]) { const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([cx + sd * (t - 0.5) * 300, H - 4 - Math.sin(Math.pow(t, sd < 0 ? 0.7 : 1.4) * Math.PI) * h * (0.85 + R() * 0.2)]); }
    raw(G.rockMass([[cx - 170, H + 6], ...pts, [cx + 170, H + 6]], 2.8, '#3e3c22', { fiss: 2, hop: 0.45 }));
    for (let k = 0; k < 10; k++) { const p = pts[1 + Math.floor(R() * 8)]; raw(II.reeds(p[0], p[1] + 3, 40 + R() * 40, 5, '#3a3a22', { heads: 0.2 })); }
    for (let k = 0; k < 4; k++) { const p = pts[1 + Math.floor(R() * 8)]; raw(cotton(p[0] + (R() - 0.5) * 20, p[1] + 2, 50 + R() * 30, 3)); } }
  const st = [200, H + 4]; raw(line([st, [210, 330]], 5, INK, 1) + line([st, [210, 330]], 3, '#3a2a1a', 1));
  let ch = line([[210, 332], [216, 372], [211, 400]], 0.8, '#8a7a58', 1); for (let k = 0; k < 6; k++) { const y = 340 + k * 10; ch += `<path d="M${f1(212 + (k % 2) * 2)} ${f1(y)} l${f1(4 + R() * 3)} ${f1(2 + R() * 2)}" stroke="#d8d0b0" stroke-width="1.6" stroke-linecap="round"/>`; } raw(ch);
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), S.svgLayer(l));
fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +sc(6).toFixed(4) } }, null, 1));
console.log(ROOM, 'layers written');
