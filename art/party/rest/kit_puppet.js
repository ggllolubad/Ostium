// A hero's own LEGS and other long pieces laid into a new pose: the drawn thigh, shin and foot of the standing figure, each turned about its joint and shortened along its length where the limb comes
// toward us (never lengthened). So the boots, hose and patches are the standing ones to the stitch. Used by the Duelists, Alchemists and the Catalyst.
//   limbTo(H, bone, runs, a0, b0, a, b, o)  runs drawn from joint a0 to b0 come to lie from a to b.   o.k: thickness;  o.over(f): drawn afterwards, over it, in canvas space
//   stamp(H, bone, runs, at, to, turn, k)   any piece set down turned
//   fire(f, ...)  nothing here lights: the game does
'use strict';
const E = require('../engine'), R = require('./kit_rest'), { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
function limbTo(f, H, bone, runs, a0, b0, a, b, o = {}) {
  const s = sub(b0, a0), d = sub(b, a), t = deg(d) - deg(s), kx = E.len(d) / E.len(s), ky = o.k || 1, ph = deg(s), i0 = f.out.length;
  H.seat({ at: a0, to: a, turn: t }).put(bone, ...runs);
  for (let i = i0; i < f.out.length; i++) f.out[i] = f.out[i].replace(/scale\(1\) /, `rotate(${ph}) scale(${kx.toFixed(4)},${ky}) rotate(${-ph}) `);
  return t;
}
function stamp(H, bone, runs, at, to, turn = 0, k = 1) { return H.seat({ at, to, turn, k }).put(bone, ...runs); }
// dark laid over what was drawn since mark i0 (a far limb in the shade of the body), inside its own shape: multiplies, so no edge shows
function shadeSince(f, i0, op = 0.25, col = '#120c12') { const id = f.id('sd'), b = f.out.splice(i0).join('\n'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="${col}" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.raw(`<g filter="url(#${id})">${b}</g>`); }
// a soft shadow of any outline on cloth, wood or ground
function soft(f, pts, op = 0.5, sd = 3, col = '#120a07') { const id = f.id('sf'); f.defs.push(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`); f.raw(`<path d="${E.smooth(pts, true)}" fill="${col}" opacity="${op}" filter="url(#${id})"/>`); }
// a flat band of cloth (sash, strap) along a path, widths w, turning over between tw[0] and tw[1]
function band(f, ax, w, col, o = {}) { const P = R.spline(ax, 5), n = P.length - 1, ws = i => { const t = i / n * (w.length - 1), k = Math.min(w.length - 2, Math.floor(t)); return w[k] + (w[k + 1] - w[k]) * (t - k); }, L = [], Q = []; P.forEach((q, i) => { const d = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), m = [-d[1], d[0]]; L.push(add(q, mul(m, ws(i) / 2))); Q.push(add(q, mul(m, -ws(i) / 2))); });
  const poly = [...L, ...Q.slice().reverse()]; f.part(poly, { fill: col, shade: 0.35, maxShade: 5, tex: 'weave' + f.o.seed, texOp: 0.35, hatch: false, inkHeavy: 2.8, cast: o.cast ?? true });
  if (o.tw) { const [a, b] = o.tw.map(t => Math.round(t * n)); f.flat([...L.slice(a, b + 1), ...Q.slice(a, b + 1).reverse()], mix(col, '#0c0608', 0.5), { op: 0.85 }); }
  for (const u of o.folds || [0.28, -0.24]) f.line(P.slice(2, n - 1).map((q, i) => { const d = norm(sub(P[Math.min(n, i + 3)], P[i + 1])), m = [-d[1], d[0]]; return add(q, mul(m, ws(i + 2) * u)); }), 1.4, u > 0 ? mix(col, '#0c0608', 0.6) : mix(col, '#fff', 0.25), { op: 0.65 });
  if (o.fringe) { const q = P[n], d = norm(sub(P[n], P[n - 2])), m = [-d[1], d[0]]; for (let k = -2; k <= 2; k++) f.line([add(q, mul(m, k * ws(n) * 0.2)), add(add(q, mul(m, k * ws(n) * 0.22 + (f.r() - 0.5) * 2)), mul(d, 8 + Math.abs(k)))], 1, mix(col, '#000', 0.3)); }
  return { P, L, Q }; }
module.exports = { limbTo, stamp, shadeSince, soft, band, deg };
