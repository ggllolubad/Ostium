// The three blades a Duelist can be given (data/run.json), for his forward hand: the base and the Bladedancer (whose second rapier stays his own).
// Two layers each, as his own rapier has: what lies behind the glove and what comes round in front of it.
'use strict';
const K = require('./kit_held'), G = require('../gear');
const { E, INK, at, wire, blade, wound, clip, stain, GREEN, S } = K, { add, mul, lerp, mix, ell } = E;
const GH = [444, 396], A = Math.atan2(518 - 396, 588 - 446), Q = at(GH, A);   // the guard and the lie of his own rapier (dirAC.js duelist)
const fig = seed => { const f = K.figure(seed, ['back', 'front'], [428, 386]); return f; };

// ------------------------------------------------------------------ NOTCHED RAPIER: an old campaigner's blade, bitten all along by other men's, in a gone-green swept hilt
function notchedRapier() {
  const f = fig(7401), col = '#84794c';
  f.bone('back');
  const b = blade(f, Q, 0, 192, t => (6 - 3 * t) * Math.min(1, (1 - t) / 0.07), () => 0, { ridge: 0.05, nicks: [[0.14, -1, 1.9], [0.27, -1, 5.4], [0.52, 1, 5], [0.585, -1, 1.8], [0.7, -1, 4.4]] });
  clip(f, b.pg, () => { for (const [t, v, l] of [[0.08, 2, 7], [0.2, -3, 9], [0.36, 1, 12], [0.4, -4, 6], [0.46, 3, 8], [0.64, 0, 10], [0.79, -2, 7], [0.86, 1, 6]]) { const p = Q(192 * t, v), q = add(p, [l * 0.55, l * 0.1]); f.line([p, q], 1.1, INK, { op: 0.7, straight: true }); f.line([add(p, [0.6, 1]), add(q, [0.6, 1])], 0.8, '#eef2f5', { op: 0.6, straight: true }); } }, 0.35);   // the rest only scratched it
  stain(f, b.pg, Q(30, 0), 16, 5, ['#6e4a30', '#5a3a26'], 0.35, 0.35); clip(f, b.pg, () => f.spatter(Q(150, 0), 22, 14), 0.35);
  f.part([Q(-1, -8), Q(13, -6.5), Q(15, 0), Q(13, 6.5), Q(-1, 8)], { fill: mix(col, '#000', 0.2), ...K.small });   // the ricasso's collar
  G.rapierHilt(f, GH, A, 20, col, { only: 'back', w: 3 });
  f.bone('front');
  G.rapierHilt(f, GH, A, 20, col, { only: 'front', w: 3.2 });
  for (const [p, a] of [[Q(0, -21), 4.6], [Q(-4, 23), 4], [Q(-33, 5), 5.6]]) { f.part(ell(p, a, a, 0, 10), { fill: col, ...K.small }); f.line([add(p, [-1.6, -1.8]), add(p, [0.4, -2.2])], 1.2, '#e6dcae', { op: 0.8 }); }
  for (const [u, v] of [[2, -14], [0, 10], [-18, 21], [8, 13], [-26, 16], [1, -4]]) f.flat(ell(Q(u, v), 2.2, 1.4, u, 7), GREEN[Math.abs(u) % 4], { op: 0.8 });
  return K.steady(f, ['back', 'front']);
}

// ------------------------------------------------------------------ STORMGLASS BLADE: a sabre of blue sea-glass with a bolt that never went out caught inside it
function stormglass() {
  const f = fig(7402), br = '#a07c3a';
  const cv = t => -30 * Math.pow(t, 1.8) + 6 * Math.sin(t * 3), hw = t => (6.8 + 2.4 * Math.sin(t * 2.6)) * Math.min(1, Math.pow((1 - t) / 0.3, 0.75));
  f.bone('back');
  K.glowLine(f, [0.1, 0.35, 0.6, 0.85].map(t => Q(190 * t, cv(t))), 20, '#8fc8dc', 0.14);
  const b = blade(f, Q, 4, 186, hw, cv, { ridge: -0.1, lit: '#5b96b8', dark: '#1f4666', white: '#e4fbff', shine: 1.8, hatch: false });
  clip(f, b.pg, () => {
    for (let i = 0; i < 6; i++) { const t = 0.08 + i * 0.15; f.flat([Q(190 * t, cv(t) + hw(t)), Q(190 * t + 16, cv(t) - hw(t)), Q(190 * t + 22, cv(t) - hw(t)), Q(190 * t + 9, cv(t) + hw(t))], i % 2 ? '#9ccfe8' : '#33688c', { op: 0.3 }); }   // flows in the glass
    f.line(b.dn.slice(2, 44).map((p, i) => lerp(p, b.mid[i + 2], 0.16)), 1.6, '#cfeef2', { op: 0.75 });   // the ground edge
    // one bolt, that forked and never went out: thin, white, brightest where it broke
    const at2 = l => l.map(([t, k]) => Q(4 + 186 * t, cv(t) + k * hw(t)));
    const z = at2([[0.03, 0.05], [0.1, -0.3], [0.17, 0.12], [0.3, -0.18], [0.35, 0.3], [0.47, -0.05], [0.58, 0.18], [0.7, -0.12], [0.8, 0.1]]), tw = [at2([[0.3, -0.18], [0.38, -0.62], [0.47, -0.55]]), at2([[0.35, 0.3], [0.42, 0.72]]), at2([[0.58, 0.18], [0.66, 0.62], [0.71, 0.58]]), at2([[0.17, 0.12], [0.23, 0.6]])], hot = z[4];
    K.glowLine(f, z, 7, '#a8dcff', 0.4); K.glow(f, hot, 15, '#e8f8ff', 0.75);
    for (const l of tw) f.line(l, 0.9, '#d8f0ff', { straight: true, op: 0.85 });
    f.line(z, 1.5, '#e4f5ff', { straight: true }); f.line(z.slice(3, 6), 2.4, '#ffffff', { straight: true }); f.flat(ell(hot, 2.6, 2.6, 0, 8), '#ffffff');
  }, 0.35);
  f.part(S([Q(-6, -10), Q(8, -9), Q(12, 0), Q(8, 9), Q(-6, 10)]), { fill: br, shade: 0.4, ...K.small }); f.line([Q(-3, -6), Q(7, -5.5)], 1.4, '#f0d898', { op: 0.8 });
  f.bone('front');
  wire(f, [Q(0, 34), Q(-20, 40), Q(-44, 33), Q(-52, 14)], 4.6, br);   // the knuckle bow
  { const p = Q(-54, 9); f.part(ell(p, 7.4, 7.4, 0, 12), { fill: '#6fa3b4', shade: 0.4, ...K.small }); f.line([add(p, [-3.4, -1.6]), add(p, [-1, -4])], 1.8, '#e4fbff', { op: 0.9 }); f.flat(ell(add(p, [2, 2.4]), 2.4, 1.6, 0.6, 8), '#b8e2ea', { op: 0.5 }); }   // the pommel, a drop of the same glass
  wire(f, [Q(3, -36), Q(-1, -16), Q(0, 0), Q(-1, 16), Q(2, 35)], 5.6, br);
  for (const v of [-38, 37]) { const p = Q(3, v); f.part(ell(p, 5.8, 5.8, 0, 12), { fill: br, shade: 0.42, ...K.small }); f.line([add(p, [-2.6, -1.8]), add(p, [-0.4, -3])], 1.4, '#f0d898', { op: 0.85 }); }
  return K.steady(f, ['back']);
}

// ------------------------------------------------------------------ WIDOWMAKER: a waved black blade that keeps the red, a widow's ring on its cross and mourning ribbon tied under it
function widowmaker() {
  const f = fig(7403), dk = '#35343c';
  f.joint('held_hang', Q(-4, 26), 'back');
  const cv = t => 4.6 * Math.sin(t * 6.283 * 3.4) * (1 - 0.55 * t), hw = t => (9.6 - 3 * t) * Math.min(1, Math.pow((1 - t) / 0.13, 0.8));
  f.bone('back');
  const b = blade(f, Q, 2, 194, hw, cv, { ridge: 0, lit: '#5d5e6a', dark: '#25242b', white: '#b9bcc8', shine: 1.3, N: 72 });
  clip(f, b.pg, () => {   // the last third is red, and stays so: it runs back in tongues along the hollows
    const n = 72, X2 = (t, k) => Q(2 + 194 * t, cv(t) + k * hw(t)), T = [], D = [];
    // how far back the red has run, over the breadth of the blade: farthest in the groove, short at the edges, in drops
    const run = [[-1, 0.8], [-0.62, 0.74], [-0.42, 0.79], [-0.2, 0.6], [-0.06, 0.4], [0.02, 0.36], [0.1, 0.43], [0.24, 0.63], [0.4, 0.7], [0.55, 0.62], [0.68, 0.71], [1, 0.78]].map(([k, t]) => X2(t, k));
    for (let i = Math.round(0.8 * n); i <= n; i++) T.push(b.up[i]); for (let i = n; i >= Math.round(0.78 * n); i--) D.push(b.dn[i]);
    f.flat([...T, ...D, ...run.slice().reverse()], '#8c1510', { op: 0.96, k: 0.6 });
    { const i0 = Math.round(0.72 * n); f.flat([...b.mid.slice(i0), ...b.dn.slice(i0 + 5).reverse(), X2(0.72, 0.4)], '#560c0a', { op: 0.85, k: 0.4 }); }
    for (const [t, k, r] of [[0.31, 0.03, 1.7], [0.26, 0, 1.1], [0.55, 0.52, 1.4], [0.52, -0.2, 1.2]]) f.flat(ell(X2(t, k), r * 1.8, r, A, 8), '#8c1510', { op: 0.95 });
    f.line(b.up.slice(Math.round(0.83 * n), n - 3).map((p, i) => lerp(p, b.mid[Math.round(0.83 * n) + i], 0.4)), 1.5, '#f08070', { op: 0.8 }); f.line([X2(0.42, 0), X2(0.52, 0), X2(0.6, 0.02)], 1, '#e06a5a', { op: 0.75 });
  }, 0.35);
  f.part([Q(-2, -8), Q(10, -7), Q(20, 0), Q(10, 7), Q(-2, 8)], { fill: mix(dk, '#fff', 0.06), ...K.small });
  f.bone('held_hang');   // the ribbon: tied round the cross, both ends free
  for (const [p, w, c] of [[[Q(-4, 26), Q(-4, 26).map((v, i) => v + [6, 16][i]), Q(-4, 26).map((v, i) => v + [1, 34][i]), Q(-4, 26).map((v, i) => v + [8, 50][i])], 9, '#3a3142'], [[Q(-4, 26), Q(-4, 26).map((v, i) => v + [-6, 14][i]), Q(-4, 26).map((v, i) => v + [-4, 28][i]), Q(-4, 26).map((v, i) => v + [-12, 40][i])], 8, '#2c2533']]) {
    const t = K.tube(p, q => w * (0.6 + 0.75 * q)), e = t.C[40], d = K.nrm(t.C, 40); t.pg.splice(41, 0, [...add(e, [0, -6]), 1]);
    f.part(t.pg, { fill: c, shade: 0.4, k: 0.4, ...K.small }); f.line(t.L.slice(4, 30).map((q, i) => lerp(q, t.C[i + 4], 0.5)), 1.2, '#6e6280', { op: 0.7 }); f.line(t.C.slice(12, 36), 0.9, INK, { op: 0.5 });
  }
  f.bone('front');
  wire(f, [Q(-8, -36), Q(1, -22), Q(2, 0), Q(1, 20), Q(-8, 34)], 7, dk);
  for (const v of [-37, 35]) f.part(ell(Q(-9, v), 5.4, 5.4, 0, 12), { fill: mix(dk, '#fff', 0.08), shade: 0.4, ...K.small });
  const r = ell(Q(-10, -47), 8, 8.6, 0.4, 16); wire(f, [...r, r[0]], 3.6, '#b08a3c');   // her ring, on a thong at the upper arm of the cross
  f.part([Q(-10, 20), Q(6, 19), Q(6, 28), Q(-10, 29)], { fill: '#3a3142', shade: 0.4, ...K.small }); f.line([Q(-7, 23), Q(4, 22.5)], 1, '#6e6280', { op: 0.8 });   // the knot
  return K.steady(f, ['back']);
}

const put = b => ({ duelist: { back: { as: '24_rapier' }, front: { as: '26_rapier' }, ...b }, duelist__bladedancer: { back: { as: '25_rapier' }, front: { as: '27_rapier' }, ...b } });
module.exports = {
  heroes: [{ key: 'w_notched_rapier', name: 'Notched Rapier', build: notchedRapier }, { key: 'w_stormglass_blade', name: 'Stormglass Blade', build: stormglass }, { key: 'w_widowmaker', name: 'Widowmaker', build: widowmaker }],
  held: { w_notched_rapier: put(), w_stormglass_blade: put(), w_widowmaker: put({ held_hang: { bone: 'rapier', after: 'hand_n', hang: 'hang' } }) },
};
