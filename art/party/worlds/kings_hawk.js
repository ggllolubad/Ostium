// World IX, the King's Hawk, redrawn (2026-12-23). "It was buried hooded on its block at the king's right hand, so he would not ride out
// alone. It is still waiting for the hood to come off." A white gyrfalcon mantling on its block: shoulders up, both wings let down on
// either side like a cloak that has frozen, head turned blind toward the noise. Plague went to the crop and the feet.
// Built facing right, breast turned a third to us: near = its right wing, at the left of the picture, over its flank; the far wing stands
// out beyond the breast. Tail down behind the block. Every feather is its own piece, laid from the tips up, and hangs from a real arm:
// shoulder, elbow, wrist. Layers: tail, far wing, block's spike and drum, far leg, near leg, body, crop, near wing, head.
'use strict';
const B = require('./kit_barrowC');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
const WH = pal('#b9bfb8', { d: '#707a78', dd: '#3a4446', l: '#eceee4' }), GR = pal('#7c8683', { d: '#4b5557', dd: '#272f32', l: '#b0b8b1' }), DK = pal('#4a5253', { d: '#2d3436', dd: '#171b1d', l: '#7d8685' });
// one feather from its root a to its tip b, w wide. o.b: how far it bows; o.bars: dark bands; o.p its colours; o.snap: broken off short; o.lit: which edge the light has
function feather(f, a, b, w, p, o = {}) {
  const d = sub(b, a), L = E.len(d), u = norm(d), n = [-u[1], u[0]], bow = (o.b ?? 0.04) * L, q = (t, v) => add(add(a, mul(d, t)), mul(n, v * w / 2 + bow * Math.sin(Math.PI * t))), W = t => t < 0.72 ? 0.34 + 0.66 * Math.sin(Math.PI / 2 * t / 0.72) : Math.cos(Math.PI / 2 * Math.pow((t - 0.72) / 0.28, 1.5)), T = [0, 0.18, 0.4, 0.62, 0.8, 0.92], e = o.snap || 1;
  const A = T.filter(t => t < e).map(t => q(t, W(t))), Q = T.filter(t => t < e).map(t => q(t, -W(t) * 0.86)), tip = e < 1 ? [[...q(e, W(e)), 1], [...q(e + 0.05, 0.3), 1], [...q(e - 0.05, 0), 1], [...q(e + 0.03, -0.5), 1], [...q(e - 0.02, -W(e)), 1]] : [q(0.985, 0.16), [...q(1, -0.06), 1]];
  const out = [...A, ...tip, ...Q.reverse()], ls = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? 1 : -1; f.flat(out.map(z => add(z, [-1.2, 1.8])), '#0c1012', { op: 0.35 });
  f.flat(out, p.c, { stroke: INK, sw: o.sw ?? Math.max(1.2, Math.min(1.9, w * 0.1)), k: 0.85 });
  clip(f, out, () => { f.flat([q(-0.05, 0), q(0.5, 0), q(1, 0), q(1, -ls * 1.4), q(0.5, -ls * 1.4), q(-0.05, -ls * 1.4)], p.d, { op: 0.7 }); f.flat([q(0.2, ls * 0.3), q(0.6, ls * 0.34), q(0.86, ls * 0.2), q(0.7, ls * 0.8), q(0.3, ls * 0.76)], p.l, { op: 0.55 });
    for (let i = 0; i < (o.bars ?? 0); i++) { const t = 0.2 + 0.72 * (i + 0.3) / o.bars; f.flat([q(t, 0), q(t - 0.05, 0.6), q(t - 0.05, 1.2), q(t + 0.035, 1.2), q(t + 0.05, 0.5), q(t + 0.075, 0), q(t + 0.05, -0.5), q(t + 0.03, -1.2), q(t - 0.05, -1.2), q(t - 0.045, -0.5)], o.bc || '#3d4648', { op: 0.82 }); } });
  if (w > 7) f.line([q(0, 0), q(0.5, 0), q(Math.min(e, 0.94), 0)], Math.max(1, w * 0.075), p.dd, { op: 0.75 });
  if (o.split && w > 9) for (const [t, s] of o.split) f.flat([[...q(t, s * 1.1), 1], q(t - 0.05, s * 0.5), [...q(t - 0.1, s * 0.12), 1], q(t - 0.02, s * 0.6), [...q(t + 0.03, s * 1.1), 1]], INK, { op: 0.9 });
  return q;
}
// short body feathers over a region, rows from the lowest up; dir(p): which way they lie; mark(p): 0..1 how dark their arrowhead
function plumage(f, region, st, len, dir, o = {}) { const L = G.strew(f, region, st, null, o.keep).sort((a, b) => b[1] - a[1]); for (const p of L) { const d = dir(p), l = len * rnd(f, 0.8, 1.2), b = add(p, mul(norm(add(d, [rnd(f, -0.12, 0.12), 0])), l)), u = (o.tone || (() => 0.5))(p) + rnd(f, -0.15, 0.15), c = u > 0.62 ? pal(mix(WH.c, WH.l, 0.45), { d: WH.c, dd: WH.d, l: '#f7f8ee' }) : u > 0.3 ? WH : pal(WH.d, { d: mix(WH.d, WH.dd, 0.5), dd: WH.dd, l: WH.c }), w = l * 0.56; feather(f, p, b, w, c, { b: 0, sw: 1.1 }); if ((o.mark ?? 0.6) > f.r()) { const n = [-(b[1] - p[1]) / l, (b[0] - p[0]) / l], q = (t, v) => add(lerp(p, b, t), mul(n, v * w)); f.flat([[...q(0.9, 0), 1], q(0.66, 0.26), [...q(0.5, 0.3), 1], q(0.62, 0), [...q(0.5, -0.3), 1], q(0.66, -0.26)], '#394244', { op: 0.85 }); } } }

function build() {
  const f = B.fig(9271, { groundY: GY, grimeY: 99999, inkW: 1.6, inkHeavy: 3.2 }), FL = (p, c, op) => f.flat(p, c, { op });
  const oak = pal('#6d5a43', { d: '#3f3428', dd: '#1e1916', l: '#a18a66' }), hide = pal('#6b4932', { d: '#3e2a1f', dd: '#1c1411', l: '#a37a54' }), I = C.steel, S = C.silver;
  const bx = 304, T0 = 664, Bd = [304, 660], N0 = [326, 520], SN = [288, 528], EN = [248, 552], WN = [208, 510], SF = [340, 524], EF = [374, 542], WF = [404, 502], KN = [288, 630], KF = [322, 624];
  f.joint('block', [bx, 742]).joint('body', Bd, 'block').joint('head', N0, 'body').joint('tail', [276, 628], 'body').joint('wing_n_1', SN, 'body').joint('wing_n_2', EN, 'wing_n_1').joint('wing_n_3', WN, 'wing_n_2').joint('wing_f_1', SF, 'body').joint('wing_f_2', EF, 'wing_f_1').joint('wing_f_3', WF, 'wing_f_2').joint('leg_n', KN, 'body').joint('leg_f', KF, 'body');

  // ================= tail, straight down behind the block, a feather snapped, ice off its ends
  f.bone('tail'); { const r = [274, 624], E1 = [[214, 734], [226, 744], [240, 750], [255, 751]]; for (const i of [3, 2, 0, 1]) feather(f, add(r, [i * 4 - 8, 0]), E1[i], 25, i === 0 ? GR : WH, { bars: 6, b: 0.02, snap: i === 2 ? 0.86 : 1, split: [[0.7, 1]] }); B.ice(f, [[215, 728, 26, 4], [228, 740, 18, 3.4], [254, 746, 24, 4]]); B.mould(f, [240, 690], 9, 12, { k: 0.7 }); }

  // ================= a wing: s +1 near (out to the left), -1 far. arm S, E, W; H the hand's end
  const wing = (n, S0, El, Wr, s, dim) => {
    const D = p => dim ? pal(mix(p.c, '#2b3336', 0.32), { d: mix(p.d, '#1c2326', 0.35), dd: p.dd, l: mix(p.l, '#59646a', 0.4) }) : p, W1 = D(WH), G1 = D(GR), K1 = D(DK), m = x => -x * s;   // m: outward
    const Hd = add(Wr, [m(28), 34]);
    const tips = [];
    // primaries: nine, fanned from the hand, the longest just inside the outer edge; darkest at the edge
    f.bone(`wing_${n}_3`); const P = 9; for (let i = P - 1; i >= 0; i--) { const t = i / (P - 1), a = lerp(Hd, add(Wr, [m(-6), 14]), t), an = lerp([m(0.42), 0.91], [m(0.03), 1], t), l = [118, 146, 158, 160, 156, 150, 142, 134, 126][i], b = add(a, mul(norm(an), l)); tips.push(b); feather(f, a, b, 20, i < 3 ? K1 : i < 6 ? G1 : W1, { bars: i < 2 ? 0 : 6, b: 0.05 * s, snap: i === 3 && n === 'n' ? 0.74 : i === 1 && n === 'f' ? 0.8 : 1, split: i % 2 ? [[0.6, -1]] : [[0.5, 1], [0.78, 1]] }); }
    // secondaries off the forearm, longest by the wrist
    f.bone(`wing_${n}_2`); const Q = 8; for (let i = 0; i < Q; i++) { const t = i / (Q - 1), a = add(lerp(add(Wr, [m(-4), 12]), El, t), [0, 6]), l = 124 - 26 * t, b = add(a, [m(4 - 14 * t), l]); feather(f, a, b, 19, i % 3 ? W1 : G1, { bars: 5, b: 0.03 * s, split: i % 3 === 1 ? [[0.7, 1]] : null }); }
    // tertials and scapulars off the upper arm, lying over the flank
    f.bone(`wing_${n}_1`); for (let i = 0; i < 5; i++) { const t = i / 4, a = add(lerp(El, S0, t), [0, 2]), b = add(a, [m(-10 - 6 * t), 92 - 26 * t]); feather(f, a, b, 21, W1, { bars: 4, b: 0.02 * s }); }
    // coverts: two rows of large, then the small ones up to the leading edge
    f.bone(`wing_${n}_3`); for (const [k, l, w] of [[0, 62, 17], [1, 40, 15]]) for (let i = 0; i < 6; i++) { const t = i / 5, a = add(lerp(Hd, add(Wr, [m(-6), 10]), t), [m(k ? -2 : 2), k ? -6 : 4]), b = add(a, mul(norm(lerp([m(0.4), 0.9], [m(0.05), 1], t)), l * (0.85 + 0.15 * t))); feather(f, a, b, w, k ? W1 : G1, { bars: k ? 1 : 2, b: 0.03 * s }); }
    f.bone(`wing_${n}_2`); for (const [k, l, w] of [[0, 58, 17], [1, 38, 15], [2, 24, 13]]) for (let i = 0; i < 7; i++) { const t = (i + (k % 2) * 0.5) / 6.5, a = add(lerp(add(Wr, [m(-2), 4]), El, t), [0, 6 - k * 7]), b = add(a, [m(3 - 8 * t), l]); feather(f, a, b, w, k === 1 ? W1 : k ? pal(mix(W1.c, W1.l, 0.3), { d: W1.d, dd: W1.dd, l: W1.l }) : G1, { bars: k === 2 ? 0 : k ? 1 : 2, b: 0.02 * s }); }
    f.bone(`wing_${n}_1`); for (const [k, l, w] of [[0, 50, 18], [1, 30, 15]]) for (let i = 0; i < 5; i++) { const t = (i + k * 0.4) / 4.4, a = add(lerp(El, S0, t), [0, 2 - k * 9]), b = add(a, [m(-6 - 4 * t), l]); feather(f, a, b, w, W1, { bars: k ? 0 : 2, b: 0.02 * s }); }
    // the leading edge itself: arm bones under small scale-like feathers
    const lead = (bone, a, b, wa, wb) => { f.bone(bone); const d = norm(sub(b, a)), nn = [-d[1], d[0]], up = nn[1] < 0 ? 1 : -1, P = (t, v) => add(lerp(a, b, t), mul(nn, up * v * (wa + (wb - wa) * t))), q = [add(a, mul(d, -wa * 0.8)), P(-0.04, 0.75), P(0.3, 1.02), P(0.7, 1), P(1.0, 0.75), add(b, mul(d, wb * 0.8)), P(1, -0.8), P(0.6, -0.9), P(0.3, -0.9), P(0, -0.8)];
      f.flat(q, W1.c); f.line(q.slice(1, 6), 3, INK); for (const [v, l] of [[-0.55, 21], [0.0, 17], [0.5, 13]]) { const N = Math.round(E.len(sub(b, a)) / 7.5); for (let i = 0; i <= N; i++) { const t = (i + (v ? 0.5 : 0)) / N; if (t > 1.02) continue; const p0 = P(t, v), e = add(p0, [m(2.5) + rnd(f, -2, 2), l]); feather(f, p0, e, 11.5, v > 0.3 ? pal(mix(W1.c, W1.l, 0.45), { d: W1.c, dd: W1.d, l: W1.l }) : W1, { b: 0, sw: 1.1 }); } } f.line(q.slice(1, 5), 2.4, INK); };
    lead(`wing_${n}_3`, add(Wr, [m(-1), 2]), add(Hd, [m(4), 4]), 12, 7); lead(`wing_${n}_1`, add(S0, [m(-2), 2]), El, 15, 12); lead(`wing_${n}_2`, El, Wr, 12, 12);
    f.bone(`wing_${n}_2`); f.flat(ell(add(Wr, [m(-3), 1]), 13, 9, 0, 9), W1.c); const top = s > 0 ? [add(Wr, [-17, 9]), add(Wr, [-9, -8]), add(Wr, [4, -12]), add(Wr, [18, 2])] : [add(Wr, [-18, 2]), add(Wr, [-4, -12]), add(Wr, [9, -8]), add(Wr, [17, 9])]; B.rime(f, top, 7);
    f.bone(`wing_${n}_3`); B.ice(f, [[tips[2], 26], [tips[4], 18], [tips[7], 22]].map(([p, l]) => [p[0], p[1] - 6, l, 3.6]));
  };
  wing('f', SF, EF, WF, -1, true);
  f.bone('wing_f_2'); B.mould(f, [392, 566], 13, 10, { k: 0.8 });

  // ================= the block: turned oak on a spike beaten into the floor
  f.bone('block'); B.soil(f, [bx, GY - 2], 66, 8, { n: 9 });
  form(f, [[bx - 11, 734, 1], [bx + 11, 734, 1], [bx + 7, 770], [bx + 6, GY + 1, 1], [bx - 6, GY + 1, 1], [bx - 7, 770]], { fill: I.c, shadow: I.d, light: I.l, shade: 0.36, maxShade: 5, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 6; i++) FL(ell([bx + rnd(f, -8, 8), rnd(f, 744, 788)], rnd(f, 3, 6), rnd(f, 2, 5), 0, 7), i % 2 ? '#74482f' : '#4c3226', 0.6); f.line([[bx + 5, 740], [bx + 3, 784]], 1.6, I.h, { op: 0.6 }); });
  { const pr = [[60, 668], [62, 678], [54, 686], [47, 698], [45, 712], [50, 724], [60, 732], [58, 744], [40, 749]], dr = [...pr.map(([r, y]) => [bx + r, y]), ...pr.slice().reverse().map(([r, y]) => [bx - r, y])];
    form(f, dr, { fill: oak.c, shadow: oak.d, light: oak.l, shade: 0.12, maxShade: 9, inkW: 2, inkHeavy: 4, hatch: false }, () => { FL([[bx - 70, 660], [bx - 26, 660], [bx - 20, 700], [bx - 26, 752], [bx - 70, 752]], oak.d, 0.8); FL([[bx - 70, 660], [bx - 44, 660], [bx - 36, 700], [bx - 44, 752], [bx - 70, 752]], oak.dd, 0.5); FL([[bx + 18, 684], [bx + 36, 684], [bx + 32, 726], [bx + 18, 728]], oak.l, 0.4); B.grain(f, [bx, 680], [bx, 748], 116, oak, 40, 1.8); for (const [y, r] of [[683, 60], [728, 58], [736, 62]]) { f.line([[bx - r, y - 3], [bx, y + 6], [bx + r, y - 3]], 2.6, INK, { op: 0.85 }); f.line([[bx - r, y], [bx, y + 9], [bx + r, y]], 1.4, oak.l, { op: 0.6 }); } f.stroke([[bx + 6, 690], [bx + 12, 708], [bx + 7, 730]], 4, INK, { op: 0.8 });
      // whitewash of its own, frozen down the side
      for (const [x, l, w] of [[bx - 34, 46, 8], [bx - 25, 58, 6], [bx - 44, 28, 5]]) { f.stroke([[x, 676], [x - 1, 676 + l * 0.5], [x + 1, 676 + l]], w, '#c9cfc6', { op: 0.9 }); f.stroke([[x + 1, 678], [x, 676 + l * 0.5]], w * 0.4, '#eef0e8', { op: 0.9 }); } });
    // the ring and the leash's knot on it
    f.line(ell([bx + 37, 717], 5.5, 13, 0.12, 14).concat([ell([bx + 37, 717], 5.5, 13, 0.12, 14)[0]]), 6.4, INK); f.line(ell([bx + 37, 717], 5.5, 13, 0.12, 14).concat([ell([bx + 37, 717], 5.5, 13, 0.12, 14)[0]]), 3, I.l); G.rivets(f, [[bx + 36, 703]], 4, I);
    // cushion: leather stuffed hard, its rim nailed, trodden into two hollows
    const c = [[bx - 62, 672], [bx - 60, 660], [bx - 38, 654], [bx - 14, 660], [bx + 6, 655], [bx + 26, 659], [bx + 46, 653], [bx + 61, 660], [bx + 62, 672], [bx + 34, 679], [bx, 681], [bx - 36, 679]]; form(f, c, B.LE(f, hide, { inkHeavy: 3.6 }), () => { FL([[bx - 66, 668], [bx, 674], [bx + 66, 668], [bx + 66, 690], [bx - 66, 690]], hide.d, 0.8); for (const x of [-46, -30, -6, 14, 38, 52]) fo(f, [[bx + x, 656], [bx + x + 2, 666], [bx + x - 1, 676]], 5, hide); }); G.rivets(f, G.alongLine([[bx - 58, 673], [bx - 30, 678], [bx, 680], [bx + 30, 678], [bx + 58, 673]], 11), 2.2, C.steel);
    B.rime(f, [[bx + 38, 652], [bx + 50, 651], [bx + 60, 658]], 6); B.ice(f, [[bx + 58, 684, 22, 4], [bx + 50, 746, 24, 4], [bx - 52, 746, 18, 4], [bx + 20, 750, 14, 3]]); B.mould(f, [bx - 50, 736], 10, 7, { k: 0.8 });
    // an offering: a mouse gone to fur
    { const m = [bx + 52, 650]; form(f, [[-17, 4], [-14, -5], [-4, -9], [7, -7], [15, -1], [20, 3], [12, 5], [0, 6]].map(z => add(m, z)), { fill: '#5d6450', shadow: '#2c3229', light: '#99a184', shade: 0.4, maxShade: 4, inkW: 1.5, inkHeavy: 2.6, hatch: false }, () => { for (let i = 0; i < 16; i++) { const p = add(m, [rnd(f, -16, 14), rnd(f, -8, 4)]); f.line([p, add(p, [rnd(f, -5, -2), rnd(f, -3, 1)])], 1.2, i % 2 ? '#c6cbb0' : '#262c24'); } }); f.line([add(m, [-16, 3]), add(m, [-26, 8]), add(m, [-24, 18])], 3.2, INK); f.line([add(m, [-16, 3]), add(m, [-26, 8]), add(m, [-24, 18])], 1.6, '#94817a'); f.flat(ell(add(m, [8, -7]), 3.4, 3, 0, 7), '#7e7468', { stroke: INK, sw: 1.2 }); } }

  // ================= legs: feathered thighs, scaled shanks, feet like clubs, sunk into the hide
  const skn = pal('#8f8a68', { d: '#56543f', dd: '#2a2a22', l: '#c8c39c' }), skD = pal('#6c6a52', { d: '#424233', dd: '#22231d', l: '#99967a' });
  const legs = (n, K, Fo, p, near) => { f.bone('leg_' + n); const T = W3.rib([add(K, [0, -4]), lerp(K, Fo, 0.6), add(Fo, [0, -4])], [8, 6.4, 8], 6); form(f, [...T.edge(0, 1, 1, 8), ...T.edge(1, 0, -1, 8)], B.SK(f, p, { inkHeavy: 3 }), () => { FL(T.band(0, 1, 0.1, 1.2), p.d, 0.7); for (let i = 0; i < 6; i++) f.line([T.on(0.3 + i * 0.12, 1), T.on(0.34 + i * 0.12, 0), T.on(0.3 + i * 0.12, -1)], 1.2, INK, { op: 0.55 }); });
    // toes: swollen pads, each talon driven in
    for (const [dx, dy, l, a] of [[-10, -2, 19, 2.75], [14, -4, 25, 0.3], [-4, 6, 21, 1.95], [9, 5, 24, 0.95]]) { const o = add(Fo, [dx * 0.5, dy * 0.5]), e = add(o, rot([l, 0], a * 0.62)), t = add(e, [Math.cos(a) * 4, 9]); f.flat([add(e, [-4.4, -1]), add(e, [4.6, -1]), add(t, [3, 0]), [...add(t, [Math.cos(a) * -3, 7]), 1], add(t, [-2.4, 0])], '#3b4043', { stroke: INK, sw: 1.4 }); f.line([add(e, [1.6, 3]), add(t, [0.6, 1])], 1.4, '#8d9694'); const Q = W3.rib([o, lerp(o, e, 0.3), lerp(o, e, 0.62), e], [6, 8, 5.4, 7], 5); form(f, [...Q.edge(0, 1, 1, 6), add(e, rot([5, 0], a * 0.62)), ...Q.edge(1, 0, -1, 6)], B.SK(f, p, { inkW: 1.5, inkHeavy: 2.8, cast: false }), () => { FL([add(o, [-20, 3]), add(e, [20, 4]), add(e, [20, 20]), add(o, [-20, 20])], p.d, 0.75); for (const u of [0.16, 0.34, 0.56, 0.76]) f.line([Q.on(u, 1), Q.on(u + 0.05, 0), Q.on(u, -1)], 1.1, p.dd, { op: 0.55 }); }); }
    B.blister(f, add(Fo, [-6, 1]), 3.6, p); B.blister(f, add(Fo, [9, 3]), 4.4, p); if (near) B.blister(f, add(Fo, [2, -5]), 3, p, { burst: true });
    // jess, ring, hawk-bell
    const z = add(Fo, [0, -15]); f.line([add(z, [-9, -1]), add(z, [0, 3]), add(z, [9, -1])], 7.4, INK); f.line([add(z, [-9, -1]), add(z, [0, 3]), add(z, [9, -1])], 4.4, hide.c); f.line([add(z, [-8, -2.4]), add(z, [0, 1.4]), add(z, [8, -2.4])], 1.1, hide.l); { const b = add(z, [near ? -10 : 11, 8]); f.flat(ell(b, 5.4, 5.6, 0, 11), S.c, { stroke: INK, sw: 1.6 }); f.flat([add(b, [-5, 1]), add(b, [5, 1]), add(b, [2, 5]), add(b, [-3, 5])], S.d); f.line([add(b, [-5, 1]), add(b, [0, 2.4]), add(b, [5, 1])], 1.3, INK); f.flat(ell(add(b, [1.8, -2.4]), 1.6, 1.1, 0.5, 6), S.h); } return z; };
  const zf = legs('f', KF, [332, 656], skD, false), zn = legs('n', KN, [288, 660], skn, true);
  // the jesses' tails to a swivel, the leash to the ring
  f.bone('block'); { for (const [a, b] of [[[290, 668], [318, 690]], [[334, 662], [320, 690]]]) { const l = [a, add(lerp(a, b, 0.5), [2, 9]), b]; f.line(l, 6, INK); f.line(l, 3.4, hide.c); f.line(l.map(q => add(q, [0.6, -1])), 1, hide.l, { op: 0.8 }); } const l = [[320, 690], [322, 706], [334, 726], [340, 728]]; f.line(l, 6, INK); f.line(l, 3.4, hide.l); form(f, [[313, 685], [320, 682], [327, 686], [327, 693], [320, 697], [313, 693]], { fill: S.c, shadow: S.d, light: S.l, shade: 0.42, maxShade: 3, inkW: 1.5, inkHeavy: 2.6, hatch: false }); f.line([[314, 690], [326, 689]], 1.3, INK); const e = [[340, 728], [350, 742], [344, 764], [350, 776]]; f.line(e, 5, INK); f.line(e, 2.8, hide.l); }

  // ================= the body
  f.bone('body');
  { const g = [[348, 520], [360, 548], [362, 582], [350, 616], [338, 640], [322, 646], [308, 636], [298, 648], [280, 646], [266, 624], [260, 590], [264, 554], [280, 524], [302, 508], [330, 506]];
    form(f, g, { fill: WH.c, shadow: WH.d, light: WH.l, shade: 0.12, maxShade: 9, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => FL([[250, 660], [250, 540], [288, 510], [296, 560], [290, 660]], WH.d, 0.8));
    plumage(f, g.map(p => lerp([310, 580], p, 0.93)), 10.5, 21, p => [(310 - p[0]) * 0.002 - 0.08, 1], { tone: p => 0.16 + (p[0] - 262) / 100 * 0.75, mark: 0.72 }); f.line([[348, 520], [361, 548], [363, 582], [351, 614]], 1.6, INK);
    // the trousers over the shanks, ragged
    for (const [c, d] of [[[288, 618], WH], [[324, 612], GR]]) for (let i = 0; i < 7; i++) { const x = c[0] - 16 + i * 5.4, y = c[1] - 4 + Math.abs(i - 3) * -2.4; feather(f, [x, y], [x + (i - 3) * 1.6, y + 31 - Math.abs(i - 3) * 2.4], 12, i < 2 ? GR : d, { b: 0, bars: 1 }); }
    // moult: a bald patch with the skin showing, tufts furred over
    B.mould(f, [284, 588], 12, 16, { k: 0.8 }); for (const [x, y, a] of [[296, 574, 2.4], [304, 604, 1.9]]) { const p = [x, y]; feather(f, p, add(p, rot([24, 0], a)), 10, GR, { bars: 1 }); }
    { const c0 = [346, 546]; B.bubo(f, c0, 21, 25, 0.12, pal('#96867a', { d: '#5e514d', dd: '#2f2a2b', l: '#cdbfae' }), { ra: 2.0, c: '#8c7a70', d: '#54474a', inkW: 1.8, inkHeavy: 3.4, sores: false }); for (let i = 0; i < 15; i++) { const t = 0.5 + i / 14 * 4.9, p = add(c0, [Math.cos(t) * 31, Math.sin(t) * 34]), e = add(c0, [Math.cos(t) * 13 - 1, Math.sin(t) * 13 + 5]); if (t > 4.1 && t < 5.4) feather(f, add(p, [0, -4]), add(e, [0, 6]), 13, WH, { b: 0, sw: 1.1, bars: 1 }); else feather(f, p, lerp(p, e, 0.85), 11, i % 3 ? WH : GR, { b: 0, sw: 1.1 }); } } B.ice(f, [[346, 566, 16, 3]]); }

  // ================= near wing over the flank
  wing('n', SN, EN, WN, 1, false);
  f.bone('wing_n_1'); B.rime(f, [[262, 540], [276, 524], [294, 520]], 8); f.bone('wing_n_2'); B.mould(f, [228, 574], 15, 11, { k: 0.85 });

  // ================= the head in its hood
  f.bone('head');
  { const HC = [336, 478], F = q => frame(HC, 0.06, 38)(q), h1 = p => F([p])[0], hd = pal('#6e4630', { d: '#41291e', dd: '#1d1310', l: '#98714e' });
    // neck feathers standing out from under it
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const t = (i + (r % 2) * 0.5) / 8.5, p = [304 + t * 46, 492 + r * 8 + 8 * Math.sin(t * 3.1)], c = t < 0.35 ? GR : WH; feather(f, p, add(p, [(t - 0.6) * 9, 22]), 12, c, { b: 0, bars: r === 1 ? 1 : 0, sw: 1.1 }); }
    // beak: cere, hook, the lower half dropped open, a dry tongue
    form(f, F([[0.62, 0.36], [0.96, 0.44], [1.16, 0.56], [1.2, 0.68, 1], [0.94, 0.7], [0.6, 0.62]]), { fill: '#4b5254', shadow: '#23282b', light: '#838c8a', shade: 0.4, maxShade: 4, inkW: 1.7, inkHeavy: 3, hatch: false }); f.flat(F([[0.6, 0.2], [1.1, 0.3], [1.08, 0.48], [0.62, 0.44]]), '#160d0e'); f.stroke(F([[0.62, 0.36], [0.9, 0.38], [1.08, 0.34]]), 4, '#7e4b48');
    form(f, F([[0.6, -0.3], [0.84, -0.32], [1.12, -0.24], [1.36, -0.02], [1.45, 0.26], [1.36, 0.5, 1], [1.26, 0.3], [1.1, 0.2], [1.0, 0.24, 1], [0.9, 0.22], [0.6, 0.24]]), { fill: '#565e60', shadow: '#282e31', light: '#99a29e', shade: 0.32, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { FL(F([[0.5, -0.4], [0.86, -0.36], [0.94, 0.3], [0.5, 0.3]]), '#a09a70', 0.95); f.stroke(F([[0.98, -0.18], [1.2, -0.06], [1.32, 0.16]]), 3.4, '#c2cac4', { op: 0.75 }); }); f.stroke(F([[0.8, -0.14], [0.88, -0.1], [0.86, -0.02]]), 3.4, INK); B.rime(f, F([[0.64, -0.3], [0.84, -0.34], [1.02, -0.28]]), 6); W3.icicle(f, h1([1.37, 0.44]), 13, 2.6);
    // the hood: two sides of calf to a seam over the crown, a panel swelling over the eye, tooled; cut round for the beak, laced behind
    const o = [[0.7, -0.42], [0.5, -0.76], [0.12, -0.98], [-0.36, -0.94], [-0.76, -0.62], [-0.92, -0.14], [-0.84, 0.36], [-0.62, 0.66], [-0.2, 0.76], [0.26, 0.74], [0.6, 0.58], [0.68, 0.36], [0.54, 0.14], [0.56, -0.16]];
    form(f, F(o), B.LE(f, hd, { inkHeavy: 4, maxShade: 9, inkW: 1.9 }), () => { FL(F([[-1, -0.7], [-0.4, -1], [-0.42, -0.3], [-0.3, 0.4], [-0.1, 0.9], [-1, 0.9]]), hd.d, 0.78); FL(F([[-1, -0.5], [-0.72, -0.5], [-0.62, 0.2], [-0.4, 0.8], [-1, 0.8]]), hd.dd, 0.5); FL(F([[0.0, -0.86], [0.34, -0.8], [0.52, -0.5], [0.3, -0.5], [0.04, -0.66]]), hd.l, 0.5);
      // the eye panel: a leaf-shaped side piece, let in with a seam; a knot of leaves tooled on it, gilt long gone
      const pn = [[0.56, -0.4, 1], [0.2, -0.58], [-0.3, -0.46], [-0.78, 0.0, 1], [-0.42, 0.24], [0.0, 0.42], [0.54, 0.24, 1]]; f.flat(F(pn), mix(hd.c, hd.l, 0.22)); FL(F([[0.4, 0.2], [-0.1, 0.12], [-0.5, -0.1], [-0.6, 0.4], [-0.08, 0.5], [0.36, 0.34]]), hd.d, 0.75); f.line(F([...pn, pn[0]]), 2.4, INK); f.line(F([[0.52, -0.5], [0.2, -0.67], [-0.32, -0.55], [-0.78, -0.12]]), 1.4, '#c3a77a', { dash: '3 3.4', op: 0.85 });
      for (const l of [[[-0.4, 0.02], [-0.1, -0.08], [0.36, -0.24]], [[-0.2, -0.04], [-0.16, -0.24], [0.0, -0.38]], [[0.04, -0.12], [0.1, -0.3], [0.24, -0.4]], [[-0.14, -0.06], [-0.06, 0.12], [0.08, 0.24]], [[0.1, -0.14], [0.2, 0.02], [0.3, 0.1]]]) { f.stroke(F(l), 4.6, hd.dd, { op: 0.9 }); f.line(F(l).map(q => add(q, [0.6, -1])), 1.5, '#b8965a', { op: 0.85 }); }
      f.line(F([[0.62, -0.62], [0.3, -0.84], [0.06, -0.94]]), 2, INK, { op: 0.7 }); FL(F([[-0.5, 0.42], [0.0, 0.52], [0.5, 0.42], [0.4, 0.7], [-0.4, 0.7]]), hd.dd, 0.35); });
    { const l = F([[0.7, -0.42], [0.57, -0.16], [0.55, 0.14], [0.68, 0.38], [0.6, 0.58]]); f.line(l, 7, INK); f.line(l, 4, hd.l); } { const l = F([[-0.82, 0.4], [-0.6, 0.68], [-0.2, 0.78], [0.26, 0.76], [0.58, 0.6]]); f.line(l, 7.4, INK); f.line(l, 4.2, hd.c); f.line(l.map(q => add(q, [0, -1.4])), 1.2, hd.l, { op: 0.8 }); }
    // braces drawn tight and knotted behind
    for (const [a, l] of [[2.5, 34], [2.1, 40]]) { const p = h1([-0.86, 0.3]), e = add(p, rot([l, 0], a)), m = add(lerp(p, e, 0.5), [2, 4]); f.line([p, m, e], 6, INK); f.line([p, m, e], 3.4, hd.l); } f.flat(ell(h1([-0.88, 0.28]), 5.6, 5, 0, 8), hd.c, { stroke: INK, sw: 1.8 });
    // the plume: a socket of silver wire, cock's hackles gone to mould
    { const p = h1([-0.12, -0.96]), q = v => add(p, v); for (const [dx, dy, w, k, sn] of [[-50, -8, 9, 0], [-54, -24, 10, 1], [6, -34, 8, 0, 0.8], [-48, -40, 11, 0], [-14, -56, 10, 1], [-32, -52, 12, 1]]) feather(f, q([dx * 0.06, -7]), q([dx, dy]), w, k ? pal('#c3c7ba', { d: '#7d8681', dd: '#3c4546', l: '#f1f3e8' }) : pal('#6d7871', { d: '#424c4a', dd: '#22292a', l: '#a5ae9f' }), { b: -0.16, snap: sn, sw: 1.3, split: [[0.62, 1], [0.78, -1], [0.46, -1]], bars: k ? 0 : 3 }); form(f, [q([-8, 2]), q([-5, -5]), q([-8, -10]), q([7, -11]), q([5, -5]), q([8, 2])], { fill: S.c, shadow: S.d, light: S.l, shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }); for (const y of [-2, -6]) f.line([q([-6, y]), q([0, y + 1.6]), q([6, y])], 1.1, S.dd, { op: 0.8 }); B.mould(f, q([-20, -26]), 10, 6, { k: 0.7 }); }
    B.rime(f, F([[-0.72, -0.66], [-0.46, -0.92], [-0.24, -0.98]]), 8); }
  return W3.tidy(f);
}
module.exports = { build, heroes: [{ key: 'kings_hawk', name: "The King's Hawk", tier: 'small', w: 600, h: 820, flip: true, build }] };
