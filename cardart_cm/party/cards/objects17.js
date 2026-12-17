// The card object library, part seventeen: the first SOLID props (cards/solid.js; Cole, 2026-12-07: card art not up
// to the rest of the game). Redraws of the bell, the candles, the padlock and the bucket, built as turned and extruded
// solids lit by the one key light and inked at the card's own size. Same contract as the older builders
// ((f, o) => named points); META.<key>.solid tells objcomp to draw them again at their final scale (S.px).
'use strict';
const K = require('./card_kit');
const SO = require('./solid');
const SB = (F, b) => K.E.bbox(F([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]));
const { E, INK } = K;
const { add, sub, mul, lerp, mix, frame } = E;
const { MAT, lathe, band, tube, face, slab, rivet, line, blot, S } = SO;
const O = {}, META = {};
const VERD = '#5e8a72', RUST = '#6a3416';

// a patina or rust bloom: a few soft overlapping blots, darker at the heart, inside the given clip outline
function bloom(f, F, c, r, col, rr, op = 0.55) { for (let i = 0; i < 4; i++) { const p = add(c, [(rr() - 0.5) * r, (rr() - 0.5) * r * 0.7]), q = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rad = r * (0.3 + rr() * 0.35); q.push(add(p, [Math.cos(a) * rad, Math.sin(a) * rad * 0.7])); } blot(f, F(q), mix(col, '#0a0806', i === 0 ? 0.25 : 0), { op: op * (i === 0 ? 0.9 : 0.6) }); } }

// ==== the bell: cast bronze hung from an oak headstock, seen from a little below so its mouth and clapper show
O.bell = (f, o = {}) => {
  const F = SO.frameOf(o, o.ang || 0), r = f.r, br = MAT.bronze(), oak = MAT.oak(), iron = MAT.darkIron();
  // the headstock: an oak beam, end-on a little, iron straps bolted down over the canons
  slab(f, F([[-190, -262], [190, -262], [190, -216], [-190, -216]]), [16, -14], oak, { frontLum: 0.78, frontO: { over: () => '' } });
  for (let k = 0; k < 5; k++) line(f, F([[-180, -252 + k * 9], [-60, -250 + k * 9 + (k % 2) * 3], [80, -253 + k * 9], [180, -251 + k * 9]]), 1.6, mix(oak.sh, INK, 0.3), { op: 0.55 });
  // the bell
  const prof = [[54, -206], [84, -190], [102, -160], [108, -110], [112, -50], [124, 10], [146, 72], [176, 118], [196, 150], [200, 166]];
  const bell = lathe(f, F, prof, { mat: br, t: -0.14, mouth: 'open', lip: 16, inside: '#120c08' });
  // cast bands round the shoulder and the sound bow, a line of worn letters between the shoulder bands
  band(f, F, prof, -158, -146, { mat: br, t: -0.14, dr: 5, noInk: false });
  band(f, F, prof, -128, -120, { mat: br, t: -0.14, dr: 4 });
  band(f, F, prof, 118, 132, { mat: br, t: -0.14, dr: 6 });
  for (let i = 0; i < 9; i++) { const u = -0.8 + i * 0.2, rr = 104, p0 = bell.front(u, rr, -142), p1 = bell.front(u + 0.08, rr, -134); if (r() < 0.2) continue; line(f, F([p0, add(p1, [0, 2])]), 3, INK, { op: 0.75, straight: true }); if (r() < 0.6) line(f, F([add(p0, [-3, 4]), add(p0, [7, 4])]), 2.4, INK, { op: 0.6, straight: true }); }
  // verdigris where rain ran down from the shoulder bands, and worn bright on the lip where the clapper wore it
  bloom(f, F, [-64, -106], 26, VERD, r, 0.35); bloom(f, F, [118, 100], 22, VERD, r, 0.3);
  // the crown: three canons (loops) bolted into the headstock
  for (const x of [-30, 0, 30]) tube(f, F, [[x - 12, -204], [x - 13, -222], [x, -230], [x + 13, -222], [x + 12, -204]], 11, br);
  for (const x of [-64, 64]) { slab(f, F([[x - 11, -270], [x + 11, -270], [x + 11, -188], [x - 11, -188]]), [6, -5], iron, { frontLum: 0.6 }); rivet(f, F([[x, -250]])[0], 6, iron); rivet(f, F([[x, -204]])[0], 6, iron); }
  // the clapper in the mouth: an iron ball on its shank
  lathe(f, F, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 8); return [24 * Math.sin(a), 176 - 24 * Math.cos(a)]; }), { mat: iron, t: -0.14 });
  return { strike: F([[150, 96]])[0], body: F([[0, -10]])[0], lip: F([[0, 170]])[0], focus: F([[0, 0]])[0], sig: SB(F, [-205, -275, 205, 200]), feat: [], ells: [] };
};
META.bell = { solid: true };

// ==== candles: three tallow candles on an iron pricket dish, burnt down unevenly, wax run down their sides
O.candle = (f, o = {}) => {
  const F = SO.frameOf(o, o.ang || 0), r = f.r, iron = MAT.darkIron(), wax = o.course === 'void' ? MAT.blackWax() : MAT.tallow();
  // the dish: a shallow iron pan on a short stem and foot
  lathe(f, F, [[60, 150], [40, 168], [34, 186], [70, 200], [76, 206]], { mat: iron, t: 0.26, top: null });
  lathe(f, F, [[150, 128], [146, 140], [120, 156], [60, 162]], { mat: iron, t: 0.26, top: 'open', lip: 8, inside: '#16120e', fill: { d: 10, k: 0.92, col: mix(wax.base, '#2a2018', 0.35) } });
  const cs = [[-62, 170 + r() * 90, 24 + r() * 5], [16, 250 + r() * 70, 28 + r() * 5], [88, 120 + r() * 80, 21 + r() * 5]].sort((a, b) => a[0] - b[0]);   // each card's own burn-down (L12)
  const tops = [];
  for (const [x, h, rad] of cs) {
    const y0 = 134 - h, prof = [[rad * 0.96, y0], [rad, y0 + 8], [rad * 1.01, y0 + h * 0.5], [rad * 1.04, 132]].map(([rr, y]) => [rr, y]);
    const Fx = p => F(p.map(q => [q[0] + x, q[1]]));
    const c = lathe(f, Fx, prof, { mat: wax, t: 0.26, top: 'open', lip: rad * 0.22, inside: mix(wax.base, '#3a2a18', 0.45), fill: { d: 5, k: 0.9, col: mix(wax.lit, '#fff6dc', 0.25) } });
    // runs of wax down the side, each lit on its left, and a pool where they met the dish
    for (let k = 0; k < 2; k++) { const u = -0.6 + r() * 1.1, len = h * (0.25 + r() * 0.45), p0 = c.front(u, rad * 1.02, y0 + 6), d = [], wd = 5 + r() * 4;
      for (let s = 0; s <= 6; s++) { const yy = y0 + 6 + len * s / 6, pp = c.front(u + Math.sin(s * 1.3) * 0.03, rad * 1.03, yy); d.push([pp[0] - wd * (1 - s / 9), pp[1]]); }
      const back = d.slice().reverse().map(p => [p[0] + 2 * wd, p[1]]); blot(f, Fx([...d, [d[6][0] + wd, d[6][1] + wd * 1.2], ...back]), mix(wax.lit, wax.mid, 0.3), { ink: SO.INKL });
      line(f, Fx(d.slice(0, 6).map(p => add(p, [wd * 0.5, 0]))), 2.2, mix(wax.lit, '#fffaf0', 0.5), { op: 0.8 }); void p0; }
    // the wick, black, leaning
    line(f, Fx([[0, y0 + 4], [2, y0 - 10], [5, y0 - 18]]), 4.2, INK);
    tops.push(Fx([[5, y0 - 20]])[0]);
    if (o.course !== 'void') K.fxReq(f, 'flame', Fx([[5, y0 - 16]])[0], 46 + h * 0.06, { col: '#c8642a' });
    else { blot(f, Fx([[-8, y0 - 16], [-5, y0 - 60], [3, y0 - 84], [9, y0 - 46], [9, y0 - 16]]), '#08060a'); line(f, Fx([[-8, y0 - 16], [-5, y0 - 60], [3, y0 - 84], [9, y0 - 46]]), 2.4, '#7a5a9a', { op: 0.9 }); }
  }
  return { focus: F([[20, -170]])[0], flames: tops, grip: { c: F([[0, 150]])[0], thumb: (o.ang || 0) - Math.PI / 2 } };
};
META.candle = { solid: true };

// ==== padlock: a heavy iron padlock, shut, seen a little from above and the right; its keyhole cover swung aside
O.padlock = (f, o = {}) => {
  const F = SO.frameOf(o, o.ang ?? -0.12), r = f.r, iron = MAT.iron(), dark = MAT.darkIron(), dv = [26, -22];
  // the shackle first: a thick round bar bent in a U, its far leg going down behind the body
  tube(f, F, [[110, -40], [112, -190], [92, -262], [0, -300], [-92, -262], [-112, -190], [-110, -40]], 52, iron);
  // the body: a shouldered block, its top and right side showing
  const body = [[-200, -60], [200, -60], [212, 110], [178, 196], [120, 254], [-120, 254], [-178, 196], [-212, 110]].map(p => [p[0], p[1]]);
  const bodyF = F(body); slab(f, bodyF, dv, iron, { frontLum: 0.74 });
  // a raised rim round the face, the hasp plate's seam across the top
  { const inset = body.map(p => [p[0] * 0.9, (p[1] - 90) * 0.9 + 92]); f.raw(`<path d="${SO.pd(F(inset))}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}" opacity="0.8"/>`); line(f, F(inset.slice(0, 2).map(p => add(p, [6, 6]))), 3, mix(iron.lit, '#fffaf0', 0.3), { op: 0.8, straight: true }); }
  line(f, F([[-190, -20], [192, -20]]), 3.6, INK, { straight: true }); line(f, F([[-188, -15], [190, -15]]), 2.4, mix(iron.lit, '#fffaf0', 0.2), { op: 0.7, straight: true });
  // the keyhole and its cover swung to the right on a rivet
  blot(f, F([[-24, 54], [24, 54], [30, 84], [12, 98], [20, 176], [-20, 176], [-12, 98], [-30, 84]]), '#070504', { ink: SO.INKM });
  line(f, F([[-14, 60], [-20, 84]]), 3, '#3a3a40', { op: 0.9 });
  slab(f, F([[40, 20], [124, 4], [134, 78], [48, 92]]), [7, -6], dark, { frontLum: 0.64 });
  rivet(f, F([[56, 36]])[0], 9, iron);
  for (const [x, y] of [[-162, 0], [162, 0], [-112, 222], [112, 222]]) rivet(f, F([[x, y]])[0], 10, iron);
  // rust blooming from the rivets and the bottom edge, a bright chip on the lit shoulder
  bloom(f, F, [128, 196], 40, RUST, r, 0.55); bloom(f, F, [-150, 60], 26, RUST, r, 0.45); bloom(f, F, [-20, 236], 30, RUST, r, 0.4);
  line(f, F([[-196, -46], [-200, 90]]), 5, mix(iron.lit, '#fffaf0', 0.45), { op: 0.65 });
  return { focus: F([[0, 60]])[0], sig: SB(F, [-215, -330, 240, 265]), feat: [], ells: [] };
};
META.padlock = { solid: true, act: 'press' };

// ==== bucket: an oak bucket of staves in two iron hoops, a bail handle, brimming and slopping over the lip
O.bucket = (f, o = {}) => {
  const F = SO.frameOf(o, o.ang ?? 0), r = f.r, oak = MAT.oak(), iron = MAT.darkIron(), empty = (o.state || {}).empty;
  const water = o.course && o.course !== 'physical' ? mix({ fire: '#8a3a26', frost: '#6a8494', lightning: '#857452', water: '#2e3e5a', toxin: '#5a6a34', void: '#3a2a44' }[o.course] || '#2e3e4a', '#2e3e4a', 0.5) : '#34464e';
  const tp = 0.8 + r() * 0.15, prof = [[172, -150], [168, -60], [172 - (172 - 158) / 0.2 * (1 - tp) * 0.3 - 14 * 0, 60], [172 * tp, 190], [172 * tp - 2, 200]];   // its own taper (L12)
  // the bail handle behind first (its far half), then the body
  tube(f, F, [[-176, -118], [-150, -290], [0, -346], [150, -290], [176, -118]], 13, iron);
  const b = lathe(f, F, prof, { mat: oak, t: 0.24, top: 'open', lip: 14, inside: '#1c140c', fill: empty ? null : { d: 16, k: 0.98, col: water, hi: '#b8cad0' },
    over: ({ front, F: FF, prof: pr }) => { let s = ''; for (let k = -6; k <= 6; k++) { const u = Math.sin(k / 6.6 * Math.PI / 2); const pts = FF(pr.map(([rr, y]) => front(u, rr, y)));
      s += `<path d="${SO.pd(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" opacity="0.75"/>`;
      s += `<path d="${SO.pd(pts.map(p => add(p, [SO.w(3), 0])), false)}" fill="none" stroke="${mix(oak.lit, '#fff1d6', 0.3)}" stroke-width="${SO.w(1.6)}" opacity="${u < 0.2 ? 0.55 : 0.2}"/>`; } return s; } });
  for (const [ya, yb] of [[-118, -96], [148, 172]]) band(f, F, prof, ya, yb, { mat: iron, t: 0.24, dr: 5 });
  for (const s of [-1, 1]) rivet(f, F([[s * 168, -124]])[0], 12, iron);
  // water slopping over the right of the lip and running down the staves
  if (!empty) { const sp = [[142, -150], [176, -128], [184, -70], [178, -20]]; tube(f, F, sp, 16, SO.mat(water, 'matte', { lit: '#9ab4bc' })); blot(f, F([[168, -10], [186, -14], [182, 8]]), water, { ink: SO.INKL }); }
  bloom(f, F, [90, 150], 20, RUST, r, 0.5);
  void b;
  return { focus: F([[0, -80]])[0], sig: SB(F, [-190, -360, 190, 230]), hook: F([[0, -350]])[0], grip: { c: F([[0, -345]])[0], thumb: (o.ang ?? 0) + Math.PI / 2 }, mouth: empty ? undefined : F([[178, -20]])[0], feat: empty ? [] : ['contents'], ells: [0.24, 0.24, 0.24] };
};
META.bucket = { solid: true, act: 'pour' };

module.exports = { O, META };
