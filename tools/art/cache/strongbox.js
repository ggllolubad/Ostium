'use strict';
// The hidden cache's own screen (Cole, playtest 2026-12-16: "make a unique screen for the hidden cache that feels more
// fitting for the event"). A strongbox found behind a fall of loose stones, sealed with rust and pitch, drawn as the
// solid props are (cards/solid.js: constructed faces, one key light upper left, cel bands, hatching, the material's own
// grain), in layers the screen stacks and animates:
//   back    contact shadow and the stones fallen behind the box
//   closed  the box shut: lid, iron straps and corners, hasp and padlock, pitch run along the lid's seam and dripping
//   open    the box pried: lid thrown back on its hinge (its inside face toward us), the hasp torn out of the lid and
//           hanging on the padlock, the seam's pitch cracked, the dark inside with its wrapped goods
//   front   stones and grit heaped against the box's foot (drawn over either state)
//   bar     the pry bar, its claw in the seam; it comes in from the bottom-left edge of the frame (held off-picture)
// Every layer is the same 2400 x 1800 frame. Every mark on the box is placed in the coordinates of the face it lies
// on (art-method rule 1/2): BF front, BS right side, LF lid front, LT lid top, LS lid side, IN the open lid's inside;
// so straps, seams, grain, pitch and rust follow the faces' real slope. anchors.json gives the screen the points it
// animates from (the seam the claw bites, the fulcrum, the mouth the goods rise out of).
//
// Run (the card kit's engine sits beside its cards: a copy of art/party with tools/art/cards as its cards/):
//   PARTY=/tmp/party node tools/art/cache/strongbox.js   -> build/cache/<layer>.png and .svg, anchors.json
//   python3 tools/art/cache/install.py                  -> assets/art/cache/<layer>.webp, anchors.json
const fs = require('fs'), path = require('path');
const PARTY = process.env.PARTY || '/tmp/party';
const SO = require(path.join(PARTY, 'cards/solid'));
const E = require(path.join(PARTY, 'engine'));
const { mix } = E;
const INK = '#1a120c';
const W = 2400, H = 1800;
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'build/cache');
SO.S.px = 1.05;   // ink at about 4.5 screen px on the contour where the screen shows the frame at 0.46
const f1 = v => (+v).toFixed(1);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pd = SO.pd, sm = SO.sm;

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function canvas(seed) { return { o: { seed }, defs: [], body: [], r: rng(seed), raw(s) { this.body.push(s); return this; } }; }
function svgOf(f, vb = [0, 0, W, H]) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${vb[2]}" height="${vb[3]}" viewBox="${vb.join(' ')}"><defs>${f.defs.join('')}</defs>${f.body.join('')}</svg>`; }
// the bar runs off the frame to the lower left, far enough to leave the screen there, so it has a larger frame of its
// own: BAR_VB in the box's coordinates (anchors.bar_frame)
const BAR_VB = [-1400, 0, 3800, 3200];

// ---------- the box's geometry (canvas px) ----------
const X0 = 660, Y0 = 900, BW = 1000, BH = 450;        // body front face: left, top, width, height (foot at Y0 + BH)
const DV = [230, -150];                               // depth: the back of the box, up and right
const OH = 16, LH = 100;                              // the lid's overhang all round and its thickness
const DVL = mul(DV, 1 + 2 * OH / 600);               // the lid is a little deeper than the box
const BF = (u, v) => [X0 + u * BW, Y0 + v * BH];
const BS = (u, v) => [X0 + BW + u * DV[0], Y0 + u * DV[1] + v * BH];
const BT = (u, v) => [X0 + u * BW + v * DV[0], Y0 + v * DV[1]];
const LF = (u, v) => [X0 - OH + u * (BW + 2 * OH), Y0 - LH + v * LH];
const LT = (u, v) => add(LF(u, 0), mul(DVL, v));
const LS = (u, v) => add(LF(1, v), mul(DVL, u));
const WALL = 0.05;                                    // the walls' thickness, as a share of the depth
// the open lid: hinged on the back top edge, thrown back past upright; IN(u, v) its inside face, v 0 at the hinge
const HINGE = [BT(0, 1), BT(1, 1)], LIFT = [64, -500];
const IN = (u, v) => add(add(lerp(add(HINGE[0], [-OH, 0]), add(HINGE[1], [OH, 0]), u), mul(LIFT, v)), [0, 0]);
const DVT = [34, -34];                                // the open lid's thickness, seen past its inside face

const quad = (F, u0, v0, u1, v1) => [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)];

// ---------- materials ----------
const OAK = SO.mat('#4c3524', 'matte', { lit: '#8e6c4a', shade: '#22160e' });
const OAKIN = SO.mat('#3e2c1e', 'matte', { lit: '#74583c', shade: '#1a110a' });   // the inside, never weathered
const RAW = SO.mat('#a8865a', 'matte', { lit: '#d8bc8a' });                       // fresh-split wood
const IRON = SO.mat('#3a3a3e', 'metal', { lit: '#8a8a88', shade: '#141416' });
const RUST = '#7a3a18', RUST2 = '#a0581e';
const PITCH = '#120b07';
const STONE = ['#4c4842', '#3e3a35', '#545047', '#46423c'];

// an extruded block, as SO.slab draws one, with the side faces chosen by outward normals worked out for screen
// coordinates (y down) whichever way the face is wound. SO.slab's own sign test picks the inward normals for faces
// written top-left, top-right, ... in screen px (it drew this box's bottom and left faces and never its side).
function slabR(f, pts, dv, m, o = {}) {
  const n = pts.length, back = pts.map(p => add(p, dv)); let ar = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
  const sg = ar > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], e = sub(b, a), nn = [sg * e[1], -sg * e[0]], l = Math.hypot(...nn) || 1;
    if ((nn[0] * dv[0] + nn[1] * dv[1]) <= 0) continue;
    const lum = Math.max(0, Math.min(1, 0.5 + 0.55 * ((nn[0] / l) * SO.LIGHT[0] + (nn[1] / l) * SO.LIGHT[1])));
    SO.face(f, [a, b, back[(i + 1) % n], back[i]], m, { lum, ink: SO.INKM }); }
  return SO.face(f, pts, m, Object.assign({ lum: o.frontLum ?? 0.72, ink: SO.INKH, smooth: o.smooth }, o.frontO || {}));
}

// ---------- small marks ----------
const ln = (f, pts, w, col = INK, op = 1, straight = true) => f.raw(`<path d="${straight ? pd(pts, false) : sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
const fillP = (f, pts, col, op = 1, ink = 0, smooth = false) => f.raw(`<path d="${smooth ? sm(pts) : pd(pts)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${f1(ink)}" stroke-linejoin="round"` : ''}/>`);
const clip = (f, pts, inner) => { f.raw(`<g ${SO.clipTo(f, pd(pts))}>`); inner(); f.raw('</g>'); };

// planks on a face: seams across it at the given v (or u) and a grain of long wavy strokes along the boards, knots
function boards(f, F, { seams = [], along = 'u', n = 26, r = f.r, dark = '#1c120a', lite = '#9a7a56', knots = 2 } = {}) {
  for (const s of seams) { const a = along === 'u' ? F(0, s) : F(s, 0), b = along === 'u' ? F(1, s) : F(s, 1);
    ln(f, [a, b], SO.w(4.6), INK, 0.95); ln(f, [add(a, [0, 4]), add(b, [0, 4])], SO.w(2.2), lite, 0.35); }
  for (let i = 0; i < n; i++) { const c = r(), t0 = r() * 0.4, t1 = t0 + 0.25 + r() * 0.5, wob = (r() - 0.5) * 0.012, pts = [];
    for (let k = 0; k <= 8; k++) { const t = t0 + (Math.min(1, t1) - t0) * k / 8, cc = c + Math.sin(k * 1.3 + i) * wob; pts.push(along === 'u' ? F(t, cc) : F(cc, t)); }
    ln(f, pts, SO.w(1.6 + r() * 1.2), r() < 0.75 ? dark : lite, 0.32 + r() * 0.25, false); }
  for (let i = 0; i < knots; i++) { const c = F(0.1 + r() * 0.8, 0.15 + r() * 0.7), rx = 16 + r() * 10;
    f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(rx * 0.45)}" fill="${dark}" opacity="0.55"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * 1.9)}" ry="${f1(rx * 0.85)}" fill="none" stroke="${dark}" stroke-width="${SO.w(1.6)}" opacity="0.4"/>`); }
}
// worn edges: lighter nicks along an edge from a to b (where hands and years rubbed the arris)
function nicks(f, a, b, n, r = f.r) { for (let i = 0; i < n; i++) { const t = r(), p = lerp(a, b, t), l = 10 + r() * 26, d = sub(b, a), L = Math.hypot(...d), u = mul(d, 1 / L);
  fillP(f, [p, add(p, mul(u, l)), add(add(p, mul(u, l * 0.5)), [0, 5 + r() * 6])], '#9a7a56', 0.55); } }
// rust: streaks run straight down (gravity) from a point, thinning, and a stain round the point itself
function rustFrom(f, p, len, r = f.r) {
  // a stain hugging the iron (a ragged ring, not a blob) and one or two thin runs straight down, fading
  const id = 'rg' + (f._rid = (f._rid || 0) + 1);
  f.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RUST}" stop-opacity="0.55"/><stop offset="1" stop-color="${RUST}" stop-opacity="0"/></linearGradient>`);
  for (let k = 0; k < 1 + (r() < 0.5 ? 1 : 0); k++) { const x = p[0] + (r() - 0.5) * 12, l = len * (0.5 + r() * 0.6), w = 3 + r() * 4;
    fillP(f, [[x - w / 2, p[1] + 6], [x + w / 2, p[1] + 6], [x + w * 0.3, p[1] + l], [x - w * 0.2, p[1] + l * 0.96]], `url(#${id})`, 0.9); }
  f.raw(`<ellipse cx="${f1(p[0] + 2)}" cy="${f1(p[1] + 4)}" rx="${f1(9 + r() * 4)}" ry="${f1(6 + r() * 3)}" fill="none" stroke="${RUST2}" stroke-width="3" opacity="0.35"/>`);
}
// an iron plate lying on a face F: the plate's own outline in face coords, raised by a small depth toward the light's
// far side, with its rivets
function plate(f, F, uv, { rivets = [], dv = [5, -4], lum = 0.62, m = IRON } = {}) {
  const pts = uv.map(([u, v]) => F(u, v)); slabR(f, pts, dv, m, { frontLum: lum });
  for (const [u, v] of rivets) SO.rivet(f, F(u, v), 8.5, m);
  return pts;
}
// pitch: a black, glossy bead along a seam (points), thick and uneven, with runs dripping straight down from it
function pitchAlong(f, pts, { w = 20, drips = 8, maxLen = 110, r = f.r, broken = false } = {}) {
  const top = [], bot = [];
  pts.forEach((p, i) => { const k = w * (0.6 + r() * 0.7) * (broken && r() < 0.3 ? 0.35 : 1); top.push(add(p, [0, -k * 0.45])); bot.push(add(p, [0, k * 0.55])); });
  const outline = [...top, ...bot.reverse()];
  fillP(f, outline, PITCH, 1, SO.w(2.4), true);
  ln(f, top.map(p => add(p, [0, 5])), SO.w(3), '#6a5a4c', 0.55, false);   // its gloss, toward the light
  const dropAt = [];
  for (let i = 0; i < drips; i++) { const t = 0.04 + r() * 0.92, j = Math.floor(t * (pts.length - 1)), p = lerp(pts[j], pts[Math.min(pts.length - 1, j + 1)], t * (pts.length - 1) - j);
    const l = 24 + r() * maxLen, dw = 8 + r() * 10, b = add(p, [0, w * 0.4]);
    if (broken && r() < 0.5) continue;
    const run = [[b[0] - dw / 2, b[1] - 4], [b[0] + dw / 2, b[1] - 4], [b[0] + dw * 0.32, b[1] + l * 0.7], [b[0] + dw * 0.55, b[1] + l], [b[0], b[1] + l + dw * 0.75], [b[0] - dw * 0.55, b[1] + l], [b[0] - dw * 0.3, b[1] + l * 0.7]];
    fillP(f, run, PITCH, 1, SO.w(2), true);
    ln(f, [[b[0] - dw * 0.15, b[1] + 6], [b[0] - dw * 0.12, b[1] + l * 0.8]], SO.w(2.2), '#7a6a5a', 0.5);
    f.raw(`<circle cx="${f1(b[0] - dw * 0.18)}" cy="${f1(b[1] + l + dw * 0.1)}" r="${f1(dw * 0.16)}" fill="#a89888" opacity="0.7"/>`); dropAt.push(b); }
  if (broken) for (let i = 0; i < 9; i++) { const p = pts[Math.floor(r() * pts.length)], s = 6 + r() * 9;   // chips cracked off the bead
    fillP(f, [add(p, [-s, -s * 0.3]), add(p, [s * 0.7, -s * 0.6]), add(p, [s, s * 0.4]), add(p, [-s * 0.4, s * 0.6])], '#5a4632', 0.9, SO.w(1.6)); }
  return dropAt;
}
// a stone: an irregular, slightly flattened lump with a lit top face, a hatched shadow side and a crack or two
function stone(f, c, rad, { r = f.r, col, flat = 0.62, shadow = true } = {}) {
  // fallen masonry and rock: an angular lump (straight broken faces meeting at corners), not a pebble
  const n = 6 + Math.floor(r() * 3), pts = [], c0 = col || STONE[Math.floor(r() * STONE.length)];
  const a0 = r() * Math.PI; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.5, k = rad * (0.72 + r() * 0.38); pts.push([c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k * flat]); }
  if (shadow) f.raw(`<ellipse cx="${f1(c[0] + rad * 0.15)}" cy="${f1(c[1] + rad * flat * 0.85)}" rx="${f1(rad * 1.15)}" ry="${f1(rad * 0.26)}" fill="#000" opacity="0.5"/>`);
  const m = SO.mat(c0, 'matte', { lit: mix(c0, '#e8dcc8', 0.45) });
  const d = pd(pts), D = SO.defs(f);
  f.raw(`<g ${SO.clipTo(f, d)}><path d="${d}" fill="${m.mid}"/>`);
  // the lit top face: the upper part of the lump, cut off by a broken edge across it
  const cut = c[1] - rad * flat * (0.05 + r() * 0.2);
  f.raw(`<path d="${pd([[c[0] - rad * 1.5, c[1] - rad * 1.5], [c[0] + rad * 1.5, c[1] - rad * 1.5], [c[0] + rad * 1.5, cut - rad * 0.25], [c[0] - rad * 1.5, cut + rad * 0.12]])}" fill="${m.lit}" opacity="0.8"/>`);
  ln(f, [[c[0] - rad * 1.5, cut + rad * 0.12], [c[0] + rad * 1.5, cut - rad * 0.25]], SO.w(2.2), INK, 0.55);
  f.raw(`<path d="${pd([add(c, [-rad * 0.2, rad * flat * 0.1]), add(c, [rad * 1.4, -rad * 0.6]), add(c, [rad * 1.4, rad * 1.4]), add(c, [-rad * 1.4, rad * 1.4])])}" fill="${m.sh}" opacity="0.7"/>`);
  f.raw(`<path d="${pd([add(c, [0, rad * flat * 0.2]), add(c, [rad * 1.4, -rad * 0.2]), add(c, [rad * 1.4, rad * 1.4]), add(c, [-rad * 0.6, rad * 1.4])])}" fill="${D.hatch}" opacity="0.4"/>`);
  for (let k = 0; k < 2; k++) { const a = add(c, [(r() - 0.5) * rad, (r() - 0.7) * rad * flat]); ln(f, [a, add(a, [rad * (0.2 + r() * 0.3), rad * 0.18]), add(a, [rad * (0.3 + r() * 0.3), rad * 0.4])], SO.w(1.8), INK, 0.6); }
  f.raw(`</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(SO.INKM)}" stroke-linejoin="round"/>`);
  return pts;
}
// grit and soil: a low lumpy heap along the floor from x0 to x1 at y, height h
function grit(f, x0, x1, y, h, r = f.r) {
  // a low mound of soil and mortar dust: a lumpy crest (many small humps) over a soft, curved foot, fading at both ends
  const crest = [], n = 22; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, env = Math.pow(Math.sin(Math.PI * t), 0.8), hh = h * env * (0.7 + r() * 0.45); crest.push([x, y - hh]); }
  const foot = []; for (let i = n; i >= 0; i--) { const t = i / n, x = x0 + (x1 - x0) * t; foot.push([x, y + 10 + Math.sin(Math.PI * t) * h * 0.25]); }
  fillP(f, [...crest, ...foot], '#221a12', 1, 0, true);
  f.raw(`<path d="${sm(crest, false)}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKM))}" stroke-linecap="round"/>`);
  ln(f, crest.slice(2, -2).map(p => add(p, [2, 7])), SO.w(3.5), '#5a4c3c', 0.6, false);
  for (let i = 0; i < 26; i++) { const x = x0 + r() * (x1 - x0), yy = y - r() * h * 0.6, s = 3 + r() * 6; f.raw(`<ellipse cx="${f1(x)}" cy="${f1(yy)}" rx="${f1(s)}" ry="${f1(s * 0.6)}" fill="${r() < 0.5 ? '#100c08' : '#6a5e50'}" opacity="0.7"/>`); }
}

// grime: years of damp and dirt over the faces: a mottled dark stain, heavier toward each face's foot (where splash and
// soil reach), clipped to the face so it never spills past the box
function grime(f, faces, op = 0.42) {
  const id = 'gm' + f.o.seed, gid = 'gg' + f.o.seed;
  f.defs.push(`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="4" seed="${f.o.seed}"/><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.035  0 0 0 0 0.02  0 0 0 2.6 -1.1"/></filter>`);
  f.defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#0a0604" stop-opacity="0"/><stop offset="1" stop-color="#0a0604" stop-opacity="0.55"/></linearGradient>`);
  for (const pts of faces) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    clip(f, pts, () => f.raw(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" filter="url(#${id})" opacity="${op}"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${gid})"/>`)); }
}
// splits in the boards: a dark crack with a lit lip on its upper side, along the grain from an end
function cracks(f, F, list) { for (const [u0, v, len] of list) { const pts = Array.from({ length: 7 }, (_, i) => F(u0 + len * i / 6, v + Math.sin(i * 1.7) * 0.006));
  ln(f, pts, SO.w(4), '#0a0604', 0.9, false); ln(f, pts.map(p => add(p, [0, -4])), SO.w(1.6), '#a8865a', 0.45, false); } }

// ---------- the box's parts ----------
function bodyShell(f) {
  slabR(f, quad(BF, 0, 0, 1, 1), DV, OAK, { frontLum: 0.6 });
  clip(f, quad(BF, 0, 0, 1, 1), () => boards(f, BF, { seams: [0.34, 0.68], n: 34, knots: 2 }));
  clip(f, quad(BS, 0, 0, 1, 1), () => boards(f, BS, { seams: [0.34, 0.68], n: 18, knots: 1, lite: '#6a5038' }));
  nicks(f, BF(0, 0), BF(1, 0), 7); nicks(f, BF(1, 0), BF(1, 1), 5); nicks(f, BF(0, 1), BF(1, 1), 4);
}
// the iron on the body: two straps down the front that turn under the foot, corner pieces wrapping onto the side, a
// band round the side, the side's drop handle
function bodyIron(f, { torn = false } = {}) {
  for (const u of [0.17, 0.83]) plate(f, BF, [[u - 0.032, 0], [u + 0.032, 0], [u + 0.032, 1], [u - 0.032, 1]], { rivets: [0.08, 0.3, 0.5, 0.72, 0.92].map(v => [u, v]) });
  // the front corners: angle irons over the edge, their front leaf on BF and their side leaf on BS
  for (const v0 of [0, 1]) {
    const vv = v0 ? [0.82, 1] : [0, 0.18];
    plate(f, BF, [[0, vv[0]], [0.07, vv[0]], [0.07, vv[1]], [0, vv[1]]], { rivets: [[0.035, (vv[0] + vv[1]) / 2]] });
    plate(f, BF, [[0.93, vv[0]], [1, vv[0]], [1, vv[1]], [0.93, vv[1]]], { rivets: [[0.965, (vv[0] + vv[1]) / 2]] });
    plate(f, BS, [[0, vv[0]], [0.24, vv[0]], [0.24, vv[1]], [0, vv[1]]], { rivets: [[0.12, (vv[0] + vv[1]) / 2]], lum: 0.36, dv: [3, -3] });
  }
  plate(f, BS, [[0.24, 0.46], [1, 0.46], [1, 0.56], [0.24, 0.56]], { rivets: [[0.45, 0.51], [0.75, 0.51]], lum: 0.36, dv: [3, -3] });
  // the drop handle on the side: a ring hanging from a staple, against the side face
  // a bail handle on the side: two lugs on the side face, the bail hanging between them under its own weight
  const sideIron = SO.mat('#262628', 'metal', { lit: '#4c4c4c', shade: '#0a0a0c', spec: null }), lugA = BS(0.36, 0.26), lugB = BS(0.86, 0.26);
  for (const l of [lugA, lugB]) { plate(f, BS, [[(l === lugA ? 0.36 : 0.86) - 0.05, 0.2], [(l === lugA ? 0.36 : 0.86) + 0.05, 0.2], [(l === lugA ? 0.36 : 0.86) + 0.05, 0.32], [(l === lugA ? 0.36 : 0.86) - 0.05, 0.32]], { rivets: [], lum: 0.3, dv: [3, -3], m: sideIron }); }
  const bail = [lugA, add(lerp(lugA, lugB, 0.15), [0, 70]), add(lerp(lugA, lugB, 0.85), [0, 70]), lugB];
  f.raw(`<path d="${sm(bail.map(p => add(p, [8, 12])), false)}" fill="none" stroke="#000" stroke-width="16" opacity="0.3"/>`);
  SO.tube(f, p => p, bail, 18, sideIron);
  for (const l of [lugA, lugB]) SO.rivet(f, l, 11, sideIron);
  // rust from the rivets and the straps' feet, running down the face
  rustFrom(f, BF(0.17, 0.3), 70); rustFrom(f, BF(0.83, 0.72), 60); rustFrom(f, BF(0.83, 0.08), 50);
  rustFrom(f, BS(0.45, 0.51), 70); rustFrom(f, BF(0.035, 0.09), 50); rustFrom(f, BF(0.965, 0.91), 40);
}
// the lid, shut: its slab, boards on its top and front, straps over it front to back, corner caps
function lidShut(f) {
  slabR(f, quad(LF, 0, 0, 1, 1), DVL, OAK, { frontLum: 0.66 });
  clip(f, quad(LT, 0, 0, 1, 1), () => { boards(f, LT, { seams: [0.33, 0.66], n: 30, knots: 1, lite: '#b08e66' });
    // dust lies on the top: grey drifts thickest at the back, swept where the stones were pulled off it
    const did = 'dust' + f.o.seed; f.defs.push(`<filter id="${did}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.6  0 0 0 0 0.56  0 0 0 2.4 -1.05"/></filter>`);
    const q4 = quad(LT, 0, 0, 1, 1), xs = q4.map(p => p[0]), ys = q4.map(p => p[1]);
    f.raw(`<rect x="${f1(Math.min(...xs))}" y="${f1(Math.min(...ys))}" width="${f1(Math.max(...xs) - Math.min(...xs))}" height="${f1(Math.max(...ys) - Math.min(...ys))}" filter="url(#${did})" opacity="0.55"/>`);
    for (let i = 0; i < 70; i++) { const p = LT(f.r(), f.r()); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.5 + f.r() * 3)}" fill="${f.r() < 0.5 ? '#14100c' : '#9a9488'}" opacity="0.6"/>`); }
  });
  clip(f, quad(LF, 0, 0, 1, 1), () => boards(f, LF, { seams: [], n: 10, knots: 0 }));
  for (const u of [0.17, 0.83]) { const uu = (u * BW + OH) / (BW + 2 * OH);
    plate(f, LF, [[uu - 0.031, 0], [uu + 0.031, 0], [uu + 0.031, 1], [uu - 0.031, 1]], { rivets: [[uu, 0.5]] });
    plate(f, LT, [[uu - 0.031, 0], [uu + 0.031, 0], [uu + 0.031, 1], [uu - 0.031, 1]], { rivets: [[uu, 0.25], [uu, 0.6], [uu, 0.92]], lum: 0.86, dv: [3, -6] }); }
  plate(f, LS, [[0, 0], [0.2, 0], [0.2, 1], [0, 1]], { rivets: [[0.1, 0.5]], lum: 0.36, dv: [3, -3] });
  plate(f, LF, [[0, 0], [0.06, 0], [0.06, 1], [0, 1]], { rivets: [[0.03, 0.5]] });
  plate(f, LF, [[0.94, 0], [1, 0], [1, 1], [0.94, 1]], { rivets: [[0.97, 0.5]] });
  nicks(f, LF(0, 0), LF(1, 0), 8); nicks(f, LT(0, 0), LT(0, 1), 4);
  rustFrom(f, LF((0.83 * BW + OH) / (BW + 2 * OH), 0.5), 40);
}
// stones resting on the shut lid, each on a point of the lid's top face, with its contact shadow on that face
function lidStones(f) { for (const [u, v, s] of [[0.12, 0.55, 46], [0.24, 0.78, 34], [0.7, 0.86, 40]]) stone(f, LT(u, v), s); }
// the hasp: a hinged iron strap from the lid front down over the seam, its slot over a staple on the body, the padlock
// through the staple. torn: ripped out of the lid (the pry), hanging from the padlock, its top end bent and its nails out
function hasp(f, { torn = false } = {}) {
  const sU = 0.5, staple = BF(sU, 0.12);
  const lock = (top) => {
    // shackle through the staple, the lock body hanging below it
    const sh = [add(top, [-26, 6]), add(top, [-30, -36]), add(top, [0, -58]), add(top, [30, -36]), add(top, [26, 6])];
    SO.tube(f, p => p, sh, 14, IRON);
    const b = [add(top, [-58, 0]), add(top, [58, 0]), add(top, [64, 110]), add(top, [0, 136]), add(top, [-64, 110])];
    slabR(f, b, [8, -6], IRON, { frontLum: 0.58, smooth: true });
    f.raw(`<path d="${pd([add(top, [-8, 46]), add(top, [8, 46]), add(top, [5, 76]), add(top, [-5, 76])])}" fill="#050403"/><circle cx="${f1(top[0])}" cy="${f1(top[1] + 46)}" r="11" fill="#050403"/>`);
    for (let k = 0; k < 3; k++) SO.rivet(f, add(top, [-40 + k * 40, 14]), 6, IRON);
    rustFrom(f, add(top, [26, 112]), 34);
    ln(f, [add(top, [-54, 10]), add(top, [54, 10])], SO.w(2.4), '#9a9a96', 0.5);
    return b;
  };
  // the padlock forced: its shackle sprung, the left leg pulled clean out of the body and swung up and out; the body
  // hangs by its right leg alone, so it has dropped on that side (its left side down); the keyhole plate bent and scored
  // where the bar bit
  const lockBroken = (top) => {
    const H = add(top, [26, 6]);           // the right leg's hole: the body hangs from here
    const rot = (p, a, c) => { const d = sub(p, c), ca = Math.cos(a), sa = Math.sin(a); return add(c, [d[0] * ca - d[1] * sa, d[0] * sa + d[1] * ca]); };
    const B = p => rot(add(top, p), -0.55, H);
    // the shackle: up from the hole, over the staple, and its free leg sprung out to the left, clear of the body
    const sh = [H, add(top, [30, -36]), add(top, [0, -58]), add(top, [-30, -40]), add(top, [-50, -22]), add(top, [-66, -4])];
    SO.tube(f, p => p, sh, 14, IRON);
    const b = [[-58, 0], [58, 0], [64, 110], [0, 136], [-64, 110]].map(B);
    slabR(f, b, [8, -6], IRON, { frontLum: 0.58, smooth: true });
    SO.tube(f, p => p, [add(top, [27, -16]), H], 14, IRON, { straight: true });   // the leg going into its hole, over the body's edge
    const hole = B([-26, 4]); f.raw(`<ellipse cx="${f1(hole[0])}" cy="${f1(hole[1])}" rx="9" ry="5" fill="#050403" transform="rotate(${f1(-0.55 * 57.3)} ${f1(hole[0])} ${f1(hole[1])})"/>`);
    f.raw(`<path d="${pd([[-8, 46], [8, 46], [5, 76], [-5, 76]].map(B))}" fill="#050403"/>`); { const k = B([0, 46]); f.raw(`<circle cx="${f1(k[0])}" cy="${f1(k[1])}" r="11" fill="#050403"/>`); }
    fillP(f, [[-22, 32], [20, 30], [26, 40], [-18, 44]].map(B), '#5a5a5c', 1, SO.w(1.8));
    for (const [a0, a1] of [[[-30, 60], [-4, 52]], [[10, 82], [34, 70]], [[-20, 90], [6, 96]]]) ln(f, [B(a0), B(a1)], SO.w(2), '#b8b8b0', 0.8);
    for (let k = 0; k < 3; k++) SO.rivet(f, B([-40 + k * 40, 14]), 6, IRON);
    rustFrom(f, B([26, 112]), 30);
    return b;
  };
  if (!torn) {
    // the hinge knuckle on the lid, the plate hanging from it over the seam, the staple through its slot
    const k = LF(0.5, 0.36);
    SO.tube(f, p => p, [add(k, [-46, 0]), add(k, [46, 0])], 26, IRON, { straight: true });
    for (const x of [-60, 60]) SO.rivet(f, add(k, [x, 0]), 9, IRON);
    const P = [add(k, [-40, 0]), add(k, [40, 0]), add(staple, [44, 48]), add(staple, [0, 70]), add(staple, [-44, 48])];
    slabR(f, P, [5, -4], IRON, { frontLum: 0.6 });
    f.raw(`<path d="${pd([add(staple, [-14, -26]), add(staple, [14, -26]), add(staple, [14, 26]), add(staple, [-14, 26])])}" fill="#050403"/>`);
    SO.tube(f, p => p, [add(staple, [-10, 18]), add(staple, [-10, -22]), add(staple, [10, -22]), add(staple, [10, 18])], 10, IRON);
    rustFrom(f, add(k, [0, 20]), 50);
    lock(add(staple, [0, 40]));
  } else {
    // the staple holds; the hasp hangs from it by its slot, swung out of line, its torn top end bent forward and the
    // two nails it was fixed by still in its holes, splinters of the lid's wood caught on them
    SO.tube(f, p => p, [add(staple, [-10, 18]), add(staple, [-10, -22]), add(staple, [10, -22]), add(staple, [10, 18])], 10, IRON);
    // torn free at its top, the plate has swung down on the staple and hangs below it, a little to the left, behind
    // the padlock (its slot end up at the staple, its torn end down)
    const a = Math.PI - 0.3, ca = Math.cos(a), sa = Math.sin(a), R = p => add(staple, [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]);
    const P = [[-40, -140], [40, -140], [44, 48], [0, 70], [-44, 48]].map(R);
    slabR(f, P, [5, -4], IRON, { frontLum: 0.52 });
    f.raw(`<path d="${pd([[-14, -26], [14, -26], [14, 26], [-14, 26]].map(R))}" fill="#050403"/>`);
    for (const x of [-20, 20]) { const n0 = R([x, -120]), n1 = add(n0, [x * 0.4, 40]); ln(f, [n0, n1], 9, INK); ln(f, [n0, n1], 5, '#6a6a6a'); fillP(f, [add(n1, [-5, -12]), add(n1, [7, -8]), add(n1, [2, 6])], '#8a6c48', 1, SO.w(1.4)); }
    SO.tube(f, p => p, [add(staple, [-10, 18]), add(staple, [-10, -22]), add(staple, [10, -22]), add(staple, [10, 18])], 10, IRON);
    lockBroken(add(staple, [0, 40]));
  }
}
// the inside: the walls' top edges as a lit rim, the dark interior with the far inside walls, the goods within
function insideOpen(f) {
  let HEAP = null;   // the gold heap's crest and coin, for the things that rest on it
  const mouth = [BT(0, 0), BT(1, 0), BT(1, 1), BT(0, 1)];
  const inner = [BT(WALL * 0.8, WALL), BT(1 - WALL * 0.8, WALL), BT(1 - WALL * 0.8, 1 - WALL), BT(WALL * 0.8, 1 - WALL)];
  // the rim (the walls' end grain), lit from above
  SO.face(f, mouth, OAK, { lum: 0.95 });
  ln(f, [BT(0, 0), BT(1, 0)], SO.w(3), '#c8a878', 0.6);
  const D = SO.defs(f);
  clip(f, inner, () => {
    fillP(f, inner, '#0c0806');
    // the back wall's inside, facing us, a little light reaching its upper edge; the left wall's inside in shade
    const bw = [BT(0, 1 - WALL), BT(1, 1 - WALL), add(BT(1, 1 - WALL), [0, BH]), add(BT(0, 1 - WALL), [0, BH])];
    SO.face(f, bw, OAKIN, { lum: 0.5, noInk: true });
    boards(f, (u, v) => lerp(lerp(bw[0], bw[1], u), lerp(bw[3], bw[2], u), v), { seams: [0.34], n: 10, knots: 0, dark: '#0c0806', lite: '#5a4430' });
    const lw = [BT(WALL * 0.8, 0), BT(WALL * 0.8, 1), add(BT(WALL * 0.8, 1), [0, BH]), add(BT(WALL * 0.8, 0), [0, BH])];
    SO.face(f, lw, OAKIN, { lum: 0.18, noInk: true });
    // the goods, packed to about a third down: an oilcloth bundle tied with cord, a small sack, a few dull coins, straw
    const lev = 0.07, G = (u, v) => add(BT(u, v), [0, BH * lev]);
    // the bed everything lies on: packing straw over sacking, filling the box to just under its rim (a surface the
    // goods rest ON, with their shadows in it; nothing hangs in the dark)
    SO.face(f, [G(0, 0), G(1, 0), G(1, 1), G(0, 1)], SO.mat('#5a4a2c', 'matte', { lit: '#8a7444' }), { lum: 0.5, noInk: true });
    for (let i = 0; i < 160; i++) { const p = G(0.02 + f.r() * 0.96, 0.02 + f.r() * 0.96), a = (f.r() - 0.5) * 0.9 + (f.r() < 0.5 ? 0 : Math.PI), l = 18 + f.r() * 34;
      ln(f, [p, add(p, [Math.cos(a) * l, Math.sin(a) * l * 0.3])], SO.w(1.8 + f.r() * 1.2), f.r() < 0.5 ? '#b89c5c' : f.r() < 0.6 ? '#2a2010' : '#7a6438', 0.85); }
    const shadowOn = (c, rx, ry, op = 0.6) => f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#0a0604" opacity="${op}"/>`);
    // a long parcel in waxed oilcloth lying along the box: a rounded log of cloth, its ends folded in, tied with two
    // cords that run round it (each a curve across its width, the far side hidden)
    const bc = G(0.33, 0.5), PL = 250, PR = 62;
    shadowOn(add(bc, [30, PR - 14]), PL + 20, 26);
    const parcel = [add(bc, [-PL, 10]), add(bc, [-PL + 20, -PR + 6]), add(bc, [-PL + 70, -PR - 6]), add(bc, [PL - 70, -PR - 10]), add(bc, [PL - 16, -PR + 4]), add(bc, [PL, 6]), add(bc, [PL - 20, PR - 8]), add(bc, [-PL + 20, PR - 4])];
    SO.face(f, parcel, SO.mat('#4e4a36', 'matte', { lit: '#8a8462' }), { lum: 0.62, smooth: true, ink: SO.INKH });
    ln(f, [add(bc, [-PL + 60, -PR + 8]), add(bc, [PL - 60, -PR + 2])], SO.w(4), '#9a9470', 0.5, false);   // the lit crown of the roll
    for (const x of [-PL + 38, PL - 38]) ln(f, [add(bc, [x, -PR + 14]), add(bc, [x + (x < 0 ? 18 : -18), 0]), add(bc, [x, PR - 14])], SO.w(2), INK, 0.6, false);   // the folded ends
    for (const x of [-120, 110]) { const cord = [add(bc, [x - 6, -PR - 6]), add(bc, [x - 14, -PR * 0.3]), add(bc, [x - 12, PR * 0.4]), add(bc, [x - 2, PR - 4])]; SO.tube(f, p => p, cord, 9, SO.mat('#8a6a3a', 'matte', { lit: '#c8a46a' })); }
    for (let k = 0; k < 5; k++) ln(f, [add(bc, [-200 + k * 90, -PR + 10]), add(bc, [-190 + k * 90 + 14, PR - 14])], SO.w(1.6), '#1a1810', 0.35, false);
    for (let i = 0; i < 18; i++) { const p = add(bc, [-PL + 30 + f.r() * (2 * PL - 60), PR - 18 + f.r() * 10]), a = -0.3 + f.r() * 0.6, l = 16 + f.r() * 20; ln(f, [p, add(p, [Math.cos(a) * l, -Math.abs(Math.sin(a)) * l * 0.6 - 6])], SO.w(2), f.r() < 0.5 ? '#a88e52' : '#6a5630', 0.9); }
    // a rolled deed lying along the parcel's crown (its underside on the cloth, its shadow beside it), tied with red tape
    // whose two short ends hang down its near side
    { const a = add(bc, [-200, -PR - 10]), b = add(bc, [-10, -PR - 16]);
      ln(f, [add(a, [6, 14]), add(b, [6, 14])], 18, '#0a0604', 0.45);
      SO.tube(f, p => p, [a, b], 30, SO.mat('#c8b48a', 'matte', { lit: '#f0e4c4' }), { straight: true });
      for (const e of [a, b]) f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="8" ry="15" fill="#d8c8a0" stroke="${INK}" stroke-width="3"/><path d="M${f1(e[0])} ${f1(e[1] - 8)} q5 4 0 9 q-4 3 -1 -4" fill="none" stroke="#6a5a3a" stroke-width="2"/>`);
      const m = lerp(a, b, 0.55), tape = SO.mat('#9a2418', 'matte', { lit: '#d04a30' });
      SO.tube(f, p => p, [add(m, [-2, -15]), add(m, [1, 0]), add(m, [-1, 15])], 7, tape);
      for (const dx of [-7, 6]) SO.tube(f, p => p, [add(m, [0, 13]), add(m, [dx, 28])], 5, tape, { straight: true }); }
    // a heap of gold coins filling the right of the box: banked up against the right wall, sloping down to the straw by
    // the parcel. It lies INSIDE the box: drawn within the inside's clip, so the front wall hides its foot and the right
    // wall cuts it off, and only its top shows over the rim. Built from coins, back to front (each nearer coin over the
    // ones behind it), lit from the upper left like the rest; nothing drawn as a flat yellow shape.
    { const x0 = G(0.44, 0.6)[0], x1 = BT(1, 0.6)[0] + 60, yb = G(0.5, 0.6)[1] + 10, HT = 86, R0 = rng(91);
      const crest = []; for (let i = 0; i <= 28; i++) { const t = i / 28, tt = t < 0.62 ? t / 0.62 : 1 - (t - 0.62) / 0.38 * 0.55, h = HT * Math.pow(Math.sin(tt * Math.PI / 2), 0.75) + (R0() - 0.5) * 7; crest.push([x0 + (x1 - x0) * t, yb - Math.max(0, h)]); }
      const heap = [...crest, [x1, 1000], [x0, 1000]];
      const yAt = x => { for (let i = 0; i < crest.length - 1; i++) if (x >= crest[i][0] && x <= crest[i + 1][0]) { const k = (x - crest[i][0]) / (crest[i + 1][0] - crest[i][0]); return crest[i][1] + (crest[i + 1][1] - crest[i][1]) * k; } return yb; };
      // the heap's body: deep gold in its hollows, its shadow on the straw at its foot
      f.raw(`<ellipse cx="${f1(x0 + 40)}" cy="${f1(yb + 4)}" rx="70" ry="16" fill="#0a0604" opacity="0.55"/>`);
      fillP(f, heap, '#5a3c0e', 1, SO.w(SO.INKM), true);
      const coins = [];
      for (let y = yb - HT - 10; y < 960; y += 9) for (let x = x0 + 6; x < x1; x += 20) {
        const cx = x + (R0() - 0.5) * 16 + ((Math.round(y / 9) % 2) ? 10 : 0), cy = y + (R0() - 0.5) * 6, top = yAt(cx);
        if (cy < top + 4) continue;   // only on the heap: its own top edge carries the highest coins
        coins.push([cx, cy, 11 + R0() * 5, R0() < 0.16 ? (R0() - 0.5) * 110 : (R0() - 0.5) * 14]);
      }
      for (let i = 0; i < 14; i++) { const cx = x0 + 30 + R0() * (x1 - x0 - 60); coins.push([cx, yAt(cx) + 2, 12 + R0() * 3, (R0() - 0.5) * 70]); }   // a few on edge along the crest
      coins.sort((a, b) => a[1] - b[1]);
      const GOLD = ['#8a6418', '#a8801e', '#c49a2a'], LIT = '#f0d070', DEEP = '#4a300a';
      const drawCoin = (cx, cy, rx, tilt) => {
        const across = (cx - x0) / (x1 - x0), depth = Math.min(1, (cy - (yb - HT)) / 140), lum = Math.max(0, Math.min(2, Math.round((1 - across * 0.7) * 2 - depth * 0.8 + (R0() - 0.5) * 0.8)));
        const ry = rx * 0.42, base = GOLD[lum];
        f.raw(`<g transform="rotate(${f1(tilt)} ${f1(cx)} ${f1(cy)})"><ellipse cx="${f1(cx + 2)}" cy="${f1(cy + 3)}" rx="${f1(rx + 2)}" ry="${f1(ry + 2.4)}" fill="${INK}"/><ellipse cx="${f1(cx)}" cy="${f1(cy + 2)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${DEEP}"/><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${base}"/><ellipse cx="${f1(cx - rx * 0.2)}" cy="${f1(cy - ry * 0.25)}" rx="${f1(rx * 0.55)}" ry="${f1(ry * 0.45)}" fill="${lum === 2 ? LIT : mix(base, LIT, 0.4)}" opacity="0.9"/><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * 0.72)}" ry="${f1(ry * 0.68)}" fill="none" stroke="${DEEP}" stroke-width="1.4" opacity="0.6"/></g>`);
      };
      for (const [cx, cy, rx, tilt] of coins) drawCoin(cx, cy, rx, tilt);
      HEAP = { yAt, x0, x1, X: t => x0 + (x1 - x0) * t, drawCoin, R0 };
      // things lying on the heap, each set on the heap's surface at its own x (yAt), nothing in the air:
      // a string of pearls draped over the left slope, following the crest down it
      { const pts = []; for (let x = HEAP.X(0.1); x < HEAP.X(0.36); x += 13) pts.push([x, yAt(x) + 12 + Math.sin((x - x0) / 40) * 5]);
        f.raw(`<path d="${sm(pts, false)}" fill="none" stroke="#2a2418" stroke-width="3" opacity="0.7"/>`);
        for (const p of pts) f.raw(`<circle cx="${f1(p[0] + 2)}" cy="${f1(p[1] + 3)}" r="8.5" fill="${INK}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="7" fill="#d8d0c0"/><circle cx="${f1(p[0] + 1.5)}" cy="${f1(p[1] + 1.5)}" r="4.5" fill="#a89e8a"/><circle cx="${f1(p[0] - 2.2)}" cy="${f1(p[1] - 2.2)}" r="2.2" fill="#fffaf0"/>`); }
      // cut stones lying in the coins: a ruby, an emerald, a sapphire, an amethyst; each a faceted gem with its table lit
      for (const [t, dy, col, r] of [[0.27, 22, '#a01e1e', 17], [0.6, 30, '#1e7a3a', 15], [0.68, 14, '#1e3e9a', 13], [0.9, 26, '#6a2a8a', 14]]) {
        const c = [HEAP.X(t), yAt(HEAP.X(t)) + dy], o = [[-1, 0], [-0.6, -0.55], [0.6, -0.55], [1, 0], [0.6, 0.5], [-0.6, 0.5]].map(([a, b]) => [c[0] + a * r, c[1] + b * r * 0.8]);
        f.raw(`<ellipse cx="${f1(c[0] + 3)}" cy="${f1(c[1] + r * 0.5)}" rx="${f1(r * 1.1)}" ry="${f1(r * 0.3)}" fill="#0a0604" opacity="0.55"/>`);
        fillP(f, o, mix(col, '#000', 0.25), 1, SO.w(2.6));
        fillP(f, [[-0.5, -0.3], [0.5, -0.3], [0.35, 0.2], [-0.35, 0.2]].map(([a, b]) => [c[0] + a * r, c[1] + b * r * 0.8]), mix(col, '#fff', 0.25));
        fillP(f, [o[0], o[1], [c[0] - 0.5 * r, c[1] - 0.3 * r * 0.8], [c[0] - 0.35 * r, c[1] + 0.2 * r * 0.8], o[5]], mix(col, '#fff', 0.45), 0.8);
        f.raw(`<circle cx="${f1(c[0] - r * 0.25)}" cy="${f1(c[1] - r * 0.25)}" r="${f1(r * 0.16)}" fill="#fff"/>`); }
      // the brightest coins near the top catch the lantern: a few hard glints
      for (let i = 0; i < 9; i++) { const cx = x0 + 40 + R0() * (x1 - x0) * 0.6, cy = yAt(cx) + 6 + R0() * 22; f.raw(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(5 + R0() * 4)}" ry="2.2" fill="#fff4c8" opacity="0.9"/>`); }
    }
    // the shadow the front wall throws into the box, and the light falling in from the upper left on the far wall
    fillP(f, [BT(0, WALL), BT(1, WALL), BT(1, 0.42), BT(0, 0.3)], '#000', 0.55);
    f.raw(`<path d="${pd(inner)}" fill="${D.hatch}" opacity="0.3"/>`);
  });
  f.raw(`<path d="${pd(inner)}" fill="none" stroke="${INK}" stroke-width="${f1(SO.w(SO.INKM))}" stroke-linejoin="round"/>`);
  // things standing up out of the heap, taller than the box's sides. Only the front wall and the side walls hide what
  // is in the box; the back wall is behind it, so these rise above the back rim. Their clip is open upward: bounded
  // below by the front wall's inner top edge and at the sides by the inside faces of the side walls carried up.
  if (HEAP) { const { yAt, X, drawCoin, R0 } = HEAP;
    const A = BT(WALL * 0.8, WALL), B = BT(1 - WALL * 0.8, WALL), C = BT(1 - WALL * 0.8, 1 - WALL), D0 = BT(WALL * 0.8, 1 - WALL);
    clip(f, [A, B, C, [C[0], 0], [D0[0], 0], D0], () => {
      // a silver goblet, its foot sunk in the coins and leaning a little, a red stone in its bowl's band
      { const t = 0.44, base = [X(t), yAt(X(t)) + 24], tilt = -9, sil = SO.mat('#8a8c88', 'metal', { lit: '#e4e4dc' });
        f.raw(`<g transform="rotate(${tilt} ${f1(base[0])} ${f1(base[1])})">`);
        const P = (x, y) => [base[0] + x, base[1] + y];
        f.raw(`<ellipse cx="${f1(base[0])}" cy="${f1(base[1])}" rx="34" ry="10" fill="${sil.mid}" stroke="${INK}" stroke-width="4"/>`);
        SO.face(f, [P(-12, -2), P(-8, -30), P(-12, -50), P(12, -50), P(8, -30), P(12, -2)], sil, { lum: 0.7 });
        f.raw(`<ellipse cx="${f1(base[0])}" cy="${f1(base[1] - 34)}" rx="17" ry="7" fill="${sil.lit}" stroke="${INK}" stroke-width="3"/>`);
        SO.face(f, [P(-40, -118), P(-36, -86), P(-18, -58), P(0, -50), P(18, -58), P(36, -86), P(40, -118)], sil, { lum: 0.72, smooth: true });
        f.raw(`<path d="M${f1(base[0] - 34)} ${f1(base[1] - 92)} Q${f1(base[0])} ${f1(base[1] - 78)} ${f1(base[0] + 34)} ${f1(base[1] - 92)}" fill="none" stroke="${INK}" stroke-width="3"/>`);
        f.raw(`<circle cx="${f1(base[0] - 4)}" cy="${f1(base[1] - 84)}" r="8" fill="#a01e1e" stroke="${INK}" stroke-width="2.5"/><circle cx="${f1(base[0] - 6)}" cy="${f1(base[1] - 86)}" r="2.5" fill="#fff"/>`);
        f.raw(`<ellipse cx="${f1(base[0])}" cy="${f1(base[1] - 118)}" rx="40" ry="12" fill="${sil.lit}" stroke="${INK}" stroke-width="4.5"/><ellipse cx="${f1(base[0] + 2)}" cy="${f1(base[1] - 117)}" rx="33" ry="8.5" fill="#1a1612"/>`);
        ln(f, [P(-30, -108), P(-24, -84)], 5, '#fffaf0', 0.7);
        f.raw('</g>');
        // coins heaped back over its foot (the ones in front of it)
        for (let i = 0; i < 9; i++) drawCoin(base[0] - 44 + i * 11 + (R0() - 0.5) * 6, base[1] + 4 + (R0() - 0.5) * 6 + Math.abs(i - 4) * 1.5, 12 + R0() * 3, (R0() - 0.5) * 20); }
      // a sword thrust down into the heap, its hilt standing out of it leaning back: a short length of blade, the guard,
      // the leather grip wound with wire, the pommel
      { const t = 0.8, E = [X(t), yAt(X(t)) + 14], a = 22 * Math.PI / 180, d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
        const at = k => add(E, mul(d, k)), steel = SO.mat('#7a7c80', 'metal', { lit: '#d0d2d0' });
        slabR(f, [add(at(0), mul(n, -11)), add(at(0), mul(n, 11)), add(at(44), mul(n, 13)), add(at(44), mul(n, -13))], [3, -3], steel, { frontLum: 0.7 });
        ln(f, [at(2), at(42)], 2.5, '#3a3c40', 0.8);   // the fuller
        SO.tube(f, p => p, [add(at(48), mul(n, -62)), add(at(50), mul(n, 0)), add(at(48), mul(n, 62))], 16, IRON);
        SO.tube(f, p => p, [at(56), at(126)], 20, SO.mat('#4a2e1a', 'matte', { lit: '#8a5e3a' }), { straight: true });
        for (let k = 0; k < 7; k++) { const q = at(62 + k * 9); ln(f, [add(q, mul(n, -10)), add(add(q, mul(n, 10)), mul(d, 4))], 2.2, '#b8a878', 0.85); }
        const pm = at(138); f.raw(`<circle cx="${f1(pm[0])}" cy="${f1(pm[1])}" r="16" fill="${IRON.mid}" stroke="${INK}" stroke-width="4"/><circle cx="${f1(pm[0] - 5)}" cy="${f1(pm[1] - 5)}" r="5" fill="${IRON.lit}"/>`);
        for (let i = 0; i < 6; i++) drawCoin(E[0] - 28 + i * 11 + (R0() - 0.5) * 6, E[1] + 6 + (R0() - 0.5) * 4, 12 + R0() * 3, (R0() - 0.5) * 20); }
    });
  }
  return mouth;
}
// the lid thrown back: its inside face toward us (clean dark boards, the straps' clenched nail ends, the pitch torn
// along its front edge, splintered where the hasp was ripped out), its thickness showing past it
function lidOpen(f) {
  slabR(f, quad(IN, 0, 0, 1, 1), DVT, OAKIN, { frontLum: 0.5 });
  clip(f, quad(IN, 0, 0, 1, 1), () => {
    boards(f, IN, { seams: [0.34, 0.67], along: 'u', n: 26, knots: 1, dark: '#120c08', lite: '#6a5038' });
    // two battens across the inside, nailed; the straps' nail ends clenched over on them
    // battens across the inside: raised boards, their top edges catching the light, a nail at each end and middle
    for (const v of [0.22, 0.78]) { plate(f, IN, [[0.05, v - 0.05], [0.95, v - 0.05], [0.95, v + 0.05], [0.05, v + 0.05]], { m: OAK, lum: 0.8, rivets: [[0.09, v], [0.5, v], [0.91, v]], dv: [6, -14] });
      ln(f, [IN(0.06, v - 0.05), IN(0.94, v - 0.05)], SO.w(2.4), '#b8946a', 0.6); }
    for (const u of [0.17, 0.83]) for (const v of [0.22, 0.78]) { const p = IN((u * BW + OH) / (BW + 2 * OH), v); ln(f, [add(p, [-8, 0]), add(p, [10, 6])], 7, INK); ln(f, [add(p, [-8, 0]), add(p, [10, 6])], 3.5, '#7a7470'); }
    // the shadow the lid's own top edge throws down its face, and where the box's back edge shades the hinge
    fillP(f, quad(IN, 0, 0, 1, 0.1), '#000', 0.4);
  });
  // the lid's front edge, now its top: the hasp's two nail holes torn out in a splintered bite of raw wood
  const bite = IN(0.5, 1), b0 = add(bite, [-70, 0]), b1 = add(bite, [70, 0]);
  // the torn notch: the lid's edge bitten down into, its fibres showing a duller raw wood in the notch's shade, a few
  // splinters standing out of the edge where they tore
  const c0 = add(b0, [20, 0]), c1 = add(b1, [-20, 0]);
  fillP(f, [c0, add(c0, [10, 18]), add(bite, [-18, 14]), add(bite, [2, 24]), add(bite, [22, 12]), add(c1, [-8, 16]), c1, add(c1, [DVT[0] * 0.6, DVT[1] * 0.6]), add(c0, [DVT[0] * 0.6, DVT[1] * 0.6])], '#4a3622', 1, SO.w(SO.INKM));
  for (let k = 0; k < 5; k++) ln(f, [lerp(c0, c1, 0.12 + k * 0.18), add(lerp(c0, c1, 0.12 + k * 0.18), [1, 14])], SO.w(1.4), '#1a120a', 0.6);
  // the pitch that sealed the seam, torn off the lid's edge in a ragged strip
  const edge = Array.from({ length: 14 }, (_, i) => IN(0.02 + i * 0.075, 1)).filter(p => Math.abs(p[0] - bite[0]) > 90);
  for (const half of [edge.filter(p => p[0] < bite[0]), edge.filter(p => p[0] > bite[0])]) if (half.length > 1) pitchAlong(f, half.map(p => add(p, [0, 10])), { w: 12, drips: 0 });
  // the strap ends wrapped over the lid's edge onto its inside, rusted
  for (const u of [0.17, 0.83]) { const uu = (u * BW + OH) / (BW + 2 * OH); plate(f, IN, [[uu - 0.031, 0.9], [uu + 0.031, 0.9], [uu + 0.031, 1], [uu - 0.031, 1]], { rivets: [[uu, 0.95]], lum: 0.5 }); rustFrom(f, IN(uu, 0.92), 40); }
  // the two hinges on the hinge line, their pins
  for (const u of [0.22, 0.78]) { const h = lerp(HINGE[0], HINGE[1], u); SO.tube(f, p => p, [add(h, [-40, 0]), add(h, [40, 0])], 22, IRON, { straight: true }); plate(f, IN, [[u - 0.03, 0], [u + 0.03, 0], [u + 0.03, 0.16], [u - 0.03, 0.16]], { rivets: [[u, 0.1]], lum: 0.5 }); }
}

// ---------- the layers ----------
function layerBack() {
  const f = canvas(11);
  // the box's shadow on the floor: under its foot, spreading back and to the right away from the light
  const foot = [add(BF(0, 1), [-30, 14]), add(BF(1, 1), [30, 18]), add(BS(1, 1), [80, 10]), add(BS(1, 1), [120, -40]), add(BF(0, 1), [DV[0], DV[1] - 10])];
  const id = 'shb'; f.defs.push(`<filter id="${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>`);
  f.raw(`<path d="${sm(foot)}" fill="#000" opacity="0.72" filter="url(#${id})"/>`);
  // the fall of loose stones the box was found behind: heaped at the back left and right, some on edge
  grit(f, 380, 960, BF(0, 1)[1] - 120, 90); grit(f, 1700, 2120, BS(1, 1)[1] + 30, 70);
  for (const [x, y, s] of [[430, 1150, 64], [560, 1110, 80], [700, 1080, 58], [520, 1210, 52], [820, 1060, 46], [1820, 1150, 70], [1960, 1180, 58], [2060, 1130, 44], [1900, 1080, 40]]) stone(f, [x, y], s);
  return f;
}
function layerClosed() {
  const f = canvas(23);
  bodyShell(f); cracks(f, BF, [[0.02, 0.52, 0.16], [0.6, 0.18, 0.12]]); bodyIron(f); lidShut(f);
  grime(f, [quad(BF, 0, 0, 1, 1), quad(BS, 0, 0, 1, 1), quad(LF, 0, 0, 1, 1), quad(LS, 0, 0, 1, 1)]);
  lidStones(f); hasp(f);
  // the seam sealed with pitch: along the lid's foot across the front and back along the side, dripping down
  const seamF = Array.from({ length: 22 }, (_, i) => LF(i / 21, 1)), seamS = Array.from({ length: 8 }, (_, i) => LS(i / 7, 1));
  pitchAlong(f, seamF.filter(p => Math.abs(p[0] - BF(0.5, 0)[0]) > 56), { w: 22, drips: 11, maxLen: 120 });
  pitchAlong(f, seamS, { w: 16, drips: 3, maxLen: 70 });
  return f;
}
function layerOpen() {
  const f = canvas(37);
  lidOpen(f); grime(f, [quad(IN, 0, 0, 1, 1)], 0.22); bodyShell(f); cracks(f, BF, [[0.02, 0.52, 0.16], [0.6, 0.18, 0.12]]); insideOpen(f); bodyIron(f, { torn: true });
  grime(f, [quad(BF, 0, 0, 1, 1), quad(BS, 0, 0, 1, 1)]);
  // the pitch on the box's side of the seam, cracked where the lid tore away from it
  const rimF = Array.from({ length: 22 }, (_, i) => BF(i / 21, 0)).filter(p => Math.abs(p[0] - BF(0.5, 0)[0]) > 56);
  pitchAlong(f, rimF.map(p => add(p, [0, 8])), { w: 16, drips: 9, maxLen: 120, broken: true });
  pitchAlong(f, Array.from({ length: 8 }, (_, i) => add(BS(i / 7, 0), [0, 8])), { w: 12, drips: 2, maxLen: 60, broken: true });
  hasp(f, { torn: true });
  return f;
}
function layerFront() {
  const f = canvas(53);
  const y = BF(0, 1)[1];
  grit(f, 470, 900, y + 40, 70); grit(f, 1420, 1900, y + 30, 60);
  for (const [x, yy, s] of [[540, y + 20, 74], [700, y + 44, 62], [830, y + 30, 40], [620, y + 90, 50], [1500, y + 30, 58], [1650, y + 50, 76], [1800, y + 20, 52], [1180, y + 110, 34], [960, y + 120, 26]]) stone(f, [x, yy], s);
  return f;
}
// the pry bar: a bar of square iron, its claw end bent and split, worn bright where it bites; from the frame's lower
// left edge up to the seam left of the hasp (the claw's tip at SEAM)
const SEAM = LF(0.42, 1.02);
function layerBar() {
  const f = canvas(71);
  // the shaft comes in straight from off the frame, bends up through a gooseneck and ends in the flattened claw, whose
  // tip is pushed into the seam
  const tip = SEAM, neck0 = add(tip, [-190, 120]), end = add(neck0, mul([-991, 845], 2.05));
  const bar = SO.mat('#2a2a2c', 'metal', { lit: '#5e5c5a', shade: '#0a0a0c', spec: null });
  SO.tube(f, p => p, [end, lerp(end, neck0, 0.5), neck0], 46, bar, { straight: true });
  const neck = [neck0, add(neck0, [60, -30]), add(tip, [-80, 6]), add(tip, [-36, 2])];
  SO.tube(f, p => p, neck, 42, bar);
  // the claw: a flattened wedge with the nail split in it
  const cl = [add(tip, [-52, -18]), add(tip, [0, -9]), add(tip, [4, 7]), add(tip, [-52, 22])];
  slabR(f, cl, [4, -5], bar, { frontLum: 0.66 });
  ln(f, [add(tip, [-26, 0]), add(tip, [2, -1])], 4, INK);
  ln(f, [add(tip, [-48, -12]), add(tip, [-4, -7])], 3, '#9a9890', 0.6);
  // rust along the shaft
  for (let k = 0; k < 6; k++) { const p = lerp(end, neck0, 0.15 + k * 0.13), a = Math.atan2(neck0[1] - end[1], neck0[0] - end[0]) * 180 / Math.PI; f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(14 + f.r() * 16)}" ry="8" fill="${RUST}" opacity="0.32" transform="rotate(${f1(a)} ${f1(p[0])} ${f1(p[1])})"/>`); }
  return f;
}

const anchors = {
  frame: [W, H],
  seam: SEAM,                                    // where the bar's claw bites
  fulcrum: BF(0.42, 0),                          // the box's top front edge under the claw: the bar turns about it
  mouth: lerp(BT(0.5, 0), BT(0.5, 1), 0.5),      // the middle of the opening, where the goods rise from
  hinge: lerp(HINGE[0], HINGE[1], 0.5),          // the lid's hinge line, middle
  lidTop: LT(0.5, 0.5),                          // middle of the shut lid's top (the box's shake is felt here)
  foot: BF(0.5, 1),                              // middle of the front foot
  bbox_closed: [LF(0, 0)[0] - 10, LT(1, 1)[1] - 10, BS(1, 1)[0] + 10, BF(0, 1)[1] + 20],
  bbox_open: [IN(0, 1)[0] - 10, IN(1, 1)[1] + DVT[1] - 10, BS(1, 1)[0] + 10, BF(0, 1)[1] + 20],
  bar_frame: BAR_VB,                             // the bar layer's own frame (x, y, w, h) in these coordinates
  bar_dir: [-991, 845],                          // along the shaft, from the claw toward the hands (off the frame)
};

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  const layers = { back: layerBack, closed: layerClosed, open: layerOpen, front: layerFront, bar: layerBar };
  for (const [k, fn] of Object.entries(layers)) fs.writeFileSync(path.join(OUT, k + '.svg'), svgOf(fn(), k === 'bar' ? BAR_VB : undefined));
  fs.writeFileSync(path.join(OUT, 'anchors.json'), JSON.stringify(anchors, null, 1));
  // shot each layer with Chromium (transparent), and two proofs on a dark floor: shut with the bar in, and open
  (async () => {
    const { chromium } = require('playwright');
    const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: BAR_VB[2], height: BAR_VB[3] } });
    for (const k of Object.keys(layers)) {
      const [vw, vh] = k === 'bar' ? [BAR_VB[2], BAR_VB[3]] : [W, H];
      await pg.setContent(`<html><body style="margin:0;background:transparent">${fs.readFileSync(path.join(OUT, k + '.svg'))}</body></html>`);
      await pg.screenshot({ path: path.join(OUT, k + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: vw, height: vh } });
      console.log(k);
    }
    await b.close();
  })();
}
module.exports = { anchors, W, H, kit: { SO, E, mix, INK, f1, add, sub, mul, lerp, pd, sm, rng, canvas, svgOf, slabR, ln, fillP, clip, stone, grit, rustFrom, grime, nicks, boards, plate, pitchAlong, IRON, OAK, STONE } };
