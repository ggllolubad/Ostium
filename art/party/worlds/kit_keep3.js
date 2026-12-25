// What the keepers' third pass needed (2026-12-24, Cole: "no neck / floating head", "hands not resting on anything"):
//   nape()       a neck that carries the head out of the shoulders: throat, nape, the great sinew behind the ear, the jaw's shadow on it
//   pressHand()  a hand lying with weight on a level board, built in three dimensions and turned any way on it: finger ends flat, dark
//                where it touches. Its place is a point ON the board, so a room can be asked where that is
// Import freely.
'use strict';
const Q = require('./kit_keep2');
const { KK, V2, T2, E, INK, T, on, plane, skinLook } = Q;
const { add, sub, mul, lerp, mix, lp, ell, norm } = E;
const { clipTo, inkedFinger } = T2;

// h0: the head's frame. b, c: where the neck goes into the collar, behind and in front (canvas). L: the skin. o.fat: rolls at the nape;
// o.hair: colour of cropped hair on it; o.top, o.under: its upper ends behind the skull and under the chin (head units)
function nape(f, h0, b, c, L, o = {}) {
  const t0 = h0([o.top || [-0.36, 0.04]])[0], u0 = h0([o.under || [0.12, 0.46]])[0], fat = o.fat || 0, H = E.len(sub(h0([[1, 0]])[0], h0([[0, 0]])[0]));
  const back = [t0, add(lerp(t0, b, 0.3), [-H * (0.02 + 0.05 * fat), 0]), add(lerp(t0, b, 0.52), [-H * (0.0 + 0.012 * fat), 0]), add(lerp(t0, b, 0.74), [-H * (0.0 + 0.05 * fat), -H * 0.01]), b];
  const front = [c, add(lerp(u0, c, 0.5), [-H * 0.02, 0]), u0], p = [...back, lerp(b, c, 0.5), ...front, h0([[-0.1, 0.12]])[0]];
  on(f, p, { fill: L.skin, shadow: L.shade, light: L.light, shade: 0.3, maxShade: 9, inkW: 1.6, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.32, hatch: false, cast: false }, () => {
    // the jaw's shadow has an edge: it follows the jaw, a hand's breadth lower, and runs back to the ear
    const s = h0([[0.5, 0.2], [0.42, 0.7], [0.2, 0.78], [-0.02, 0.7], [-0.17, 0.52], [-0.26, 0.32], [-0.285, 0.1], [-0.1, 0.0]]); f.flat(s, mix(L.shade, '#1c0e10', 0.34), { op: 0.82 }); f.stroke(h0([[-0.24, 0.12], [-0.17, 0.32], [-0.04, 0.46], [0.14, 0.54]]), H * 0.1, '#1a0c0c', { op: 0.55 });
    clipTo(f, s, () => { for (let i = 0; i < 11; i++) f.line(h0([[-0.3 + i * 0.06, 0.14 + i * 0.02], [-0.24 + i * 0.06, 0.4 + i * 0.02], [-0.14 + i * 0.06, 0.72]]), 1.15, INK, { op: 0.4 }); });
    // the sinew from behind the ear to the breastbone, lit on its back; the hollow behind it
    const m0 = h0([[-0.24, 0.2]])[0], m1 = lerp(b, c, 0.62); f.stroke([m0, add(lerp(m0, m1, 0.5), [-H * 0.03, 0]), m1], H * 0.07, L.light, { op: 0.34 }); f.line([add(m0, [H * 0.05, 0]), add(lerp(m0, m1, 0.5), [H * 0.02, 0]), add(m1, [H * 0.05, 0])], 1.3, INK, { op: 0.42 });
    f.stroke([lerp(t0, m0, 0.4), lerp(lerp(t0, m0, 0.4), lerp(b, m1, 0.45), 0.55), lerp(b, m1, 0.45)], H * 0.06, L.shade, { op: 0.45 });
    if (fat) for (const [k, w] of [[0.4, 0.17], [0.62, 0.13]]) { const q = add(lerp(t0, b, k), [H * 0.0, 0]); f.stroke([add(q, [-H * 0.06, -H * 0.01]), add(q, [H * w * 0.5, H * 0.03]), add(q, [H * w, H * 0.02])], 2.2, INK, { op: 0.6 }); }
    if (o.hair) { const r = E.rng(17); for (let i = 0; i < 90; i++) { const k = r() ** 1.5 * (o.hairTo || 0.42), q = add(lerp(t0, b, k), [r() * H * 0.2 * (1 - k * 0.8) - 2, r() * 5 - 3]); f.line([q, add(q, [-2.4 + r() * 1.6, 5 + r() * 4])], 0.9 + r() * 0.6, i % 4 ? o.hair : mix(o.hair, '#2a2420', 0.45), { op: 0.85 }); } }
    // the collar's own dark at its root
    f.stroke([add(b, [-4, -2]), add(lerp(b, c, 0.5), [0, 3]), add(c, [6, -2])], H * 0.13, '#140a08', { op: 0.5 });
  });
}

// W: the wrist's place on the board (canvas); th: which way the fingers point on it (radians; 0 to the picture's right, + toward us); L: wrist
// to the middle finger's end, canvas px; thumb: -1 on the left of that way seen from above (a right hand), 1 on the right (a left hand).
// o.el: how steeply the board is seen (sine); o.spread, o.arch, o.fw (fat fingers), o.tips (stain of the finger ends), o.press: how white the
// knuckles; o.wrist: [half width far, near] of the arm that runs into it. Returns P(u, v, h) -> canvas.
function pressHand(f, W, th, L, skin, shade, thumb, o = {}) {
  const el = o.el ?? 0.3, ce = Math.sqrt(1 - el * el), ct = Math.cos(th), st = Math.sin(th), sp = o.spread ?? 1, ar = o.arch ?? 1, sg = thumb;      // v: thumb's side is sg * -1 ... kept so that v < 0 is the thumb for sg = -1
  const D = (u, v) => u * st + v * ct, P = (u, v, h = 0, c) => { const q = [W[0] + L * (u * ct - v * st), W[1] + L * D(u, v) * el - L * h * ce]; if (c) q.push(1); return q; };
  const dk = mix(skin, '#2a1210', 0.55), lt = mix(skin, '#fff3dc', 0.5), w = L * 0.135 * (o.fw || 1), hull = pts => { const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = l => { const r = []; for (const q of l) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], q) <= 0) r.pop(); r.push(q); } r.pop(); return r; }; return [...half(s), ...half(s.slice().reverse())]; };
  const s = sg, bu = [0.47, 0.5, 0.475, 0.42], bv = [0.165, 0.055, -0.055, -0.155].map(v => v * s), len = [0.41, 0.47, 0.43, 0.33], an = [0.13, 0.02, -0.1, -0.27].map(a => a * s * sp);
  const at = (i, t, h) => P(bu[i] + len[i] * t * Math.cos(an[i]), bv[i] + len[i] * t * Math.sin(an[i]), h);
  const J = [0, 1, 2, 3].map(i => ({ i, d: D(bu[i] + len[i] * 0.5, bv[i] + len[i] * 0.5 * Math.sin(an[i])), J: [at(i, -0.08, 0.155 * ar), at(i, 0.42, 0.16 * ar), at(i, 0.74, 0.085), at(i, 1, 0.05)] }));
  const tj = [P(0.1, 0.12 * s, 0.09), P(0.27, 0.27 * s, 0.1), P(0.42, 0.35 * s, 0.07), P(0.55, 0.37 * s, 0.05)], thumbNear = D(0.3, 0.3 * s) > D(0.3, 0);
  // where it lies: the board is dark under it, darkest at the very line of contact
  const foot = hull([[-0.06, 0.15], [-0.06, -0.15], [0.3, -0.24], [0.3, 0.24], ...[0, 1, 2, 3].map(i => [bu[i] + len[i] * 1.06 * Math.cos(an[i]), bv[i] + len[i] * 1.06 * Math.sin(an[i])]), [0.57, 0.38 * s]].map(([u, v]) => P(u, v, 0)));
  const c0 = foot.reduce((a, q) => add(a, q), [0, 0]).map(v => v / foot.length); Q.soft(f, add(c0, [0, L * 0.05]), L * 0.8, L * (0.12 + 0.3 * el), '#0c0604', 0.62); f.flat(foot.map(q => add(q, [L * 0.01, L * 0.028])), '#0c0604', { op: 0.5 }); f.line(foot.map((q, i) => [q, i]).filter(([q]) => q[1] >= c0[1] - 1).map(([q]) => add(q, [0, L * 0.012])).sort((a, b) => a[0] - b[0]), 2.6, '#0a0504', { op: 0.8 });      // the very line it touches along
  const digit = (j, k, tip) => { const e = j[3], g = norm(sub(j[3], j[2])); f.stroke([add(j[2], [0, w * 0.42]), add(e, add(mul(g, w * 0.3), [0, w * 0.34]))], w * 0.5, '#0a0504', { op: 0.75 }); inkedFinger(f, j, w * 1.05 * k, w * 0.8 * k, skin, tip, { nail: true }); };
  const drawThumb = () => digit(tj, 1.12, o.tips && o.thumbTip !== false ? o.tips : null);
  if (!thumbNear) drawThumb();
  for (const q of J.slice().sort((a, b) => a.d - b.d)) digit(q.J, q.i === 3 ? 0.86 : 1, o.tips);
  const [wf, wn] = o.wrist || [0.13, 0.13], kn = [0, 1, 2, 3].map(i => P(bu[i] + 0.0, bv[i], 0.165 * ar));
  const bk = hull([P(-0.1, wf * -1, 0.15), P(-0.1, wn, 0.05), P(-0.1, -wf, 0.05), P(-0.1, wn, 0.15), P(0.1, 0.17, 0.02), P(0.1, -0.17, 0.02), P(0.1, 0.13, 0.2), P(0.1, -0.13, 0.2), P(0.34, 0.2, 0.03), P(0.34, -0.2, 0.03), ...kn.map((k, i) => add(k, [ct * w * 0.32, -w * 0.4 + st * w * 0.2])), ...[0, 3].map(i => P(bu[i], bv[i] * 1.32, 0.08))]);
  // o.stand: the arm comes down on it from above (she leans): its half width in L. The hand is bent back at the wrist and runs up into it
  if (o.stand) { const a = o.stand; bk.splice(0, bk.length, ...hull([P(-0.13, -0.12, 0.02), P(-0.13, 0.12, 0.02), P(0.1, 0.17, 0.02), P(0.1, -0.17, 0.02), P(0.07 - a, 0, 0.4), P(0.07 + a, 0, 0.4), P(-0.16, 0, 0.12), P(0.34, 0.2, 0.03), P(0.34, -0.2, 0.03), ...kn.map(k => add(k, [ct * w * 0.32, -w * 0.4 + st * w * 0.2])), ...[0, 3].map(i => P(bu[i], bv[i] * 1.32, 0.08))])); }
  const d = f.part(bk, skinLook(f, skin, shade, { inkW: 0, inkHeavy: 0, maxShade: 6 }));
  clipTo(f, d, () => {
    const near = ct * 1 > 0 ? 1 : -1;      // the side of the hand toward us falls away into its own shade
    plane(f, [P(-0.2, 0.09 * near, 0.03), P(0.2, 0.12 * near, 0.09), P(0.5, 0.15 * near, 0.09), P(0.52, 0.34 * near, -0.05), P(-0.2, 0.34 * near, -0.05)], shade, 0.62);
    plane(f, [P(-0.12, -0.1 * near, 0.17), P(0.2, -0.14 * near, 0.21), P(0.46, -0.12 * near, 0.2), P(0.44, 0.02 * near, 0.18), P(0.1, 0.01, 0.17)], lt, 0.34);
    kn.forEach((k, i) => { f.stroke([P(0.02, bv[i] * 0.45, 0.17), P(0.24, bv[i] * 0.78, 0.19), k], w * 0.16, dk, { op: 0.42 }); f.flat(ell(add(k, [0, -w * 0.12]), w * 0.36, w * 0.27, 0, 9), mix(lt, '#fff6ea', o.press ?? 0.2), { op: 0.62 }); f.line([add(k, [ct * w * 0.3 - w * 0.2, -w * 0.32]), add(k, [ct * w * 0.52, 0]), add(k, [ct * w * 0.3 - w * 0.2, w * 0.32])], 1.1, INK, { op: 0.42 }); });
    for (let i = 0; i < 3; i++) f.stroke([P(bu[i] - 0.1, (bv[i] + bv[i + 1]) / 2, 0.15), P(bu[i] + 0.1, (bv[i] + bv[i + 1]) / 2, 0.13)], w * 0.2, dk, { op: 0.55 });
    if (o.veins !== false) f.line([P(-0.02, 0.03, 0.17), P(0.12, -0.03, 0.19), P(0.22, 0.05, 0.19), P(0.34, 0.0, 0.19)], 1.3, '#5c5a78', { op: 0.42 });
  });
  // its outline: none where the arm runs in, thin above, heavy below
  if (o.stand) {
    const T0 = P(0.07 - o.stand, 0, 0.4), T1 = P(0.07 + o.stand, 0, 0.4), same = (a, b) => E.len(sub(a, b)) < 0.01, n0 = bk.length; let i0 = bk.findIndex(q => same(q, T0)); const step = same(bk[(i0 + 1) % n0], T1) ? -1 : 1, ln = []; for (let i = 0; i < n0; i++) ln.push(bk[(i0 + step * i + n0 * 2) % n0]);
    const low = ln.reduce((m, q, i) => q[1] > ln[m][1] ? i : m, 0); ln[0] = lerp(ln[0], ln[1], 0.12); ln[n0 - 1] = lerp(ln[n0 - 1], ln[n0 - 2], 0.1); f.line(ln.slice(0, low + 2), 2.2, INK); f.line(ln.slice(low + 1), 1.6, INK);
    for (const [h, k] of [[0.31, 0.85], [0.265, 0.95]]) f.stroke([P(0.07 + o.stand * 0.1, 0.02, h - 0.02), P(0.07 + o.stand * 0.6, 0.02, h - 0.035), P(0.07 + o.stand * (k + 0.1), 0, h)], 1.7, INK, { op: 0.5 });      // the skin folds where the hand is bent back
    if (thumbNear) drawThumb(); return P;
  }
  const u0 = [ct, st * el], n = norm(u0), wr = P(-0.1, 0, 0.1), keep = bk.filter(q => (q[0] - wr[0]) * n[0] + (q[1] - wr[1]) * n[1] > L * 0.02), my = keep.reduce((a, q) => a + q[1], 0) / keep.length, by = (a, b) => ((a[0] - b[0]) * n[0] + (a[1] - b[1]) * n[1]);
  f.line(keep.filter(q => q[1] < my).sort(by).slice(0, -1), 1.5, INK); f.line(keep.filter(q => q[1] >= my).sort(by), 2.6, INK);
  if (thumbNear) drawThumb();
  return P;
}
// a keeper who stands behind a table of the room (not their own): what is under its far edge `y` is not drawn, or it shows through the soft dark under
// arms that lie on the board. `over`: the bones that do lie on it; `drop`: those that are wholly below
function behindTable(f, y, over, drop = []) {
  const r0 = f.runs.bind(f); f.defs.push(`<clipPath id="behind${f.o.seed}"><rect x="-400" y="-400" width="1400" height="${400 + y}"/></clipPath>`);
  f.runs = () => r0().filter(r => !drop.includes(r.bone)).map(r => over.includes(r.bone) ? r : Object.assign({}, r, { body: `<g clip-path="url(#behind${f.o.seed})">${r.body}</g>` })); return f;
}
// a hand planted on a board with the weight of a straight arm on it, its fingers TOWARD US (turned sideways it is a shin and a foot: reviewer, 2026-12-24). The arm comes down from behind and above;
// under it the back of the hand slopes to the knuckles, and the fingers fan out over the board, the thumb lying inward.
// W: the middle of the wrist, canvas; it stands o.up above the board. x: +1 when the thumb is to the picture's right. turn: which way the hand looks (px of its middle finger sideways). s: half its breadth
function plantHand(f, W, x, turn, s, skin, shade, o = {}) {
  const dk = mix(skin, '#2a1210', 0.55), lt = mix(skin, '#fff3dc', 0.5), aw = o.aw || s * 0.82, up = o.up || s * 0.5, w = s * 0.5, M = (u, v, c) => { const q = [W[0] + u * s * x + turn * Math.max(0, v), W[1] + (v < 0.8 ? v : 0.8 + (v - 0.8) * 0.9) * s]; return c ? [...q, 1] : q; };
  // knuckles of index, middle, ring, little (thumb's side first), where their joints and ends lie
  const K0 = [[0.62, 0.86], [0.2, 1.0], [-0.24, 0.98], [-0.64, 0.82]], K1 = [[0.86, 1.42], [0.26, 1.66], [-0.4, 1.6], [-0.98, 1.26]], K2 = [[0.95, 1.8], [0.3, 2.12], [-0.5, 2.02], [-1.22, 1.55]], K3 = [[0.98, 2.1], [0.31, 2.46], [-0.56, 2.34], [-1.38, 1.76]], KW = [0.94, 1, 0.96, 0.82];
  const T1 = [[0.62, 0.42], [1.12, 0.72], [1.6, 0.98], [1.98, 1.1]];
  // the dark it lies in: close under every finger, soft around the whole
  Q.soft(f, add(M(0.05, 1.35), [-s * 0.12, s * 0.12]), s * 1.7, s * 0.95, '#0c0604', 0.5);
  const fing = (J, k, tip) => { T2.soft(f, J.slice(1).map(q => add(q, [-w * 0.34, w * 0.4])), w * 0.62, '#0a0504', 0.62);      // away from the lamp only, with no edge
     inkedFinger(f, J, w * 1.0 * k, w * 0.74 * k, skin, tip); const a = J[3], b = J[2], g = norm(sub(a, b)), c = add(a, mul(g, w * 0.1)), an = Math.atan2(g[1], g[0]); f.flat(ell(c, w * 0.2, w * 0.17, an, 9), mix(mix(tip || skin, '#2a1c14', 0.15), '#d8c4a8', 0.45), { stroke: INK, sw: 0.6 }); };
  const tips = o.tips;
  fing(T1.map(q => M(...q)), 1.12, tips);
  for (const i of [3, 0, 2, 1]) fing([K0[i], K1[i], K2[i], K3[i]].map(q => M(...q)), KW[i], tips);
  // the back of the hand, one form with the wrist: no higher than the wrist is thick, nothing standing out behind it
  // It runs up into the arm: there it fades in, so no rim, step or line crosses the wrist (reviewer, 2026-12-24)
  const mid = f.id('kw'), y0 = W[1] - up, y1 = W[1] - s * 0.35, i0 = f.out.length; f.defs.push(`<linearGradient id="${mid}g" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="${W[0] - 200}" y="${y0}" width="400" height="300"><rect x="${W[0] - 200}" y="${y0}" width="400" height="300" fill="url(#${mid}g)"/></mask>`);
  const bk = [[-aw / s, -up / s], [-aw / s * 0.98, 0.1], [-0.86, 0.5], [-0.92, 0.84], [-0.68, 1.06], [-0.44, 1.02], [-0.24, 1.22], [-0.02, 1.12], [0.2, 1.24], [0.42, 1.06], [0.64, 1.1], [0.9, 0.86], [0.96, 0.62], [aw / s * 1.02, 0.2], [aw / s, -up / s]].map(q => M(...q));
  const d = f.part(bk, skinLook(f, skin, shade, { inkW: 0, inkHeavy: 0, maxShade: 6 }));
  clipTo(f, d, () => {
    plane(f, [[-1.1, 0.0], [-0.72, 0.2], [-0.7, 0.9], [-1.1, 1.1]].map(q => M(...q)), shade, 0.5); plane(f, [[-0.3, 0.0], [0.5, 0.0], [0.6, 0.6], [0.3, 0.9], [-0.3, 0.86]].map(q => M(...q)), lt, 0.3);
    K0.forEach(([u, v], i) => { f.stroke([M(u * 0.5, 0.06), M(u * 0.8, 0.45), M(u, v - 0.06)], w * 0.17, dk, { op: 0.45 }); f.stroke([M(u * 0.5 + 0.06, 0.1), M(u * 0.8 + 0.07, 0.45), M(u + 0.06, v - 0.1)], w * 0.12, lt, { op: 0.5 }); f.flat(ell(M(u, v + 0.02), w * 0.4, w * 0.3, 0, 9), mix(lt, '#fff6ea', o.press ?? 0.3), { op: 0.6 }); f.line([M(u - 0.15, v + 0.12), M(u, v + 0.2), M(u + 0.15, v + 0.12)], 1.1, INK, { op: 0.5 }); });
    for (let i = 0; i < 3; i++) { const q = lerp(K0[i], K0[i + 1], 0.5); f.stroke([M(q[0] * 0.92, q[1] - 0.2), M(q[0], q[1] + 0.2)], w * 0.22, dk, { op: 0.6 }); }
    f.line([M(0.1, 0.0), M(-0.02, 0.28), M(0.12, 0.5), M(0.0, 0.76)], 1.2, '#5c5a78', { op: 0.42 });
    f.stroke([M(-0.34, 0.1), M(-0.05, 0.17), M(0.22, 0.12)], 1.5, INK, { op: 0.4 });      // one short fold where the hand is bent back
  });
  f.line(bk.slice(0, 5), 2.2, INK); f.line(bk.slice(11), 1.8, INK);
  { const b = f.out.splice(i0).join('\n'); f.raw(`<g mask="url(#${mid})">${b}</g>`); }
}
module.exports = { nape, pressHand, plantHand, behindTable };
