'use strict';
// The wayside shrine's own screen (review 2026-12-16, after the hidden cache's: "the shrine is a flat, symmetrical stage
// set of primitives ... the screen is the old parchment form"). A stone pier with an arched niche, a faceless saint in
// it, a candle ledge on corbels, and before it, off to the left, a deep octagonal font of black water on a stepped base.
// Drawn with the solid-prop kit as the strongbox is (tools/art/cache/strongbox.js: constructed faces, one key light upper
// left, cel bands, hatching, the material's own texture), in layers the screen stacks and animates:
//   back      flagstone apron the shrine stands on, its cast shadows
//   shrine    the pier, niche, saint, ledge, candles (wicks only: flames are the screen's sprites), offering dish
//   font      the font: steps, pedestal, faceted bowl, thick lip with its inside wall, the blood spike and its groove
//   water     the black water inside the lip: sheen, the saint's dim reflection, the candles' streaks
//   water_red the same water bloomed with blood (faded in by the screen)
//   eyes      two pale eyes in the reflection's faceless head (the gaze)
//   spike_red blood on the spike and down its groove
//   front     offerings at the font's foot: guttered stubs in their wax, dried flowers, a coin
//   flame, drop, ring  small sprites in their own frames
// Every mark is placed from the geometry it lies on (art-method rule 1/2): the font's faces from its octagon, candles on
// the ledge's top face, the saint on its plinth on the niche floor, the groove on the font's lip.
//   PARTY=/tmp/party node tools/art/shrine/shrine.js   -> build/shrine/*.png, anchors.json
//   python3 tools/art/shrine/install.py               -> assets/art/shrine/
const fs = require('fs'), path = require('path');
const SB = require('../cache/strongbox');
const { SO, mix, INK, f1, add, sub, mul, lerp, pd, sm, rng, svgOf, slabR, ln, fillP, clip, stone, grit, grime } = SB.kit;
const W = 2400, H = 1800;
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'build/shrine');
const canvas = seed => ({ o: { seed }, defs: [], body: [], r: rng(seed), raw(s) { this.body.push(s); return this; } });

// ---------- materials ----------
const STONE_M = SO.mat('#76705f', 'matte', { lit: '#b8ae96', shade: '#34302a' });
const STONE_S = SO.mat('#6c675c', 'matte', { lit: '#a8a090', shade: '#2e2b26' });     // the saint: smoother, greyer
const FONT_M = SO.mat('#68645a', 'matte', { lit: '#aaa290', shade: '#2a2722' });
const GILT = SO.mat('#8a6a28', 'metal', { lit: '#d8b45a', shade: '#3e2c0e' });
const BRASS = SO.mat('#8a6a34', 'metal', { lit: '#d0ae6a', shade: '#3a2a12' });
const IRONM = SO.mat('#38383a', 'metal', { lit: '#7a7a78', shade: '#121214' });
const WAX = SO.mat('#cfc2a0', 'wax', { lit: '#f0e6c8' });

// ---------- geometry ----------
const PX0 = 1060, PX1 = 1700, PY0 = 440, PY1 = 1400;       // the pier's front face
const PDV = [120, -80];                                     // the pier's depth (its right side and top show)
const NX0 = 1200, NX1 = 1560, NSILL = 1000, NSPR = 700;     // the niche opening: sides, sill, springing line
const NC = [(NX0 + NX1) / 2, NSPR], NR = (NX1 - NX0) / 2;   // the arch's centre and radius (apex NSPR - NR)
const NDV = [44, -30];                                      // the niche's depth
const LEDGE = { x0: 1150, x1: 1610, y: NSILL, h: 46, dv: [30, -20] };   // the candle ledge: its back edge on the wall
const SAINT = [NC[0] + NDV[0] * 0.5, NSILL - 12];          // the saint's feet: the middle of the niche floor
const FC = [860, 1270];                                     // the font's rim centre
const ORX = 250, ORY = 86;                                  // the rim's outer half-axes
const IRX = 204, IRY = 70;                                  // the rim's inner half-axes (the water's edge, a little lower)
const WLEV = 24;                                            // the water below the rim
const oct = (c, rx, ry, rot = Math.PI / 8) => Array.from({ length: 8 }, (_, k) => { const a = rot + k * Math.PI / 4; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]; });

// faces of an octagonal prism between an upper ring (c0, rx0, ry0) and a lower ring (c1, rx1, ry1): only those turned
// toward us (their middle below the centre), each lit by how its normal meets the light
function octBand(f, c0, rx0, ry0, c1, rx1, ry1, m, { ink = SO.INKM } = {}) {
  const A = oct(c0, rx0, ry0), B = oct(c1, rx1, ry1);
  for (let k = 0; k < 8; k++) { const k2 = (k + 1) % 8, mid = Math.PI / 8 + (k + 0.5) * Math.PI / 4;
    if (Math.sin(mid) <= 0.02) continue;
    const nx = Math.cos(mid), lum = Math.max(0.12, Math.min(0.92, 0.56 - nx * 0.42 + Math.sin(mid) * 0.08));
    SO.face(f, [A[k], A[k2], B[k2], B[k]], m, { lum, ink }); }
}
const octTop = (f, c, rx, ry, m, lum = 0.86) => SO.face(f, oct(c, rx, ry), m, { lum, ink: SO.INKM });

// ashlar: courses of blocks on a face F(u, v) (u across, v down), each block's joints inked with a lit lower lip, some
// chipped, some stained; widths vary, joints staggered course to course
function ashlar(f, F, { rows, colsMin = 3, colsMax = 5, r = f.r, skip } = {}) {
  for (let i = 0; i < rows; i++) { const v0 = i / rows, v1 = (i + 1) / rows;
    ln(f, [F(0, v1), F(1, v1)], SO.w(3.4), INK, 0.85); ln(f, [add(F(0, v1), [0, 3]), add(F(1, v1), [0, 3])], SO.w(1.8), '#c8bca4', 0.35);
    let u = 0; const n = colsMin + Math.floor(r() * (colsMax - colsMin + 1)); const off = (i % 2) * 0.5 / n;
    for (let j = 1; j < n + 1; j++) { const uu = Math.min(1, (j / n) + off * (j < n ? 1 : 0) + (r() - 0.5) * 0.04); if (uu >= 0.98) break;
      if (skip && skip(uu, (v0 + v1) / 2)) continue;
      ln(f, [F(uu, v0), F(uu, v1)], SO.w(3.2), INK, 0.85);
      if (r() < 0.3) { const c = F(uu, v0), s = 8 + r() * 12; fillP(f, [c, add(c, [s, 0]), add(c, [0, s])], '#2a2620', 0.7); } }
  }
}
// streaks of damp: dark runs down a face from points along its top, thinning, a few with a green-black tint
function damp(f, F, n, { r = f.r, len = [0.2, 0.6], op = 0.35 } = {}) {
  const id = 'dp' + f.o.seed + (f._dp = (f._dp || 0) + 1);
  f.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14140e" stop-opacity="${op}"/><stop offset="1" stop-color="#14140e" stop-opacity="0"/></linearGradient>`);
  for (let i = 0; i < n; i++) { const u = r(), v0 = r() * 0.3, l = len[0] + r() * (len[1] - len[0]), w = 0.008 + r() * 0.02;
    fillP(f, [F(u - w, v0), F(u + w, v0), F(u + w * 0.4, v0 + l), F(u - w * 0.3, v0 + l)], `url(#${id})`); }
}

// ---------- the shrine ----------
function pier(f) {
  const F = (u, v) => [PX0 + u * (PX1 - PX0), PY0 + v * (PY1 - PY0)];
  const S = (u, v) => add(F(1, v), mul(PDV, u));
  slabR(f, [F(0, 0), F(1, 0), F(1, 1), F(0, 1)], PDV, STONE_M, { frontLum: 0.66 });
  // the niche's hole in the front face, and the blocks around it skipped where the hole is
  const inNiche = (u, v) => { const p = F(u, v); return p[0] > NX0 - 60 && p[0] < NX1 + 60 && p[1] > NSPR - NR - 60 && p[1] < NSILL + 10; };
  clip(f, [F(0, 0), F(1, 0), F(1, 1), F(0, 1)], () => { ashlar(f, F, { rows: 10, skip: inNiche }); damp(f, F, 9); });
  clip(f, [S(0, 0), S(1, 0), S(1, 1), S(0, 1)], () => { for (let i = 1; i < 10; i++) ln(f, [S(0, i / 10), S(1, i / 10)], SO.w(3), INK, 0.8); damp(f, S, 4); });
  grime(f, [[F(0, 0), F(1, 0), F(1, 1), F(0, 1)], [S(0, 0), S(1, 0), S(1, 1), S(0, 1)]], 0.3);
  // the cornice: a moulded slab across the top, projecting, and the pediment over it with a gilt boss
  slabR(f, [[PX0 - 34, PY0 - 46], [PX1 + 34, PY0 - 46], [PX1 + 34, PY0 + 4], [PX0 - 34, PY0 + 4]], [PDV[0] * 1.08, PDV[1] * 1.08], STONE_M, { frontLum: 0.74 });
  ln(f, [[PX0 - 34, PY0 - 22], [PX1 + 34, PY0 - 22]], SO.w(2.4), INK, 0.6);
  const ap = [(PX0 + PX1) / 2, PY0 - 200];
  slabR(f, [[PX0 - 10, PY0 - 46], ap, [PX1 + 10, PY0 - 46]], PDV, STONE_M, { frontLum: 0.7 });
  ln(f, [[PX0 + 40, PY0 - 60], add(ap, [0, 28]), [PX1 - 40, PY0 - 60]], SO.w(2.6), INK, 0.55);
  const boss = add(ap, [0, 96]);
  f.raw(`<circle cx="${f1(boss[0])}" cy="${f1(boss[1])}" r="40" fill="${INK}"/><circle cx="${f1(boss[0])}" cy="${f1(boss[1])}" r="35" fill="${GILT.mid}"/><circle cx="${f1(boss[0] - 8)}" cy="${f1(boss[1] - 8)}" r="22" fill="${GILT.lit}" opacity="0.8"/><circle cx="${f1(boss[0])}" cy="${f1(boss[1])}" r="26" fill="none" stroke="${GILT.sh}" stroke-width="3"/>`);
  for (const [dx, dy, s] of [[12, 10, 10], [-16, 14, 7], [18, -14, 6]]) f.raw(`<ellipse cx="${f1(boss[0] + dx)}" cy="${f1(boss[1] + dy)}" rx="${s}" ry="${s * 0.7}" fill="${STONE_M.sh}" opacity="0.8"/>`);   // gilding flaked off
  return F;
}
function niche(f) {
  const arc = (c, r, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + Math.PI * i / n; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  const open = [[NX0, NSILL], ...arc(NC, NR), [NX1, NSILL]];
  const back = open.map(p => add(p, NDV));
  // inside: the left reveal in shade, the back wall dim, warmer low down where the candles reach, the niche floor lit
  fillP(f, open, '#2a2620');
  clip(f, open, () => {
    const id = 'nb' + f.o.seed; f.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1814"/><stop offset="0.7" stop-color="#3a3228"/><stop offset="1" stop-color="#5a4630"/></linearGradient>`);
    fillP(f, back, `url(#${id})`);
    for (let i = 1; i < 6; i++) { const y = NSILL - i * 64; ln(f, [[NX0 + NDV[0], y + NDV[1]], [NX1 + NDV[0], y + NDV[1]]], SO.w(2.4), INK, 0.5); }
    fillP(f, [[NX0, NSILL], [NX1, NSILL], add([NX1, NSILL], NDV), add([NX0, NSILL], NDV)], STONE_M.lit);
    fillP(f, back.map(p => p), SO.defs(f).hatch, 0.25);
  });
  f.raw(`<path d="${pd(open)}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKH))}" stroke-linejoin="round"/>`);
  // the arch's voussoirs round the opening, a keystone standing proud at the top, the jambs' quoins down the sides
  const R1 = NR + 46, n = 11;
  for (let i = 0; i < n; i++) { const a0 = Math.PI + Math.PI * i / n, a1 = Math.PI + Math.PI * (i + 1) / n, key = i === Math.floor(n / 2);
    const rr = key ? R1 + 14 : R1, P = (a, r) => [NC[0] + Math.cos(a) * r, NC[1] + Math.sin(a) * r];
    const q = [P(a0, NR), P(a0, rr), P(a1, rr), P(a1, NR)];
    const mid = (a0 + a1) / 2, lum = 0.62 + 0.25 * (-Math.cos(mid)) * 0.6 + 0.1;
    SO.face(f, q, STONE_M, { lum: key ? 0.84 : lum, ink: SO.INKM }); }
  for (const x of [NX0, NX1]) for (let i = 0; i < 4; i++) { const y0 = NSPR + i * ((NSILL - NSPR) / 4), y1 = y0 + (NSILL - NSPR) / 4, w = i % 2 ? 40 : 58, s = x === NX0 ? -1 : 1;
    SO.face(f, [[x, y0], [x + s * w, y0], [x + s * w, y1], [x, y1]], STONE_M, { lum: 0.7, ink: SO.INKM }); }
}
// the faceless saint: a hooded, veiled figure of weathered stone on a low plinth, head bowed toward the font on the
// left, hands pressed together at the breast, the right knee bent forward under the robe, a halo of tarnished gold leaf
function saint(f) {
  const O = SAINT, P = (x, y) => [O[0] + x, O[1] + y], D = SO.defs(f);
  slabR(f, [P(-84, -36), P(84, -36), P(84, 0), P(-84, 0)], [16, -10], STONE_M, { frontLum: 0.72 });
  const o = [0, -36], Q = (x, y) => P(x + o[0], y + o[1]);
  // halo behind the head
  const hc = Q(-8, -392); f.raw(`<circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="84" fill="${INK}"/><circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="79" fill="${GILT.mid}"/>`);
  f.raw(`<circle cx="${f1(hc[0] - 14)}" cy="${f1(hc[1] - 14)}" r="56" fill="${GILT.lit}" opacity="0.55"/><circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="68" fill="none" stroke="${GILT.sh}" stroke-width="3"/>`);
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; ln(f, [add(hc, [Math.cos(a) * 70, Math.sin(a) * 70]), add(hc, [Math.cos(a) * 78, Math.sin(a) * 78])], 2.4, GILT.sh, 0.7); }
  for (const [dx, dy, rx, ry] of [[40, 30, 16, 10], [-50, 20, 12, 8], [30, -50, 14, 9], [55, -10, 9, 6]]) f.raw(`<ellipse cx="${f1(hc[0] + dx)}" cy="${f1(hc[1] + dy)}" rx="${rx}" ry="${ry}" fill="${STONE_S.sh}" opacity="0.85"/>`);
  // the body: one silhouette, lit on its left, its right in shade along a curved terminator that follows the form
  const body = [Q(-92, 0), Q(-100, -22), Q(-88, -110), Q(-82, -200), Q(-76, -262), Q(-68, -318), Q(-54, -350), Q(-52, -392), Q(-40, -424), Q(-12, -442), Q(20, -436), Q(42, -410), Q(48, -366), Q(64, -322), Q(76, -262), Q(84, -190), Q(90, -150), Q(94, -100), Q(102, -22), Q(96, 0)];
  const d = sm(body);
  f.raw(`<g ${SO.clipTo(f, d)}><path d="${d}" fill="${STONE_S.mid}"/>`);
  f.raw(`<path d="${sm([Q(-110, 10), Q(-110, -460), Q(-30, -460), Q(-50, -300), Q(-60, -150), Q(-40, 10)])}" fill="${STONE_S.lit}" opacity="0.55"/>`);
  const shade = [Q(14, -446), Q(26, -340), Q(22, -250), Q(36, -150), Q(40, 10), Q(130, 10), Q(130, -460)];
  f.raw(`<path d="${sm(shade)}" fill="${STONE_S.sh}" opacity="0.75"/><path d="${sm(shade)}" fill="${D.hatch}" opacity="0.35"/>`);
  // warm light thrown up from the candles on the ledge in front, on the hem and lower robe
  const wid = 'wu' + f.o.seed; f.defs.push(`<linearGradient id="${wid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb060" stop-opacity="0.35"/><stop offset="0.45" stop-color="#ffb060" stop-opacity="0"/></linearGradient>`);
  f.raw(`<rect x="${f1(O[0] - 120)}" y="${f1(O[1] - 480)}" width="240" height="480" fill="url(#${wid})" style="mix-blend-mode:screen"/>`);
  // drapery: folds from the shoulders, from the bent knee down to the hem (the cloth breaking on the plinth), the straight
  // leg's long folds; a cord at the waist
  for (const fl of [[[-60, -300], [-70, -200], [-64, -100], [-70, -8]], [[-34, -230], [-40, -140], [-46, -10]], [[30, -150], [52, -80], [66, -8]], [[30, -150], [16, -70], [10, -6]], [[46, -280], [56, -200], [44, -150]]])
    ln(f, fl.map(([x, y]) => Q(x, y)), SO.w(3), INK, 0.65, false);
  ln(f, [Q(-70, -214), Q(-20, -206), Q(30, -208), Q(70, -216)], SO.w(5), '#4a4438', 0.9, false); ln(f, [Q(-6, -206), Q(-14, -150), Q(-8, -110)], SO.w(4), '#4a4438', 0.9, false);
  // the hem's gilt band, mostly worn away
  // a band of gilt along the hem, following it, worn through to the stone in long patches
  { const top = [Q(-98, -30), Q(-40, -26), Q(20, -26), Q(100, -30)], bot = [Q(102, -14), Q(20, -10), Q(-40, -10), Q(-100, -14)];
    const band = [...top, ...bot], bd = sm(band);
    f.raw(`<g ${SO.clipTo(f, bd)}><path d="${bd}" fill="${GILT.mid}"/><path d="${sm(top.map(p => add(p, [0, 4])), false)}" fill="none" stroke="${GILT.lit}" stroke-width="4"/>`);
    for (const [x0, x1] of [[-80, -52], [-20, 4], [40, 76]]) fillP(f, [Q(x0, -32), Q(x1, -32), Q(x1 - 6, -8), Q(x0 + 6, -8)], STONE_S.mid, 0.95);
    f.raw(`</g><path d="${bd}" fill="none" stroke="${INK}" stroke-width="2.4"/>`); }
  // damp: streaks down from the hood's shoulders, lichen speckle
  for (const [x, l] of [[-46, 180], [36, 230], [10, 120]]) fillP(f, [Q(x - 5, -350), Q(x + 5, -350), Q(x + 3, -350 + l), Q(x - 2, -350 + l)], '#1a1c14', 0.35);
  for (let i = 0; i < 18; i++) { const p = Q(-80 + f.r() * 160, -40 - f.r() * 360); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.2 + f.r() * 1.8)}" fill="#3a4030" opacity="0.35"/>`); }
  f.raw(`</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKH))}" stroke-linejoin="round"/>`);
  // the hood's opening: deep shadow, the face inside worn smooth to a few faint planes, no features left
  const fc = Q(-14, -386);
  f.raw(`<ellipse cx="${f1(fc[0])}" cy="${f1(fc[1])}" rx="31" ry="40" fill="#14110e" transform="rotate(-10 ${f1(fc[0])} ${f1(fc[1])})"/>`);
  f.raw(`<path d="${sm([add(fc, [-14, -12]), add(fc, [0, -18]), add(fc, [14, -12]), add(fc, [12, 14]), add(fc, [0, 30]), add(fc, [-10, 16])])}" fill="#3a3630" opacity="0.8"/>`);
  ln(f, [add(fc, [-12, -8]), add(fc, [10, -10])], 3, '#5a5448', 0.6, false); ln(f, [add(fc, [-2, -6]), add(fc, [-4, 10])], 2.5, '#5a5448', 0.5);
  ln(f, [Q(-50, -392), Q(-40, -424), Q(-12, -442)], SO.w(3), STONE_S.lit, 0.6, false);   // the hood's lit edge
  ln(f, [Q(-40, -406), Q(-30, -360), Q(-36, -330)], SO.w(2.6), INK, 0.6, false);
  // the sleeves hanging from the forearms and the hands pressed together at the breast
  // the sleeves: wide, hanging straight down from the forearms, their lower edges rounded, their cuffs at the wrists
  for (const s of [-1, 1]) { const sl = [Q(s * 60, -320), Q(s * 68, -262), Q(s * 62, -206), Q(s * 46, -194), Q(s * 26, -214), Q(s * 12, -250)];
    SO.face(f, sl, STONE_S, { lum: s < 0 ? 0.74 : 0.36, smooth: true, ink: SO.INKM });
    ln(f, [Q(s * 56, -300), Q(s * 50, -220)], SO.w(2.4), INK, 0.55); }
  const hands = [Q(-16, -246), Q(-19, -280), Q(-12, -302), Q(-2, -310), Q(8, -302), Q(12, -280), Q(10, -246)];
  SO.face(f, hands, STONE_S, { lum: 0.7, smooth: true, ink: SO.INKM });
  for (const x of [-8, -2, 4]) ln(f, [Q(x, -304 + Math.abs(x) * 0.6), Q(x, -284)], SO.w(1.8), INK, 0.6);
  ln(f, [Q(-2, -308), Q(-2, -248)], SO.w(2), INK, 0.7);
  f.raw(`<path d="${sm([Q(-18, -270), Q(-24, -262), Q(-18, -252), Q(-12, -258)])}" fill="${STONE_S.lit}" stroke="${INK}" stroke-width="3"/>`);   // the near thumb
  ln(f, [Q(-15, -248), Q(11, -248)], SO.w(4), '#4a4438', 0.8);   // the cuffs
  return { head: Q(-14, -386), hem: Q(0, -10), top: Q(-12, -442) };
}
// the ledge on its corbels, and the candles and dish on its top face (each standing on a point of that face, nearer
// ones drawn over farther ones)
function ledge(f) {
  const { x0, x1, y, h, dv } = LEDGE;
  // the ledge projects toward us: its front edge is the back edge pushed out (against the depth vector)
  const fy = y - dv[1], fx = -dv[0];
  for (const cx of [x0 + 60, x1 - 60]) { const c = [cx + fx, fy + h];
    // a corbel: two stepped blocks under the ledge, the lower one narrower (each a block with its side and lit top)
    slabR(f, [add(c, [-28, 0]), add(c, [28, 0]), add(c, [28, 30]), add(c, [-28, 30])], [16, -10], STONE_M, { frontLum: 0.62 });
    slabR(f, [add(c, [-18, 30]), add(c, [18, 30]), add(c, [18, 58]), add(c, [-18, 58])], [16, -10], STONE_M, { frontLum: 0.56 }); }
  slabR(f, [[x0 + fx, fy], [x1 + fx, fy], [x1 + fx, fy + h], [x0 + fx, fy + h]], dv, STONE_M, { frontLum: 0.7 });
  ln(f, [[x0 + fx, fy + 3], [x1 + fx, fy + 3]], SO.w(2.4), STONE_M.lit, 0.7);
  damp(f, (u, v) => [x0 + fx + u * (x1 - x0), fy + v * h], 4, { len: [0.4, 0.9] });
  const T = (u, v) => [x0 + fx + u * (x1 - x0) + v * dv[0], fy + v * dv[1]];   // its top face: u across, v 0 front .. 1 back
  return T;
}
function candles(f, T) {
  // [u, v, height, width, lit]
  const set = [[0.04, 0.55, 92, 30, true], [0.1, 0.3, 58, 26, false], [0.16, 0.7, 120, 32, true], [0.22, 0.35, 44, 24, false], [0.3, 0.6, 76, 28, true],
    [0.62, 0.65, 70, 28, false], [0.69, 0.35, 104, 30, true], [0.76, 0.7, 50, 26, false], [0.82, 0.4, 84, 28, true], [0.9, 0.6, 62, 26, false], [0.96, 0.3, 110, 32, true]];
  const wicks = [], items = set.map(([u, v, h, w, lit]) => ({ y: T(u, v)[1], draw: () => wicks.push(candle(f, T(u, v), h, w, lit)) }));
  const dc = T(0.46, 0.5); items.push({ y: dc[1], draw: () => dish(f, dc) });
  items.sort((a, b) => a.y - b.y).forEach(i => i.draw());
  return { wicks, dish: dc };
}
function candle(f, b, h, w, lit) {
  const top = [b[0], b[1] - h], r = w / 2, ry = r * 0.34;
  // a puddle of wax round its foot on the ledge
  f.raw(`<ellipse cx="${f1(b[0] + 3)}" cy="${f1(b[1] + 2)}" rx="${f1(r * 1.9)}" ry="${f1(ry * 1.6)}" fill="${WAX.sh}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(r * 1.6)}" ry="${f1(ry * 1.3)}" fill="${WAX.mid}"/>`);
  const body = [[b[0] - r, top[1] + ry], [b[0] - r, b[1]], [b[0] + r, b[1]], [b[0] + r, top[1] + ry]];
  SO.face(f, body, WAX, { lum: 0.72, ink: SO.INKM });
  clip(f, body, () => { fillP(f, [[b[0] + r * 0.25, top[1]], [b[0] + r + 2, top[1]], [b[0] + r + 2, b[1]], [b[0] + r * 0.35, b[1]]], WAX.sh, 0.55); fillP(f, [[b[0] - r * 0.7, top[1]], [b[0] - r * 0.4, top[1]], [b[0] - r * 0.4, b[1]], [b[0] - r * 0.7, b[1]]], WAX.lit, 0.6); });
  // its top: a melted cup, the rim uneven, glowing warm if lit
  f.raw(`<ellipse cx="${f1(top[0])}" cy="${f1(top[1] + ry)}" rx="${f1(r)}" ry="${f1(ry)}" fill="${lit ? '#ffe8b0' : WAX.top}" stroke="${INK}" stroke-width="3"/><ellipse cx="${f1(top[0] + 1)}" cy="${f1(top[1] + ry + 1)}" rx="${f1(r * 0.6)}" ry="${f1(ry * 0.55)}" fill="${lit ? '#f4c870' : WAX.mid}"/>`);
  // drips down its sides from the rim, ending in beads
  for (let k = 0; k < 3; k++) { const x = b[0] - r * 0.8 + f.r() * r * 1.6, y0 = top[1] + ry * 1.6, l = 10 + f.r() * h * 0.45, dw = 4 + f.r() * 4;
    fillP(f, [[x - dw / 2, y0 - 4], [x + dw / 2, y0 - 4], [x + dw * 0.35, y0 + l], [x, y0 + l + dw * 0.7], [x - dw * 0.35, y0 + l]], WAX.lit, 1, 2, true); }
  // the wick: burnt black, bent; its tip is where the flame sits
  const wk = [top[0] + 2, top[1] + ry - 14];
  ln(f, [[top[0], top[1] + ry], [top[0] + 1, top[1] + ry - 8], wk], 3.4, '#14100c');
  if (lit) f.raw(`<circle cx="${f1(wk[0])}" cy="${f1(wk[1])}" r="2.6" fill="#ff8a30"/>`);
  return { p: wk, lit };
}
function dish(f, c) {
  f.raw(`<ellipse cx="${f1(c[0] + 6)}" cy="${f1(c[1] + 6)}" rx="58" ry="16" fill="#000" opacity="0.45"/>`);
  SO.face(f, [add(c, [-54, -4]), add(c, [54, -4]), add(c, [42, 12]), add(c, [-42, 12])], BRASS, { lum: 0.62, smooth: true, ink: SO.INKM });
  f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 6)}" rx="54" ry="15" fill="${BRASS.lit}" stroke="${INK}" stroke-width="3.6"/><ellipse cx="${f1(c[0] + 2)}" cy="${f1(c[1] - 5)}" rx="42" ry="10" fill="${BRASS.sh}"/>`);
  ln(f, [add(c, [-44, -10]), add(c, [-10, -16])], 2.4, '#fff4d0', 0.7);
}

// ---------- the font ----------
function font(f) {
  const D = SO.defs(f);
  const yB = FC[1] + 190, yP = FC[1] + 300, yS1 = yP + 34, yS2 = yS1 + 36;
  // base: two steps, each a top face and its front faces
  octTop(f, [FC[0], yS1], 250, 86, FONT_M, 0.78); octBand(f, [FC[0], yS1], 250, 86, [FC[0], yS2], 250, 86, FONT_M);
  octTop(f, [FC[0], yP], 196, 68, FONT_M, 0.82); octBand(f, [FC[0], yP], 196, 68, [FC[0], yS1], 196, 68, FONT_M);
  // pedestal
  octBand(f, [FC[0], yB], 84, 30, [FC[0], yP], 92, 32, FONT_M);
  // the bowl: the outer wall tapering to its foot, then the lip's moulding round the top
  octBand(f, [FC[0], FC[1] + 30], ORX * 0.97, ORY * 0.97, [FC[0], yB], ORX * 0.74, ORY * 0.74, FONT_M);
  octBand(f, FC, ORX, ORY, [FC[0], FC[1] + 30], ORX, ORY, FONT_M);
  // a crack down the bowl's front and a chip out of the lip on the right
  ln(f, [[FC[0] + 40, FC[1] + 32], [FC[0] + 54, FC[1] + 80], [FC[0] + 46, FC[1] + 120], [FC[0] + 60, FC[1] + 170]], SO.w(3.2), INK, 0.9, false);
  // the lip's top face (a ring between the outer and inner octagons) and the inside wall down to the water
  const O8 = oct(FC, ORX, ORY), I8 = oct(FC, IRX, IRY), W8 = oct([FC[0], FC[1] + WLEV], IRX * 0.97, IRY * 0.97);
  f.raw(`<path d="${pd(O8)} ${pd(I8.slice().reverse())}" fill="${FONT_M.top}" fill-rule="evenodd"/>`);
  for (let k = 0; k < 8; k++) { const k2 = (k + 1) % 8, mid = Math.PI / 8 + (k + 0.5) * Math.PI / 4; if (Math.sin(mid) >= 0) continue;   // the far inside faces, seen over the near lip
    SO.face(f, [I8[k], I8[k2], W8[k2], W8[k]], FONT_M, { lum: 0.3 + 0.3 * Math.cos(mid) * -1 * -1, ink: SO.INKL }); }
  f.raw(`<path d="${pd(O8)}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKH))}"/><path d="${pd(I8)}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKM))}"/>`);
  ln(f, [O8[3], O8[4], O8[5]], SO.w(3), FONT_M.lit, 0.7);   // the far rim catching the light
  fillP(f, [add(O8[0], [-18, -2]), add(O8[0], [6, 4]), add(O8[0], [-6, 16])], FONT_M.sh, 1, SO.w(2));   // the chip
  // the blood spike: an iron pricket set in the lip at the front left, and the groove cut from its foot to the water
  // set on the lip's left side, where the lip is widest as it is seen, so the spike and its groove both show
  const sp = lerp(O8[3], O8[4], 0.5), spIn = lerp(sp, lerp(I8[3], I8[4], 0.5), 0.35);
  const g0 = add(spIn, [12, 2]), g1 = lerp(I8[3], I8[4], 0.5);
  ln(f, [g0, lerp(g0, g1, 0.5), g1], 10, '#2a2620'); ln(f, [g0, lerp(g0, g1, 0.5), g1].map(p => add(p, [0, 3])), 3, FONT_M.lit, 0.6);
  const SPK = SO.mat('#4a4a4c', 'metal', { lit: '#a8a8a4', shade: '#18181a' });
  slabR(f, [add(spIn, [-20, -4]), add(spIn, [20, -4]), add(spIn, [16, 10]), add(spIn, [-16, 10])], [6, -4], SPK, { frontLum: 0.66 });
  const spike = [add(spIn, [-9, -2]), add(spIn, [-1, -92]), add(spIn, [9, -2])];
  fillP(f, spike, SPK.mid, 1, SO.w(SO.INKM)); fillP(f, [add(spIn, [-8, -2]), add(spIn, [-1, -90]), add(spIn, [-2, -2])], SPK.lit, 0.8);
  return { spikeTip: add(spIn, [-1, -88]), spikeFoot: spIn, groove: [g0, lerp(g0, g1, 0.5), g1], water: [FC[0], FC[1] + WLEV], wrx: IRX * 0.97, wry: IRY * 0.97, foot: [FC[0], yS2] };
}
const waterShape = () => oct([FC[0], FC[1] + WLEV], IRX * 0.97, IRY * 0.97);
function water(f, reflect, red = false) {
  const w8 = waterShape(), c = [FC[0], FC[1] + WLEV];
  clip(f, w8, () => {
    fillP(f, w8, red ? '#2a0806' : '#0a1012');
    // the saint's dim reflection: the shrine is behind and to the right, so it lies in the far right of the water,
    // upside down, soft and dark
    const id = 'rb' + f.o.seed + (red ? 'r' : ''); f.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>`);
    const rx = reflect[0], ry = c[1] - 14;
    f.raw(`<path d="${sm([[rx - 46, ry - 30], [rx + 46, ry - 30], [rx + 40, ry + 10], [rx + 22, ry + 40], [rx - 20, ry + 40], [rx - 40, ry + 10]])}" fill="${red ? '#4a1410' : '#24282a'}" filter="url(#${id})" opacity="0.9"/>`);
    f.raw(`<ellipse cx="${f1(rx - 4)}" cy="${f1(ry + 46)}" rx="26" ry="14" fill="${red ? '#120402' : '#050708'}" filter="url(#${id})"/>`);
    // the candles' light lying on the water as short warm streaks, and a cool sheen along the far edge
    for (const x of [c[0] + 60, c[0] + 110, c[0] + 150, c[0] + 175]) f.raw(`<ellipse cx="${f1(x)}" cy="${f1(c[1] - 30)}" rx="5" ry="16" fill="#ffb050" opacity="${red ? 0.25 : 0.35}" filter="url(#${id})"/>`);
    f.raw(`<path d="${sm([add(c, [-170, -40]), add(c, [-60, -60]), add(c, [80, -58]), add(c, [180, -38]), add(c, [90, -48]), add(c, [-60, -50])])}" fill="${red ? '#7a3a30' : '#5a6a70'}" opacity="0.35" filter="url(#${id})"/>`);
    if (red) {   // blood clouding out from where the groove meets the water, in soft tendrils
      const id2 = 'bl' + f.o.seed; f.defs.push(`<filter id="${id2}" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="40"/><feGaussianBlur stdDeviation="5"/></filter>`);
      for (const [dx, dy, r1, op] of [[-110, -6, 90, 0.85], [-40, 8, 120, 0.6], [40, -10, 110, 0.5], [-150, 20, 60, 0.8]]) f.raw(`<ellipse cx="${f1(c[0] + dx)}" cy="${f1(c[1] + dy)}" rx="${r1}" ry="${r1 * 0.34}" fill="#8a1410" opacity="${op}" filter="url(#${id2})"/>`);
    }
  });
}
function eyes(f, reflect) {
  const c = [reflect[0] - 4, FC[1] + WLEV + 30];
  const id = 'ey' + f.o.seed; f.defs.push(`<filter id="${id}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>`);
  clip(f, waterShape(), () => {
    // larger than the reflection's head would hold eyes, pale, with a cold glow round them: the font looking back
    f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="64" ry="26" fill="#b8d8d0" opacity="0.25" filter="url(#${id})"/>`);
    for (const dx of [-22, 22]) { const p = add(c, [dx, 0]);
      f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="22" ry="12" fill="#d8e8e0" opacity="0.7" filter="url(#${id})"/>`);
      f.raw(`<path d="M${f1(p[0] - 16)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] - 10)} ${f1(p[0] + 16)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] + 8)} ${f1(p[0] - 16)} ${f1(p[1])}Z" fill="#eef6f0" stroke="#0a1012" stroke-width="2"/><ellipse cx="${f1(p[0] + 1)}" cy="${f1(p[1])}" rx="3" ry="5" fill="#0a1012"/>`); }
  });
  return c;
}
function spikeRed(f, A) {
  const t = A.spikeTip, b = A.spikeFoot;
  fillP(f, [add(t, [-3, 4]), add(t, [3, 4]), add(b, [6, -2]), add(b, [-6, -2])], '#7a0e0a', 0.95);
  f.raw(`<circle cx="${f1(t[0])}" cy="${f1(t[1] + 6)}" r="4" fill="#a8140e"/>`);
  ln(f, A.groove, 7, '#6a0c08', 0.95, false); ln(f, A.groove.map(p => add(p, [-1, -2])), 2, '#d84a3a', 0.6, false);
}
// offerings at the font's foot, each on the floor with its shadow: candle stubs guttered into their wax, a bunch of dried
// flowers tied with thread, a coin, a few pebbles
function offerings(f, foot) {
  const y = foot[1] + 30;
  for (const [x, h] of [[foot[0] - 230, 34], [foot[0] - 190, 22], [foot[0] + 210, 28]]) { const b = [x, y + (x > foot[0] ? 6 : 0)];
    f.raw(`<ellipse cx="${f1(b[0] + 10)}" cy="${f1(b[1] + 6)}" rx="40" ry="10" fill="#000" opacity="0.45"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="34" ry="11" fill="${WAX.sh}" stroke="${INK}" stroke-width="3"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1] - 2)}" rx="26" ry="8" fill="${WAX.mid}"/>`);
    SO.face(f, [[b[0] - 12, b[1] - h], [b[0] + 12, b[1] - h], [b[0] + 14, b[1]], [b[0] - 14, b[1]]], WAX, { lum: 0.6, ink: SO.INKM });
    ln(f, [[b[0], b[1] - h], [b[0] + 3, b[1] - h - 10]], 3, '#14100c'); }
  // dried flowers: stems tied, heads gone brown, lying across the step's foot
  const fb = [foot[0] + 120, y + 18];
  f.raw(`<ellipse cx="${f1(fb[0] + 20)}" cy="${f1(fb[1] + 8)}" rx="90" ry="12" fill="#000" opacity="0.4"/>`);
  for (let k = 0; k < 6; k++) { const a = [fb[0] - 70, fb[1] + k * 2 - 4], e = [fb[0] + 40 + k * 8, fb[1] - 26 + k * 7]; ln(f, [a, lerp(a, e, 0.5), e], 4.4, INK); ln(f, [a, lerp(a, e, 0.5), e], 2.4, '#6a5a30');
    const p = e; f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(9 + k % 3 * 2)}" fill="${['#5a2a1e', '#6a3a22', '#4a2418'][k % 3]}" stroke="${INK}" stroke-width="2.6"/>`); }
  SO.tube(f, p => p, [add(fb, [-28, -6]), add(fb, [-26, 8])], 6, SO.mat('#9a2418', 'matte'));
  const cn = [foot[0] - 120, y + 24]; f.raw(`<ellipse cx="${f1(cn[0] + 3)}" cy="${f1(cn[1] + 4)}" rx="17" ry="7" fill="#000" opacity="0.5"/><ellipse cx="${f1(cn[0])}" cy="${f1(cn[1])}" rx="15" ry="6" fill="#a8801e" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${f1(cn[0] - 3)}" cy="${f1(cn[1] - 1)}" rx="8" ry="2.6" fill="#f0d070"/>`);
  for (const [x, yy, s] of [[foot[0] - 280, y + 40, 22], [foot[0] + 280, y + 36, 18], [foot[0] + 40, y + 54, 16]]) stone(f, [x, yy], s);
}

// ---------- layers ----------
function layerBack() {
  const f = canvas(5);
  // the apron of flagstones the shrine stands on: courses in perspective, the edge broken into grit and stones
  // (laid wider and deeper than it shows, then faded out from its middle in a flat ellipse, so it has no edge: the
  // flags give way to the bare ground the screen lays under everything)
  const G = (u, v) => [120 + u * 2200 + v * 200, 1330 + v * 470 - u * 50];
  const apron = [G(0, 0), G(1, 0), G(1, 1), G(0, 1)];
  const id = 'ap' + f.o.seed; f.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="1260" cy="1520" r="900" gradientTransform="translate(1260 1520) scale(1 0.32) translate(-1260 -1520)"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#fff"/><stop offset="0.85" stop-color="#444"/><stop offset="1" stop-color="#000"/></radialGradient><filter id="${id}f"><feGaussianBlur stdDeviation="30"/></filter><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id})"/></mask>`);
  f.raw(`<g mask="url(#${id}m)">`);
  SO.face(f, apron, STONE_M, { lum: 0.55, noInk: true });
  for (let i = 1; i < 9; i++) ln(f, [G(0, i / 9), G(1, i / 9)], SO.w(3.2), INK, 0.75);
  for (let i = 0; i < 9; i++) { let u = (i % 2) * 0.03; while (u < 1) { u += 0.05 + f.r() * 0.05; ln(f, [G(u, i / 9), G(u + 0.006, (i + 1) / 9)], SO.w(3), INK, 0.7); } }
  // flags cracked and sunk, some missing toward the edge (earth showing in their place)
  for (let i = 0; i < 18; i++) { const u = f.r(), v = f.r(), edge = Math.abs(u - 0.5) * 2 + Math.abs(v - 0.5); if (edge < 0.8) continue;
    const p = G(u, v); fillP(f, [add(p, [-40, -8]), add(p, [34, -10]), add(p, [44, 10]), add(p, [-30, 12])], '#2a241e', 0.9); }
  grime(f, [apron], 0.5);
  f.raw('</g>');
  // the pier's and the font's shadows, cast down and right from the upper-left key
  const sid = 'sh' + f.o.seed; f.defs.push(`<filter id="${sid}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>`);
  f.raw(`<path d="${sm([[PX0 - 20, PY1 + 10], [PX1 + 60, PY1 + 20], [PX1 + 340, PY1 + 120], [PX1 + 380, PY1 + 40], [PX1 + PDV[0], PY1 + PDV[1]]])}" fill="#000" opacity="0.6" filter="url(#${sid})"/>`);
  f.raw(`<ellipse cx="${f1(FC[0] + 90)}" cy="${f1(FC[1] + 380)}" rx="300" ry="70" fill="#000" opacity="0.6" filter="url(#${sid})"/>`);
  return f;
}
const reflectAt = () => [FC[0] + 120, 0];
let SA = null, WK = null, FA = null;
function layerShrine() { const f = canvas(17); pier(f); niche(f); SA = saint(f); const T = ledge(f); WK = candles(f, T); return f; }
function layerFont() { const f = canvas(29); FA = font(f); return f; }
function layerWater() { const f = canvas(31); water(f, reflectAt()); return f; }
function layerWaterRed() { const f = canvas(37); water(f, reflectAt(), true); return f; }
let EY = null; function layerEyes() { const f = canvas(41); EY = eyes(f, reflectAt()); return f; }
function layerSpikeRed() { const f = canvas(43); spikeRed(f, FA); return f; }
function layerFront() { const f = canvas(47); offerings(f, FA.foot); return f; }
// sprites, each in its own small frame: [w, h, draw, origin]
const SPRITES = {
  flame: [48, 96, f => {   // a candle flame, sized to the ledge's candles: a white-gold root at the wick, orange body, red tip, a faint blue base
    f.raw(`<g transform="scale(0.6)"><ellipse cx="40" cy="96" rx="34" ry="52" fill="#ffb050" opacity="0.25"/>`);
    f.raw(`<path d="M40 150 C 18 130 22 92 40 40 C 58 92 62 130 40 150 Z" fill="#e85a18"/><path d="M40 150 C 26 132 28 104 40 70 C 52 104 54 132 40 150 Z" fill="#ffb040"/><path d="M40 150 C 32 138 33 120 40 100 C 47 120 48 138 40 150 Z" fill="#fff6d0"/>`);
    f.raw(`<ellipse cx="40" cy="146" rx="7" ry="5" fill="#6a8ae0" opacity="0.6"/></g>`); }, [24, 90]],
  drop: [40, 60, f => { f.raw(`<path d="M20 4 C 10 22 6 34 6 42 A 14 14 0 0 0 34 42 C 34 34 30 22 20 4 Z" fill="#8a0e0a" stroke="${INK}" stroke-width="3"/><ellipse cx="15" cy="38" rx="4" ry="6" fill="#e05a48" opacity="0.8"/>`); }, [20, 44]],
  ring: [240, 90, f => { f.raw(`<ellipse cx="120" cy="45" rx="110" ry="36" fill="none" stroke="#c8d0d0" stroke-width="5" opacity="0.8"/><ellipse cx="120" cy="45" rx="80" ry="26" fill="none" stroke="#c8d0d0" stroke-width="3" opacity="0.5"/>`); }, [120, 45]],
};

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  const layers = { back: layerBack, shrine: layerShrine, font: layerFont, water: layerWater, water_red: layerWaterRed, eyes: layerEyes, spike_red: layerSpikeRed, front: layerFront };
  const svgs = {}; for (const [k, fn] of Object.entries(layers)) svgs[k] = svgOf(fn());
  for (const [k, [w, h, draw]] of Object.entries(SPRITES)) { const f = canvas(3); draw(f); svgs[k] = svgOf(f, [0, 0, w, h]); }
  for (const [k, s] of Object.entries(svgs)) fs.writeFileSync(path.join(OUT, k + '.svg'), s);
  const anchors = {
    frame: [W, H],
    wicks: WK.wicks, dish: WK.dish,
    saint_head: SA.head, saint_hem: SA.hem, saint_top: SA.top,
    spike_tip: FA.spikeTip, groove: FA.groove, water: FA.water, water_r: [FA.wrx, FA.wry], eyes: EY,
    bbox: [500, PY0 - 220, 2000, 1720],
    sprites: Object.fromEntries(Object.entries(SPRITES).map(([k, v]) => [k, { size: [v[0], v[1]], origin: v[3] }])),
  };
  fs.writeFileSync(path.join(OUT, 'anchors.json'), JSON.stringify(anchors, null, 1));
  (async () => {
    const { chromium } = require('playwright');
    const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
    for (const k of Object.keys(svgs)) { const sp = SPRITES[k], [vw, vh] = sp ? [sp[0], sp[1]] : [W, H];
      await pg.setContent(`<html><body style="margin:0;background:transparent">${svgs[k]}</body></html>`);
      await pg.screenshot({ path: path.join(OUT, k + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: vw, height: vh } }); console.log(k); }
    await b.close();
  })();
}
