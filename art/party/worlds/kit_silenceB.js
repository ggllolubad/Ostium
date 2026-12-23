// The people of the White Silence at the newest standard (2026-12-23): ice_fisher, hush_child, sledge_hauler, silent_singers, snow_house_builder,
// drum_seer, voiceless_chief, hearth_grandmother. An invented people of the far north: what they wear is real craft (hair-out hide, gut skin,
// sealskin boots, sinew seams, bone toggles) and every piece could be cut and sewn. Built on kit_hold3 (relief: forms modelled in the round).
//   P5      the tones, five each, light to dark: white hide, grey hide, white fur, seal, smoked hide, gut, bone, skin, hair, snow
//   hide()  one outline of hair-out hide: modelled, its tone edges broken into short hair along the lie, the outline in small tufts
//   limb()  a sleeve or trouser leg of it over two bones, cut at the joint; at.pu / at.pv place things on it
//   ruff()  long guard hair standing off a line (hood, cuff, hem), frozen into points; trim() the short dense kind
//   mitt()  a mitten closed on a haft: one mass over the fingers, the thumb across; mittOpen() one lying flat under or on a thing
//   boot()  a soft boot, leg and foot in one outline, its sole gathered into pleats, ties and a sewn band at the top
//   beads(), toggle(), seam(), cordTo(), fish(), snowOn(), scuff()
'use strict';
const H = require('./kit_hold3');
const { unmade } = require('./unmade');
const { Q, E, INK, SFig, relief, hand, fist, head, dense, clipDraw, edges, split, side, T, Z, dot, rnd, cap, el, fo, bend } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const P5 = {
  HIDE: ['#f6f4ee', '#d9d8d2', '#a9acad', '#686f79', '#343a46'], GREY: ['#d2cfc8', '#a6a49f', '#77787a', '#484c55', '#24272f'], FUR: ['#fdfdfb', '#dfe3e4', '#aeb7bf', '#6d7885', '#384049'],
  SEAL: ['#a9adb0', '#73787e', '#4a4f57', '#2c3038', '#15171c'], SMOKE: ['#b9ab98', '#8a7d6e', '#5f564d', '#3a3532', '#1c1a1b'], GUT: ['#ece6d2', '#c9c1aa', '#97917f', '#5f5d57', '#2f3036'],
  BONE: ['#f7f0dc', '#d9ceb2', '#a79b80', '#6a614f', '#322e29'], SKIN: ['#f3ebe5', '#dcd1cd', '#b5aaae', '#7b7180', '#3a3645'], HAIR: ['#8e929b', '#50545e', '#2f323b', '#1c1e25', '#0e0f14'], HOARY: ['#eceeee', '#bfc4c8', '#8b929b', '#545b67', '#2a2f39'],
  SNOW: ['#ffffff', '#e4ebef', '#b7c4cf', '#7d8d9d', '#495667'], WOOD: ['#cbc3b4', '#978f82', '#69625a', '#403c3a', '#1f1e20'], ICE: ['#f7fbfb', '#cfdde4', '#93a9b8', '#566a7d', '#27323f'],
};
const TH = [0.92, 0.7, 0.4, 0.13], dk = (t, a) => (a ? t.map(c => mix(c, '#12141c', a)) : t), V = p => p;
const sk5 = (t, lip) => ({ h: t[0], l: t[1], b: t[2], s: t[3], d: t[4], lip });

function person(seed, h, gy, o = {}) {
  const z = o.zoom || 1, c = o.center || [300, gy], f = new SFig(Q.base(seed, h, Object.assign({ groundY: gy, grimeY: 99999, inkW: 1.6, inkHeavy: 3.4, wobble: 1.4, shadowTint: '#232836' }, o.base || {})), c, z); Q.texturesB(f);
  const G = H.tools(f, 1, o.tools || {}); return { f, G };
}
// the zoom's fixed point: a drawing at man size standing at `from`, set k times as large standing at `to`
const about = (from, to, k) => mul(sub(to, mul(from, k)), 1 / (1 - k));

// hair of a pelt drawn into the clip of what was modelled: lam the light there. flow(p): the lie; l: length; n: how thick
function nap(f, D, lam, tn, flow, o = {}) {
  const b = E.bbox(D), g = o.gap || 6.4, l0 = o.l || 11, w0 = o.w || 1.7, th = o.th || TH;
  for (let y = b[1]; y < b[3]; y += g) for (let x = b[0]; x < b[2]; x += g) { const p = [x + rnd(f, -0.7, 0.7) * g, y + rnd(f, -0.7, 0.7) * g]; if (!Q.inside(D, p) || (o.skip && o.skip(p))) continue;
    const v = lam(p[0], p[1]); let t = th.findIndex(q => v >= q); if (t < 0) t = 4; const near = th.findIndex(q => Math.abs(q - v) < 0.085), r = f.r(); let c = null, op = 0.9;
    if (near >= 0) c = v < th[near] ? tn[near] : tn[near + 1]; else if (r < (o.fill ?? 0.42)) { c = tn[Math.min(4, t + 1)]; op = t < 2 ? 0.5 : 0.62; } else if (r > 0.86 && t > 0) { c = tn[t - 1]; op = 0.7; }
    if (!c) continue; const d = rot(norm(flow(p)), rnd(f, -0.42, 0.42)), l = l0 * rnd(f, 0.6, 1.3); f.stroke([add(p, mul(d, -l * 0.4)), add(p, [d[1] * l * 0.08, -d[0] * l * 0.08]), add(p, mul(d, l * 0.6))], w0 * rnd(f, 0.7, 1.35), c, { op }); }
}
// x: flow(p) the lie of the hair (default down), hair length, tuft (how far locks stand off the outline; number or p => number), smooth true: no hair
// (seal, gut), open(p), after(b, lam), dark, cast, o (relief), iw, ih
function hide(f, G, o, m, tn, x = {}) {
  const tt = dk(tn, x.dark), flow = x.flow || (() => [-0.12, 1]), S = x.tuft ? Q.shag(f, o, flow, { len: x.tuft, gap: x.tuftGap || 13 }) : o, d = f.part(S, { fill: tt[2], light: tt[2], shade: 0.1, inkW: 0, hatch: false, cast: x.cast ?? false, gritOp: x.grit ?? 0.14, k: x.k ?? 1 }), b = E.bbox(o), D = dense(o, 5);
  const lam = relief(f, d, b, m, tt, G.RO(Object.assign({ hatch: x.smooth ? 9 : 14, hop: x.smooth ? 0.45 : 0.3, th: TH, noise: 0.05 }, x.o)));
  clipDraw(f, d, () => { if (!x.smooth) nap(f, D, lam, tt, flow, { l: x.hair || 11, w: x.hw, gap: x.gap, fill: x.fill, skip: x.skip }); if (x.after) x.after(b, lam); });
  edges(f, x.tuft ? S : dense(o, 5, x.k ?? 1), x.open || (() => false), x.iw || 1.5, x.ih || 3.3); return { d, lam, D };
}
// a limb of heavy hide: A shoulder (hip), B elbow (knee), C where it ends. w: half widths [root, above the joint, below it, end]
// o: bones [upper, lower], tn, out, dark, folds (extra masses, given a), after(a, b), capR: round over the shoulder, open(p, a), flow
function limb(f, G, A, B, C, w, o) {
  const [w0, w1, w2, w3] = w, c = o.capR ?? true, rt = o.root ?? 0.1, uo = c ? [[-w0 * 0.98 / E.len(sub(B, A)), w0 * 0.1], [-w0 * 0.8 / E.len(sub(B, A)), w0 * 0.55], [-w0 * 0.36 / E.len(sub(B, A)), w0 * 0.88], [0.1, w0], [0.34, w0 * 0.98], [0.66, lerp([w0], [w1], 0.6)[0]], [0.88, w1]] : [[-rt, w0], [0.25, w0 * 0.98], [0.62, lerp([w0], [w1], 0.55)[0]], [0.88, w1]];
  const ui = c ? [[-w0 * 0.96 / E.len(sub(B, A)), w0 * 0.24], [-w0 * 0.6 / E.len(sub(B, A)), w0 * 0.7], [0.0, w0 * 0.92], [0.34, w0 * 0.86], [0.68, w1 * 0.96]] : [[-rt, w0], [0.25, w0 * 0.94], [0.68, w1]];
  // the inside of the bend: where the two inner edges really meet
  const uu = norm(sub(A, B)), vv = norm(sub(C, B)), th2 = Math.acos(Math.max(-1, Math.min(1, dot(uu, vv)))) / 2, din = th2 < 1.3 ? (w1 + w2) / 2 / Math.tan(th2) : 0, kU = 1 - (din + 3) / E.len(sub(A, B)), kL = (din + 3) / E.len(sub(C, B)), jkk = Math.min(2.2, 1 / Math.sin(th2)) * 0.98; if (din > 6) { for (let i = ui.length - 1; i > 0; i--) if (ui[i][0] > kU) ui.splice(i, 1); }
  const fiL = [[0.3, w2 * 0.98], [0.62, (w2 + w3) / 2 * 1.02], [1, w3]].filter((q, i) => i === 2 || din < 6 || q[0] > kL);
  const a = bend(A, B, C, { uo, ui, fo: [[0.16, w2], [0.4, w2 * 0.98], [0.72, (w2 + w3) / 2], [1, w3]], fi: fiL, j: (w1 + w2) / 2 * 1.02, sharp: o.sharp ?? true, jk: o.jk ?? Math.max(0.88, jkk) }, { out: o.out });
  const U = (t, v) => a.pu(t, v * (t < 0.5 ? w0 : w1)), L = (t, v) => a.pv(t, v * lerp([w2], [w3], Math.max(0, Math.min(1, t)))[0]), r = (w1 + w2) / 2;
  const A0 = o.sewn ? add(A, mul(a.u, w0 * 1.8)) : A, M = [cap([A0, lerp(A, B, 0.5), B], [w0 * 1.02, (w0 + w1) / 2, w1 * 1.02]), cap([B, lerp(B, C, 0.4), C], [w2 * 1.04, w2, w3]),
    ...(o.fold === false ? [] : [fo([U(0.52, -0.9), U(0.72, -0.1), U(0.8, 0.8)], [r * 0.16, r * 0.26, r * 0.2], -0.9), fo([U(0.66, -0.96), U(0.88, -0.2), add(B, mul(a.out, r * 0.7))], [r * 0.16, r * 0.26, r * 0.2], 0.9), fo([add(B, mul(a.out, -r * 0.8)), B, add(B, mul(a.out, r * 0.6))], [r * 0.13, r * 0.2, r * 0.14], -0.9), fo([L(0.16, -0.96), L(0.12, 0), L(0.06, 0.8)], [r * 0.16, r * 0.24, r * 0.2], 0.85), fo([L(0.36, -0.96), L(0.36, 0.1), L(0.26, 0.95)], [r * 0.14, r * 0.22, r * 0.18], -0.8), fo([L(0.6, -1), L(0.66, 0), L(0.58, 0.95)], [r * 0.12, r * 0.2, r * 0.16], 0.7)]), ...(o.folds ? o.folds(a, U, L) : [])];
  const flow = o.flow || (p => (dot(sub(p, B), a.v) + dot(sub(p, B), a.u) * -1 > 0 ? a.v : a.u));
  split(f, () => hide(f, G, a.poly, M, o.tn || P5.HIDE, { flow, dark: o.dark, smooth: o.smooth, hair: o.hair, tuft: o.tuft, cast: o.cast, o: o.o, open: o.open ? p => o.open(p, a) : p => dot(sub(p, C), a.v) > -5 || ((!c || o.sewn) && dot(sub(p, A), a.u) > (o.sewn ? -6 : -4)), after: o.after ? b => o.after(a, U, L) : undefined, iw: o.iw, ih: o.ih }), a.cut(o.bones[0], o.bones[1], r));
  return Object.assign(a, { U, L });
}
// kit_rime2's clump with the roots' brush cut to the length of the lock (o.brush px)
function clump2(f, path, w, pal, t = 1, o = {}) {
  const C = Q.spline(path, 8), S = Q.arcLen(C), L = S[S.length - 1], n = 12, pr = u => (o.open && u < 0.28 ? 0.8 + u * 0.21 : u < 0.28 ? 0.12 + Math.pow(Math.sin(u / 0.28 * 1.57), 0.6) * 0.74 : u < 0.5 ? 0.86 + 0.0 * u : 0.86 - Math.pow((u - 0.5) / 0.5, 1.5) * 0.6), q = (u, v) => { const a = Q.at(C, S, L * Math.min(1, u)), x = add(a.p, mul(a.n, v * w / 2 * pr(Math.min(1, u)))); return u > 1 ? add(x, mul(norm(sub(C[C.length - 1], C[Math.max(0, C.length - 4)])), (u - 1) * L)) : x; };
  const nn = Q.at(C, S, L * 0.5).n, sh = nn[0] * f.L[0] + nn[1] * f.L[1] > 0 ? -1 : 1, k = o.tips || (w > 46 ? 3 : 2), A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n * 0.86; A.push(q(u, 1)); B.push(q(u, -1)); }
  const T = []; for (let i = 0; i < k; i++) { const v = 0.8 - 1.6 * i / (k - 1 || 1); T.push([...q(0.95 + f.r() * 0.16, v * 0.9), 1]); if (i < k - 1) T.push([...q(0.72 + f.r() * 0.12, v - 0.8 / (k - 1 || 1)), 1]); }
  const top = []; if (o.open) for (let i = 0; i < 7; i++) { const v = -0.8 + 1.6 * i / 6, a = q(0, v), d = norm(sub(C[0], C[Math.min(3, C.length - 1)])); top.push([...add(a, mul(d, (i % 2 ? 0.2 + f.r() * 0.25 : 0.6 + f.r() * 0.6) * (o.brush ?? L * 0.4))), 1]); }   // open: the root is drawn as a brush of hairs going up into the coat, not as the point of a leaf
  const O_ = [...A, ...T, ...B.reverse(), ...top]; f.flat(O_, pal[t]);
  Q.clipDraw(f, E.smooth(O_), () => { const edge = [], in_ = []; for (let i = 0; i <= n; i++) { edge.push(q(i / n, sh * 1.1)); in_.push(q(i / n, sh * 0.35)); } f.flat([...edge, ...in_.reverse()], pal[Math.min(4, t + 1)], { op: 0.9 });
    const m = Math.round(w / 5); for (let i = 0; i < m; i++) { const v = -0.9 + 1.8 * (i + f.r()) / m, a = f.r() * 0.35, b = Math.min(1.05, a + 0.35 + f.r() * 0.4), s = []; for (let j = 0; j <= 6; j++) s.push(q(a + (b - a) * j / 6, v * (1 - 0.1 * j / 6))); f.stroke(s, 2 + f.r() * w * 0.09, v * sh > 0.3 ? (f.r() < 0.5 ? INK : pal[Math.min(4, t + 2)]) : f.r() < 0.55 ? pal[Math.max(0, t - 1)] : pal[Math.min(4, t + 1)], { op: 0.85 }); }
    if (o.end) { const m2 = Math.round(w / 3.4); for (let i = 0; i < m2; i++) { const v = -1 + 2 * (i + f.r()) / m2, a = 0.34 + f.r() * 0.3, s = []; for (let j = 0; j <= 5; j++) s.push(q(a + (1.08 - a) * j / 5, v)); f.stroke(s, 5 + f.r() * 5, o.end[Math.min(4, Math.max(0, t + (v * sh > 0.3 ? 1 : 0) + (f.r() < 0.3 ? -1 : 0) + 1))], { op: 0.95 }); } } });
  const e = []; for (let i = 3; i <= n; i++) e.push(q(i / n * 0.86, sh)); f.stroke(e, (o.ink || 3.4), INK, { op: 0.9 }); const l = []; for (let i = 6; i <= n; i++) l.push(q(i / n * 0.86, -sh)); f.stroke(l, (o.ink || 3.4) * 0.55, INK, { op: 0.8 }); f.line([q(0.86, 1), ...T, q(0.86, -1)], (o.ink || 3.4) * 0.5, INK);
  return T.filter((_, i) => i % 2 === 0);
}
// where a sleeve is set into the body: the seam round the arm's root, and the body's hide dragged toward it. a: limb(), k: how far down the arm
function armhole(f, a, k = 0.02, v0 = -1, v1 = 1, o = {}) { const q = [a.U(k - 0.06, v0), a.U(k + 0.05, v0 * 0.4), a.U(k + 0.06, v1 * 0.4), a.U(k - 0.04, v1)]; f.stroke(q, 5, '#343a46', { op: 0.5 }); seam(f, q); for (const v of [-0.7, -0.25, 0.2, 0.62]) f.stroke([a.U(k + 0.02, v), a.U(k - 0.12, v * 0.86), a.U(k - (o.l || 0.26), v * 0.6)], 5, '#686f79', { op: 0.65 }); }
// the same for a limb begun with a straight root (capR false, root rt): the seam lies on its very edge and is all that parts it from the body
function rootSeam(f, a, rt, o = {}) { const q = [a.U(-rt + 0.02, -1), a.U(-rt - 0.03, -0.45), a.U(-rt - 0.03, 0.45), a.U(-rt + 0.02, 1)]; f.stroke(q, 7, '#4a515d', { op: 0.6 }); f.line(q, 2, INK, { op: 0.7 }); seam(f, q); for (const v of [-0.6, -0.1, 0.4]) { f.stroke([a.U(-rt + 0.02, v), a.U(-rt + 0.14, v * 0.9), a.U(-rt + 0.3, v * 0.7)], 6, '#686f79', { op: 0.6 }); } }
// long guard hair off a line. dir(p, t) its lie there; w length; o: pal, n per 10 px, back true: only the far row, k thickness, ink
function ruff(f, path, w, dir, o = {}) {
  const C = Q.spline(path, 4), S = Q.arcLen(C), L = S[S.length - 1], pal = o.pal || P5.FUR, rows = o.rows || [[1, 2, 1], [0.86, 1, 0.9], [0.66, 0, 0.8]], k = o.k || Math.max(6, w * 0.4);
  for (const [lk, t0, dn] of rows) { const n = Math.max(3, Math.round(L / (k * 0.62) * dn)), A = Array.from({ length: n }, (_, i) => (i + rnd(f, 0.1, 0.9)) / n); if (o.rev) A.reverse(); for (const t of A) { const q = Q.at(C, S, L * t), d = rot(norm(dir(q.p, t, q)), rnd(f, -0.2, 0.2) * (o.stray ?? 1)), l = w * lk * rnd(f, 0.78, 1.2), bend_ = rnd(f, -0.14, 0.14) * l, m = [-d[1], d[0]], lit = dot(d, f.L), tn = Math.max(0, Math.min(3, t0 + (lit < -0.35 ? 1 : 0) + (o.shade ? Math.round(o.shade(t)) : 0)));
      clump2(f, [add(q.p, mul(d, -l * 0.2)), add(q.p, mul(d, l * 0.15)), add(add(q.p, mul(d, l * 0.6)), mul(m, bend_)), add(add(q.p, mul(d, l)), add(mul(m, bend_ * 1.6), [0, l * (o.droop ?? 0.06)]))], k * rnd(f, 0.8, 1.25), pal, tn, { ink: o.ink || 1.5, open: true, brush: l * (o.brush ?? 0.3), tips: f.r() < 0.45 ? 3 : 2 }); } }
}
// a mitten closed on a haft, seen from the back of the hand. As fist(): W wrist, c where the haft passes, a its direction (index to little finger), s breadth
function mitt(f, G, W, c, a, s, o = {}) {
  const ca = [Math.cos(a), Math.sin(a)], n0 = [-ca[1], ca[0]], sg = dot(n0, sub(c, W)) > 0 ? 1 : -1, n = mul(n0, sg), F = q => q.map(p => { const z = add(c, add(mul(ca, p[0] * s), mul(n, p[1] * s))); return p[2] ? [...z, 1] : z; }), wr = sub(W, c), wu = dot(wr, ca) / s, wv = dot(wr, n) / s, tn = o.tn || P5.SEAL, d = norm(sub(c, W));
  const pl = [[wu - 0.3, wv], [-0.52, -0.52], [-0.64, -0.1], [-0.6, 0.24], [-0.4, 0.46], [-0.06, 0.53], [0.3, 0.48], [0.54, 0.26], [0.6, -0.1], [0.5, -0.54], [wu + 0.3, wv]], M = [cap(F([[wu, wv], [0, -0.35], [0, -0.05]]), [0.3 * s, 0.5 * s, 0.58 * s], 0.7), cap(F([[-0.34, 0.2], [0.34, 0.2]]), 0.3 * s, 0.7), fo(F([[-0.5, 0.0], [0, 0.03], [0.5, -0.02]]), [0.1 * s, 0.13 * s, 0.1 * s], 0.9), fo(F([[-0.5, 0.17], [0, 0.2], [0.5, 0.15]]), [0.06 * s, 0.08 * s, 0.06 * s], -0.9), fo(F([[-0.4, -0.5], [-0.1, -0.36], [0.3, -0.44]]), [0.06 * s, 0.08 * s, 0.06 * s], -0.7)];
  hide(f, G, F(pl), M, tn, { flow: () => d, hair: s * 0.16, dark: o.dark, smooth: o.smooth, cast: o.cast ?? true, open: p => E.len(sub(p, W)) < 0.3 * s, o: { step: 1.8 } });
  if (o.along) { const t = [[-0.1, -0.46], [-0.42, -0.5], [-0.74, -0.34], [-1.02, -0.2], [-1.1, 0.0], [-0.98, 0.12], [-0.68, 0.1], [-0.4, 0.06], [-0.14, 0.0]]; hide(f, G, F(t), [cap(F([[-0.2, -0.24], [-0.6, -0.16], [-0.96, -0.02]]), [0.25 * s, 0.22 * s, 0.14 * s])], tn, { flow: () => mul(ca, -1), hair: s * 0.14, dark: o.dark, smooth: o.smooth, cast: false, open: p => dot(sub(p, c), ca) > -0.34 * s, o: { step: 1.8 } }); f.stroke(F([[-0.44, 0.08], [-0.3, 0.02], [-0.2, -0.12]]), 2.2, INK, { op: 0.5 }); }
  else if (o.thumb !== false) { const t = [[-0.3, -0.7], [-0.66, -0.42], [-0.76, -0.02], [-0.58, 0.32], [-0.36, 0.36], [-0.32, 0.16], [-0.42, -0.06], [-0.3, -0.34], [-0.12, -0.54]]; hide(f, G, F(t), [cap(F([[-0.26, -0.6], [-0.54, -0.22], [-0.56, 0.02], [-0.44, 0.24]]), [0.18 * s, 0.18 * s, 0.15 * s, 0.13 * s])], tn, { flow: () => d, hair: s * 0.14, dark: o.dark, smooth: o.smooth, cast: false, open: p => E.len(sub(p, F([[-0.2, -0.62]])[0])) < 0.2 * s, o: { step: 1.8 } }); f.stroke(F([[-0.34, 0.3], [-0.36, 0.08], [-0.28, -0.24]]), 2.4, INK, { op: 0.55 }); }
  return F;
}
// a soft boot from mid shin to toe in one outline. K knee, A ankle, gy the floor. o: bones [shin, foot], sx 1 / -1 toe toward +x, w breadth, h0 how far
// up the shin it begins (0 knee .. 1), tn, band: tones of the sewn band at its top, fur: trim colour or null, smooth, dark, heel: lift of the heel, a: sole's tilt
function boot(f, G, K, A, gy, o) {
  const sx = o.sx || 1, s = o.w || 1, a = o.a || 0, B0 = [A[0], gy], ft = (x, y) => { const q = rot([x * s * sx, -y * s], a); return add(o.sole || B0, q); }, h0 = o.h0 ?? 0.34, u = norm(sub(A, K)), n = [-u[1] * -sx, u[0] * -sx], m = dot(n, [sx, 0]) > 0 ? n : mul(n, -1), pv = (t, k) => add(lerp(K, A, t), mul(m, k * s)), tn = o.tn || P5.SEAL, sm = o.smooth ?? true;
  const pts = [pv(h0, 25), pv(h0 + 0.22, 22), pv(0.8, 18), pv(0.97, 19), ft(26, 27), ft(46, 20), ft(66, 14), ft(72, 7), ft(66, 1), ft(30, 0), ft(-4, 0), ft(-23, 1), ft(-29, 9), ft(-27, 22), pv(0.92, -18), pv(0.76, -18), pv(h0 + 0.2, -27), pv(h0, -27)];
  const M = [cap([pv(h0, 0), pv(h0 + 0.3, -3), pv(0.95, 0)], [27 * s, 25 * s, 19 * s]), cap([pv(0.95, 0), ft(6, 15), ft(50, 9)], [20 * s, 21 * s, 12 * s]), el(ft(-10, 13), 20 * s, 15 * s, 15 * s), fo([pv(0.86, 20), pv(0.95, 2), pv(0.9, -18)], [4, 6, 4], -0.9), fo([ft(26, 26), ft(6, 28), pv(0.97, -16)], [4, 6, 4], 0.9), fo([pv(0.7, 20), pv(0.78, 0), pv(0.74, -18)], [4, 6, 4], 0.8), fo([pv(h0 + 0.24, -26), pv(h0 + 0.36, 0), pv(h0 + 0.3, 20)], [4, 6, 4], -0.6), ...(o.folds ? o.folds(pv, ft) : [])];
  const body = () => hide(f, G, pts, M, tn, { smooth: sm, flow: p => (p[1] > A[1] + 6 ? [sx, 0.25] : u), dark: o.dark, cast: o.cast, hair: 9, open: p => dot(sub(p, pv(h0, 0)), u) < 3, after: () => { // the sole: its own skin, turned up and gathered into pleats at toe and heel, a sinew seam above
      const so = [ft(-30, 12), ft(-10, 9), ft(20, 8), ft(50, 10), ft(74, 13), ft(76, -4), ft(-32, -4)]; f.flat(so, dk(P5.SMOKE, o.dark)[3], { op: 0.92 }); f.line([ft(-30, 12), ft(-10, 9), ft(20, 8), ft(50, 10), ft(72, 13)], 1.5, INK, { op: 0.8 }); for (let i = 0; i < 7; i++) { f.stroke([ft(40 + i * 5, 11), ft(41 + i * 5.2, 6), ft(42 + i * 5.2, 1)], 2, INK, { op: 0.75 }); f.stroke([ft(42 + i * 5, 10), ft(43 + i * 5.2, 6)], 1.3, dk(P5.SMOKE, o.dark)[1], { op: 0.7 }); if (i < 4) f.stroke([ft(-28 + i * 5, 10), ft(-27 + i * 5, 5), ft(-26 + i * 5, 1)], 1.8, INK, { op: 0.7 }); }
      if (sm) for (let i = 0; i < 26; i++) { const p = f.r() < 0.5 ? pv(rnd(f, h0, 0.95), rnd(f, -22, 20)) : ft(rnd(f, -20, 56), rnd(f, 8, 24)); f.flat(ell(p, rnd(f, 1.5, 4.6), rnd(f, 1.2, 3), rnd(f, 0, 3), 7), i % 3 ? dk(tn, o.dark)[4] : dk(tn, o.dark)[1], { op: 0.42 }); }   // a seal's own spots
      f.stroke([pv(h0, 9), pv(h0 + 0.3, 10), pv(0.9, 9), ft(30, 22), ft(56, 14)], 1.5, INK, { op: 0.55 }); if (o.after) o.after(pv, ft); } });
  split(f, body, [[o.bones[0], side(A, mul(u, -1), 17 * s)], [o.bones[1], side(A, u, 17 * s)]]);
  f.bone(o.bones[1]); // the ankle tie, twice round
  for (const y of [0.84, 0.93]) G.strap([pv(y - 0.01, 19), pv(y + 0.035, 2), pv(y - 0.005, -18)], 4.6 * s, o.tie || P5.SMOKE); if (o.knot !== false) { const p = pv(0.93, 12); f.line([p, add(p, [6 * sx, 9]), add(p, [4 * sx, 20])], 3, INK); f.line([p, add(p, [6 * sx, 9]), add(p, [4 * sx, 20])], 1.6, (o.tie || P5.SMOKE)[1]); f.line([p, add(p, [-2 * sx, 10]), add(p, [-5 * sx, 17])], 3, INK); f.line([p, add(p, [-2 * sx, 10]), add(p, [-5 * sx, 17])], 1.6, (o.tie || P5.SMOKE)[1]); }
  f.bone(o.bones[0]); if (o.band) { const q = [pv(h0 + 0.1, 25), pv(h0 + 0.15, 2), pv(h0 + 0.1, -28)]; band(f, G, q, 13 * s, o.band, o.dark, o.motif); }
  if (o.fur) ruff(f, [pv(h0 + 0.02, 26), pv(h0 + 0.06, 0), pv(h0 + 0.02, -28)], 13 * s, () => u, { pal: dk(o.fur, o.dark), k: 8, rows: [[1, 1, 1], [0.8, 0, 0.8]] });
  return { pv, ft, u };
}
// a sewn band: strip of dark skin with pale pieces let into it. motif 'tooth' triangles, 'bar' upright bars, 'step' two rows of squares
function band(f, G, q, w, tn = [P5.SEAL, P5.HIDE], dark = 0, motif = 'bar') {
  const C = Q.spline(q, 4), S = Q.arcLen(C), L = S[S.length - 1], a = dk(tn[0], dark), b = dk(tn[1], dark); f.line(C, w + 3, INK); f.line(C, w, a[2]); f.line(C.map((p, i) => add(p, mul(f.L, w * 0.3))), w * 0.2, a[1], { op: 0.8 });
  const g = w * (motif === 'tooth' ? 0.7 : 0.5); for (let u = g * 0.6; u < L - 1; u += g) { const z = Q.at(C, S, u), n = z.n, d = z.d, i = Math.round(u / g), c = i % 5 === 3 ? b[2] : b[1], at = (x, y) => [...add(z.p, add(mul(d, x * w), mul(n, y * w))), 1]; f.flat(motif === 'tooth' ? [at(-0.3, 0.34), at(0, -0.34), at(0.3, 0.34)] : motif === 'step' ? (i % 2 ? [at(-0.2, -0.36), at(0.2, -0.36), at(0.2, 0), at(-0.2, 0)] : [at(-0.2, 0), at(0.2, 0), at(0.2, 0.36), at(-0.2, 0.36)]) : [at(-0.13, -0.33), at(0.13, -0.33), at(0.13, 0.33), at(-0.13, 0.33)], c, { op: 0.95 }); }
  for (const s of [1, -1]) f.line(C.map((p, i) => add(p, mul(Q.at(C, S, S[i]).n, s * w * 0.47))), 1.1, b[1], { op: 0.75, dash: '3 2.4' });
}
// a row of small beads sewn along a line: bone, black, bone
function beads(f, q, r = 2.2, o = {}) { const C = Q.spline(q, 5), S = Q.arcLen(C), L = S[S.length - 1]; f.line(C, r * 2 + 1.6, INK, { op: 0.7 }); for (let u = r, i = 0; u < L; u += r * 2.05, i++) { const p = Q.at(C, S, u).p, b = o.pat ? o.pat[i % o.pat.length] : i % 4 !== 3; f.flat(ell(p, r, r * 0.94, 0, 7), b ? '#e6dfcc' : '#1b1c22'); f.flat(ell(add(p, mul(f.L, r * 0.36)), r * 0.36, r * 0.3, 0, 5), b ? '#ffffff' : '#878c96', { op: 0.9 }); } }
// a bone toggle through its loop. a: the way it lies
function toggle(f, G, c, a, l = 20) { const F = frame(c, a, l / 20); f.line(F([[0, 0], [-7, 7], [-16, 9]]), 3.6, INK); f.line(F([[0, 0], [-7, 7], [-16, 9]]), 1.8, P5.SMOKE[1]); G.form(F([[-10, -1.6], [-6, -3.6], [0, -2.8], [6, -3.8], [10, -1.8], [10, 2], [6, 3.6], [0, 2.6], [-6, 3.6], [-10, 1.8]]), [cap(F([[-9, 0], [9, 0]]), 4 * l / 20)], P5.BONE, { cast: true, o: { step: 1.4, hatch: 0 }, iw: 1.2, ih: 2.2 }); f.line(F([[-1.6, -3], [-1, 3]]), 1.8, P5.SMOKE[3]); }
const seam = (f, q, c = '#3a3f4a') => { f.line(q, 1.5, c, { op: 0.75 }); const C = Q.spline(q, 5), S = Q.arcLen(C), L = S[S.length - 1]; for (let u = 3; u < L; u += 7) { const z = Q.at(C, S, u); f.line([add(z.p, mul(z.n, -2.4)), add(add(z.p, mul(z.n, 2.4)), mul(z.d, 1.6))], 1.2, '#e9e2cf', { op: 0.85 }); } };
const cordTo = (f, q, w = 2.4, c = P5.SMOKE[1]) => { f.line(q, w + 1.8, INK); f.line(q, w, c); f.line(q.map(p => add(p, mul(f.L, w * 0.26))), w * 0.3, '#ffffff', { op: 0.4 }); };
// a frozen fish. F its frame (x nose to tail over l), stiff; hole true: the void's bite through it
function fish(f, G, F, l, o = {}) { const p = F([[0, 0], [l * 0.1, -l * 0.07], [l * 0.3, -l * 0.125], [l * 0.55, -l * 0.105], [l * 0.82, -l * 0.04], [l * 0.93, -l * 0.09], [l * 1.02, -l * 0.12, 1], [l * 0.97, 0], [l * 1.0, l * 0.1, 1], [l * 0.9, l * 0.06], [l * 0.8, l * 0.035], [l * 0.55, l * 0.1], [l * 0.28, l * 0.115], [l * 0.08, l * 0.055]]), t = o.tn || ['#e3e8ea', '#a9b3ba', '#737e88', '#454e59', '#20262f'];
  f.part(F([[l * 0.34, -l * 0.11], [l * 0.42, -l * 0.18], [l * 0.56, -l * 0.15], [l * 0.58, -l * 0.09]]), { fill: t[2], shadow: t[4], light: t[1], shade: 0.4, inkW: 1.3, inkHeavy: 2, hatch: false, cast: false });
  G.form(p, [cap(F([[l * 0.08, 0], [l * 0.35, 0], [l * 0.9, 0]]), [l * 0.06, l * 0.12, l * 0.03])], t, { cast: true, o: { step: 1.6, hatch: 0, noise: 0.03 }, iw: 1.3, ih: 2.6, after: () => { f.flat(F([[0, 0], [l * 0.4, -l * 0.15], [l * 0.9, -l * 0.06], [l * 0.55, -l * 0.045], [l * 0.25, -l * 0.05]]), t[3], { op: 0.55 }); for (let i = 0; i < l / 2.4; i++) { const x = rnd(f, 0.24, 0.84), y = rnd(f, -0.09, 0.09); f.line(F([[l * x, l * (y - 0.012)], [l * (x + 0.02), l * y], [l * x, l * (y + 0.012)]]), 1, i % 3 ? t[3] : t[0], { op: 0.6 }); } f.stroke(F([[l * 0.2, -l * 0.09], [l * 0.23, 0], [l * 0.19, l * 0.08]]), 2.2, INK, { op: 0.8 }); f.line(F([[l * 0.24, l * 0.01], [l * 0.6, 0], [l * 0.88, -l * 0.005]]), 1, INK, { op: 0.5 }); } });
  f.line(F([[l * 0.005, l * 0.008], [l * 0.06, l * 0.02], [l * 0.09, l * 0.012]]), 1.5, INK); f.stroke(F([[l * 0.075, -l * 0.03], [l * 0.095, -l * 0.036], [l * 0.115, -l * 0.028]]), 2.6, '#14171d'); if (o.hole) unmade(f, F([[l * o.hole, l * (o.hy || 0)]])[0], l * 0.055, l * 0.05); }
// icicles off an edge q: each grows from a wet lump on the edge, no drops in the air
function ici(f, q, n, l0, l1, o = {}) { const C = Q.spline(q, 4), S = Q.arcLen(C), L = S[S.length - 1]; for (let i = 0; i < n; i++) { const p = Q.at(C, S, L * (i + rnd(f, 0.15, 0.85)) / n).p, l = rnd(f, l0, l1), w = Math.min(o.w || 7, 2 + l * 0.17), x = p[0], y = p[1] - 2, dx = rnd(f, -1, 1); const O = [[x - w * 0.9, y - 1], [x - w * 0.2, y - 2.4], [x + w * 0.8, y - 0.6], [x + w * 0.5, y + l * 0.3], [x + w * 0.3 + dx, y + l * 0.68], [x + dx, y + l, 1], [x - w * 0.24 + dx, y + l * 0.66], [x - w * 0.55, y + l * 0.26]]; f.flat(O, P5.ICE[1], { stroke: '#1b2430', sw: 1.5 }); f.flat([[x - w * 0.8, y], [x - w * 0.1, y], [x - w * 0.02 + dx, y + l * 0.7], [x + dx, y + l * 0.96], [x - w * 0.22 + dx, y + l * 0.64], [x - w * 0.5, y + l * 0.26]], P5.ICE[3], { op: 0.85 }); f.stroke([[x + w * 0.36, y + 2], [x + w * 0.24, y + l * 0.34], [x + w * 0.12 + dx, y + l * 0.66]], Math.max(1, w * 0.3), '#ffffff', { op: 0.95 }); } }
// snow lying on a thing: along the top line q, h deep in the middle, thinning to nothing at its ends
function snowOn(f, G, q, h, o = {}) { const C = Q.spline(q, 4), n = C.length, N = 11, top = [], bot = []; for (let i = 0; i <= N; i++) { const t = i / N, p = C[Math.round(t * (n - 1))], b = h * Math.pow(Math.sin(Math.PI * (0.03 + t * 0.94)), 0.55) * rnd(f, 0.72, 1.14); top.push(add(p, [0, -b])); bot.push(add(p, [0, h * 0.34 * Math.sin(Math.PI * t) * rnd(f, 0.1, 1.7)])); } const O = [...top, ...bot.reverse()]; G.form(O, [...top.filter((_, i) => i > 0 && i < N).map((p, i) => el(add(p, [0, h * 0.62]), h * (1.2 + (i % 3) * 0.3), h * 0.78, h * 0.7))], ['#ffffff', '#f3f7f8', '#d3dde4', '#a3b2bf', '#6d7d8d'], { o: { hatch: 0, step: 1.8, soft: 8, noise: 0.02 }, iw: 1.1, ih: 2, cast: o.cast ?? true, after: () => { for (let i = 0; i < n * 0.9; i++) { const p = add(C[Math.floor(f.r() * n)], [0, -h * rnd(f, -0.2, 0.7)]); f.flat(ell(p, rnd(f, 0.8, 1.7), 0.9, 0, 5), '#8fa0b0', { op: 0.6 }); } } }); }
// what holds a foot to the snow: a cold shadow, broken crust, no slab. c middle, rx reach
function scuff(f, c, rx, o = {}) { const ry = o.ry || 7; f.flat(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.86, 1.1), c[1] + Math.sin(a) * ry * rnd(f, 0.6, 1.1)]; }), '#1a2130', { op: 0.4 }); for (let i = 0; i < (o.n ?? 9); i++) { const x = c[0] + rnd(f, -1, 1) * rx, w = rnd(f, 3, 9), y = c[1] + rnd(f, -0.2, 0.7) * ry; f.flat(Z([[x - w, y + w * 0.3], [x - w * 0.5, y - w * 0.4], [x + w * 0.3, y - w * 0.5], [x + w, y + w * 0.1], [x + w * 0.4, y + w * 0.45]]), P5.SNOW[1], { stroke: '#3c4656', sw: 1 }); f.flat(Z([[x - w, y + w * 0.3], [x - w * 0.4, y - w * 0.05], [x + w * 0.4, y + w * 0.45]]), P5.SNOW[3], { op: 0.8 }); } }
// a face of the camp: head() with the light kept on it. tn five tones; o as head()
const FR = { step: 1.6, hatch: 7, hop: 0.42, th: [0.9, 0.6, 0.27, 0.05] };
function face(f, HF, tn, o = {}) { return head(f, HF, sk5(tn, o.lip || '#6b5a68'), Object.assign({ open: 0.02, gaunt: 0.2, wide: 0.6, brow: 0.8, browCol: '#d5dbdf', nose: [-0.02, 0.01], age: 0.8, ear: false }, o, { relief: Object.assign({}, FR, o.relief || {}) })); }
// skin run on over a wrist, so that arm and hand are one: no ink, only the form. P up the arm, W wrist, R into the back of the hand; w half widths
function wristOver(f, G, P_, W, R, w, tn, o = {}) { const d1 = norm(sub(W, P_)), d2 = norm(sub(R, W)), n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]], q = [add(P_, mul(n1, w[0])), add(W, mul(norm(add(n1, n2)), w[1])), add(R, mul(n2, w[2])), add(R, mul(d2, w[2] * 0.7)), add(R, mul(n2, -w[2])), add(W, mul(norm(add(n1, n2)), -w[1])), add(P_, mul(n1, -w[0]))]; G.form(q, [cap([P_, W, R], [w[0] * 1.15, w[1] * 1.12, w[2] * 1.5], 0.9)], tn, { noInk: true, dark: o.dark, o: { step: 1.6, hatch: 6, th: [0.92, 0.74, 0.42, 0.14] } }); for (const s of [1, -1]) f.line([add(P_, mul(n1, s * w[0] * 1.02)), add(W, mul(norm(add(n1, n2)), s * w[1] * 1.04)), add(R, mul(n2, s * w[2] * 1.05))], s > 0 ? 2.4 : 1.6, INK); }
// a head's frame that can face left: m = -1
const headF = (c, a, h, m = 1) => pts => pts.map(p => { const q = add(c, rot([p[0] * m * h, p[1] * h], a)); return p[2] ? [...q, 1] : q; });
// combed hair: strands from roots to where they are gathered, light over dark
function combed(f, HF, L, tn, w = 3) { for (const q of L) { f.stroke(HF(q), w * 1.5, tn[4], { op: 0.75 }); f.stroke(HF(q.map(p => [p[0] + 0.012, p[1] - 0.022])), w * 0.8, tn[1], { op: 0.8 }); } }
// a snowshoe seen from its side and a little above: bent frame, two bars, sinew net. c middle on the snow, a tilt, l half length
function snowshoe(f, G, c, a, l, o = {}) { const F = frame(c, a, l / 95), d = o.dark || 0, W = dk(P5.WOOD, d), up = o.toe ?? 16, T_ = [[-95, 2], [-60, -8], [0, -10], [46, -9], [78, -10 - up * 0.4], [97, -9 - up], [99, -4 - up], [84, 0 - up * 0.3], [50, 7], [0, 9], [-60, 7]];
  clipDraw(f, E.smooth(F(T_)), () => { f.raw(`<path d="${E.smooth(F(T_))}" fill="#12141c" opacity="0.3"/>`); for (let i = 0; i < 22; i++) { const x = -92 + i * 9; f.line(F([[x, -14], [x + 13, 12]]), 1.5, '#d5cfc0', { op: 0.9 }); f.line(F([[x + 13, -14], [x, 12]]), 1.5, '#b4ae9f', { op: 0.9 }); } }); for (const x of [-34, 40]) { f.line(F([[x, -9], [x + 3, 8]]), 6.4, INK); f.line(F([[x, -9], [x + 3, 8]]), 3.6, W[1]); }
  const P_ = Q.spline([...T_, T_[0]].map(p => F([p])[0]), 4); f.line(P_, 8.6, INK); f.line(P_, 5.4, W[2]); f.line(P_.map(p => add(p, [0.4, -1.2])), 1.8, W[0], { op: 0.9 }); for (const t of [0.06, 0.2, 0.44, 0.6, 0.78, 0.93]) { const p = P_[Math.floor(t * P_.length)]; f.line([add(p, [-2.4, -4]), add(p, [2, 4])], 3, INK); f.line([add(p, [-2.4, -4]), add(p, [2, 4])], 1.5, '#d5cfc0'); } }
// lines tattooed into a face, a little softer than ink, never a sign of any real people: bars, dots, forks. L: paths in the head's frame
const tattoo = (f, HF, L, w = 2, op = 0.8) => { for (const q of L) f.stroke(HF(q), w, '#1d2230', { op }); };
// hair on a skull: a cap of it with its own edge, strands along flow
const hairOn = (f, G, pts, m, tn, flow, x = {}) => hide(f, G, pts, m, tn, Object.assign({ flow, hair: 20, hw: 1.9, gap: 5, fill: 0.7, tuft: 5, tuftGap: 9, iw: 1.1, ih: 2.2, o: { hatch: 0, step: 1.7 } }, x));
module.exports = Object.assign({}, H, { H, P5, TH, dk, sk5, person, about, nap, hide, limb, ruff, armhole, rootSeam, clump2, mitt, boot, band, beads, toggle, seam, cordTo, fish, snowOn, ici, scuff, unmade, face, tattoo, hairOn, snowshoe, headF, combed, wristOver });
