// Batch 3 relics: Salamander Ash, Rime-Glass Lens, Cracked Prism, Lodestone, Copper Coil, Lead Ampoule, Twin-Wick
// Candle and Tithe Penny (general relics: plain stuff of the world, worn and used). Built as the batch-1 and batch-2
// examples are: each object made real in 3D (camera space px: x right, y down, z toward the camera), lit by the key
// light (upper left, toward us) and projected; polished metal coloured by what it reflects (K.envCol), natural forms
// shaded smoothly by their real normals or with a lit height field. Every relic is turned off straight-on.
'use strict';
const K = require('./rl_kit');
const { FA, SO, mix, INK, f1, V, envCol, convexHull } = K;
const { def } = FA;

// ---- local helpers (this file only)
// smooth seeded value noise on a plane (0..1) and a few octaves of it
const hash2 = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) >>> 0; h = ((h ^ (h >> 13)) * 1274126177) >>> 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
const sstep = t => t * t * (3 - 2 * t);
const noise2 = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), fx = sstep(x - i), fy = sstep(y - j);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
const fbm = (x, y, s = 1) => noise2(x, y, s) * 0.55 + noise2(x * 2.3, y * 2.3, s + 7) * 0.3 + noise2(x * 5.1, y * 5.1, s + 13) * 0.15;
// a colour from smooth stops [[t, col] ...] (t ascending)
const ramp = (st, t) => { if (t <= st[0][0]) return st[0][1]; for (let k = 0; k < st.length - 1; k++) if (t <= st[k + 1][0]) return mix(st[k][1], st[k + 1][1], (t - st[k][0]) / (st[k + 1][0] - st[k][0])); return st[st.length - 1][1]; };
// a Catmull-Rom polyline through 2D points (k steps per span)
function crPath(pts, k = 6) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, m1 = [(p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2], m2 = [(p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2];
    out.push([0, 1].map(c => (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1[c] + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2[c])); } }
  out.push(pts[pts.length - 1]); return out; }
// offset a centre line (px) sideways by w(t) * k: + to the left of travel
function sideLine(pts, w, k) { const n = pts.length; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, off = w(i / (n - 1)) * k;
  return [p[0] - d[1] / l * off, p[1] + d[0] / l * off]; }); }
// a depth-sorted list of draw items
const scene = () => { const it = []; return { add: (z, draw) => it.push({ z, draw }), flush: () => { it.sort((a, b) => a.z - b.z).forEach(x => x.draw()); it.length = 0; } }; };
// a filled quad list drawn as one solid: an ink underlay (every visible facet filled in ink and stroked wide, so the
// silhouette is inked and no ink nicks a neighbouring fill: F1), then the facets far to near. quads: { p: [[x, y, z]
// px about O] x4, n: normal, col }.
function mesh(f, O, quads, o = {}) {
  const P = p => [O[0] + p[0], O[1] + p[1]], vis = quads.filter(qd => qd.n[2] > (o.cull ?? -0.01)), inkW = SO.w(o.ink || 5.5);
  let g = '', k = '';
  if (!o.noInk) for (const qd of vis) k += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2)}" stroke-linejoin="round"/>`;
  for (const qd of vis.sort((a, b) => a.z - b.z)) { const d = SO.pd(qd.p.map(P)); g += `<path d="${d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; }
  // a soft filter (o.filter) blurs the facets only, inside the silhouette (clipped to the facets' union), never the ink
  if (o.filter) { const id = `rl3mc${f.o.seed}_${(f._rl3mc = (f._rl3mc || 0) + 1)}`; f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${o.filter})">${g}</g></g>`; }
  f.raw(k + g);
}
// a surface of revolution in metres (local: x right, y UP, z toward the camera before the pose), point (s, th) at
// height ys(s, th) and radius rf(s, th); th 0 = +x, PI/2 = toward the camera. W poses a camera-px vector. Returns its
// quads (z for sorting) and pt(s, th) (camera px) / nrm(s, th). The normal is cross(d/dth, d/ds): outward where the
// profile runs UP an outer wall (or down an inner one, or inward over a top); o.flip turns it over (a disc from its
// centre out, seen from above).
function revolve(W, u, rf, ys, NS, NT, col, o = {}) {
  const s0 = o.s0 ?? 0, s1 = o.s1 ?? 1, t0 = o.t0 ?? 0, t1 = o.t1 ?? Math.PI * 2;
  const loc = (s, th) => { const r = rf(s, th); return [r * Math.cos(th) * u, -ys(s, th) * u, r * Math.sin(th) * u]; };
  const pt = (s, th) => W(loc(s, th));
  const nrm = (s, th) => { const e = 1e-3, a = V.sub(loc(Math.min(s1, s + e), th), loc(Math.max(s0, s - e), th)), b = V.sub(loc(s, th + e), loc(s, th - e));
    let n = V.norm(V.cross(b, a)); if (o.flip) n = V.mul(n, -1); return V.norm(W(n)); };
  const quads = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const sa = s0 + (s1 - s0) * i / NS, sb = s0 + (s1 - s0) * (i + 1) / NS, ta = t0 + (t1 - t0) * j / NT, tb = t0 + (t1 - t0) * (j + 1) / NT, sm = (sa + sb) / 2, tm = (ta + tb) / 2;
    const p = [pt(sa, ta), pt(sb, ta), pt(sb, tb), pt(sa, tb)], n = nrm(sm, tm);
    quads.push({ p, n, z: p.reduce((a, b) => a + b[2], 0) / 4 + (o.dz || 0), col: col(n, sm, tm, loc(sm, tm)), s: sm, th: tm }); }
  return { quads, pt, nrm, loc };
}
// a natural form of any outline shaded round by the key light: its silhouette blurred into a height field, lit from
// the upper left (SVG lighting), cut into cel bands from the material's ramp (from the batch-2 file)
function litFill(f, d, m, blur, o = {}) {
  const id = `rl3lf${f.o.seed}_${(f._rl3lf = (f._rl3lf || 0) + 1)}`, cols = o.cols || [m.deep, m.sh, mix(m.sh, m.mid, 0.5), m.mid, mix(m.mid, m.lit, 0.55), m.lit];
  const hx = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).map(Number), C = cols.map(hx), tv = ch => C.map(c => c[ch]).join(' ');
  f.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${f1(blur)}" result="b"/><feDiffuseLighting in="b" surfaceScale="${o.relief || 9}" diffuseConstant="1" lighting-color="#ffffff" result="l"><feDistantLight azimuth="${o.az || 225}" elevation="${o.el || 38}"/></feDiffuseLighting><feComponentTransfer in="l"><feFuncR type="${o.smooth ? 'table' : 'discrete'}" tableValues="${tv(0)}"/><feFuncG type="${o.smooth ? 'table' : 'discrete'}" tableValues="${tv(1)}"/><feFuncB type="${o.smooth ? 'table' : 'discrete'}" tableValues="${tv(2)}"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="in"/></filter>`);
  return `<path d="${d}" fill="#ffffff" filter="url(#${id})"/>`;
}
const blurF = (f, sd, tag = 'b') => { const id = `rl3${tag}${f.o.seed}_${(f._rl3b = (f._rl3b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };
// a candle flame on a wick tip b (px), height h, width w, leaning by lean (px at the tip): cel bands from ember orange
// at its edge to a pale core low down (no reds), a dark outline, open toward the wick
function flame(f, b, h, w, lean) {
  const tg = (k, kh) => { const W = w * k, H = h * kh; return [[b[0] - W * 0.32, b[1]], [b[0] - W * 0.5, b[1] - H * 0.22], [b[0] - W * 0.44 + lean * 0.15, b[1] - H * 0.48], [b[0] - W * 0.2 + lean * 0.45, b[1] - H * 0.74], [b[0] + lean, b[1] - H], [b[0] + W * 0.3 + lean * 0.4, b[1] - H * 0.56], [b[0] + W * 0.5, b[1] - H * 0.24], [b[0] + W * 0.34, b[1] + H * 0.02], [b[0], b[1] + H * 0.07]]; };
  f.raw(`<path d="${SO.sm(tg(1, 1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(tg(0.76, 0.82))}" fill="#e8902e"/><path d="${SO.sm(tg(0.52, 0.58))}" fill="#f6cc64"/><path d="${SO.sm(tg(0.3, 0.34))}" fill="#fff2c4"/>`);
}

// a parametric surface in metres (local: x right, y UP, z toward the camera before the pose): F(a, b) -> [x, y, z],
// a in [a0, a1], b in [b0, b1]; normal cross(dF/da, dF/db) (o.flip turns it). Returns quads, pt(a, b) (camera px),
// nrm(a, b) (camera).
function psurf(W, u, F, a0, a1, b0, b1, NA, NB, col, o = {}) {
  const loc = (a, b) => { const p = F(a, b); return [p[0] * u, -p[1] * u, p[2] * u]; }, pt = (a, b) => W(loc(a, b));
  const ea = (a1 - a0) * 1e-3, eb = (b1 - b0) * 1e-3;
  const nrm = (a, b) => { const da = V.sub(loc(Math.min(a1, a + ea), b), loc(Math.max(a0, a - ea), b)), db = V.sub(loc(a, Math.min(b1, b + eb)), loc(a, Math.max(b0, b - eb)));
    let n = V.norm(V.cross(da, db)); if (o.flip) n = V.mul(n, -1); return V.norm(W(n)); };
  const quads = [];
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const aa = a0 + (a1 - a0) * i / NA, ab = a0 + (a1 - a0) * (i + 1) / NA, ba = b0 + (b1 - b0) * j / NB, bb = b0 + (b1 - b0) * (j + 1) / NB, am = (aa + ab) / 2, bm = (ba + bb) / 2;
    const p = [pt(aa, ba), pt(ab, ba), pt(ab, bb), pt(aa, bb)], n = nrm(am, bm);
    quads.push({ p, n, z: p.reduce((s, q) => s + q[2], 0) / 4 + (o.dz || 0), col: col(n, am, bm, F(am, bm)), a: am, b: bm }); }
  return { quads, pt, nrm, loc };
}
// ---- TWIN-WICK CANDLE (Rare: the first Conjunction each fight goes off twice). Look change: squat and wide (wider
// than tall) so it reads apart from the set's other candles.
// 3D (rule 7): a thick yellow-ivory tallow pillar, soiled with grey-brown handling smears (darker to the foot), 12.8 cm across and 5.4 cm high (squat). It has burned down inside its own shell: a deep (1.6 cm)
// crater under a ragged, uneven rim (a thin flat-topped wall, no rolled lip), whose thin wall is the unburnt outer skin (higher at the back left, slumped into a notch at the front right
// where the most wax ran over), its inner wall darker in soft cel bands, a warm cream molten (bright yellow only in a small glow round each wick; the flames clear the back rim)
// pool at its floor. Two short wicks stand in the pool (drawn only inside the crater opening or above the near crest)
// on a line turned off the picture plane (the left one nearer us),
// each curling at its charred tip; a flame on each, the two leaning toward each other (each draws the other's air)
// with a gap between their tips. Wax has run over the notch in three drips of different lengths down the body's
// measured front, each broadest where it spills over the crest (merged with it) and thinning to a bead, clipped
// to the outer wall. The tallow is neutral grey in the source (pre-compensated: the warm grade makes it a dull dirty cream, no olive),
// soiled in soft blotches; the crest is a flat lit tallow lip (wall 8.5 mm) with a lit outer arris and a soft shadow on
// its inner side; the drips are shaded with the wall's shadow side (a narrow lit left edge, one small highlight).
// The wall is shaded in soft cel bands across its width (light left, shade right); each drip, uneven in width and fused into the
// wall (outlined only on its shaded side), tapers from a flare at the rim to a small bead and casts a contact shadow on the wall. The crater opening is first filled with the glowing
// inner tallow so nothing shows through. Pose {tilt 28, roll 3}: seen a little from above, so the crater shows.
// Anchors: the body from its axis; the rim height per angle (rimH); the crater's inner wall and pool from the rim; the
// wicks on the pool's surface; the drips from the notch down the measured wall (outer.loc);  the flames on the wick tips. Layers: outer wall > crater underlay > crater (inner wall, pool) >
// rim crest and its ink > drips > pool sheen > wicks > glow > flames.
def('rl_twin_wick_candle', { size: 0.17, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { tilt: 28, roll: 3 }, W = p => V.rot(p, pose), O = q(0, 0), P = p => [O[0] + p[0], O[1] + p[1]];
  const R0 = 0.064, H = 0.054, notch = 0.95, wall = 0.0085, depth = 0.016;
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), gs = (a, b, w) => Math.exp(-(dA(a, b) ** 2) / w);
  const rimH = th => H + 0.006 * Math.cos(th - 3.7) - 0.014 * gs(th, notch, 0.1) + 0.002 * Math.sin(th * 5 + 1) + 0.0012 * Math.sin(th * 9 + 2) + 0.0006 * Math.sin(th * 17);
  const wob = (s, th) => 1 + 0.008 * Math.sin(th * 3 + 0.7) + 0.006 * (fbm(th * 1.5, s * 2, 5) - 0.5);
  const TL = [[0, '#363842'], [0.28, '#585e64'], [0.48, '#7a7c80'], [0.7, '#9e9e9c'], [0.92, '#babcb8']];   // neutral grey, pre-compensated: the warm grade turns it to a dull dirty cream (no olive)
  // a turned body in cel bands across its width (light left, shade right), as the passed turned props
  const tallow = (n, s, th) => { const l0 = Math.max(0.16, Math.min(1, 0.6 - 0.5 * n[0] - 0.3 * n[1])), kq = l0 * 4.5, l = (Math.floor(kq) + sstep(sstep(kq - Math.floor(kq)))) / 4.5, gr = 0.018 * (noise2(th * 30, s * 6, 9) - 0.5);
    // tallow is translucent: the wall glows warm near its top with the flames' light through it
    let c = mix(ramp(TL, l + gr), '#c8b890', 0.3 * Math.max(0, Math.min(1, (s - 0.8) / 0.2)) ** 2);
    // the crest (s > 1): a flat lit tallow lip, the palest tallow in the picture, a faint warm cast from the flames
    if (s > 1.0) c = mix('#c4c4be', '#d8ccae', 0.35) ;
    // soiled: handled tallow greyed in soft blotches and toward the foot
    const soil = Math.max(0, fbm(th * 4, s * 4, 15) - 0.48) * 1.2 + 0.35 * Math.max(0, 0.25 - s) * 4; return s > 1.0 ? c : mix(c, '#484c52', Math.min(0.4, soil)); };
  // the outer wall (s 0..1) and over the crest (1..1.2)
  const rf = (s, th) => s <= 1 ? R0 * wob(s, th) * (s < 0.05 ? 1 + 0.04 * (1 - s / 0.05) : 1) : R0 * wob(1, th) - (s - 1) / 0.2 * wall;
  const ys = (s, th) => s <= 1 ? s * rimH(th) : rimH(th) - 0.0004 * Math.sin(Math.PI * (s - 1) / 0.2);
  // the foot puddle: hardened wax spread on the ground at the front right under the long drip
  const puR = a => R0 * (1.04 + 0.3 * gs(a, notch + 0.2, 0.14) + 0.03 * Math.sin(a * 5 + 2));
  const outer = revolve(W, u, rf, ys, 56, 150, (n, s, th) => tallow(n, s, th), { s0: 0, s1: 1.2 });
  // the crater: its inner wall from the crest down to the floor, then the pool (a disc from its centre out)
  const Ri = th => R0 * wob(1, th) - wall, floorH = th => Math.min(rimH(th), H) - depth;
  const innerRf = (s, th) => Ri(th) - s * 0.004, innerYs = (s, th) => rimH(th) - 0.0015 - s * (rimH(th) - 0.0015 - floorH(th));
  const glowCol = (n, s, th) => { const l0 = K.lumOf(n), l = Math.round(l0 * 3) / 3 * 0.7 + l0 * 0.3; return mix(ramp([[0, '#36322a'], [0.5, '#6e6858'], [1, '#a29a82']], l), '#c8a86c', 0.1 + 0.15 * s); };
  const inner = revolve(W, u, innerRf, innerYs, 14, 150, glowCol, { flip: true });
  const pool = revolve(W, u, (s, th) => s * (Ri(th) - 0.004), (s, th) => floorH(th), 8, 120,
    (n, s, th) => mix('#d2ccb6', '#aea488', Math.pow(s, 1.5)), { flip: true, dz: -0.3 });
  mesh(f, O, outer.quads, { ink: 5.5 });
  // the crater is seen through the rim's opening: clip it to the crest line (the top of the outer wall)
  const crestAll = Array.from({ length: 121 }, (_, i) => P(outer.pt(1.19, i / 120 * Math.PI * 2))), crD = SO.sm(crestAll);
  // the crater: first an underlay filling the whole opening with the inner wall's glowing tallow (nothing shows through
  // between the far rim and the pool), then the inner wall and pool facets
  { const b = K.E.bbox(crestAll), id = `rl3cu${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b[1])}" x2="0" y2="${f1(b[3])}"><stop offset="0" stop-color="#a49a80"/><stop offset="1" stop-color="#cac4ae"/></linearGradient>`); f.raw(`<path d="${crD}" fill="url(#${id})"/>`); }
  f.raw(`<g ${SO.clipTo(f, crD)}>`); mesh(f, O, [...inner.quads, ...pool.quads], { noInk: true, cull: -1.1 }); f.raw('</g>');
  // the crest: re-inked round its near half (it stands in front of the crater) and lit along its top
  const crest = (a0, a1, s = 1.19) => Array.from({ length: 60 }, (_, i) => P(outer.pt(s, a0 + (a1 - a0) * i / 59)));
  f.raw(`<path d="${SO.sm(crest(-0.25, Math.PI + 0.25), false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.8)}" stroke-linecap="round"/>`);
  f.raw(`<path d="${SO.sm(crest(Math.PI + 0.2, Math.PI * 2 - 0.2, 1.19), false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linecap="round" opacity="0.8"/>`);
  // the lip's lit outer arris on the near side, and a soft shadow on its inner side (falling into the crater)
  f.raw(`<path d="${SO.sm(crest(0.2, Math.PI - 0.2, 1.03), false)}" fill="none" stroke="#e0dcd2" stroke-width="${SO.w(2)}" stroke-linecap="round" opacity="0.7"/>`);
  f.raw(`<g ${SO.clipTo(f, crD)}><path d="${SO.sm(crest(-0.2, Math.PI + 0.2, 1.24), false)}" fill="none" stroke="#2a2a2e" stroke-width="${SO.w(7)}" opacity="0.45" filter="url(#${blurF(f, SO.w(3), 'ls')})"/></g>`);
  // soot: a faint smudge round the inside of the crest where the flames have licked it
  { const b = blurF(f, SO.w(3)); f.raw(`<g ${SO.clipTo(f, crD)}><path d="${SO.sm(crest(Math.PI + 0.5, Math.PI * 2 - 0.4, 1.17), false)}" stroke="#3a2a18" stroke-width="${SO.w(6)}" fill="none" opacity="0.4" filter="url(#${b})"/></g>`); }
  // the drips: wax run over the notch and down the wall, each a raised run on the wall's measured surface that thins
  // and ends in a bead (F25), tallow coloured (the same wax as the wall, standing a little proud so it catches the light)
  const dripM = SO.mat('#666a70', 'wax', { lit: '#8a8c8e', shade: '#3a3c44' });
  const pOut = (s, th, k) => { const lp = outer.loc(s, th), rr = Math.hypot(lp[0], lp[2]) || 1, o2 = 0.0024 * u * k; return P(W([lp[0] + lp[0] / rr * o2, lp[1], lp[2] + lp[2] / rr * o2])); };
  // each drip: broadest where it spills over the crest (its top edge IS the crest line there, merged with the rim),
  // narrowing steadily down the wall to a round bead; uneven in width; outlined only on its shaded side
  // the drips live on the outer wall only: clip them to the region below the near crest line
  const crN = Array.from({ length: 80 }, (_, i) => pOut(1.0, -0.4 + (Math.PI + 0.8) * i / 79, 0.9)), dripClip = SO.clipTo(f, SO.pd([...crN, [crN[79][0], crN[79][1] + 0.3 * u], [crN[0][0], crN[0][1] + 0.3 * u]]));
  f.raw(`<g ${dripClip}>`);
  for (const [th, len, w0] of [[notch - 0.04, 0.9, 0.012], [notch + 0.34, 0.45, 0.009], [notch - 0.4, 0.28, 0.0095]]) {
    const NS2 = 18, cl = [], ph = th * 7;
    for (let i = 0; i <= NS2; i++) { const t = i / NS2; cl.push(pOut(1.0 - len * t, th + 0.025 * Math.sin(t * 5 + th * 3), 0.5)); }
    const wd = t => w0 * u * (1.75 - 1.15 * Math.pow(t, 0.6)) * (0.85 + 0.3 * noise2(t * 5 + ph, ph, 17));
    const L = sideLine(cl, wd, 0.5), Rr = sideLine(cl, wd, -0.5), e = cl[NS2], br = w0 * u * 0.42, bc = [e[0], e[1] + br * 0.3];
    const bead = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (k / 12); return [bc[0] - Math.cos(a) * br, bc[1] + Math.sin(a) * br * 1.05]; });
    const dth = wd(0) / 2 / (R0 * u) * 0.85, arc = Array.from({ length: 9 }, (_, k) => pOut(1.0, th + 0.025 * Math.sin(th * 3) - dth + 2 * dth * k / 8, 0.5)).slice(1, 8);
    const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), arcR = dd(arc[0], Rr[0]) < dd(arc[6], Rr[0]) ? arc : arc.slice().reverse();
    const body = [...L.slice(0, -1), ...(dd(bead[0], L[L.length - 1]) < dd(bead[12], L[L.length - 1]) ? bead : bead.slice().reverse()), ...Rr.slice(0, -1).reverse()];
    const pts = [...body, ...arcR];
    f.raw(`<path d="${SO.sm(pts)}" fill="#2a2418" opacity="0.35" transform="translate(${SO.w(4)},${SO.w(3)})" filter="url(#${blurF(f, SO.w(2), 'dc')})"/>`);
    K.organic(f, pts, dripM, { depth: SO.w(5), noInk: true, hatch: 0.12 });
    f.raw(`<path d="${SO.sm(Rr.slice(3, -1), false)}" fill="none" stroke="#2e2a1e" stroke-width="${SO.w(2)}" stroke-linejoin="round" opacity="0.75"/>`);
    f.raw(`<path d="${SO.sm(L.slice(2, -2), false)}" stroke="#a8a8a4" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" transform="translate(${SO.w(1.8)},0)" opacity="0.9"/>`);
    f.raw(`<circle cx="${f1(bc[0] - br * 0.35)}" cy="${f1(bc[1] - br * 0.1)}" r="${SO.w(1.6)}" fill="#d8d8d2" opacity="0.85"/>`); }
  f.raw('</g>');
  // the wicks: two short charred twists standing in the pool, leaning out a little, their tips curled and glowing
  const wk = (x, z, lx) => { const th = Math.atan2(z, x), b = P(W([x * u, -(floorH(th) - 0.001) * u, z * u])), t = P(W([(x + lx) * u, -(floorH(th) + 0.011) * u, z * u])); return [b, t]; };
  const wicks = [wk(-0.016, 0.009, -0.003), wk(0.017, -0.011, 0.003)];
  // the pool's sheen: a soft bright streak across it
  { const wg = blurF(f, SO.w(6), 'wg'); let gg = ''; for (const [b] of wicks) gg += `<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(0.012 * u)}" ry="${f1(0.006 * u)}" fill="#f2c860" opacity="0.75" filter="url(#${wg})"/>`; f.raw(`<g ${SO.clipTo(f, crD)}>${gg}</g>`); }
  // the wicks stand on the pool floor: only what shows inside the crater opening or above the near crest is drawn
  const nearC = Array.from({ length: 50 }, (_, i) => P(outer.pt(1.1, -0.3 + (Math.PI + 0.6) * i / 49))), wkClip = SO.clipTo(f, SO.pd([...nearC, [nearC[49][0], nearC[49][1] - 0.3 * u], [nearC[0][0], nearC[0][1] - 0.3 * u]]));
  f.raw(`<g ${wkClip}>`);
  for (const [b, t] of wicks) { const m = [(b[0] + t[0]) / 2 + SO.w(2), (b[1] + t[1]) / 2], tip = [t[0] + (t[0] - b[0]) * 0.25 + SO.w(3), t[1] + SO.w(2)];
    f.raw(`<path d="M${f1(b[0])} ${f1(b[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(t[0])} ${f1(t[1])} L${f1(tip[0])} ${f1(tip[1])}" stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(b[0])} ${f1(b[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(t[0])} ${f1(t[1])}" stroke="#2e241a" stroke-width="${SO.w(4.5)}" fill="none" stroke-linecap="round"/>`); }
  f.raw('</g>');
  // the warm glow round both flames (soft, wide), then the flames: leaning toward each other, the nearer one taller
  const gl = blurF(f, SO.w(16));
  const mid = [(wicks[0][1][0] + wicks[1][1][0]) / 2, (wicks[0][1][1] + wicks[1][1][1]) / 2];
  f.raw(`<ellipse cx="${f1(mid[0])}" cy="${f1(mid[1] - 0.022 * u)}" rx="${f1(0.05 * u)}" ry="${f1(0.038 * u)}" fill="#f0a048" opacity="0.16" filter="url(#${gl})"/>`);
  // each flame narrow; the charred wick shows dark up into its lower third and a faint blue cup sits at its base, so
  // the two flames stay apart at icon size (no enclosed dark centre: eye rule)
  const fl2 = (b, h, w, lean) => { flame(f, b, h, w, lean); f.raw(`<path d="M${f1(b[0])} ${f1(b[1] + SO.w(2))} Q${f1(b[0] - w * 0.12)} ${f1(b[1] - h * 0.18)} ${f1(b[0] + lean * 0.1)} ${f1(b[1] - h * 0.34)}" stroke="#2a1c18" stroke-width="${f1(w * 0.22)}" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M${f1(b[0] - w * 0.25)} ${f1(b[1] - h * 0.02)} Q${f1(b[0])} ${f1(b[1] + h * 0.06)} ${f1(b[0] + w * 0.25)} ${f1(b[1] - h * 0.02)}" stroke="#5a78b0" stroke-width="${f1(w * 0.14)}" fill="none" opacity="0.7"/>`); };
  fl2([wicks[1][1][0] + SO.w(2), wicks[1][1][1] + SO.w(2)], 0.05 * u, 0.0135 * u, -0.005 * u);
  fl2([wicks[0][1][0] + SO.w(1), wicks[0][1][1] + SO.w(3)], 0.058 * u, 0.0145 * u, 0.006 * u);
  return { noFx: true };
} });

// ---- LEAD AMPOULE (Uncommon: every 3 Toxin on a foe makes its hits deal 1 less). A small dented grey lead vial, its
// stopper sealed with green wax. Built as the period object: a pilgrim's lead ampulla, so it reads apart from the glass
// stinger vial (round glass, lying) by its matte grey, its flattened flask body and its two ears.
// 3D (rule 7): a flattened flask cast in two halves (6 cm wide, 6.6 cm tall, 2.6 cm thick: an ellipsoid fuller at the
// bottom, narrowing to the shoulders), the casting seam a low raised ridge round its edge where the halves met; a short
// neck rising from its top to a flared mouth. On the front face a cast cross pattee in low relief, worn soft (its
// edges lit on the upper left, shadowed on the lower right, each run inked as one line). The cross casts a soft shadow down and right, with a dark lower-right edge and a lit bevel. Two dents (soft lead): a broad
// one low on the front left and a crease across the left shoulder, each a small sharp hollow crossed by one crisp crease (a dark
// line with a sharp highlight beside it on the lit lip). Grey lead is dull, in four HARD cel tones plus a hard pale spec tone, hatched in its shadow: shaded from the key so the terminator rolls diagonally round the egg, a broad soft
// specular on the upper left, a weak K.envCol sheen; the cross's top lets those bands through;
// whitish oxide in patches. The stopper and the top of the neck are dipped in green wax: a sleeve over the neck domed
// over the mouth, its lower edge uneven, three runs hanging lower (the longest to the shoulder), each ending in a
// bead. Pose {yaw 32, tilt 10, roll -10}: the face turned toward the right, leaned left.
// Anchors: body, seam and dents as one displaced surface (psurf) about the flask's centre; the cross laid on the
// body's measured surface (onFace); the neck on the body's top pole; the wax sleeve on the neck's measured radius, its
// runs' beads at their measured lower ends. Layers: body (one mesh, softened fills) > neck > cross relief > dent
// shadows > wax sleeve (mesh) > beads.
def('rl_lead_ampoule', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 32, tilt: 10, roll: -10 }, W = p => V.rot(p, pose), O = q(0, 0.036), P = p => [O[0] + p[0], O[1] + p[1]];
  const A = 0.03, B = 0.033, C = 0.013;
  // the relief and dents as a height field on the front face (x, y in metres on the face)
  const cross = (x, y) => { const arm = (d, w, l) => sstep(Math.max(0, Math.min(1, (w - Math.abs(d)) / 0.0024))) * sstep(Math.max(0, Math.min(1, (l - Math.abs(y)) / 0.002)));
    const v = sstep(Math.max(0, Math.min(1, (0.0032 + Math.abs(y) * 0.12 - Math.abs(x)) / 0.0024))) * sstep(Math.max(0, Math.min(1, (0.017 - Math.abs(y + 0.001)) / 0.002)));
    const hz = sstep(Math.max(0, Math.min(1, (0.0032 + Math.abs(x) * 0.12 - Math.abs(y - 0.005)) / 0.0024))) * sstep(Math.max(0, Math.min(1, (0.0125 - Math.abs(x)) / 0.002)));
    return Math.max(v, hz); };
  const dent = (x, y, cx, cy, rx, ry, d) => -d * Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  const F = (lat, lon) => { const cl = Math.cos(lat), sl = Math.sin(lat), full = (1 + 0.08 * Math.max(0, -sl)) * (1 - 0.3 * Math.max(0, sl) ** 2);
    let x = A * cl * Math.cos(lon) * full, y = B * sl, z = C * cl * Math.sin(lon) * (1 - 0.1 * Math.max(0, sl) ** 2);
    // the seam: a low ridge where the halves met (lon 0 and PI: the body's edge)
    const sd = Math.sin(lon), seam = 0.0014 * Math.exp(-(sd * sd) / 0.012) * Math.min(1, cl * 3);
    x += Math.cos(lon) * seam * cl; y += sl * seam;
    if (z > 0) { const h = dent(x, y, -0.012, -0.017, 0.007, 0.0045, 0.0024) + dent(x, y, -0.016, 0.014, 0.008, 0.0035, 0.003); z += h * Math.max(0, sd); }
    return [x, y, z]; };
  // lead: dull, a broad soft sheen from the room, whitish oxide in the low places
  const LEAD = { smooth: true, sky: '#9aa4ae', sky2: '#c8d2da', mid: '#5c646e', hor: '#262a30', gnd: '#383e46', gnd2: '#464c56', spec: '#f2f6fa', specAt: 0.93 };
  // lead in four HARD cel tones from the key light (no gradient between them), a hard pale spec tone where the surface
  // mirrors the key, whitish oxide patches
  const LT = ['#1a1d20', '#3c4146', '#686e74', '#979ea4'];
  const lead = (n, a, b, p) => { const l = K.lumOf(n), rf = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = V.dot(V.norm(rf), K.L3);
    let c = sp > 0.9 ? '#cdd3d7' : LT[l < 0.34 ? 0 : l < 0.52 ? 1 : l < 0.72 ? 2 : 3];
    const ox = fbm(p[0] * 300 + 3, p[1] * 300, 21); if (ox > 0.66) c = mix(c, '#b4b6ae', 0.35); return c; };
  const body = psurf(W, u, F, -Math.PI / 2, Math.PI / 2, 0, Math.PI * 2, 120, 220, lead, { flip: true });
  // the neck: a short tube from the top pole up to a flared mouth (y up from the body's top)
  const ny0 = B * 0.9, ny1 = B + 0.022, nR = y => 0.0072 + (y > ny1 - 0.004 ? (y - (ny1 - 0.004)) / 0.004 * 0.0024 : 0) + (y < ny0 + 0.006 ? ((ny0 + 0.006 - y) / 0.006) ** 2 * 0.004 : 0);
  const neck = revolve(W, u, (s, th) => nR(ny0 + s * (ny1 - ny0)) * (1 + 0.04 * Math.sin(th * 2)), (s, th) => ny0 + s * (ny1 - ny0), 22, 60, (n, s, th, p) => lead(n, s, th, [th * 0.01, s * 0.03]), { dz: 0 });
  // the ears: small cast loops from the seam at each shoulder to the neck's side
  const ear = sg => { const lat = 1.05, a = P(W(V.mul(F(lat, sg > 0 ? 0 : Math.PI).map((v, i) => i === 1 ? -v : v), u))), b = P(W([sg * 0.0078 * u, -(B + 0.015) * u, 0])), m = P(W([sg * 0.019 * u, -(B + 0.017) * u, 0]));
    return [a, [(a[0] + m[0]) / 2 + sg * SO.w(4), (a[1] + m[1]) / 2], m, [(m[0] + b[0]) / 2, m[1] - SO.w(3)], b]; };
  const earM = SO.mat('#5e6268', 'metal', { lit: '#a8aeb4', shade: '#202224' });
  const zOf = sg => W([sg, 0, 0])[2];
  const farS = zOf(1) < zOf(-1) ? 1 : -1;
  const soft = blurF(f, SO.w(1.1), 'sf');
  mesh(f, O, body.quads, { ink: 5.5, filter: blurF(f, SO.w(0.45), 'sf2') });
  { const D = SO.defs(f); let h = ''; for (const qd of body.quads) if (qd.n[2] > 0 && K.lumOf(qd.n) < 0.4) h += SO.pd(qd.p.map(P)) + ' ';
    f.raw(`<path d="${h}" fill="${D.hatch}" opacity="0.35"/>`); }
  // the cast cross in low relief, laid on the face's measured surface: a cross pattee (arms flaring to their ends),
  // worn: its top face a little lighter, its upper-left edges catching the light, its lower-right edges in shadow
  { const onFace = (x, y) => { const sl = Math.max(-0.99, Math.min(0.99, y / B)), lat = Math.asin(sl), cl = Math.cos(lat), full = (1 + 0.08 * Math.max(0, -sl)) * (1 - 0.3 * Math.max(0, sl) ** 2), lon = Math.acos(Math.max(-1, Math.min(1, x / (A * cl * full)))); const p = body.pt(lat, lon), nn = body.nrm(lat, lon); return P([p[0] + nn[0] * 0.0012 * u, p[1] + nn[1] * 0.0012 * u]); };
    const cx = 0.0, cy = 0.004, arm = (L, w0, w1) => [[-w0, 0], [-w1, L], [w1, L], [w0, 0]];
    const pts2 = [[-0.0028, 0.0028], [-0.0045, 0.0125], [0.0045, 0.0125], [0.0028, 0.0028], [0.0105, 0.0042], [0.0105, -0.0042], [0.0028, -0.0028], [0.0042, -0.019], [-0.0042, -0.019], [-0.0028, -0.0028], [-0.0105, -0.0042], [-0.0105, 0.0042]];
    const dense = []; for (let i = 0; i < pts2.length; i++) { const a = pts2[i], b = pts2[(i + 1) % pts2.length]; for (let k = 0; k < 6; k++) dense.push([a[0] + (b[0] - a[0]) * k / 6 + cx, a[1] + (b[1] - a[1]) * k / 6 + cy]); }
    const scr = dense.map(([x, y]) => onFace(x, y)), d = SO.pd(scr);
    // the relief's cast shadow on the body (down and right, away from the key), then its top face a touch lighter
    f.raw(`<path d="${SO.pd(scr.map(p => [p[0] + SO.w(3.5), p[1] + SO.w(4)]))}" fill="#0c0e10" opacity="0.45" filter="url(#${blurF(f, SO.w(1.6), 'cs')})"/><path d="${d}" fill="#ffffff" opacity="0.1"/>`);   // the cross's top face: the body's own bands show through, a touch lighter
    // edges: each edge lit or shaded by which way its outward normal faces on screen against the light
    let ar = 0; for (let i = 0; i < scr.length; i++) { const a = scr[i], b = scr[(i + 1) % scr.length]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1;
    // each run of edges facing the same way inked as ONE path (no beaded segments: F1)
    const cls = scr.map((a, i) => { const b = scr[(i + 1) % scr.length], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e) || 1, nO = [sg * e[1] / l, -sg * e[0] / l], lit = -(nO[0] * -0.6 + nO[1] * -0.8); return lit > 0.2 ? 0 : lit < -0.2 ? 2 : 1; });
    const sty = [['#0c0e10', 4], ['#50565c', 2.2], ['#e8eef2', 2.8]];
    let g = '', st = cls.findIndex((c, i) => c !== cls[(i - 1 + cls.length) % cls.length]); if (st < 0) st = 0;
    for (let k = 0; k < scr.length;) { const i0 = (st + k) % scr.length, c = cls[i0], run = [scr[i0]]; let m = k; while (m < scr.length && cls[(st + m) % scr.length] === c) { run.push(scr[(st + m + 1) % scr.length]); m++; }
      g += `<path d="${SO.pd(run, false)}" stroke="${sty[c][0]}" stroke-width="${SO.w(sty[c][1])}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>`; k = m; }
    f.raw(g); }
  // the dents' edges: soft lead creases where it was knocked: a shadowed crescent on each hollow's upper-left inner wall
  // and a lit lip on its lower-right rim (F29), laid on the body's measured surface round the dent's centre
  { const bodyD = SO.pd(convexHull(body.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))), sb = blurF(f, SO.w(2.2), 'dn');
    let g = ''; for (const [lat, lon, rx, ry] of [[-0.55, 2.1, 0.008, 0.0045], [0.45, 2.15, 0.008, 0.0035]]) {
      const c = body.pt(lat, lon), ex = W([rx * u, 0, 0]), ey = W([0, -ry * u, 0]), at = a => P([c[0] + ex[0] * Math.cos(a) + ey[0] * Math.sin(a), c[1] + ex[1] * Math.cos(a) + ey[1] * Math.sin(a)]);
      const arc = (a0, a1, k) => Array.from({ length: 14 }, (_, i) => { const a = a0 + (a1 - a0) * i / 13, p = at(a), cc = P(c); return [cc[0] + (p[0] - cc[0]) * k, cc[1] + (p[1] - cc[1]) * k]; });
      // a crisp crease: a dark line on the hollow's upper-left inner wall and a sharp highlight just under it on the lit lip
      const cc0 = P(c), cl2 = [at(Math.PI * 1.05), at(Math.PI * 1.45), at(-0.05)].map((p, i) => i === 1 ? [cc0[0] - SO.w(2), cc0[1] - SO.w(2)] : [cc0[0] + (p[0] - cc0[0]) * 0.85, cc0[1] + (p[1] - cc0[1]) * 0.85]);
      g += `<path d="${SO.pd(cl2, false)}" stroke="#101214" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" stroke-linejoin="miter" opacity="0.85"/><path d="${SO.pd(cl2.map(p => [p[0] + SO.w(1.5), p[1] + SO.w(2.6)]), false)}" stroke="#e8eef2" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" stroke-linejoin="miter" opacity="0.9"/>`;
      // the hollow's lower-right inner wall faces the key: a dull metallic sheen in it, and a lit lip on its lower-right rim (F29)
    }
    f.raw(`<g ${SO.clipTo(f, bodyD)}>${g}</g>`); }
  mesh(f, O, neck.quads, { ink: 5 });
  // the neck's root: a dark crease where it leaves the shoulder (front half)
  f.raw(`<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => P(neck.pt(0.02, i / 20 * Math.PI))), false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.7"/>`);
  // the mouth's rim seen from a little above, then the wax over it
  const rim = Array.from({ length: 40 }, (_, i) => P(neck.pt(1, i / 40 * Math.PI * 2)));
  // the wax: the stopper and the top of the neck dipped in green wax: a sleeve over the neck, domed over the mouth, its
  // lower edge uneven where it ran, three runs hanging lower (one to the shoulder), each ending in a bead; glossy
  const WX = [[0, '#0c180a'], [0.3, '#1e3a1a'], [0.55, '#35602e'], [0.8, '#5e8a48'], [0.93, '#8cb470'], [1, '#d4ecc0']];
  const waxCol = n => { const l = K.lumOf(n), r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = V.dot(V.norm(r), K.L3); return sp > 0.95 ? '#eef8e0' : ramp(WX, l); };
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const runs = [[1.3, 0.95, 0.2], [2.3, 0.55, 0.17], [0.5, 0.35, 0.16]];
  const yLow = th => { let y = ny0 + (ny1 - ny0) * (0.5 + 0.05 * Math.sin(th * 3 + 1) + 0.03 * Math.sin(th * 7)); for (const [c, d, w] of runs) y -= d * (ny1 - ny0) * 0.5 * Math.sqrt(Math.max(0, 1 - (dA(th, c) / w) ** 2)) * (0.7 + 0.3 * Math.exp(-(dA(th, c) ** 2) / (w * w * 0.3))); return y; };
  const yTop = ny1 + 0.0035, th0 = 0.0016;
  const wRf = (s, th) => { if (s <= 1) { const y = yLow(th) + s * (yTop - yLow(th)); return nR(Math.min(ny1, y)) + th0 * (0.6 + 0.4 * Math.min(1, s * 6)); } return (nR(ny1) + th0) * Math.cos((s - 1) / 0.4 * Math.PI / 2) ** 0.7; };
  const wYs = (s, th) => s <= 1 ? yLow(th) + s * (yTop - yLow(th)) : yTop + 0.0032 * Math.sin((s - 1) / 0.4 * Math.PI / 2) * (1 + 0.15 * Math.sin(th * 2));
  const sleeve = revolve(W, u, wRf, wYs, 40, 120, waxCol, { s0: 0, s1: 1.4 });
  mesh(f, O, sleeve.quads, { ink: 4.5 });
  return { noFx: true };
} });

// ---- TITHE PENNY (Common: the first tithe each round holds 1 more stack). Look change: the hole near the rim
// (pierced for hanging), the coin bent and turned off face-on, so it is no disc round a centre.
// 3D (rule 7): a worn silver long-cross penny (1.9 cm across, 1.1 mm thick, hammered so its edge is not quite round),
// bent across a diagonal line right of its centre (the old way of vowing a coin: that segment folded 30 degrees
// toward us, a crease across the face), pierced near its rim at the point that hangs highest, so the coin hangs plumb from
// its thread (thickness 1.9 mm, so its edge shows as a band down the right and lower rim). A frayed linen thread runs through the hole, its front strand over the coin's
// face up to the top edge, its back strand behind the coin; the two strands rise in a narrow V from either side of the coin's
// top edge to a small knot just above it and run on
// straight up as one short taut cord to a frayed cut end (no loop, no side tails: it is not a pendant or a creature).
// A raised rim (lit upper left, dark lower right); small pellets struck low and flush (no highlight), some worn nearly flat. The
// folded segment is shaded as its own plane and the outline is pinched where the crease meets the edge; the hole is a
// dark pierced hole that the front strand runs into.
// The face has a dark reflection band and a hard white specular streak (K.envCol), the crease a lit/shadowed ridge. The face carries the long cross (each arm a raised band, lit edge, shadow edge and a groove, running nearly
// to the rim) with three pellets in a small triangle in each angle, worn low: the high points bright, tarnish dark in the low places
// and toward the rim. Pose {pitch 18, yaw -36, roll 0} (the coin a near-true ellipse with one kink at the crease, its edge a thin band): the face turned toward the left and the key light, so the coin is a narrow tilted oval
// broken by the fold. Anchors: the coin as one surface (face and edge) bent about the fold line; the design and the
// hole laid on the face's measured surface (coinPt); the thread's front strand from the hole over the face to the
// measured top edge, the back strand from behind the hole to the same edge; the knot above the edge; loop and tails
// from the knot. Layers: back strand > coin (edge and face, one mesh) > tarnish > design relief > hole > front strand >
// knot > loop and tails.
def('rl_tithe_penny', { size: 0.055, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { pitch: 18, yaw: -36, roll: 0 }, W = p => V.rot(p, pose), O = q(0, 0.012), P = p => [O[0] + p[0], O[1] + p[1]];
  const R = 0.0095, T = 0.0012, xf = 0.0036, beta = 36 * Math.PI / 180, bw = 0.0016;
  const dAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // the crease meets the rim at two points (the fold line x' = xf in the fold's frame, turned by phi): the edge is
  // pinched there, a small notch in the outline at each end of the crease
  const notchA = (() => { const xf0 = 0.0036, ph0 = 0.85, yy = Math.sqrt(R * R - xf0 * xf0); return [yy, -yy].map(y1 => Math.atan2(xf0 * Math.sin(ph0) + y1 * Math.cos(ph0), xf0 * Math.cos(ph0) - y1 * Math.sin(ph0))); })();
  const rr = th => R * (1 + 0.008 * Math.sin(th * 3 + 0.4) + 0.005 * Math.sin(th * 5 + 2) - 0.05 * notchA.reduce((m, a) => Math.max(m, Math.exp(-(dAng(th, a) ** 2) / 0.006)), 0));
  // the bend: points right of the fold line turn toward us about it, over a short curved band
  // the bend: the fold line runs at phi across the face; points past it turn toward us about it, over a short curved band
  const phi = 0.85, cph = Math.cos(phi), sph = Math.sin(phi);
  const bend = (x0, y0, z) => { const x = x0 * cph + y0 * sph, y = -x0 * sph + y0 * cph, d = x - xf; let X = x, Z = 0, a = 0;
    if (d > 0) { a = beta * sstep(Math.min(1, d / bw)); const seg = Math.min(d, bw), ang = t => beta * sstep(Math.min(1, t / bw));
      X = xf; const n = 12; for (let k = 0; k < n; k++) { const t = seg * (k + 0.5) / n, an = ang(t); X += Math.cos(an) * seg / n; Z += Math.sin(an) * seg / n; }
      if (d > bw) { X += Math.cos(beta) * (d - bw); Z += Math.sin(beta) * (d - bw); } }
    const Xl = X - Math.sin(a) * z, Zl = Z + Math.cos(a) * z; return [Xl * cph - y * sph, Xl * sph + y * cph, Zl]; };
  // the face (r 0..1 out from the centre, th round) and the edge (th round, h across the thickness)
  const SV = { smooth: true, sky: '#9ca8b0', sky2: '#dce4e8', mid: '#626c74', hor: '#1a1e22', gnd: '#3a4148', gnd2: '#4e565e', spec: '#ffffff', specAt: 0.9 };
  const tarn = (x, y) => { const rho = Math.hypot(x, y) / R; return 0.35 * sstep(Math.max(0, (rho - 0.62) / 0.38)) + 0.4 * Math.max(0, fbm(x * 900 + 4, y * 900, 31) - 0.5); };
  const faceF = (r, th) => { const x = r * rr(th) * Math.cos(th), y = r * rr(th) * Math.sin(th); return bend(x, y, T / 2 + 0.0009 * (1 - r * r) + 0.0003 * Math.sin(x * 600 + 1) * Math.sin(y * 500) * r); };
  const edgeF = (th, h) => { const x = rr(th) * Math.cos(th), y = rr(th) * Math.sin(th); return bend(x, y, h * T / 2 * 0.75); };
  // worn silver is satin (rubbed by hands): its reflection softened by a plain light ramp
  const SR = [[0, '#14181c'], [0.35, '#3e464e'], [0.6, '#7c8892'], [0.85, '#c0cad2'], [1, '#f0f4f6']], sat = n => mix(envCol(n, SV), ramp(SR, K.lumOf(n)), 0.22);
  const face = psurf(W, u, faceF, 0, 1, 0, Math.PI * 2, 40, 220, (n, a, b) => { const x = a * rr(b) * Math.cos(b), y = a * rr(b) * Math.sin(b); return mix(sat(n), '#1a1e22', Math.min(0.42, tarn(x, y))); }, { flip: true });
  const edge = psurf(W, u, edgeF, 0, Math.PI * 2, -1, 1, 200, 4, (n, a) => mix(sat(n), '#20262a', 0.35), { flip: true });
  const back = psurf(W, u, (r, th) => { const x = r * rr(th) * Math.cos(th), y = r * rr(th) * Math.sin(th); return bend(x, y, -T / 2); }, 0, 1, 0, Math.PI * 2, 10, 120, n => sat(n), { flip: false });
  // where on the face (x, y metres) a point lies, in screen px
  const coinPt = (x, y, lift = 0) => { const r = Math.min(1, Math.hypot(x, y) / R); return P(W(V.mul(bend(x, y, (lift < 0 ? -T / 2 : T / 2 + 0.0009 * (1 - r * r) + 0.0003 * Math.sin(x * 600 + 1) * Math.sin(y * 500) * r) + lift), u).map((v, i) => i === 1 ? -v : v))); };
  // the hole: pierced near the rim at the point that is highest on screen (the coin hangs plumb from it)
  let hA = 0, hy = 1e9; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, p = coinPt(R * 0.74 * Math.cos(a), R * 0.74 * Math.sin(a)); if (p[1] < hy) { hy = p[1]; hA = a; } }
  const hole = [R * 0.74 * Math.cos(hA), R * 0.74 * Math.sin(hA)], hr = 0.0017;
  // the thread
  const TH = SO.mat('#a8987a', 'matte', { lit: '#e2d8c0', shade: '#4e4230' }), tw = 0.0011 * u;
  let sL = 0; for (const d of [0.3, -0.3]) { const p = coinPt(R * Math.cos(hA + d), R * Math.sin(hA + d)); if (p[0] < coinPt(R * Math.cos(hA), R * Math.sin(hA))[0]) sL = d; }
  const top = coinPt(R * 1.02 * Math.cos(hA - sL), R * 1.02 * Math.sin(hA - sL), 0), topB = coinPt(R * 1.0 * Math.cos(hA + sL * 1.6), R * 1.0 * Math.sin(hA + sL * 1.6), -T);
  const knot = [(top[0] + topB[0]) / 2, Math.min(top[1], topB[1]) - 0.0048 * u];
  const hB = coinPt(hole[0], hole[1], -T);
  // the back strand: from behind the hole up behind the coin's top edge to the knot
  const strand = (pts, w, m, cap) => { SO.tube(f, p => p, pts, w, m, cap ? { cap } : {});
    // the lay: short slanted strand marks along the thread, irregular
    let g = ''; const L = crPath(pts, 8); for (let i = 2; i < L.length - 2; i += 3) { const a = L[i - 1], b = L[i + 1], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], k = w * (0.4 + 0.1 * Math.sin(i * 1.7));
      g += `M${f1(L[i][0] - n[0] * k - d[0] / l * k * 0.6)} ${f1(L[i][1] - n[1] * k - d[1] / l * k * 0.6)} L${f1(L[i][0] + n[0] * k + d[0] / l * k * 0.6)} ${f1(L[i][1] + n[1] * k + d[1] / l * k * 0.6)} `; }
    f.raw(`<path d="${g}" stroke="#3a3022" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.7"/>`); };
  strand([hB, [hB[0] + (topB[0] - hB[0]) * 0.5, (hB[1] + topB[1]) / 2], topB, [topB[0] + (knot[0] - topB[0]) * 0.5, topB[1] + (knot[1] - topB[1]) * 0.6], [knot[0] + SO.w(3), knot[1] + SO.w(4)]], tw, SO.mat('#8a7c62', 'matte', { lit: '#c4b698', shade: '#3a3024' }));
  // the long tail hangs behind the coin, its frayed end showing below the coin's left edge
  const tail = (pts, fr) => { strand(pts, tw * 0.95, TH); const e = pts[pts.length - 1], d0 = [e[0] - pts[pts.length - 2][0], e[1] - pts[pts.length - 2][1]], l0 = Math.hypot(...d0);
    // frayed: a few loose fibres splaying from the cut end, each a different length and angle
    let g2 = ''; fr.forEach(([da, L], k) => { const a = Math.atan2(d0[1], d0[0]) + da * 0.45, s0 = [e[0] - d0[0] / l0 * tw * 0.6 + Math.sin(a) * tw * (k - 1) * 0.25, e[1] - d0[1] / l0 * tw * 0.6 - Math.cos(a) * tw * (k - 1) * 0.25];
      const pts2 = Array.from({ length: 5 }, (_, i) => { const t = i / 4, w2 = Math.sin(t * Math.PI * 1.5 + k) * SO.w(2.2) * t; return [s0[0] + Math.cos(a) * L * u * t - Math.sin(a) * w2, s0[1] + Math.sin(a) * L * u * t + Math.cos(a) * w2]; });
      g2 += `<path d="${SO.sm(pts2, false)}" stroke="#3a3024" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(pts2, false)}" stroke="#d8ccb0" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`; });
    f.raw(g2); };
  mesh(f, O, [...back.quads, ...edge.quads, ...face.quads], { ink: 4.5 });
  { const fp = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, x = rr(a) * Math.cos(a), y = rr(a) * Math.sin(a); if (x * cph + y * sph > xf + bw * 0.4) fp.push(coinPt(x, y)); }
    if (fp.length > 2) { const fD = SO.pd(convexHull(face.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))); f.raw(`<g ${SO.clipTo(f, fD)}><path d="${SO.pd(convexHull(fp))}" fill="#0c1014" opacity="0.28"/></g>`); } }
  // the fold line: a soft crease across the face where it bends (a lit ridge beside a dark line)
  { const cr = Array.from({ length: 16 }, (_, i) => { const t = -R * 0.97 + 2 * R * 0.97 * i / 15, x = (xf + bw * 0.45) * cph - t * sph, y = (xf + bw * 0.45) * sph + t * cph; return Math.hypot(x, y) < R * 0.95 ? coinPt(x, y, 0.00005) : null; }).filter(Boolean);
    f.raw(`<path d="${SO.sm(cr, false)}" stroke="#14181c" stroke-width="${SO.w(5)}" fill="none" opacity="0.75"/><path d="${SO.sm(cr.map(p => [p[0] - SO.w(3.5), p[1] - SO.w(1.5)]), false)}" stroke="#ffffff" stroke-width="${SO.w(2.8)}" fill="none" stroke-linecap="round"/>`); }
  // polished silver on the face: a dark reflection band across it and a hard white specular streak beside it (clipped)
  { const fD = SO.pd(convexHull(face.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))), band = (o2, w, c, op) => { const a = coinPt(-R, o2 - R * 0.4), b = coinPt(R, o2 + R * 0.4); return `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="${SO.w(w)}" opacity="${op}" stroke-linecap="round"/>`; };
    f.raw(`<g ${SO.clipTo(f, fD)}><g filter="url(#${blurF(f, SO.w(3), 'pr')})">${band(-0.0035, 16, '#101418', 0.45)}</g>${band(0.0035, 3.4, '#ffffff', 0.85)}</g>`); }
  // a hard spec along the rim's arris where it faces the key light (one continuous line)
  { const sc = th => V.dot(edge.nrm(th, 0.8), K.L3), ths = Array.from({ length: 200 }, (_, i) => i / 200 * Math.PI * 2).filter(th => sc(th) > 0.55 && edge.nrm(th, 0.8)[2] > 0);
    if (ths.length > 3) { const runs = []; let cur = [ths[0]]; for (let i = 1; i < ths.length; i++) { if (ths[i] - ths[i - 1] > 0.05) { runs.push(cur); cur = []; } cur.push(ths[i]); } runs.push(cur);
      for (const rn of runs) if (rn.length > 4) f.raw(`<path d="${SO.sm(rn.map(th => P(edge.pt(th, 0.9))), false)}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); } }
  // the long cross: each arm two raised lines from near the centre nearly to the rim, worn (broken in places); three
  // worn pellets in each angle (low bumps, each a different size, some nearly gone)
  const raised = pts => { const scr = pts.map(([x, y]) => coinPt(x, y, 0.00008)), lo = pts.map(([x, y]) => coinPt(x, y, 0)).map(p => [p[0] + SO.w(1.2), p[1] + SO.w(1.4)]);
    return `<path d="${SO.sm(lo, false)}" stroke="#1c2024" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.5"/><path d="${SO.sm(scr, false)}" stroke="#f2f6f8" stroke-width="${SO.w(1.5)}" fill="none" stroke-linecap="round" opacity="0.6"/>`; };
  let g = '';
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.12, c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, r0 = 0.0012, r1 = R * (0.84 - 0.05 * (k % 2));
    const line = (o2, ra, rb) => Array.from({ length: 7 }, (_, i) => { const t = ra + (rb - ra) * i / 6; return coinPt(c * t + nx * o2, s * t + ny * o2, 0.00006); });
    // the band's body (a little lighter than the field: its worn top catches more light), its two edges, the groove
    const L = line(0.0012, r0, r1), Rr = line(-0.0012, r0, r1);
    g += `<path d="${SO.pd([...L, ...Rr.reverse()])}" fill="#f4f8fa" opacity="0.32"/>`;
    for (const [o2, col, w, op] of [[0.0012, '#f6f9fa', 2.4, 0.9], [-0.0012, '#1a1e22', 3, 0.75], [0.00005, '#2a3036', 1.6, 0.5]]) {
      const lit = (nx * o2 > 0 ? -1 : 1) * (nx * -0.6 + ny * 0.8), cc = o2 === 0.00005 ? col : (o2 * (nx * -0.6 + ny * -0.8) > 0 ? '#f6f9fa' : '#1a1e22');
      const ra = r0;   // worn: some edges fade out
      g += `<path d="${SO.sm(line(o2, ra, r1), false)}" stroke="${cc}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; } }
  // pellets: three in each angle, worn and uneven
  const pel = (x, y, s) => { const c = coinPt(x, y, 0.00008), rr2 = s * u; return `<ellipse cx="${f1(c[0] + rr2 * 0.25)}" cy="${f1(c[1] + rr2 * 0.3)}" rx="${f1(rr2 * 0.75)}" ry="${f1(rr2)}" fill="#1c2024" opacity="0.28"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr2 * 0.7)}" ry="${f1(rr2 * 0.85)}" fill="#c8d0d4" opacity="0.35"/>`; };
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.12 + Math.PI / 4; for (const [j, [dr, da]] of [[0.66, 0], [0.48, 0.2], [0.48, -0.2]].entries()) { const w = [[1, 0.8, 0.15], [0.7, 1, 0.5], [1.1, 0.2, 0.8], [0.85, 0.4, 1]][k][j]; g += `<g opacity="${f1(0.15 + 0.85 * w / 1.1)}">` + pel(Math.cos(a + da) * R * dr, Math.sin(a + da) * R * dr, 0.00042 * (0.8 + 0.3 * w)) + '</g>'; } }
  f.raw(`<g ${SO.clipTo(f, SO.pd(convexHull(face.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))))}>${g}</g>`);
  { const rimL = k0 => Array.from({ length: 40 }, (_, i) => { const a = k0 + i / 39 * Math.PI; return coinPt(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, 0.00006); });
    f.raw(`<path d="${SO.sm(rimL(Math.PI * 0.55), false)}" stroke="#f4f8fa" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.7"/><path d="${SO.sm(rimL(-Math.PI * 0.45), false)}" stroke="#14181c" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.6"/>`); }
  // the hole: punched through near the rim, its far wall showing as a lit sliver, the thread filling most of it
  const hp = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return coinPt(hole[0] + Math.cos(a) * hr, hole[1] + Math.sin(a) * hr * 1.1); });
  f.raw(`<path d="${SO.sm(hp)}" fill="#0e1114" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.sm(hp.slice(11, 18), false)}" stroke="#c8d0d6" stroke-width="${SO.w(2)}" fill="none"/>`);
  // the front strand: out of the hole, over the face to the top edge, up to the knot
  const hF = coinPt(hole[0], hole[1] - hr * 0.1, 0.0003);
  strand([[hF[0], hF[1]], [(hF[0] + top[0]) / 2 - SO.w(1), (hF[1] + top[1]) / 2], top, [knot[0] - SO.w(3), knot[1] + SO.w(4)]], tw, TH, 'butt');
  // above the knot one taut cord runs straight up (the coin hangs from it, plumb), a slight sway, frayed at its cut end
  tail([[knot[0], knot[1] - SO.w(2)], [knot[0] + 0.0003 * u, knot[1] - 0.0045 * u], [knot[0] - 0.0001 * u, knot[1] - 0.009 * u]], [[-0.5, 0.0022], [0.05, 0.003], [0.55, 0.0018]]);
  const kn = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, rr2 = 0.0012 * u * (1 + 0.08 * Math.sin(a * 2 + 0.5) + 0.05 * Math.sin(a * 3)); return [knot[0] + Math.cos(a) * rr2 * 1.25, knot[1] + Math.sin(a) * rr2]; });
  K.organic(f, kn, TH, { depth: SO.w(4), ink: 3.5, hatch: 0.3 });
  // the knot's turns: two parallel slanted grooves across the lump (the thread wrapped round itself), never crossing
  { let g3 = ''; for (const k of [-0.35, 0.35]) { const c = [knot[0] + k * 0.0012 * u, knot[1]]; g3 += `M${f1(c[0] - 0.0006 * u)} ${f1(c[1] - 0.0009 * u)} Q${f1(c[0] + 0.0001 * u)} ${f1(c[1] - 0.0001 * u)} ${f1(c[0] + 0.0004 * u)} ${f1(c[1] + 0.001 * u)} `; }
    f.raw(`<path d="${g3}" stroke="#3a3022" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round"/>`); }
  return { noFx: true };
} });

// ---- LODESTONE (Uncommon: each Conjunction gives every hero 3 Block). A black magnetic stone, iron filings
// bristling, nails stuck to one side.
// 3D (rule 7): a lump of magnetite 8 cm long: an ellipsoid roughened by noise and cut by seventeen fracture planes (an angular, blocky silhouette) (each a
// flat face with a crisp edge), shaded per facet from its real normal (a dark stone ramp with a little steel-blue
// reflection, K.envCol, a cool fill from the lower right so the shade side keeps its planes, a hard glint where a facet
// mirrors the key), fills softened so the rough surface does not read as low-poly; a cool rim light inside its
// upper-left silhouette and a scatter of tiny metallic glints on its lit faces so the black stone holds on the dark
// panel (F22). Pose {yaw -22, tilt 6, roll -8}. Its poles are its two ends (left and right): dark tapering iron spikes (a few with a hard glint) chain along
// field lines that leave each pole and curl back toward the stone, one dense rounded brush per pole (no outward fan).
// The facets carry pitting and pale grit. Three iron nails cling to it: two lying across its top facets at different angles (contact shadows),
// the third, short, stuck by its head on the right pole and tilted up about 35 degrees off the
// stone's long axis, filings at its tip; the lying nails cast a hard shadow down-right with dark contact points; a little tuft of
// filings on each point. Each nail has a square-ish tapering shank (lit half, shade half, a spec line) and a round
// hammered head seen at an angle (lit and shade facets).
// Anchors: the stone's silhouette from its own mesh (convex hull of its visible facets); the poles are that outline's
// extreme left and right points, the tufts on outline points round them along the outward normal; the lying nails
// from measured surface points (stone.pt) to measured surface points; 
// Layers: far tufts > stone (mesh, ink underlay) > rim light and glints > near tufts > nails (shadow, shank, head) >
// point tufts.
def('rl_lodestone', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(97), O = q(0, 0.045);
  // the stone: an ellipsoid lump (8.4 x 5.6 x 6 cm) roughened by noise and cut by three fracture planes (points past a
  // plane are pressed onto it, so each fracture is a flat face with a crisp edge), posed a little turned and tipped
  const pose = { yaw: -22, tilt: 6, roll: -8 }, W = p => V.rot(p, pose), P = p => [O[0] + p[0], O[1] + p[1]];
  const planes = [[V.norm([-0.55, 0.6, 0.6]), 0.021], [V.norm([0.35, 0.8, 0.5]), 0.022], [V.norm([0.9, -0.25, 0.4]), 0.03], [V.norm([-0.3, -0.85, 0.4]), 0.022], [V.norm([0.1, 0.15, 1]), 0.024], [V.norm([-0.95, 0.2, 0.25]), 0.031], [V.norm([0.85, 0.5, 0.1]), 0.029], [V.norm([0.4, -0.8, 0.45]), 0.022], [V.norm([-0.7, -0.55, 0.45]), 0.026], [V.norm([0.6, 0.2, 0.8]), 0.025], [V.norm([-0.2, 0.95, -0.2]), 0.026], [V.norm([0.3, -0.95, 0.1]), 0.022], [V.norm([-0.6, -0.75, 0.2]), 0.024], [V.norm([0.7, 0.7, 0.15]), 0.026], [V.norm([-0.75, 0.62, 0.1]), 0.026], [V.norm([1, -0.05, 0.1]), 0.033], [V.norm([-1, -0.1, 0.05]), 0.034]];
  const SF = (lat, lon) => { const cl = Math.cos(lat), sl = Math.sin(lat); let p = [0.04 * cl * Math.cos(lon) * (1 + 0.12 * sl), 0.031 * sl, 0.03 * cl * Math.sin(lon)];
    const k = 1 + 0.16 * (fbm(lon * 1.4 + 3, lat * 1.8 + 5, 41) - 0.5) + 0.05 * (noise2(lon * 7, lat * 7, 43) - 0.5) + 0.022 * (noise2(lon * 22, lat * 22, 45) - 0.5); p = V.mul(p, k);
    for (const [n, d] of planes) { const t = V.dot(p, n) - d; if (t > 0) p = V.sub(p, V.mul(n, t)); } return p; };
  const STONE = [[0, '#0c0d0e'], [0.3, '#1a1d20'], [0.5, '#2a3036'], [0.66, '#40484f'], [0.82, '#5a646c'], [0.94, '#727c84'], [1, '#8e98a0']];
  const STEEL = { smooth: true, sky: '#3c4650', sky2: '#56646e', mid: '#20272d', hor: '#0a0c0e', gnd: '#14181c', gnd2: '#1a1e22', spec: '#dce6ee', specAt: 0.96 };
  const stCol = (n, a, b, p) => { const g = 0.05 * (noise2(p[0] * 700, p[1] * 700 + p[2] * 300, 47) - 0.5), back = Math.max(0, V.dot(n, V.norm([0.75, 0.35, 0.55]))) * 0.72;
    let c = mix(ramp(STONE, Math.max(K.lumOf(n), back) + g), envCol(n, STEEL), 0.26); const rf = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]; if (V.dot(V.norm(rf), K.L3) > 0.9) c = mix(c, '#e4eef4', 0.75); return c; };
  const stone = psurf(W, u, SF, -Math.PI / 2, Math.PI / 2, 0, Math.PI * 2, 110, 220, stCol, { flip: true });
  const ol = convexHull(stone.quads.filter(x => x.n[2] > -0.01).flatMap(x => x.p.map(P)));
  const stD = SO.pd(ol);
  // the tufts: spiky clumps of needles along the field from a point on the outline
  const ctr = O;
  const tuft = (p, dir, L, n, seed) => { const rr = K.rngOf(seed); let g = '', hi = '';
    for (let k = 0; k < n; k++) { const sp = (rr() - 0.5) * 0.9, a = Math.atan2(dir[1], dir[0]) + sp, len = L * (0.45 + 0.55 * rr()) * (1 - Math.abs(sp) * 0.6), b0 = [p[0] + (rr() - 0.5) * SO.w(10), p[1] + (rr() - 0.5) * SO.w(10)];
      // each needle chain bends a little along the field (curving toward the other pole)
      const bend = (rr() - 0.5) * 0.4, m = [b0[0] + Math.cos(a) * len * 0.5, b0[1] + Math.sin(a) * len * 0.5], e = [b0[0] + Math.cos(a + bend) * len, b0[1] + Math.sin(a + bend) * len];
      const w = SO.w(1.6 + rr() * 1.4);
      g += `<path d="M${f1(b0[0])} ${f1(b0[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(e[0])} ${f1(e[1])}" stroke="#16181a" stroke-width="${f1(w + SO.w(1.6))}" fill="none" stroke-linecap="round"/>`;
      hi += `<path d="M${f1(m[0])} ${f1(m[1])} L${f1(e[0])} ${f1(e[1])}" stroke="${rr() > 0.5 ? '#aab6be' : '#6a747c'}" stroke-width="${f1(w * 0.45)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g + hi); };
  // points on the outline and their outward normals
  const onOl = t => { const i = ((Math.floor(t * ol.length) % ol.length) + ol.length) % ol.length, a = ol[(i - 1 + ol.length) % ol.length], b = ol[(i + 1) % ol.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; let n = [d[1] / l, -d[0] / l]; const out = [ol[i][0] - ctr[0], ol[i][1] - ctr[1]]; if (n[0] * out[0] + n[1] * out[1] < 0) n = [-n[0], -n[1]]; return [ol[i], n]; };
  // the poles: the outline's extreme left and right points; tufts spread round each
  const iL = ol.reduce((b, p, i) => p[0] < ol[b][0] ? i : b, 0), iR = ol.reduce((b, p, i) => p[0] > ol[b][0] ? i : b, 0);
  const poleT = [iL / ol.length, iR / ol.length];
  // the field at a pole: lines leave the pole and arc back toward the stone's middle above and below. Filings pile
  // on the pole as a dark furry heap and chain along those arcs: short needles each laid along the arc, longer at the
  // pole's centre, irregular in length and spacing (F9)
  // filings: dark iron-grey clumps (each a fuzzy lump of needles: an irregular blob with a few short spikes, a dull
  // lit grain on its upper left) piled on each end and strung out along the field's curved lines, shrinking outward
  const clump = (c, rad, seed) => { const rr = K.rngOf(seed), n = 30, pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rr() * 0.08, sp = rr() < 0.55 ? 1.15 + rr() * 0.45 : 0.82 + rr() * 0.15; pts.push([c[0] + Math.cos(a) * rad * sp, c[1] + Math.sin(a) * rad * sp * 0.8]); }
    return `<path d="${SO.pd(pts)}" fill="#30363c" stroke="#0a0b0c" stroke-width="${SO.w(1.2)}" stroke-linejoin="miter"/><path d="${SO.sm(pts.slice(14, 21).map(p => [p[0] + (c[0] - p[0]) * 0.3, p[1] + (c[1] - p[1]) * 0.3]), false)}" stroke="#6e7880" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`; };
  // filings: short dark iron needles packed tight. On each end they stand up in a dense pile (along the outward
  // normal, longest at the pole), and from the pile they chain out end to end along curved field lines that arc back
  // toward the stone's middle (each chain a tapering bristly ridge, no gaps). Dark grey with a dull lit tip; no white.
  const tuftsAt = (pole, far) => { if (far) return; const [p0, n0] = onOl(pole), rr = K.rngOf(1200 + Math.round(pole * 100)); let g = '', hi = '';
    // a needle: a dark tapering iron spike (wide at its root, a sharp point), a hard glint along its lit side on some
    const needle = (A, ang, len, w) => { const d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]], B = [A[0] + d[0] * len, A[1] + d[1] * len], hw = w * 0.9;
      const tri = [[A[0] + nn[0] * hw, A[1] + nn[1] * hw], B, [A[0] - nn[0] * hw, A[1] - nn[1] * hw]];
      g += `<path d="${SO.pd(tri)}" fill="#1a1d20" stroke="#08090a" stroke-width="${SO.w(1)}" stroke-linejoin="miter"/>`;
      const ls = nn[0] * -0.6 + nn[1] * -0.8 > 0 ? 1 : -1; if (rr() > 0.7) hi += `<path d="M${f1(A[0] + nn[0] * hw * 0.5 * ls + d[0] * len * 0.15)} ${f1(A[1] + nn[1] * hw * 0.5 * ls + d[1] * len * 0.15)} L${f1(A[0] + d[0] * len * 0.75)} ${f1(A[1] + d[1] * len * 0.75)}" stroke="#c8d2d8" stroke-width="${SO.w(1)}" stroke-linecap="round" opacity="0.75"/>`; };
    // one dense brush per pole: field lines leave the pole and arc back toward the stone (upward ones curl up and over,
    // downward ones down and under); filings chain tightly along each line, each needle laid along it, longest lines at
    // the pole's axis, shorter toward the sides; their roots packed on the stone's end
    for (let li = -12; li <= 12; li++) { if (li === 0) continue; const fr = li / 12, [p, n] = onOl(pole + fr * 0.06), base = Math.atan2(n[1], n[0]), off = [p[0] - p0[0], p[1] - p0[1]], sgn = Math.sign(n[0] * off[1] - n[1] * off[0]) || 1;
      let a = base, x = p[0] - n[0] * SO.w(2), y = p[1] - n[1] * SO.w(2); const L = (0.011 - Math.abs(fr) * 0.004) * u, NSg = 8, curl = sgn * (0.17 + Math.abs(fr) * 0.1);   // each strand bends back toward the stone (a closed rounded brush)
      for (let k = 0; k < NSg; k++) { const st = L / NSg * (1 - k * 0.04), wv = SO.w(2.6 - k * 0.16);
        for (let m = 0; m < 3; m++) needle([x + (rr() - 0.5) * SO.w(4), y + (rr() - 0.5) * SO.w(4)], a + (rr() - 0.5) * 0.35, st * (1.4 + rr() * 0.5), wv * 1.15);
        a += curl; x += Math.cos(a) * st; y += Math.sin(a) * st; } }
    f.raw(g + hi); };
  tuftsAt(poleT[0], true); tuftsAt(poleT[1], true);
  // the stone: one mesh (inked silhouette), then pitted grain on its rough faces
  const soft = blurF(f, SO.w(0.7), 'ss');
  mesh(f, O, stone.quads, { ink: 5.5, filter: soft });
  // pitting and grit: small ragged pits (dark, a lit lower lip) and pale grit specks scattered over the lit facets
  { const rp = K.rngOf(161), olD = SO.pd(ol); let g = ''; for (let k = 0; k < 140; k++) { const lat = (rp() - 0.5) * 2.8, lon = rp() * Math.PI * 2, nn = stone.nrm(lat, lon); if (nn[2] < 0.15) continue;
      const c = P(stone.pt(lat, lon)), sz = SO.w(0.8 + rp() * 2.2);
      if (rp() < 0.55) { const pp = Array.from({ length: 6 }, (_, m) => { const a2 = m / 6 * Math.PI * 2 + rp(), k2 = 0.5 + rp() * 0.8; return [c[0] + Math.cos(a2) * sz * 1.3 * k2, c[1] + Math.sin(a2) * sz * k2]; });
        g += `<path d="${SO.pd(pp)}" fill="#060708" opacity="0.75"/><path d="M${f1(c[0] - sz)} ${f1(c[1] + sz * 0.8)} l${f1(sz * 1.8)} ${f1(sz * 0.2)}" stroke="#8a949c" stroke-width="${SO.w(0.9)}" opacity="0.55"/>`; }
      else g += `<rect x="${f1(c[0])}" y="${f1(c[1])}" width="${f1(sz * 0.8)}" height="${f1(sz * 0.6)}" fill="#a8b2ba" opacity="${f1(0.3 + rp() * 0.4)}"/>`; }
    f.raw(`<g ${SO.clipTo(f, olD)}>${g}</g>`); }
  let g = '';
  // the fracture faces' edges catch the light: a thin hard line along each plane's lit rim
  for (const [n, d] of planes.slice(0, 2)) { const pts = []; for (let k = 0; k < 160; k++) { const lon = k / 160 * Math.PI * 2; for (let m = 0; m < 60; m++) { const lat = -Math.PI / 2 + m / 59 * Math.PI, p = SF(lat, lon); if (Math.abs(V.dot(p, n) - d) < 0.0002) { pts.push(P(W(V.mul([p[0], -p[1], p[2]], u)))); break; } } } }
  // a cool rim light inside the silhouette's upper-left edge (F22)
  { const n = ol.length, lit = ol.map((p, i) => { const a = ol[(i - 1 + n) % n], b = ol[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, nO = [d[1] / l, -d[0] / l], o = [p[0] - O[0], p[1] - O[1]], sg = nO[0] * o[0] + nO[1] * o[1] > 0 ? 1 : -1; return (nO[0] * sg * -0.6 + nO[1] * sg * -0.8) > 0.35; });
    let run = []; for (let i = 0; i <= n; i++) { if (lit[i % n]) run.push(ol[i % n]); else if (run.length) { if (run.length > 1) g += `<path d="${SO.pd(run.map(p => [p[0] + (O[0] - p[0]) * 0.035, p[1] + (O[1] - p[1]) * 0.05]), false)}" stroke="#8a9cac" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`; run = []; } }
    if (run.length > 1) g += `<path d="${SO.pd(run.map(p => [p[0] + (O[0] - p[0]) * 0.035, p[1] + (O[1] - p[1]) * 0.05]), false)}" stroke="#8a9cac" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
  for (let k = 0; k < 45; k++) { const lat = (r() - 0.5) * 2.6, lon = 0.2 + r() * 2.8, nn = stone.nrm(lat, lon); if (nn[2] < 0.2 || K.lumOf(nn) < 0.6) continue; const c = P(stone.pt(lat, lon)), sz = SO.w(0.6 + r() * 1.1);
    g += `<rect x="${f1(c[0] - sz)}" y="${f1(c[1] - sz * 0.6)}" width="${f1(sz * 2)}" height="${f1(sz * 1.2)}" transform="rotate(${f1(r() * 90)} ${f1(c[0])} ${f1(c[1])})" fill="#b8c8d4" opacity="${f1(0.3 + r() * 0.4)}"/>`; }
  f.raw(`<g ${SO.clipTo(f, stD)}>${g}</g>`);
  // the near tufts at both poles
  tuftsAt(poleT[0], false); tuftsAt(poleT[1], false);
  // the nails: square iron shanks tapering to a point, a flat square head; dark iron with a lit edge and a spec
  const IRN = SO.mat('#9aa0a6', 'metal', { lit: '#eef2f4', shade: '#3a3e44' });
  const nail = (head, ang, L, hw, o3 = {}) => { const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]], tip = [head[0] + d[0] * L, head[1] + d[1] * L], w0 = 0.0032 * u, w1 = 0.0008 * u;
    const sh = [[head[0] + n[0] * w0 / 2, head[1] + n[1] * w0 / 2], [tip[0] - d[0] * 0.004 * u + n[0] * w1, tip[1] - d[1] * 0.004 * u + n[1] * w1], tip, [tip[0] - d[0] * 0.004 * u - n[0] * w1, tip[1] - d[1] * 0.004 * u - n[1] * w1], [head[0] - n[0] * w0 / 2, head[1] - n[1] * w0 / 2]];
    if (o3.lying) f.raw(`<path d="M${f1(head[0] + SO.w(5))} ${f1(head[1] + SO.w(7))} L${f1(tip[0] + SO.w(3))} ${f1(tip[1] + SO.w(4))}" stroke="#050506" stroke-width="${f1(w0 * 1.0)}" stroke-linecap="round" opacity="0.75"/><circle cx="${f1(head[0] + SO.w(2))}" cy="${f1(head[1] + SO.w(4))}" r="${f1(hw * 0.9)}" fill="#030303" opacity="0.8"/><circle cx="${f1(tip[0] + SO.w(1))}" cy="${f1(tip[1] + SO.w(1.5))}" r="${f1(w0 * 0.6)}" fill="#030303" opacity="0.8"/>`);
    const sd = SO.pd(sh), litSide = n[0] * -0.6 + n[1] * -0.8 > 0 ? 1 : -1;
    // the shank: two faces (the square section seen on its corner): lit half and shade half, an ink outline
    const half = [[head[0], head[1]], [tip[0] - d[0] * 0.004 * u, tip[1] - d[1] * 0.004 * u], tip];
    f.raw(`<path d="${sd}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/><path d="${sd}" fill="${IRN.sh}"/><path d="${SO.pd([...half, ...[sh[litSide > 0 ? 0 : 4], sh[litSide > 0 ? 1 : 3]].reverse()])}" fill="${IRN.mid}"/><path d="M${f1(head[0] + n[0] * w0 * 0.3 * litSide)} ${f1(head[1] + n[1] * w0 * 0.3 * litSide)} L${f1(tip[0] - d[0] * 0.006 * u)} ${f1(tip[1] - d[1] * 0.006 * u)}" stroke="#e8eef0" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`);
    // the head: a hammered round head across the shank's end, seen at an angle (an oval with its rim's thickness)
    const hc = [head[0] - d[0] * hw * 0.25, head[1] - d[1] * hw * 0.25], ell = (k, dz) => Array.from({ length: 24 }, (_, i2) => { const a = i2 / 24 * Math.PI * 2; return [hc[0] + n[0] * Math.cos(a) * hw * k + d[0] * (Math.sin(a) * hw * 0.42 * k + dz), hc[1] + n[1] * Math.cos(a) * hw * k + d[1] * (Math.sin(a) * hw * 0.42 * k + dz)]; });
    const back = ell(1, hw * 0.35), frnt = ell(1, 0);
    f.raw(`<path d="${SO.sm(back)}" fill="${IRN.sh}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><path d="${SO.sm(frnt)}" fill="${IRN.mid}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><path d="${SO.pd([hc, ...frnt.slice(12, 20)])}" fill="${IRN.lit}" opacity="0.8"/><path d="${SO.pd([hc, ...frnt.slice(0, 8)])}" fill="${IRN.sh}" opacity="0.7"/><path d="${SO.sm(frnt.slice(13, 21), false)}" stroke="#f4f8fa" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`);
    return tip; };
  // the nails cling flat to the stone's front: two lying across its front faces at different angles (each held along
  // its length, its head and point both on the stone), a third stuck by its head under the right pole, hanging along
  // the field toward the stone; a small tuft of filings on each point
  const sp = (lat, lon) => P(stone.pt(lat, lon)), dirTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // two lying across the top facets (heads left, points right, at different angles; contact shadows), and one held by its
  // head at the right pole, its shank standing out along the field past the stone's silhouette
  { const a = sp(0.78, 2.3), b = sp(0.45, 1.05); const t = nail(a, dirTo(a, b), dist(a, b), 0.0036 * u, { lying: true }); f.raw(clump(t, 0.0011 * u, 913)); }
  { const a = sp(-0.45, 1.75); const t = nail(a, -0.55, 0.026 * u, 0.0036 * u, { lying: true }); f.raw(clump(t, 0.0011 * u, 914)); }
  { const [pr, pn] = onOl(poleT[1]); const t = nail([pr[0] + pn[0] * 0.004 * u, pr[1] + pn[1] * 0.004 * u], Math.atan2(pn[1], pn[0]) - 0.62, 0.016 * u, 0.0042 * u); f.raw(clump(t, 0.0014 * u, 912)); }
  return { noFx: true };
} });

// ---- COPPER COIL (Uncommon: Static also deals its damage at the end of each round). Green-tarnished copper wire
// wound on a wooden spool.
// 3D (rule 7): a turned oak spool (two flanges 5.8 cm across and 7 mm thick, a core between them 7 cm long) with
// copper wire wound on it in close turns, filled to 4.2 cm across. The wire's turns run round the core as a shallow
// helix (parallel, never crossing: F10); the outer layer stops short of the upper flange, where the wire leaves the
// coil and springs free in one widening arc down to the lower left, ending in a bright cut end, a small cold spark jumping off it (Static). The
// copper is shaded as polished metal (a lit stripe toward the key, a dark reflection, a hard spec on each turn) and
// tarnished: green verdigris crusted in mottled patches sunk in the grooves (noisy edges, a darker line where they
// sink in, a few irregular paler grains), thickest near the flanges. The
// flanges show their edges and the upper one its outer face: oak, a straight grain across the face (a plank's grain,
// never rings round a centre: eye rule), the core's square spindle hole recessed in it
// (dark bottom, far walls lit, near walls in shade). Pose: the spool's axis
// stood up, the camera a little above (tilt 24), then the whole turned 52 degrees in the picture (roll -52) so it lies
// on a diagonal, upper flange to the upper left. Anchors: every part on the spool's axis; each turn's front half from
// the helix at its height (radius = the layer's radius); the verdigris on measured turn points; the loose end from
// the last turn's measured end; the spark from the wire's tip. Layers: lower flange (edge) > wire turns (far to near:
// the inner layer's step, then the outer layer) > verdigris > upper flange (edge, face, plug, grain) > loose loops >
// cut end > spark.
def('rl_copper_coil', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(71), pose = { tilt: 24, roll: -52 }, W = p => V.rot(p, pose), O = q(0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const L3 = (x, y, z) => P(W([x * u, -y * u, z * u]));
  const Rf = 0.029, ft = 0.007, Hc = 0.035, Rw = 0.021, pitch = 0.0031;
  // oak: matte, a warm ramp; grain from noise along the plank direction
  const OAK = [[0, '#1a0f08'], [0.3, '#3e2614'], [0.55, '#6a4426'], [0.78, '#9a6c42'], [1, '#c89a68']];
  const oak = (n, s, th, p) => ramp(OAK, K.lumOf(n) + 0.12 * (noise2(p[0] * 0.08, p[2] * 0.9 + p[1] * 0.2, 61) - 0.5));
  // a flange: its rim (a short cylinder, edges rounded) from y0 to y1
  const flange = (y0, y1) => revolve(W, u, (s, th) => Rf - 0.0015 * Math.pow(Math.abs(2 * s - 1), 4) + 0.0004 * Math.sin(th * 5), (s, th) => y0 + (y1 - y0) * s, 8, 120, oak);
  const lower = flange(-Hc - ft, -Hc), upper = flange(Hc, Hc + ft);
  // the lower flange's inner face (toward the coil): a disc seen past the wire, and its rim
  const lowFace = revolve(W, u, (s2, th) => s2 * (Rf - 0.0015), () => -Hc, 6, 120, (n, s2, th, p) => ramp(OAK, K.lumOf(n) * 0.85 + 0.1 * (noise2(p[0] * 0.08, p[2] * 0.9, 61) - 0.5)), { flip: true });
  mesh(f, O, [...lower.quads, ...lowFace.quads], { ink: 5.5 });
  // the core between the flanges, behind the wire (only its ends show)
  // the wire: the inner layer (complete, its top turns showing above the outer layer's last turn), then the outer
  const CU = SO.mat('#b4683a', 'metal', { lit: '#ffc494', shade: '#4a200c' });
  const turnPts = (y, rad) => Array.from({ length: 41 }, (_, i) => { const th = -0.06 + (Math.PI + 0.12) * i / 40, yy = y + pitch * th / (Math.PI * 2); return L3(Math.cos(th) * rad, yy, Math.sin(th) * rad); });
  const nT = Math.floor((2 * Hc - pitch) / pitch), wpx = pitch * u * 1.02, yTurn = k => -Hc + pitch * 0.55 + k * pitch;
  const outerStop = nT - 5;   // the outer layer ends five turns short of the upper flange
  // one turn of wire: a thin ink edge (the grooves between turns), the shade, the base set toward the light, a lit
  // stripe and a hard spec (copper mirrors: a dark reflection between the lit stripe and the shade)
  const wire = (pts, w, m) => { const d = SO.sm(pts, false), off = k => `transform="translate(${f1(-0.6 * w * k)},${f1(-0.8 * w * k)})"`, id = `rl3w${f1(pts[0][0])}_${f1(pts[0][1])}_${(f._rl3w = (f._rl3w || 0) + 1)}`.replace(/[.-]/g, '_');
    f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(w)}" stroke-linecap="round"/></mask>`);
    f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(w + SO.w(2.6))}" stroke-linecap="round"/><g mask="url(#${id})"><path d="${d}" fill="none" stroke="${m.sh}" stroke-width="${f1(w)}"/><path d="${d}" ${off(0.12)} fill="none" stroke="${m.mid}" stroke-width="${f1(w * 0.8)}"/><path d="${d}" ${off(0.2)} fill="none" stroke="${mix(m.mid, m.sh, 0.6)}" stroke-width="${f1(w * 0.22)}"/><path d="${d}" ${off(0.32)} fill="none" stroke="${m.lit}" stroke-width="${f1(w * 0.3)}"/><path d="${d}" ${off(0.38)} fill="none" stroke="#fff4e8" stroke-width="${f1(w * 0.1)}"/></g>`); };
  const turns = [];
  for (let k = outerStop - 1; k < nT; k++) turns.push({ pts: turnPts(yTurn(k), Rw - pitch * 0.9), y: yTurn(k), inner: true });
  for (let k = 0; k < outerStop; k++) turns.push({ pts: turnPts(yTurn(k) + pitch * 0.5, Rw), y: yTurn(k) + pitch * 0.5 });
  // far to near: in this pose the lower flange end is nearer the bottom right; sort by the turn's mid depth
  const zMid = t => W([0, -t.y * u, Rw * u])[2];
  turns.sort((a, b) => zMid(a) - zMid(b)).forEach(t => wire(t.pts, wpx, t.inner ? SO.mat('#8a4c2a', 'metal', { lit: '#d89a6e', shade: '#2a1206' }) : CU));
  // the band of turns as one region (for the tarnish): the outline of all turns' front halves
  const band = [...turnPts(yTurn(0), Rw + pitch * 0.5), ...turnPts(yTurn(outerStop - 1) + pitch * 0.5, Rw + pitch * 0.5).reverse()];
  // verdigris: green crust in patches, in the grooves between turns and thickest near the flanges; each patch a soft
  // irregular crust with a lighter granular top (F26), following the turns' curve
  const VG = blurF(f, SO.w(1.6), 'vg');
  let g = '';
  // in the grooves: a crust laid along the groove between two turns over a stretch of its arc, thicker in its middle,
  // with paler grains on top; more of it near the flanges (where damp collects)
  const spots = [[1, 0.5], [2, 1.9], [3, 1.2], [5, 2.4], [6, 0.4], [8, 1.6], [11, 0.9], [13, 2.2], [15, 0.3], [outerStop - 2, 1.4], [outerStop - 3, 0.6], [outerStop - 2, 2.3], [outerStop - 4, 1.9], [0, 1.0], [0, 2.2]];
  for (const [kq, thc] of spots) { const th1 = thc - 0.2 - r() * 0.3, th2 = thc + 0.2 + r() * 0.4;
    const y = yTurn(Math.max(0, kq)) + pitch, arc = Array.from({ length: 12 }, (_, i) => { const th = th1 + (th2 - th1) * i / 11; return L3(Math.cos(th) * (Rw + 0.0004), y + pitch * th / (Math.PI * 2), Math.sin(th) * (Rw + 0.0004)); });
    const ph0 = r() * 10, wv = t => SO.w(3 + 11 * Math.sin(Math.PI * t) * (0.55 + 0.6 * noise2(t * 6 + ph0, ph0, 151))), up = sideLine(arc, wv, 0.5), dn = sideLine(arc, wv, -0.5);
    g += `<path d="${SO.sm([...up, ...dn.reverse()])}" fill="#3a7660" opacity="0.9" filter="url(#${VG})"/>`;
    g += `<path d="${SO.sm(arc, false)}" stroke="#1e3e30" stroke-width="${SO.w(3)}" fill="none" opacity="0.6" filter="url(#${VG})"/>`;
    const ng = 3 + Math.floor(r() * 5); for (let m = 0; m < ng; m++) { const t = 0.15 + r() * 0.7, ia = Math.floor(t * 11), o2 = (r() - 0.5) * 0.7, p = [up[ia][0] * (0.5 + o2) + dn[ia][0] * (0.5 - o2), up[ia][1] * (0.5 + o2) + dn[ia][1] * (0.5 - o2)], rr2 = SO.w(0.8 + r() * 2);
      g += `<path d="${SO.pd(Array.from({ length: 5 }, (_, k) => { const a = k / 5 * Math.PI * 2 + r(); return [p[0] + Math.cos(a) * rr2 * (0.6 + r() * 0.6), p[1] + Math.sin(a) * rr2 * (0.6 + r() * 0.6)]; }))}" fill="${r() > 0.5 ? '#94ccb0' : '#5a9a7e'}" opacity="0.85"/>`; } }
  f.raw(`<g ${SO.clipTo(f, SO.sm(band))}>${g}</g>`);
  // the upper flange: its rim, then its outer face (a flat disc with a straight grain and the core's square plug)
  mesh(f, O, upper.quads, { ink: 5.5 });
  const fy = Hc + ft, face = Array.from({ length: 72 }, (_, i) => { const th = i / 72 * Math.PI * 2, rr = Rf - 0.0015 + 0.0004 * Math.sin(th * 5); return L3(Math.cos(th) * rr, fy, Math.sin(th) * rr); });
  const fD = SO.sm(face), nUp = W([0, -1, 0]), fcol = ramp(OAK, K.lumOf(nUp));
  let gg = `<path d="${fD}" fill="${fcol}"/>`;
  // grain: long wavering lines across the face in one direction (a plank), unevenly spaced, some darker
  for (let k = 0; k < 13; k++) { const off = -Rf + (k + 0.3 + 0.5 * r()) * (2 * Rf / 13), pts = Array.from({ length: 9 }, (_, i) => { const t = -Rf + i * Rf / 4; return L3(t, fy, off + 0.0007 * Math.sin(t * 160 + k)); });
    gg += `<path d="${SO.sm(pts, false)}" stroke="${r() > 0.6 ? '#3a2412' : '#5a3a20'}" stroke-width="${SO.w(1 + r() * 1.4)}" fill="none" opacity="0.75"/>`; }
  // the face lighter toward the key (a soft ramp), darker toward its far edge
  { const b = K.E.bbox(face), id = `rl3cf${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#f0d2a8" stop-opacity="0.35"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>`); gg += `<path d="${fD}" fill="url(#${id})"/>`; }
  // the plug: the core's end, square-cut, a hair proud, its own grain across it the other way
  const pl = [[-0.0075, -0.0075], [0.0075, -0.0075], [0.0075, 0.0075], [-0.0075, 0.0075]].map(([x, z]) => { const a = 0.35, X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a); return L3(X, fy + 0.0006, Z); });
  { const dn2 = W([0, 1, 0]), dep = 0.006 * u, bot = pl.map(p => [p[0] + dn2[0] * dep, p[1] + dn2[1] * dep]), cpl = pl.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
    gg += `<path d="${SO.pd(pl)}" fill="#120a04"/>`;
    // each inner wall: between a rim edge and the same edge pushed down; lit if it faces the key (on the far side)
    for (let k = 0; k < 4; k++) { const a = pl[k], b = pl[(k + 1) % 4], w = [a, b, bot[(k + 1) % 4], bot[k]], m = [(a[0] + b[0]) / 2 - cpl[0], (a[1] + b[1]) / 2 - cpl[1]], lit = m[1] < 0 || m[0] > 0.004 * u;
      gg += `<g ${SO.clipTo(f, SO.pd(pl))}><path d="${SO.pd(w)}" fill="${lit ? (m[1] < 0 ? '#7a5434' : '#4a3018') : '#1a0e06'}"/></g>`; }
    gg += `<path d="${SO.pd(pl)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="${SO.pd([pl[2], pl[3], pl[0]], false)}" stroke="#e0b888" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`; }
  f.raw(`<g ${SO.clipTo(f, fD)}>${gg}</g><path d="${fD}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  // the rim's lit arris on the face's near edge
  f.raw(`<path d="${SO.sm(face.slice(24, 50), false)}" stroke="#e8c494" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  // the loose end: from the last outer turn's end the wire springs out in two open loops, then a short straight end
  const k0 = outerStop - 1, th0 = Math.PI + 0.06, y0 = yTurn(k0) + pitch * 0.5 + pitch * th0 / (Math.PI * 2);
  const loose = []; for (let i = 0; i <= 60; i++) { const t = i / 60, th = Math.PI - 0.25 * Math.sin(t * Math.PI * 1.4), rad = Rw + 0.0004 + 0.03 * sstep(t), y = y0 - 0.012 * t + 0.006 * Math.sin(t * Math.PI); loose.push(L3(Math.cos(th) * rad, y, Math.sin(th) * rad)); }
  const endA = loose[loose.length - 1], endB = [endA[0] - 0.002 * u, endA[1] + 0.005 * u];
  const looseZ = i => 1;
  // draw the loose wire in runs: behind-the-coil parts first were already hidden; here the front runs (z > 0) only
  let run = []; const runs = []; loose.forEach((p, i) => { if (looseZ(i) > -0.25 || i > 40) run.push(p); else if (run.length) { runs.push(run); run = []; } }); if (run.length) runs.push(run);
  runs.forEach((rn, i) => wire(i === runs.length - 1 ? [...rn, endB] : rn, wpx * 0.95, CU));
  // the cut end: bright bare copper
  f.raw(`<circle cx="${f1(endB[0])}" cy="${f1(endB[1])}" r="${f1(wpx * 0.42)}" fill="#ffe2c0" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  // the spark: a small cold blue-white crackle jumping off the tip, a soft glow round it
  const sp0 = [endB[0], endB[1] - wpx * 0.4], sg = blurF(f, SO.w(6), 'sp');
  const zz = [sp0, [sp0[0] + SO.w(8), sp0[1] - SO.w(10)], [sp0[0] + SO.w(2), sp0[1] - SO.w(18)], [sp0[0] + SO.w(12), sp0[1] - SO.w(30)], [sp0[0] + SO.w(7), sp0[1] - SO.w(36)]];
  const br = [zz[2], [zz[2][0] - SO.w(9), zz[2][1] - SO.w(6)], [zz[2][0] - SO.w(12), zz[2][1] - SO.w(15)]];
  f.raw(`<circle cx="${f1(sp0[0] + SO.w(4))}" cy="${f1(sp0[1] - SO.w(16))}" r="${SO.w(22)}" fill="#9cd0ff" opacity="0.4" filter="url(#${sg})"/><path d="${SO.pd(zz, false)}" stroke="#6aa8e0" stroke-width="${SO.w(5)}" fill="none" stroke-linejoin="miter" opacity="0.8"/><path d="${SO.pd(br, false)}" stroke="#6aa8e0" stroke-width="${SO.w(3.6)}" fill="none" opacity="0.7"/><path d="${SO.pd(zz, false)}" stroke="#f2faff" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="miter"/><path d="${SO.pd(br, false)}" stroke="#f2faff" stroke-width="${SO.w(1.4)}" fill="none"/>`);
  return { noFx: true };
} });

// ---- CRACKED PRISM (Uncommon: a foe with 3+ different courses takes 25% more from hits). A triangular glass prism
// with a crack, faint colours in the glass.
// 3D (rule 7): a clear glass prism 6.2 cm long, its section an equilateral triangle 4.6 cm on a side (squat, so its triangle leads the silhouette), lying on one long
// face, turned (yaw 50) so its near end's triangle faces us broadly at the lower left and its length runs away to the upper
// right, seen a little from above (tilt 14). Glass is drawn as glass, partly see-through (faces at 55-65% opacity, the panel showing through), the far
// end's triangle refracted through the near end face (shifted and drawn in); the end facing the key pale, the long faces darker (they mirror the dark room), each in
// its own value step, lighter toward the key,
// its far faces and far edges seen faintly through it, the edges' thickness showing as darker bands just inside
// each face's rim, one sharp white catch-light on the arris that faces the light best, the other lit arrises a dim pale line;
// the reflection streaks set differently on each face so they break at the edge. A crack runs right across the prism at
// 40% of its length on a slant: where it meets the surfaces it is a jagged line opened into a narrow gap (F16), and
// inside the glass the crack's plane shows as a pale silvery sheet (a crack in glass mirrors the light); a chip is
// broken out of the top arris where the crack reaches it. Faint spectral colours (violet, blue, green, yellow, a little
// orange; no red) fan through the glass from the crack toward the far end. Anchors: every point in the prism's own
// frame through one pose; the crack plane cut through the three faces (its traces measured on each face); the chip at
// the crack's top end; the colours clipped to the faces they lie in, starting at the crack. Layers: back faces and
// far edges (faint) > front faces (tint, thickness bands) > colours > crack sheet > crack traces > chip > arris lights > ink.
def('rl_cracked_prism', { size: 0.13, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 50, tilt: 14, roll: -4 }, W = p => V.rot(p, pose), O = q(0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const s = 0.046, L = 0.062, h = s * Math.sqrt(3) / 2;
  // section corners (local y up, z toward us): the apex up, the base on the table
  const sec = [[0, h * 2 / 3, 0], [0, -h / 3, s / 2], [0, -h / 3, -s / 2]];   // [x unused, y, z]
  const v3 = (x, k) => [x, sec[k][1], sec[k][2]];
  const toS = p => W([p[0] * u, -p[1] * u, p[2] * u]), toP = p => P(toS(p));
  const xs = [-L / 2, L / 2];
  // faces: three long rectangles (between corner k and k+1) and two ends
  const faces = [];
  for (let k = 0; k < 3; k++) { const a = k, b = (k + 1) % 3, quad = [v3(xs[0], a), v3(xs[1], a), v3(xs[1], b), v3(xs[0], b)];
    const mid = [0, (sec[a][1] + sec[b][1]) / 2, (sec[a][2] + sec[b][2]) / 2], n = V.norm(toS([0, mid[1], mid[2]])); faces.push({ pts: quad, n, k }); }
  for (const [x, sg] of [[xs[0], -1], [xs[1], 1]]) faces.push({ pts: [0, 1, 2].map(k => v3(x, k)), n: V.norm(W([sg, 0, 0])), end: sg });
  const front = faces.filter(fc => fc.n[2] > 0), back = faces.filter(fc => fc.n[2] <= 0);
  const outline = convexHull(faces.flatMap(fc => fc.pts.map(toP))), olD = SO.pd(outline);
  // the crack: a plane across the prism at 40% of its length, slanted; its trace on each long face is jagged
  const xc = -L / 2 + L * 0.4, cn = V.norm([1, 0.35, -0.3]);   // plane through [xc, 0, 0] with normal cn
  const crackX = (y, z) => xc - (cn[1] * y + cn[2] * z) / cn[0];
  const rr = K.rngOf(19), jag = Array.from({ length: 40 }, () => (rr() - 0.5) * 0.0034);
  const trace = (a, b) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, y = sec[a][1] + (sec[b][1] - sec[a][1]) * t, z = sec[a][2] + (sec[b][2] - sec[a][2]) * t; return [crackX(y, z) + jag[(a * 13 + i) % 40] * (i % 12 ? 1 : 0), y, z]; });
  // 1. back faces seen through the glass: faint, and their edges faint
  let g = '';
  for (const fc of back) g += `<path d="${SO.pd(fc.pts.map(toP))}" fill="#2a4048" opacity="0.5"/>`;
  f.raw(`<path d="${olD}" fill="#3c5660" opacity="0.5"/>` + g);
  const backEdges = []; for (const fc of back) for (let i = 0; i < fc.pts.length; i++) backEdges.push([fc.pts[i], fc.pts[(i + 1) % fc.pts.length]]);
  f.raw(backEdges.map(([a, b]) => `<path d="M${toP(a).map(f1).join(' ')} L${toP(b).map(f1).join(' ')}" stroke="#c4e0e8" stroke-width="${SO.w(2.2)}" opacity="0.42"/>`).join(''));
  // 2. the front faces: a cool tint lighter toward the key, a darker band inside each rim (the glass's thickness)
  const tint = n => { const l = K.lumOf(n), lq = Math.round(l * 4) / 4; return ramp([[0, '#14242a'], [0.25, '#24404a'], [0.5, '#3e6270'], [0.75, '#86aebc'], [1, '#d4ecf2']], lq * 0.75 + l * 0.25); };
  for (const fc of front) { const sp = fc.pts.map(toP), d = SO.pd(sp), b = K.E.bbox(sp), id = `rl3pr${f.o.seed}_${faces.indexOf(fc)}`, c = fc.end !== undefined ? mix(tint(fc.n), '#e4f4f8', 0.3) : mix(tint(fc.n), '#1a323c', 0.4);   // the end catches the key; the long faces mirror the dark room
    f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.35)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#0e1a20', 0.45)}"/></linearGradient>`);
    const inner = sp.map(p => { const cc = sp.reduce((a, q2) => [a[0] + q2[0] / sp.length, a[1] + q2[1] / sp.length], [0, 0]); return [p[0] + (cc[0] - p[0]) * 0.1, p[1] + (cc[1] - p[1]) * 0.16]; });
    // internal reflections: a bright streak and a dark streak running along the face (glass shows the room bent in it)
    const along = (t, w) => { const A2 = sp[0], B2 = sp[1], C2 = sp[2], D2 = sp[3] || sp[2]; return [[A2[0] + (D2[0] - A2[0]) * t, A2[1] + (D2[1] - A2[1]) * t], [B2[0] + (C2[0] - B2[0]) * t, B2[1] + (C2[1] - B2[1]) * t]]; };
    const fk = faces.indexOf(fc), refl = fc.end === undefined ? (fk % 2 ? [[0.22, '#0e1a1e', 9, 0.35], [0.66, '#ffffff', 4, 0.3]] : [[0.4, '#ffffff', 5, 0.3], [0.7, '#0e1a1e', 8, 0.4]]).map(([t, c2, w, op]) => { const [a2, b2] = along(t); return `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="${c2}" stroke-width="${SO.w(w)}" opacity="${op}" filter="url(#${blurF(f, SO.w(1.5), 'rf')})"/>`; }).join('') : '';
    f.raw(`<path d="${d}" fill="url(#${id})" opacity="${fc.end !== undefined ? 0.66 : 0.56}"/><g ${SO.clipTo(f, d)}>${refl}<path d="${d}" fill="none" stroke="#0e1a20" stroke-width="${SO.w(10)}" opacity="0.5"/><path d="${SO.pd(inner)}" fill="none" stroke="#e8f8fc" stroke-width="${SO.w(1.6)}" opacity="0.22"/></g>`); }
  // the far end's triangle seen through the near end face: its edges refracted (shifted and drawn in toward the near
  // face's centre), pale and thin, clipped to the near end
  { const nearEnd = front.find(fc => fc.end !== undefined); if (nearEnd) { const far = faces.find(fc => fc.end !== undefined && fc !== nearEnd), np = nearEnd.pts.map(toP), cc = np.reduce((a, p) => [a[0] + p[0] / 3, a[1] + p[1] / 3], [0, 0]);
    const fp = far.pts.map(toP).map(p => [cc[0] + (p[0] - cc[0]) * 0.55 + SO.w(6), cc[1] + (p[1] - cc[1]) * 0.55 - SO.w(4)]);
    f.raw(`<g ${SO.clipTo(f, SO.pd(np))}><path d="${SO.pd(fp)}" fill="none" stroke="#dcf0f6" stroke-width="${SO.w(1.8)}" opacity="0.55"/><path d="${SO.pd(fp.map(p => [p[0] + SO.w(2), p[1] + SO.w(1)]))}" fill="none" stroke="#0e1a20" stroke-width="${SO.w(1.4)}" opacity="0.4"/></g>`); } }
  // 3. the colours: soft spectral bands fanning from the crack toward the far end inside the lit faces
  const sb = blurF(f, SO.w(5), 'sp'), cols = ['#8a6ad0', '#5a8ae6', '#5cc08a', '#e2d060', '#e8a048'];
  for (const fc of front.filter(x => x.end === undefined)) { const d = SO.pd(fc.pts.map(toP)); let gg = '';
    cols.forEach((c, i) => { const y0 = -h / 3 + h * (0.12 + i * 0.13), pts = [[crackX(y0, 0) + 0.002, y0, 0], [L / 2 - 0.004, y0 + h * 0.08 + i * h * 0.05, 0]];
      const a = fc.pts, k = fc.k, A0 = sec[k], B0 = sec[(k + 1) % 3], onF = (x, t) => [x, A0[1] + (B0[1] - A0[1]) * t, A0[2] + (B0[2] - A0[2]) * t];
      const t0 = 0.2 + i * 0.13, band = [onF(crackX(A0[1] + (B0[1] - A0[1]) * t0, A0[2] + (B0[2] - A0[2]) * t0) + 0.002, t0), onF(L / 2 - 0.003, Math.max(0, t0 - 0.12)), onF(L / 2 - 0.003, Math.min(1, t0 + 0.08)), onF(crackX(A0[1] + (B0[1] - A0[1]) * (t0 + 0.06), A0[2] + (B0[2] - A0[2]) * (t0 + 0.06)) + 0.002, t0 + 0.06)].map(toP);
      gg += `<path d="${SO.pd(band)}" fill="${c}" opacity="0.38" filter="url(#${sb})"/>`; });
    f.raw(`<g ${SO.clipTo(f, d)}>${gg}</g>`); }
  // 4. the crack's plane inside the glass: a pale silvery sheet bounded by its three traces
  const tr = [trace(0, 1), trace(1, 2), trace(2, 0)];
  const sheet = [...tr[0], ...tr[1], ...tr[2]].map(toP);
  { const b = K.E.bbox(sheet), id = `rl3cs${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#f4fcff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#c8e0e8" stop-opacity="0.15"/><stop offset="1" stop-color="#f4fcff" stop-opacity="0.4"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(sheet)}" fill="url(#${id})"/>`); }
  // 5. the crack where it breaks each front face: a jagged gap with an inner face (a dark line, a bright lip on its lit side)
  for (const fc of front.filter(x => x.end === undefined)) { const t = tr[fc.k].map(toP);
    f.raw(`<path d="${SO.pd(t, false)}" stroke="#0c161a" stroke-width="${SO.w(4.2)}" fill="none" stroke-linejoin="miter"/><path d="${SO.pd(t.map(p => [p[0] - SO.w(2.6), p[1] - SO.w(1)]), false)}" stroke="#f6fdff" stroke-width="${SO.w(1.8)}" fill="none" stroke-linejoin="miter" opacity="0.9"/>`); }
  // 6. the chip out of the top arris where the crack reaches it: a small conchoidal scoop (a dished facet, lit inside)
  const apexAt = x => toP([x, sec[0][1], sec[0][2]]), cx = crackX(sec[0][1], sec[0][2]);
  const chip = [apexAt(cx - 0.007), toP([cx - 0.003, sec[0][1] - 0.004, sec[0][2] + 0.002]), toP([cx + 0.001, sec[0][1] - 0.006, sec[0][2] + 0.0035]), toP([cx + 0.004, sec[0][1] - 0.0025, sec[0][2] + 0.0015]), apexAt(cx + 0.006)];
  { const b = K.E.bbox(chip), id = `rl3ch${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#0e1a20"/><stop offset="0.6" stop-color="#3e5e6a"/><stop offset="1" stop-color="#c8e4ec"/></linearGradient>`);
    // a conchoidal scoop: dark where it falls away from the light, its lower rim lit, two ripple lines inside
    f.raw(`<path d="${SO.sm(chip)}" fill="url(#${id})" opacity="0.9"/><path d="${SO.sm(chip.slice(1, 5), false)}" stroke="#f4fcff" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.9"/><path d="${SO.sm(chip.map((p, i) => [p[0] + (chip[2][0] - p[0]) * 0.45, p[1] + (chip[2][1] - p[1]) * 0.45]).slice(0, 4), false)}" stroke="#a8c8d2" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`); }
  // 7. the arrises: hard white catch-lights on the edges that face the light, thin dark on the rest; then the ink
  const edges = []; for (const fc of front) for (let i = 0; i < fc.pts.length; i++) edges.push([fc.pts[i], fc.pts[(i + 1) % fc.pts.length]]);
  const scored = edges.map(([a, b]) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], nn = V.norm(toS([0, m[1], m[2]])); return { a, b, l: V.dot(nn, K.L3) + (Math.abs(a[0] - b[0]) < 1e-6 ? 0.2 : 0) }; }).sort((x, y) => y.l - x.l);
  for (const e of scored.slice(1)) if (e.l > 0.15) f.raw(`<path d="M${toP(e.a).map(f1).join(' ')} L${toP(e.b).map(f1).join(' ')}" stroke="#d8eef4" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.45"/>`);
  { const e = scored[0], A = toP(e.a), B = toP(e.b), m0 = [A[0] + (B[0] - A[0]) * 0.15, A[1] + (B[1] - A[1]) * 0.15], m1 = [A[0] + (B[0] - A[0]) * 0.6, A[1] + (B[1] - A[1]) * 0.6];
    f.raw(`<path d="M${f1(m0[0])} ${f1(m0[1])} L${f1(m1[0])} ${f1(m1[1])}" stroke="#ffffff" stroke-width="${SO.w(3.4)}" stroke-linecap="round"/>`); }
  f.raw(`<path d="${olD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  return { noFx: true };
} });

// ---- RIME-GLASS LENS (Common: Weakened foes take 1 more from hits). Look change: a reading stone with a handle,
// turned steeply so the lens is a narrow ellipse (a round lens face-on is an eye).
// 3D (rule 7): a magnifying lens 6 cm across, its glass a shallow double-convex disc set in a pitted iron rim (a ring
// of oval section, 8 mm deep), a short iron neck under the rim's lowest point leading into a turned oak handle (two turned beads and a knob, grain along its length, cel bands) 6 cm
// long with a knob at its end. Pose {yaw 64, tilt 10, roll -34}: the lens turned nearly edge-on to us (its face toward
// the left and the key light), so it shows as a narrow tilted ellipse; the handle runs down to the lower right. The
// glass is frosted: pale cold blue-white, lighter toward the key, rime feathering across it as branching fern
// crystals that grow from the rim inward (feathered plumes: a smoothly curving stem with dense short barbs swept toward its tip, one side
// plume, soft and slightly translucent, no straight crack-like lines: F9), a soft catch-light and a hard
// sheen streak off-centre on the dome. A crust of hoar frost lies on the rim's upper outer face (thickest on top,
// thinning down its sides, masked off the glass so it stays on the rim), with a few short icicles hanging straight down from the rim's lower edge on the far side
// of the neck. Anchors: everything in the lens frame (rim centre at the origin, its axis z) through one pose; the
// neck and handle on the rim's measured lowest point, along the lens plane's down axis; the crust on the rim's measured
// top (points whose outward normal faces up); the ferns in the glass's own plane, rooted at rim points; the icicles
// from the rim's measured underside. Layers: lens and rim (one depth-sorted mesh) > fern frost (clipped to the glass) >
// sheen > rim crust > neck and handle (mesh) > icicles.
def('rl_rime_glass_lens', { size: 0.15, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(37), pose = { yaw: 64, tilt: 10, roll: -34 }, W = p => V.rot(p, pose), O = q(0.012, 0.075), P = p => [O[0] + p[0], O[1] + p[1]];
  const Rr = 0.031, ar = 0.0036, az = 0.0042, Rg = Rr - 0.002;
  const toP = p => P(W([p[0] * u, -p[1] * u, p[2] * u]));
  // pitted old iron (fine ragged pits, a few rust flecks, a crisp spec along the crown's lit arris): a soft matte ramp broken by noise (no crisp mirror band: F30), with pits and a little rust
  const IRON = [[0, '#0c0c0e'], [0.3, '#26272a'], [0.52, '#45474b'], [0.75, '#6e7176'], [0.92, '#9a9ea2'], [1, '#c4c8ca']];
  const iron = (n, a, b, p) => { const pit = noise2(p[0] * 900, p[1] * 900 + p[2] * 500, 71), g = 0.14 * (noise2(p[0] * 250, p[1] * 250, 73) - 0.5);
    let c = ramp(IRON, K.lumOf(n) + g - (pit > 0.72 ? 0.35 : 0)); if (noise2(p[0] * 320 + 9, p[1] * 320, 75) > 0.7) c = mix(c, '#6a3a1e', 0.45); return c; };
  const rim = psurf(W, u, (th, ph) => { const rr = Rr + ar * Math.cos(ph); return [rr * Math.cos(th), rr * Math.sin(th), az * Math.sin(ph)]; }, 0, Math.PI * 2, 0, Math.PI * 2, 160, 20, iron, { flip: true });
  // the glass: two shallow domes (front z > 0, back z < 0)
  const ICE = [[0, '#40586a'], [0.35, '#7a98aa'], [0.6, '#aec8d4'], [0.82, '#d4e6ee'], [1, '#f2fafc']];
  const glassCol = (n, a, b, p) => ramp(ICE, K.lumOf(n) * 0.9 + 0.12 + 0.08 * (fbm(p[0] * 120, p[1] * 120, 77) - 0.5));
  const dome = sg => psurf(W, u, (rr, th) => [rr * Rg * Math.cos(th), rr * Rg * Math.sin(th), sg * (0.0012 + 0.0045 * (1 - rr * rr))], 0, 1, 0, Math.PI * 2, 18, 120, glassCol, { flip: sg < 0 });
  const g1 = dome(1), g2 = dome(-1);
  mesh(f, O, [...rim.quads, ...g1.quads, ...g2.quads], { ink: 5 });
  // the rim: pits (small ragged nicks: dark, a lit lower lip) scattered on its visible face, and a crisp spec along the
  // arris where the rim's crown mirrors the key
  { const rp = K.rngOf(141); let g = ''; for (let k = 0; k < 90; k++) { const th = rp() * Math.PI * 2, ph = (rp() - 0.5) * 2.6, n = rim.nrm(th, ph); if (n[2] < 0.2) continue;
      const c = P(rim.pt(th, ph)), sz = SO.w(0.8 + rp() * 1.6), pp = Array.from({ length: 6 }, (_, m) => { const a2 = m / 6 * Math.PI * 2 + rp(), k2 = 0.5 + rp() * 0.8; return [c[0] + Math.cos(a2) * sz * 1.4 * k2, c[1] + Math.sin(a2) * sz * k2]; }); g += `<path d="${SO.pd(pp)}" fill="${rp() > 0.7 ? '#4a2a16' : '#0e0e10'}" opacity="${f1(0.45 + rp() * 0.4)}"/><path d="M${f1(c[0] - sz * 0.8)} ${f1(c[1] + sz * 0.6)} q${f1(sz * 0.8)} ${f1(sz * 0.5)} ${f1(sz * 1.6)} 0" stroke="#a4a8ac" stroke-width="${SO.w(0.8)}" fill="none" opacity="0.5"/>`; }
    const sc = (th, ph) => { const n = rim.nrm(th, ph), r2 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]; return V.dot(V.norm(r2), K.L3); };
    const best = []; for (let i = 0; i < 160; i++) { const th = i / 160 * Math.PI * 2; let bp = 0, bv = -2; for (let j = 0; j < 24; j++) { const ph = -Math.PI + j / 24 * Math.PI * 2, v = sc(th, ph); if (v > bv && rim.nrm(th, ph)[2] > 0) { bv = v; bp = ph; } } best.push({ th, ph: bp, v: bv }); }
    let run = []; const flush = () => { if (run.length > 4) g += `<path d="${SO.sm(run, false)}" stroke="#f4f6f6" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`; run = []; };
    for (const b of best) { if (b.v > 0.82) run.push(P(rim.pt(b.th, b.ph))); else flush(); } flush();
    f.raw(g); }
  // which dome faces us
  const front = W([0, 0, 1])[2] > 0 ? 1 : -1, gp = (x, y) => toP([x, y, front * (0.0012 + 0.0045 * (1 - (x * x + y * y) / (Rg * Rg)))]);
  const glassD = SO.pd(Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return gp(Math.cos(a) * Rg, Math.sin(a) * Rg); }));
  // the rime ferns: crooked stems rooted on the rim growing inward with uneven side branches
  let fg = '';
  // a plume: a smoothly curving stem from the rim inward, dense short barbs off both sides swept toward the tip (longest
  // near the root, varied), one smaller side plume; drawn soft and slightly translucent (frost, not a crack)
  const plume = (x, y, dir, len, wt, rr, depth = 0) => { const pts = [[x, y]], bend = (rr() - 0.5) * 0.5; for (let i = 1; i <= 14; i++) { dir += bend / 14 + (rr() - 0.5) * 0.06; x += Math.cos(dir) * len / 14; y += Math.sin(dir) * len / 14; pts.push([x, y]); }
    fg += `<path d="${SO.sm(pts.map(p => gp(...p)), false)}" stroke="#ffffff" stroke-width="${SO.w(wt * 1.1)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    for (let i = 1; i < pts.length - 1; i++) { const t = i / pts.length, d = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]);
      for (const sd of [-1, 1]) for (const off of [0, 0.5]) { const bl = len * 0.26 * (1 - t * 0.7) * (0.55 + rr() * 0.6), ba = d + sd * (0.75 + rr() * 0.3), p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * off, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * off];
        fg += `<path d="M${gp(...p).map(f1).join(' ')} L${gp(p[0] + Math.cos(ba) * bl, p[1] + Math.sin(ba) * bl).map(f1).join(' ')}" stroke="#f4fbff" stroke-width="${SO.w(wt * 0.6)}" stroke-linecap="round" opacity="${f1(0.55 + rr() * 0.35)}"/>`; } }
    if (depth === 0) { const k = 4 + Math.floor(rr() * 5), sd = rr() > 0.5 ? 1 : -1, d = Math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0]); plume(pts[k][0], pts[k][1], d + sd * 0.7, len * 0.4, wt * 0.7, rr, 1); } };
  const fern = (a0, len, seed, wt) => { const rr = K.rngOf(seed); plume(Math.cos(a0) * Rg, Math.sin(a0) * Rg, a0 + Math.PI + (rr() - 0.5) * 0.5, len, wt, rr); };
  [[0.5, 0.02, 1, 1.6], [1.6, 0.026, 2, 2.2], [2.5, 0.016, 3, 1.3], [3.5, 0.024, 4, 2], [4.4, 0.018, 5, 1.5], [5.5, 0.015, 6, 1.2]].forEach(([a, l, sd, wt]) => fern(a, l, 800 + sd, wt));
  fg = `<g filter="url(#${blurF(f, SO.w(0.9), 'fs')})">${fg}</g>`;
  // a frosted bloom of rime round the rim's inside edge (frost grows thickest where glass meets cold iron)
  const fb = blurF(f, SO.w(4), 'fr');
  fg = `<path d="${glassD}" fill="none" stroke="#f4fbff" stroke-width="${SO.w(14)}" opacity="0.45" filter="url(#${fb})"/>` + fg;
  // the sheen: one hard streak on the dome toward the key, off-centre
  const sh = Array.from({ length: 9 }, (_, i) => { const a = 2.2 + i * 0.09; return gp(Math.cos(a) * Rg * 0.62, Math.sin(a) * Rg * 0.62); });
  { const c0 = gp(Math.cos(2.6) * Rg * 0.45, Math.sin(2.6) * Rg * 0.45); fg += `<ellipse cx="${f1(c0[0])}" cy="${f1(c0[1])}" rx="${f1(SO.w(4))}" ry="${f1(SO.w(8))}" fill="#ffffff" opacity="0.85" filter="url(#${blurF(f, SO.w(1.5), 'cg')})"/>`; }
  fg += `<path d="${SO.sm(sh, false)}" stroke="#ffffff" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  f.raw(`<g ${SO.clipTo(f, glassD)}>${fg}</g>`);
  // the hoar crust on the rim's top: a lumpy band of rime laid on the rim's outer face where it faces up, with
  // thickness (a shaded foot, a lit crest) and granular crystals (F15, F26)
  const up = th => { const n = rim.nrm(th, 0); return -n[1]; };
  const ths = Array.from({ length: 90 }, (_, i) => i / 90 * Math.PI * 2).filter(th => up(th) > 0.55).sort((a, b) => toP([Math.cos(a) * Rr, Math.sin(a) * Rr, 0])[0] - toP([Math.cos(b) * Rr, Math.sin(b) * Rr, 0])[0]);
  if (ths.length > 3) { const thk = th => (0.0016 + 0.003 * Math.max(0, up(th) - 0.55)) * (0.8 + 0.4 * noise2(th * 7, 1, 79));
    const base = ths.map(th => toP([Math.cos(th) * (Rr + ar * 0.6), Math.sin(th) * (Rr + ar * 0.6), front * az * 0.8]));
    const crest = ths.map((th, i) => { const p = base[i]; return [p[0] + SO.w(1), p[1] - thk(th) * u]; });
    const cd = SO.sm([...base, ...crest.reverse()]);
    const hm = `rl3hm${f.o.seed}`; f.defs.push(`<mask id="${hm}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${glassD}" fill="#000"/></mask>`);
    f.raw(`<g mask="url(#${hm})">`);
    f.raw(`<path d="${cd}" fill="#b8ccd8" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/><g ${SO.clipTo(f, cd)}><path d="${SO.sm(crest.slice().reverse(), false)}" stroke="#ffffff" stroke-width="${SO.w(5)}" fill="none" transform="translate(${SO.w(0.5)},${SO.w(2)})"/>${Array.from({ length: 40 }, () => { const i = Math.floor(r() * base.length), t = r(), p = [base[i][0] + (crest[base.length - 1 - i] ? 0 : 0), base[i][1] - t * thk(ths[i]) * u * 0.9]; return `<circle cx="${f1(p[0] + (r() - 0.5) * SO.w(4))}" cy="${f1(p[1])}" r="${f1(SO.w(0.8 + r() * 1.4))}" fill="${r() > 0.5 ? '#ffffff' : '#7e98a8'}" opacity="0.85"/>`; }).join('')}</g>`); }
    f.raw('</g>');
  // the neck and handle: along the lens plane's down axis from the rim's lowest point
  const OAKH = [[0, '#140a04'], [0.3, '#2e1a0c'], [0.55, '#4e301a'], [0.8, '#7a5230'], [1, '#a87c52']];
  // turned oak: soft cel bands round the form, the grain running along the handle's length (streaks that wander a
  // little), darker in the grooves beside each bead
  const oak = (n, s, th, p) => { const l0 = K.lumOf(n), kq = l0 * 4, l = (Math.floor(kq) + sstep(sstep(kq - Math.floor(kq)))) / 4;
    const gr = noise2(th * 9 + 0.4 * Math.sin(p[1] * 0.01), p[1] * 0.0035, 81), streak = gr > 0.62 ? -0.16 : gr < 0.3 ? 0.06 : 0;
    return ramp(OAKH, l + streak); };
  const y0 = Rr + ar * 0.8;
  const hp = [[0.0032, 0], [0.0036, 0.004], [0.0026, 0.008], [0.0042, 0.0105], [0.0048, 0.012], [0.0062, 0.0145], [0.0062, 0.0165], [0.0047, 0.019], [0.005, 0.03], [0.0055, 0.046], [0.0068, 0.049], [0.0068, 0.051], [0.0056, 0.0535], [0.0058, 0.057], [0.0074, 0.0615], [0.0074, 0.065], [0.006, 0.0685], [0.0001, 0.07]];
  const hr = s => { const y = s * 0.07; for (let i = 0; i < hp.length - 1; i++) if (y <= hp[i + 1][1]) return hp[i][0] + (hp[i + 1][0] - hp[i][0]) * (y - hp[i][1]) / (hp[i + 1][1] - hp[i][1]); return 0.0001; };
  const handle = revolve(W, u, (s, th) => hr(s), (s) => -(y0 + s * 0.07), 140, 48, (n, s, th, p) => s < 0.17 ? iron(n, s, th, p.map(v => v / u)) : oak(n, s, th, p), { flip: true });
  mesh(f, O, handle.quads, { ink: 5 });
  // the ferrule's joint to the wood, and the grain: a few long lines down the handle's lit side
  f.raw(`<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => P(handle.pt(0.14, i / 20 * Math.PI))), false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none"/>`);
  // icicles: short, hanging straight down from the rim's measured underside, beside the neck on the far side
  const neck = P(handle.pt(0, Math.PI / 2)), under = Array.from({ length: 240 }, (_, i) => i / 240 * Math.PI * 2).map(th => ({ th, p: toP([Math.cos(th) * (Rr + ar), Math.sin(th) * (Rr + ar), 0]) }))
    .filter(o => Math.hypot(o.p[0] - neck[0], o.p[1] - neck[1]) > 0.012 * u).sort((a, b) => b.p[1] - a.p[1]);
  // the underside: the lowest run of rim points away from the neck (a measured chain), icicles spaced along it
  const lowest = under[0].th, chain = Array.from({ length: 40 }, (_, i) => lowest - 0.5 + i / 39 * 1.0).map(th => toP([Math.cos(th) * (Rr + ar), Math.sin(th) * (Rr + ar), 0])).filter(p => Math.hypot(p[0] - neck[0], p[1] - neck[1]) > 0.012 * u);
  for (const [k, L, w] of [[0.15, 0.008, 4.5], [0.4, 0.014, 6.5], [0.62, 0.006, 4], [0.85, 0.011, 5.5]]) { const p = chain[Math.min(chain.length - 1, Math.floor(k * chain.length))], b = SO.w(w), tip = [p[0] + SO.w(1), p[1] + L * u];
    const ic = [[p[0] - b, p[1] - SO.w(2)], [p[0] - b * 0.5, p[1] + L * u * 0.4], tip, [p[0] + b * 0.45, p[1] + L * u * 0.35], [p[0] + b, p[1] - SO.w(2)]];
    f.raw(`<path d="${SO.sm(ic)}" fill="#a8c4d4" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/><path d="M${f1(p[0] - b * 0.4)} ${f1(p[1])} L${f1(tip[0] - SO.w(1))} ${f1(tip[1] - SO.w(4))}" stroke="#ffffff" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`); }
  return { noFx: true };
} });

// ---- SALAMANDER ASH (Common: Burn deals 1 more each tick). A clay pot of glowing ash with a tiny charred lizard
// skeleton on top.
// 3D (rule 7): a squat unglazed earthenware pot (11 cm across the belly, 5 cm high: a squat fire-pot) with a short neck, a thick
// rolled lip and a wide mouth. It is heaped with ash in a domed mound rising 3.6 cm
// above the lip (matte, powdery grain, a few soft slump ridges), grey and powdery, with live embers glowing orange (178,86,26) along three irregular cracks set off its centre (so the
// heap is never a lit pupil in a ring) and one long irregular ember seam on the right flank, grey ash between it and the pot
// (an opening up to 8 mm wide, ember-orange core, hot yellow heart, a soft warm bloom; only its upper-left lip inked)
// and three charcoal-black broken lumps (a blocky chunk, a wedge, a nub; one dull lit facet), each half-sunk with ash lapping over its lower
// third, inked only above the ash, a steep recessed crack with the glow deep inside past its dark lip; the cracks in the ash are real
// splits with dark inked lips and the glow sunk inside; the glow stays inside the rim
// (the heat comes from inside the heap, so the glow is in the low places), a soft warm bloom over it. On the mound, down its camera-facing front slope and across its middle, lies the skeleton of a small salamander (7 cm), charred black-brown (heavy bones, one pale lit edge), along a lazy S:
// a broad flat spade-shaped skull with a jaw line and its eye sockets as
// shadowed notches open to its side edges (no ring: eye rule), a ridge of vertebrae (elongated centra with short transverse
// processes on the trunk, varied, shrinking down a long tail that lies along the clay lip to a point), a few short curved ribs (uneven, fading toward the hips: F32), and four sprawled legs (forearms forward, shins back, a joint knob at each
// elbow and knee, five toes fore and four hind), four pairs of short thin rib ticks sweeping back, a small spade skull with four or five thin toe bones spread on the ash (the legs carry the lizard read,
// not the ribs). The bones are lit from below by the embers: an orange underglow on their lower edges, a dull lit
// edge on top. Pose {tilt 36, roll 5}: seen from a little above, the ash mound rising
// above the lip. The pot is cel-banded with faint throwing rings and fired grit, three chips knocked out of its near
// lip; the skull is small. Anchors: the pot on its axis; the lip's
// height per angle (the chip); the ash surface heaped from the lip's inner edge (ashH); every bone on the measured ash
// surface (onAsh) except the tail's last joints, which follow the lip's measured top and fall down its outer face.
// Layers: pot wall and lip (mesh) > ash mound (mesh, softened) > ember glow > grains > near lip again > bloom > ember
// cracks (soft glowing seams placed away from the skeleton) and loose coals > skeleton (legs, ribs, spine, skull, tail
// over the lip).
def('rl_salamander_ash', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(59), pose = { tilt: 36, roll: 5 }, W = p => V.rot(p, pose), O = q(0, 0.008), P = p => [O[0] + p[0], O[1] + p[1]];
  const toP = (x, y, z) => P(W([x * u, -y * u, z * u]));
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), chipA = 0.75;
  const chip = th => 0;
  // profile (s 0..1 the outer wall foot to lip crest; 1..1.3 the lip rolling inward and down)
  const prof = [[0.034, 0], [0.047, 0.006], [0.054, 0.017], [0.053, 0.027], [0.048, 0.036], [0.045, 0.04], [0.047, 0.044], [0.05, 0.0475]];
  const profS = crPath(prof, 24), pr = s => { const t = s * (profS.length - 1), i = Math.min(profS.length - 2, Math.floor(t)), k = t - i; const a = profS[i], b = profS[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const lipY = th => 0.0475;
  const rf = (s, th) => s <= 1 ? pr(s)[0] * (1 + 0.012 * Math.sin(th * 3 + 1)) : (0.05 - (s - 1) / 0.3 * 0.008) * (1 + 0.012 * Math.sin(th * 3 + 1));
  const ys = (s, th) => s <= 1 ? Math.min(pr(s)[1], lipY(th) - (s > 0.95 ? 0 : 0)) : lipY(th) + 0.0018 * Math.sin(Math.PI * (s - 1) / 0.3) - (s - 1) / 0.3 * 0.004;
  const CLAY = [[0, '#1e0e06'], [0.28, '#4a2412'], [0.5, '#7a4022'], [0.72, '#a85e36'], [0.9, '#cc8458'], [1, '#e2a47a']];
  const clay = (n, s, th, p) => { const l0 = K.lumOf(n), kq = l0 * 4, lq = (Math.floor(kq) + sstep(sstep(kq - Math.floor(kq)))) / 4;
    // cel bands (light left, shade right), throwing rings round the belly, a little fired grit
    const ring = s < 0.95 ? 0.06 * Math.pow(Math.max(0, Math.sin(s * 70 + 0.6 * Math.sin(th * 2))), 6) : 0, grit = noise2(th * 120, s * 160, 85) > 0.86 ? 0.12 : 0;
    let c = ramp(CLAY, lq - ring + grit * (l0 > 0.5 ? 1 : -0.5) + 0.04 * (fbm(th * 6, s * 8, 83) - 0.5));
    // soot from the embers blackening the lip and the neck
    if (s > 0.8) c = mix(c, '#1a120c', Math.min(0.6, (s - 0.8) * 1.6 * (0.6 + 0.6 * noise2(th * 5, 3, 87)))); return c; };
  const pot = revolve(W, u, rf, ys, 110, 320, clay, { s0: 0, s1: 1.3 });
  mesh(f, O, pot.quads, { ink: 5.5 });
  // the ash: a lumpy mound from the lip's inner edge (r 0.035) up to 1.2 cm above it at the middle
  // the ember glow lies only along three irregular cracks, placed off the mound's centre (front right, back left, far
  // right) so the heap never reads as a lit pupil in a ring (eye rule)
  const CR = [[[0.018, -0.016], [0.021, -0.008], [0.024, 0.0], [0.026, 0.008], [0.028, 0.016], [0.0295, 0.025]]];
  const dSeg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  const glowAt = (x, z) => { let d = 1; for (const c of CR) for (let i = 0; i < c.length - 1; i++) d = Math.min(d, dSeg(x, z, c[i], c[i + 1])); return Math.max(0, 1 - d / 0.0012) * (0.7 + 0.3 * noise2(x * 300, z * 300, 93)); };
  const Ri = 0.042, ashH = (x, z) => { const rr = Math.hypot(x, z) / Ri; const ang = Math.atan2(z, x); return 0.047 + 0.036 * Math.max(0, 1 - rr * rr) ** 0.8 + 0.009 * (fbm(x * 110 + 2, z * 110, 89) - 0.5) * Math.min(1, (1 - rr) * 3) - 0.0022 * Math.pow(Math.max(0, Math.sin(ang * 3 + 1.2 + rr * 2)), 8) * Math.sin(Math.PI * rr) - 0.004 * glowAt(x, z) * Math.min(1, (1 - rr) * 3); };
  const ASH = [[0, '#1a1a1a'], [0.35, '#3a3a3a'], [0.6, '#646462'], [0.85, '#908e8c'], [1, '#b0aeac']];
  const ash = psurf(W, u, (rr, th) => { const x = rr * Ri * Math.cos(th), z = rr * Ri * Math.sin(th); return [x, ashH(x, z), z]; }, 0, 1, 0, Math.PI * 2, 70, 260,
    (n, a, b, p) => { const g = glowAt(p[0], p[2]); let c = ramp(ASH, K.lumOf(n) * 0.95 + 0.1 * (noise2(p[0] * 700, p[2] * 700, 95) - 0.5)); if (g > 0) c = mix(c, g > 0.7 ? '#f2b04a' : '#b2561a', Math.min(1, g * 1.3)); return c; }, { flip: false });
  mesh(f, O, ash.quads, { noInk: true, filter: blurF(f, SO.w(0.8), 'as') });
  // granular ash: fine pale and dark grains scattered over the heap
  { const rg = K.rngOf(133); let gr = ''; for (let k = 0; k < 160; k++) { const a = rg() * Math.PI * 2, rad = Ri * Math.sqrt(rg()) * 0.95, c = toP(Math.cos(a) * rad, ashH(Math.cos(a) * rad, Math.sin(a) * rad) + 0.0003, Math.sin(a) * rad); gr += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(SO.w(0.7 + rg() * 1.3))}" fill="${rg() > 0.45 ? '#a8a49c' : '#141210'}" opacity="0.7"/>`; } f.raw(gr); }
  // the embers glow: the seams again, bright and blurred (light, not paint), clipped to the ash
  { const gq = ash.quads.filter(qd => qd.n[2] > 0 && glowAt(...[qd.p].map(() => 0)) >= 0), hot = [];
    for (const qd of ash.quads) { if (qd.n[2] <= 0) continue; const x = qd.a * Ri * Math.cos(qd.b), z = qd.a * Ri * Math.sin(qd.b), g = glowAt(x, z); if (g > 0.25) hot.push(`<path d="${SO.pd(qd.p.map(P))}" fill="${g > 0.7 ? '#ffd27a' : '#e88a30'}" opacity="${f1(Math.min(1, g) * 100) / 100}"/>`); }
    const ashOl = SO.pd(convexHull(ash.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))), gb = blurF(f, SO.w(3), 'eg');
    f.raw(`<g ${SO.clipTo(f, ashOl)}><g filter="url(#${gb})" opacity="0.9">${hot.join('')}</g></g>`); }
  // the near half of the lip again over the ash's front edge
  mesh(f, O, pot.quads.filter(qd => qd.s > 0.93 && Math.sin(qd.th) > -0.15), { noInk: true });
  { const crest = Array.from({ length: 60 }, (_, i) => { const th = -0.1 + (Math.PI + 0.2) * i / 59; return P(pot.pt(1.12, th)); }); f.raw(`<path d="${SO.sm(crest, false)}" stroke="${INK}" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round"/>`); }
  // chips knocked out of the lip's crest on its near side: each a small notch of paler raw clay, inked
  for (const [th, w] of [[0.55, 0.12], [2.05, 0.09], [1.3, 0.07]]) { const a = pot.pt(1.0, th - w), b = pot.pt(1.0, th + w), m = pot.pt(0.965, th), c1 = pot.pt(1.08, th - w * 0.6), c2 = pot.pt(1.08, th + w * 0.6);
    const ch = [P(a), P(m), P(b), P(c2), P(c1)]; f.raw(`<path d="${SO.pd(ch)}" fill="#c08a62" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><path d="${SO.pd([P(a), P(m)], false)}" stroke="#6a3a1c" stroke-width="${SO.w(2)}"/>`); }
  // the warm bloom over the ash (soft, wide) and a faint glow on the lip's inner face
  const ab = blurF(f, SO.w(16), 'ab'), ac = toP(0.018, 0.058, 0.02);
  { const ashOl2 = SO.pd(convexHull(ash.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))); f.raw(`<g ${SO.clipTo(f, ashOl2)}><ellipse cx="${f1(ac[0])}" cy="${f1(ac[1])}" rx="${f1(0.03 * u)}" ry="${f1(0.018 * u)}" fill="#e88a3a" opacity="0.25" filter="url(#${ab})"/></g>`); }
  // the cracks themselves: each a narrow ragged split with dark inked lips, the glow deep inside it
  // the one ember seam (off-centre on the right flank, grey ash between it and the pot): an opening wide in its middle
  // third, ember orange, a hot yellow heart; a soft warm bloom on the ash round it; only its upper-left lip inked dark
  // (the ash's edge falling into it), no closed outline
  { const rc = K.rngOf(191), c = CR[0], dense = []; for (let i = 0; i < c.length - 1; i++) for (let m = 0; m < 4; m++) { const t = m / 4; dense.push([c[i][0] + (c[i + 1][0] - c[i][0]) * t + (m ? (rc() - 0.5) * 0.0008 : 0), c[i][1] + (c[i + 1][1] - c[i][1]) * t]); } dense.push(c[c.length - 1]);
    const pts = dense.map(([x, z]) => toP(x, ashH(x, z) + 0.0003, z)), wj = dense.map((_, i) => 0.7 + 0.6 * rc() * (i % 3 ? 1 : 0.5));
    const prof = t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.7) * (1 - 0.35 * Math.exp(-(((t - 0.62) / 0.06) ** 2))), wv = t => u * (0.0012 + 0.0072 * prof(t)) * wj[Math.round(t * (dense.length - 1))], hv = t => u * 0.0042 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.18) / 0.64))), 0.8);
    const up = sideLine(pts, wv, 0.5), dn = sideLine(pts, wv, -0.5), poly = [...up, ...dn.slice().reverse()];
    const hu = sideLine(pts, hv, 0.5), hd = sideLine(pts, hv, -0.5), heart = [...hu, ...hd.slice().reverse()];
    const mid = pts[Math.floor(pts.length / 2)], blm = blurF(f, SO.w(14), 'eb');
    // which side's lip faces the upper left
    const uL = (up[8][0] + up[8][1]) < (dn[8][0] + dn[8][1]) ? up : dn;
    const ashOl4 = SO.pd(convexHull(ash.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P))));
    f.raw(`<g ${SO.clipTo(f, ashOl4)}><ellipse cx="${f1(mid[0])}" cy="${f1(mid[1])}" rx="${f1(0.009 * u)}" ry="${f1(0.016 * u)}" fill="#b2561a" opacity="0.38" filter="url(#${blm})"/></g>`
      + `<path d="${SO.sm(poly)}" fill="#b2561a"/><path d="${SO.sm(poly)}" fill="none" stroke="#7a3410" stroke-width="${SO.w(2)}" opacity="0.6"/>`
      + `<path d="${SO.sm(heart)}" fill="#f6b860" filter="url(#${blurF(f, SO.w(1.5), 'eh')})"/><path d="${SO.sm(pts.slice(5, -5), false)}" stroke="#ffe2a8" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round"/>`
      + `<path d="${SO.sm(uL.slice(1, -1), false)}" stroke="#140806" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round"/>`); }
  // the mound's lit crest: soft lighter lumps on its upper-left slope
  { const hb = blurF(f, SO.w(4), 'ah'); let gh = ''; for (const [x, z, r2] of [[-0.012, -0.012, 9], [-0.02, 0.0, 7], [-0.004, -0.02, 6], [0.004, -0.006, 8], [-0.026, -0.01, 5]]) { const c = toP(x, ashH(x, z) + 0.0004, z); gh += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(SO.w(r2 * 1.8))}" ry="${f1(SO.w(r2))}" fill="#a29c92" opacity="0.5"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(convexHull(ash.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))))}><g filter="url(#${hb})">${gh}</g></g>`); }
  // ---- the skeleton, on the ash
  const onAsh0 = (x, z) => toP(x, ashH(x, z) + 0.0004, z);
  // live coals showing through the ash (irregular lumps with a warm glow round each; the seams glow in the ash itself)
  // that branches once or twice and thins out; a few loose glowing coals in the low places
  { const rr = K.rngOf(131), paths = [];
    const walk = (x, z, a, n, st) => { const pts = [[x, z]]; for (let i = 0; i < n; i++) { a += (rr() - 0.5) * 1.1; x += Math.cos(a) * st; z += Math.sin(a) * st; if (Math.hypot(x, z) > Ri * 0.9) break; pts.push([x, z]); if (rr() > 0.88 && n > 3) walk(x, z, a + (rr() > 0.5 ? 1 : -1) * (0.8 + rr() * 0.5), Math.floor(n / 2), st * 0.8); } paths.push(pts); };
    
    const rot0 = k => 0.2 + k * 0.9, gb = blurF(f, SO.w(6), 'ec'), gb2 = blurF(f, SO.w(1.2), 'ed'); let g1 = '', g2 = ''; const coals = [];
    for (const pts of paths) if (pts.length > 1) { const d = SO.pd(pts.map(([x, z]) => onAsh0(x, z)), false); g1 += `<path d="${d}" stroke="#e07a28" stroke-width="${SO.w(16)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
      g2 += `<path d="${d}" stroke="#b2561a" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8" filter="url(#${gb2})"/><path d="${d}" stroke="#ffcc70" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" filter="url(#${gb2})"/>`; }
    for (let k = 0; k < 3; k++) { const [cx, cz] = [[0.014, -0.03], [-0.026, -0.014], [-0.032, 0.014]][k], c = onAsh0(cx, cz), sz = SO.w(15 + rr() * 5);
      // a split charcoal lump: rounded irregular outline, dark matte (lit grey on its upper left), checked across its
      // face by a few short glowing cracks at right angles (charcoal checks in a grid), ash dusting on its top
      const nv = 7 + (k % 3), scl = [1.35, 0.7, 0.85, 1.1][k], rot = k * 1.3, cp = Array.from({ length: nv }, (_, m) => { const a2 = rot + m / nv * Math.PI * 2 + (rr() - 0.5) * 0.5, k2 = (0.65 + rr() * 0.55) * scl; return [c[0] + Math.cos(a2) * sz * 1.4 * k2, c[1] + Math.sin(a2) * sz * 0.95 * k2]; });
      g1 += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(sz * 1.8)}" ry="${f1(sz * 1.0)}" fill="#c0601e" opacity="0.3"/>`;
      coals.push({ cp, c, sz, k }); }
    { const ashOl3 = SO.pd(convexHull(ash.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))); f.raw(`<g ${SO.clipTo(f, ashOl3)}><g filter="url(#${gb})">${g1}</g></g>${g2}`); }
    // each a broken charcoal lump: matte black-brown, rounded broken edges (shaded as a lump, no flat pale face), its own
    // crack pattern (a crooked fissure with one or two branches) inked dark with a thin glow only deep inside; half-sunk:
    // the ash laps over its lower edge; grey dust on its top
    const CH = SO.mat('#28241f', 'matte', { lit: '#3e3934', shade: '#0e0c0a' });
    for (const { cp, c, sz, k } of coals) { const rr2 = K.rngOf(400 + k * 7), cc = cp.reduce((a, p) => [a[0] + p[0] / cp.length, a[1] + p[1] / cp.length], [0, 0]);
      // three different broken lumps (unit coords, y down): a blocky chunk, a wedge, a small nub
      const shp = [[[-1, -0.55], [-0.35, -0.8], [0.55, -0.7], [1, -0.2], [0.9, 0.6], [-0.85, 0.65]], [[-1.1, 0.5], [-0.2, -0.85], [0.35, -0.6], [1.1, 0.55]], [[-0.7, 0.4], [-0.5, -0.45], [0.2, -0.6], [0.7, -0.1], [0.6, 0.45]]][k], scl = [1.25, 1.1, 0.7][k] * sz;
      const lump = shp.map(([x, y]) => [cc[0] + x * scl * 1.1 + (rr2() - 0.5) * SO.w(2), cc[1] + y * scl * 0.8]), d = SO.pd(lump);
      K.organic(f, lump, CH, { depth: SO.w(5), noInk: true, hatch: 0.25 });
      // ink only on the exposed upper outline (the lower third is under the ash)
      { const hi = lump.map(p => p[1] < cc[1] + scl * 0.1); let run = [], g0 = ''; for (let m = 0; m <= lump.length; m++) { const q = m % lump.length; if (hi[q]) run.push(lump[q]); else { if (run.length > 1) g0 += `<path d="${SO.pd(run, false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="miter"/>`; run = []; } } if (run.length > 1) g0 += `<path d="${SO.pd(run, false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="miter"/>`; f.raw(g0); }
      // a recessed crack: a dark split from the upper edge down at a steep slant; the glow seen deep inside it, set low
      // in the split past its dark upper lip (never on the surface)
      let fs = ''; const x0 = cc[0] + scl * [0.15, -0.1, 0.05][k], cr = [[x0 - scl * 0.15, cc[1] - scl * 0.9], [x0 + scl * 0.05, cc[1] - scl * 0.35], [x0 - scl * 0.1, cc[1] + scl * 0.05], [x0 + scl * 0.12, cc[1] + scl * 0.5]];
      const crW = sideLine(cr, () => SO.w(5), 0.5), crE = sideLine(cr, () => SO.w(5), -0.5);
      fs += `<path d="${SO.pd([...crW, ...crE.reverse()])}" fill="#070504"/><path d="${SO.pd(cr.slice(1).map(p => [p[0] + SO.w(1.2), p[1] + SO.w(1)]), false)}" stroke="#c2621e" stroke-width="${SO.w(1.8)}" fill="none" stroke-linejoin="miter"/>`;
      if (k === 0) fs += `<path d="${SO.pd([cr[1], [cr[1][0] + scl * 0.45, cr[1][1] + scl * 0.15]], false)}" stroke="#070504" stroke-width="${SO.w(4)}" fill="none"/>`;
      for (let m = 0; m < 6; m++) { const p = [cc[0] + (rr2() - 0.5) * scl * 1.2, cc[1] - scl * (0.3 + rr2() * 0.4)]; if (m < 2) fs += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(SO.w(0.8 + rr2() * 1))}" fill="#6e6a66" opacity="0.7"/>`; }
      // one dull lit facet on the upper left
      { const L0 = lump[0], L1 = lump[1]; fs += `<path d="${SO.pd([L0, L1, [cc[0] - scl * 0.15, cc[1] - scl * 0.1]])}" fill="#57524c" opacity="0.75"/>`; }
      f.raw(`<g ${SO.clipTo(f, d)}>${fs}</g>`);
      // the ash laps over its lower third: a lumpy ash bank across it, no ink under it
      const yb = cc[1] + scl * 0.12, bank = Array.from({ length: 11 }, (_, m) => { const t = m / 10; return [cc[0] - scl * 1.35 + scl * 2.7 * t, yb + Math.sin(t * 9 + k) * SO.w(2.5) - Math.sin(t * Math.PI) * SO.w(2)]; });
      f.raw(`<g ${SO.clipTo(f, SO.pd(lump.map(p => [cc[0] + (p[0] - cc[0]) * 1.08, cc[1] + (p[1] - cc[1]) * 1.15])))}><path d="${SO.sm([...bank, [bank[10][0], yb + scl], [bank[0][0], yb + scl]])}" fill="#6a6662" filter="url(#${blurF(f, SO.w(2.5), 'bk')})"/></g>`); } }
  // on the ash, over the lip, then down the pot's outer face (the tail's tip hangs over the rim)
  const onAsh = (x, z, lift = 0.0002) => { const rad = Math.hypot(x, z); if (rad <= Ri) return toP(x, ashH(x, z) + lift, z);
    // over the lip: up onto the rolled crest, then down the pot's outer face, one continuous path
    const ux = x / rad, uz = z / rad, hE = ashH(ux * Ri * 0.999, uz * Ri * 0.999), crest = lipY(0) + 0.0022;
    if (rad <= 0.05) { const t = (rad - Ri) / (0.05 - Ri); return toP(x, hE + (crest - hE) * sstep(t) + lift, z); }
    const d = rad - 0.05, rr = 0.05 + Math.min(d, 0.003) + Math.max(0, d - 0.003) * 0.12; return toP(ux * rr, crest - Math.max(0, d - 0.0015) * 1.7 + lift, uz * rr); };
  // the skeleton, laid down the camera-facing front slope (seen nearly from above there), across the mound's middle:
  // heavier charred bones (black-brown, an ink edge, one pale lit edge on the upper left), an S-curved spine, a broad
  // flat spade skull, four splayed limbs bent at elbow and knee, three short rib pairs, a tail tapering over the lip
  const BW = '#2c1e14', BL = '#a8967a';
  const bone = (pts, w, ink = 2.4) => { const d = SO.sm(pts, false); f.raw(`<path d="${d}" stroke="${INK}" stroke-width="${f1(w + SO.w(ink))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${BW}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(${f1(-w * 0.18)},${f1(-w * 0.24)})" stroke="${BL}" stroke-width="${f1(w * 0.22)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); };
  const sp = crPath([[-0.02, 0.01], [-0.012, 0.015], [-0.008, 0.021], [0.003, 0.018], [0.013, 0.02], [0.02, 0.028], [0.029, 0.032], [0.037, 0.031], [0.044, 0.028], [0.0505, 0.027]], 10);
  const at = t => { const i = Math.min(sp.length - 2, Math.floor(t * (sp.length - 1))), k = t * (sp.length - 1) - i; return [sp[i][0] + (sp[i + 1][0] - sp[i][0]) * k, sp[i][1] + (sp[i + 1][1] - sp[i][1]) * k]; };
  const tang = t => { const a = at(Math.max(0, t - 0.01)), b = at(Math.min(1, t + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const tS = 0.12, tH = 0.38, U = u;
  // limbs: upper bone out to the side, the lower bone bent (forearm forward, shin back), three or four splayed toes
  // limbs: the upper bone out to the side and a little back (fore) or forward (hind), the lower bone bent sharply at a
  // joint knob (forearms pointing forward, shins back), five toes on the fore feet, four on the hind
  const leg = (t, sd, fore) => { const c = at(t), tg = tang(t), nx = [-tg[1] * sd, tg[0] * sd], fw = fore ? -1 : 1;
    const el = [c[0] + nx[0] * 0.0075 - tg[0] * 0.0028 * fw, c[1] + nx[1] * 0.0075 - tg[1] * 0.0028 * fw], ft = [el[0] + nx[0] * 0.0022 + tg[0] * 0.0072 * fw, el[1] + nx[1] * 0.0022 + tg[1] * 0.0072 * fw];
    bone([onAsh(...c), onAsh(...el)], 0.0019 * U); bone([onAsh(...el), onAsh(...ft)], 0.0015 * U);
    const ek = onAsh(...el); f.raw(`<circle cx="${f1(ek[0])}" cy="${f1(ek[1])}" r="${f1(0.0015 * U)}" fill="${BW}" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><circle cx="${f1(ek[0] - 0.0004 * U)}" cy="${f1(ek[1] - 0.0005 * U)}" r="${f1(0.0005 * U)}" fill="${BL}" opacity="0.8"/>`);
    const base = Math.atan2(ft[1] - el[1], ft[0] - el[0]); (fore ? [-0.9, -0.45, 0, 0.45, 0.9] : [-0.75, -0.25, 0.25, 0.75]).forEach((da, i) => { const L = 0.0024 + 0.0008 * Math.sin(i * 1.7 + t * 9), a = base + da; bone([onAsh(...ft), onAsh(ft[0] + Math.cos(a) * L, ft[1] + Math.sin(a) * L)], 0.0007 * U, 1.6); }); };
  leg(tS, 1, true); leg(tS + 0.02, -1, true); leg(tH, 1, false); leg(tH + 0.015, -1, false);
  // ribs: three short curved pairs
  for (const [t, L] of [[0.17, 0.0032], [0.21, 0.0036], [0.25, 0.0034], [0.29, 0.0028]]) { const c = at(t), tg = tang(t);
    for (const sd of [1, -1]) { const nx = [-tg[1] * sd, tg[0] * sd], b0 = [c[0] + nx[0] * 0.0012, c[1] + nx[1] * 0.0012], m = [c[0] + nx[0] * L * 0.75 + tg[0] * 0.0004, c[1] + nx[1] * L * 0.75 + tg[1] * 0.0004], e = [c[0] + nx[0] * L + tg[0] * 0.0018, c[1] + nx[1] * L + tg[1] * 0.0018]; bone([onAsh(...b0), onAsh(...m), onAsh(...e)], 0.00065 * U, 1.6); } }
  // the spine: one tapering band (heavy through the trunk, thinning down the tail to a point over the lip), its joints
  // marked by short dark nicks across it, unevenly spaced
  { const N = 60, cen = Array.from({ length: N + 1 }, (_, i) => onAsh(...at(0.04 + 0.96 * i / N), 0.0004)), wv = t => U * (t < tH ? 0.0026 : Math.max(0.0005, 0.0026 * (1 - (t - tH) / (1 - tH) * 0.85)));
    const Lf = sideLine(cen, t => wv(0.04 + 0.96 * t), 0.5), Rt = sideLine(cen, t => wv(0.04 + 0.96 * t), -0.5), poly = [...Lf, cen[N], ...Rt.reverse()], d = SO.sm(poly);
    let g = `<path d="${d}" fill="${BW}" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`;
    const rv = K.rngOf(173); let tt = 0.06; while (tt < 0.95) { const i = Math.round((tt - 0.04) / 0.96 * N), p = cen[i], q = cen[Math.min(N, i + 1)], dd = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...dd) || 1, nn = [-dd[1] / l, dd[0] / l], w = wv(tt) * 0.55;
      g += `<path d="M${f1(p[0] - nn[0] * w)} ${f1(p[1] - nn[1] * w)} L${f1(p[0] + nn[0] * w)} ${f1(p[1] + nn[1] * w)}" stroke="#0a0604" stroke-width="${SO.w(1.6)}"/>`; tt += 0.045 + rv() * 0.03; }
    g += `<path d="${SO.sm(Lf.slice(2, -4), false)}" stroke="${BL}" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.85" transform="translate(${SO.w(0.8)},${SO.w(1)})"/>`;
    f.raw(g); }
  // the skull: broad, flat, spade-shaped (wide rounded snout, narrowing to the neck), seen from above; the eye sockets as
  // dark notches open to its side edges (no rings), a jaw line round the snout inside its edge
  { const c = at(0.04), tg = tang(0.04), nx = [-tg[1], tg[0]], pt = (a, b) => onAsh(c[0] - tg[0] * a * 0.82 + nx[0] * b * 0.82, c[1] - tg[1] * a * 0.82 + nx[1] * b * 0.82, 0.0008);
    const sk = [pt(-0.0004, 0.0018), pt(0.0008, 0.0052), pt(0.0038, 0.0058), pt(0.0072, 0.0046), pt(0.0098, 0.0026), pt(0.0106, 0), pt(0.0098, -0.0026), pt(0.0072, -0.0046), pt(0.0038, -0.0058), pt(0.0008, -0.0052), pt(-0.0004, -0.0018), pt(-0.0012, 0)];
    const d = SO.sm(sk);
    f.raw(`<path d="${d}" fill="#3a2a1e" stroke="${INK}" stroke-width="${SO.w(2.8)}" stroke-linejoin="round"/>`);
    let g = `<path d="${SO.sm(sk.map(p => [p[0] * 0.82 + sk.reduce((a, q) => a + q[0], 0) / sk.length * 0.18 - SO.w(2), p[1] * 0.82 + sk.reduce((a, q) => a + q[1], 0) / sk.length * 0.18 - SO.w(2.5)]))}" fill="#6e5a46"/><path d="${SO.sm([pt(0.0105, 0.0028), pt(0.0108, 0), pt(0.0105, -0.0028)], false)}" stroke="#0a0604" stroke-width="${SO.w(1.6)}" fill="none"/>`;
    for (const sd of [1, -1]) g += `<path d="${SO.pd([pt(0.0052, sd * 0.0062), pt(0.0058, sd * 0.0026), pt(0.0082, sd * 0.0024), pt(0.0094, sd * 0.006)])}" fill="#080403" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`;
    const up = [1, -1].reduce((b, sd) => { const p = pt(0.004, sd * 0.005); return p[0] + p[1] < b.v ? { v: p[0] + p[1], sd } : b; }, { v: 1e9, sd: 1 }).sd;
    g += `<path d="${SO.sm([pt(0.0008, up * 0.0044), pt(0.0038, up * 0.0051), pt(0.0072, up * 0.004), pt(0.0096, up * 0.0018)], false)}" stroke="${BL}" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
    f.raw(`<g ${SO.clipTo(f, d)}>${g}</g>`); }
  return { noFx: true };
} });
