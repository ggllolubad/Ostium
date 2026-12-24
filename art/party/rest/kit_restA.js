// More tools for the heroes at rest, on top of kit_rest.js (Cole, 2026-12-23): used by the paths of Bulwark, Hexweaver and Vessel, by Billman and Pursuivant.
//   from(f, build, seat)   as in kit_rest.js, but it brings only the defs its runs use (a figure of ten turns stays small), and besides put() it has
//        .limb(bone, n, a0, b0, a1, b1)  sets run n down so that the standing segment a0-b0 lies on a1-b1 (a shin with its greave, an arm with its mail): same length, same gear. Returns k, the scale it needed
//        .bare(n, turn)                  the run's drawing under a light turned back by `turn` degrees, for your own transform
//        .lay(bone, n, [a, b, c, d, e, f], turn)  the run under an affine matrix: a door laid down in perspective
//   plateHand(f, W, ang, L, o)  an open gauntlet: view 'back' (plates, lames) or 'palm' (the leather inside them), thumb at its root, cuff behind the wrist
//   bareHand(f, W, ang, L, skin, o)  the same hand bare or in a leather glove (o.glove); wrapGrip(f, C, ax, W, s, skin, o) a hand closed on a shaft, from the back or with the fingers toward us
//   press(f, pts, op)   the soft shadow and dent under a palm, an elbow, a thing laid on cloth
//   soleFoot(f, P, skin, o)  a bare foot under a sitter, sole up, toes to the left
//   chain(f, pts, w)    a chain of alternating links
'use strict';
const E = require('../engine'), R = require('./kit_rest'), F3 = require('../worlds/kit_flesh3');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, Fig } = E, INK = R.INK, RAD = Math.PI / 180;
const bodies = g => g.marks.map((m, k) => ({ bone: m.bone, i: m.i, end: k + 1 < g.marks.length ? g.marks[k + 1].i : g.out.length })).filter(m => m.end > m.i).map(m => ({ bone: m.bone, body: g.out.slice(m.i, m.end).join('\n') }));
const URL = /url\(#([^)]+)\)/g;
function from(f, build, seat) {
  const cache = new Map(); let st = seat;
  const fig = turn => { const k = +(turn || 0).toFixed(2); if (!cache.has(k)) { const g = R.placed([-0.6, -0.8], { turn: k }, build), by = new Map(); for (const d of g.defs) { const m = /\bid="([^"]+)"/.exec(d); if (m) by.set(m[1], d); }
      const n = cache.size, suf = s => s.replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}_a${n}"`).replace(URL, (m, i) => `url(#${i}_a${n})`); f.defs.push(suf(g.sharedDefs())); cache.set(k, { runs: bodies(g), by, done: new Set(), suf, g }); } return cache.get(k); };
  const own = (c, body) => { const need = s => { for (const m of s.matchAll(URL)) if (!c.done.has(m[1]) && c.by.has(m[1])) { c.done.add(m[1]); const d = c.by.get(m[1]); need(d); f.defs.push(c.suf(d)); } }; need(body); return c.suf(body); };
  const tf = s => `translate(${s.to[0]},${s.to[1]}) rotate(${s.turn || 0}) scale(${s.k || 1}) translate(${-s.at[0]},${-s.at[1]})`;
  const o = {
    seat(s) { st = s; return o; }, P: p => R.where(st)(p), list: () => fig(0).runs.map((r, i) => i + ':' + r.bone),
    bare(i, turn = 0) { const c = fig(turn); if (!c.runs[i]) throw new Error('no run ' + i); return own(c, c.runs[i].body); },
    put(bone, ...ids) { f.bone(bone); for (const i of ids) f.raw(`<g transform="${tf(st)}">${o.bare(i, st.turn)}</g>`); return o; },
    limb(bone, i, a0, b0, a1, b1) { const u = sub(b0, a0), v = sub(b1, a1), k = E.len(v) / E.len(u); let t = (Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0])) / RAD; t = ((t + 540) % 360) - 180; const keep = st; o.seat({ at: a0, to: a1, turn: t, k }).put(bone, ...[].concat(i)); st = keep; return k; },
    lay(bone, i, m, turn = 0) { f.bone(bone); f.raw(`<g transform="matrix(${m.join(',')})">${o.bare(i, turn)}</g>`); return o; },
  };
  return o;
}
const press = (f, p, op = 0.5, d = [2, 5]) => { f.flat(p.map(q => add(q, d)), '#120c10', { op: op * 0.7 }); f.flat(p.map(q => add(q, mul(d, 0.5))), '#0c0709', { op }); };
// a soft shadow with no edge, brown-black, in the shape of what throws it (a hand, a sleeve). Rule 7: never an ellipse with an edge under a hand
function soft(f, p, op = 0.6, blur = 3, col = '#160d0a') { const id = f.id('sf'); f.defs.push(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter>`); f.raw(`<path d="${typeof p === 'string' ? p : E.smooth(p, true)}" fill="${col}" opacity="${op}" filter="url(#${id})"/>`); }
// the hand's own outline: wrist, the ball of the thumb, the thumb, four fingers fanned, the heel. fl -1: the thumb on the other side
const handShape = (W, ang, L, sq = 0.8, fl = 1) => [[-0.08, -0.14], [0.12, -0.18], [0.3, -0.36], [0.44, -0.38], [0.42, -0.24], [0.6, -0.24], [0.94, -0.17], [1.0, 0], [0.92, 0.14], [0.7, 0.24], [0.4, 0.24], [0.14, 0.2], [-0.08, 0.16]].map(q => add(W, rot([q[0] * L, q[1] * L * sq * fl], ang)));
function handShade(f, W, ang, L, o = {}) { const d = o.d || [1, 5], q = handShape(W, ang, L, o.sq, o.fl).map(v => add(v, d)); soft(f, q, o.op ?? 0.55, L * 0.045); soft(f, [[-0.04, -0.12], [0.2, -0.2], [0.44, -0.18], [0.48, 0.16], [0.2, 0.2], [-0.04, 0.14]].map(v => add(add(W, rot([v[0] * L, v[1] * L * (o.sq ?? 0.8) * (o.fl || 1)], ang)), mul(d, 0.7))), (o.op ?? 0.55) * 0.8, L * 0.03); }   // darkest at its heel
const pal = (c, d, l) => ({ c, d: d || mix(c, '#1a1210', 0.55), l: l || mix(c, '#fff3d8', 0.4), dd: mix(c, '#0c0809', 0.8) });
function plateHand(f, W, ang, L, o = {}) {
  const st = o.steel || '#7b8189', dk = mix(st, '#14161e', 0.55), lt = mix(st, '#f4f8ff', 0.5), hide = o.hide || '#4a3324', back = (o.view || 'back') === 'back', sq = o.sq ?? 0.86, fl = o.fl ?? 1, F = q => q.map(z => { const r = add(W, rot([z[0] * L, z[1] * L * sq * fl], ang)); return z[2] ? [...r, 1] : r; });
  if (o.under) handShade(f, W, ang, L, { sq, fl, op: o.under });
  const cuff = () => { const hw = o.cuffW || 0.27; f.part(F([[0.06, -hw * 0.82], [-0.12, -hw], [-0.32, -hw * 1.42], [-0.35, 0], [-0.32, hw * 1.42], [-0.12, hw], [0.06, hw * 0.82], [0.1, 0]]), { fill: mix(st, '#000', 0.1), shade: 0.45, inkW: 1.4, inkHeavy: 2.6 }); f.line(F([[-0.27, -hw * 1.3], [-0.295, 0], [-0.27, hw * 1.3]]), 1.2, lt, { op: 0.7 }); f.line(F([[-0.02, -hw * 0.85], [-0.0, 0], [-0.02, hw * 0.85]]), 1.2, INK, { op: 0.7 }); };
  if (o.cuff !== false) cuff();
  const p = back ? { c: st, d: dk, l: lt } : { c: hide, d: mix(hide, '#0c0709', 0.6), l: mix(hide, '#e8c89c', 0.42) };
  const h = F3.hand(f, W, ang, L, p, Object.assign({ fat: back ? 1.14 : 1.24, nailC: back ? st : hide }, o, { view: back ? 'back' : 'palm' }));
  if (back) { // lames across each finger, the knuckle plate over their roots, the plate of the back riveted to it
    for (const g of h.J) for (const [a, b, t] of [[g.k0, g.k1, 0.45], [g.k0, g.k1, 0.92], [g.k1, g.k2, 0.6], [g.k1, g.k2, 1], [g.k2, g.k3, 0.5]]) { const c = lerp(a, b, t), n = norm([-(b[1] - a[1]), b[0] - a[0]]), w = g.w * 0.46; f.line(F([add(c, mul(n, -w)), add(c, mul(norm(sub(b, a)), 0.018)), add(c, mul(n, w))]), 1.2, INK, { op: 0.8 }); f.line(F([add(c, mul(n, -w * 0.6)), add(c, mul(n, w * 0.2))]).map(q => add(q, rot([1.6, 0], ang))), 0.8, lt, { op: 0.6 }); }
    const kp = F([[0.36, -0.235], [0.5, -0.225], [0.555, -0.1], [0.565, 0.02], [0.53, 0.14], [0.47, 0.205], [0.36, 0.2], [0.4, 0]]); f.part(kp, { fill: mix(st, '#fff', 0.08), shade: 0.42, inkW: 1.2, inkHeavy: 2, cast: false }); for (const v of [-0.16, 0.0, 0.13]) f.rivet(F([[0.46, v]])[0], Math.max(1.4, L * 0.022));
    f.part(F([[0.08, -0.17], [0.26, -0.22], [0.37, -0.22], [0.39, 0], [0.37, 0.19], [0.26, 0.2], [0.08, 0.16], [0.04, 0]]), { fill: st, shade: 0.42, inkW: 1.1, inkHeavy: 1.8, cast: false }); f.line(F([[0.12, -0.08], [0.34, -0.13]]), 1.1, lt, { op: 0.7 }); if (o.scratch !== false) f.scratches(F([[0.24, 0]])[0], L * 0.08, 2);
  } else for (const g of h.J) { for (const s of [-1, 1]) f.line(F([add(g.k0, rot([0.03, s * g.w * 0.5], g.a + g.c * 0.5)), add(g.k1, rot([0, s * g.w * 0.48], g.a + g.c)), add(g.k2, rot([0, s * g.w * 0.42], g.a + g.c * 2))]), 1.3, s < 0 ? mix(st, '#fff', 0.12) : mix(st, '#000', 0.3), { op: 0.8 }); }   // the edges of the plates seen past the leather
  return h;
}
function bareHand(f, W, ang, L, skin, o = {}) {
  if (o.under) handShade(f, W, ang, L, { sq: o.sq, fl: o.fl, op: o.under }); const p = o.p || pal(skin, o.dark, o.lit), h = F3.hand(f, W, ang, L, p, Object.assign({}, o.glove ? { fat: 1.12, nailC: skin } : { nailC: mix(skin, '#f0e0cc', 0.5) }, o));
  if (o.thumb !== null && !o.thumbUnder) { const th = (o.thumb || [-0.75, 0.3])[0], F = h.F, cv = (c, op, k) => f.flat(F(ell(add([0.1, -0.13], add(rot([0.012, 0], th), [0.0, 0.028])), 0.098 * k, 0.078 * k, th, 16)), c, { op }); cv(p.c, 1, 1);  // the ball of the thumb grows out of the palm: no cut across its root
    f.line(F([[0.27, -0.13], [0.2, -0.05], [0.1, -0.015]]), 1.1, INK, { op: 0.5 }); }
  if (o.glove && (o.view || 'back') === 'back') { const S = h.S; f.line([S([0.02, -0.12]), S([0.05, 0]), S([0.02, 0.13])], 1.1, INK, { op: 0.55 }); for (const g of h.J) f.stitches([S(add(g.k0, [-0.24, 0.0])), S(add(g.k0, [-0.06, 0]))], mix(skin, '#e8c89c', 0.4), 0.9); }
  return h;
}
const wrapGrip = (f, C, ax, W, s, skin, o = {}) => F3.fist(f, C, ax, W, s, o.p || pal(skin, o.dark, o.lit), Object.assign({ nailC: o.glove ? skin : mix(skin, '#f0e0cc', 0.5) }, o.glove ? { fat: 1.1 } : {}, o));
// a bare foot under a sitter, its instep on the ground and the sole up: heel hidden beneath the seat at the right, arch, ball, five toes laid out to the left. P: where the ball lies (ground under it at P[1] + 14)
function soleFoot(f, P, skin, o = {}) { const k = o.k || 1, Q = q => [P[0] + (q[0] - 226) * k, P[1] + (q[1] - 777) * k], m = a => a.map(Q), c = t => mix(skin, '#5a463e', t), lt = mix(skin, '#fff3d8', 0.4), look = x => Object.assign({ fill: c(0.16), shadow: o.shadow || '#6e5048', tex: 'mottle' + f.o.seed, texOp: 0.4, shade: 0.32, maxShade: 6, hatch: false, cast: false }, x);
  for (const [b, l, w, t] of [[[214, 774], 17, 10.4, 0.3], [[216, 778.4], 14, 8, 0.26], [[218, 781.6], 12.4, 7.6, 0.22], [[220.5, 784], 11, 7.2, 0.18], [[224, 786], 9.6, 7, 0.14]]) { const a = Q(b), e = add(a, [-l * k, l * k * 0.16]); f.part(E.limb(a, e, w * k * 0.9, w * k, { steps: 6, capK: 0.95 }), look({ fill: c(t), inkW: 1.1, inkHeavy: 1.8 })); f.flat(ell(add(e, [0.4, -w * k * 0.16]), w * k * 0.36, w * k * 0.22, 0.1, 8), lt, { op: 0.45 }); f.line([add(e, [4.6 * k, -w * k * 0.42]), add(e, [5.6 * k, 0]), add(e, [4.8 * k, w * k * 0.36])], 0.9, INK, { op: 0.5 }); }
  const d = f.part(m([[212, 774], [216, 767], [226, 763], [238, 764], [252, 763], [266, 756], [280, 744], [300, 738], [300, 791], [262, 791], [238, 790.5], [224, 789], [216, 784], [213, 779]]), look({ inkW: 1.4, inkHeavy: 2.6 }));
  R.clip(f, d, () => { f.flat(m(ell([226, 770], 9, 5, 0, 12)), lt, { op: 0.3 }); f.flat(m([[232, 767], [248, 769], [264, 763], [270, 772], [252, 779], [236, 776]]), '#6e4c40', { op: 0.32 }); f.stroke(m([[236, 768], [250, 771], [264, 765]]), 2.6 * k, INK, { op: 0.4 }); f.line(m([[219, 771], [224, 777], [222, 785]]), 1, INK, { op: 0.4 }); f.flat(m([[214, 786], [250, 784], [300, 782], [300, 796], [214, 796]]), '#3a2420', { op: 0.4 }); }); }
const along = (pts, step) => { const C = R.spline(pts, 10), r = []; let d = 0, s = 0; for (let i = 0; i < C.length - 1; i++) { const L = E.len(sub(C[i + 1], C[i])) || 1e-6, u = mul(sub(C[i + 1], C[i]), 1 / L); for (; s < L; s += step) r.push({ p: add(C[i], mul(u, s)), d: u }); s -= L; } return r; };
function chain(f, pts, w = 6, o = {}) {
  const L = w * 1.5, q = along(pts, L), c = o.col || '#5e6266'; if (o.cast) f.line(q.map(v => add(v.p, [2, 4])), w, '#0c0809', { op: 0.35 });
  q.forEach((v, i) => { if (i % 2) { const e = ell(v.p, L * 0.7, w * 0.52, Math.atan2(v.d[1], v.d[0]), 12); f.line([...e, e[0]], 3.4, INK); f.line([...e, e[0]], 1.9, c); f.line(e.slice(7, 11), 1, '#a8acb0', { op: 0.8 }); } else { const a = add(v.p, mul(v.d, -L * 0.62)), b = add(v.p, mul(v.d, L * 0.62)); f.line([a, b], w * 0.5 + 2.4, INK, { straight: true }); f.line([a, b], w * 0.5, mix(c, '#000', 0.18), { straight: true }); f.line([a, b].map(z => add(z, [-0.5, -0.8])), 0.9, '#9a9ea2', { straight: true, op: 0.8 }); } });
  return q;
}
module.exports = { from, press, pal, soft, handShade, plateHand, bareHand, wrapGrip, soleFoot, along, chain };
