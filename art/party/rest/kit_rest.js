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
// the ground under a resting hero, on the root and under everything: a tight dark line where each thing touches (spans: [[x0, x1], ...] of stone, heel, seat, hem), and one long
// soft shadow falling away from the fire, which is always at the right (a mirrored hero's falls the other way by itself). reach: how far it runs out to the left of x0
function onGround(f, spans, gy, o = {}) {
  const x0 = Math.min(...spans.map(s => s[0])), x1 = Math.max(...spans.map(s => s[1])), reach = o.reach ?? 86, id = f.id('sh'); f.bone('root');
  f.defs.push(`<filter id="${id}" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="9 3.4"/></filter>`);
  const long = [[x1 - 30, gy + 3], [x1 - 90, gy - 5], [(x0 + x1) / 2, gy - 9], [x0, gy - 9], [x0 - reach, gy - 5], [x0 - reach - 8, gy], [x0 - reach * 0.4, gy + 6], [(x0 + x1) / 2, gy + 7]];
  f.raw(`<path d="${E.smooth(long, true)}" fill="#0b0808" opacity="0.5" filter="url(#${id})"/>`);
  for (const [a, b] of spans) { f.flat(ell([(a + b) / 2, gy + 1], (b - a) / 2 + 5, 5.4, 0, 22), '#0e0a09', { op: 0.5 }); f.flat(ell([(a + b) / 2, gy + 1], (b - a) / 2 + 1, 3, 0, 22), '#070505', { op: 0.85 }); }
  for (let i = 0; i < 9; i++) { const x = x0 + f.r() * (x1 - x0), s = 1.4 + f.r() * 2.4; f.part([[x - s, gy + 3], [x - s * 0.6, gy + 2 - s], [x + s * 0.5, gy + 2 - s * 0.9], [x + s, gy + 3]], { fill: '#4a3f33', inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); }
}
// a torn end of cloth LYING on the ground: from its root (two points) out along the ground to a tip, flat, one long fold in it. Never a point standing on the ground line
function lying(f, a, b, tip, col, o = {}) {
  const d = norm(sub(tip, lerp(a, b, 0.5))), n = [-d[1], d[0]], m1 = lerp(a, tip, 0.55), m2 = lerp(b, tip, 0.5), w = o.w || 7, up = n[1] < 0 ? 1 : -1;
  const p = [a, add(m1, mul(n, up * w * 0.5)), add(tip, add(mul(n, up * w * 0.45), mul(d, -8))), [...add(tip, mul(n, up * w * 0.1)), 1], add(tip, add(mul(d, -5), mul(n, -up * w * 0.35))), [...add(tip, add(mul(d, -11), mul(n, -up * w * 0.6))), 1], add(m2, mul(n, -up * w * 0.4)), b], s = f.part(p, Object.assign({ fill: col, tex: 'weave' + f.o.seed, texOp: 0.5, shade: 0.3, maxShade: 5, inkW: 1.2, inkHeavy: 2.6, cast: false }, o.look || {}));
  clip(f, s, () => { const q = [lerp(a, b, 0.45), add(lerp(m1, m2, 0.5), mul(n, up * 1)), add(tip, mul(d, -10))]; f.stroke(q, w * 0.62, mix(col, '#0c0a10', 0.75), { op: 0.55 }); f.stroke(q.map(v => add(v, [0, -w * 0.42])), w * 0.5, mix(col, '#fff3d8', 0.4), { op: 0.4 }); });
}
// the upper lid let down over an eye that is part of the hero's own head. P: where the head has gone (from().P), hf: the standing head's frame, eye: [corner, top, corner] in head units,
// k: how much of the eye it covers. Then the eye looks down: to the fire, or to the hands
function lid(f, P, hf, eye, k, skin, w = 1.7) {
  const at = q => hf([q]).map(P)[0], [a, t, b, low] = eye, m = lerp(t, low, k), e = [at(a), at(add(m, [-0.012, 0])), at(add(m, [0.016, 0.002])), at(b)];
  f.flat([at(add(a, [-0.008, -0.008])), at(add(t, [-0.02, -0.018])), at(add(t, [0.03, -0.014])), at(add(b, [0.008, -0.01])), ...e.slice().reverse()], skin); f.line([at(add(a, [0, -0.012])), at(add(t, [0, -0.012])), at(add(b, [0, -0.014]))], w * 0.6, mix(skin, '#1a0c0a', 0.6), { op: 0.7 }); f.stroke(e, w * 1.7, INK);
}
module.exports = { from, turned, placed, where, clip, spline, rope, stone, onGround, lying, lid, INK };
