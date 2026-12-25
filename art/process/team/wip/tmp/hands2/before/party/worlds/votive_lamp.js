// The abbey's crypt, the Votive Skull: small additions to a drawing already near the mark (2026-12-22, to art/process/GRADING.md).
// The skull, its fire and its candles are crypt.js's own; this lays on what three hundred years of being prayed to would leave.
//   - It is a painted skull, as ossuaries kept them: a wreath of ivy across the brow and the brother's name under it, worn.
//   - The wax has buried it: thick old runs over the temple and down past the cheek, grey below, yellow where it is fresh.
//   - A crack from the temple; a thread of a relic label still sealed to the jaw.
'use strict';
const K = require('../kit');
const Q = require('./kit_foe2');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell } = E;
const { clip, tube } = Q;
function votiveSkull() {
  const f = require('./crypt').votiveSkull(), SC = [298, 296], R = 98, at = (u, v) => [SC[0] + u * R, SC[1] + (v < 0 ? v * 0.84 : v) * R], A = l => l.map(q => q.length > 2 ? [...at(q[0], q[1]), 1] : at(...q));
  // ---- the painting on the brow
  f.bone('skull');
  { const G = '#4e5a34', stem = A([[0.02, -0.2], [0.18, -0.29], [0.36, -0.32], [0.54, -0.29], [0.7, -0.2]]); f.line(stem, 2.4, '#3c4628', { op: 0.85 }); const C = Q.spline(stem, 5); for (let i = 1; i < C.length - 1; i += 2) for (const s of [-1, 1]) { const p = C[i], d = E.norm(sub(C[i + 1], C[i - 1])), n = mul([-d[1], d[0]], s), q = add(p, add(mul(n, 4), mul(d, 2))), F = (x, y) => add(q, add(mul(d, x), mul(n, y))); if ((i * 7 + s) % 11 === 3) continue; f.flat([F(-2, -2), F(-5, 3), F(-1, 4), F(1, 9), F(4, 4), F(7, 3), F(4, -2)], i % 4 === 1 ? G : '#6a7442', { op: 0.85, stroke: '#2c3018', sw: 0.8 }); } for (const [u, v] of [[0.2, -0.36], [0.5, -0.37], [0.62, -0.31]]) f.flat(ell(at(u, v), 2.6, 2.4, 0, 7), '#7a2a20', { op: 0.9 });
    // his name, in the brown ink they used; written for the mirror
    const w = (t, u, v, s) => { const g = { F: [[[0, 1], [0.1, 0]], [[0.08, 0.04], [0.5, 0.0]], [[0.06, 0.45], [0.38, 0.42]]], R: [[[0, 1], [0.08, 0]], [[0.08, 0], [0.46, 0.14], [0.08, 0.5], [0.5, 1]]], A: [[[0, 1], [0.28, 0], [0.56, 1]], [[0.12, 0.62], [0.44, 0.62]]], N: [[[0, 1], [0.04, 0], [0.48, 1], [0.52, 0]]], S: [[[0.46, 0.1], [0.12, 0.1], [0.36, 0.5], [0.4, 0.9], [0.02, 0.92]]], E: [[[0.46, 0], [0.06, 0], [0.0, 1], [0.44, 1]], [[0.04, 0.5], [0.36, 0.5]]], L: [[[0.06, 0], [0, 1], [0.42, 1]]], M: [[[0, 1], [0.08, 0], [0.3, 0.7], [0.54, 0], [0.6, 1]]], '.': [[[0.1, 0.94], [0.14, 1]]] }; let x = u; for (const c of t) { if (g[c]) for (const p of g[c]) f.line(p.map(q => add(at(x, v), [-q[0] * s, q[1] * s + (x - 0.4) * (x - 0.4) * 24])), 1.7, '#4a2a18', { op: 0.8, straight: true }); x -= c === ' ' ? 0.05 : c === '.' ? 0.05 : 0.072; } };
    w('FR. ANSELM', 0.72, -0.2, 9); }
  f.line(A([[0.16, -0.5], [0.1, -0.36], [0.15, -0.26], [0.04, -0.12], [0.08, 0.0]]), 2, INK, { op: 0.8 }); f.line(A([[0.1, -0.36], [0.0, -0.32]]), 1.5, INK, { op: 0.7 });
  // ---- the old wax: sheets of it, one over another, following the round of the head and hanging clear below the cheek
  f.bone('candles');
  const run = (c, ws, col, sh) => { const T = tube(c.map(q => at(...q)), ws, { curve: true, steps: 6 }), n = T.S.length, e = T.S[n - 1].c, r = ws[ws.length - 1] / 2, cap = [[-0.95, 0.5], [-0.6, 1.25], [0, 1.6], [0.6, 1.25], [0.95, 0.5]].map(k => add(e, [k[0] * r, k[1] * r])), L = T.poly.slice(0, n), Rr = T.poly.slice(n), left = L[0][0] < Rr[n - 1][0], p = left ? [...L, ...cap, ...Rr] : [...L, ...cap.slice().reverse(), ...Rr];
    const d = f.part(p, { fill: col, shadow: sh, light: '#f7e6b8', shade: 0.3, maxShade: 5, inkW: 0, inkHeavy: 0, cast: true, castOp: 0.4, hatch: false }); clip(f, d, () => { f.stroke(T.run(0.3, c.length - 1.1, 0.35), Math.min(3.4, ws[1] * 0.14), '#fff4d6', { op: 0.65 }); f.stroke(T.run(0.2, c.length - 1, -0.55), ws[1] * 0.2, sh, { op: 0.5 }); });
    f.line([...L.slice(2), ...(left ? cap : cap.slice().reverse()), ...Rr.slice(0, n - 2)], 1.9, INK); f.flat(ell(add(e, [-r * 0.3, r * 0.4]), r * 0.24, r * 0.36, 0, 7), '#fffaf0', { op: 0.9 }); };
  run([[-0.34, -0.8], [-0.36, -0.5], [-0.35, -0.1], [-0.3, 0.2]], [38, 22, 10, 12], '#c9ab6a', '#6e5226'); run([[-0.08, -0.84], [-0.08, -0.52], [-0.02, -0.16], [0.03, 0.16], [0.05, 0.36]], [44, 27, 15, 8, 13], '#dabf80', '#80612e'); run([[-0.54, -0.68], [-0.56, -0.44], [-0.55, -0.24]], [24, 12, 11], '#dabf80', '#80612e'); run([[0.1, -0.84], [0.1, -0.7], [0.11, -0.58]], [26, 11, 11], '#e6cf98', '#8f7038');
  // ---- a strip of the label that said whose head it was, still under its seal
  f.bone('jaw'); { const p = at(0.24, 1.36), d = f.part([add(p, [-9, -4]), add(p, [8, -5]), add(p, [10, 26]), [...add(p, [6, 44]), 1], add(p, [1, 36]), [...add(p, [-5, 48]), 1], add(p, [-8, 24])], { fill: '#c2b083', shadow: '#5e4e30', light: '#ead9ac', shade: 0.35, maxShade: 4, inkW: 1.4, inkHeavy: 2.4, hatch: false }); clip(f, d, () => { for (const y of [8, 14, 20, 26, 32]) f.line([add(p, [-6, y]), add(p, [-1, y + 0.6]), add(p, [6, y - 0.4])], 1.3, '#4a2a18', { op: 0.75, dash: '3 1.6' }); }); f.part([add(p, [-9, -6]), add(p, [-3, -11]), add(p, [5, -10]), add(p, [10, -3]), add(p, [7, 4]), add(p, [-2, 6]), add(p, [-9, 2])], { fill: '#7a2a20', shadow: '#33100c', light: '#b8553f', shade: 0.4, maxShade: 3, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); f.line([add(p, [-3, -4]), add(p, [4, -3])], 1.2, '#d98a6e', { op: 0.7 }); f.line([add(p, [0, -7]), add(p, [1, 2])], 1.2, '#d98a6e', { op: 0.7 }); }
  return f;
}
module.exports = { votiveSkull, heroes: [{ key: 'votive_lamp', name: 'Votive Skull', tier: 'small', w: 600, h: 820, flip: true, build: votiveSkull }] };
