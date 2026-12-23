'use strict';
// Hold Steady (redrawn 2026-12-22). A breach battered in a town wall, roofs burning beyond. His pavise stands propped in the gap with its back to us -> in its lee he has set the bow on its nose, his boot in the stirrup, one hand round the top of the stock
// -> the goat's-foot lever's claws are over the string, his other hand hauls its handle up and in: the string is on its way to the nut.
// 3D: he faces left, toward the breach; the bow stands before him, its string side away from him. Layers: breach -> pavise -> him -> bow, lever -> fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), U = require('../parts_du2'), G = require('../parts_pvs').G, Z = require('../parts_pv3'), V = require('../parts_pv5'), Q6 = require('../parts_pvu').townBreach(), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hold_steady', { land: [330, 200] }), floorY = 586; P.inkDefs(C); Q6.breach(C, { gap: [70, 930], L: [390, 320], clear: [510, 960] }); G.soft(C, 220, floorY + 10, 230, 16, 0.75);
  // ---- the pavise, back to us
  const pl = 52, pr = 372, ptop = 118, pbot = floorY + 8, Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  P.haft(C, [pl + 120, 260], [pr + 60, floorY + 4], { r: 8, col: '#5a4230' });   // the prop, leaning out behind (our side)
  // its outline: an arched top, the sides tapering a little to the foot (a pavise, not a door)
  const mid = (pl + pr) / 2, outline = [];
  outline.push([pl + 14, pbot]); for (let i = 0; i <= 16; i++) { const t = i / 16, a = Math.PI * (1 - t); outline.push([mid + Math.cos(a) * (pr - pl) / 2, ptop + 44 - Math.sin(a) * 52]); } outline.push([pr - 12, pbot]);
  // its edge thickness on the right (we see past it a little)
  C.cel(Dp([[pr, ptop + 44], [pr + 12, ptop + 50], [pr + 2, pbot], [pr - 12, pbot]]), '#3e3024', { w: 3, hatch: 0.2, tone: 0.15 });
  const cid = 'hs' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(outline)}"/></clipPath>`);
  // concave back (the face bulges toward the foes): lit along both edges, dark down its middle valley
  const gid = 'hg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a48"/><stop offset="0.3" stop-color="#5a4430"/><stop offset="0.5" stop-color="#2e2216"/><stop offset="0.7" stop-color="#5a4430"/><stop offset="1" stop-color="#a88460"/></linearGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><rect x="${pl - 5}" y="${ptop - 20}" width="${pr - pl + 10}" height="${pbot - ptop + 30}" fill="url(#${gid})"/>`);
  for (let i = 1; i < 6; i++) { const x = pl + (pr - pl) * i / 6; C.raw(`<path d="M${f(x)},${ptop - 20}L${f(x + (mid - x) * 0.06)},${pbot}" stroke="#1a120a" stroke-width="${i === 3 ? 5 : 2.6}"/><path d="M${f(x + 3)},${ptop - 20}L${f(x + 3 + (mid - x) * 0.06)},${pbot}" stroke="#b8946c" stroke-width="1.1" opacity="0.45"/>`);
    for (let g = 0; g < 2; g++) { const gx = x - 20 + g * 10; C.raw(`<path d="M${f(gx)},${ptop}Q${f(gx + 5)},${f((ptop + pbot) / 2)} ${f(gx - 2)},${pbot}" stroke="#2e2014" stroke-width="1" fill="none" opacity="0.45"/>`); } }
  // the painted canvas of the face, turned over the edge all round: a band of its ochre and faded red paint, tacked
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="#b8945c" stroke-width="28"/><path d="${Dp(outline)}" fill="none" stroke="#7a2a1e" stroke-width="28" stroke-dasharray="60 90" opacity="0.8"/><path d="${Dp(outline.map(p => [mid + (p[0] - mid) * 0.9, p[1] + (p[1] < 300 ? 14 : 0)]))}" fill="none" stroke="#2a1a0e" stroke-width="2" opacity="0.7"/>`);
  for (let i = 1; i < outline.length - 1; i++) { const p = outline[i], q = [mid + (p[0] - mid) * 0.95, p[1] + 7]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="#7a7a78" stroke="${INK}" stroke-width="0.9"/>`); }
  C.raw(`<rect x="${pl - 5}" y="${pbot - 150}" width="${pr - pl + 10}" height="154" fill="${G.lg(C, [[0, '#120c08', 0], [1, '#120c08', 0.8]])}"/>`);   // damp and dirt creeping up from the ground
  C.raw('</g>');
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="3.4"/>`);
  // the battens: heavy bars nailed across, bent to follow the concave back (a shallow V into the middle valley)
  for (const y of [250, 470]) { A.fbar(C, [[pl + 18, y], [mid, y + 10], [pr - 16, y - 4]], 32, { pal: A.PAL.wood, t: 9, grain: 4, seed: y }); for (const x of [pl + 44, mid, pr - 44]) A.rivet(C, [x, y + (x === mid ? 10 : 0) - 3], 4.5, '#6a6a68'); }
  // the grip: a leather loop riveted to the upper batten
  { const g0 = [mid - 40, 252], g1 = [mid + 36, 254]; A.fbar(C, [g0, [mid - 30, 296], [mid + 26, 298], g1], 13, { pal: { base: '#4a2e1a', dark: '#1a0e06', lite: '#8a6040', edge: '#b08860' }, t: 4 }); A.rivet(C, g0, 5, '#8a7a5a'); A.rivet(C, g1, 5, '#8a7a5a'); }
  // the guige strap: leather from the top corners, sagging in a loop
  { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([pl + 34 + (pr - pl - 68) * t, ptop + 52 + Math.sin(Math.PI * t) * 92]); }
    A.fbar(C, pts, 14, { pal: { base: '#4a2e1a', dark: '#1a0e06', lite: '#8a6040', edge: '#b08860' }, t: 4 });
    for (const p of [pts[0], pts[16]]) A.rivet(C, p, 6, '#8a7a5a'); }
  // ---- him, the bow, the lever
  const s = 0.86, X = G.bow(C, { butt: [604, 268], dir: [-0.02, 1] }, { s: 0.86, cant: 58, draw: 0.5, span: 1.22, stirrup: 0 }), t = X.tread(0, 0.6), at = [778, 330], h = [508, 262]; for (const [x, w] of [[t[0] + 14, 92], [856, 84]]) G.soft(C, x, 578, w, 11, 0.7);
  const F = U.fit(C, 'pursuivant', { torso: 24, head: 12 }, { at, scale: s, rot: 0, mirror: true }, { feet: { f: [t[0] + 14, 552], n: [862, 552] } });
  V.stirrupRing(C, X, 1.5, 'far');
  G.man(C, F.pose, { at, scale: s, mirror: true, lit: { dx: 5, dy: 3, rim: '#ffc890' } }, { n: { to: U.L2(X.P(2.02, 74, 0), h, 0.78), hand: 'fist', grip: -100 }, f: { hand: 'cradle', stock: X.hold(0.35) },
    mid: H => { H.back('f'); H.card(() => { V.stirrupRing(C, X, 1.5, 'far', 1); V.stirrupRing(C, X, 1.5, 'near'); X.back(); Z.goatsFoot(C, X, h, { s: 0.84, sa: X.sA, pin: 1.62 }); }); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.fore('n'); H.back('n'); H.hand('n'); } }).put();
  return C.svg();
};
