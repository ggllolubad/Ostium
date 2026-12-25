// The three bows a Pursuivant can be given (data/run.json). Base, Arbalester, Inquisitor, Pyrewarden: near fist on the stock's wrist, far one under the fore-end.
// Prod and string are drawn three times (loose, half, drawn), the bolt and the strap he spans with by themselves: the game shows what fits the moment (BoneRig.showing).
// Shapes as in tools/art/items3d/callings.py.
'use strict';
const K = require('./kit_held');
const { E, INK, at, wire, clip, RUST, small, curve, tube } = K, { add, sub, mul, lerp, rot, mix, ell } = E;
const FS = 0.847 * 96 * 1.055, A = -26 * Math.PI / 180, WN = [360.46, 467.8], cb = [Math.cos(A), Math.sin(A)];
const TF = at(add(WN, mul(cb, -0.8 * FS)), A), TL = 3.4 * FS, NUT = 2.65 * FS;   // along the stock from its butt, v+ is down
const PR = TF(TL, 0), SIDE = { near: [-93, 18], far: [90, -3] };
const STATES = ['drawn', 'half', 'loose'], PARTS = ['far_drawn', 'far_half', 'far_loose', 'loop_far', 'stock', 'bolt', 'strap_loose', 'strap_half', 'near_drawn', 'near_half', 'near_loose'];
const fig = (seed, hang) => { const f = K.figure(seed, PARTS, WN); return hang ? f.joint('held_hang', hang, 'stock') : f; };
const S = (side, [b, q]) => add(add(PR, mul(cb, -b)), mul(SIDE[side], q));   // a point of the prod: b behind its middle, q of its half span out to a side
const MID = { drawn: TF(NUT - 2, -9), half: TF(TL - 44, -10), loose: TF(TL - 19, -10) };
const poly = (Q, l) => l.map(q => q[2] ? [...Q(q[0], q[1]), 1] : Q(q[0], q[1]));
function cord(f, a, b, w = 4.2, col = '#e2d6b4') {
  const u = E.norm(sub(b, a)), n = [-u[1], u[0]], L = E.len(sub(b, a)), s = n[1] > 0 ? -1 : 1; f.line([a, b], w + 2.4, INK, { straight: true }); f.line([a, b], w, col, { straight: true });
  for (let x = 3; x < L - 2; x += 4) { const q = add(a, mul(u, x)); f.line([add(q, mul(n, -w * 0.46)), add(add(q, mul(n, w * 0.46)), mul(u, 2))], 1, mix(col, '#4a3418', 0.55), { op: 0.85, straight: true }); }
  f.line([add(a, mul(n, s * w * 0.28)), add(b, mul(n, s * w * 0.28))], 1, '#fff8e2', { op: 0.7, straight: true });
}
// one arm of the prod: its broad face to us, its under edge dark. tw: widths from the middle out; paint(X, C, up, tw) lays on what is its own
function limb(f, side, C, tw, col, o = {}) {
  const N = 28, c = curve(C.map(p => S(side, p)), N), up = E.norm(add([0, -1], mul(cb, 0.35))), W = i => { const x = i / N * (tw.length - 1), j = Math.min(tw.length - 2, Math.floor(x)); return tw[j] + (tw[j + 1] - tw[j]) * (x - j); };
  const X = (t, v) => { const i = Math.min(N, Math.max(0, t * N)), j = Math.min(N - 1, Math.floor(i)); return add(lerp(c[j], c[j + 1], i - j), mul(up, v * W(i) / 2)); };
  const ts = Array.from({ length: 15 }, (_, i) => i / 14), pg = [...ts.map(t => X(t, 1)).map((p, i) => i === 14 ? [...p, 1] : p), ...ts.slice().reverse().map((t, i) => i === 0 ? [...X(t, -1), 1] : X(t, -1))];
  f.part(pg, { fill: col, shade: 0.08, hatch: false, k: 0.6, inkW: 1.6, inkHeavy: 2.6, cast: false, tex: o.tex ? o.tex + f.o.seed : undefined, texOp: 0.35 });
  clip(f, pg, () => {
    if (o.paint) o.paint(X);
    f.flat([...ts.map(t => X(t, -0.3)), ...ts.slice().reverse().map(t => X(t, -1.2))], mix(col, '#17131a', 0.62), { op: 0.8 }); f.line(ts.map(t => X(t, -0.3)), 1.2, INK, { op: 0.75 });
    f.line(ts.slice(0, 13).map(t => X(t, 0.68)), 2, mix(col, '#fff3d8', 0.6), { op: 0.85 });
  }, 0.6);
  f.raw(`<path d="${E.smooth(pg, true, 0.6)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
  return X;
}
const wrapAt = (f, X, t, w, col, dt = 0.012) => { const a = X(t, 1.12), m = X(t + dt, 0), b = X(t, -1.12); f.line([a, m, b], w + 1.8, INK); f.line([a, m, b], w, col); f.line([lerp(a, m, 0.25), lerp(a, m, 0.8)], w * 0.4, mix(col, '#fff3d8', 0.5), { op: 0.8 }); };
function stock(f, pg, col, tex, o = {}) {
  f.part(poly(TF, pg), { fill: col, tex: tex + f.o.seed, texOp: o.texOp ?? 0.35, shade: 0.36, hatch: false, inkW: 1.7, inkHeavy: 3.4, k: 0.6, cast: false });
}
const nut = (f, col) => { f.part(ell(TF(NUT, -6), 8.4, 6.4, A, 12), { fill: col, shade: 0.4, ...small, hatch: false }); f.line([TF(NUT - 1, -12), TF(NUT, -7)], 1.6, INK, { op: 0.8 }); f.rivet(TF(NUT, -4.4), 1.5, '#6a5a44'); };
const trigger = (f, col = '#2f3236') => { const l = [[NUT - 6, 14], [NUT - 58, 21], [NUT - 108, 27]].map(q => TF(...q)); f.line(l, 6, INK); f.line(l, 4, col); f.line(l.map(q => add(q, [-0.6, -1])), 1.1, '#aeb4ba', { op: 0.6 }); };
function loop(f, w, col, o = {}) {   // the foot's loop before the nose, in two halves: his shoe goes between them when he spans the bow
  const half = l => { const t = tube(l.map(q => TF(...q)), [w, w], 30), n = o.rope ? 2 : 0;
    f.part(t.pg, { fill: col, shade: 0.42, k: 0.4, hatch: false, inkW: 1.5, inkHeavy: 2.6, cast: false }); if (n) for (let i = 1; i < 29; i += 2) f.line([t.L[i], t.R[Math.min(30, i + 2)]], 1.2, '#5c4826', { op: 0.85 }); f.line(t.C.slice(3, 28).map(z => add(z, [-0.5, -w * 0.22])), w * 0.26, mix(col, '#fff3d8', 0.6), { op: 0.8 }); };
  f.bone('loop_far'); half([[TL + 58, 11], [TL + 61, 2], [TL + 54, -9], [TL + 30, -12], [TL + 4, -6]]);
  f.bone('stock'); half([[TL + 2, 9], [TL + 26, 21], [TL + 50, 19], [TL + 60, 8], [TL + 61, 0]]);
}
const slot = (f, u, v, col, s = 8.5) => { const q = [[-s, -s * 0.8], [s, -s * 0.8], [s, s * 0.8], [-s, s * 0.8]].map(([x, y]) => [...TF(u + x, v + y), 1]); f.part(q, { fill: col, shade: 0.4, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false, k: 0.2 }); { const i = q.map(p => [...lerp([p[0], p[1]], TF(u, v), 0.34), 1]); f.flat(i, '#949ba4', { stroke: INK, sw: 1, k: 0.1 }); f.flat([i[1], i[2], i[3]], '#6a717b', { k: 0.1 }); f.line([lerp(i[0], i[2], 0.2), lerp(i[0], i[2], 0.5)], 1.8, '#ffffff', { op: 0.95 }); } f.line([lerp([q[0][0], q[0][1]], TF(u, v), 0.14), lerp([q[1][0], q[1][1]], TF(u, v), 0.14)], 1.3, mix(col, '#fff', 0.6), { op: 0.85 }); };
function bolt(f, wood, head, vane, L = 100) {
  f.bone('bolt'); const e = NUT + L; f.line([TF(NUT + 2, -12.5), TF(e, -12.5)], 7, INK, { straight: true }); f.line([TF(NUT + 2, -12.5), TF(e, -12.5)], 4.8, wood, { straight: true }); f.line([TF(NUT + 5, -14), TF(e, -14)], 1.2, mix(wood, '#ffe8c0', 0.5), { op: 0.85, straight: true });
  f.part(poly(TF, [[e - 3, -16.5, 1], [e + 3, -16, 1], [e + 5, -20, 1], [e + 24, -12.5, 1], [e + 5, -5, 1], [e + 3, -9, 1], [e - 3, -8.5, 1]]), { fill: head, shade: 0.05, hatch: false, inkW: 1.4, inkHeavy: 2.2, cast: false, k: 0.2 }); f.flat(poly(TF, [[e + 5, -5.6], [e + 22, -12.5], [e + 3, -12.5]]), mix(head, '#20242a', 0.5), { k: 0.2, op: 0.85 }); f.line([TF(e + 6, -17.5), TF(e + 19, -13.2)], 1.4, '#ffffff', { op: 0.9 });
  f.part(poly(TF, [[NUT + 6, -13.5], [NUT + 14, -20.5, 1], [NUT + 31, -20, 1], [NUT + 35, -13.5]]), { fill: vane, shade: 0.3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false, k: 0.4 }); f.part(poly(TF, [[NUT + 6, -11.5], [NUT + 13, -6, 1], [NUT + 30, -6.5, 1], [NUT + 35, -11.5]]), { fill: mix(vane, '#000', 0.25), shade: 0.3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false, k: 0.4 });
}
// what he spans with: a strap from his belt, two iron hooks on the string. He bends to hook it, and stands up
function straps(f) {
  for (const [s, x] of [['loose', TL - 19], ['half', TL - 44]]) {
    f.bone('strap_' + s); const t = tube([TF(4, -13), TF(70, -15), TF(x - 34, -14)], [9.5, 8.5], 20); f.part(t.pg, { fill: '#6e4a2e', shade: 0.4, ...small, k: 0.4, hatch: false }); f.line(t.C.map(p => add(p, [-0.6, -2.4])), 1.2, '#c09468', { op: 0.7 }); for (let i = 2; i < 19; i += 2) f.line([add(t.C[i], [0, 2]), add(t.C[i + 1], [0, 2])], 1, '#d8b98a', { op: 0.6 });
    for (const v of [-5.5, 2.5]) { const l = [[x - 36, -14], [x - 18, -14 + v], [x + 2, -14 + v], [x + 5, -9 + v], [x - 1, -6 + v]].map(q => TF(...q)); wire(f, l, 3.6, '#777d84'); } f.part(poly(TF, [[x - 42, -20], [x - 30, -20], [x - 30, -8], [x - 42, -8]]), { fill: '#5a5f66', shade: 0.4, ...small, hatch: false, k: 0.3 });
  }
}
// hemp, sinew or leather over the prod's middle and the nose of the stock
const bridle = (f, col, o = {}) => { const n = o.n || 6; for (let i = 0; i < n; i++) { const x = -11 + i * 23 / (n - 1), a = add(PR, [x - 2.5, -13.5]), b = add(PR, [x + 2, 14.5]), m = add(lerp(a, b, 0.5), [1.4, 0]); f.line([a, m, b], 5.6, INK); f.line([a, m, b], 3.8, i % 2 ? col : mix(col, '#000', 0.1)); f.line([lerp(a, b, 0.08), lerp(a, b, 0.36)], 1.2, mix(col, '#fff3d8', 0.6), { op: 0.8 }); } };
const strings = (f, side, s, tip, w, col) => { const m = s === 'drawn' ? MID.drawn : MID[s]; cord(f, S(side, tip), side === 'near' ? add(m, mul(SIDE.near, 0.03)) : m, side === 'near' ? w : w * 0.82, side === 'near' ? col : mix(col, '#2a1f1a', 0.14)); };
const tip = (f, side, p, w) => { const c = S(side, p), l = [add(c, [-2, -w / 2 - 1]), add(c, [2, 0]), add(c, [-1, w / 2 + 1])]; f.line(l, 5, INK); f.line(l, 3, '#eee3c4'); };

// ------------------------------------------------------------------ WORM-EATEN ARBALEST: a yew prod on a stock the worm has had, held together by rope and one rusty band
function arbalest() {
  const f = fig(8201), w = '#aa9c82', yew = '#a87c44';
  const C = { drawn: [[0, 0], [4, 0.28], [14, 0.60], [28, 0.86], [38, 1.0]], half: [[0, 0], [3, 0.29], [10, 0.62], [21, 0.89], [28, 1.03]], loose: [[0, 0], [2, 0.29], [7, 0.63], [14, 0.91], [19, 1.06]] };
  const paint = X => { f.flat([...[0, .2, .4, .6, .8, 1].map(t => X(t, 1.2)), ...[1, .8, .6, .4, .2, 0].map((t, i) => X(t, 0.42 + (i % 2) * 0.08))], '#dcc290', { op: 0.95 }); for (const [a, v] of [[.12, .1], [.34, -.05], [.5, .2], [.62, 0]]) f.line([X(a, v), X(a + .16, v + .06), X(a + .26, v - .04)], 1, INK, { op: 0.6 }); };
  for (const s of STATES) {
    f.bone('far_' + s); strings(f, 'far', s, C[s][4], 4.6, '#dccfa6'); limb(f, 'far', C[s], [15, 14, 12, 10, 7.5], yew, { tex: 'wood', paint }); tip(f, 'far', C[s][4], 8);
    f.bone('near_' + s); limb(f, 'near', C[s], [19, 21, 20, 17, 12], yew, { tex: 'wood', paint }); tip(f, 'near', C[s][4], 13); strings(f, 'near', s, C[s][4], 4.8, '#e2d6b4');
    bridle(f, '#ab925c', { n: 5 }); for (const d of [0, 7]) { const l = [add(PR, [-15 + d, -12]), add(PR, [-1 + d, 1]), add(PR, [13 + d, 13])]; f.line(l, 6, INK); f.line(l, 4, '#c2aa74'); for (let i = 0; i < 7; i++) { const q = lerp(l[0], l[2], 0.08 + i * 0.14); f.line([add(q, [1.6, -2]), add(q, [-0.6, 2])], 1, '#5c4826', { op: 0.9 }); } }   // rope, crossed over
  }
  f.bone('stock');
  loop(f, 8.5, '#a68c56', { rope: 1 }); trigger(f, '#4a3c30');
  stock(f, [[-8, -10], [TL * 0.3, -11], [TL + 8, -9], [TL + 9, 14], [TL * 0.62, 17], [TL * 0.36, 24], [60, 30], [-7, 33, 1], [-10, 20, 1], [-5, 14, 1], [-9, 8, 1]], w, 'wood', { texOp: 0.55 });
  f.line([TF(2, -8.5), TF(TL + 4, -7)], 2, '#cfc3a6', { op: 0.75 }); f.line([TF(4, 27), TF(TL * 0.4, 18), TF(TL, 11)], 2.4, '#4e4334', { op: 0.6 });
  for (const l of [[[14, 0], [80, 1], [150, -1]], [[120, 9], [190, 7], [280, 4]], [[180, 0], [240, -2], [286, -1]], [[90, 20], [130, 15]]]) f.line(l.map(q => TF(...q)), 1.1, '#4e4334', { op: 0.75 });
  f.flat(poly(TF, [[-10, 13], [8, 9], [26, 10], [50, 6, 1], [26, 13], [8, 15], [-8, 18]]), '#1d1511', { k: 0.5 }); f.line([TF(4, 8), TF(26, 8.6), TF(46, 5.4)], 1.2, '#cfc3a6', { op: 0.7 });   // the split
  { let n = 0, k = 0; const H = []; while (n < 46 && k++ < 900) { const u = 2 + f.r() * (TL - 6), v = -6 + f.r() * (u < 90 ? 32 : 19), r = 1.1 + f.r() * 1.5; if ((u > 96 && u < 172) || Math.abs(u - NUT) < 13 || H.some(q => Math.hypot(q[0] - u, q[1] - v) < 7)) continue; H.push([u, v]); n++; const c = TF(u, v); f.flat(ell(c, r, r * 0.9, 0, 8), '#1d1511'); if (r > 1.6) f.line([add(c, [-r, r * 0.6]), add(c, [0, r + 0.5]), add(c, [r, r * 0.5])], 0.8, '#d8ccb0', { op: 0.8 }); } }   // where the worm came out
  f.part(poly(TF, [[146, -13, 1], [166, -13, 1], [166, 23, 1], [146, 26, 1]]), { fill: '#6d6a6a', shade: 0.42, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false, k: 0.2 }); K.stain(f, poly(TF, [[146, -13], [166, -13], [166, 23], [146, 26]]), TF(156, 6), 17, 13, RUST, 0.2, 0.8); f.line([TF(148.5, -11), TF(148.5, 23)], 1.5, '#b9b4ae', { op: 0.7 });
  for (let i = 0; i < 4; i++) { const u = 104 + i * 9, l = [TF(u + 2, -14), TF(u + 4, 6), TF(u, 29)]; f.line(l, 9.4, INK); f.line(l, 7, i % 2 ? '#a68c56' : '#957c4a'); for (let j = 0; j < 7; j++) { const c = lerp(l[0], l[2], 0.06 + j * 0.145), d = rot([2.6, 3], A); f.line([sub(c, d), add(c, d)], 1.2, '#5c4826', { op: 0.85 }); } f.line([lerp(l[0], l[2], 0.03), lerp(l[0], l[2], 0.3)], 1.8, '#dcc890', { op: 0.75 }); }
  { const e = [TF(133, 27), TF(139, 38), TF(133, 47)]; f.line(e, 6, INK); f.line(e, 4, '#a68c56'); }
  nut(f, '#c6b48e');
  bolt(f, '#7a5c3c', '#8d9096', '#c9bfa6'); straps(f);
  return f;
}

// ------------------------------------------------------------------ HORN BOW: a short thick prod of horn bent forward again at its ends, sinew bound, birch bark over it; bone let into pearwood
function hornBow() {
  const was = SIDE.far; SIDE.far = [90, -15];   // its far arm shows through the stirrup
  const f = fig(8202), w = '#8a4f2a', horn = '#8a6128', BO = '#d8caa4';
  const C = { drawn: [[0, 0], [5, 0.24], [18, 0.52], [36, 0.76], [42, 0.90], [30, 1.02], [12, 1.07]], half: [[0, 0], [4, 0.25], [13, 0.54], [26, 0.79], [30, 0.93], [18, 1.05], [1, 1.09]], loose: [[0, 0], [2, 0.25], [8, 0.56], [17, 0.82], [19, 0.96], [6, 1.08], [-10, 1.11]] };
  const T0 = 0.20, T1 = 0.60;
  const arm = (side, s) => {
    const X = limb(f, side, C[s], side === 'near' ? [19, 23, 23, 20, 16, 12, 10] : [17, 18, 17, 15, 12.5, 10, 8.5], horn, { tex: 'mottle', paint: X => {
      f.flat([...[.6, .7, .8, .9, 1].map(t => X(t, 0.7)), ...[1, .9, .8, .7, .6].map(t => X(t, 0.1))], '#d29a48', { op: 0.55 });
      const ts = [T0, .3, .4, .5, T1]; f.flat([...ts.map(t => X(t, 1.3)), ...ts.slice().reverse().map(t => X(t, -1.3))], '#d2c6a8', { k: 0.2 }); for (let i = 0; i < 9; i++) { const t = T0 + .02 + f.r() * .34, v = -0.2 + f.r() * 0.9; f.line([X(t, v), X(t + .03, v)], 1.3, '#6d5c44', { op: 0.8 }); }   // birch bark and its dashes
    } });
    for (const t of [.29, .41, .53]) { const h = side === 'near' ? .042 : .046; f.flat([X(t - h, .15), X(t, .86), X(t + h, .15), X(t, -.45)].map(p => [...p, 1]), '#8a2c1c', { stroke: INK, sw: 1 }); }   // the painted diamonds
    for (const t of [T0 - .03, T0, T1, T1 + .03, T1 + .06]) wrapAt(f, X, t, side === 'near' ? 3.4 : 2.8, '#bda878'); const e = X(1, 0); f.part(ell(e, side === 'near' ? 5.6 : 4.4, side === 'near' ? 6.2 : 4.8, 0, 10), { fill: BO, shade: 0.4, ...small, hatch: false }); tip(f, side, C[s][5], side === 'near' ? 12 : 9);
  };
  for (const s of STATES) {
    f.bone('far_' + s); strings(f, 'far', s, C[s][5], 4.4, '#dccfa6'); arm('far', s);
    f.bone('near_' + s); arm('near', s); strings(f, 'near', s, C[s][5], 4.6, '#e6dab6');
    for (const l of [[[-14, -14], [13, 14]], [[12, -14], [-13, 14]], [[-16, -12], [-15, 13]], [[14, -13], [15, 13]]]) { const p = l.map(q => add(PR, q)), m = add(lerp(p[0], p[1], 0.5), [1, 0]), c = [p[0], m, p[1]]; f.line(c, 7, INK); f.line(c, 4.8, '#7c3222'); f.line([lerp(p[0], p[1], 0.1), lerp(p[0], p[1], 0.42)], 1.4, '#c8765a', { op: 0.85 }); }   // red leather, laced crosswise
  }
  f.bone('stock');
  loop(f, 5.6, '#6a6f76'); trigger(f);
  stock(f, [[-2, -6], [40, -9], [TL * 0.36, -11], [TL + 8, -9], [TL + 9, 12], [TL * 0.62, 14], [TL * 0.36, 20], [66, 23], [30, 22], [-2, 21]], w, 'wood', { texOp: 0.4 });
  f.line([TF(6, -5), TF(48, -7.4), TF(110, -9), TF(TL + 4, -7)], 2, '#cf9360', { op: 0.75 }); for (const l of [[[20, 6], [120, 7], [200, 3]], [[90, 14], [160, 10], [280, 7]]]) f.line(l.map(q => TF(...q)), 1.1, '#4a2614', { op: 0.75 });
  f.part(poly(TF, [[-11, -7, 1], [1, -7.5, 1], [1, 22.5, 1], [-11, 21, 1]]), { fill: BO, shade: 0.4, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false, k: 0.2 }); f.line([TF(-8, -4), TF(-8, 16)], 1.8, '#f4ecd4', { op: 0.8 });
  const inlay = l => { f.flat(poly(TF, l), INK, { k: 0.1 }); const c = l.reduce((a, q) => [a[0] + q[0] / l.length, a[1] + q[1] / l.length], [0, 0]); f.flat(poly(TF, l.map(q => [c[0] + (q[0] - c[0]) * 0.94, c[1] + (q[1] - c[1]) * 0.66])), BO, { k: 0.1 }); };
  inlay([[92, -3.4, 1], [134, -3.8, 1], [134, 0.2, 1], [92, 0.6, 1]]); inlay([[92, 9.4, 1], [134, 7.6, 1], [134, 11.6, 1], [92, 13.4, 1]]); inlay([[168, -4, 1], [212, -4.2, 1], [212, -0.4, 1], [168, 0, 1]]);
  for (const u of [102, 118]) inlay([[u - 6, 5, 1], [u, 1.6, 1], [u + 6, 5, 1], [u, 8.4, 1]]); for (const u of [12, 28]) inlay([[u - 7, 7, 1], [u, 2, 1], [u + 7, 7, 1], [u, 12, 1]]);
  slot(f, 151, 3, '#a8843e', 11);
  nut(f, BO); bolt(f, '#8a6844', '#a3a8ae', '#d8caa4'); straps(f);
  SIDE.far = was;
  return f;
}

// ------------------------------------------------------------------ WITCH-FINDER'S BOW: ebony let with silver, a blue-black prod, a silver bell at each end, a writ sealed to the butt, a silver-headed quarrel
function witchBow() {
  const WR = TF(24, 15), f = fig(8203, WR), eb = '#352d38', SI = '#b9bfc5', bl = '#434c68';
  const C = { drawn: [[0, 0], [4, 0.29], [15, 0.61], [30, 0.88], [40, 1.03]], half: [[0, 0], [3, 0.30], [11, 0.63], [22, 0.91], [29, 1.07]], loose: [[0, 0], [2, 0.30], [8, 0.65], [15, 0.93], [20, 1.10]] };
  const arm = (side, s) => {
    const n = side === 'near', X = limb(f, side, C[s], n ? [21, 24, 23, 19, 13] : [16, 15, 13, 10.5, 8], bl, { paint: X => f.line([X(.1, .3), X(.5, .34), X(.9, .3)], 3, '#6c789a', { op: 0.55 }) });
    for (const t of [.36, .62]) { const c = X(t, .3), r = n ? 6.4 : 4.6, l = Array.from({ length: 9 }, (_, i) => { const a = 0.9 + i * 0.56; return add(c, [Math.cos(a) * r, Math.sin(a) * r * 0.9]); }); f.line(l, 4.4, INK); f.line(l, 2.6, '#dfe4e8'); }   // the waning moon of the office, stamped twice
    const e = X(1, 0), k = n ? 1 : 0.8; f.part(ell(e, 5.6 * k, 6 * k, 0, 10), { fill: SI, shade: 0.4, ...small, hatch: false });
    const b = add(e, [n ? -3 : 3, 9 * k]), P = (x, y) => add(b, rot([x * k, y * k], n ? 0.14 : -0.14)); f.line([e, P(0, 1)], 4, INK); f.line([e, P(0, 1)], 2, SI);
    f.part([P(-3, 0), P(3, 0), P(7, 6), P(8, 14), P(12, 21), P(0, 23.5), P(-12, 21), P(-8, 14), P(-7, 6)], { fill: SI, shade: 0.42, k: 0.7, hatch: false, inkW: 1.5, inkHeavy: 2.6, cast: false }); f.line([P(-10, 19.6), P(0, 21.4), P(10, 19.6)], 1.2, INK, { op: 0.75 }); f.line([P(-3.4, 4), P(-4.6, 12), P(-6.6, 17)], 2, '#f6f8f9', { op: 0.9 }); f.part(ell(P(0, 24.5), 3 * k, 2.8 * k, 0, 8), { fill: '#4b5058', shade: 0.4, ...small, hatch: false });
    tip(f, side, C[s][4], n ? 13 : 9);
  };
  for (const s of STATES) {
    f.bone('far_' + s); strings(f, 'far', s, C[s][4], 4, '#cfc8b0'); arm('far', s);
    f.bone('near_' + s); arm('near', s); strings(f, 'near', s, C[s][4], 4.2, '#dcd5bd');
    for (const x of [-13, 13]) { const q = [[x - 4.5, -15], [x + 3.5, -15], [x + 5, 15], [x - 3, 15]].map(p => [...add(PR, p), 1]); f.part(q, { fill: SI, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false, k: 0.2 }); f.line([add(PR, [x - 2.4, -12.5]), add(PR, [x - 1.2, 11])], 1.4, '#f6f8f9', { op: 0.85 }); } for (const l of [[[-9, -12], [9, 12]], [[9, -12], [-9, 12]]]) { const p = l.map(q => add(PR, q)); f.line(p, 5.4, INK); f.line(p, 3.4, '#8e8468'); }
  }
  f.bone('stock');
  loop(f, 6.4, '#a7adb4'); trigger(f, '#7d848b');
  stock(f, [[-4, -10], [30, -9], [TL * 0.36, -11], [TL + 8, -9], [TL + 9, 12], [TL * 0.62, 14], [TL * 0.36, 20], [66, 24], [30, 27], [-4, 29]], eb, 'wood', { texOp: 0.18 });
  f.line([TF(4, -7.6), TF(60, -7.4), TF(TL + 4, -7)], 1.8, '#8d8296', { op: 0.8 });
  const sl = l => { f.line(l.map(q => TF(...q)), 1.8, '#cdd3d8', { op: 0.95 }); }; sl([[8, 23], [36, 21], [70, 18], [112, 13], [196, 6], [270, 5]]); sl([[90, -3], [270, -3.5]]); sl([[8, -2], [48, -3]]);
  { const c = [22, 10], q = [[0, -9], [2.6, -2.6], [9, 0], [2.6, 2.6], [0, 9], [-2.6, 2.6], [-9, 0], [-2.6, -2.6]]; f.flat(q.map(p => [...TF(c[0] + p[0] * 1.25, c[1] + p[1] * 1.2), 1]), '#cdd3d8', { stroke: INK, sw: 0.8 }); }
  f.part(poly(TF, [[-13, -10.5, 1], [-1, -10, 1], [-1, 29.5, 1], [-13, 30.5, 1]]), { fill: SI, shade: 0.42, inkW: 1.6, inkHeavy: 2.8, cast: false, hatch: false, k: 0.2 }); f.line([TF(-9.5, -7), TF(-9.5, 24)], 2, '#f6f8f9', { op: 0.85 });
  slot(f, 118, 3.4, '#6f767e', 10.5); slot(f, 160, 1.4, '#6f767e', 10.5);
  nut(f, '#c3c9cf'); bolt(f, '#6d5136', '#dfe4e8', '#8c1d18', 102); straps(f);
  // the writ, hanging by its seal
  f.bone('held_hang');
  const W = (x, y) => add(WR, [x, y]), pp = [W(-9, -2), W(9, -3), W(10, 16), W(8, 34), [...W(11, 52), 1], W(3, 49.5), W(-4, 53), [...W(-11, 50), 1], W(-9, 32), W(-10.5, 14)];
  f.part(pp, { fill: '#d2c49c', shade: 0.34, tex: 'weave8203', texOp: 0.2, k: 0.6, hatch: false, inkW: 1.4, inkHeavy: 2.4, cast: false }); clip(f, pp, () => { f.flat([W(-12, 24), W(11, 21), W(11, 26), W(-12, 30)], '#8f7f5a', { op: 0.5 }); f.line([W(-7, 4), W(-8, 20), W(-6.5, 34)], 2, '#f2e8c8', { op: 0.7 }); });
  for (const [y, a, b] of [[14, -6, 6], [19, -6, 7], [33, -6, 5], [38, -6, 6], [43, -7, 2]]) f.line([W(a, y), W((a + b) / 2, y - 0.8), W(b, y + 0.4)], 1.3, '#3a2c20', { op: 0.85 });
  f.part(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, r = 9.2 + Math.sin(i * 2.7) * 1.3; return W(Math.cos(a) * r, 2 + Math.sin(a) * r); }), { fill: '#a01f1a', shade: 0.42, inkW: 1.5, inkHeavy: 2.4, cast: false, hatch: false }); f.line(ell(W(0, 2), 5, 5, 0, 12), 1.2, '#5e0f0c', { op: 0.9 }); f.line([W(-5.6, -2.4), W(-2, -5), W(2, -5.4)], 1.7, '#ee8a76', { op: 0.9 }); f.line([W(0, -1), W(0, 5)], 1.4, '#5e0f0c'); f.line([W(-2.4, 1), W(2.4, 1)], 1.4, '#5e0f0c');
  return f;
}

const put = (b, hang, foot) => { const n = String(b), q = b + 2, o = { stock: { as: `${n}_crossbow` }, near_drawn: { as: `${q}_crossbow`, when: 'drawn' } };
  for (const s of STATES) { o['far_' + s] = { bone: 'crossbow', z: b - 0.3, when: s }; if (s !== 'drawn') o['near_' + s] = { bone: 'crossbow', z: q, when: s }; }
  o.bolt = { bone: 'crossbow', z: b + 0.2, when: 'bolt' }; for (const s of ['loose', 'half']) o['strap_' + s] = { bone: 'crossbow', z: q + 0.2, when: 'strap_' + s };
  o.loop_far = { bone: 'crossbow', z: foot - 0.4 };   // behind his forward shoe
  if (hang) o.held_hang = { bone: 'crossbow', z: b + 0.1, hang: 'hang' };
  return o; };
const all = hang => ({ pursuivant: put(18, hang, 7), pursuivant__arbalester: put(18, hang, 7), pursuivant__inquisitor: put(16, hang, 6), pursuivant__pyrewarden: put(20, hang, 7) });
module.exports = {
  heroes: [{ key: 'w_worm_eaten_arbalest', name: 'Worm-Eaten Arbalest', build: arbalest }, { key: 'w_horn_bow', name: 'Horn Bow', build: hornBow }, { key: 'w_witch_finders_bow', name: "Witch-Finder's Bow", build: witchBow }],
  held: { w_worm_eaten_arbalest: all(), w_horn_bow: all(), w_witch_finders_bow: all(1) },
  swap: Object.fromEntries(['w_worm_eaten_arbalest', 'w_horn_bow', 'w_witch_finders_bow'].map(w => [w, { span: 'span_stirrup' }])),   // he spans it with a foot in the stirrup
  // what each clip does with the string: shot = it goes at the clip's impact (and is spanned at its start if it was loose), span = he spans it
  bow: { shoot: 'shot', heavy_shot: 'shot', span: 'span', span_stirrup: 'span' },
};
