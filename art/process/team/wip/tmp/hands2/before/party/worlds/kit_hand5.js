// Mended hands (2026-12-23, after the check of every hand: notes/hands.md, causes 2, 3 and 4). New functions; the old ones in kit_flesh3, kit_flesh_dA, kit_motionB and
// kit_gardenB stay as they are for the figures whose hands are good.
//   re     puts a mended hand in the old one's place and leaves the rest of the figure as it was, to the dot: the old call still runs, unseen, so every random number after it is the same
//   close  a hand shut on a bar (kit_foe2's grip, the best in the game): the back of the hand never leaves the knuckles, the thumb has a ball and lies over the bar, the wrist grows out of the
//          forearm. It works the thumb's side out itself from which hand it is, so it cannot be mirrored: side 'n' near (the right hand of a figure drawn facing right), 'f' far
//   hand   kit_flesh3's open hand with a thumb that grows out of the ball of the hand (no ink across its root) and round finger roots
'use strict';
const D = require('./kit_flesh3');
const F2 = require('./kit_foe2');
const W3 = require('./kit_foe3');
const { E, INK, flesh, plane, tube, clip } = D;
const { add, sub, mul, lerp, rot, mix, ell, norm, rng } = E;

function re(f, old, now) {
  const n0 = f.out.length, d0 = f.defs.length, m0 = f.marks.map(m => ({ ...m }));
  old(); f.out.length = n0; f.defs.length = d0; f.marks = m0;
  const r = f.r, id = f.n; f.r = rng(((f.o.seed || 7) * 31 + n0) >>> 0); f.n = id + 500000;
  const v = now(); f.r = r; f.n = id; return v;
}
// ids drawn inside re() must not meet each other: each call starts where the last one ended
const base = new WeakMap();
const re2 = (f, old, now) => re(f, old, () => { f.n += base.get(f) || 0; const a = f.n, v = now(); base.set(f, (base.get(f) || 0) + f.n - a); return v; });

// C the middle of the grip, ax the bar's angle (either way), W the wrist, s the breadth of the four fingers (as in fist()), p colours {c, d, dd, l}
// o: side 'n' | 'f', view 'back' | 'palm', part 'behind' | 'over' (palm view, when the bar is drawn between), wrist half width, nail colour or false, thumb false, ts +1/-1 (overrules side), len: how far the fingers reach over
function close(f, C, ax, W, s, p, o = {}) {
  // a wrist too near the bar has no room for a palm: with the elbow known (o.E) the root of the hand goes back up the forearm until it has (0.85 of the fist's breadth)
  if (o.E) { const d = norm(sub(o.E, W)), W0 = W; for (let i = 0; i < 40 && E.len(sub(C, W)) < s * (o.reach ?? 0.85); i++) W = add(W0, mul(d, i * s * 0.03)); }
  const back = o.E ? mul(norm(sub(o.E, W)), s * (o.root ?? 0.22)) : [0, 0];   // the root of the hand lies this far up the forearm and fades into it
  let v = [-Math.sin(ax), Math.cos(ax)]; const fw = sub(C, W); if ((o.v ? v[0] * o.v[0] + v[1] * o.v[1] : v[0] * fw[0] + v[1] * fw[1]) < 0) v = mul(v, -1);
  // a bar may lie slantwise in the hand: when the forearm comes in along it the fist turns with the arm, up to o.tilt (40 degrees)
  { const a = Math.atan2(v[0] * fw[1] - v[1] * fw[0], v[0] * fw[0] + v[1] * fw[1]), m = o.tilt ?? 0.7, t = Math.sign(a) * Math.min(m, Math.max(0, Math.abs(a) - (o.free ?? 0.3))); if (process.env.H5) console.error(`close ${o.side} ${o.view || 'back'} s ${s}: wrist ${(E.len(fw) / s).toFixed(2)} s away, ${(a * 57.3).toFixed(0)} deg off square, turned ${(t * 57.3).toFixed(0)}`); v = rot(v, t); ax += t; }
  const palm = o.view === 'palm', want = (o.side === 'f') === palm ? -1 : 1;   // the way the thumb lies from the fingers' way: a right hand's back has it on the left
  let u = [Math.cos(ax), Math.sin(ax)]; if (o.ts) u = mul(u, o.ts); else if ((v[0] * u[1] - v[1] * u[0]) * want < 0) u = mul(u, -1);
  const P = (a, b) => add(C, add(mul(v, a * s), mul(u, b * s))), wd = o.wrist ?? s * 0.3, wn = norm(sub(P(-0.2, 0), W)), wp = [-wn[1], wn[0]], sg = wp[0] * u[0] + wp[1] * u[1] > 0 ? 1 : -1, WA = add(add(W, mul(wp, sg * wd)), back), WB = add(add(W, mul(wp, -sg * wd)), back), ha = Math.atan2(u[1], u[0]);
  const look = (x = {}) => flesh(f, p, Object.assign({ shade: 0.4, maxShade: Math.max(4, s * 0.09), inkW: 1.2, inkHeavy: 2.1, cast: false, hatch: false, texOp: 0.1 }, x)), nail = o.nail === false ? null : o.nail || o.nailC || mix(p.c, '#e8dcc4', 0.45), fat = o.fat ?? 1, k = Math.max(1, s / 52);
  const ys = [0.42, 0.14, -0.14, -0.4], fwd = [0.31, 0.32, 0.3, 0.26].map(x => x * fat), out = o.len ?? 0;
  const grow = draw => W3.fadeIn(f, add(add(W, back), mul(wn, s * 0.02)), add(add(W, mul(back, 0.6)), mul(wn, s * (o.fade ?? 0.24))), draw);
  const G = { P, u, v };
  if (!palm) {
    if (o.part === 'behind') return G;
    f.flat([P(-0.3, 0.6), P(0.5, 0.56), P(0.52, -0.6), P(-0.3, -0.56)], '#120c0b', { op: 0.001 });
    ys.forEach((y, i) => { const h = fwd[i] / 2, e = [0.62, 0.68, 0.63, 0.52][i] + out, d = f.part([P(0.02, y + h), P(0.3, y + h * 1.12), P(e, y + h * 0.84), P(e + 0.075, y), P(e, y - h * 0.84), P(0.3, y - h * 1.08), P(0.02, y - h)], look());
      clip(f, d, () => { f.flat([P(e - 0.16, y + h * 1.3), P(e + 0.2, y + h * 1.3), P(e + 0.2, y - h * 1.3), P(e - 0.12, y - h * 1.3)], p.d, { op: 0.6 }); f.flat([P(e - 0.03, y + h * 1.3), P(e + 0.2, y + h * 1.3), P(e + 0.2, y - h * 1.3), P(e - 0.01, y - h * 1.3)], p.dd, { op: 0.4 }); f.flat(ell(P(0.36, y), s * 0.08, h * s * 0.6, ha + Math.PI / 2, 8), p.l, { op: 0.4 }); });
      f.line([P(0.34, y + h * 0.7), P(0.38, y), P(0.34, y - h * 0.7)], k, INK, { op: 0.5 }); f.line([P(0.4, y + h * 0.6), P(0.43, y), P(0.4, y - h * 0.6)], 0.8 * k, INK, { op: 0.35 }); });
    if (o.thumb !== false) { const t = [P(-0.34, 0.5), P(-0.1, 0.72), P(0.2, 0.78), P(0.42, 0.7), P(0.46, 0.59), P(0.2, 0.54), P(-0.04, 0.44), P(-0.26, 0.3)]; f.part(t, look()); f.line([P(0.1, 0.75), P(0.13, 0.66), P(0.1, 0.57)], k, INK, { op: 0.5 }); if (nail) f.flat([P(0.3, 0.75), P(0.42, 0.69), P(0.43, 0.61), P(0.31, 0.63)], nail, { op: 0.8 }); }
    const bp = [WA, lerp(WA, P(-0.3, 0.56), 0.6), P(-0.26, 0.58), P(0.02, 0.58), P(0.13, 0.43), P(0.1, 0.28), P(0.16, 0.14), P(0.11, 0), P(0.14, -0.14), P(0.08, -0.28), P(0.09, -0.41), P(-0.04, -0.54), P(-0.34, -0.5), lerp(WB, P(-0.36, -0.46), 0.6), WB];
    grow(() => { const d = f.part(bp, look({ inkW: 0, inkHeavy: 0, shade: 0.26, maxShade: s * 0.14 })); f.line(bp, 2.3 * Math.sqrt(k), INK);
      clip(f, d, () => { for (const y of ys) { f.stroke([P(-0.62, y * 0.45), P(-0.3, y * 0.75), P(0.02, y)], s * 0.05, p.d, { op: 0.7 }); f.flat(ell(P(0.03, y), s * 0.09, s * 0.075, ha, 8), p.l, { op: 0.55 }); f.line([P(0.1, y + 0.12), P(0.12, y), P(0.1, y - 0.12)], 1.1 * k, INK, { op: 0.55 }); } if (o.inBack) o.inBack(P); }); });
    return G;
  }
  if (o.part !== 'over') {   // behind the bar: the heel of the hand and the palm
    const pp = [WA, P(-0.44, 0.46), P(-0.2, 0.56), P(0.06, 0.52), P(0.1, -0.46), P(-0.16, -0.56), P(-0.42, -0.44), WB];
    grow(() => { const d = f.part(pp, look({ inkW: 0, inkHeavy: 0, shade: 0.3, maxShade: s * 0.15 })); f.line(pp, 2.3 * Math.sqrt(k), INK); clip(f, d, () => { f.stroke([P(-0.6, 0.12), P(-0.3, 0.2), P(-0.06, 0.02)], s * 0.09, p.d, { op: 0.6 }); f.flat([P(-0.44, 0.44), P(-0.2, 0.5), P(-0.06, 0.34), P(-0.3, 0.24)], p.l, { op: 0.35 }); }); });
  }
  if (o.part !== 'behind') {   // the fingers come round the bar toward us, their tips turned back to the palm; the thumb shuts over the first two
    ys.slice().reverse().forEach((y, q) => { const i = 3 - q, h = fwd[i] / 2 * 1.03, e = [-0.22, -0.28, -0.25, -0.16][i] + (o.tip ?? 0), top = 0.43 + out, d = f.part([P(top - 0.07, y + h * 0.9), P(0.12, y + h * 1.1), P(e + 0.08, y + h * 0.86), P(e, y + h * 0.1), P(e + 0.06, y - h * 0.8), P(0.12, y - h * 1.05), P(top - 0.07, y - h * 0.9), P(top, y)], look());
      clip(f, d, () => { f.flat([P(top - 0.16, y + h * 1.4), P(top + 0.07, y + h * 1.4), P(top + 0.07, y - h * 1.4), P(top - 0.13, y - h * 1.4)], p.d, { op: 0.55 }); f.flat(ell(P(0.14, y), s * 0.06, h * s * 0.6, ha + Math.PI / 2, 8), p.l, { op: 0.4 }); });
      f.line([P(0.16, y + h * 0.75), P(0.2, y), P(0.16, y - h * 0.7)], k, INK, { op: 0.55 }); f.line([P(0.0, y + h * 0.6), P(0.03, y), P(0.0, y - h * 0.55)], 0.9 * k, INK, { op: 0.4 });
      if (nail) f.flat([P(e + 0.02, y + h * 0.5), P(e + 0.13, y + h * 0.52), P(e + 0.14, y - h * 0.44), P(e + 0.03, y - h * 0.42)], nail, { op: 0.85 }); });
    if (o.thumb !== false) { const t = [P(-0.5, 0.4), P(-0.3, 0.6), P(0.0, 0.7), P(0.26, 0.6), P(0.33, 0.5), P(0.26, 0.42), P(0.04, 0.45), P(-0.2, 0.34), P(-0.36, 0.18)]; f.part(t, look({ inkW: 0, inkHeavy: 0 })); f.line(t, 1.9 * Math.sqrt(k), INK); f.line([P(-0.02, 0.66), P(0.02, 0.57), P(-0.02, 0.47)], k, INK, { op: 0.5 }); if (nail) f.flat([P(0.17, 0.6), P(0.29, 0.54), P(0.26, 0.46), P(0.16, 0.5)], nail, { op: 0.85 }); }
  }
  return G;
}

// a far hand shut on a bar that is already drawn: palm toward us, the bar between palm and fingers. o.bar: half the bar's thickness
function around(f, C, ax, W, s, p, o = {}) {
  let n = [-Math.sin(ax), Math.cos(ax)]; const w = sub(W, C), u = [Math.cos(ax), Math.sin(ax)]; if (n[0] * w[0] + n[1] * w[1] < 0) n = mul(n, -1);
  const e = add(C, mul(n, o.bar ?? 8)), q = Object.assign({ side: 'f', view: 'palm' }, o);
  clip(f, [add(e, mul(u, -s * 4)), add(e, mul(u, s * 4)), add(add(e, mul(u, s * 4)), mul(n, s * 6)), add(add(e, mul(u, -s * 4)), mul(n, s * 6))].map(z => [...z, 1]), () => close(f, C, ax, W, s, p, Object.assign({}, q, { part: 'behind' })));
  return close(f, C, ax, W, s, p, Object.assign({}, q, { part: 'over' }));
}

// HAND: as kit_flesh3's, same arguments. The thumb is one with the hand: its two edges are inked, its root is not
function hand(f, W, ang, L, p, o = {}) {
  const fl = o.fl ?? 1, sq = o.sq ?? 1, fat = o.fat ?? 1, F = q => q.map(z => { const r = add(W, rot([z[0] * L, z[1] * L * sq * fl], ang)); return z[2] ? [r[0], r[1], 1] : r; }), back = (o.view || 'back') === 'back';
  let over; const line = f.line, part = f.part, th = o.thumb === null ? null : o.thumb || [-0.75, 0.3], w1 = o.w1 || Math.max(0.8, L / 46), old = o.base || D.hand, iw = o.edgeW || [1.6, 2.4];
  // the old hand without its thumb; its thumb-side edge is left open where the thumb leaves it
  const s0 = JSON.stringify(F([[-0.07, -0.135]]).map(q => q.map(x => +x.toFixed(3))));
  if (th) f.line = function (pts, w, col, x) { if (pts.length === 5 && w === 1.6 && JSON.stringify([pts[0].slice(0, 2).map(v => +v.toFixed(3))]) === JSON.stringify(F([[-0.07, -0.135 * (0.7 + 0.3 * fat)]]).map(q => q.map(v => +v.toFixed(3))))) return; return line.call(f, pts, w, col, x); };
  void s0; void part;
  let R; const T = () => {
    const t1 = add([0.15, -0.17], rot([0.16, 0], th[0])), t2 = add(t1, rot([0.2, 0], th[0] + th[1] * 0.6)), t3 = add(t2, rot([0.15, 0], th[0] + th[1] * 1.7)), e = th[0] + th[1] * 1.7, n = a => rot([0, 1], a), a1 = th[0], a2 = th[0] + th[1] * 1.1, h = [0.1, 0.082, 0.07, 0.052].map(x => x * fat);
    const web = [0.36, -0.215 * (0.7 + 0.3 * fat)], heel = [-0.03, -0.14 * (0.7 + 0.3 * fat)];
    const outer = [heel, add([0.06, -0.165], mul(n(a1), -0.02)), add(t1, mul(n(a1), -h[1] * 1.12)), add(lerp(t1, t2, 0.55), mul(n(a2), -h[2] * 0.96)), add(t2, mul(n(a2), -h[2] * 1.06)), add(lerp(t2, t3, 0.6), mul(n(e), -h[3] * 1.12))], tip = [add(add(t3, mul(n(e), -h[3] * 0.62)), rot([h[3] * 0.8, 0], e)), add(t3, rot([h[3] * 1.15, 0], e)), add(add(t3, mul(n(e), h[3] * 0.66)), rot([h[3] * 0.75, 0], e))];
    const inner = [add(lerp(t2, t3, 0.6), mul(n(e), h[3] * 1.12)), add(t2, mul(n(a2), h[2] * 1.02)), add(lerp(t1, t2, 0.5), mul(n(a2), h[2] * 0.94)), add(lerp(t1, web, 0.35), mul(n(a1), h[1] * 0.8)), web], root = [[0.3, -0.12], [0.14, -0.04], [0.0, -0.04]];
    over = { outer, tip, inner, t1, t2, t3, e, a2, h, web, heel };
    return F([...outer, ...tip, ...inner, ...root]);
  };
  const thumb = () => { const q = T(), g = over, look = flesh(f, p, { shade: 0.3, maxShade: Math.max(3, L * 0.07), inkW: 0, inkHeavy: 0, hi: 0, cast: false, texOp: 0.1, hatch: false });
    // it fades into the hand at its root, so no edge of its own shading lies across the ball of the thumb
    const m = F([[0.06, -0.06], add(g.t1, [0, 0])]); if (o.view === 'palm') W3.fadeIn(f, m[0], m[1], () => f.part(q, look)); else W3.fadeIn(f, F([[0.08, -0.05]])[0], F([lerp([0.1, -0.13], g.t1, 0.8)])[0], () => f.part(q, look));
    f.line(F([...g.outer, ...g.tip.slice(0, 2)]), iw[0], INK); f.line(F([...g.tip.slice(1), ...g.inner]), iw[0], INK); f.line(F([g.web, [0.43, -0.24 * (0.7 + 0.3 * fat)], [0.5, -0.215 * (0.7 + 0.3 * fat)]]), iw[0], INK); f.line(F([[-0.07, -0.135 * (0.7 + 0.3 * fat)], g.heel]), iw[0], INK);
    const N = rot([0, 1], g.e), c = g.t2; f.line(F([add(c, mul(N, -0.05)), add(c, rot([0.014, 0], g.e)), add(c, mul(N, 0.05))]), w1, INK, { op: 0.55 }); f.line(F([add(add(c, mul(N, -0.042)), rot([-0.03, 0], g.e)), add(c, rot([-0.02, 0], g.e)), add(add(c, mul(N, 0.042)), rot([-0.03, 0], g.e))]), w1 * 0.8, INK, { op: 0.4 });
    // the ball of the thumb: lit along its outer side, a soft crease where it meets the palm or the back
    if (back) { f.stroke(F([lerp(g.web, [0.16, -0.08], 0.15), [0.24, -0.13], [0.12, -0.08], [0.03, -0.07]]), L * 0.03, p.d, { op: 0.55 }); }
    else { f.stroke(F([g.web, [0.27, -0.1], [0.16, -0.01], [0.03, 0.0]]), L * 0.028, p.dd, { op: 0.6 }); plane(f, F([[0.05, -0.11], [0.16, -0.15], [0.26, -0.14], [0.22, -0.06], [0.12, -0.03]]), p.l, 0.3); }
    const w = 0.105 * fat, k3 = g.t3, Q = x => add(k3, rot(x, g.e));
    if (o.nail) { const nn = o.nail; f.part(F([Q([-0.03, -w * 0.33]), Q([0.05, -w * 0.3]), Q([nn * 0.6, -w * 0.14]), [...Q([nn, 0]), 1], Q([nn * 0.5, w * 0.2]), Q([0.03, w * 0.32]), Q([-0.03, w * 0.3])]), { fill: o.nailC || '#565a58', shadow: '#1c2028', light: '#a8aea4', shade: 0.4, inkW: 0.9, inkHeavy: 1.4, cast: false, hatch: false }); }
    else if (back) { const z = Q([0.0, 0]); f.flat(F(ell(z, 0.05, w * 0.32, g.e, 9)), o.nailC || mix(p.c, '#3a4068', 0.42), { op: 0.9 }); f.line(F([add(z, rot([-0.04, -w * 0.24], g.e)), add(z, rot([-0.052, 0], g.e)), add(z, rot([-0.04, w * 0.24], g.e))]), w1 * 0.7, INK, { op: 0.6 }); }
    return F([g.t3])[0]; };
  // tuck: the fingers' ends go away from us round what they hold: no nails, their last joint in the dark
  if (o.tuck) { const fl0 = f.flat, ln0 = f.line, pt0 = f.part; f.flat = function (q, c, x) { return c === '#nail' ? undefined : fl0.call(f, q, c, x); }; const ln1 = f.line; f.line = function (q, w, c, x) { return w === w1 * 0.7 && x && x.op === 0.6 ? undefined : ln1.call(f, q, w, c, x); }; void ln0; void pt0; try { R = old(f, W, ang, L, p, Object.assign({}, o, { thumb: null, thumbUnder: false, nailC: '#nail' })); } finally { delete f.flat; } }
  else R = old(f, W, ang, L, p, Object.assign({}, o, { thumb: null, thumbUnder: false })); delete f.line;
  if (o.corner) f.line(F([[0.12, 0.185], [0.3, 0.215], [0.44, 0.205], [0.5, 0.155], [0.545, 0.055]].map(q => [q[0], q[1] * (0.7 + 0.3 * fat)])), iw[1], INK);   // the little finger bent away: the hand's own corner is the edge
  if (th) R.tt = thumb(); return R;
}
module.exports = { re: re2, close, around, hand };
