'use strict';
// Elements drawn for the moment (Cole, 2026-12-08: "for elements can you not just repeat the image over and over but
// draw proprietary elemental arch and effects based on the situation"). Nothing here stamps a repeated piece along a
// path. Each element is one continuous shape built from the act's own geometry:
//   stream(C, el, pts, w, o)   the element travelling along a path: one body from the source to the end, its width,
//                              edges and pieces shed along it worked out from the path's direction and speed
//   burst(C, el, p, R, dir, o) where it lands: shaped by the direction it came from (a splash thrown forward, flames
//                              driven along the blow, crystals growing out of the struck side, a rift torn across it)
//   cling(C, el, foe, o)       the element taking hold of a foe's silhouette: fire licking up its hood and shoulders,
//                              rime crusting its front, arcs crawling its outline, water running off, a fume wrapping
//                              its hem, the void eating holes in it
//   fall(C, el, box, n, o)     the element coming down over an area (hail, a cold star's fall, ash, sparks)
// Drawn in the hybrid's ink: a rough dark contour on the outer form, flat tones inside, the core the brightest thing on
// the card. All coordinates are card px. Randomness comes from the card's seeded C.r(), so a card draws the same each time.
const G = require('./grit');
const { f } = require('./kit');
const INK = '#140a06';

// ---- geometry
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const len = a => Math.hypot(a[0], a[1]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, perp = a => [-a[1], a[0]];
const rotv = (a, t) => [a[0] * Math.cos(t) - a[1] * Math.sin(t), a[0] * Math.sin(t) + a[1] * Math.cos(t)];
const P = pts => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
function curve(pts, closed = false, t = 1) {   // Catmull-Rom through points, as cubic Beziers
  const n = pts.length; if (n < 3) return P(pts) + (closed ? 'Z' : '');
  const Q = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6 * t)},${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)},${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])},${f(p2[1])}`; }
  return d + (closed ? 'Z' : '');
}
// sample a path through the points evenly by length: [{p, d (unit direction), n (unit normal, the up side), t}]
function sample(pts, step = 10) {
  const dense = []; const n = pts.length;
  for (let i = 0; i < n - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t;
      dense.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  dense.push(pts[n - 1]);
  const L = [0]; for (let i = 1; i < dense.length; i++) L.push(L[i - 1] + len(sub(dense[i], dense[i - 1])));
  const tot = L[L.length - 1], m = Math.max(2, Math.round(tot / step)), out = []; let j = 0;
  for (let i = 0; i <= m; i++) { const s = tot * i / m; while (j < L.length - 2 && L[j + 1] < s) j++;
    const u = (s - L[j]) / ((L[j + 1] - L[j]) || 1), p = add(dense[j], mul(sub(dense[j + 1], dense[j]), u));
    const d = norm(sub(dense[Math.min(dense.length - 1, j + 1)], dense[j])); let nn = perp(d); if (nn[1] > 0) nn = mul(nn, -1);
    out.push({ p, d, n: nn, t: i / m }); }
  out.total = tot; return out;
}
// a ribbon along samples: width w(t, i) to either side (up side wu, down side wd)
function ribbon(S, wu, wd = wu) { const A = S.map((s, i) => add(s.p, mul(s.n, wu(s.t, i)))), B = S.map((s, i) => add(s.p, mul(s.n, -wd(s.t, i)))); return A.concat(B.reverse()); }

// ---- colour: each element's own tones, from the ink at the edge to the core; the grit grade dulls them a little but
// keeps the core the brightest thing on the card
const RAW = {
  fire: { ink: '#2a0e04', outer: '#b8401a', mid: '#e07a26', core: '#ffd98a', hot: '#fff6dc', smoke: '#2c2420' },
  frost: { ink: '#1a2c3a', outer: '#8fb4cc', mid: '#c6dfec', core: '#f2fbff', hot: '#ffffff', smoke: '#cfe2ec' },
  lightning: { ink: '#1c1030', outer: '#8a6ad8', mid: '#d8c8ff', core: '#fffbe0', hot: '#ffffff', smoke: '#3a3048' },
  water: { ink: '#0c1e30', outer: '#24547e', mid: '#4f8ab6', core: '#bfe2f2', hot: '#ffffff', smoke: '#d8eef6' },
  toxin: { ink: '#1a2208', outer: '#5e7a1e', mid: '#9ab83a', core: '#e2f09a', hot: '#f6ffd0', smoke: '#6e7a3a' },
  void: { ink: '#000000', outer: '#2a0c3a', mid: '#7a3aa0', core: '#e0b8ff', hot: '#ffffff', smoke: '#1a0a24' },
};
function col(el) { const c = RAW[el]; if (!G.ON()) return c; const o = {}; for (const k in c) o[k] = k === 'ink' ? c[k] : G.dull(c[k], 0.82, k === 'core' || k === 'hot' ? 1 : 0.94); return o; }
const ROUGH = () => `filter="url(#${G.ON() ? 'roughG' : 'rough'})"`;
const inked = (C, d, fill, w = 3.5, op = 1, ink = INK) => C.raw(`<path d="${d}" fill="${fill}" opacity="${op}"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" ${ROUGH()} opacity="${Math.min(1, op + 0.2)}"/>`);
const flat = (C, d, fill, op = 1, extra = '') => C.raw(`<path d="${d}" fill="${fill}" opacity="${op}" ${extra}/>`);
const glowAt = (C, p, R, c, op = 0.5) => { const id = 'eg' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`); };

// one flame tongue rising from a base point b, h tall, w wide, its tip carried by `lean` (a vector) and curled over
function tongue(b, w, h, up, lean, curl) {
  const s = perp(up), q = (u, v) => add(add(b, mul(s, u)), add(mul(up, v), mul(lean, Math.max(0, v) / h * Math.max(0, v) / h)));
  return curve([q(-w / 2, 0), q(-w * 0.55, h * 0.3), q(-w * 0.2 + curl * w * 0.2, h * 0.65), q(curl * w * 0.5, h), q(w * 0.28 + curl * w * 0.3, h * 0.6), q(w * 0.5, h * 0.26), q(w / 2, 0)], true, 0.95);
}
// a jagged line from a to b by midpoint displacement (a bolt's channel), rough by `amp`
function jag(r, a, b, amp, depth = 5) {
  let pts = [a, b];
  for (let k = 0; k < depth; k++) { const nx = [pts[0]]; for (let i = 1; i < pts.length; i++) { const m = mul(add(pts[i - 1], pts[i]), 0.5), dd = sub(pts[i], pts[i - 1]), nn = perp(norm(dd)); nx.push(add(m, mul(nn, (r() - 0.5) * amp * len(dd)))); nx.push(pts[i]); } pts = nx; amp *= 0.55; }
  return pts;
}
// a long ice prism from base b along d, length L, width w, with its lit facet
function prism(C, b, d, L, w, c, op = 1) {
  const n = perp(d), tip = add(b, mul(d, L)), sh = add(b, mul(d, L * 0.72));
  const out = [add(b, mul(n, w * 0.5)), add(sh, mul(n, w * 0.5)), tip, add(sh, mul(n, -w * 0.5)), add(b, mul(n, -w * 0.5))];
  inked(C, P(out) + 'Z', c.outer, 2.5, op, c.ink);
  flat(C, P([add(b, mul(n, w * 0.12)), add(sh, mul(n, w * 0.12)), tip, add(sh, mul(n, w * 0.5)), add(b, mul(n, w * 0.5))]) + 'Z', c.core, 0.85 * op);
  C.raw(`<path d="${P([add(b, mul(n, w * 0.12)), add(sh, mul(n, w * 0.12)), tip])}" stroke="${c.hot}" stroke-width="1.6" fill="none" opacity="${0.9 * op}"/>`);
}
function drop(C, p, d, rad, c) {   // a drop of water: a teardrop pointing back along its flight, a white catchlight
  const n = perp(d), tail = add(p, mul(d, -rad * 2.8));
  inked(C, `M${f(tail[0])},${f(tail[1])}Q${f(p[0] + n[0] * rad * 1.15)},${f(p[1] + n[1] * rad * 1.15)} ${f(p[0] + d[0] * rad)},${f(p[1] + d[1] * rad)}Q${f(p[0] - n[0] * rad * 1.15)},${f(p[1] - n[1] * rad * 1.15)} ${f(tail[0])},${f(tail[1])}Z`, c.mid, 1.8, 1, c.ink);
  C.raw(`<circle cx="${f(p[0] + d[0] * rad * 0.1 + n[0] * rad * 0.35)}" cy="${f(p[1] + d[1] * rad * 0.1 + n[1] * rad * 0.35)}" r="${f(rad * 0.3)}" fill="${c.hot}" opacity="0.85"/>`);
}
function lobe(C, p, R, c, op) { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R)}" fill="${c}" opacity="${op}" filter="url(#soft)"/>`); }

// ================= STREAM: the element travelling along a path
const STREAM = {
  // fire: one jet that widens from the source and breaks into tongues peeling back off its top edge, a hot core
  // running down its middle, smoke trailing above and behind, embers shed off the top
  fire(C, S, w, c, o) {
    const r = C.r, wob = S.map(() => 0.85 + r() * 0.3), W = t => w * (0.28 + 0.72 * Math.pow(t, 0.7));
    for (let i = 0; i < S.length; i += 3) { const s = S[i]; if (s.t < 0.2) continue; lobe(C, add(s.p, add(mul(s.n, W(s.t) * 1.6 + 20), mul(s.d, -30))), W(s.t) * (0.6 + r() * 0.5), c.smoke, 0.22); }
    glowAt(C, S[S.length - 1].p, w * 2.4, c.mid, 0.35);
    // tongues off the top edge, leaning back against the travel, longest where the jet is widest
    for (let i = 2; i < S.length; i += 2 + Math.floor(r() * 2)) { const s = S[i], b = add(s.p, mul(s.n, W(s.t) * 0.55)), h = W(s.t) * (0.9 + r() * 1.1);
      inked(C, tongue(b, W(s.t) * (0.55 + r() * 0.3), h, s.n, mul(s.d, -h * (0.5 + r() * 0.5)), (r() - 0.5) * 2), c.outer, 3, 1, c.ink); }
    const body = ribbon(S, (t, i) => W(t) * wob[i], (t, i) => W(t) * 0.75 * wob[i]);
    inked(C, curve(body, true, 0.9), c.outer, 3.5, 1, c.ink);
    flat(C, curve(ribbon(S, (t, i) => W(t) * 0.62 * wob[i], (t, i) => W(t) * 0.5 * wob[i]), true, 0.9), c.mid);
    flat(C, curve(ribbon(S, t => W(t) * 0.26, t => W(t) * 0.2), true, 0.9), c.core);
    flat(C, curve(ribbon(S, t => W(t) * 0.08 * (1 - t * 0.5), t => W(t) * 0.06), true, 0.9), c.hot, 0.9);
    for (let i = 0; i < Math.round(S.total / 22); i++) { const s = S[Math.floor(r() * S.length)], q = add(s.p, add(mul(s.n, W(s.t) * (1 + r() * 1.6)), mul(s.d, -r() * 40)));
      C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(-s.d[0] * 6 + s.n[0] * 5)},${f(-s.d[1] * 6 + s.n[1] * 5)}" stroke="${r() < 0.6 ? c.core : c.mid}" stroke-width="${f(2 + r() * 2.5)}" stroke-linecap="round"/>`); }
  },
  // water: one rope of water, thick at the source, thinning and breaking up toward the end; light running along it,
  // drops pulling off both edges and flying on ahead
  water(C, S, w, c, o) {
    const r = C.r, W = t => w * (1 - 0.55 * t) * (o.pour ? 0.8 + 0.2 * Math.sin(t * 20) : 1);
    const body = ribbon(S, t => W(t) * 0.5, t => W(t) * 0.5);
    inked(C, curve(body, true, 0.95), c.outer, 3, 1, c.ink);
    flat(C, curve(ribbon(S, t => W(t) * 0.42, t => W(t) * 0.05), true, 0.95), c.mid, 0.9);
    for (let k = 0; k < 3; k++) { const a = 0.1 + r() * 0.3, b = Math.min(1, a + 0.25 + r() * 0.4), seg = S.filter(s => s.t >= a && s.t <= b), off = (0.15 + k * 0.1);
      if (seg.length > 2) C.raw(`<path d="${curve(seg.map(s => add(s.p, mul(s.n, W(s.t) * off))))}" stroke="${c.hot}" stroke-width="${f(2 + r() * 2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
    for (let i = 3; i < S.length; i += 2) { const s = S[i]; if (r() > 0.35 + s.t * 0.5) continue; const side = r() < 0.6 ? 1 : -1;
      const q = add(s.p, add(mul(s.n, side * W(s.t) * (0.7 + r() * 1.4)), mul(s.d, r() * 30))); drop(C, q, norm(add(s.d, mul(s.n, side * 0.3))), 3 + r() * 6 * (1 - s.t * 0.4), c); }
  },
  // frost: a lance of rime: a hard crystalline band, its edges bristling with spikes raked forward, facet lines
  // across it, a cold breath of mist off it and flakes falling from it
  frost(C, S, w, c, o) {
    const r = C.r, W = t => w * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.8 + 0.2);
    for (let i = 0; i < S.length; i += 4) lobe(C, add(S[i].p, mul(S[i].n, w * 0.6)), w * (1 + r()), c.smoke, 0.18);
    const up = [], dn = [];
    S.forEach((s, i) => { const k = i % 3 === 1 ? 1.7 + r() * 0.8 : 1, fw = i % 3 === 1 ? 14 : 0; up.push(add(add(s.p, mul(s.n, W(s.t) * 0.5 * k)), mul(s.d, fw))); dn.push(add(add(s.p, mul(s.n, -W(s.t) * 0.5 * (i % 3 === 2 ? 1.6 + r() * 0.6 : 1))), mul(s.d, i % 3 === 2 ? 14 : 0))); });
    inked(C, P(up.concat(dn.reverse())) + 'Z', c.outer, 2.8, 1, c.ink);
    flat(C, curve(ribbon(S, t => W(t) * 0.3, t => W(t) * 0.05), true, 0.9), c.core, 0.9);
    for (let i = 2; i < S.length; i += 3) { const s = S[i]; C.raw(`<path d="${P([add(s.p, mul(s.n, W(s.t) * 0.5)), add(s.p, mul(s.d, 12)), add(s.p, mul(s.n, -W(s.t) * 0.5))])}" stroke="${c.ink}" stroke-width="1.4" fill="none" opacity="0.55"/>`); }
    C.raw(`<path d="${curve(S.map(s => add(s.p, mul(s.n, W(s.t) * 0.2))))}" stroke="${c.hot}" stroke-width="2.5" fill="none" opacity="0.9"/>`);
    for (let i = 0; i < Math.round(S.total / 30); i++) { const s = S[Math.floor(r() * S.length)], q = add(s.p, mul(s.n, -(W(s.t) + r() * 70))); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.5 + r() * 2.5)}" fill="${c.hot}" opacity="${f(0.4 + r() * 0.5)}"/>`); }
  },
  // lightning: the path is only the bolt's general course; the channel itself is torn jagged, forks peel off it
  // forward, a halo of the light round it and a white-hot core
  lightning(C, S, w, c, o) {
    const r = C.r, a = S[0].p, b = S[S.length - 1].p, guide = S.filter((s, i) => i % Math.max(1, Math.floor(S.length / 6)) === 0).map(s => s.p).concat([b]);
    let main = [a]; for (let i = 1; i < guide.length; i++) main = main.concat(jag(r, guide[i - 1], guide[i], 0.35, 4).slice(1));
    const forks = []; for (let k = 0; k < 2 + Math.round(S.total / 260); k++) { const i0 = Math.floor((0.25 + r() * 0.65) * (main.length - 1)), s = main[i0], d = norm(sub(b, a)), fd = rotv(d, (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.5));
      forks.push(jag(r, s, add(s, mul(fd, 80 + r() * 160)), 0.5, 4)); }
    const draw = (pts, ww) => { C.raw(`<path d="${P(pts)}" stroke="${c.outer}" stroke-width="${f(ww * 3.4)}" fill="none" stroke-linejoin="round" opacity="0.32" filter="url(#soft)"/>`);
      C.raw(`<path d="${P(pts)}" stroke="${c.ink}" stroke-width="${f(ww * 1.5)}" fill="none" stroke-linejoin="miter"/><path d="${P(pts)}" stroke="${c.mid}" stroke-width="${f(ww * 0.9)}" fill="none" stroke-linejoin="miter"/><path d="${P(pts)}" stroke="${c.hot}" stroke-width="${f(Math.max(1.5, ww * 0.35))}" fill="none"/>`); };
    for (const fk of forks) draw(fk, w * 0.35);
    draw(main, w * 0.6);
    for (const q of main.filter(() => r() < 0.05)) glowAt(C, q, w * 1.6, c.core, 0.45);
  },
  // void: a seam torn along the path: a black tear widest in the middle, its lips lit violet, threads and grit of
  // the air around drawn into it
  void(C, S, w, c, o) {
    const r = C.r, W = t => w * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.8 + r() * 0.35);
    const ws = S.map(s => W(s.t));
    for (let i = 0; i < Math.round(S.total / 14); i++) { const s = S[Math.floor(r() * S.length)], side = r() < 0.5 ? 1 : -1, dd = 30 + r() * 110, q = add(s.p, mul(s.n, side * dd));
      C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(q[0] - s.n[0] * side * dd * 0.35)},${f(q[1] - s.n[1] * side * dd * 0.35)}" stroke="${c.mid}" stroke-width="${f(1.5 + r() * 2)}" opacity="${f(0.3 + r() * 0.4)}" stroke-linecap="round"/>`); }
    glowAt(C, S[Math.floor(S.length / 2)].p, w * 3, c.mid, 0.3);
    const lips = ribbon(S, (t, i) => ws[i] * 0.5 + 5, (t, i) => ws[i] * 0.5 + 5);
    flat(C, curve(lips, true, 0.7), c.mid, 0.9);
    const tear = S.map((s, i) => add(s.p, mul(s.n, ws[i] * 0.5 * (0.7 + r() * 0.4)))).concat(S.map((s, i) => add(s.p, mul(s.n, -ws[i] * 0.5 * (0.7 + r() * 0.4)))).reverse());
    inked(C, P(tear) + 'Z', c.ink, 2, 1, c.ink);
    C.raw(`<path d="${curve(S.map((s, i) => add(s.p, mul(s.n, ws[i] * 0.5 + 4))))}" stroke="${c.core}" stroke-width="2" fill="none" opacity="0.8"/>`);
  },
  // toxin: a fume rolling along the path, swelling as it goes, see-through, beading and dripping from its belly
  toxin(C, S, w, c, o) {
    const r = C.r;
    for (let i = 0; i < S.length; i += 2) { const s = S[i], R = w * (0.4 + s.t * 0.9) * (0.8 + r() * 0.4); lobe(C, add(s.p, mul(s.n, (r() - 0.3) * R * 0.6)), R, c.outer, 0.35); }
    for (let i = 1; i < S.length; i += 3) { const s = S[i], R = w * (0.25 + s.t * 0.6); C.raw(`<circle cx="${f(s.p[0])}" cy="${f(s.p[1])}" r="${f(R)}" fill="${c.mid}" opacity="0.3"/><circle cx="${f(s.p[0])}" cy="${f(s.p[1])}" r="${f(R)}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.4" ${ROUGH()}/>`); }
    for (let i = 4; i < S.length; i += 5) { const s = S[i], q = add(s.p, [0, w * (0.4 + s.t * 0.5)]), l = 12 + r() * 26;
      inked(C, `M${f(q[0] - 4)},${f(q[1])}Q${f(q[0] - 4)},${f(q[1] + l)} ${f(q[0])},${f(q[1] + l + 4)}Q${f(q[0] + 4)},${f(q[1] + l)} ${f(q[0] + 4)},${f(q[1])}Z`, c.mid, 1.5, 0.9, c.ink); }
  },
};

// ================= BURST: where it lands, shaped by the direction it came from
const BURST = {
  // fire: the blow drives the flames on: tongues thrown up and forward in a fan from the contact, the hottest at the
  // root, smoke rolling off the top, embers flung along the line of the blow
  fire(C, p, R, d, c, o) {
    const r = C.r, up = norm(add([0, -1], mul(d, 0.55)));
    lobe(C, add(p, mul(up, R * 1.1)), R * 0.7, c.smoke, 0.35); lobe(C, add(p, add(mul(up, R * 1.5), mul(d, R * 0.3))), R * 0.5, c.smoke, 0.25);
    glowAt(C, p, R * 1.8, c.mid, 0.5);
    const n = 7 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 2.2 + (r() - 0.5) * 0.2, u = rotv(up, a), h = R * (1.25 - Math.abs(a) * 0.35) * (0.75 + r() * 0.4);
      inked(C, tongue(add(p, mul(u, R * 0.1)), R * (0.34 + r() * 0.12), h, u, mul(d, h * 0.25), (r() - 0.5) * 2), c.outer, 3, 1, c.ink); }
    for (let k = 0; k < n - 2; k++) { const a = (k / (n - 3) - 0.5) * 1.8, u = rotv(up, a), h = R * (0.85 - Math.abs(a) * 0.25) * (0.75 + r() * 0.3);
      flat(C, tongue(add(p, mul(u, R * 0.1)), R * 0.24, h, u, mul(d, h * 0.2), (r() - 0.5) * 2), c.mid); }
    flat(C, tongue(p, R * 0.42, R * 0.6, up, mul(d, R * 0.1), 0.3), c.core);
    C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] + R * 0.05)}" rx="${f(R * 0.22)}" ry="${f(R * 0.14)}" fill="${c.hot}"/>`);
    for (let k = 0; k < 18; k++) { const u = rotv(up, (r() - 0.5) * 2.6), q = add(p, add(mul(u, R * (0.7 + r() * 1.1)), mul(d, r() * R * 0.6)));
      C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(u[0] * 7)},${f(u[1] * 7)}" stroke="${r() < 0.6 ? c.core : c.mid}" stroke-width="${f(2 + r() * 3)}" stroke-linecap="round"/>`); }
  },
  // water: the blow throws the water on in jets fanned forward and up off the struck side, each jet curving down at
  // its end as it slows and breaking into a bead; a low collar of splash round the contact, spray and a cold mist
  water(C, p, R, d, c, o) {
    const r = C.r, fwd = norm(add(d, [0, -0.45]));
    lobe(C, add(p, mul(fwd, R * 0.4)), R * 0.9, c.smoke, 0.22);
    const n = 11 + Math.floor(r() * 3), jets = [];
    for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 2.6 + (r() - 0.5) * 0.18, u = rotv(fwd, a), L = R * (1.25 - Math.abs(a) * 0.32) * (0.7 + r() * 0.45); jets.push([u, L, 9 + r() * 8]); }
    jets.sort((x, y) => x[1] - y[1]);
    for (const [u, L, w0] of jets) { const m = add(p, mul(u, L * 0.55)), e = add(add(p, mul(u, L)), [0, L * 0.22]), nn = perp(u);
      const sh = [add(p, mul(nn, w0)), add(m, mul(nn, w0 * 0.6)), e, add(m, mul(nn, -w0 * 0.6)), add(p, mul(nn, -w0))];
      inked(C, curve(sh, true, 0.8), c.mid, 2, 0.95, c.ink);
      C.raw(`<path d="${curve([add(p, mul(nn, w0 * 0.3)), add(m, mul(nn, w0 * 0.25)), e])}" stroke="${c.hot}" stroke-width="${f(w0 * 0.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
      drop(C, add(e, [u[0] * 9, 12]), norm(add(u, [0, 0.9])), w0 * 0.55, c); }
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI, q = add(p, [Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.18]);
      inked(C, tongue(q, 12, R * (0.12 + r() * 0.14), norm([Math.cos(a) * 0.6, -1]), [0, 0], 0), c.mid, 1.6, 0.95, c.ink); }
    for (let k = 0; k < 22; k++) { const u = norm(add(rotv(fwd, (r() - 0.5) * 2.6), [0, -0.1])); drop(C, add(p, mul(u, R * (0.9 + r() * 0.9))), u, 2 + r() * 4, c); }
    C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.12)}" fill="${c.hot}" opacity="0.85"/>`);
  },
  // frost: crystals grow out of the struck side, longest along the blow, a rime crack running out round the contact,
  // a cold mist rolling off and flakes thrown
  frost(C, p, R, d, c, o) {
    // 2026-12-22 (Cole): the old fan of long points read as a cannabis leaf; the redone cards' blocky ice crust instead
    lobe(C, add(p, mul(d, R * 0.3)), R * 1.1, c.smoke, 0.25);
    return require('./parts_el2').frostHit(C, p, R * 0.95, Math.atan2(d[1], d[0]) * 180 / Math.PI, Math.floor(C.r() * 900) + 3, o || {});
  },
  frostOld(C, p, R, d, c, o) {
    const r = C.r;
    lobe(C, add(p, mul(d, R * 0.3)), R * 1.1, c.smoke, 0.25);
    for (let k = 0; k < 7; k++) { const a = r() * Math.PI * 2, pts = [p]; let q = p; for (let j = 0; j < 4; j++) { q = add(q, mul(rotv([Math.cos(a), Math.sin(a) * 0.6], (r() - 0.5) * 0.8), R * 0.25)); pts.push(q); }
      C.raw(`<path d="${P(pts)}" stroke="${c.ink}" stroke-width="2.5" fill="none" opacity="0.6"/><path d="${P(pts)}" stroke="${c.core}" stroke-width="1.2" fill="none" opacity="0.8"/>`); }
    const n = 9 + Math.floor(r() * 3), sh = [];
    for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 3.4 + (r() - 0.5) * 0.25, u = rotv(d, a), L = R * (1.25 - Math.abs(a) * 0.22) * (0.6 + r() * 0.5); sh.push([u, L]); }
    sh.sort((x, y) => x[1] - y[1]);
    for (const [u, L] of sh) prism(C, add(p, mul(u, -R * 0.1)), u, L, L * (0.16 + r() * 0.06), c);
    C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.16)}" fill="${c.hot}" opacity="0.9"/>`);
    for (let k = 0; k < 16; k++) { const u = rotv(d, (r() - 0.5) * 3), q = add(p, mul(u, R * (0.9 + r() * 0.8))); C.raw(`<path d="M${f(q[0] - 4)},${f(q[1])}h8M${f(q[0])},${f(q[1] - 4)}v8" stroke="${c.hot}" stroke-width="1.6" opacity="${f(0.5 + r() * 0.4)}"/>`); }
  },
  // lightning: the strike earths through the target: forks thrown out from the contact, longest along the blow and
  // down to the floor, a white flash at the root
  lightning(C, p, R, d, c, o) {
    const r = C.r; glowAt(C, p, R * 2, c.mid, 0.55); glowAt(C, p, R * 0.7, c.hot, 0.8);
    const n = 6 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const u = rotv(d, (k / n) * Math.PI * 2 + r() * 0.4), L = R * (0.6 + r() * 0.8) * (1 + Math.max(0, u[0] * d[0] + u[1] * d[1]) * 0.6), end = add(p, mul(u, L)), pts = jag(r, p, end, 0.45, 4), ww = 4 + r() * 4;
      C.raw(`<path d="${P(pts)}" stroke="${c.ink}" stroke-width="${f(ww * 1.4)}" fill="none"/><path d="${P(pts)}" stroke="${c.mid}" stroke-width="${f(ww * 0.8)}" fill="none"/><path d="${P(pts)}" stroke="${c.hot}" stroke-width="${f(ww * 0.3)}" fill="none"/>`);
      if (r() < 0.6) { const m = pts[Math.floor(pts.length * (0.4 + r() * 0.3))], e2 = add(m, mul(rotv(u, (r() - 0.5) * 1.4), L * 0.4)), q2 = jag(r, m, e2, 0.5, 3); C.raw(`<path d="${P(q2)}" stroke="${c.ink}" stroke-width="${f(ww * 0.8)}" fill="none"/><path d="${P(q2)}" stroke="${c.core}" stroke-width="${f(ww * 0.35)}" fill="none"/>`); } }
    C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.14)}" fill="${c.hot}"/>`);
  },
  // void: a rift torn across the line of the blow (its long axis square to it), its edges jagged like a crack, the dark
  // deepening to violet at the lips; cracks run out from its ends through the air, grit is dragged spiralling into it
  void(C, p, R, d, c, o) {
    const r = C.r, ax = perp(d), Lr = R * 0.9, Wd = R * 0.22;
    glowAt(C, p, R * 1.8, c.mid, 0.4);
    C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(R * 1.25)}" ry="${f(R * 0.95)}" fill="none" stroke="${c.core}" stroke-width="1.6" stroke-dasharray="4 10" opacity="0.45" transform="rotate(${f(Math.atan2(ax[1], ax[0]) * 57.3)} ${f(p[0])} ${f(p[1])})"/>`);
    for (let k = 0; k < 7; k++) { const end = add(p, mul(rotv(ax, (k % 2 ? 1 : -1) * 0 + (r() - 0.5) * 1.4 + (k < 4 ? 0 : Math.PI)), R * (1.0 + r() * 0.7))), st = add(p, mul(norm(sub(end, p)), Lr * 0.6)), q = jag(r, st, end, 0.35, 4);
      C.raw(`<path d="${P(q)}" stroke="${c.ink}" stroke-width="3.5" fill="none"/><path d="${P(q)}" stroke="${c.core}" stroke-width="1.4" fill="none" opacity="0.9"/>`); }
    for (let k = 0; k < 22; k++) { const a = r() * Math.PI * 2, dd = R * (0.5 + r() * 1.1), q = add(p, [Math.cos(a) * dd, Math.sin(a) * dd * 0.8]), sw = 0.5;
      const q2 = add(p, [Math.cos(a + sw) * dd * 0.75, Math.sin(a + sw) * dd * 0.6]);
      C.raw(`<path d="M${f(q[0])},${f(q[1])}Q${f((q[0] + q2[0]) / 2 + (p[0] - q[0]) * 0.1)},${f((q[1] + q2[1]) / 2 + (p[1] - q[1]) * 0.1)} ${f(q2[0])},${f(q2[1])}" stroke="${c.mid}" stroke-width="${f(1.5 + r() * 2)}" fill="none" opacity="${f(0.35 + r() * 0.45)}" stroke-linecap="round"/>`);
      if (r() < 0.45) C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(5 + r() * 6)},${f(-3)}l${f(-4)},${f(7)}z" fill="${c.outer}" stroke="${c.ink}" stroke-width="1.2"/>`); }
    const e1 = add(p, mul(ax, Lr)), e0 = add(p, mul(ax, -Lr)), A = jag(r, e0, e1, 0.12, 4), B = jag(r, e0, e1, 0.12, 4);
    const tear = A.map((q, i) => add(q, mul(d, Wd * Math.sin(Math.PI * i / (A.length - 1)) * (0.8 + r() * 0.4)))).concat(B.map((q, i) => add(q, mul(d, -Wd * Math.sin(Math.PI * i / (B.length - 1)) * (0.8 + r() * 0.4)))).reverse());
    const lip = tear.map(q => add(p, mul(sub(q, p), 1.12)));
    const gid = 'vr' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.5" cy="0.5" r="0.6"><stop offset="0.35" stop-color="#000000"/><stop offset="1" stop-color="${c.outer}"/></radialGradient>`);
    flat(C, P(lip) + 'Z', c.mid, 0.95);
    inked(C, P(tear) + 'Z', `url(#${gid})`, 2, 1, c.ink);
    C.raw(`<path d="${P(tear.slice(0, A.length))}" stroke="${c.core}" stroke-width="2" fill="none" opacity="0.8"/>`);
  },
  // toxin: a cloud billowing up off the contact in heavy inked lobes, darker and denser at its root, paler where it
  // climbs; spatter thrown along the blow, drops running off its underside
  toxin(C, p, R, d, c, o) {
    const r = C.r, lobes = [];
    for (let k = 0; k < 13; k++) { const t = r(), q = add(p, [(r() - 0.5) * R * (1.7 - t * 0.6) + d[0] * R * 0.35 * t, -t * R * 0.55 + R * 0.12]); lobes.push([q, R * (0.42 - t * 0.18) * (0.8 + r() * 0.4), t]); }   // spread wide and low over the struck: a heavy fume, never a column over a foe's head
    lobes.sort((x, y) => y[2] - x[2]);
    for (const [q, RR, t] of lobes) { const bl = []; for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2; bl.push(add(q, [Math.cos(a) * RR * (0.85 + r() * 0.3), Math.sin(a) * RR * (0.75 + r() * 0.3)])); }
      inked(C, curve(bl, true, 1), t > 0.55 ? c.mid : c.outer, 2.4, 0.72, c.ink);
      C.raw(`<path d="M${f(q[0] - RR * 0.55)},${f(q[1] - RR * 0.25)}A${f(RR * 0.7)},${f(RR * 0.7)} 0 0 1 ${f(q[0] + RR * 0.2)},${f(q[1] - RR * 0.62)}" stroke="${c.core}" stroke-width="${f(Math.max(2, RR * 0.12))}" fill="none" stroke-linecap="round" opacity="0.75"/>`); }
    for (let k = 0; k < 6; k++) { const q = add(p, [(r() - 0.5) * R * 1.1, R * 0.25]), l = 14 + r() * 30;
      inked(C, `M${f(q[0] - 5)},${f(q[1])}Q${f(q[0] - 5)},${f(q[1] + l)} ${f(q[0])},${f(q[1] + l + 5)}Q${f(q[0] + 5)},${f(q[1] + l)} ${f(q[0] + 5)},${f(q[1])}Z`, c.mid, 1.6, 0.95, c.ink); }
    for (let k = 0; k < 16; k++) { const u = rotv(d, (r() - 0.5) * 2.4), q = add(p, mul(u, R * (0.8 + r() * 0.8))); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(3 + r() * 6)}" fill="${c.mid}" stroke="${c.ink}" stroke-width="1.5"/>`); }
    glowAt(C, p, R * 0.6, c.core, 0.6);
  },
};

// ================= CLING: the element taking hold of a foe's silhouette (foe = the object hy.foe returns)
function front(foe) { const o = foe.outline, cx = o.reduce((a, q) => a + q[0], 0) / o.length, top = Math.min(...o.map(q => q[1])), bot = Math.max(...o.map(q => q[1]));
  const hd = foe.head, clear = q => !hd || len(sub(q, hd)) > 85;   // nothing drawn on the hood: the eyes stay readable
  return { cx, top, bot, edge: o.filter(q => (q[0] - cx) * foe.facing > 0 && q[1] < bot - 20 && clear(q)), upper: o.filter(q => q[1] < top + (bot - top) * 0.5 && clear(q)) }; }
const CLING = {
  fire(C, foe, c, o) { const F = front(foe), r = C.r; for (const q of F.upper.concat(F.edge).filter(() => r() < 0.45)) { const h = 26 + r() * 50; inked(C, tongue(q, 16 + r() * 10, h, [0, -1], [foe.facing * -6, -4], (r() - 0.5) * 2), c.outer, 2.2, 0.95, c.ink); flat(C, tongue(q, 7, h * 0.55, [0, -1], [0, 0], 0), c.core); }
    for (let k = 0; k < 10; k++) { const q = F.upper[Math.floor(r() * F.upper.length)]; lobe(C, add(q, [0, -60 - r() * 60]), 24 + r() * 20, c.smoke, 0.25); } },
  frost(C, foe, c, o) { const F = front(foe), r = C.r, e = F.edge.sort((a, b) => a[1] - b[1]);
    // rime in patches along the struck edge, not one line: short crusts with gaps, icicles hanging off them
    for (let i = 0; i + 2 < e.length; i += 3 + Math.floor(r() * 3)) { let seg = e.slice(i, i + 2 + Math.floor(r() * 2)); if (seg.length < 2) continue;
      // a crust is short: cut a long run between two far outline points down to its first 40 px
      { const a = seg[0], b = seg[1], L = len(sub(b, a)); if (L > 45) seg = [a, add(a, mul(sub(b, a), 40 / L))]; }
      const d = seg.length > 2 ? curve(seg) : P(seg); C.raw(`<path d="${d}" stroke="${c.ink}" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${d}" stroke="${c.mid}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.hot}" stroke-width="2.5" fill="none" opacity="0.9"/>`);
      prism(C, seg[0], norm([foe.facing * 0.5, 1]), 14 + r() * 22, 6, c); }
    for (const q of F.upper.filter(q => r() < 0.25)) prism(C, q, [0, 1], 16 + r() * 20, 6, c); },
  lightning(C, foe, c, o) { const F = front(foe), r = C.r, pts = F.edge.concat(F.upper);
    for (let k = 0; k < 5; k++) { const a = pts[Math.floor(r() * pts.length)], b = pts[Math.floor(r() * pts.length)]; if (len(sub(a, b)) < 40) continue; const q = jag(r, a, b, 0.5, 4);
      C.raw(`<path d="${P(q)}" stroke="${c.ink}" stroke-width="5" fill="none"/><path d="${P(q)}" stroke="${c.mid}" stroke-width="2.6" fill="none"/><path d="${P(q)}" stroke="${c.hot}" stroke-width="1" fill="none"/>`); } },
  water(C, foe, c, o) { const F = front(foe), r = C.r; C.raw(`<path d="${curve(F.edge.sort((a, b) => a[1] - b[1]))}" stroke="${c.core}" stroke-width="4" fill="none" opacity="0.7"/>`);
    for (const q of F.edge.concat(F.upper).filter(() => r() < 0.35)) { const l = 20 + r() * 50; C.raw(`<path d="M${f(q[0])},${f(q[1])}v${f(l)}" stroke="${c.mid}" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`); drop(C, add(q, [0, l + 12]), [0, 1], 4 + r() * 3, c); } },
  toxin(C, foe, c, o) { const r = C.r; for (let k = 0; k < 9; k++) { const q = foe.outline[Math.floor(r() * foe.outline.length)]; lobe(C, add(q, [0, -10]), 30 + r() * 30, c.outer, 0.35); }
    for (const q of front(foe).edge.filter(() => r() < 0.4)) inked(C, `M${f(q[0] - 4)},${f(q[1])}Q${f(q[0] - 4)},${f(q[1] + 30)} ${f(q[0])},${f(q[1] + 34)}Q${f(q[0] + 4)},${f(q[1] + 30)} ${f(q[0] + 4)},${f(q[1])}Z`, c.mid, 1.5, 0.9, c.ink); },
  void(C, foe, c, o) { const F = front(foe), r = C.r; for (const q of F.edge.filter(() => r() < 0.6)) for (let k = 0; k < 3; k++) { const at = add(q, [foe.facing * (8 + r() * 50), (r() - 0.5) * 30]), s = 4 + r() * 8;
    C.raw(`<path d="M${f(at[0])},${f(at[1])}l${f(s)},${f(-s * 0.4)}l${f(-s * 0.3)},${f(s)}z" fill="${c.outer}" stroke="${c.mid}" stroke-width="1.2" opacity="${f(0.6 + r() * 0.4)}"/>`); } },
};

// ================= FALL: the element coming down over an area (box = [x0, y0, x1, y1]), slanted by `slant`
const FALL = {
  frost(C, box, n, c, o) { const r = C.r, sl = o.slant ?? 0.35; for (let k = 0; k < n; k++) { const q = [box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1])], d = norm([sl, 1]), L = 30 + r() * 50;
    C.raw(`<path d="M${f(q[0] - d[0] * L * 2.2)},${f(q[1] - d[1] * L * 2.2)}L${f(q[0])},${f(q[1])}" stroke="${c.hot}" stroke-width="2" opacity="0.35" stroke-linecap="round"/>`); prism(C, add(q, mul(d, -L * 0.3)), d, L * 0.5, L * 0.22, c); } },
  fire(C, box, n, c, o) { const r = C.r; for (let k = 0; k < n; k++) { const q = [box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1])]; C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(3 - r() * 6)},${f(8 + r() * 8)}" stroke="${r() < 0.5 ? c.core : c.mid}" stroke-width="${f(2 + r() * 2)}" stroke-linecap="round"/>`); } },
};

const ELS = Object.keys(RAW);
// o.col: the element's drawing in other colours (a blue corpse-fire drawn as fire), same keys as col()
function stream(C, el, pts, w, o = {}) { if (!ELS.includes(el)) return C.line(curve(pts), { w: w * 0.4, col: C.pal[3], op: 0.7 }); STREAM[el](C, sample(pts, o.step || 12), w, o.col || col(el), o); return C; }
function burst(C, el, p, R, dir = [1, 0], o = {}) { if (!ELS.includes(el)) return C.burst(p, R, { dir }); BURST[el](C, p, R, norm(dir), o.col || col(el), o); return C; }
function cling(C, el, foe, o = {}) { if (ELS.includes(el) && foe && foe.outline) CLING[el](C, foe, o.col || col(el), o); return C; }
function fall(C, el, box, n = 16, o = {}) { (FALL[el] || FALL.fire)(C, box, n, col(el), o); return C; }
module.exports = { stream, burst, cling, fall, sample, curve, col, ELS, tongue, inked, flat };
