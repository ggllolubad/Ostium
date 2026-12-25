// Heroes at rest round the camp's fire (Cole, 2026-12-23): shared by art/party/rest/<id>.js.
// What must stay exactly the figure (helm, face, trunk, door, candles) is taken from the hero's own drawing, layer by layer, and set down in its new place;
// what sitting changes (hips, legs, skirts, arms, hands) is drawn anew with the same kits. Facing right, for a place left of the fire.
//   from(f, build, seat)  builds the hero's own figure under a light turned back by the seat's angle, so its shading is right once it is turned.
//                         seat: { at: [x, y] a point of the standing figure, to: [x, y] where it comes to lie, turn: degrees }
//        .put(bone, i...)  sets down its runs i (see list()) on this figure's bone;  .P(p) where a point of the standing figure has gone;  .seat(...) another place for the next put
//   turned(f, seat, draw)  draws with any kit as if upright, then turns what was drawn (a foot with its toes up)
//   rope, pack (the seat every camp has), onGround, lying, lid
'use strict';
const E = require('../engine'), T2 = require('../worlds/kit_touch2');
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
// THE SEAT OF THE CAMP: the pack a hero has walked with (Cole, 2026-12-23: a stone does not make sense at every campsite; seats and props are only things the heroes carry).
// Waxed canvas, a leather lid over it, two buckled straps, leather corners, one outside pocket, and the bedroll strapped under it. box: [x0, y0, x1, y1], y1 on the ground.
// o.seat: [x, half-width, depth] where somebody sits: the lid sinks there, the canvas creases outward from it and the sides swell. o.roll: the bedroll's thickness (0: none)
function pack(f, [x0, y0, x1, y1], o = {}) {
  const sd = f.o.seed, col = o.col || '#6f6248', hide = o.hide || '#4a3020', rc = o.rollCol || '#6b5a3e', rl = o.roll ?? 38, [sx, sw, sk] = o.seat || [(x0 + x1) / 2, 60, 0], W = x1 - x0, yb = y1 - rl * 0.86, H = yb - y0, X = u => x0 + u * W, Y = v => y0 + v * H, dk = '#0e0a0e', lt = '#fff0d0';
  const top = x => y0 + sk * Math.exp(-Math.pow((x - sx) / sw, 4)), bulge = 0.02 + sk * 0.0022;
  // the bedroll, pressed flat by what stands on it: a long roll, its end wound like a snail
  if (rl) { const a = x0 - 4, b = x1 + 2, m = y1 - rl / 2, d = f.part([[a + 12, m - rl * 0.48], [X(0.3), m - rl * 0.44], [X(0.7), m - rl * 0.44], [b - 6, m - rl * 0.47], [b, m], [b - 5, y1], [X(0.6), y1 + 1], [a + 12, y1]], { fill: rc, tex: 'weave' + sd, texOp: 0.55, shade: 0.45, inkHeavy: 3.6 });
    clip(f, d, () => { f.flat([[a, m - rl], [b, m - rl], [b, m - rl * 0.16], [X(0.5), m - rl * 0.08], [a, m - rl * 0.14]], dk, { op: 0.42 }); for (const u of [0.3, 0.46, 0.6, 0.86]) f.stroke([[X(u), m - rl * 0.4], [X(u) + 5, m], [X(u) + 1, y1 - 3]], 3.4, dk, { op: 0.35 }); f.line([[a + 20, m + rl * 0.2], [X(0.5), m + rl * 0.26], [b, m + rl * 0.18]], 1.3, INK, { op: 0.6 }); });
    f.part(ell([a + 13, m], rl * 0.35, rl * 0.49, 0, 16), { fill: mix(rc, lt, 0.12), shade: 0.35, inkW: 1.5, inkHeavy: 2.4, cast: false }); const w = []; for (let i = 0; i <= 26; i++) { const t = i / 26, r = 1 - t * 0.86, g = t * 15.5; w.push([a + 13 + Math.cos(g) * rl * 0.3 * r, m + Math.sin(g) * rl * 0.43 * r]); } f.line(w, 1.2, INK, { op: 0.75 }); }
  // the sack
  const body = [[X(0.03), Y(0.1)], ...[0.16, 0.32, 0.5, 0.68, 0.84].map(u => [X(u), top(X(u)) + 4]), [X(0.97), Y(0.1)], [X(1 + bulge * 0.7), Y(0.42)], [X(1 + bulge), Y(0.72)], [X(0.985), Y(0.97)], [X(0.78), Y(1.02)], [X(0.5), Y(1)], [X(0.22), Y(1.02)], [X(0.015), Y(0.97)], [X(-bulge), Y(0.72)], [X(-bulge * 0.7), Y(0.42)]];
  const d = f.part(body, { fill: col, tex: 'weave' + sd, texOp: 0.6, shade: 0.42, maxShade: 24, inkHeavy: 4, k: 0.7 }), lid = 0.46, lp_ = [];
  clip(f, d, () => {
    f.flat([[X(0.8), Y(0)], [X(1.2), Y(0)], [X(1.2), Y(1.1)], [X(0.74), Y(1.1)], [X(0.83), Y(0.7)]], dk, { op: 0.34 }); f.flat([[X(-0.1), Y(0.86)], [X(0.3), Y(0.9)], [X(0.7), Y(0.88)], [X(1.1), Y(0.84)], [X(1.1), Y(1.1)], [X(-0.1), Y(1.1)]], dk, { op: 0.36 });
    f.flat([[X(-0.05), Y(0.4)], [X(0.1), Y(0.44)], [X(0.12), Y(0.7)], [X(0.06), Y(0.86)], [X(-0.06), Y(0.8)]], lt, { op: 0.16 });
    for (const [u, k, w] of [[0.07, -0.05, 5], [0.2, -0.04, 6], [0.44, 0.0, 5], [0.62, 0.03, 6], [0.9, 0.05, 6]]) { const q = [[X(u), Y(0.45)], [X(u + k), Y(0.66)], [X(u + k * 0.6), Y(0.92)]]; f.stroke(q, w, dk, { op: 0.4 }); f.stroke(q.map(v => add(v, [-4, 1])), w * 0.5, lt, { op: 0.15 }); }   // creases running out from the load
    f.line([[X(0.0), Y(0.93)], [X(0.5), Y(0.95)], [X(1), Y(0.93)]], 1.1, INK, { op: 0.5 }); });
  for (const [a, b, c] of [[[X(0.012), Y(0.76)], [X(0.12), Y(1.0)], [X(0.015), Y(0.98)]], [[X(0.99), Y(0.76)], [X(0.88), Y(1.0)], [X(0.985), Y(0.98)]]]) { f.part([[...a, 1], lerp(lerp(a, b, 0.5), c, -0.12), [...b, 1], c], { fill: hide, tex: 'mottle' + sd, texOp: 0.5, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false }); f.stitches([lerp(a, c, 0.24), lerp(lerp(a, b, 0.5), c, 0.14), lerp(b, c, 0.24)]); }
  // the lid, sunk where it is sat on, its edge hanging in one long uneven curve
  for (const u of [0, 0.16, 0.32, 0.5, 0.68, 0.84, 1]) lp_.push([X(u) + (u === 0 ? -3 : u === 1 ? 3 : 0), (u === 0 || u === 1 ? Y(0.05) : top(X(u)))]);
  const L = f.part([...lp_, [X(1.015), Y(0.3)], [X(0.985), Y(lid - 0.04)], [X(0.8), Y(lid + 0.03)], [X(0.52), Y(lid - 0.01)], [X(0.25), Y(lid + 0.05)], [X(0.02), Y(lid - 0.02)], [X(-0.015), Y(0.3)]], { fill: mix(hide, '#8a6a48', 0.28), tex: 'mottle' + sd, texOp: 0.6, shade: 0.42, maxShade: 16, inkHeavy: 3.6, k: 0.66 });
  clip(f, L, () => { if (sk) { f.flat([[sx - sw * 1.5, y0 - 4], [sx + sw * 1.5, y0 - 4], [sx + sw * 1.1, y0 + sk + 10], [sx, y0 + sk + 15], [sx - sw * 1.1, y0 + sk + 9]], dk, { op: 0.5 }); for (const k of [-1.15, -0.7, 0.72, 1.12]) f.stroke([[sx + sw * k, y0 + sk + 3], [sx + sw * k * 1.14, y0 + sk + 14], [sx + sw * k * 1.2, y0 + sk + 26]], 3.2, dk, { op: 0.45 }); }
    f.stroke([[X(0.0), Y(0.12)], [X(0.06), Y(0.2)], [X(0.07), Y(0.38)]], 6, lt, { op: 0.2 }); });
  f.stitches([[X(0.04), Y(lid - 0.09)], [X(0.25), Y(lid - 0.03)], [X(0.52), Y(lid - 0.08)], [X(0.8), Y(lid - 0.04)], [X(0.965), Y(lid - 0.1)]]);
  // two straps over lid and roll, each through its buckle; the loose tongue below it
  for (const u of o.straps || [0.24, 0.74]) { const x = X(u), t0 = top(x), q = [[x, t0 + 1], [x - 2, Y(0.3)], [x, Y(0.62)], [x - 1, Y(0.98)], ...(rl ? [[x, y1 - rl * 0.4], [x + 1, y1 - 2]] : [])];
    f.stroke(q.map(v => add(v, [5, 2])), 7, dk, { op: 0.35 }); T2.hideBand(f, q, 8);
    const by = Y(lid + 0.13); f.part([[x - 8, by - 7, 1], [x + 7, by - 7, 1], [x + 7, by + 7, 1], [x - 8, by + 7, 1]], { fill: '#8d8468', shade: 0.45, inkW: 1.4, inkHeavy: 2, cast: false }); f.flat([[x - 4.4, by - 3.6, 1], [x + 3.6, by - 3.6, 1], [x + 3.6, by + 3.6, 1], [x - 4.4, by + 3.6, 1]], '#24160e'); f.line([[x - 6, by], [x + 5, by + 0.6]], 1.8, '#b8ad8c', { straight: true }); }
  // the outside pocket, between the straps
  { const a = X(0.37), b = X(0.62), t = Y(lid + 0.1), z = Y(0.93), pk = f.part([[a, t], [(a + b) / 2, t + 3], [b, t - 1], [b + 3, (t + z) / 2], [b - 2, z], [(a + b) / 2, z + 2], [a + 2, z], [a - 3, (t + z) / 2]], { fill: mix(col, '#2a2018', 0.16), tex: 'weave' + sd, texOp: 0.6, shade: 0.42, inkW: 1.4, inkHeavy: 2.6, k: 0.7 });
    clip(f, pk, () => f.flat([[a - 6, t - 4], [b + 6, t - 4], [b + 6, t + 9], [(a + b) / 2, t + 13], [a - 6, t + 10]], dk, { op: 0.34 })); f.part([[a - 3, t - 5], [(a + b) / 2, t - 3], [b + 3, t - 6], [b + 1, t + 5], [(a + b) / 2, t + 10], [a - 1, t + 6]], { fill: hide, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false }); f.rivet([(a + b) / 2, t + 4], 2.4, '#a08a5a'); }
  return top;
}
// the ground under a resting hero, on the root and under everything: a tight dark line where each thing touches (spans: [[x0, x1], ...] of pack, heel, seat, hem), and one long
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
module.exports = { from, turned, placed, where, clip, spline, rope, pack, onGround, lying, lid, INK };
