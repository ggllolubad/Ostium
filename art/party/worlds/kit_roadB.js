// The plague road of the Venom Spires (2026-12-23): what the storm and the hive do to road people and to what they carry, drawn once for all of
// them. Everything draws into the current bone, facing right, light from the upper right. Built on kit_mireB.js (form, CL, LE, SK, flesh, grasp, band).
//   strike()     the branching burn lightning leaves, growing from a point; vein(): the same along a given line, its branches dying toward the end
//   sting()      a hard green welt with the puncture in it; wasp(): one wasp from the side; swarm of them never two alike
//   comb()       grey paper nest: laps of chewed wood laid course on course, torn open here and there on its cells
//   stiff()      hair standing off the skull in hanks; singe(): a scorched hem; road(): the plain's dust under a figure
//   felt()       a road hat's cloth; charHand(): burnt skin
'use strict';
const B = require('./kit_mireB');
const { G, W3, E, INK, F2, F3, V2, pal, clip, rnd, form, wob } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const R = {
  skin: pal('#a88c6d', { d: '#684e45', dd: '#2f2327', l: '#dcc49c' }), skinF: pal('#836a55', { d: '#503d39', dd: '#271d20', l: '#b0967a' }), pale: pal('#aca488', { d: '#6a6357', dd: '#322d2f', l: '#e0dabb' }), paleF: pal('#858070', { d: '#524c46', dd: '#282428', l: '#b2ab94' }),
  char: pal('#3b3033', { d: '#221b1f', dd: '#0e0b0e', l: '#75636a' }),
  dust: pal('#80766a', { d: '#4e4742', dd: '#262223', l: '#b8ac98' }), dustF: pal('#5e574f', { d: '#3a3533', dd: '#1d1a1c', l: '#8a8175' }), umber: pal('#5d4c3c', { d: '#372d27', dd: '#1a1517', l: '#927c63' }), umberF: pal('#433729', { d: '#292220', dd: '#141112', l: '#6c5a47' }),
  slate: pal('#4f5150', { d: '#2f3134', dd: '#17181b', l: '#81837e' }), slateF: pal('#3a3c3d', { d: '#242629', dd: '#121316', l: '#5e6060' }), black: pal('#363337', { d: '#1f1d22', dd: '#0e0d10', l: '#6a656c' }), blackF: pal('#29272b', { d: '#19181c', dd: '#0c0b0e', l: '#4f4b52' }),
  linen: pal('#a59c86', { d: '#645d51', dd: '#312d2b', l: '#dad1b8' }), felt: pal('#54483d', { d: '#312a26', dd: '#171315', l: '#8b7b69' }), hide: pal('#6b4e36', { d: '#3e2d23', dd: '#1c1516', l: '#a5805a' }), hideD: pal('#463527', { d: '#2a201b', dd: '#141012', l: '#75593f' }), buff: pal('#8f7650', { d: '#574632', dd: '#28201b', l: '#c8ab79' }),
  hazel: pal('#87683f', { d: '#4d3a27', dd: '#221a16', l: '#c39f69' }), wood: B.M.wood, oak: B.M.oak, iron: B.M.iron, copper: pal('#8a5638', { d: '#50312a', dd: '#241618', l: '#c98a5e' }), brass: pal('#8d7a48', { d: '#524628', dd: '#241f16', l: '#cdb878' }), tin: pal('#83857f', { d: '#4b4d4d', dd: '#212225', l: '#bfc1b6' }),
  comb: pal('#978f80', { d: '#5d564e', dd: '#2a2628', l: '#cbc3ae' }), chit: pal('#2c2b32', { d: '#1a191f', dd: '#0a090c', l: '#777382' }), ven: pal('#7f9640', { d: '#485a26', dd: '#1f2814', l: '#c6d672' }), fleece: pal('#a39c8b', { d: '#655f57', dd: '#312d2e', l: '#d8d1bd' }), hairG: { c: '#6d655a', d: '#3f3a38', dd: '#1c191b', l: '#aca28f' }, hairB: { c: '#3d3230', d: '#241d1e', dd: '#110d0f', l: '#77645a' },
};
const VI = { core: '#dbcff2', mid: '#8d76ba', deep: '#50375f', char: '#241a26' };
const fig = (seed, o = {}, k = 1) => B.fig(seed, Object.assign({ shadowTint: '#211b22', mud: '#231f1a' }, o), k);
// ---- the burn. p where it starts, a which way it runs, l its first reach, w its width. o.cloth: scorched through cloth (dark, a thin core)
function strike(f, p, a, l, w = 2, o = {}, d = 0) {
  if (d > (o.depth ?? 3) || l < 5) return; const m = add(p, rot([l * 0.5, (f.r() - 0.5) * l * 0.36], a)), q = add(p, rot([l, (f.r() - 0.5) * l * 0.1], a));
  burnLine(f, [p, m, q], w, o); strike(f, q, a + (f.r() - 0.5) * 0.5, l * 0.76, w * 0.8, o, d + 1);
  for (const s of [1, -1]) if (f.r() < 0.78) strike(f, lerp(p, q, 0.35 + f.r() * 0.6), a + s * (0.5 + f.r() * 0.5), l * 0.52, w * 0.62, o, d + 1);
}
function burnLine(f, l, w, o = {}) { if (o.cloth) { f.stroke(l, w * 2.6, '#17110f', { op: 0.6 }); f.line(l, w * 0.6, VI.mid, { op: 0.7 }); } else { f.stroke(l, w * 2.5, '#5b2f3c', { op: 0.4 }); f.line(l, w * 1.15, VI.deep, { op: 0.75 }); f.line(l, w * 0.42, VI.core, { op: 0.8 }); } }
// the burn along a line: a thick crooked trunk, side branches that lean forward and get shorter to the end
function vein(f, l, w = 2.4, br = 22, o = {}) {
  const P = B.walk(F2.spline(l, 5), o.st || 9).map((p, i, A) => i && i < A.length - 1 ? add(p, [rnd(f, -2.2, 2.2), rnd(f, -2.2, 2.2)]) : p), n = P.length - 1;
  for (let i = 1; i < n; i++) { const t = i / n, d = norm(sub(P[Math.min(n, i + 1)], P[i - 1])), a = Math.atan2(d[1], d[0]), s = i % 2 ? 1 : -1; if (f.r() < (o.dense ?? 0.8)) strike(f, P[i], a + s * rnd(f, 0.55, 1.05), br * (1 - t * 0.55) * rnd(f, 0.55, 1.1), w * 0.55 * (1 - t * 0.4), Object.assign({}, o, { depth: 2 })); }
  // the trunk is one line, so no beads show where its pieces meet; it thins in three steps
  const cut = [0, Math.round(n * 0.4), Math.round(n * 0.72), n]; if (o.cloth) { f.stroke(P, w * 2.4, '#17110f', { op: 0.6, taper: 'end' }); for (let k = 0; k < 3; k++) f.line(P.slice(cut[k], cut[k + 1] + 1), w * (0.6 - k * 0.12), VI.mid, { op: 0.7 }); } else { f.stroke(P, w * 2.4, '#5b2f3c', { op: 0.4, taper: 'end' }); for (let k = 0; k < 3; k++) f.line(P.slice(cut[k], cut[k + 1] + 1), w * (1.15 - k * 0.22), VI.deep, { op: 0.75 }); for (let k = 0; k < 3; k++) f.line(P.slice(cut[k], cut[k + 1] + 1), w * (0.46 - k * 0.1), VI.core, { op: 0.8 }); }
}
// ---- a sting: a hard shiny welt, green under the skin, its puncture off centre (a slit, not a ring)
function sting(f, c, r, p = R.skin, o = {}) {
  const a = o.a ?? rnd(f, -0.5, 0.5), g = mix(p.c, R.ven.c, 0.3), F = v => frame(c, a, r)(v.map(q => [q[0], q[1], q[2] || 0])), w = (v, e) => v.map(q => [q[0] + rnd(f, -e, e), q[1] + rnd(f, -e, e), q[2] || 0]);
  f.flat(F(w([[-2.1, 0.5], [-1.5, -0.7], [-0.2, -1.4], [1.3, -1.0], [2.0, 0.1], [1.2, 1.3], [-0.6, 1.4]], 0.4)), mix(p.d, R.ven.d, 0.4), { op: 0.4 });
  const L = w([[-1.5, 0.45], [-1.0, -0.2], [-0.5, -0.6], [0, -0.82], [0.5, -0.74], [0.95, -0.34], [1.5, 0.05], [1.2, 0.5], [0.4, 0.66], [-0.6, 0.7]], 0.1); f.flat(F(L), g, { stroke: INK, sw: Math.max(0.9, r * 0.15) });
  f.flat(F([[-1.1, 0.45], [-0.5, 0.1], [0.3, 0.2], [1.1, 0.05], [1.0, 0.5], [0.3, 0.7], [-0.6, 0.76]]), mix(p.dd, R.ven.d, 0.6), { op: 0.8 }); f.flat(F([[-0.05, -0.8], [0.44, -0.78], [0.62, -0.42], [0.2, -0.36]]), mix(p.l, R.ven.l, 0.3), { op: 0.8 });
  if (o.barb !== false) { const q = F([[-0.3, -0.35], [-0.5, -0.8], [-0.46, -1.2]]); f.line(q, Math.max(1.4, r * 0.2), '#100c0d'); } for (const x of [-0.7, 0.75]) f.line(F([[x, 0.2], [x * 1.5, 0.9], [x * 1.4, 1.5]]), Math.max(0.8, r * 0.1), R.ven.d, { op: 0.5 });
}
// ---- a WASP from the side, nose toward a. s: half its length. o.wings: 'up' raised, 'back' folded, false none; o.fl: -1 turned over
function wasp(f, c, a, s, o = {}) {
  const v = o.fl ?? 1, F = q => frame(c, a, s)(q.map(z => [z[0], z[1] * v, z[2] || 0])), sw = Math.max(0.9, s * 0.07), k = R.chit, yel = o.col || mix(R.ven.c, '#b9b24a', f.r() * 0.35), bd = rnd(f, -0.12, 0.2);
  for (const x of [0.2, 0.05, -0.1]) { const r = rnd(f, -0.1, 0.1); f.line(F([[x, 0.12], [x + r - 0.02, 0.42], [x + r - 0.24, 0.62], [x + r - 0.34, 0.84]]), sw * 1.5, INK); }
  const wing = (z, op) => { const w = o.wings === 'back' ? [[0.1, -0.16], [-0.3, -0.36], [-0.86, -0.34], [-1.12, -0.18], [-0.7, -0.1], [-0.2, -0.08]] : [[0.1, -0.2], [0.04 - z, -0.7], [-0.3 - z, -1.16], [-0.6 - z, -1.2], [-0.62 - z, -0.86], [-0.3, -0.42], [-0.04, -0.18]]; f.flat(F(w), '#b9bfae', { op, stroke: '#3a3632', sw: sw * 0.7 }); f.line(F([w[0], lerp(w[1], w[5], 0.4), lerp(w[2], w[4], 0.5)]), sw * 0.6, '#4a443e', { op: 0.8 }); f.line(F([w[0], lerp(w[5], w[1], 0.2), w[4]]), sw * 0.5, '#4a443e', { op: 0.6 }); };
  if (o.wings !== false) wing(-0.24, 0.45);
  const ab = [[-0.2, -0.02], [-0.34, -0.2 + bd * 0.3], [-0.62, -0.27 + bd * 0.6], [-0.92, -0.1 + bd], [-1.14, 0.12 + bd * 1.3, 1], [-0.88, 0.22 + bd], [-0.56, 0.24 + bd * 0.6], [-0.32, 0.14]]; f.flat(F(ab), k.c, { stroke: INK, sw }); clip(f, F(ab), () => { for (const x of [-0.42, -0.62, -0.82, -0.98]) f.stroke(F([[x + 0.03, -0.4 + bd * 0.6], [x - 0.04, bd * 0.6], [x + 0.03, 0.4 + bd * 0.6]]), s * 0.085, yel); f.stroke(F([[-0.34, -0.12 + bd * 0.3], [-0.64, -0.18 + bd * 0.6], [-0.92, -0.04 + bd]]), s * 0.05, '#e4e8d0', { op: 0.75 }); });
  f.flat(F([[0.24, -0.16], [0.08, -0.25], [-0.12, -0.17], [-0.2, 0], [-0.1, 0.16], [0.12, 0.2], [0.26, 0.08]]), k.c, { stroke: INK, sw }); f.stroke(F([[0.18, -0.12], [0.04, -0.17], [-0.1, -0.09]]), s * 0.06, k.l, { op: 0.9 }); f.line(F([[0.2, 0.04], [0.02, 0.03]]), s * 0.06, yel);
  f.flat(F([[0.28, -0.14], [0.42, -0.15], [0.5, 0], [0.46, 0.16], [0.38, 0.22], [0.27, 0.1]]), k.c, { stroke: INK, sw }); f.flat(F([[0.44, 0.02], [0.49, 0.04], [0.45, 0.16], [0.4, 0.14]]), yel); for (const q of [[[0.44, -0.12], [0.6, -0.3], [0.8, -0.3]], [[0.42, -0.14], [0.52, -0.36], [0.7, -0.44]]]) f.line(F(q), sw * 0.9, INK);
  if (o.wings !== false) wing(0, 0.62);
}
// ---- PAPER COMB over a region: chewed-wood laps, each a scallop with a lit lip, the greys of the woods it was made from. holes: [[x, y, r]] torn open on cells
function comb(f, pts, o = {}) {
  const b = E.bbox(pts), p = o.p || R.comb, h = o.h || 11, k = o.k || 1, tones = [p.c, mix(p.c, '#6f6250', 0.35), mix(p.c, '#b7ae98', 0.35), mix(p.c, '#5a5650', 0.4)];
  form(f, pts, { fill: p.c, shadow: p.d, light: p.l, shade: 0.24, maxShade: 14 * k, inkW: 1.7 * k, inkHeavy: 3.4 * k, hatch: false, castOp: 0.4 }, () => {
    const a = o.a || 0, c0 = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], T = q => add(c0, rot(sub(q, c0), a)); let r = 0;
    for (let y = b[3] + h; y > b[1] - h * 2; y -= h * rnd(f, 0.7, 1.05), r++) { let x = b[0] - 30 * k - f.r() * 20 * k; while (x < b[2] + 20 * k) { const w = rnd(f, 17, 34) * k, d = h * rnd(f, 0.9, 1.35), q = [T([x, y - h * 1.6]), T([x + w * 0.04, y - d * 0.2]), T([x + w * 0.3, y + d * 0.42]), T([x + w * 0.66, y + d * 0.4]), T([x + w * 0.97, y - d * 0.25]), T([x + w, y - h * 1.6])];
      f.flat(q, tones[Math.floor(f.r() * 4)], { op: 0.95 }); f.line(q.slice(1, 5), 1.5 * k, p.dd, { op: 0.85 }); f.line(q.slice(1, 5).map(z => add(z, [0, -1.7 * k])), 1.1 * k, p.l, { op: 0.65 }); f.line(q.slice(1, 5).map(z => add(z, [0, -h * 0.5])), 0.9 * k, p.d, { op: 0.5 }); x += w * 0.92; } }
    if (o.dark) f.flat(o.dark, p.dd, { op: 0.5 }); if (o.lit) f.flat(o.lit, p.l, { op: 0.3 });
    for (const [x, y, R0, sq] of o.holes || []) cells(f, [x, y], R0, k, sq);
  });
}
// a NEST that has grown down over something: lobes [[x, y, w, h, a]] from the top one down, each hanging over the next with its shadow on it, torn here and there at the lip
function nest(f, L, o = {}) {
  L.slice().reverse().forEach(([x, y, w, h, a], i) => { const j = () => rnd(f, -0.05, 0.05), F = q => frame([x, y], a || 0, 1)(q.map(z => [z[0] * w, z[1] * h, z[2] || 0])), dx = rnd(f, -0.2, 0.2), p = [[-0.3 + j(), -0.5], [0.02, -0.56 + j()], [0.32, -0.49], [0.49 + j(), -0.2], [0.5 + j(), 0.08], [0.41, 0.3 + j()], [0.26 + j(), 0.4], [0.16 + dx * 0.5, 0.52 + j()], [0.08 + dx, 0.64 + rnd(f, 0, 0.16), 1], [-0.02 + dx * 0.5, 0.47], [-0.2 + j(), 0.44 + j()], [-0.31, rnd(f, 0.46, 0.6), 1], [-0.42 + j(), 0.28], [-0.5, 0.02 + j()], [-0.46 + j(), -0.26]], q = F(p);
    f.flat(q.map(z => add(z, [-w * 0.03, h * 0.09])), '#120e10', { op: 0.6 }); const hs = []; if (f.r() < (o.torn ?? 0.6)) { const s = f.r() < 0.5 ? -1 : 1; hs.push([...F([[s * rnd(f, 0.24, 0.42), rnd(f, 0.1, 0.34)]])[0].slice(0, 2), Math.min(w, h) * rnd(f, 0.13, 0.19), rnd(f, 0.6, 0.85)]); }
    comb(f, q, { h: (o.h || 11) * rnd(f, 0.8, 1.2), k: o.k || 1, a: (a || 0) + rnd(f, -0.16, 0.16), holes: hs, dark: F([[-0.7, -0.7], [-0.26, -0.7], [-0.16, 0], [-0.24, 0.8], [-0.7, 0.8]]).map(z => z.slice(0, 2)), lit: F([[0.06, -0.44], [0.3, -0.4], [0.36, 0], [0.2, 0.2], [0.1, -0.1]]).map(z => z.slice(0, 2)) }); });
}
// a tear in the paper: a ragged edge curling out, rows of cells in the dark behind it, some capped, a grub in one
function cells(f, c, r, k = 1, sq = 0.8) {
  const q = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, w = rnd(f, 0.72, 1.18); return [c[0] + Math.cos(a) * r * w, c[1] + Math.sin(a) * r * sq * w, i % 3 ? 0 : 1]; }); f.flat(q, '#15110f', { stroke: INK, sw: 1.6 * k });
  clip(f, q, () => { const s = 4.4 * k; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const z = [c[0] + (i + (j & 1) * 0.5) * s * 1.9, c[1] + j * s * 1.5 + r * 0.2]; if (Math.hypot(z[0] - c[0], z[1] - c[1]) > r * 1.3) continue; const t = r > 14 * k ? f.r() : 0.15 + f.r() * 0.85, hx = Array.from({ length: 6 }, (_, n) => { const a = n / 6 * 6.283 + 0.52; return [z[0] + Math.cos(a) * s, z[1] + Math.sin(a) * s * 0.9, 1]; }); f.flat(hx, t < 0.14 ? '#b8b08e' : t < 0.24 ? R.ven.c : '#1d1714', { stroke: '#7a7060', sw: 1.2 * k }); if (t < 0.14) f.flat(ell(add(z, [0.6, -0.6]), s * 0.4, s * 0.3, 0, 6), '#e2dcc0', { op: 0.8 }); }
    f.flat([[c[0] - r * 1.3, c[1] - r * 1.2], [c[0] + r * 1.3, c[1] - r * 1.2], [c[0] + r * 0.9, c[1] - r * 0.3], [c[0], c[1] - r * 0.5], [c[0] - r * 0.7, c[1] + r * 0.5], [c[0] - r * 1.3, c[1] + r]], '#0c090a', { op: 0.5 }); });
  f.line(q.slice(1, 7).map(z => z.slice(0, 2)), 2.2 * k, R.comb.l, { op: 0.8 });
}
// ---- hair standing off the skull in stiff hanks. root: the hairline on the skull, from front to back (head frame); dirs: the way it stands at each root point (radians
// in the head's own frame), len: how far at each. One mass with uneven points, broken by dark partings
function stiff(f, hF, ha, H, root, dirs, len, hr, o = {}) {
  const n = root.length - 1, at = (A, t) => { const u = Math.min(n - 1e-4, t * n), i = Math.floor(u); return Array.isArray(A[0]) ? lerp(A[i], A[i + 1], u - i) : A[i] + (A[i + 1] - A[i]) * (u - i); }, m = o.n || 15, out = [], tips = [];
  for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, a = at(dirs, t) + rnd(f, -0.16, 0.16) + ha, L = at(len, t) * H * rnd(f, 0.62, 1.15), p = hF([at(root, t)])[0], q = add(p, rot([L, rnd(f, -5, 5) * (o.k || 1)], a)); if (i) { const pa = hF([at(root, i / m)])[0]; out.push([...add(pa, rot([L * rnd(f, 0.12, 0.36), 0], a)), 0]); } else out.push([...hF([root[0]])[0], 1]); out.push([...q, 1]); tips.push([p, q, a, L]); }
  out.push([...hF([root[n]])[0], 1]); const inn = Array.from({ length: 7 }, (_, i) => add(hF([at(root, 1 - i / 6)])[0], rot([-(o.base ?? H * 0.09), 0], at(dirs, 1 - i / 6) + ha)));
  form(f, [...out, ...inn], { fill: hr.c, shadow: hr.d, light: hr.l, shade: 0.2, maxShade: 6, inkW: 0, inkHeavy: 0, hatch: false, k: 0.6, cast: false }, () => { for (const [p, q] of tips) for (let j = 0; j < 4; j++) { const b = add(p, [rnd(f, -6, 6), rnd(f, -6, 6)]); f.stroke([b, lerp(b, q, 0.5), lerp(b, q, rnd(f, 0.8, 1))], rnd(f, 1.2, 2.6) * (o.k || 1), j % 2 ? hr.dd : hr.l, { op: 0.65, taper: 'end' }); } });
  for (let i = 1; i < out.length - 1; i++) f.line([out[i - 1].slice(0, 2), out[i].slice(0, 2)], (i % 2 ? 2.2 : 1.6) * (o.k || 1), INK, { straight: true });
  for (const [p, q, a, L] of tips) if (f.r() < 0.6) f.line([lerp(p, q, 0.6), add(q, rot([L * rnd(f, 0.05, 0.3), rnd(f, -3, 3)], a))], 1.1, hr.d);
}
// the near ear, drawn again over hair that was laid across it
function ear(f, hF, p) { f.part(hF([[-0.045, -0.07], [-0.1, -0.1], [-0.155, -0.06], [-0.155, 0.0], [-0.125, 0.06], [-0.09, 0.12], [-0.045, 0.11], [-0.035, 0.04]]), { fill: p.c, shadow: p.d, light: p.l, shade: 0.35, maxShade: 4, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false }); f.stroke(hF([[-0.055, -0.05], [-0.105, -0.065], [-0.13, -0.02], [-0.1, 0.05]]), 2, p.dd, { op: 0.8 }); }
// ---- a hem the strike ran out through: charred up from pts, holes with brown lips, stiff threads standing out. pts left to right, h how high it climbs
function singe(f, pts, h, o = {}) {
  const ph = f.r() * 6, P = B.walk(pts, 7), up = P.map((p, i) => [p[0] + rnd(f, -2, 2), p[1] - h * (0.4 + 0.3 * Math.sin(i * 0.37 + ph) + 0.22 * Math.sin(i * 1.13 + ph * 2) + rnd(f, -0.12, 0.35))]), dn = P.map(p => [p[0], p[1] + 34]).reverse();
  f.flat([...up.map(p => [p[0], p[1] - h * 0.3]), ...dn], '#5a3f2a', { op: 0.4 }); f.flat([...up, ...dn], '#1b1513', { op: 0.75 }); f.flat([...up.map(p => [p[0], p[1] + h * 0.42]), ...dn], '#0d0a0b', { op: 0.7 });
  for (let i = 0; i < (o.n ?? 12); i++) { const p = P[Math.floor(f.r() * P.length)], q = [p[0], p[1] - h * rnd(f, 0.1, 1.3)], r = rnd(f, 1, 3); f.flat(ell(q, r, r * 0.8, 0, 6), i % 3 ? '#0d0a0b' : '#8d8478', { op: 0.75 }); }
}
// ---- the plain's dust under a figure: a contact shadow, scuffed dust, pebbles, a few stalks of dry grass
function road(f, c, rx, ry = 12, o = {}) {
  const k = o.k || 1; for (const [s, op, col] of [[1, 0.4, '#0f0c0d'], [0.76, 0.5, '#171213']]) f.flat(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return [c[0] + Math.cos(a) * rx * s * rnd(f, 0.88, 1.1), c[1] + Math.sin(a) * ry * s * rnd(f, 0.7, 1.1)]; }), col, { op });
  for (let i = 0; i < (o.n ?? 16); i++) { const x = c[0] + rnd(f, -1, 1) * rx, y = c[1] + rnd(f, -0.5, 0.7) * ry, w = rnd(f, 3, 10) * k; if (i % 3) f.stroke([[x - w * 1.5, y], [x, y - 1.2 * k], [x + w * 1.6, y + 0.4 * k]], 1.8 * k, i % 2 ? '#8b8070' : '#675d50', { op: 0.5 }); else { const s = [[x - w * 0.6, y + 1.5 * k, 1], [x - w * 0.5, y - w * 0.34], [x + w * 0.1, y - w * 0.5], [x + w * 0.62, y - w * 0.12], [x + w * 0.6, y + 1.5 * k, 1]]; f.flat(s, ['#6f665a', '#565048', '#81786a'][Math.floor(f.r() * 3)], { stroke: INK, sw: 1.3 * k }); f.stroke([[x - w * 0.3, y - w * 0.28], [x + w * 0.12, y - w * 0.38], [x + w * 0.44, y - w * 0.14]], 1.4 * k, '#b3a894', { op: 0.75 }); } }
  for (const [x, h] of o.grass || []) for (let j = 0; j < 6; j++) { const d = rnd(f, -0.5, 0.5) * h, l = h * rnd(f, 0.5, 1), q = [[x + j * 2 - 6, c[1] + 2], [x + d * 0.3 + j * 2 - 6, c[1] - l * 0.6], [x + d + j * 2 - 6, c[1] - l]]; f.stroke(q, 3.2 * k, INK, { taper: 'end' }); f.stroke(q, 1.7 * k, j % 2 ? '#8d8358' : '#6b6442', { taper: 'end' }); }
}
// dust dried onto cloth low down, pale and patchy; x0..x1, from y0 to y1 (thickest)
function dusty(f, x0, x1, y0, y1, n = 40) { for (let i = 0; i < n; i++) { const t = Math.sqrt(f.r()), p = [rnd(f, x0, x1), y0 + (y1 - y0) * t], r = rnd(f, 1, 4) * (0.5 + t); f.flat([add(p, [-r * 1.4, 0]), add(p, [0, -r * 0.7]), add(p, [r * 1.5, -r * 0.1]), add(p, [r * 0.3, r * 0.6])], i % 3 ? '#a59a86' : '#3a332e', { op: i % 3 ? 0.3 : 0.4 }); } }
// a round-section stick along pts: bark, a lit edge, grain and knots
function stick(f, pts, ws, p = R.hazel, o = {}) { const S = W3.rib(pts, ws.map(x => x / 2), o.st || 8), b = S.band(0, 1, 1, -1, 24); form(f, b, { fill: p.c, shadow: p.d, light: p.l, shade: 0.3, maxShade: 5, inkW: o.inkW ?? 1.7, inkHeavy: o.inkHeavy ?? 3, hatch: false, cast: o.cast ?? true, castOp: 0.35 }, () => { const s = S.at(0.5).n, u = s[0] * f.L[0] + s[1] * f.L[1] > 0 ? 1 : -1; f.flat(S.band(0, 1, -u * 0.25, -u * 1.3), p.dd, { op: 0.5 }); f.line(S.edge(0.02, 0.98, u * 0.5, 20), Math.max(1, ws[0] * 0.14), p.l, { op: 0.7 }); for (let i = 0; i < S.L / 7; i++) { const t = f.r(), v = rnd(f, -0.8, 0.8); f.stroke([S.on(t, v), S.on(t + 6 / S.L, v + 0.12), S.on(t + 16 / S.L, v)], 1.2, i % 3 ? p.dd : p.l, { op: 0.6 }); } for (let i = 0; i < (o.knots ?? 1); i++) { const t = rnd(f, 0.15, 0.85); f.stroke([S.on(t - 5 / S.L, 0.3), S.on(t, -0.5), S.on(t + 5 / S.L, 0.3)], 2, p.dd, { op: 0.8 }); } if (o.inside) o.inside(S); }); return S; }
// rows of quilt, plate or stitch marks may need the figure's own frame; at(l, t): a point t along a line
const along = (l, t) => { const D = [0]; for (let i = 1; i < l.length; i++) D.push(D[i - 1] + E.len(sub(l[i], l[i - 1]))); const s = D[D.length - 1] * t; let i = D.findIndex(v => v >= s - 1e-6); if (i < 1) i = 1; return lerp(l[i - 1], l[i], (s - D[i - 1]) / (D[i] - D[i - 1] || 1)); };
// ---- FLEECE over a region: one soft mass whose edge is its own lumps, curls lying in it, parted dark where it hangs. shade(p) 0 lit .. 1 dark; d: lump size
function fleece(f, region, d, p = R.fleece, o = {}) {
  const b = E.bbox(region), S = G.seeds(f, region, d, 0.8).filter(q => G.inside(q, region)).sort((a, z) => a[1] - z[1]), sh = o.shade || (q => Math.max(0, Math.min(1, 0.95 - (q[0] - b[0]) / (b[2] - b[0]) * 0.7 - (b[3] - q[1]) / (b[3] - b[1]) * 0.45))), sw = o.sw ?? 3, hg = o.hang ?? 0.3;
  const L = S.map(q => { const r = d * rnd(f, 0.62, 0.95), a0 = rnd(f, 0, 6.28); return [q, r, Array.from({ length: 10 }, (_, i) => { const a = a0 + i / 10 * 6.283, w = i % 2 ? rnd(f, 0.8, 0.95) : rnd(f, 0.95, 1.15); return [q[0] + Math.cos(a) * r * w, q[1] + Math.sin(a) * r * w * (1 + hg * Math.max(0, Math.sin(a)))]; }), Math.max(0, Math.min(1, sh(q) + rnd(f, -0.1, 0.1)))]; });
  if (o.cast !== false) f.flat(region.map(q => add(q, [-3, 6])), '#0c0a0c', { op: 0.25 }); const ce = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], inn = region.map(q => add(q, mul(norm(sub(ce, q)), d * 0.45))); f.flat(inn, p.d, { stroke: INK, sw }); for (const [, , l] of L) f.flat(l, p.d, { stroke: INK, sw });
  const col = t => t < 0.5 ? mix(p.l, p.c, t * 2) : mix(p.c, p.d, (t - 0.5) * 2);
  f.flat(inn, p.c); for (const [, , l, t] of L) f.flat(l, col(t));
  for (const [q, r, , t] of L) { const g = rnd(f, -0.7, 0.7), C = (k, u0, u1, z = [0, 0]) => Array.from({ length: 6 }, (_, i) => { const u = i / 5, a = g + u0 + (u1 - u0) * u; return [q[0] + z[0] + Math.cos(a) * r * k * (1 - 0.35 * u), q[1] + z[1] + Math.sin(a) * r * k * (1 - 0.35 * u)]; });
    if (f.r() < 0.85) f.stroke(C(0.95, 0.5, 3.0), Math.max(1.2, d * rnd(f, 0.12, 0.24)), t > 0.5 ? p.dd : p.d, { op: 0.6 }); if (f.r() < 0.7) f.stroke(C(0.5, 0.2, 4.2), Math.max(0.9, d * 0.09), p.dd, { op: 0.5 }); if (t < 0.75) f.stroke(C(0.72, -2.4, -0.5), Math.max(1, d * rnd(f, 0.1, 0.2)), mix(p.l, '#fffdf0', 0.35), { op: 0.65 - t * 0.4 });
    if (f.r() < 0.16) { const m = add(q, [rnd(f, -2, 2), r]); f.stroke([add(m, [0, -r * 0.6]), m, add(m, [rnd(f, -3, 3), r * 0.9])], Math.max(1.4, d * 0.16), p.dd, { op: 0.75 }); } }
}
// a head of hair standing on end: scalp is the hair's edge against face, ear and nape (from the brow back round to the nape), crown its outer line; hanks burst from it.
// at(u): 0 at the brow, 1 at the nape: [root point, angle, length] interpolated from the lists
function onEnd(f, hF, ha, H, scalp, crown, dirs, len, hr, o = {}) {
  const base = [...crown, ...scalp.slice().reverse()], M0 = [0, -0.05];
  stiff(f, hF, ha, H, crown, dirs, len, hr, { n: o.n || 18 });
  form(f, hF(base), { fill: hr.c, shadow: hr.d, light: hr.l, shade: 0.16, maxShade: 8, inkW: 0, inkHeavy: 0, hatch: false, cast: false }, () => { f.flat(hF([[-0.7, -0.5], [-0.3, -0.4], [-0.24, 0.0], [-0.26, 0.5], [-0.7, 0.5]]), hr.dd, { op: 0.5 }); for (let i = 0; i < 90; i++) { const a = rnd(f, 0, 6.28), q = [Math.cos(a) * rnd(f, 0.05, 0.5), Math.sin(a) * rnd(f, 0.05, 0.5) - 0.05], n = E.norm(sub(q, M0)), l = rnd(f, 0.08, 0.2); f.stroke(hF([q, add(q, mul(n, l * 0.5)), add(q, mul(n, l))]), rnd(f, 1.4, 3.4), i % 3 ? hr.dd : hr.l, { op: i % 3 ? 0.65 : 0.5 }); } });
  const inC = crown.map(q => [q[0] * 0.8, (q[1] + 0.05) * 0.8 - 0.05]); stiff(f, hF, ha, H, inC.slice(0, -1), dirs.slice(0, -1).map(a => a - 0.12), len.slice(0, -1).map(v => v * 0.8), hr, { n: Math.round((o.n || 18) * 0.8) });
  // the hairline itself: short stiff locks, each its own way
  scalp.slice(0, -1).forEach((q, i) => { for (let k = 0; k < 5; k++) { const z = lerp(q, scalp[i + 1], (k + f.r() * 0.6) / 5), c = Math.atan2(z[1] + 0.02, z[0] - 0.28) + ha + rnd(f, -0.3, 0.3) + (z[1] < -0.15 ? 0.5 : 0), p = hF([z])[0], l = H * rnd(f, 0.04, 0.09); f.stroke([add(p, rot([-l * 0.7, 0], c)), add(p, rot([l * 0.4, 0], c))], rnd(f, 2, 4), k % 3 ? hr.d : hr.dd, { op: 0.95 }); } });
}
module.exports = Object.assign({}, B, { nest, ear, fleece, onEnd, R, VI, fig, strike, burnLine, vein, sting, wasp, comb, cells, stiff, singe, road, dusty, stick, along });
