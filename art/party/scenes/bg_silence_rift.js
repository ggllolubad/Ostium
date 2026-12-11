// World XII, the White Silence: THE RIFT EDGE (`silence_rift`, round 2, new). Battle room, Living Ink.
// Place: where the void tore the tundra open (bible XII: void takes pieces away: faces, shadows, sound; the void mammoth's
// herd died out an age ago and it did not notice; the rime shade is a shadow cast by nothing; the starless eye fell from
// the black star). Encounters: the Rift Edge (shades at the edge of the rift), the Last Herd (the mammoth and its shade).
// Kind of space: open exterior, deep: a vast absence torn through the land runs from the near right away to the left
// horizon; the land simply stops at a clean rim; the far side is a cut face of old permafrost, strata and bones in it.
// Light: polar night. The sky is near black, with patches where even the stars have been taken; a low pale band of
// twilight lies along the horizon beyond the rift (the light focus, behind the fighters); the snow is grey; the rift is
// black. The darkest key of the world.
// Shapes: one long diagonal (the rift) through low horizontals; the far cut face in layered strata; the curves of tusks.
// Palette key: dark: black sky, grey snow, pale horizon band, absolute black absence; no colour.
// Depth planes (far): the near snow and the rift's near rim (8-20 m); the far rim with the herd and the cut face (18-60 m);
// the far tundra and the twilight band (far), the sky.
// Lore placed: the rift is a void absence (clean rim, no rubble, no cracks; slivers of the land thinning into nothing at
// its edge, pieces floating off); the far cut face shows the permafrost strata and the bones of old herds in them; the
// last herd stands frozen on the far rim, one mammoth cut clean in half where the rim passes through it; tusks lying
// in the snow; the shades' outlines lying flat on the snow, cast by nothing; patches of sky with no stars.
// Mid: a mammoth tusk half buried, a herder's broken crook, a shade-shaped stain.
// Fore: left: a drift with a broken sledge runner; right: a snow cornice whose end the void has taken (clean cut).
'use strict';
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'XII');
const ROOM = 'silence_rift', W = 1480, H = 480;
const S = require('./lik')({ W, H, HZ: 300, E: 1.2, FL: 652, CX: 740, seed: 12401, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.5, minHeavy: 0.9,
  gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.45, minBand: 0.9, shadowTint: '#2a2e34', keyTint: '#ffffff' });
const { P, K, p2, pp, f1, INK, raw, layer, cel, chip, hatch3, mix, R, smooth, inkW } = S;
const B = require('./battle_kit_b')(S, { murk: '#1a1c22' });
const { line, pline, fillP, fillS, inkP, inkS, blob, lump, icicles, rime, tornVoid, eye, quiet, skyBands } = B;
const G = require('./battle_kit_g4')(S, B, { air: '#8a9098' });
const { frame, stars, sastrugi, pool } = G;

const SNOW = '#8e949c', SNOWL = '#b8bec6', SNOWD = '#5a6068', VOID = '#030304', BONE = '#c8c4b8', BAND = '#c8ccd2', MURK = B.MURK;
// the rift: its near rim and far rim on the ground (X at depth Z); it runs from the near right to the far left
// the rift runs away from us on the right, behind the foes, to the horizon: our bank's rim at nearRim; across the
// gulf the far bank stands higher (HB) and shows its cut face the whole way, converging to the horizon
const nearRim = Z => 4.4 + Math.sin(Z * 0.31) * 0.7 + Math.sin(Z * 1.7) * 0.2 + Math.max(0, Z - 60) * 0.02;
const farRim = Z => 24 + Math.sin(Z * 0.13 + 1) * 3 + Math.sin(Z * 0.6) * 0.6;
const HB = Z => 4.2 + Math.sin(Z * 0.09) * 0.8 + Math.sin(Z * 0.41) * 0.25;


// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="#0a0b0e"/>` + G.sky([[0, '#0b0c10'], [0.45, '#15181d'], [0.7, '#262a31'], [0.85, '#4a4e56'], [1, '#8a8e96']]));
// an overcast of low soft cloud rolling in over the rift (the rift's night is clouded; the lake's sky is clear)
for (const [cx, cy, w, h] of [[200, 70, 520, 90], [700, 40, 640, 80], [1220, 80, 560, 100], [460, 160, 420, 50], [1000, 170, 480, 46]]) raw(G.cloud(cx, cy, w, h, '#1c1f25', { lit: '#4a4e58', dark: '#08090c', ink: 0.9 }));
if (false) raw(skyBands(['#0a0b0e'], [], {}, { wav: 4 }));
raw(stars(0, 0, W, 240, 360, { col: '#d8dce4', op: 0.7 }));
// patches where the stars have been taken: irregular, clean-rimmed areas of the sky blacker than the sky, starless
for (const [x, y, w, h] of [[420, 80, 220, 90], [1060, 50, 260, 110], [760, 170, 140, 40]]) { const q = blob(x, y, w / 2, h / 2, 16, 0.5); raw(fillS(q, '#040405', 1, 0.3) + inkS(q, 0.7, 0.3, 0.6)); }
// the twilight band along the horizon beyond the rift (the light focus), stepped
raw(pool(560, 236, 820, 40, '#e0e4ea', { n: 5, op: 0.13 }));
// ---- the land: grey snow from our feet to the twilight on both sides of the rift, paler with distance
raw(`<path d="${pp([[-600, 0, 400], [600, 0, 400], [600, 0, 3.4], [-600, 0, 3.4]])}" fill="${mix(SNOW, BAND, 0.4)}"/>`);
for (const [z0, col, op] of [[70, '#9ca0a8', 0.55], [30, '#8a9098', 0.6], [14, '#7a8088', 0.6], [8, '#6e747c', 0.5]]) raw(fillP([P(-600, 0, z0), P(600, 0, z0), P(600, 0, 3.4), P(-600, 0, 3.4)], col, op));
raw(sastrugi(-30, 30, 4, 60, 160, { len: 2.4, h: 0.1, ang: -0.5, shade: SNOWD, inkOp: 0.45 }));
// ---- THE RIFT: a clean absence torn through the land, running away from us on the right to the horizon; the far bank's
// cut face (snow cap, peat, ice, gravel, bones of old herds) the whole way along it, dropping into black
const ZS = []; for (let Z = 7.6; Z < 600; Z *= 1.03) ZS.push(Z);
const NR = ZS.map(Z => P(nearRim(Z), 0, Z)), FT = ZS.map(Z => P(farRim(Z), HB(Z), Z)), FB = ZS.map(Z => P(farRim(Z), -14, Z));
// the far bank's top: old tundra, pale, to the horizon
raw(fillP([...FT, P(900, HB(600), 600), P(900, 0, 900), [W + 40, 300], [W + 40, FT[0][1]]], mix(SNOW, BAND, 0.5)));
// the gulf: black from our rim across to the foot of the far face
raw(fillP([...NR, [NR[NR.length - 1][0], 300], ...FB.slice().reverse(), [W + 40, H + 10], [NR[0][0], H + 10]], VOID));
// (after review: they stood on the bank's top in plain view, which from below cannot be seen; drawn now before the
// cut face, so the near rim hides their legs as the bank hides anything standing back from its edge)
// ---- the last herd on the far rim, frozen, facing into the rift; one stands with its forefeet over the edge
{
  function mam(X, Z, s, cut) { const b = P(X, (mam.Y0 || 0) + 1.6 * s, Z), k = K(Z) * s; let o = '';
    // facing right toward the rift: low rump, the back rising to a high shoulder hump, the domed head with its high crown,
    // the trunk hanging and curling, the tusks sweeping out and up; a skirt of long hair hanging to the knees, ragged
    const T = (u, v) => [b[0] + u * k, b[1] + v * k];
    const leg = (u) => { const q = [T(u - 0.2, 0.2), T(u + 0.2, 0.2), T(u + 0.17, 0.9), T(u + 0.15, 1.45), T(u + 0.22, 1.62), T(u - 0.22, 1.62), T(u - 0.15, 1.45), T(u - 0.18, 0.9)]; return `<path d="${smooth(q, true, 0.4)}" fill="#b8bcc2" stroke="${INK}" stroke-width="${f1(Math.max(1, k * 0.04))}"/>` + line([T(u - 0.18, 0.6), T(u - 0.16, 1.2)], Math.max(0.6, k * 0.02), INK, 0.4); };   // thick, columnar, hair to the knee
    o += leg(-0.95) + leg(0.75);
    const skirt = []; for (let i = 0; i <= 16; i++) { const u = 1.15 - i * 0.15; skirt.push(T(u, 0.85 + (i % 2) * 0.18 + R() * 0.1)); }
    const body = [T(-1.32, 0.3), T(-1.38, -0.3), T(-1.1, -0.82), T(-0.4, -1.08), T(0.3, -1.42), T(0.75, -1.58), T(1.05, -1.5), T(1.22, -1.78), T(1.5, -1.72), T(1.7, -1.35), T(1.72, -0.9), T(1.58, -0.45), T(1.3, 0.2), ...skirt];
    o += `<path d="${smooth(body, true, 0.55)}" fill="${mix('#d8dade', BAND, 0.2)}" stroke="${INK}" stroke-width="${f1(Math.max(1, k * 0.05))}"/>` + `<path d="${smooth(body.map(([x, y]) => [x + (x - b[0]) * -0.04 + k * 0.12, y + k * 0.12]), true, 0.55)}" fill="#8a8e96" opacity="0.35"/>` + `<path d="${smooth(body, true, 0.55)}" fill="url(#mottle)" opacity="0.3"/>`;   // a round, shaggy bulk, never a box
    for (let i = 0; i < 22; i++) { const u = -1.25 + i * 0.12, top = -1.0 - 0.5 * Math.sin(Math.max(0, (u + 1.2) / 2.4) * Math.PI) * 0.9; o += line([T(u, top + 0.35), T(u + 0.03, 0.2), T(u + 0.01, 0.85 + R() * 0.15)], 0.6, INK, 0.45); }
    o += leg(-0.6) + leg(1.0);
    const eyeP = T(1.42, -1.18); o += pline([[eyeP[0] - 1.5, eyeP[1]], [eyeP[0] + 1.5, eyeP[1] + 0.4]], 0.8, INK);
    o += `<path d="M${f1(T(1.62, -0.6)[0])} ${f1(T(1.62, -0.6)[1])} Q${f1(T(1.95, 0.4)[0])} ${f1(T(1.95, 0.4)[1])} ${f1(T(1.72, 1.25)[0])} ${f1(T(1.72, 1.25)[1])} q${f1(-k * 0.2)} ${f1(k * 0.15)} ${f1(-k * 0.25)} ${f1(-k * 0.08)}" stroke="${INK}" stroke-width="${f1(Math.max(2.4, k * 0.2))}" fill="none" stroke-linecap="round"/><path d="M${f1(T(1.62, -0.6)[0])} ${f1(T(1.62, -0.6)[1])} Q${f1(T(1.95, 0.4)[0])} ${f1(T(1.95, 0.4)[1])} ${f1(T(1.72, 1.25)[0])} ${f1(T(1.72, 1.25)[1])} q${f1(-k * 0.2)} ${f1(k * 0.15)} ${f1(-k * 0.25)} ${f1(-k * 0.08)}" stroke="#c4c8ce" stroke-width="${f1(Math.max(1.4, k * 0.13))}" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${f1(T(1.45, -0.35)[0])} ${f1(T(1.45, -0.35)[1])} C${f1(T(2.3, 0.4)[0])} ${f1(T(2.3, 0.4)[1])} ${f1(T(2.7, -0.3)[0])} ${f1(T(2.7, -0.3)[1])} ${f1(T(2.35, -0.95)[0])} ${f1(T(2.35, -0.95)[1])}" stroke="${INK}" stroke-width="${f1(Math.max(2.4, k * 0.17))}" fill="none" stroke-linecap="round"/><path d="M${f1(T(1.45, -0.35)[0])} ${f1(T(1.45, -0.35)[1])} C${f1(T(2.3, 0.4)[0])} ${f1(T(2.3, 0.4)[1])} ${f1(T(2.7, -0.3)[0])} ${f1(T(2.7, -0.3)[1])} ${f1(T(2.35, -0.95)[0])} ${f1(T(2.35, -0.95)[1])}" stroke="${BONE}" stroke-width="${f1(Math.max(1.4, k * 0.11))}" fill="none" stroke-linecap="round"/>`;
    o += rime(body.slice(2, 8), Z, { th: Math.max(1.5, k * 0.08), col: '#ffffff' });
    if (cut) { const ck = S.id('mc'); return `<clipPath id="${ck}"><rect x="${f1(b[0] - k * 2)}" y="${f1(b[1] - k * 3)}" width="${f1(k * 2.2)}" height="${f1(k * 6)}"/></clipPath><g clip-path="url(#${ck})">${o}</g>` + line([[b[0] + k * 0.2, b[1] - k * 1.3], [b[0] + k * 0.2, b[1] + k * 1.7]], 1.4, INK) + fillP([[b[0] + k * 0.12, b[1] - k * 1.2], [b[0] + k * 0.2, b[1] - k * 1.2], [b[0] + k * 0.2, b[1] + k * 0.6], [b[0] + k * 0.12, b[1] + k * 0.6]], '#9a8e86'); }
    return o; }
  for (const [Z, s, off, flip] of [[70, 1.0, 1.4, true], [58, 0.65, 1.0, true], [50, 1.05, 1.8, false], [40, 0.95, 0.8, true], [31, 1.05, 0.5, true]]) { const X = farRim(Z) + off + s * 1.6; mam.Y0 = HB(Z); const o = mam(X, Z, s, false), c = P(X, 0, Z); raw(flip ? `<g transform="translate(${f1(c[0] * 2)} 0) scale(-1 1)">${o}</g>` : o); }   // on the far bank's edge, facing into the rift
}
// the far face, far to near: strata bands following the bank's top, darkening down into the gulf and with distance
{ const bands = [[0, 0.35, '#c4c8d0'], [0.35, 1.2, '#5a564e'], [1.2, 2.0, '#7a8894'], [2.0, 3.0, '#46443e'], [3.0, 3.9, '#2a2b30'], [3.9, 4.8, '#141518'], [4.8, 18, '#050506']];
  for (let i = ZS.length - 2; i >= 0; i--) { const Z0 = ZS[i], Z1 = ZS[i + 1], X0 = farRim(Z0), X1 = farRim(Z1), h0 = HB(Z0), h1 = HB(Z1);
    for (const [d0, d1, col] of bands) { const q = [P(X0, h0 - d0, Z0), P(X1, h1 - d0, Z1), P(X1, h1 - d1, Z1), P(X0, h0 - d1, Z0)]; raw(fillP(q, mix(col, mix(SNOW, BAND, 0.4), Math.min(0.7, Z0 / 400) * (d0 < 2.5 ? 1 : d0 < 5 ? 0.4 : 0.05)))); }
    if (i % 2 === 0 && Z0 < 120) { const a = P(X0, h0 - 0.3, Z0), d = P(X0, h0 - 7, Z0); raw(line([a, d], 0.6, INK, 0.3)); } }
  // bones of old herds in the peat and gravel: tusks, ribs, a skull, pale
  for (let k = 0; k < 46; k++) { const Z = 9 + Math.pow(R(), 1.6) * 70, X = farRim(Z), Y = HB(Z) - (0.6 + R() * 3.4), p = P(X, Y, Z), r = Math.max(1.2, K(Z) * (0.22 + R() * 0.35)), c = mix(BONE, VOID, Math.min(0.7, Z / 120 + (HB(Z) - Y) / 10));
    raw(R() < 0.5 ? line([[p[0] - r, p[1]], [p[0] + r, p[1] - r * 0.25]], Math.max(1, r * 0.22), c) : `<path d="M${f1(p[0] - r)} ${f1(p[1])} q${f1(r)} ${f1(-r * 1.1)} ${f1(r * 2)} ${f1(-r * 0.1)}" stroke="${c}" stroke-width="${f1(Math.max(1, r * 0.2))}" fill="none"/>`); }
  raw(line(FT, 1.6, INK) + line(FT.map(([x, y]) => [x, y + 1.2]), 1, '#e8ecf2', 0.55));
  // cold breathing up out of the absence: mist lying in the gulf, torn
  for (let k = 0; k < 18; k++) { const Z = 9 + Math.pow(R(), 1.4) * 80, X = (nearRim(Z) + farRim(Z)) / 2 + (R() - 0.5) * 8, c = P(X, -1.5, Z); raw(S.glow(c[0], c[1], K(Z) * (4 + R() * 5), K(Z) * 0.9, '#a8aeb8', 0.14 + R() * 0.12)); }
}
// our rim: a clean cut, the snow simply stopping; slivers of the land thinning into nothing and drifting over the gulf
raw(line(NR, 1.8, INK) + line(NR.map(([x, y]) => [x, y - 1.2]), 1, SNOWL, 0.5));
for (let k = 0; k < 24; k++) { const Z = 8 + Math.pow(R(), 1.5) * 40, X = nearRim(Z) + 0.5 + R() * 3, Y = -R() * 1.2 + R() * 1.0, p = P(X, Y, Z), r = Math.max(1, K(Z) * (0.08 + R() * 0.16));
  const q = [[p[0] - r, p[1]], [p[0] + r * (0.3 + R() * 0.6), p[1] - r * (0.4 + R() * 0.5)], [p[0] + r, p[1] + r * 0.2]]; raw(fillP(q, SNOW, 0.9) + inkP(q, 0.6)); }
// the near snow up to the near rim: trodden, drifted, the fighters' ground
raw(G.bandFloor(-14, 14, { col: SNOW, wear: SNOWL, debrisCol: '#9aa0a8', wearOp: 0.3, scuff: SNOWD, z1: 8.4 }));
// ---- the shades: human outlines lying flat on the near snow, cast by nothing; one beginning to peel up at its head
for (const [X, Z, a] of [[-6, 8.5, 0.3], [2.5, 9.2, -0.4], [-10, 9.8, 0.1]]) { const pts = []; const shp = [[0, 0.2], [0.2, 0.1], [0.25, 0.5], [0.12, 0.9], [0.15, 1.3], [0.05, 1.6], [-0.05, 1.6], [-0.15, 1.3], [-0.12, 0.9], [-0.25, 0.5], [-0.2, 0.1]];
  for (const [u, v] of shp) { const c = Math.cos(a), s = Math.sin(a); pts.push(P(X + u * c - v * s, 0.01, Z + (u * s + v * c) * 1.2)); } raw(fillS(pts, '#0a0b0e', 0.85, 0.3)); }
raw(quiet([[240, 0.1], [272, 0.1], [306, 0.08], [350, 0.08]], { hop: 0.12, col: '#2a2e34' }));
raw(frame('#050506', { sides: [[160, 0.18], [80, 0.2], [36, 0.22]], top: [[120, 0.2], [60, 0.2]], bottom: [[40, 0.2]] }));
{ let m = ''; for (let k = 0; k < 100; k++) m += `<circle cx="${f1(R() * W)}" cy="${f1(R() * 420)}" r="${f1(0.4 + R() * 0.8)}" fill="#c8ccd2" opacity="${f1(0.3 + R() * 0.4)}"/>`; raw(m); }

// ======================================================================== MID
layer('mid');
{ const Z = 10.4, a = P(-7, 0.15, Z), b = P(-4.6, 0.2, Z - 0.6), k = K(Z); raw(`<path d="M${f1(a[0])} ${f1(a[1])} Q${f1((a[0] + b[0]) / 2)} ${f1(a[1] - k * 0.5)} ${f1(b[0])} ${f1(b[1] - k * 0.15)}" stroke="${INK}" stroke-width="${f1(k * 0.2)}" fill="none" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])} Q${f1((a[0] + b[0]) / 2)} ${f1(a[1] - k * 0.5)} ${f1(b[0])} ${f1(b[1] - k * 0.15)}" stroke="${mix(BONE, MURK, 0.3)}" stroke-width="${f1(k * 0.14)}" fill="none" stroke-linecap="round"/>` + fillS(blob(a[0], a[1] + 2, k * 0.4, k * 0.08, 10, 0.3), SNOW)); }
{ const Z = 9.2, a = P(3.2, 0.04, Z), b = P(4.8, 0.06, Z - 0.3); raw(line([a, b], 2.4, INK) + line([a, b], 1.2, '#6a6458') + `<path d="M${f1(b[0])} ${f1(b[1])} q${f1(6)} ${f1(-8)} ${f1(12)} ${f1(-2)}" stroke="${INK}" stroke-width="2.4" fill="none"/>`); }

// ======================================================================== FORE
layer('fore');
// left: a drift with a broken sledge runner sticking out of it
{ const bank = []; for (let k = 0; k <= 14; k++) bank.push([-10 + k * 13, 450 - Math.sin(k / 14 * Math.PI) * 26 + Math.sin(k * 1.4) * 4]);
  raw(fillS([[-10, H + 5], ...bank, [180, H + 5]], SNOWL, 1, 0.4) + line(bank, 1.4, INK, 0.8));
  raw(`<path d="M6 470 Q16 400 34 360 Q44 344 56 348" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M6 470 Q16 400 34 360 Q44 344 56 348" stroke="#6a6458" stroke-width="5.5" fill="none" stroke-linecap="round"/>` + rime([[16, 400], [34, 360], [56, 348]], 3, { th: 3, col: '#ffffff' })); }
// right: a snow cornice at the frame edge overhanging the rift, its end taken clean by the void
{ const top = [[W + 10, 300], [W - 20, 296], [W - 60, 302], [W - 82, 312]], cut = [[W - 82, 312], [W - 86, 340], [W - 70, 366], [W - 76, 392], [W - 58, H + 5]];
  const poly = [[W + 10, H + 5], ...top, ...cut.slice(1)]; raw(cel(poly, { Z: 3, fill: SNOWL, band: 6, shadow: SNOWD }) + line(top, 1.6, INK) + line(cut, 2.4, INK) + line(cut.map(([x, y]) => [x + 3, y]), 1, '#ffffff', 0.5));
  raw(fillP([[W - 100, H + 5], ...cut.slice(1).map(([x, y]) => [x - 14, y + 6]), [W - 86, 340]], VOID, 0.9)); }

fs.mkdirSync(OUT, { recursive: true });
for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), S.svgLayer(l));
fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: W, h: H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +S.sc(6).toFixed(4) } }, null, 1));
console.log(ROOM, 'layers written');
