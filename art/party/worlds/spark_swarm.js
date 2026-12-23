// World V, the Spark Swarm, redrawn (2026-12-23). "Struck from the anvil and never cooled." The scale that flies off hot iron, thousands
// of hammer blows of it, has welded itself together in the air into a nest: thin curved flakes lapped like the paper of a hornets' nest,
// bronze run into the joints, a farrier's nail and a broken hammer face caught in the wall. One side has burst and shows the white heat
// inside, and out of the rent come the sparks: eight of them, each a flake of scale with a white-hot edge, flying round it on one
// tilted ring, four beyond the nest and four on our side, each dragging the light it has just spent.
// Bones as before: core, arcs, spark_1..8 (each turns about the core, so it flies its ring). Built facing right.
'use strict';
const G = require('./kit_forge2');
const { E, INK, P, HOT, clip } = G;
const { add, sub, mul, lerp, rot, mix, ell, Fig, norm } = E;
const C0 = [300, 500], GY = 790;

function sparkSwarm() {
  const f = new Fig(G.foeBase(507, { shadowTint: '#181012', mud: '#1a1412', grimeY: 99999 }));
  f.joint('core', C0).joint('arcs', C0, 'core'); for (let i = 1; i <= 8; i++) f.joint(`spark_${i}`, C0, 'core');
  const RX = 196, RY = 104, TL = -0.24, on = (a, k = 1, tl = TL, e = 1) => add(C0, rot([Math.cos(a) * RX * k, Math.sin(a) * RY * k * e], tl));

  // ---- the floor under it: scorched, littered with the scale it sheds, lit from above
  f.bone('root');
  G.floor(f, [304, GY - 6], 118, 9, { bits: 0 }); f.flat(ell([310, GY - 7], 70, 5, 0, 16), HOT.bed, { op: 0.7 }); f.flat(ell([314, GY - 7], 36, 2.8, 0, 14), HOT.mid, { op: 0.55 });
  for (let i = 0; i < 15; i++) { const x = 196 + f.r() * 216, y = GY - 11 + f.r() * 11, w = 4 + f.r() * 9, a = (f.r() - 0.5) * 0.5, q = [[-w, 1], [-w * 0.2, -w * 0.36], [w, -1], [w * 0.3, w * 0.3]].map(z => [...add([x, y], rot(z, a)), 1]); f.flat(q, '#3a3233', { stroke: INK, sw: 1.2 }); f.line([q[0], q[1]], 1.2, i % 3 ? '#8d8480' : HOT.mid, { straight: true }); }

  // ---- one spark: the flake, turned edge on to its flight, and the streak behind it. a: where on the ring, dir -1: it flies up on the right
  const spark = (n, a, s, far, rk = 1, tl = TL, e = 1, L = 0.8) => { f.bone(`spark_${n}`);
    const N = 14, tr = Array.from({ length: N + 1 }, (_, i) => on(a + L * i / N, rk * (1 - 0.12 * i / N * (n % 2 ? 1 : -0.6)), tl, e)), wd = (k, w) => { const A = [], B = [], m = Math.round(N * k); for (let i = 0; i <= m; i++) { const d = norm(sub(tr[Math.min(N, i + 1)], tr[Math.max(0, i - 1)])), q = [-d[1], d[0]], t = i / m, x = w * (1 - t) * (0.85 + 0.15 * Math.sin(i * 2.3 + n)); A.push(add(tr[i], mul(q, x))); B.push(add(tr[i], mul(q, -x))); } return [...A, ...B.reverse()]; };
    f.flat(wd(1, 5.6 * s), '#2b1710', { op: far ? 0.5 : 0.7 }); f.flat(wd(0.86, 4.6 * s), HOT.deep, { op: far ? 0.8 : 1 }); f.flat(wd(0.62, 3.5 * s), HOT.mid); f.flat(wd(0.42, 2.5 * s), HOT.hot); if (!far) f.flat(wd(0.26, 1.7 * s), HOT.white);
    // what the streak throws off as it turns: short cuts of light flung outward
    for (let i = 2; i < N; i += 2) { const p = tr[i], o = norm(sub(p, C0)), d = rot(o, (f.r() - 0.3) * 1.3), r0 = 4 + f.r() * 6, l = (5 + f.r() * 12) * s * (1 - i / N * 0.6); f.line([add(p, mul(d, r0)), add(p, mul(d, r0 + l))], 1.7 * s, i > 7 ? HOT.deep : HOT.mid, { straight: true }); if (i < 8) f.line([add(p, mul(d, r0 + l * 0.5)), add(p, mul(d, r0 + l))], 1.1 * s, HOT.white, { straight: true }); }
    const h = tr[0], hd = norm(sub(tr[0], tr[1])), F = q => add(h, rot(mul(q, s), Math.atan2(hd[1], hd[0])));
    G.aura(f, h, 25 * s, far ? 0.3 : 0.5, HOT.hot);
    const fl = [[-13, -5], [-4, -12], [7, -9], [17, -1], [10, 7], [-2, 9], [-10, 4]].map((q, i) => [...F(i === 3 ? q : [q[0] * (0.75 + f.r() * 0.6), q[1] * (0.6 + f.r() * 0.7)]), 1]); f.flat(fl, far ? '#2c2424' : '#3d3334', { stroke: INK, sw: 1.7 * s }); f.flat([[-9, -4], [-2, -9], [5, -7], [2, -1]].map(q => [...F(q), 1]), '#8c7f7a', { op: 0.8 }); f.flat([[7, -9], [17, -1], [10, 7], [6, 3], [10, -1], [4, -6]].map(q => [...F(q), 1]), HOT.hot); f.flat([[9, -6], [16, -1], [10, 5], [11, -1]].map(q => [...F(q), 1]), HOT.white); f.line([[-7, 2], [0, -1], [3, 5]].map(F), 1.8 * s, HOT.mid); };
  // no two on the same ring: each has its own reach, tilt and length of streak
  const FAR = [[2, 3.3, 0.74, 1.0, -0.42, 1.2, 0.9], [4, 4.1, 0.62, 0.84, -0.1, 1.45, 0.6], [6, 4.95, 0.8, 1.0, 0.16, 1.3, 1.05], [8, 5.8, 0.7, 0.9, -0.5, 1.1, 0.55]], NEAR = [[1, 0.2, 1.1, 0.94, 0.1, 1.2, 0.62], [3, 1.0, 1.3, 1.0, -0.36, 1.35, 1.0], [5, 2.0, 1.02, 0.84, -0.04, 1.5, 0.7], [7, 2.75, 1.16, 1.06, -0.3, 1.0, 0.9]];
  for (const [n, a, s, ...o] of FAR) spark(n, a, s, true, ...o);

  // ---- the nest
  f.bone('core');
  G.aura(f, add(C0, [26, 18]), 160, 0.26);
  // smoke of it: thin rolls that part and end
  for (const [x, y, n, w, o] of [[-22, -104, 6, 15, 0.34], [-2, -178, 5, 10, 0.22], [16, -128, 3, 7, 0.2]]) { const p = add(C0, [x, y]), q = Array.from({ length: n + 1 }, (_, i) => add(p, [Math.sin(i * 0.8 + x) * (4 + i * 2.6), -i * 14])); f.stroke(q, w, '#4b4141', { op: o }); f.stroke(q.map(z => add(z, [w * 0.2, 0])).slice(1), w * 0.35, '#8a7d78', { op: o * 0.8 }); }
  { const body = [[-98, 14], [-104, -26], [-86, -64], [-58, -96], [-14, -112], [34, -106], [72, -82], [96, -44], [104, 0], [94, 44], [70, 82], [32, 108], [-6, 122], [-40, 106], [-74, 74]].map(q => add(C0, q));
    f.flat(body, HOT.bed, { stroke: INK, sw: 5 });
    // the heat in it, seen at the rent and through every joint
    const rent = [[6, -58], [24, -66], [30, -44], [46, -40], [44, -20], [66, -14], [70, 10], [60, 22], [72, 44], [58, 66], [44, 60], [30, 84], [12, 78], [16, 54], [-2, 44], [4, 20], [-14, 8], [-4, -14], [-18, -30], [2, -36]].map(q => [...add(C0, q), 1]);
    // lapped flakes: rows round the body, the upper lying over the lower, each a curved sheet with its own turned edge
    const cx = C0[0], cy = C0[1], rows = [];
    for (let r = 6; r >= 0; r--) { const v = -0.92 + r * 0.3, w = Math.sqrt(Math.max(0.05, 1 - v * v)), n = Math.max(3, Math.round(6.6 * w)); for (let k = 0; k < n; k++) { const u = ((k + (r % 2 ? 0.5 : 0) + (f.r() - 0.5) * 0.3) / n - 0.5) * 2.2; if (Math.abs(u) > 1.12) continue; rows.push([u * w * 100, v * 112, 34 * (0.62 + 0.5 * w) * (0.85 + f.r() * 0.3), u * 0.55 + (f.r() - 0.5) * 0.24, u, v]); } }
    clip(f, body, () => { G.crust(f, body, { size: 26, heat: () => 0.8, gapHot: 7, edge: false });
      for (const [x, y, s, a, u, v] of rows) { const p = add(C0, [x, y]); if (G.inside(add(p, [0, s * 0.3]), rent)) continue; const F = q => add(p, rot(mul(q, s), a)), j = () => (f.r() - 0.5) * 0.16, q = [[-0.72, -0.5], [0, -0.68], [0.72, -0.5], [0.8 + j(), 0.12], [0.5, 0.5 + j(), 1], [0.16, 0.44], [-0.06, 0.66 + j(), 1], [-0.4, 0.42], [-0.8 + j(), 0.2]].map(z => [...F(z), z[2] || 0]);
        const lit = u * 0.75 - v * 0.75, col = lit > 0.45 ? '#6a5f5e' : lit > -0.15 ? '#483f40' : '#2c2627';
        f.flat(q.map(z => add(z, [-1.5, 4.5])), '#0c0808', { op: 0.8 }); f.flat(q, col, { stroke: INK, sw: 1.7 });
        f.flat([[0.0, -0.6], [0.6, -0.44], [0.68, 0.06], [0.42, 0.3], [0.3, -0.1]].map(F), lit > -0.15 ? '#8f8280' : '#4b4243', { op: 0.6 }); f.flat([[-0.7, -0.4], [-0.3, -0.5], [-0.34, 0.1], [-0.3, 0.44], [-0.74, 0.18]].map(F), '#1a1415', { op: 0.55 });
        for (const z of [[[-0.5, -0.1], [0, -0.22], [0.52, -0.12]], [[-0.56, 0.12], [0, 0.02], [0.6, 0.1]]]) f.line(z.map(F), 1, INK, { op: 0.5 }); // the bands of colour that run over scale
        f.line([[0.74, 0.16], [0.5, 0.46], [0.16, 0.41], [-0.06, 0.6], [-0.4, 0.38], [-0.72, 0.2]].map(F), 1.6, f.r() < 0.55 ? HOT.mid : '#b9aca4', { op: 0.85 }); if (lit > 0.4) f.line([[0.1, -0.58], [0.56, -0.44]].map(F), 1.5, '#e4d8cc', { op: 0.7 }); } });
    f.line([...body, body[0], body[1]], 3, INK);
    // the rent: torn sheets standing round it, and past them the white
    f.flat(rent.map(q => [...add(C0, mul(sub(q, C0), 1.12)), 1]), '#120b0a'); f.flat(rent, HOT.deep);
    clip(f, rent, () => { const q = (l, c) => f.flat(l.map(z => [...add(C0, z), 1]), c);   // the wall's own thickness first, sheet behind sheet, each lit on its inner lip; then the white
      q([[-30, -70], [14, -50], [6, -20], [24, 4], [12, 30], [26, 60], [20, 100], [-40, 100]], '#4a1f0e'); q([[-20, 0], [8, -8], [18, 14], [8, 34], [20, 56], [6, 70], [-30, 50]], '#7a3513');
      q([[20, -60], [40, -36], [36, -14], [60, -8], [62, 12], [50, 24], [62, 46], [50, 58], [36, 50], [24, 74], [28, 48], [16, 30], [28, 6], [12, -18]], HOT.mid); q([[26, -46], [34, -30], [30, -8], [54, -2], [54, 12], [42, 24], [52, 46], [40, 44], [30, 60], [34, 40], [24, 28], [34, 8], [20, -18]], HOT.hot); q([[28, -30], [32, -4], [48, 4], [46, 14], [36, 24], [42, 40], [34, 44], [28, 28], [38, 10], [24, -10]], HOT.white); });
    for (const [a, b, c] of [[[6, -58], [24, -66], [30, -84]], [[46, -40], [44, -20], [64, -34]], [[70, 10], [60, 22], [84, 24]], [[58, 66], [44, 60], [60, 84]], [[12, 78], [16, 54], [-6, 74]], [[-2, 44], [4, 20], [-24, 30]], [[-4, -14], [-18, -30], [-32, -12]]]) { const q = [a, b, c].map(z => [...add(C0, z), 1]); f.flat(q, '#4c4243', { stroke: INK, sw: 1.8 }); f.line([q[0], q[1]], 2.4, HOT.hot, { straight: true }); f.flat([lerp(q[0], q[2], 0.2), lerp(q[1], q[2], 0.3), q[2]].map(z => [...z, 1]), '#8f8280', { op: 0.5 }); }
    // bronze that ran into the joints and hung
    G.drips(f, [[C0[0] - 52, C0[1] + 84, 46, 9], [C0[0] - 4, C0[1] + 112, 58, 10, 1], [C0[0] + 40, C0[1] + 96, 34, 7], [C0[0] - 80, C0[1] + 58, 24, 6]], { col: P.bronze }); f.stroke([add(C0, [-84, -20]), add(C0, [-52, -8]), add(C0, [-34, 22]), add(C0, [-52, 84])], 9, INK); f.stroke([add(C0, [-84, -20]), add(C0, [-52, -8]), add(C0, [-34, 22]), add(C0, [-52, 84])], 6, P.bronze.c); f.stroke([add(C0, [-76, -20]), add(C0, [-48, -8]), add(C0, [-32, 18])], 2, P.bronze.h);
    // caught in the wall: a corner of a hammer's face, two nails
    { const h = frame2(add(C0, [-46, -78]), -0.5); G.bronze(f, h([[-26, -22, 1], [16, -26, 1], [22, 12, 1], [-8, 20], [-28, 14, 1]]), { col: P.iron, rim: 3, facet: 9 }); f.flat(h([[16, -26, 1], [28, -20, 1], [32, 10, 1], [22, 12, 1]]), P.iron.d, { stroke: INK, sw: 1.8 }); f.line(h([[-20, 6], [-6, -4], [4, 8]]), 2, INK); }
    for (const [x, y, a, l] of [[74, -64, -0.7, 34], [-92, 34, 2.8, 30]]) { const p = add(C0, [x, y]), t = add(p, rot([l, 0], a)); f.line([p, t], 6, INK, { straight: true }); f.line([p, t], 3.4, P.iron.l, { straight: true }); const n = rot([0, 3.6], a); f.line([add(t, n), sub(t, n)], 7, INK, { straight: true }); f.line([add(t, n), sub(t, n)], 3.8, P.iron.l, { straight: true }); f.line([p, lerp(p, t, 0.4)], 3, HOT.mid, { straight: true }); }
    clip(f, body, () => { G.fern(f, add(C0, [-26, -34]), 3.0, 26, 2.2, { metal: true, depth: 3 }); G.fern(f, add(C0, [48, -66]), 0.9, 22, 2.2, { metal: true, depth: 3 }); }); }
  // ---- what comes out of the rent, and the small stuff that fills the ring
  f.bone('arcs'); G.sparks(f, add(C0, [40, 10]), 0.1, 1.7, 26, 30, 128, 1.15); G.sparks(f, C0, 1.6, 2.6, 16, 112, 176, 0.9); G.sparks(f, C0, -1.9, 2.2, 16, 118, 182, 0.9);
  for (const [n, a, s, ...o] of NEAR) spark(n, a, s, false, ...o);
  return f;
}
const frame2 = (o, a) => E.frame(o, a, 1);
module.exports = { sparkSwarm, heroes: [{ key: 'spark_swarm', name: 'Spark Swarm', tier: 'small', w: 600, h: 820, flip: true, build: sparkSwarm }] };
