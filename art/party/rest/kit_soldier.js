// Tools for the gloved, armoured soldiers at rest (Billman, Pursuivant and their paths), on top of kit_rest, kit_hands and kit_puppet.
//   grip(side, fore, thumb, o)   finds how a hand must stand so that a bar runs through the fist toward `thumb` (screen degrees: where the thumb's end of the bar points) while the wrist stays close to the
//                                forearm's own direction `fore`. Gives { dir, pitch, back } for kit_hands. o.back: the side of the hand one would rather see (0 back, 180 fingers), o.k: how much that counts
//   glove(f, at, o)              a leather glove with its knuckle plate (two rivets), as the Billman wears it
//   cuffOn(f, El, W, w, col)     the glove's flared cuff over the end of the sleeve
//   cop(f, A, J, B, col, s, fan) the steel cop on an elbow or knee, strapped and laced (as jointArmour in worlds/hero_billman.js)
//   sheet(f, top, hem, col, o)   a piece of quilted linen, mail or wool lying as it lies: `top` and `hem` are two lines of points, left to right; channels run from one to the other
//   shade(f, i0, op)             everything drawn since i0 a step darker, bone by bone (a far limb)
'use strict';
const E = require('../engine'), T2 = require('../worlds/kit_touch2'), R = require('./kit_rest'), { hand } = require('./kit_hands'), { add, sub, mul, lerp, mix, ell, norm, frame, plate, lp } = E, INK = R.INK, D2R = Math.PI / 180;
const dAng = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
function grip(side, fore, thumb, o = {}) {
  const sg = side === 'L' ? -1 : 1; let best = null;
  for (let dd = -(o.max ?? 32); dd <= (o.max ?? 32); dd += 4) for (let p = -48; p <= 48; p += 8) for (let b = 0; b < 360; b += 10) {
    const rad = (fore + dd) * D2R, P = p * D2R, B = b * D2R, d = [Math.cos(rad), -Math.sin(rad), 0], n = [Math.sin(rad), Math.cos(rad), 0], X = [d[0] * Math.cos(P), d[1] * Math.cos(P), Math.sin(P)], tw = [-d[0] * Math.sin(P), -d[1] * Math.sin(P), Math.cos(P)], Z = tw.map((v, i) => v * Math.cos(B) + n[i] * Math.sin(B)), Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2]].map(v => v * sg), l = Math.hypot(...Y); if (l < 0.75) continue;
    const e = dAng(Math.atan2(-Y[1], Y[0]) / D2R, thumb), c = e * 1.6 + Math.abs(dd) * 0.5 + Math.abs(p) * 0.28 + dAng(b, o.back ?? 0) * (o.k ?? 0.14); if (!best || c < best.c) best = { c, dir: fore + dd, pitch: p, back: b, e }; }
  return best && { dir: best.dir, pitch: best.pitch, back: best.back, miss: best.e };
}
const LEA = '#6b4a30', CUFF = '#4a3324';
function glove(f, at, o = {}) {
  const h = hand(f, at, Object.assign({ L: 74, glove: true, skin: LEA }, o)), up = h.D([0, 0, 1]) - h.D([0, 0, 0]); if (o.dry) return h;
  if (o.plate !== false && up > 0.3) { const q = [[0.36, 0.165, 0.085], [0.5, 0.17, 0.075], [0.535, 0.06, 0.088], [0.52, -0.06, 0.08], [0.465, -0.165, 0.055], [0.35, -0.155, 0.06], [0.375, 0, 0.09]].map(h.P); f.part(q, { fill: mix(CUFF, '#2a2a33', 0.35), shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); for (const y of [0.1, -0.1]) f.rivet(h.P([0.445, y, 0.09]), 1.9, '#a9afb5'); }
  return h;
}
// a steel gauntlet on the same hand: plates over the back and the knuckles, lames down the fingers; from inside, the leather of the palm between the plates' edges. o.steel, o.hide
function gaunt(f, at, o = {}) {
  const st = o.steel || '#7b8189', h0 = hand(f, at, Object.assign({ L: 86, glove: true }, o, { dry: true })), up = h0.D([0, 0, 1]) - h0.D([0, 0, 0]), back = up > 0.12; if (o.dry) return h0;
  const h = hand(f, at, Object.assign({ L: 86, glove: true, skin: back ? st : mix(o.hide || '#5a4232', st, 0.12) }, o)), lt = mix(st, '#f4f8ff', 0.5);
  if (back) { f.part([[0.03, -0.1, 0.06], [0.03, 0.1, 0.06], [0.2, 0.135, 0.07], [0.37, 0.16, 0.08], [0.39, 0, 0.09], [0.34, -0.14, 0.06], [0.18, -0.12, 0.06]].map(h.P), { fill: st, shade: 0.42, inkW: 1.1, inkHeavy: 1.8, cast: false }); f.line([[0.1, 0.05, 0.08], [0.34, 0.09, 0.09]].map(h.P), 1.2, lt, { op: 0.7 });
    f.part([[0.35, 0.17, 0.085], [0.5, 0.175, 0.075], [0.54, 0.06, 0.088], [0.525, -0.06, 0.08], [0.465, -0.165, 0.055], [0.34, -0.155, 0.06], [0.375, 0, 0.09]].map(h.P), { fill: mix(st, '#fff', 0.08), shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false }); for (const y of [0.11, 0, -0.1]) f.rivet(h.P([0.445, y, 0.09]), 1.7, '#a9afb5'); }
  return h;
}
function cuffOn(f, El, W, w = 34, col = CUFF, o = {}) {
  const L = E.len(sub(W, El)), t = x => 1 + x / L, q = [lp(El, W, t(-(o.l || 21)), w * 0.62), lp(El, W, t(-(o.l || 21) * 1.12), 0), lp(El, W, t(-(o.l || 21)), -w * 0.62), lp(El, W, t(-6), -w * 0.47), lp(El, W, t(5), -w * 0.4), lp(El, W, t(8), 0), lp(El, W, t(5), w * 0.4), lp(El, W, t(-6), w * 0.47)];
  f.part(q, { fill: col, shade: 0.42, tex: 'mottle' + f.o.seed, texOp: 0.45, inkW: 1.5, inkHeavy: 2.8 }); const e = [lp(El, W, t(-(o.l || 21) + 4), w * 0.55), lp(El, W, t(-(o.l || 21) * 1.12 + 5), 0), lp(El, W, t(-(o.l || 21) + 4), -w * 0.55)]; f.line(e, 1.1, mix(col, '#e8c89c', 0.45), { op: 0.7 }); f.line([lp(El, W, t(-4), w * 0.42), lp(El, W, t(-2), 0), lp(El, W, t(-4), -w * 0.42)], 1.2, INK, { op: 0.6 });
}
function cop(f, A0, J, A1, col, s = 1, fan = false, h = 101.3) {
  const t = norm(add(norm(sub(J, A0)), norm(sub(J, A1)))), up = norm(sub(A0, J)), dn = norm(sub(A1, J)), colD = mix(col, '#000', 0.32), colL = mix(col, '#fff', 0.5), leather = '#3d2a1c', W = x => x * h, r = 12 * s, edge = W(0.2) * s / 1.1, CC = add(J, mul(t, edge - r * 0.35)), sp = add(J, mul(dn, r * 1.5)), sn = [-dn[1], dn[0]], ta = Math.atan2(t[1], t[0]);
  f.line([add(sp, mul(sn, -W(0.2) * s)), add(sp, mul(sn, W(0.2) * s))], 3, leather, { straight: true }); f.part(ell(add(sp, mul(sn, -W(0.02))), 3.6, 3, Math.atan2(sn[1], sn[0]), 6), { fill: '#5a5c5f', shade: 0.4, inkW: 0.9 });
  if (fan) { const FF = frame(add(J, mul(t, r * 0.25)), ta, s), shell = []; for (let i = 0; i <= 10; i++) { const a = -1.25 + i * 0.25, rr = i % 2 ? 22 : 19; shell.push([2 - Math.cos(a) * rr, Math.sin(a) * rr * 0.85]); } shell.push([6, 10], [6, -10]); f.part(FF(shell), { fill: colD, shade: 0.4, k: 0.6 });
    for (let i = 0; i < 5; i++) { const a = -1.0 + i * 0.5; f.line(FF([[4, Math.sin(a) * 4], [2 - Math.cos(a) * 18, Math.sin(a) * 15.5]]), 1.4, INK, { op: 0.75 }); f.line(FF([[2, Math.sin(a + 0.1) * 4], [0 - Math.cos(a + 0.12) * 17, Math.sin(a + 0.12) * 14.5]]), 1, colL, { op: 0.55 }); } }
  const F = frame(CC, ta, s); f.part(F([[-9, -12], [3, -13], [12, -6], [14, 0, 1], [12, 6], [3, 13], [-9, 12], [-12, 0]]), { fill: col, shade: 0.5, k: 0.75 }); f.line(F([[-10, 0], [13, 0]]), 1.2, INK, { op: 0.5 }); f.line(F([[-7, -5], [10, -4]]), 1.2, colL, { op: 0.9 }); f.line(F([[-9, -12], [-12, 0], [-9, 12]]), 1.8, colD, { op: 0.9 });
  for (const o of [-0.45, 0.35]) { const e = add(add(CC, mul(up, r * 0.95)), mul(t, o * r)), h0 = add(e, mul(up, 8)); f.line([e, h0], 1.6, leather); f.part(ell(h0, 2, 2, 0, 6), { fill: '#1d1712', shade: 0.3, inkW: 0.6, cast: false }); f.line([h0, add(h0, add(mul(up, -2), mul(t, 6)))], 1.2, leather); f.line([h0, add(h0, add(mul(up, -5), mul(t, 2)))], 1.2, leather); }
}
// T2.setSleeve lays a bright patch on the point of the elbow: at rest, in soft light, it reads as a white flaw. Turns it down in everything drawn since i0
function softElbow(f, i0, S0, Eb, Wr, w2, op = 0.14) { const u = norm(sub(S0, Eb)), v = norm(sub(Wr, Eb)), out = mul(norm(add(u, v)), -1), hw = w2 / 2, d = E.smooth([add(Eb, add(mul(out, hw * 0.7), mul(u, 7))), add(Eb, mul(out, hw * 0.95)), add(Eb, add(mul(out, hw * 0.7), mul(v, 8))), add(Eb, mul(out, hw * 0.42))], true); for (let i = i0; i < f.out.length; i++) f.out[i] = f.out[i].replace(new RegExp(d.replace(/[.\-]/g, '\\$&') + '" fill="([^"]+)" opacity="0.4"', 'g'), (m, c) => `${d}" fill="${c}" opacity="${op}"`); }
const at = (l, u) => { const s = R.spline(l, 8), x = Math.max(0, Math.min(1, u)) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(x)); return lerp(s[i], s[i + 1], x - i); };
function sheet(f, top, hem, col, o = {}) {
  const sd = f.o.seed, poly = [...top, ...(o.right || []), ...hem.slice().reverse(), ...(o.left || [])], n = o.n ?? 7, mid = o.mid || ((a, b) => lerp(a, b, 0.5)), q = (u, v) => { const a = at(top, u), b = at(hem, u), m = mid(a, b, u); return v < 0.5 ? lerp(lerp(a, m, v * 2), lerp(m, b, v), v * 0.6) : lerp(lerp(m, b, v * 2 - 1), lerp(a, b, v), (1 - v) * 0.6); };
  const d = f.part(poly, Object.assign({ fill: col, tex: (o.tex || 'quilt') + sd, texOp: o.texOp ?? 0.45, shade: 0.36, maxShade: 14, k: 0.8 }, o.look || {}));
  R.clip(f, d, () => {
    if (o.channels !== false) for (let i = 1; i < n; i++) { const l = [0, 0.25, 0.5, 0.75, 1].map(v => q(i / n, v)); f.line(l, 1.5, mix(col, '#2a1a10', 0.6), { op: 0.85 }); f.stroke(l.map(p => add(p, [-3.4, -1])), 3.4, mix(col, '#fff3d8', 0.35), { op: 0.4 }); }
    for (const [u0, u1, v0, v1, w] of o.folds || []) T2.fold(f, [q(u0, v0), q((u0 + u1) / 2, (v0 + v1) / 2), q(u1, v1)], w || 6, mix(col, '#4a3828', 0.25), { lit: 0.4 });
    if (o.mud !== false) { const k = o.mud || 0.24, l = [0, 0.2, 0.4, 0.6, 0.8, 1]; f.flat([...l.map((u, i) => q(u, 1 - k * (0.8 + 0.4 * (i % 2)))), ...l.slice().reverse().map(u => add(q(u, 1), [0, 6]))], '#4a3420', { op: 0.42 }); for (let i = 0; i < (o.spots ?? 20); i++) { const p = q(f.r(), 1 - f.r() * f.r() * 0.5), z = 0.8 + f.r() * 1.8; f.flat(ell(p, z * 1.3, z, f.r() * 3, 6), i % 3 ? '#4a3824' : '#7a6444', { op: 0.6 }); } }
    if (o.after) o.after(q);
  });
  if (o.stitch !== false && (o.tex || 'quilt') === 'quilt') f.stitches([0.04, 0.25, 0.5, 0.75, 0.96].map(u => q(u, 0.93)), mix(col, '#000', 0.5), 0.8);
  if (o.fray) for (let i = 0; i < o.fray; i++) { const u = (i + 0.5) / o.fray, p = q(u, 1); f.line([p, add(p, [(f.r() - 0.5) * 4, 3 + f.r() * 5])], 1, mix(col, '#000', 0.35), { op: 0.8 }); }
  return q;
}
const shade = (f, i0, op) => { for (let i = i0; i < f.out.length; i++) { const id = f.id('sd'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#120c12" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.out[i] = `<g filter="url(#${id})">${f.out[i]}</g>`; } };
module.exports = { grip, glove, gaunt, cuffOn, cop, sheet, shade, softElbow, LEA, CUFF };
