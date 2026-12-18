'use strict';
// Tinder (object card: it floats, no figure). Chain: his tinderbox, a small box of blackened iron with thick walls,
// floats with its lid swung open on its hinge -> the C-shaped steel striker has just raked down across the flint
// above it -> a shower of orange sparks falls into the box -> one has caught in the pitch-soaked rag inside: a small
// flame stands up with real tongues, the cloth's edges charring with an ember line, a short thread of smoke.
// Built in 3D (cm; x across, y depth away from us, z up), seen from the front-right and a little above. Real size:
// box 10 x 6 x 4 cm, walls 0.6 cm thick (their thickness shows round the rim), lid hinged on the back edge on three
// knuckles, opened past upright; striker 8 cm across; flint a 4 cm nodule. Light from the upper right; the flame
// lights the inside of the box and the underside of the striker orange.
// Layers: shadow haze -> lid (inside face, hinge) -> inner back and left walls -> rag and its flame -> front and right
// outer walls -> rim (wall thickness) -> sparks -> flint -> striker.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_tinder', { land: [900, 130] });
  P.inkDefs(C);
  const O = [440, 500], k = 30;
  const pr = ([x, y, z]) => [O[0] + k * (x * 0.95 + y * 0.42), O[1] + k * (x * 0.1 - y * 0.55 - z * 0.82)];
  const D = pts => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  const Lt = (() => { const v = [0.5, 0.25, 0.85], l = Math.hypot(...v); return v.map(q => q / l); })();
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const X = hex(a), Y = hex(b); return '#' + X.map((v, i) => Math.round(v + (Y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const IRN = ['#141618', '#44484c', '#a0a6ac'];
  const tone = (n, M = IRN, warm = 0) => { const t = 0.15 + 0.85 * Math.max(0, n[0] * Lt[0] + n[1] * Lt[1] + n[2] * Lt[2]); let c = t < 0.55 ? mix(M[0], M[1], t / 0.55) : mix(M[1], M[2], (t - 0.55) / 0.45); return warm ? mix(c, '#d0782a', warm) : c; };
  const face = (pts, n, { M = IRN, warm = 0, ink = 2.6, grime = 0.35 } = {}) => { const q = pts.map(pr), c = tone(n, M, warm), gid = 'tf' + C.id_(), ys = q.map(p => p[1]);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.min(...ys))}" x2="0" y2="${f(Math.max(...ys))}"><stop offset="0" stop-color="${mix(c, '#c8ccd0', 0.15)}"/><stop offset="0.6" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', grime)}"/></linearGradient>`);
    C.raw(`<path d="${D(q)}" fill="url(#${gid})" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>`); return q; };
  const ln = (pts, w, col, op = 1) => C.raw(`<path d="M${pts.map(pr).map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  let z = 5; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const dents = (pts3, n) => { for (let i = 0; i < n; i++) { const a = pts3[0], b = pts3[1], d = pts3[3], u = rnd() * 0.8 + 0.1, v = rnd() * 0.7 + 0.15, p = [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v], c = pr(p), r = 3 + rnd() * 3;
    C.raw(`<path d="M${f(c[0] - r)},${f(c[1])}A${f(r)},${f(r * 0.6)} 0 0 1 ${f(c[0] + r)},${f(c[1])}" stroke="#0e1012" stroke-width="1.3" fill="none" opacity="0.7"/><path d="M${f(c[0] - r)},${f(c[1] + 0.7)}A${f(r)},${f(r * 0.6)} 0 0 0 ${f(c[0] + r)},${f(c[1] + 0.7)}" stroke="#9aa0a6" stroke-width="1" fill="none" opacity="0.55"/>`); } };
  C.glow(560, 520, 300, '#000000', 0.3);
  const X0 = -5, X1 = 5, Y0 = 0, Y1 = 6, Z1 = 4, T = 0.6;
  // ---- the lid: hinged on the back top edge, swung open past upright (leaning back 15 deg); we see its inside face
  const la = 105 * Math.PI / 180, LH = 6, lidP = (x, d) => [x, Y1 + Math.sin(la - Math.PI / 2) * d, Z1 + Math.cos(la - Math.PI / 2) * d];
  const lidIn = [lidP(X0, 0), lidP(X1, 0), lidP(X1, LH), lidP(X0, LH)];
  face(lidIn, [0, -0.97, 0.26], { warm: 0.22 });
  dents(lidIn, 2);
  // its turned-down rim (thickness) along the free edge and the right edge
  face([lidP(X1, 0), lidP(X1 + T, 0), lidP(X1 + T, LH), lidP(X1, LH)], [1, 0, 0]);
  ln([lidP(X0, LH), lidP(X1, LH)], 2, '#c8ccd0', 0.8);
  // the hinge: three knuckles on the back edge with the pin through
  for (const x of [-3.5, 0, 3.5]) { const a = pr([x - 0.8, Y1 + 0.15, Z1 + 0.1]), b = pr([x + 0.8, Y1 + 0.15, Z1 + 0.1]); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#55595e" stroke-width="9" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1] - 2.5)}L${f(b[0])},${f(b[1] - 2.5)}" stroke="#c8ccd0" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`); }
  // ---- inside: the back wall's inner face and the left wall's inner face (lit warm by the flame), the floor
  face([[X0 + T, Y1 - T, 0.6], [X1 - T, Y1 - T, 0.6], [X1 - T, Y1 - T, Z1], [X0 + T, Y1 - T, Z1]], [0, -1, 0], { warm: 0.45, grime: 0.6 });
  face([[X0 + T, Y0 + T, 0.6], [X0 + T, Y1 - T, 0.6], [X0 + T, Y1 - T, Z1], [X0 + T, Y0 + T, Z1]], [1, 0, 0], { warm: 0.35, grime: 0.6 });
  // ---- the rag: a crumpled heap of cloth filling the box, dark with pitch, its folds lit; charred where it burns
  const rc = [0.2, 3, 3.6], heap = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 1 + 0.25 * Math.sin(i * 2.3) + 0.12 * Math.sin(i * 5.1); heap.push(pr([rc[0] + Math.cos(a) * 4.3 * r, rc[1] + Math.sin(a) * 2.5 * r, rc[2] + 0.9 * Math.sin(i * 1.7) + (Math.sin(a) < 0 ? 0.6 : 0)])); }
  C.cel(K.smooth(heap, true, 0.8), '#3a2c20', { w: 2.4, hatch: 0.2, tone: 0.18 });
  // folds: soft ridges, lit on their upper side
  for (const [a0, b0, w] of [[[-3, 2, 4.4], [1, 3.5, 4.6], 1], [[-1, 1.2, 4.3], [3, 2.2, 4.5], 0.8], [[0.5, 4.4, 4.3], [3.6, 4, 4.4], 0.7], [[-3.6, 4, 4.2], [-1, 4.6, 4.4], 0.7]]) {
    const pa = pr(a0), pb = pr(b0), pm = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 - 8 * w];
    C.raw(`<path d="M${f(pa[0])},${f(pa[1])}Q${f(pm[0])},${f(pm[1])} ${f(pb[0])},${f(pb[1])}" stroke="#16100a" stroke-width="${f(4 * w)}" fill="none" opacity="0.7"/><path d="M${f(pa[0])},${f(pa[1] - 3)}Q${f(pm[0])},${f(pm[1] - 3)} ${f(pb[0])},${f(pb[1] - 3)}" stroke="#8a6a48" stroke-width="${f(2 * w)}" fill="none" opacity="0.75"/>`); }
  // the burning spot: a ragged black char with an orange ember line round it, and the flame standing on it
  const fp = pr([1.0, 2.6, 4.6]), char = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = (i % 2 ? 16 : 24) + rnd() * 6; char.push([fp[0] + Math.cos(a) * r, fp[1] + Math.sin(a) * r * 0.5]); }
  C.raw(`<path d="${K.smooth(char, true, 0.5)}" fill="#0e0a08"/><path d="${K.smooth(char, true, 0.5)}" fill="none" stroke="#d87a22" stroke-width="3" opacity="0.95"/><path d="${K.smooth(char, true, 0.5)}" fill="none" stroke="#ffd28a" stroke-width="1.2"/>`);
  C.glow(fp[0], fp[1] - 30, 120, '#ffa040', 0.55);
  AL.fireO(C, [fp[0], fp[1] + 2], 40, 86, { n: 3, smoke: 0.5, drift: 0.2, embers: 5 });
  // ---- the outer walls: front (toward us) and right, thick iron with dents, grime toward the bottom, a lit top edge
  const front = [[X0, Y0, 0], [X1, Y0, 0], [X1, Y0, Z1], [X0, Y0, Z1]];
  face(front, [0, -1, 0.05]); dents(front, 5);
  face([[X1, Y0, 0], [X1, Y1, 0], [X1, Y1, Z1], [X1, Y0, Z1]], [1, 0, 0.05]);
  // the rim: the walls' thickness seen from above (lit), round the opening
  face([[X0, Y0, Z1], [X1, Y0, Z1], [X1 - T, Y0 + T, Z1], [X0 + T, Y0 + T, Z1]], [0, 0, 1], { ink: 2 });
  face([[X1, Y0, Z1], [X1, Y1, Z1], [X1 - T, Y1 - T, Z1], [X1 - T, Y0 + T, Z1]], [0, 0, 1], { ink: 2 });
  ln([[X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1]], 2, '#dfe4e8', 0.85);
  // a hasp on the front where the lid closes
  { const h = [[-0.6, Y0 - 0.05, 3.9], [0.6, Y0 - 0.05, 3.9], [0.6, Y0 - 0.05, 2.6], [-0.6, Y0 - 0.05, 2.6]]; face(h, [0, -1, 0.1], { ink: 2 }); A.rivet(C, pr([0, Y0 - 0.1, 3.1]), 3.5); }
  // ---- the strike: the flint (a dark nodule with conchoidal facets) above the box and the C-shaped steel striker just
  // raked down past it; the sparks fly from where steel met stone and fall into the box
  const fl = pr([7.2, 0.5, 10.5]);
  { const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 38 * (0.75 + 0.3 * Math.abs(Math.sin(i * 1.7))); pts.push([fl[0] + Math.cos(a) * r, fl[1] + Math.sin(a) * r * 0.78]); }
    C.cel(K.smooth(pts, true, 0.3), '#8a847a', { w: 2.6, hatch: 0.1, tone: 0.15, rough: false });
    for (const [dx, dy, r] of [[8, -10, 14], [-10, 4, 11], [12, 10, 9]]) C.raw(`<path d="M${f(fl[0] + dx - r)},${f(fl[1] + dy)}A${f(r)},${f(r * 0.7)} 0 0 1 ${f(fl[0] + dx + r)},${f(fl[1] + dy)}" stroke="#8a8680" stroke-width="1.6" fill="none" opacity="0.8"/>`);
    C.raw(`<path d="M${f(fl[0] - 2)},${f(fl[1] - 22)}L${f(fl[0] + 16)},${f(fl[1] - 18)}" stroke="#d8d4cc" stroke-width="2" opacity="0.85"/>`); }
  const hit = [fl[0] - 14, fl[1] + 30];
  // sparks: short orange streaks falling from the strike into the box, a few hot white, some still in the air
  for (let i = 0; i < 22; i++) { const t = rnd(), a0 = hit, tx = fp[0] + (rnd() - 0.5) * 120, ty = fp[1] - 10 + (rnd() - 0.5) * 40, q = [a0[0] + (tx - a0[0]) * t, a0[1] + (ty - a0[1]) * t + 20 * Math.sin(Math.PI * t) * -1], d = [tx - a0[0], ty - a0[1]], l = Math.hypot(d[0], d[1]), L = 8 + rnd() * 12;
    C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(q[0] - d[0] / l * L)},${f(q[1] - d[1] / l * L)}" stroke="#d87a22" stroke-width="${f(2 + rnd() * 1.6)}" stroke-linecap="round" opacity="0.9"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.4 + rnd())}" fill="#fff0c0"/>`); }
  C.glow(hit[0], hit[1], 40, '#ffc060', 0.6);
  // the striker: a flat C of steel, its grip loop toward the upper right, its striking edge just past the flint's lower
  // edge; a thick flat bar (face, thickness, lit edge), warm underneath from the flame
  { // a fire-steel: a straight flat striking bar, its two ends curled up and back into scrolls (the grip), lying just
    // below and past the flint where it has raked down
    const a = [hit[0] - 30, hit[1] + 34], b = [hit[0] + 130, hit[1] + 62], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], nn = [u[1], -u[0]];
    const scroll = (e, sg) => { const pts = [e]; for (let i = 1; i <= 14; i++) { const t = i / 14, ang = t * Math.PI * 1.7, r = 26 * (1 - t * 0.55); const cc = [e[0] + nn[0] * 26 + u[0] * sg * 4, e[1] + nn[1] * 26 + u[1] * sg * 4]; pts.push([cc[0] - nn[0] * Math.cos(ang) * r + u[0] * sg * Math.sin(ang) * r, cc[1] - nn[1] * Math.cos(ang) * r + u[1] * sg * Math.sin(ang) * r]); } return pts; };
    const sL = scroll(a, -1).reverse(), sR = scroll(b, 1);
    A.fbar(C, [...sL, A.lerp2(a, b, 0.33), A.lerp2(a, b, 0.66), ...sR], 13, { pal: { base: '#5a5f64', dark: '#1a1c1e', lite: '#b8bec4', edge: '#eef2f4' }, t: 6, dents: 4, seed: 3 });
    // the warm light of the flame and the strike on its underside
    C.raw(`<path d="M${f(a[0])},${f(a[1] + 5)}L${f(b[0])},${f(b[1] + 5)}" stroke="#e08a3a" stroke-width="2.2" opacity="0.6"/>`);
    for (const [dy, op] of [[-12, 0.35], [-24, 0.2]]) P.dry(C, [[a[0] + 10, a[1] + dy - 30], [A.lerp2(a, b, 0.5)[0], A.lerp2(a, b, 0.5)[1] + dy - 34], [b[0] - 10, b[1] + dy - 30]], 4, '#e8dcc4', { dry: 1, body: false, op, bristles: 3 }); }
  return C.svg();
};
