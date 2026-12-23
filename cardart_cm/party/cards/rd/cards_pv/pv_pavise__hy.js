'use strict';
// Pavise (repair 2026-12-21: bow3, a real place, draped foes). On a palisade's platform at sundown. Chain: the Pursuivant crouched low on his near knee behind his pavise, only his hat, eyes and the bow over its
// rim -> the tall shield planted in the mud before him (its prop stick behind, its foot in the mud), its painted face to
// the foes -> it has taken the blow: a foe's cleaver is bitten deep into its face and stuck there (Block) -> his spanned
// bow (bolt loaded) lies on its top edge, his fist round the stock, aimed at the foes coming on at the right.
// 3D: the pavise stands right in front of him, facing front-right (face normal 80 deg off screen right, toward us), so
// it hides him from his back to his knee. Its face is curved: two boards meeting at a raised vertical ridge, each side bowing back, so the
// right half (toward the light) is lit and the left half turns into shade, the ridge a lit crease with a dark side; its
// near (left) edge shows the boards' thickness. The paint, chips, gouges and mud are laid in the face's own (u, v) frame
// and shaded with it. Real size 2.4h x 3.9h (its top here at his chin as he crouches). The slung pavise and strap are left out of the figure: this is that one.
// Anchors: the rim is the line under the stock where it rests (measured on the bow), so the bow lies ON the rim; the
// figure is placed so its knee and shin sit on the floor; the cleaver bites a point of the face's own frame.
// Layers: floor (fades) -> distant foes -> prop stick -> figure (no slung pavise) -> pavise (edge strip, paint, form
// shading over it, ridge, chips, gouges, mud, iron edging and nails) -> cleaver -> bow and near fist over the rim.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), HX = require('../parts_hx'), SS = require('../parts_pvs'), G = SS.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pavise', { land: [900, 200] });
  P.inkDefs(C);
  const tilt = 0, s = 0.98, floorY = 604;
  const base = { thigh_f: -63, shin_f: 44, thigh_n: -18 - tilt, shin_n: 78, torso: 32, head: -16 };
  const o = { at: [330, floorY - 184 * s], scale: s, glow: 0.2, lit: { dx: -5, dy: 4, rim: '#ffd8a0' } }, him = G.bowman(C, base, o, { deg: 2, state: 'loaded', cant: 40, span: 1.15, head: 'heavy', vane: '#f2e8c8', gf: 2.75 }), X = him.X, B = { at: (t, y) => X.P(t, -y, 6) };
  A.palisade(C, { seed: 12, top: 232, sky: ['#3a2434', '#d08850'], stake: [104, 80, 62], lit: '#ffd8a0' });
  // the foes the cleaver came from, coming on at the right, further off (darker, smaller)
  { const L = [780, 120], lit = '#ffdca8'; C.raw('<path d="M812,352L850,352L850,404L822,404Z" fill="#33251c"/>'); A.cloak(C, { spine: [[1056, 588], [1054, 510], [1048, 430], [1040, 366], [1030, 334]], k: 0.6, face: -1, head: 4, L, lit, eyes: 'slit', seed: 8, glow: 0.24, near: { el: [1012, 450], wr: [980, 482], hand: 'fist' } });
    A.cloak(C, { spine: [[912, 604], [906, 516], [896, 426], [884, 352], [868, 314]], k: 0.7, face: -1, head: 6, L, lit, eyes: 'wide', seed: 5, glow: 0.24, wind: 0.2, near: { el: [838, 452], wr: [806, 398], hand: 'open' }, far: { el: [946, 330], wr: [934, 262], hand: 'open' } }); }   // the near one has let go of the cleaver it left in the boards
  // ---- the pavise's frame. The rim runs under the stock (two points on its underside); the face hangs from it.
  // it stands right before him and faces front-right (toward the foes coming on from the right and toward us), so it
  // covers him from his back to his knee; the rim is level, at the height of the stock's underside where the stock
  // crosses its right part (the bow rests there and rises to his cheek)
  const W0 = 2.4 * 101.28 * s * 0.97, Wp = W0 * 0.6, tR = 2.95, xR = B.at(tR, 17)[0] + 40, xL = xR - Wp;   // (2026-12-22) turned: its face looks at the foes and only a little toward us, so it stands between him and them, foreshortened; its left edge is the nearer one
  const r0 = B.at(tR, 17), ru = [1, 0.075], rimY = x => r0[1] + (x - r0[0]) * ru[1];
  const bulge = 0.16 * W0;   // how far the ridge stands out (toward the foes and us); shows as a shift to the right
  const dep = xi => bulge * (1 - Math.pow(Math.abs(xi), 1.25));   // the face's depth across it: a ridge at the middle
  // a point of the face: u 0..1 left to right, v 0..1 top to bottom
  const at = (uu, v) => { const xi = uu * 2 - 1, x = xL + uu * Wp, yT = rimY(x) - dep(xi) * 0.1, yB = floorY + 10 - 22 * uu;
    return [x + dep(xi) * 0.72, yT + (yB - yT) * v]; };
  // its outline, with rounded top corners
  const N = 40, top = [], RC = 0.07;
  for (let i = 0; i <= N; i++) { const uu = i / N; let v = 0; if (uu < RC) v = RC * 2.2 * (1 - Math.sqrt(1 - Math.pow((RC - uu) / RC, 2))); if (uu > 1 - RC) v = RC * 2.2 * (1 - Math.sqrt(1 - Math.pow((uu - 1 + RC) / RC, 2))); top.push(at(uu, v * 0.35)); }
  const outline = [...top, at(1, 1), at(0, 1)];
  const Dp = (pts, z = true) => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  // the prop stick behind it: from under its top down and back to the mud behind (only its lower end shows past the edge)
  P.haft(C, at(0.1, 0.24), [xL - 74, floorY - 6], { r: 8, col: '#5a4230' });
  // the figure behind it
  G.soft(C, xL + Wp * 0.7, floorY + 2, Wp * 0.9, 12, 0.7); him.put();
  // the near edge: the boards' thickness, in shade
  const th = 10, e0 = at(0, 0.03), e1 = at(0, 1);
  C.cel(Dp([e0, [e0[0] - th, e0[1] + 4], [e1[0] - th, e1[1] - 2], e1]), '#3e3024', { w: 3, hatch: 0.25, tone: 0.15 });
  const cid = 'pvf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(outline)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  // the paint: a dull ochre field, a faded red-brown chevron, a roundel with the abbey door in tarnished gold, all laid
  // in the face's frame (so they bend over the ridge)
  const quad = (u0, u1, v0, v1, n = 8) => { const a = []; for (let i = 0; i <= n; i++) a.push(at(u0 + (u1 - u0) * i / n, v0)); for (let i = n; i >= 0; i--) a.push(at(u0 + (u1 - u0) * i / n, v1)); return a; };
  C.raw(`<path d="${Dp(quad(-0.05, 1.05, -0.05, 1.05, 20))}" fill="#a08a62"/>`);
  { const chev = [], n = 20; for (let i = 0; i <= n; i++) { const uu = i / n; chev.push(at(uu, 0.5 - 0.18 * (1 - Math.abs(uu * 2 - 1)))); } for (let i = n; i >= 0; i--) { const uu = i / n; chev.push(at(uu, 0.66 - 0.18 * (1 - Math.abs(uu * 2 - 1)))); }
    C.raw(`<path d="${Dp(chev)}" fill="#6e2a1e" opacity="0.85"/>`); }
  { const ring = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; ring.push(at(0.5 + Math.cos(a) * 0.17, 0.2 + Math.sin(a) * 0.105)); }
    C.raw(`<path d="${Dp(ring)}" fill="#3a2418" opacity="0.85"/><path d="${Dp(ring)}" fill="none" stroke="#a88a48" stroke-width="4" opacity="0.8"/>`);
    const door = [at(0.44, 0.27)]; for (let i = 0; i <= 8; i++) { const a = Math.PI + Math.PI * i / 8; door.push(at(0.5 + Math.cos(a) * 0.06, 0.18 + Math.sin(a) * 0.035)); } door.push(at(0.56, 0.27));
    C.raw(`<path d="${Dp(door)}" fill="#9a7c40" opacity="0.85"/>`); }
  // chipped paint down to pale gesso and grey wood, mostly near the edges and the ridge
  for (const [uu, v, r] of [[0.08, 0.3, 0.04], [0.92, 0.18, 0.05], [0.72, 0.72, 0.035], [0.18, 0.8, 0.05], [0.95, 0.55, 0.03], [0.5, 0.42, 0.025], [0.3, 0.1, 0.03]]) {
    const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (0.6 + C.r() * 0.7); pts.push(at(uu + Math.cos(a) * rr, v + Math.sin(a) * rr * 0.7)); }
    C.raw(`<path d="${Dp(pts)}" fill="#cbbb94" opacity="0.85"/><path d="${Dp(pts)}" fill="none" stroke="#3a2c1c" stroke-width="1.2" opacity="0.7"/>`); }
  // mud splashed up its foot
  { const m = [], n = 16; for (let i = 0; i <= n; i++) m.push(at(i / n, 0.86 + 0.025 * Math.sin(i * 0.9) + 0.012 * Math.sin(i * 2.3))); m.push(at(1, 1.1), at(0, 1.1));
    C.raw(`<path d="${Dp(m)}" fill="#3a2a1c" opacity="0.8"/>`); for (let i = 0; i < 22; i++) { const c = at(C.r(), 0.68 + C.r() * 0.17); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(1.5 + C.r() * 3.2)}" fill="#3a2a1c" opacity="0.75"/>`); } }
  // FORM SHADING over the paint, strip by strip across the face: each strip's normal from the face's own curve (the left
  // board turns toward us and away from the light, the right board toward the light); shade and light laid over
  const n0 = [Math.cos(80 * Math.PI / 180), 0, Math.sin(80 * Math.PI / 180)], ax = [Math.sin(80 * Math.PI / 180), 0, -Math.cos(80 * Math.PI / 180)], Lt = [0.62, 0.45, 0.64];
  // (laid as one smooth gradient across the face: no strips, no seams)
  const stops = [], NS = 24; let maxL = 0, minL = 1; const lams = [];
  for (let i = 0; i <= NS; i++) { const uu = i / NS, xi = uu * 2 - 1, dd = -Math.sign(xi || 1e-6) * 1.25 * Math.pow(Math.abs(xi) + 1e-6, 0.25) * bulge / (Wp / 2) * 2.2;
    let nn = [n0[0] - ax[0] * dd, 0, n0[2] - ax[2] * dd]; const nl = Math.hypot(...nn); nn = nn.map(v => v / nl);
    const lam = Math.max(0, (nn[0] * Lt[0] + nn[2] * Lt[2]) / Math.hypot(...Lt)); lams.push(lam); }
  lams.forEach((lam, i) => { const uu = i / NS, edge = Math.pow(Math.abs(uu * 2 - 1), 3) * 0.25;   // each board darkens a little toward its outer edge
    const sh = Math.max(0, 0.66 - lam) * 1.9 + edge, li = Math.max(0, lam - 0.66) * 1.7;
    stops.push(`<stop offset="${f(uu)}" stop-color="${sh > li ? '#140c06' : '#fff2d4'}" stop-opacity="${f(Math.min(0.72, sh > li ? sh : li))}"/>`); });
  const gsh = 'pvs' + C.id_(); C.def(`<linearGradient id="${gsh}" gradientUnits="userSpaceOnUse" x1="${f(at(0, 0.5)[0])}" y1="0" x2="${f(at(1, 0.5)[0])}" y2="0">${stops.join('')}</linearGradient>`);
  C.raw(`<path d="${Dp(quad(-0.05, 1.05, -0.05, 1.05, 20))}" fill="url(#${gsh})"/>`);
  // the ridge: a lit crease on its right, a dark line on its left; the board joints showing faintly
  { const a = at(0.5, 0), b = at(0.5, 1); C.raw(`<path d="M${f(a[0] - 2)},${f(a[1])}L${f(b[0] - 2)},${f(b[1])}" stroke="#1e140a" stroke-width="3" opacity="0.7"/><path d="M${f(a[0] + 2)},${f(a[1])}L${f(b[0] + 2)},${f(b[1])}" stroke="#fff0cc" stroke-width="2.2" opacity="0.75"/>`);
    for (const uu of [0.25, 0.75]) { const p = [at(uu, 0), at(uu, 1)]; C.raw(`<path d="${Dp(p, false)}" stroke="#1e140a" stroke-width="2.6" opacity="0.75"/><path d="${Dp(p.map(q => [q[0] + 2.4, q[1]]), false)}" stroke="#fff0cc" stroke-width="1.2" opacity="0.4"/>`); }
    // the boards' own grain under the worn paint
    const r = A.rng11(6); for (let i = 0; i < 46; i++) { const uu = 0.04 + r() * 0.92, v = r() * 0.86, l = 0.06 + r() * 0.2, w = (r() - 0.5) * 0.02, q = [at(uu, v), at(uu + w, v + l * 0.5), at(uu, v + l)]; C.raw(`<path d="${K.smooth(q, false)}" stroke="${i % 4 ? '#2a1a0e' : '#f0dcb0'}" stroke-width="${f(0.9 + r() * 1.3)}" fill="none" opacity="${i % 4 ? 0.42 : 0.3}" stroke-linecap="round"/>`); } }
  // old gouges: cuts with a dark groove and a pale lip
  HX.cracks(C, at(0.22, 0.52), 28, 2, { lip: '#e0d0a8', groove: '#20160e', w: 2.6, a0: -30 });
  HX.cracks(C, at(0.82, 0.84), 22, 2, { lip: '#e0d0a8', groove: '#20160e', w: 2.4, a0: 200 });
  C.raw('</g>');
  // the iron edging: a flat band round its top and sides, nails along it, a lit lip on the top edge
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="15" stroke-linejoin="round" clip-path="url(#${cid})"/><path d="${Dp(outline)}" fill="none" stroke="#4e4e50" stroke-width="10" stroke-linejoin="round" clip-path="url(#${cid})"/><path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  { const tt = top.slice(2, -2); C.raw(`<path d="${Dp([...tt, ...tt.slice().reverse().map(p => [p[0] - 3, p[1] - 6])])}" fill="#6a6a68" stroke="${INK}" stroke-width="2"/>`); }
  C.raw(`<path d="${Dp(top.slice(3, -3), false)}" stroke="#b8b8b4" stroke-width="1.8" fill="none" opacity="0.75"/>`);
  for (let i = 0; i <= 12; i++) { const t = i / 12; for (const c of [at(0.025, 0.05 + t * 0.85), at(0.975, 0.05 + t * 0.85), at(0.07 + t * 0.86, 0.018)]) C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="2.8" fill="#8a8a88" stroke="${INK}" stroke-width="1"/><circle cx="${f(c[0] - 0.8)}" cy="${f(c[1] - 0.9)}" r="1" fill="#e8e8e4"/>`); }
  // it stands on the planks: its shadow at its foot
  G.soft(C, xL + Wp * 0.5, floorY + 6, Wp * 0.8, 7, 0.75);
  // the cleaver bitten deep into the lit board, its handle standing out toward the foes
  { const b = at(0.47, 0.6), k = 0.86, g = [b[0] + 33 * k, b[1] + 26]; G.soft(C, b[0] + 6, b[1] + 6, 16, 62, 0.55); HX.steelCleaver(C, g, [0.1, -0.995], 1, k); void P; SS.biteIn(C, [b[0] + 1, b[1] - 88 * k], [b[0] - 7, b[1] - 4], 5); }
  // the bow lies on the rim: bow and hands once more over it
  G.clip(C, `M${f(xL - 30)},100H900V470H${f(xL - 30)}Z`, () => G.bowman(C, base, { ...o, only: 'upper', glow: 0, lit: { dx: -5, dy: 4, rim: '#6a5a44' } }, { deg: 2, state: 'loaded', cant: 40, span: 1.15, head: 'heavy', vane: '#f2e8c8', gf: 2.75 }).put());
  return C.svg();
};
