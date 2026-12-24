// Heroes at rest round the camp's fire (Cole, 2026-12-23): shared by art/party/rest/<id>.js.
// What must stay exactly the figure (helm, face, trunk, door, candles) is taken from the hero's own drawing, layer by layer, and set down in its new place;
// what sitting changes (hips, legs, skirts, arms, hands) is drawn anew with the same kits. Facing right, for a place left of the fire.
//   from(f, build, seat)  builds the hero's own figure under a light turned back by the seat's angle, so its shading is right once it is turned.
//                         seat: { at: [x, y] a point of the standing figure, to: [x, y] where it comes to lie, turn: degrees }
//        .put(bone, i...)  sets down its runs i (see list()) on this figure's bone;  .P(p) where a point of the standing figure has gone;  .seat(...) another place for the next put
//   turned(f, seat, draw)  draws with any kit as if upright, then turns what was drawn (a foot with its toes up)
//   rope, stone, onGround
'use strict';
const E = require('../engine');
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E;
const INK = '#1a120c', RAD = Math.PI / 180;

function placed(L0, seat, make) {   // makes a figure under the light as it falls on it before it is turned
  const old = Fig.passOpts, base = (old && old.light) || L0, a = (seat.turn || 0) * RAD;
  Fig.passOpts = Object.assign({}, old || {}, { light: rot(base, -a) });
  try { return make(); } finally { Fig.passOpts = old || null; }
}
const tf = s => `translate(${s.to[0]},${s.to[1]}) rotate(${s.turn || 0}) scale(${s.k || 1}) translate(${-s.at[0]},${-s.at[1]})`;
const where = s => p => { const q = add(s.to, rot(mul(sub(p, s.at), s.k || 1), (s.turn || 0) * RAD)); return p[2] ? [...q, 1] : q; };
const bodies = g => g.marks.map((m, k) => ({ bone: m.bone, i: m.i, end: k + 1 < g.marks.length ? g.marks[k + 1].i : g.out.length })).filter(m => m.end > m.i).map(m => ({ bone: m.bone, body: g.out.slice(m.i, m.end).join('\n') }));
function from(f, build, seat) {
  const cache = new Map(); let st = seat;
  const fig = s => { const k = s.turn || 0; if (!cache.has(k)) { const g = placed([-0.6, -0.8], s, build); const n = cache.size; f.defs.push([g.sharedDefs(), ...g.defs].join('\n').replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}_t${n}"`).replace(/url\(#([^)]+)\)/g, (m, i) => `url(#${i}_t${n})`)); cache.set(k, { runs: bodies(g), n: cache.size }); } return cache.get(k); };
  const own = (c, body) => body.replace(/url\(#([^)]+)\)/g, (m, i) => `url(#${i}_t${c.n})`);
  const o = {
    seat(s) { st = s; return o; }, P: p => where(st)(p), list: () => fig(st).runs.map((r, i) => i + ':' + r.bone),
    put(bone, ...ids) { const c = fig(st); f.bone(bone); for (const i of ids) { if (!c.runs[i]) throw new Error('no run ' + i); f.raw(`<g transform="${tf(st)}">${own(c, c.runs[i].body)}</g>`); } return o; },
  };
  return o;
}
function turned(f, seat, draw, opts = {}) {
  const g = placed(f.o.light, seat, () => new Fig(Object.assign({}, f.o, opts))), k = f.id('tn');
  g.n = 5000 + f.n * 50; draw(g);
  const sub_ = s => s.replace(/\b(id="|url\(#)([a-z]+\d+_\d+)/g, (m, a, b) => `${a}${k}${b}`);
  f.defs.push(...g.defs.map(sub_)); const T = tf(seat);
  for (const r of bodies(g)) { f.bone(r.bone); f.raw(`<g transform="${T}">${sub_(r.body)}</g>`); }
  return where(seat);
}
function clip(f, d, draw) { const i0 = f.out.length; draw(); const body = f.out.splice(i0).join('\n'), id = f.id('rc'); f.defs.push(`<clipPath id="${id}"><path d="${typeof d === 'string' ? d : E.smooth(d, true)}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); }
const spline = (p, n = 6) => { const o = [], C = i => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = C(i - 1), b = C(i), c = C(i + 1), d = C(i + 2); o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } o.push(p[p.length - 1].slice(0, 2)); return o; };
// a laid cord along pts, its strands slanting
function rope(f, pts, w, col = '#a3936f', o = {}) {
  const p = spline(pts, 8), dd = mix(col, '#1a1216', 0.75), l = mix(col, '#fff6de', 0.42); if (o.cast) f.line(p.map(q => add(q, [2, 3])), w + 2, '#120c0a', { op: 0.35 });
  f.line(p, w + 2.2, INK); f.line(p, w, col); let s = 0;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = E.len(sub(b, a)) || 1, d = mul(sub(b, a), 1 / L), n = [-d[1], d[0]]; for (; s < L; s += w * 0.95) { const q = add(a, mul(d, s)); f.line([add(add(q, mul(n, -w * 0.46)), mul(d, -w * 0.32)), add(add(q, mul(n, w * 0.46)), mul(d, w * 0.36))], Math.max(0.8, w * 0.22), dd, { op: 0.8, straight: true }); f.line([add(add(q, mul(n, -w * 0.4)), mul(d, w * 0.14)), add(q, mul(d, w * 0.36))], Math.max(0.7, w * 0.18), l, { op: 0.7, straight: true }); } s -= L; }
  return p;
}
// a field stone to sit on: faces with edges, worn round, chipped; earth heaped against its foot
function stone(f, pts, faces, col = '#5a554e') {
  const d = f.part(pts, { fill: col, shade: 0.3, maxShade: 26, inkHeavy: 4, tex: 'mottle' + f.o.seed, texOp: 0.5, k: 0.72 });
  clip(f, d, () => { for (const [p, c, op] of faces) { f.flat(p.map(q => [...q.slice(0, 2), 1]), c === 'l' ? mix(col, '#fff3d8', 0.35) : mix(col, '#141018', 0.6), { op }); f.line(p, 1.4, INK, { op: 0.45 }); }
    const b = E.bbox(pts); for (let i = 0; i < 26; i++) { const q = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])]; f.flat(ell(q, 1 + f.r() * 3, 0.8 + f.r() * 1.6, f.r() * 3, 6), i % 3 ? '#2a2622' : '#8a8274', { op: 0.5 }); }
    for (let i = 0; i < 4; i++) { const q = [b[0] + (0.15 + f.r() * 0.7) * (b[2] - b[0]), b[1] + (0.2 + f.r() * 0.4) * (b[3] - b[1])]; f.line([q, add(q, [6 + f.r() * 8, 10 + f.r() * 8]), add(q, [4 + f.r() * 14, 24 + f.r() * 12])], 1.3, INK, { op: 0.6 }); } });
  return d;
}
// the shadow a sitting body presses into the ground, and a few crumbs of earth along it. On the root, under everything
function onGround(f, x0, x1, gy, h = 9) {
  const m = (x0 + x1) / 2, r = (x1 - x0) / 2; f.bone('root');
  f.flat(ell([m, gy - 2], r * 1.04, h, 0, 26), '#120d0b', { op: 0.42 }); f.flat(ell([m, gy - 2], r * 0.9, h * 0.6, 0, 26), '#0c0908', { op: 0.45 });
  for (let i = 0; i < 12; i++) { const x = x0 + f.r() * (x1 - x0), s = 1.6 + f.r() * 3; f.part([[x - s, gy + 1], [x - s * 0.6, gy - s], [x + s * 0.5, gy - s * 0.9], [x + s, gy + 1]], { fill: '#4a3f33', inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); }
}
module.exports = { from, turned, placed, where, clip, spline, rope, stone, onGround, INK };
