// World VI, the Stormwrack Coast: what its redrawn wreckers, harpies and beasts share (2026-12-23). A new file; no older kit is changed.
// Bodies come from kit_fleet2 solid() (a form built in the round, lit in five tones) and kit_fleet_men sailor(). Here: the coast's tones,
// the burn a strike leaves in skin, ship's lanterns, plumage, and what the sea grows (from kit_foe2).
'use strict';
const M = require('./kit_fleet_men');
const F2 = require('./kit_foe2'), F3 = require('./kit_foe3');
const { K, E, INK, T, solid, cap, egg, folds, clipDraw, sk5, dim, tint } = M;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

const C = {
  skin: ['#e9cdaa', '#c79f7d', '#987058', '#5f4542', '#302630'],       // a man who has lived in the wind
  drown: ['#dfe4d6', '#b4bdb6', '#838f98', '#535b78', '#2a2d46'],
  wool: ['#c3beb2', '#97928a', '#6a6663', '#43424a', '#22232b'],
  woolD: ['#8a8880', '#66655f', '#474747', '#2d2e34', '#17181e'],
  cap: ['#7f8a8e', '#5a656b', '#3e474e', '#282e36', '#15181e'],
  slop: ['#a29a88', '#766f61', '#524d45', '#343231', '#1c1b1f'],
  tar: T.tar, leather: T.leather, oak: T.oak, iron: T.iron, linen: T.linen,
  oil: ['#8b9284', '#565d52', '#363c36', '#212621', '#101311'],        // oilskin, wet
  navy: ['#98a2b4', '#6a7489', '#474f64', '#2c3246', '#171a28'],
  plume: ['#a9b4bd', '#76828d', '#4d5863', '#2f3742', '#181c25'],      // slate feathers
  plumeP: ['#eef1ee', '#c6cdcd', '#929ca3', '#5d6774', '#323a48'],     // the pale ones
  harpy: ['#ece3d2', '#cabcaa', '#978a86', '#5e5564', '#302c40'],      // wind-bleached skin
  slate: ['#aab5bd', '#77838e', '#4e5964', '#2f3743', '#171b24'],
  rust: ['#d09a6a', '#9c6440', '#6b4230', '#432a24', '#231718'],
  brass: ['#ecd592', '#b59a58', '#7d673c', '#4c3e2a', '#28201a'],
  gold: ['#ffeeb0', '#d9b455', '#9c7a34', '#5f4824', '#302418'],
  hide: ['#a7a097', '#7b746e', '#57514f', '#383539', '#1d1c22'],
  hair: ['#b9bab4', '#83868a', '#565a63', '#343842', '#191b23'],
  hairB: ['#8f7d68', '#665646', '#463a30', '#2b2422', '#161316'],
};
const LAMP = { hot: '#fffbe6', core: '#fbe79a', mid: '#e2b346', edge: '#9a6a22', dark: '#4b3214' };

// ---- where lightning has gone through skin: a fern of burns from one point, each branch curling away from its stem and forking.
// raised pale scar with a burnt channel in it. p from, a direction, L length; col the channel, lit the raised edge
function fern(f, p, a, L, w = 3, o = {}) {
  const col = o.col || '#5b2630', lit = o.lit ?? '#f0cdb4', stem = (q, t, l, ww, d, sg) => {
    const n = Math.max(4, Math.round(l / (o.seg || 9))), run = [q]; let c = q, b = t;
    for (let i = 0; i < n; i++) { b += (f.r() - 0.5) * 0.55 + sg * 0.05; c = add(c, rot([l / n, 0], b)); run.push(c); }
    if (lit) f.stroke(run.map(v => add(v, mul(f.L, ww * 0.5))), ww * 1.5, lit, { op: o.lop ?? 0.55, taper: 'start' }); f.stroke(run, ww, col, { op: o.op ?? 0.85, taper: 'start' });
    if (d < (o.depth ?? 2)) for (let i = 1; i < n; i++) { const t2 = i / n, s = (i % 2 ? 1 : -1); if (f.r() < (o.skip ?? 0.18)) continue; stem(run[i], b * 0.3 + t * 0.7 + s * (0.62 + f.r() * 0.35), l * (0.5 - 0.3 * t2) * (0.7 + f.r() * 0.6), ww * 0.58, d + 1, s); }
  };
  stem(p, a, L, w, 0, o.bend ?? 0.6);
}
// ---- a small crooked thread of light with a dark core line: what jumps between iron things here. Short, forked, never a beam
function spark(f, a, b, w = 3, o = {}) {
  const n = o.n || 6, d = sub(b, a), l = E.len(d), m = norm([-d[1], d[0]]), run = [a]; for (let i = 1; i < n; i++) run.push([...add(lerp(a, b, i / n), mul(m, (f.r() - 0.5) * l * (o.j ?? 0.26))), 1]); run.push(b);
  f.line(run, w * 2.4, LAMP.mid, { op: 0.35, straight: true }); f.line(run, w, LAMP.core, { straight: true }); f.line(run, w * 0.4, '#ffffff', { straight: true });
  if (o.fork !== false && n > 3) { const i = 2 + Math.floor(f.r() * (n - 3)), e = add(run[i], add(mul(norm(d), l * 0.22), mul(m, (f.r() < 0.5 ? 1 : -1) * l * 0.16))); f.line([run[i], [...lerp(run[i], add(e, [3, -3]), 0.5), 1], e], w * 0.65, LAMP.core, { straight: true }); }
}
// ---- a SHIP'S LANTERN of tinned iron, hung by its bail. top: where the bail is held; h: from there to its foot. Round body: the far posts
// show through the glass, the near ones cross it, hoops bow with the round. o.w half width, o.n posts, o.lit, o.tones, o.crack
function lantern(f, top, h, o = {}) {
  const X = top[0], w = o.w || h * 0.2, t = o.tones || C.iron.map(c => mix(c, '#5a3a28', 0.22)), y = k => top[1] + h * k, q = (a, k) => [X + a * w, y(k)], dip = w * 0.24, S = { step: Math.max(1.8, h / 60), pen: Math.max(0.8, h / 150), soft: 4, hatch: h / 22 };
  const bl = [q(-0.86, 0.38), q(-0.94, 0.22), q(-0.5, 0.05), q(0, 0), q(0.5, 0.05), q(0.94, 0.22), q(0.86, 0.38)]; f.line(bl, h * 0.05, INK); f.line(bl, h * 0.026, t[1]); f.line(bl.slice(2, 6).map(p => add(p, [0.4, -h * 0.006])), h * 0.009, t[0]);
  if (o.glow !== false) F3.glow(f, q(0, 0.6), h * (o.gr || 0.95), h * (o.gr || 0.95), LAMP.mid, o.go ?? 0.4);
  // glass: the light sits low and white and dies toward the edges and the smoked top
  const gl = [q(-0.72, 0.4), q(-0.95, 0.52), q(-0.98, 0.66), q(-0.8, 0.82), [X, y(0.82) + dip * 0.7], q(0.8, 0.82), q(0.98, 0.66), q(0.95, 0.52), q(0.72, 0.4), [X, y(0.4) + dip * 0.5]];
  f.flat(gl, LAMP.edge, { stroke: INK, sw: h * 0.022 });
  clipDraw(f, E.smooth(gl), () => { f.flat(ell(q(0, 0.66), w * 0.94, h * 0.19, 0, 18), LAMP.mid); f.flat(ell(q(0.02, 0.69), w * 0.68, h * 0.14, 0, 16), LAMP.core); f.flat(ell(q(0.02, 0.71), w * 0.36, h * 0.09, 0, 14), LAMP.hot);
    f.flat([q(-1.1, 0.36), q(1.1, 0.36), q(1.0, 0.47), q(0.4, 0.5), q(0, 0.48), q(-0.5, 0.52), q(-1.0, 0.48)], LAMP.dark, { op: 0.75 });
    for (const a of [-0.38, 0.3]) f.line([q(a * 0.86, 0.38), q(a * 1.05, 0.6), q(a * 0.9, 0.83)], w * 0.07, LAMP.edge, { op: 0.8 });          // the far posts
    // what burns in it: a strike that never went out
    f.flat([q(-0.1, 0.84), q(-0.08, 0.76), q(0.12, 0.76), q(0.14, 0.84)], '#3a2814'); f.line([q(0.02, 0.77), q(-0.12, 0.7), q(0.1, 0.64), q(-0.06, 0.57), q(0.08, 0.5)].map(p => [...p, 1]), w * 0.17, '#ffffff', { straight: true }); f.line([q(0.1, 0.64), q(0.38, 0.6), q(0.5, 0.53)].map(p => [...p, 1]), w * 0.08, '#ffffff', { straight: true }); f.line([q(-0.12, 0.7), q(-0.4, 0.66), q(-0.6, 0.7)].map(p => [...p, 1]), w * 0.07, '#ffffff', { straight: true });
    f.stroke([q(-0.8, 0.5), q(-0.84, 0.62), q(-0.7, 0.76)], w * 0.12, '#fff4cf', { op: 0.7 });
    if (o.crack !== false) { const c = q(0.62, 0.8); f.line([c, q(0.5, 0.7), q(0.66, 0.6), q(0.56, 0.52)].map(p => [...p, 1]), 1.3, INK, { op: 0.75, straight: true }); f.line([q(0.5, 0.7), q(0.24, 0.66)], 1, INK, { op: 0.6 }); } });
  const n = o.n || 3; for (let i = 0; i < n; i++) { const a = n > 1 ? -0.78 + 1.56 * i / (n - 1) : 0, L = [q(a * 0.94, 0.385), q(a * 1.24, 0.53), q(a * 1.24, 0.68), q(a * 1.0, 0.85)]; f.line(L, w * 0.2, INK); f.line(L, w * 0.105, t[2]); f.line(L.map(p => add(p, [w * 0.02, 0])), w * 0.035, t[0], { op: 0.75 }); }
  for (const k of o.hoops || [0.61]) { const L = [q(-1.0, k), [X - w * 0.5, y(k) + dip * 0.75], [X, y(k) + dip], [X + w * 0.5, y(k) + dip * 0.75], q(1.0, k)]; f.line(L, w * 0.19, INK); f.line(L, w * 0.1, t[2]); f.line(L.slice(1, 5).map(p => add(p, [0, -w * 0.025])), w * 0.03, t[0], { op: 0.8 }); }
  // foot: the oil pan, its rim, a filler cap; then the hood: a vented cone under a chimney
  const rust = r => () => { for (let i = 0; i < r; i++) { const p = [X + (f.r() - 0.5) * w * 2.2, y(0.84) + f.r() * h * 0.16]; f.flat(ell(p, 2 + f.r() * w * 0.16, 1.5 + f.r() * w * 0.12, f.r() * 3, 7), i % 2 ? C.rust[1] : C.rust[2], { op: 0.5 }); } };
  solid(f, [cap([q(-0.82, 0.9), [X, y(0.9) + dip * 0.6], q(0.82, 0.9)], [h * 0.062, h * 0.075, h * 0.062], 1)], t, Object.assign({}, S, { after: rust(10) }));
  { const L = [q(-1.02, 0.845), [X - w * 0.5, y(0.845) + dip * 0.8], [X, y(0.845) + dip], [X + w * 0.5, y(0.845) + dip * 0.8], q(1.02, 0.845)]; f.line(L, h * 0.05, INK); f.line(L, h * 0.028, t[1]); f.line(L.slice(1, 5).map(p => add(p, [0, -h * 0.006])), h * 0.008, t[0]); }
  { const hood = [q(-1.12, 0.4), q(-0.8, 0.32), q(-0.42, 0.24), q(-0.34, 0.17), q(0.34, 0.17), q(0.42, 0.24), q(0.8, 0.32), q(1.12, 0.4), [X + w * 0.6, y(0.4) + dip * 0.9], [X, y(0.4) + dip * 1.15], [X - w * 0.6, y(0.4) + dip * 0.9]].map(p => p.slice(0, 2));
    solid(f, [cap([q(-0.1, 0.2), q(0, 0.3), [X, y(0.42)]], [w * 0.36, w * 0.72, w * 1.12], 0.9), cap([q(0, 0.12), q(0, 0.22)], [w * 0.3, w * 0.36], 1)], t, Object.assign({}, S, { within: [[...hood.slice(0, 3), q(-0.36, 0.09), q(0.36, 0.09), ...hood.slice(5)]], after: rust(6) }));
    for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.31, p = [X + a * w, y(0.335) + dip * 0.7 * (1 - a * a)]; f.flat([add(p, [-w * 0.055, -h * 0.012]), add(p, [w * 0.05, -h * 0.014]), add(p, [w * 0.065, h * 0.016]), add(p, [-w * 0.065, h * 0.018])], '#120d0c'); f.line([add(p, [-w * 0.06, h * 0.022]), add(p, [w * 0.06, h * 0.02])], 1, LAMP.mid, { op: 0.8 }); }
    const c = [q(-0.44, 0.105), [X, y(0.105) + dip * 0.3], q(0.44, 0.105)]; f.line(c, h * 0.05, INK); f.line(c, h * 0.028, t[1]); }
  return { q };
}
// ---- a sea boot up on its toes, heel off the ground. Kp top of the shaft, A ankle, H the heel's sole, B the ball's sole, Tt the toe's tip (on the ground)
function bootToe(f, Kp, A, H, B, Tt, r, tones, bones, o = {}) {
  const e = norm(sub(B, H)), m = [e[1], -e[0]], n = m[1] < 0 ? m : mul(m, -1), g = norm(sub(Tt, B)), gn = [g[1], -g[0]], gm = gn[1] < 0 ? gn : mul(gn, -1), F0 = E.len(sub(B, H)), up = (p, v, w = n) => add(p, mul(w, v)), d = norm(sub(A, Kp));
  const Ms = [cap([Kp, lerp(Kp, A, 0.5), lerp(Kp, A, 0.92)], [r, r * 0.88, r * 0.7]), cap([A, up(H, r * 0.42)], [r * 0.7, r * 0.46]), cap([lerp(A, B, 0.1), up(lerp(H, B, 0.6), r * 0.4), up(B, r * 0.34, gm), up(lerp(B, Tt, 0.7), r * 0.26, gm)], [r * 0.66, r * 0.5, r * 0.42, r * 0.33]),
    ...folds([[[up(A, r * 0.6, mul(d, -1)), A, add(A, mul(n, r * 0.7))].map((p, i) => add(p, mul(e, (i - 1) * r * 0.6))), r * 0.1, 1], [[up(B, r * 0.95), up(B, r * 0.5), up(B, r * 0.06)], r * 0.1, 1], [[add(up(B, r * 0.9), mul(e, -9)), add(up(B, r * 0.45), mul(e, -7)), add(up(B, r * 0.05), mul(e, -9))], r * 0.09, 1]], f.L)];
  const sole = [[...H, 1], [...B, 1], [...Tt, 1]], cu = norm(add(d, e)), far = 400;
  share(f, () => { solid(f, Ms, tones, Object.assign({ within: [[add(H, mul(e, -far)), H, B, add(Tt, mul(g, far)), add(Tt, [far, -far]), add(A, [0, -far * 2]), add(H, [-far, -far])].map(p => [...p.slice(0, 2), 1])], open: p => E.len(sub(p, Kp)) < r * 0.85, soft: 8, step: 2.8, pen: 1.2 }, o)); }, [[bones[0], [half(A, mul(cu, -1), r * 0.5), half(add(A, mul(e, r * 0.75)), mul(e, -1), 0)]], [bones[1], half(A, cu, r * 0.5)]]);
  f.bone(bones[1]); const he = lerp(H, B, 0.3), th = r * 0.2; f.flat([add(H, mul(e, -r * 0.3)), he, add(he, mul(n, -th * 1.5)), add(add(H, mul(e, -r * 0.3)), mul(n, -th * 1.5))].map(p => [...p, 1]), '#17141a', { stroke: INK, sw: 1.6 }); f.flat([lerp(H, B, 0.45), B, add(Tt, mul(g, 2)), add(Tt, mul(gm, -th * 0.8)), add(B, mul(gm, -th * 0.8)), add(lerp(H, B, 0.5), mul(n, -th * 0.6))], '#17141a', { stroke: INK, sw: 1.6 });
}
// ---- the glow of a lamp on whoever stands by it: a warm plane with an edge, laid inside an outline already drawn
const lit = (f, d, pts, op = 0.4, col = LAMP.mid) => clipDraw(f, d, () => f.flat(pts, col, { op, blend: 'soft-light' }));

// ---- a CRAG: sea-stack rock built from its broken faces. planes: [[points], tone 0..4, grain angle]; out: the outline (inked heavy). Each face has its
// own grain, chips along its edges and pits; edges between a light face and a dark one catch the light
function crag(f, out, planes, t, o = {}) {
  const k = o.k || 1, P = v => v.map(p => [...p.slice(0, 2), 1]); f.flat(P(out), t[3], { stroke: INK, sw: 5 * k });
  clipDraw(f, 'M' + out.map(p => p[0] + ',' + p[1]).join('L') + 'Z', () => { for (const [p, i, a] of planes) { const b = E.bbox(p), c = p.reduce((s, q) => add(s, mul(q, 1 / p.length)), [0, 0]), d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], L = Math.max(b[2] - b[0], b[3] - b[1]); f.flat(P(p), t[i]);
      clipDraw(f, 'M' + p.map(q => q[0] + ',' + q[1]).join('L') + 'Z', () => { const m = Math.round(L / (15 * k)); for (let j = 0; j < m * 2.4; j++) { const q = add(c, add(mul(d, (f.r() - 0.5) * L * 1.2), mul(n, (f.r() - 0.5) * L))), l = (18 + f.r() * 70) * k; f.stroke([q, add(add(q, mul(d, l * 0.5)), mul(n, (f.r() - 0.5) * 9 * k)), add(q, mul(d, l))], (2 + f.r() * 4) * k, t[f.r() < 0.62 ? Math.min(4, i + 1) : Math.max(0, i - 1)], { op: 0.5 }); }
        for (let j = 0; j < m; j++) { const q = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])], r = (2 + f.r() * 6) * k; f.flat([add(q, [-r, 0]), add(q, [-r * 0.3, -r * 0.7]), add(q, [r, -r * 0.2]), add(q, [r * 0.4, r * 0.6])].map(v => [...v, 1]), t[Math.min(4, i + 1)], { op: 0.6 }); }
        // the face spalled: chips off its edges showing the next bed of stone, short benches across it, cracks that start at an edge
        for (let j = 0; j < p.length; j++) { const A0 = p[j], B0 = p[(j + 1) % p.length], l = E.len(sub(B0, A0)); for (let z = 10 * k; z < l - 14 * k; z += (26 + f.r() * 46) * k) { if (f.r() < 0.3) continue; const w = (12 + f.r() * 34) * k, q0 = lerp(A0, B0, z / l), q1 = lerp(A0, B0, Math.min(1, (z + w) / l)), inn = norm(sub(c, lerp(q0, q1, 0.5))), h = (7 + f.r() * 24) * k, r0 = add(lerp(q0, q1, 0.15 + f.r() * 0.2), mul(inn, h * (0.5 + f.r() * 0.5))), r1 = add(lerp(q0, q1, 0.6 + f.r() * 0.3), mul(inn, h)), up = f.r() < 0.5; f.flat([q0, r0, r1, q1].map(v => [...v, 1]), t[Math.max(0, Math.min(4, i + (up ? -1 : 1)))], { op: 0.8 }); f.line([q0, r0, r1, q1].map(v => [...v, 1]), 1.8 * k, INK, { op: 0.6, straight: true }); if (!up) f.line([r0, r1].map(v => add(v, [0, 2.4 * k])), 2 * k, t[Math.max(0, i - 1)], { op: 0.7, straight: true }); } }
        for (let j = 0; j < Math.max(2, m * 0.5); j++) { const q = add(c, add(mul(d, (f.r() - 0.5) * L * 0.8), mul(n, (f.r() - 0.5) * L * 0.8))), l = (30 + f.r() * 60) * k, e = [q, add(q, add(mul(n, l * 0.4), mul(d, 3 * k))), add(q, add(mul(n, l * 0.75), mul(d, -5 * k))), add(q, mul(n, l))].map(v => [...v, 1]); f.line(e, 2.4 * k, INK, { op: 0.6, straight: true }); f.line(e.map(v => add([v[0], v[1]], [2 * k, 2.6 * k])), 2 * k, t[Math.max(0, i - 1)], { op: 0.55, straight: true }); }
        if (o.cracks !== false) for (let j = 0; j < 2; j++) { const q = lerp(p[j * 2 % p.length], p[(j * 2 + 1) % p.length], 0.3 + f.r() * 0.4), v = sub(c, q); M.crack(f, q, Math.atan2(v[1], v[0]) + (f.r() - 0.5) * 0.6, E.len(v) * (0.7 + f.r() * 0.6), 3 * k, '#0d1017'); }
        if (i > 2) for (let j = 0; j < m * 1.6; j++) { const q = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])]; f.stroke([q, add(q, rot([24 * k, 3], a + 0.9))], 2 * k, INK, { op: 0.5 }); } });
      for (let j = 0; j < p.length; j++) { const A0 = p[j], B0 = p[(j + 1) % p.length], l = E.len(sub(B0, A0)), run = [A0]; for (let s = 1; s < l / (24 * k); s++) run.push([...add(lerp(A0, B0, s / (l / (24 * k))), [(f.r() - 0.5) * 6 * k, (f.r() - 0.5) * 6 * k]), 1]); run.push(B0); f.line(run, 2 * k, INK, { op: 0.75, straight: true }); if (i < 2) f.line(run.map(q => add([q[0], q[1]], mul(sub(c, q), 3 * k / Math.max(20, E.len(sub(c, q)))))), 2.2 * k, t[0], { op: 0.7, straight: true }); } }
    if (o.after) o.after(); });
  const n = out.length; for (let j = 0; j < n; j++) { const a = out[j], b = out[(j + 1) % n]; f.line([a, lerp(a, b, 0.5), b], (b[0] < a[0] || b[1] > a[1] ? 6 : 4) * k, INK, { straight: true }); }
}
const { half, share } = M;
module.exports = Object.assign({}, M, F2, { crag, bootToe, F2, F3, C, LAMP, fern, spark, lantern, lit, solid: M.solid, rope: F2.rope, chain: F2.chain, head: M.head, fist: M.fist, hand: M.hand, fold: M.fold, glow: F3.glow, water: F3.water, foamLine: F3.foamLine, jet: F3.jet, splash: F3.splash, rnd: F3.rnd, drip: F3.drip, tidy: F3.tidy });
