// World XII, the White Silence, at the newest standard (2026-12-23): what its redrawn beasts and wanderers share. Built on kit_fleet2.js
// (solid: a form modelled in the round and inked at its free edges; fur, tag, rind: hair, frozen ropes of it, rime). A new file; no older kit changed.
//   F, FF, HIDE, BLACK ...  the world's tones: white furs with a cold grey turn, skin side of a hide, bone, black. Nothing else.
//   leg()    a beast's leg over three bones in one outline: root, elbow or stifle, wrist or hock, fetlock
//   bitten() a clean round bite out of a form's edge (for solid's o.within), and lip(): the black thickness of what is left. The room shows
//            through the bite, so it is never a ring round a dark hole; a hole inside a form is unmade() (unmade.js)
//   press()  where a foot or hoof meets the snow: a dent and a few crumbs. Nothing here casts a shadow of its own
'use strict';
const Q = require('./kit_fleet2');
const { unmade } = require('./unmade'), { tidy } = require('./kit_foe3');
const { E, INK, share, half, tag, cap, egg, ridge, cut, bump, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const F = ['#fdfefd', '#dee3e6', '#a7b1ba', '#707b89', '#3c4553'], FF = F.map(c => mix(c, '#232a37', 0.36)), FM = F.map(c => mix(c, '#232a37', 0.16));
const HIDE = ['#efece4', '#cbc7bd', '#99958f', '#605f63', '#2f3038'], HIDEF = HIDE.map(c => mix(c, '#1f2430', 0.34));
const BLACK = ['#8b8d95', '#54565f', '#33353e', '#1f2028', '#0f1015'], BONE = ['#f8f4e8', '#dcd5c2', '#aca594', '#6e695f', '#363431'], HORN = ['#f0e9db', '#c5bba9', '#8f8677', '#5a534c', '#2b2828'];
const HOOF = ['#a3a7b0', '#5e626d', '#393c46', '#23252d', '#111217'], IRON = ['#cfd5da', '#8b929a', '#585e67', '#353941', '#181a20'], GUM = ['#8f8e9c', '#5d5c6b', '#3c3b48', '#26252f', '#131218'], BLOOD = ['#8d5a55', '#5c2b2a', '#3a191b', '#241013', '#12080a'];
const base = (seed, h, o = {}) => Q.base(seed, h, Object.assign({ shadowTint: '#232a38', mud: '#5c6672', grimeY: 99999, keyTint: '#ffffff' }, o));
const rnd = (f, a, b) => a + (b - a) * f.r(), dot = (a, b) => a[0] * b[0] + a[1] * b[1];
// kit_fleet2's solid() opens its outline when soft joins swell past the masses' own box: a mass that adds nothing widens the box
const solid = (f, M, t, o = {}) => { let b = [1e9, 1e9, -1e9, -1e9]; for (const m of M) if (!m.add) { const L = m.c ? [[m.c, Math.max(m.rx, m.ry)]] : m.p.map((p, i) => [p, m.r[i]]); for (const [p, r] of L) b = [Math.min(b[0], p[0] - r), Math.min(b[1], p[1] - r), Math.max(b[2], p[0] + r), Math.max(b[3], p[1] + r)]; } const s = (o.soft ?? 14) * 0.6 + (o.step || 3) * 2; return Q.solid(f, [...M, { p: [[b[0] - s, b[1] - s], [b[2] + s, b[3] + s]], r: [1, 1], h: 1e-9, z: -1e5 }], t, o); };
// kit_fleet2's fur, with its own edge: tufts whose roots are broad and lie inside the coat, so none stands off like a leaf
const fur = (f, info, t, flow, o = {}) => {
  Q.fur(f, info, t, flow, Object.assign({}, o, { edge: 0 })); const S = info.S, n = S.length, e = o.edge ?? (o.len || 40) * 0.55, w = o.w || 12, th = o.th || [0.93, 0.75, 0.46, 0.17], idx = v => (v > th[0] ? 0 : v > th[1] ? 1 : v > th[2] ? 2 : v > th[3] ? 3 : 4); if (!e) return; let run = 0, next = 0, L = [];
  for (let i = 0; i < n; i++) { const p = S[i], a = S[(i - 1 + n) % n]; run += E.len(sub(p, a)); if (run < next) continue; run = 0; next = (o.eg || (o.g || 18) * 0.7) * (0.6 + f.r() * 0.9); if (o.free && !o.free(p)) continue;
    const a3 = S[(i - 3 + n) % n], b3 = S[(i + 3) % n], tg = norm(sub(b3, a3)); let m = [tg[1], -tg[0]]; if (Q.inside(S, add(p, mul(m, 5)))) m = mul(m, -1); const d = norm(flow(p)), k = d[0] * m[0] + d[1] * m[1]; if (k < -0.3) continue; const q = norm(add(d, mul(m, 0.32 - Math.min(0, k)))), l = e * (0.45 + f.r() ** 1.4 * 1.1), wd = w * (0.8 + f.r() * 0.7), v = info.lam(p[0] - m[0] * wd, p[1] - m[1] * wd); L.push([p, m, q, l, wd, idx(v)]); }
  L.sort((x, y) => dot(y[0], y[2]) - dot(x[0], x[2]));
  for (const [p, m, q, l, wd, c] of L) { const nn = [-q[1], q[0]], s = nn[0] * m[0] + nn[1] * m[1] > 0 ? 1 : -1, r = add(p, add(mul(m, -wd * 0.5), mul(q, -l * 0.35))), at = (u, v2) => add(add(r, mul(q, u * l * 1.35)), mul(nn, s * v2 * wd)), tip = [...at(1, 0.1), 1], O = [at(-0.12, -0.35), at(0.1, 0.5), at(0.45, 0.5), at(0.78, 0.26), tip, at(0.7, -0.12), at(0.4, -0.42), at(0.1, -0.5)]; f.flat(O, t[c]);
    f.stroke([at(0.2, 0.1), at(0.5, 0.05), at(0.82, 0.05)], wd * 0.3, t[f.r() < 0.5 ? Math.max(0, c - 1) : Math.min(4, c + 1)], { op: 0.9 }); const iw = (o.ink || 2) * 1.25; f.stroke([at(0.12, 0.5), at(0.45, 0.5), at(0.78, 0.26), tip], iw * 1.3, INK, { op: 0.95 }); f.stroke([at(0.55, -0.28), at(0.7, -0.12), tip], iw, INK, { op: 0.85 }); }
};
const TH = [0.92, 0.72, 0.42, 0.14];
// P: root, joint, wrist/hock, fetlock. r: radii at [root, above the joint, joint, mid shank, wrist, mid cannon, fetlock]. bones: three names
function leg(f, P, r, t, bones, o = {}) {
  const [A, B, C, D] = P, u = norm(sub(B, A)), v = norm(sub(C, B)), w = norm(sub(D, C)), m1 = norm(add(u, v)), m2 = norm(add(v, w));
  const M = [cap([A, lerp(A, B, 0.55), B], [r[0], r[1], r[2]], 1), cap([B, lerp(B, C, 0.42), C], [r[2] * 0.98, r[3], r[4]], 1), cap([C, lerp(C, D, 0.5), D], [r[4] * 0.96, r[5], r[6]], 1), ...(o.f || [])];
  const flow = o.flow || (p => norm(add(p[1] < B[1] ? mul(u, 0.5) : p[1] < C[1] ? mul(v, 0.8) : w, [-0.15, 0.7])));
  const dr = () => { if (o.holes) return holed(f, o.holes, dr0); return dr0(); }, dr0 = () => { const I = solid(f, M, t, Object.assign({ step: 3, soft: 20, th: TH, hatch: 0 }, o.so || {}, { open: o.open, within: o.within })); fur(f, I, t, flow, Object.assign({ g: 11, len: 21, w: 6, edge: 9, quiet: 0.62, th: TH, free: p => (!o.free || o.free(p)) && dot(sub(p, C), w) < 6 * (o.k || 1), keep: p => dot(sub(p, C), w) < 0 ? 1 : 0.8 }, o.fur || {})); for (const h of o.lips || []) lip(f, I, ...h); if (o.after) Q.clipDraw(f, I.d, () => o.after(I)); return I; };
  const l1 = r[2] * 1.05, l2 = r[4] * 1.1; let I;
  share(f, () => { I = o.fade ? Q.fade(f, o.fade[0], o.fade[1], dr) : dr(); }, [[bones[0], side(B, mul(m1, -1), l1)], [bones[1], [side(B, m1, l1), side(C, mul(m2, -1), l2)]], [bones[2], side(C, m2, l2)]]);
  return { I, u, v, w, m1, m2 };
}
// clean circles cut out of a form's edge: use as o.within, then lip() for the black thickness
const bitten = L => L.map(([c, r]) => (x, y) => Math.hypot(x - c[0], y - c[1]) - r);
// the flesh that is left shows its thickness as a black crescent just inside the cut, widest away from the key light. d: clip of the form (its info)
function lip(f, info, c, r, w, o = {}) {
  Q.clipDraw(f, info.d, () => {
    const n = 40, a0 = o.a ?? 2.3, q = (k, i) => { const a = i / n * 6.2832, x = Math.max(0, Math.cos(a - a0)); return add(c, mul([Math.cos(a), Math.sin(a)], r + k * w * (0.13 + 1.05 * x * x))); }, O = Array.from({ length: n }, (_, i) => q(1, i)), I = Array.from({ length: n }, (_, i) => add(c, mul([Math.cos(i / n * 6.2832), Math.sin(i / n * 6.2832)], r - 3)));
    const D = 'M' + O.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z M' + I.reverse().map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
    f.raw(`<path d="${D}" fill="#08080c" fill-rule="evenodd" stroke="#0b0b10" stroke-width="1.6"/>`);
    // the bruise round it: short dark strokes running back from the cut, and the cold glint in the depth
    for (let i = 0; i < 46; i++) { const a = f.r() * 6.2832, d = [Math.cos(a), Math.sin(a)], k = r + w * (0.13 + 1.05 * Math.max(0, Math.cos(a - a0)) ** 2), p = add(c, mul(d, k - 1)); f.stroke([p, add(p, mul(d, w * rnd(f, 0.2, 0.6))), add(p, rot(mul(d, w * rnd(f, 0.6, 1.3)), rnd(f, -0.3, 0.3)))], rnd(f, 1.4, 3), '#14151c', { op: 0.75, taper: 'start' }); }
    f.line(Array.from({ length: 6 }, (_, i) => { const a = a0 - 0.5 + i * 0.17; return add(c, mul([Math.cos(a), Math.sin(a)], r + w * 0.5)); }), 1.4, '#8a78b4', { op: 0.6 });
  });
}
// what draw() puts down, with clean round holes through it: the room shows. L: [[centre, radius, how far down everything below it goes too] ..]. One bone at a time (or inside share's drawing)
function holed(f, L, draw) { const i0 = f.out.length, v = draw(), g = f.out.splice(i0).join('\n'), id = f.id('hm'); f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="4500" height="4500"><rect x="-500" y="-500" width="4500" height="4500" fill="#fff"/>${L.map(([c, r, down]) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="#000"/>${down ? `<rect x="${(c[0] - r).toFixed(1)}" y="${c[1].toFixed(1)}" width="${2 * r}" height="${down}" fill="#000"/>` : ''}`).join('')}</mask>`); f.raw(`<g mask="url(#${id})">${g}</g>`); return v; }
function press(f, x, y, w, o = {}) { f.flat(ell([x, y], w, o.h || 4.5, 0, 14), '#1b2230', { op: 0.5 }); for (let i = 0; i < (o.n ?? 6); i++) { const s = rnd(f, 2, 5) * (o.s || 1), p = [x + rnd(f, -1.15, 1.15) * w, y + rnd(f, -1, 3)]; f.flat([[p[0] - s, p[1] + s * 0.4, 1], [p[0] - s * 0.4, p[1] - s * 0.6, 1], [p[0] + s * 0.7, p[1] - s * 0.4, 1], [p[0] + s, p[1] + s * 0.4, 1]], '#e6ecef', { stroke: INK, sw: 1 }); } }
// a cord of beads or a thong hanging from p along pts: beads [t, size, tone]
function beads(f, pts, L, o = {}) { const C = Q.spline(pts, 5), S = Q.arcLen(C), T = S[S.length - 1], w = o.w || 2; f.line(C, w + 2.2, INK); f.line(C, w, o.cord || '#9a958a'); for (const [t, s, c] of L) { const q = Q.at(C, S, T * t), a = Math.atan2(q.n[1], q.n[0]), G = frame(q.p, a, s); f.part(G([[-1, -0.7], [0, -0.95], [1, -0.7], [1, 0.7], [0, 0.95], [-1, 0.7]]), { fill: c || BONE[1], shadow: BONE[3], light: '#ffffff', shade: 0.42, inkW: 1.1, inkHeavy: 1.8, hatch: false, cast: false }); } }
// hair frozen where it hung: a hank with a brush of roots and no inked top, a split point; its end glazed with ice now and then.
// (x, y) root, l length, w width, tones; o.t tone, o.p chance of ice, o.sway how far the tip drifts, o.on: it lies on fur of its own colour, so its ink starts lower
function hang(f, x, y, l, w, t, o = {}) {
  if (f.floorY) { l = Math.min(l, (f.floorY - y) / 1.22); if (l < w * 0.7) return; }   // nothing hangs through the ground
  const k = o.t ?? 1, b = rnd(f, -0.12, 0.12) * l, tip = (o.sway ?? 0) * l + rnd(f, -0.06, 0.06) * l, n = 9, ct = u => [x + b * Math.sin(u * 3.1) + tip * u * u, y + l * u], hw = u => w / 2 * (u < 0.3 ? 0.7 + u : Math.pow(Math.max(0, 1 - (u - 0.3) / 0.7), 0.72)), q = (u, v) => add(ct(u), [v * hw(u), 0]);
  const A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n * 0.8; A.push(q(u, 1)); B.push(q(u, -1)); } const t1 = [...add(ct(1), [w * 0.06, 0]), 1], nt = [...add(ct(rnd(f, 0.84, 0.91)), [-w * 0.05, 0]), 1], t2 = [...add(ct(rnd(f, 0.92, 0.99)), [-w * 0.2, 0]), 1], top = Array.from({ length: 5 }, (_, i) => [x + w * (-0.3 + i * 0.15), y - (i % 2 ? w * 0.9 : w * 0.25) * rnd(f, 0.7, 1.2), 1]);
  const O = [...A, t1, nt, t2, ...B.reverse(), ...top]; f.flat(O, t[k]);
  Q.clipDraw(f, E.smooth(O), () => { f.flat([...Array.from({ length: 7 }, (_, i) => q(i / 6, -1.3)), ...Array.from({ length: 7 }, (_, i) => q(1 - i / 6, -0.15))], t[Math.min(4, k + 1)]); f.stroke([q(0.05, 0.45), q(0.4, 0.5), q(0.8, 0.45)], w * 0.34, t[Math.max(0, k - 1)]); const m = Math.max(2, Math.round(w / 5)); for (let i = 0; i < m; i++) { const v = rnd(f, -0.8, 0.8), a = rnd(f, 0, 0.3); f.stroke([q(a, v), q(a + 0.3, v * 0.95), q(Math.min(1, a + rnd(f, 0.45, 0.7)), v * 0.7)], rnd(f, 1.1, 2), i % 2 ? t[Math.min(4, k + 2)] : INK, { op: 0.7 }); } });
  const e = (v, a, z) => Array.from({ length: 6 }, (_, i) => q(a + (z - a) * i / 5, v)), iw = o.ink || Math.min(2.9, Math.max(1.3, w * 0.085)); const u1 = o.on ? 0.4 : 0.16, u2 = o.on ? 0.55 : 0.3; f.stroke([...e(-1, u1, 0.8), t2], iw * 1.9, INK, { op: 0.92 }); f.stroke([...e(1, u2, 0.8), t1], iw * 1.2, INK, { op: 0.85 }); f.line([t2, nt, t1], iw * 0.7, INK);
  if (f.r() < (o.p ?? 0.35)) { const u0 = rnd(f, 0.55, 0.7), L_ = rnd(f, 1.08, 1.22), G = [q(u0, 0.6), q(0.75, 1.15), q(0.88, 1.15), [...ct(L_), 1], q(0.86, -1.25), q(0.72, -1.15), q(u0 + 0.06, -0.5)]; f.flat(G, '#cfdae1', { op: 0.72 }); f.stroke([q(u0 + 0.04, 0.4), q(0.82, 0.55), ct(L_ * 0.97)], w * 0.17, '#ffffff', { op: 0.95 }); f.stroke([q(0.72, -1.15), q(0.86, -1.25), ct(L_)], iw * 1.2, INK, { op: 0.8 }); f.stroke([q(0.75, 1.15), q(0.88, 1.15), ct(L_)], iw, INK, { op: 0.7 }); }
}
// an icicle with no cut top: it swells out of the wet edge it hangs from. Grey ice, not blue: this world has no colour
function ice(f, x, y, l, w) { const b = rnd(f, -0.12, 0.12) * w, q = (u, v) => [x + b * Math.sin(u * 5) + v * w / 2 * (u < 0.12 ? 1 - u * 1.5 : Math.pow(1 - u, 0.85) * 0.95), y + l * u], R = [q(0, 1), q(0.16, 1), q(0.45, 1.06), q(0.75, 0.9), [...q(1, 0), 1], q(0.72, -0.9), q(0.42, -1.04), q(0.16, -1), q(0, -1), [x, y - w * 0.5]]; f.flat(R, '#c2ced6'); f.stroke([q(0.05, -0.55), q(0.4, -0.5), q(0.85, -0.3)], w * 0.32, '#77889a', { op: 0.8 }); f.stroke([q(0.04, 0.4), q(0.35, 0.42), q(0.7, 0.3)], w * 0.26, '#ffffff'); const s = Math.max(1, w * 0.15); f.stroke([q(0.06, -1), q(0.42, -1.04), q(0.72, -0.9), q(1, 0)], s * 1.6, '#141a24'); f.stroke([q(0.1, 1), q(0.45, 1.06), q(0.75, 0.9), q(1, 0)], s * 1.2, '#141a24'); }
function ices(f, pts, n, l0, l1, w = 6) { const C = Q.spline(pts, 5), S = Q.arcLen(C), L = S[S.length - 1]; for (let i = 0; i < n; i++) { const q = Q.at(C, S, L * (0.04 + 0.92 * (i + f.r()) / n)), k = f.r(), l = l0 + (l1 - l0) * k * k; ice(f, q.p[0], q.p[1], l, w * (0.6 + 0.6 * l / l1)); } }
// this world has no colour: the older kit's rime and ice come out grey
const GREY = { '#6e8ba1': '#7f8995', '#c9dbe6': '#d6dce0', '#c4d8e3': '#cdd4da', '#7f9bb0': '#8e97a2', '#f3f8fa': '#fafcfc', '#dfebf1': '#e3e8eb', '#adc4d3': '#b6c0c8', '#728ea4': '#7c8793', '#3d566e': '#434d5b', '#c9dae4': '#d3dade', '#93afc1': '#a2adb7', '#5b7a91': '#697481', '#2f475d': '#38424f', '#bfd3df': '#ccd4d9' };
const grey = fn => (f, ...a) => { const i0 = f.out.length, v = fn(f, ...a); for (let i = i0; i < f.out.length; i++) f.out[i] = f.out[i].replace(/#[0-9a-f]{6}/g, c => GREY[c] || c); return v; };
const needles = grey(Q.needles), rind = grey(Q.rind), rimeOn = grey(Q.rimeOn), floe = grey(Q.floe), footing = grey(Q.footing);
module.exports = Object.assign({}, Q, { solid, fur, needles, rind, rimeOn, floe, footing, unmade, tidy, F, FF, FM, HIDE, HIDEF, BLACK, BONE, HORN, HOOF, IRON, GUM, BLOOD, base, rnd, dot, TH, hang, ice, ices, icicle: ice, icicles: ices, leg, bitten, holed, lip, press, beads });
