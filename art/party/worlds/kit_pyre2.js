// Drawing tools for the Black Pyre's foes at the newest standard (2026-12-23, art/process/GRADING.md). Everything draws into the
// current bone; figures are built facing right with the key light at the upper right, then mirrored. Built on kit_forge2.js.
//   violet()   runs any of the forge's hot drawing (crust, burnTree, sparks, aura) in the pyre's colours: this fire is violet at its
//              edge and black at its heart, and gives no light.
//   fire()     black flame as flame: many tongues that share one root, each with a belly, a bend and a hooked tip, merged into one
//              body; the violet edge is what shows of the hotter sheet behind them, so it comes and goes; smaller fires inside it, torn-off
//              licks above it. Never a cut-out with an outline.
//   ash()      flakes curling off, light above and dark below, and a few violet sparks among them. smoke(): thin threads.
//   seam()     skin or hide split by heat: char at the lips, violet in it, a pale thread. seams(): a forking one.
//   char_()    a patch burnt to charcoal, plates with violet in the gaps, its border eaten into what is round it.
//   legs(), foot(): bare legs over three bones. hem(): the burnt edge of a cloth. beads(), placard(), brand(): the court's things.
'use strict';
const G = require('./kit_forge2');
const F4 = require('./kit_foe3');
const D2 = require('./kit_drowned2');
const { E, INK, F2, F3, V2, HOT, P, pal, clip, split, side } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const VH = { bed: '#1e1338', deep: '#43308a', mid: '#7450cc', hot: '#ab90f6', white: '#ece4ff' };
const C = {   // the world's materials
  skin: pal('#988c88', { d: '#554b53', dd: '#292330', l: '#cdc1b8' }), far: pal('#6f656a', { d: '#403842', dd: '#201b28', l: '#978b8c' }), char: pal('#3b3438', { d: '#231e24', dd: '#100d12', l: '#6f6466' }),
  sack: pal('#8b816d', { d: '#4e4744', dd: '#262226', l: '#bdb298' }), sackF: pal('#5d564d', { d: '#36312f', dd: '#1b181b', l: '#857b6b' }), oak: pal('#4a3b34', { d: '#2a2222', dd: '#131013', l: '#7d6757' }), hide: pal('#5d4436', { d: '#32251f', dd: '#17110f', l: '#947058' }),
  iron: { c: '#4c4b52', d: '#29282f', dd: '#121117', l: '#86858c', h: '#d6d6da' }, bone: { c: '#c0b49a', d: '#6a5e54', dd: '#2f2829', l: '#e9dfc6' }, wax: pal('#b9ae98', { d: '#6f6560', dd: '#393139', l: '#e6dcc6' }), linen: pal('#b0a797', { d: '#666064', dd: '#322d36', l: '#ded6c4' }), rubric: '#a22a20', char0: '#0b0910',
};
function violet(fn) { const o = Object.assign({}, HOT); Object.assign(HOT, VH); try { return fn(); } finally { Object.assign(HOT, o); } }
const rnd = (f, a, b) => a + (b - a) * f.r();
const seam = (f, pts, w = 4, k = 1) => violet(() => G.burn(f, pts, w, k));
const seams = (f, p, a, l, w = 4, d = 2) => violet(() => G.burnTree(f, p, a, l, w, { depth: d }));
const sparks = (f, c, a, sp, n, r0, r1, s = 1) => violet(() => G.sparks(f, c, a, sp, n, r0, r1, s));
const glow = (f, c, r, op = 0.3) => G.aura(f, c, r, op, '#5a3cb0');

// one tongue: root p, height h, half width w at its belly, lean (px at the tip), ph: where in its waving it is. grow: px added all round
function tongue(p, h, w, lean, ph, grow = 0, o = {}) {
  const n = 11, A = [], B = [], cx = t => p[0] + lean * Math.pow(t, 1.4) + Math.sin(ph + t * 4.6) * w * 0.85 * Math.pow(t, 0.8) - Math.sin(ph) * w * 0.2 * t, hh = h + grow * 2.4;
  for (let i = 0; i <= n; i++) { const t = i / n, y = p[1] + grow * 0.3 - hh * t, b = (o.free ? Math.min(1, t * 2.6) : 1) * Math.pow(1 - t, 0.85) * (0.72 + 0.62 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 1.25))) * w, g = grow * (1 - t * 0.55) * (o.free ? 1 : Math.min(1, 0.25 + t * 3)), x = cx(t), dx = (cx(Math.min(1, t + 0.05)) - cx(Math.max(0, t - 0.05))) * 3.2 / hh * 1; // the tip hooks over
    A.push([x - (b * (1 + 0.25 * Math.sin(ph * 2 + t * 7)) + g) * (1 - 0.12 * dx), y]); B.push([x + (b * (1 + 0.25 * Math.sin(ph * 3 + 2 + t * 6)) + g), y]); }
  const hook = Math.cos(ph + 4.6) > 0 ? 1 : -1, tip = [cx(1) + hook * w * 0.5, p[1] - hh * 1.03, 1]; return { poly: [...A.slice(0, n), tip, ...B.slice(0, n).reverse()], cx, tip, h: hh, p, w, ph, lean };
}
// roots: list of points along what burns (or c, w). h height, o.n tongues, o.lean, o.w tongue half width, o.licks, o.inner, o.ash, o.dir drift
function fire(f, roots, h, o = {}) {
  const span = E.len(sub(roots[roots.length - 1], roots[0])) || h * 0.4, n = o.n || Math.max(4, Math.round(span / (h * 0.12))), at = t => { const u = t * (roots.length - 1), i = Math.min(roots.length - 2, Math.floor(u)); return roots.length < 2 ? roots[0] : lerp(roots[i], roots[i + 1], u - i); }, w = o.w || Math.min(h * 0.13, Math.max(h * 0.085, span / n * 0.9)), s = o.s || Math.max(1, h / 130), lean = o.lean ?? h * 0.12, T = [];
  for (let i = 0; i < n; i++) { const t = (i + 0.5 + (f.r() - 0.5) * 0.7) / n, m = 0.42 + 0.58 * Math.pow(Math.sin(Math.PI * (0.12 + 0.76 * t)), 0.8), k = (i % 3 === 1 ? 1 : i % 3 === 0 ? 0.66 : 0.84) * rnd(f, 0.78, 1.12) * m; T.push([at(t), h * k, w * rnd(f, 0.75, 1.2) * (0.6 + 0.4 * k), lean * k + (t - 0.5) * -h * 0.05, f.r() * 6.28, f.r() < 0.5]); }
  if (o.glow !== 0) glow(f, add(at(0.5), [lean * 0.4, -h * 0.4]), Math.max(h * 0.62, span * 0.6), o.glow ?? 0.26);
  // the sheet behind: violet, wider than the black in front of it by a different amount for every tongue and shifted to one side
  for (const [p, H, W, L, ph, sd] of T) { const g = rnd(f, 1.0, 3.2) * s; f.flat(tongue(add(p, [(sd ? 1 : -1) * g * 0.7, 0]), H * rnd(f, 1.0, 1.08), W, L, ph, g).poly, sd ? '#5f43b4' : '#4a3496', { op: 0.96 }); }
  for (const [p, H, W, L, ph, sd] of T) if (sd) { const q = tongue(add(p, [s * 1.4, 0]), H * 1.02, W * 0.96, L, ph, 0.8 * s); f.stroke(q.poly.slice(12, 19), 2.6 * s, VH.hot, { op: 0.85 }); }
  const B = T.map(([p, H, W, L, ph]) => tongue(p, H, W, L, ph)); for (const q of B) f.flat(q.poly, C.char0);
  // inside it: the same fire again, smaller, indigo with its own lit edge; then thin lines that follow the rise
  if (o.inner !== false) for (const q of B) { if (f.r() < 0.18) continue; const k = rnd(f, 0.46, 0.68), i = tongue(add(q.p, [q.w * rnd(f, -0.2, 0.2), 0]), q.h * k, q.w * 0.6, q.lean * k * 0.8, q.ph + 0.5, 0); f.flat(i.poly, '#1b1336', { op: 0.95 }); f.stroke(i.poly.slice(1, 9), 1.8 * s, VH.deep, { op: 0.95 }); if (f.r() < 0.6) { const j = tongue(i.p, i.h * 0.5, i.w * 0.55, i.lean * 0.5, i.ph + 0.4, 0); f.flat(j.poly, '#33236c', { op: 0.95 }); if (f.r() < 0.6) f.stroke([j.p, [j.cx(0.35), j.p[1] - j.h * 0.35], [j.cx(0.75), j.p[1] - j.h * 0.75]], 3 * s, VH.mid, { op: 0.8, taper: 'start' }); } }
  for (const q of B) { const l = [0.3, 0.5, 0.7, 0.9].map(t => [q.cx(t) + q.w * 0.12, q.p[1] - q.h * t]); f.stroke(l, 1.7 * s, VH.deep, { op: 0.8 }); }
  // licks that have torn free
  for (let i = 0; i < (o.licks ?? Math.round(n * 0.6)); i++) { const q = B[Math.floor(f.r() * B.length)], p = [q.tip[0] + rnd(f, -6, 10) * s, q.tip[1] - rnd(f, 4, 16) * s], l = h * rnd(f, 0.07, 0.17), a = tongue(p, l, l * 0.24, l * 0.35, f.r() * 6, 0, { free: 1 }); f.flat(tongue(p, l * 1.05, l * 0.24, l * 0.35, a.ph, 1.5 * s, { free: 1 }).poly, '#5f43b4'); f.flat(a.poly, C.char0); }
  if (o.ash !== 0) ash(f, add(at(0.5), [lean * 0.6, -h * 0.75]), span * 0.6 + h * 0.2, h * 0.75, o.ash || Math.round(5 + n * 0.8), s);
  return B;
}
// fire that creeps along an edge: low tongues of every size, close together. pts: the edge
function creep(f, pts, h, n, o = {}) { const L = G.alongLine(pts, n, 0.01, 0.99); for (let i = 0; i < n; i += 3) { const r = L.slice(Math.max(0, i - 1), i + 3); if (r.length > 1) fire(f, r, h * rnd(f, 0.55, 1.15), Object.assign({ n: 4, w: h * 0.13, licks: f.r() < 0.4 ? 1 : 0, ash: 0, glow: 0, s: Math.max(0.8, h / 70) }, o)); } }
function ash(f, c, rx, ry, n = 9, s = 1) {
  for (let i = 0; i < n; i++) { const u = rnd(f, -1, 1), v = Math.pow(f.r(), 0.8), p = [c[0] + u * rx * (0.4 + v * 0.7), c[1] - v * ry], r = rnd(f, 1.4, 3.8) * s * (1.1 - v * 0.5), a = f.r() * 6, q = frame(p, a, r);
    f.flat(q([[-1.1, 0.2], [-0.5, -0.6], [0.5, -0.5], [1.2, 0.1], [0.4, 0.2], [-0.3, 0.6]]), i % 3 ? '#8d8688' : '#4b464b', { stroke: '#1a161c', sw: 0.7 * s }); f.line(q([[-0.6, -0.3], [0.3, -0.35], [0.9, 0]]), 0.8 * s, '#d8d0cc', { op: 0.75 }); if (i % 4 === 1) { const z = add(p, [rnd(f, -9, 9) * s, rnd(f, -9, 9) * s]); f.line([z, add(z, [1.6 * s, -3.4 * s])], 1.5 * s, VH.hot, { straight: true }); } }
}
const smoke = (f, p, h, w = 8, n = 3, op = 0.4) => { for (let i = 0; i < n; i++) { const x = p[0] + rnd(f, -w, w) * 0.4, l = h * rnd(f, 0.6, 1), s = (i % 2 ? 1 : -1) * w * rnd(f, 0.6, 1.2); f.stroke([[x, p[1]], [x + s, p[1] - l * 0.25], [x - s * 0.5, p[1] - l * 0.5], [x + s * 1.1, p[1] - l * 0.76], [x + s * 0.3, p[1] - l]], w * 0.5, i % 2 ? '#3a353f' : '#6d6670', { op }); } };
// a patch burnt to charcoal. poly: its outline; hot: lines along which it still burns
function charPatch(f, poly, hot = [], o = {}) {
  const c = E.bbox(poly), m = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2], rag = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(E.len(sub(q, p)) / (o.step || 11))); for (let k = 0; k < n; k++) { const z = lerp(p, q, k / n), d = norm(sub(z, m)); rag.push(add(z, mul(d, rnd(f, -5, 6) * (o.rag ?? 1)))); } });
  f.flat(rag.map(p => add(m, mul(sub(p, m), 1.1))), '#15101a', { op: 0.55 }); violet(() => G.crust(f, rag, Object.assign({ size: 13, gap: 1.3, gapHot: 4.4, edge: false, ink: 0.9, thin: 0.3, jit: 0.9, col: { c: '#37313a', d: '#231e27', dd: '#0e0b12', l: '#635b62', h: '#9a9097' }, heat: p => Math.max(0, ...hot.map(l => 1 - G.dline(p, l) / (o.reach || 13))) }, o.crust || {})));
}
// the hem of a cloth where fire ate it: a black border that follows the hem's own edge, violet specks in it, a curl of ash
function hem(f, edge, w, o = {}) { const n = edge.length, d = o.dir || [0, -1], up = edge.map((p, i) => add(p, mul(d, w * rnd(f, 0.45, 1.35)))); f.flat([...edge.map(p => sub(p, mul(d, w * 0.5))), ...up.slice().reverse()], '#131016', { op: 0.9 }); f.flat([...edge.map(p => sub(p, mul(d, w * 0.5))), ...up.map(p => add(p, mul(d, w * 0.6))).reverse()], '#1c161c', { op: 0.4 });
  for (let i = 0; i < n - 1; i++) if (f.r() < (o.hot ?? 0.45)) { const a = lerp(edge[i], edge[i + 1], f.r() * 0.4), b = lerp(edge[i], edge[i + 1], 0.6 + f.r() * 0.4); f.line([add(a, mul(d, 1.6)), add(b, mul(d, 1.6))], 1.8 * (o.s || 1), f.r() < 0.4 ? VH.hot : VH.mid); } }
// a ragged edge from a to b: teeth of every length, some hanging in strips
const rag = (f, a, b, n, d = 9, drop = [0, 1]) => { const o = []; for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n), k = i === 0 || i === n ? 0.2 : (i % 2 ? rnd(f, 0.6, 1.5) : rnd(f, -0.5, 0.2)); o.push([...add(p, mul(drop, d * k)), i % 2 ? 1 : 0]); } return o; };
// ---- bare legs: thigh and shin in one outline, then the foot. B: names of the three bones. o.after as limb2
function foot(f, top, A, wt, bones, p, o = {}) { const FL = D2.FLESH, k = Object.assign({}, FL); Object.assign(FL, { l: p.l, nail: o.nail || mix(p.c, '#2a2028', 0.45), d: p.d, dd: p.dd }); try { D2.bareFoot(f, top, A, wt, bones, F3.flesh(f, p, { hatch: false, inkW: 1.6, inkHeavy: 3 }), o); } finally { Object.assign(FL, k); } }
function leg(f, H, J, A, ws, p, B, o = {}) { const r = F3.limb2(f, H, J, A, ws, p, [B[0], B[1]], { leg: true, after: o.after, out: o.out || [1, 0.02] }); foot(f, lerp(J, A, 0.62), A, ws[4] * 1.16, [B[1], B[2]], p, o.foot || {}); return r; }
// ---- the court's things
function beads(f, pts, r, n, o = {}) { const L = G.alongLine(pts, n, 0, 1); f.line(L, 1.5, '#1c1518'); L.forEach((p, i) => { const R = r * (i % 6 === 5 ? 1.35 : 0.9 + 0.2 * f.r()); f.flat(ell(p, R, R * 0.92, 0, 9), i % 4 === 2 ? '#241d20' : (o.col || '#5a4034'), { stroke: INK, sw: 1.1 }); f.flat(ell(add(p, mul(f.L, R * 0.4)), R * 0.32, R * 0.26, 0, 6), '#c6a58c', { op: 0.75 }); }); return L; }
function cross(f, p, a, s, c = C.iron) { const q = frame(p, a, s)([[-0.13, 0], [0.13, 0], [0.12, 0.28], [0.44, 0.26], [0.45, 0.48], [0.12, 0.5], [0.14, 1.2], [-0.13, 1.22], [-0.12, 0.5], [-0.42, 0.52], [-0.44, 0.28], [-0.12, 0.28]].map(v => [...v, 1])); f.flat(q, c.c, { stroke: INK, sw: Math.max(1.2, s * 0.08) }); f.line(frame(p, a, s)([[0.05, 0.1], [0.05, 1.1]]), Math.max(0.9, s * 0.06), c.h || c.l, { op: 0.7 }); }
// a board or sheet with a sentence in red: rows of strokes of uneven length that read as a clerk's hand. F: frame of a unit square
function sentence(f, F, o = {}) { const n = o.rows || 4; for (let i = 0; i < n; i++) { const y = -0.32 + i * 0.64 / (n - 1 || 1); let x = -0.4; while (x < 0.38) { const w = rnd(f, 0.05, 0.16); if (x + w > 0.42) break; const l = F([[x, y + rnd(f, -0.03, 0.03)], [x + w * 0.3, y - 0.07], [x + w * 0.5, y + 0.05], [x + w, y - 0.02]]); f.line(l, o.w || 1.8, o.col || C.rubric, { op: 0.92 }); if (f.r() < 0.4) f.line(F([[x + w * 0.4, y - 0.12], [x + w * 0.4, y + 0.06]]), o.w || 1.8, o.col || C.rubric, { op: 0.9 }); x += w + rnd(f, 0.03, 0.06); } } }
function placard(f, c, a, w, h, o = {}) { const F = q => frame(c, a, 1)(q.map(([x, y, z]) => [x * w, y * h, z])), b = [[-0.5, -0.5, 1], [-0.1, -0.52], [0.36, -0.49], [0.5, -0.4, 1], [0.49, 0.1], [0.5, 0.36], [0.4, 0.5, 1], [0, 0.49], [-0.3, 0.52], [-0.44, 0.42, 1], [-0.51, 0.1]], cc = o.c || pal('#93805f', { d: '#524536', dd: '#241c18', l: '#c8b48c' }), d = f.part(F(b), { fill: cc.c, shadow: cc.d, light: cc.l, shade: 0.2, maxShade: 6, inkW: 1.6, inkHeavy: 3, tex: 'wood' + f.o.seed, texOp: 0.35, hatch: false }); clip(f, d, () => { for (const q of [[[0.2, -0.6], [0.6, -0.6], [0.6, -0.1], [0.42, -0.24], [0.36, -0.4]], [[-0.6, 0.2], [-0.42, 0.28], [-0.3, 0.42], [-0.1, 0.6], [-0.6, 0.6]]]) f.flat(F(q), '#141014', { op: 0.85 }); sentence(f, F, Object.assign({ rows: 4 }, o)); f.line(F([[-0.48, -0.44], [0, -0.46], [0.4, -0.43]]), 1.2, cc.l, { op: 0.7 }); }); return F; }
// the inquisition's mark: a flame in a ring broken at the foot, seared in
function brand(f, c, a, s, o = {}) { const F = frame(c, a, s), l = [[0.02, 0.62], [-0.34, 0.34], [-0.3, -0.06], [-0.06, -0.34], [-0.04, -0.72], [0.22, -0.4], [0.2, -0.16], [0.36, -0.02], [0.3, 0.36], [0.02, 0.62]]; f.line(F(l), s * 0.26, o.under || '#1a1216', { op: 0.9 }); f.line(F(l).map(q => add(q, [0.8, -1])), s * 0.07, o.lit || '#b79a94', { op: 0.75 }); f.line(F([[0.02, 0.36], [-0.08, 0.1], [0.06, -0.12]]), s * 0.12, o.under || '#1a1216'); }
const foe = (seed, o = {}) => G.foeBase(seed, Object.assign({ shadowTint: '#17131c', mud: '#1b171c', grimeY: 99999 }, o));
// what lies under them: a contact shadow and the pyre's ash, a low drift with an edge
function floor(f, c, rx, ry = 10, o = {}) { G.floor(f, c, rx, ry, { bits: 0 }); for (let i = 0; i < (o.drifts ?? 3); i++) { const x = c[0] + rx * rnd(f, -0.8, 0.8), l = rx * rnd(f, 0.16, 0.34), h = ry * rnd(f, 0.4, 0.8), y = c[1] + rnd(f, 0, ry * 0.4), q = [[x - l, y, 1], [x - l * 0.5, y - h * 0.6], [x + l * 0.1, y - h], [x + l * 0.6, y - h * 0.5], [x + l, y, 1], [x, y + h * 0.3]]; f.flat(q, '#6d6769', { op: 0.9 }); f.flat(q.map(([a, b, z]) => [a - l * 0.1, b + h * 0.35, z]), '#3b363c', { op: 0.6 }); f.stroke([[x - l * 0.4, y - h * 0.55], [x + l * 0.1, y - h * 0.95], [x + l * 0.5, y - h * 0.6]], 1.6, '#bab2ae', { op: 0.8 }); } for (let i = 0; i < (o.bits ?? 9); i++) { const p = [c[0] + rnd(f, -1, 1) * rx, c[1] + rnd(f, -0.2, 0.6) * ry], r = rnd(f, 1.4, 3.6); f.flat([add(p, [-r * 1.4, 0]), add(p, [-r * 0.3, -r]), add(p, [r * 1.3, -r * 0.3]), add(p, [r * 0.8, r * 0.5])].map(q => [...q, 1]), i % 3 ? '#2a2529' : '#807779', { stroke: INK, sw: 0.7 }); } }
// ---- beasts: a leg as its front line and its back line (hip to pastern), shaded across the form between them, muscles as drawn planes.
// front, back: outlines from the root down; top: points that close it in the body; cuts as split(). o.lit, o.lines [[pts, w]], o.after(q)
const along = l => { const D = [0]; for (let i = 1; i < l.length; i++) D.push(D[i - 1] + E.len(sub(l[i], l[i - 1]))); const T = D[D.length - 1]; return t => { const s = Math.max(0, Math.min(1, t)) * T; let i = D.findIndex(v => v >= s - 1e-6); if (i < 1) i = 1; return lerp(l[i - 1], l[i], (s - D[i - 1]) / (D[i] - D[i - 1] || 1)); }; };
const curve = (l, n = 8) => G.F2.spline ? G.F2.spline(l, n) : l;
function beastLeg(f, front, back, top, c, far, cuts, o = {}) {
  const A = along(curve(front.map(p => [p[0], p[1]]))), B = along(curve(back.map(p => [p[0], p[1]]))), q = (t, k) => lerp(A(t), B(t), k), poly = [...front, ...back.slice().reverse(), ...top], w = (t, a) => 0.05 * Math.sin(t * 9 + a) + 0.03 * Math.sin(t * 21 + a * 2), band = (a, b, t0 = 0, t1 = 1, n = 22) => { const X = [], Y = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; X.push(q(t, typeof a === 'function' ? a(t) : a)); Y.push(q(t, typeof b === 'function' ? b(t) : b)); } return [...X, ...Y.reverse()]; };
  split(f, () => { const d = f.part(poly, F3.flesh(f, c, { inkW: 0, inkHeavy: 0, shade: 0, hatch: false, cast: far ? false : undefined }));
    clip(f, d, () => { f.flat(band(t => 0.56 + w(t, 1), 1.4), c.d, { op: 0.85 }); f.flat(band(t => 0.8 + w(t, 2), 1.4), c.dd, { op: 0.6 }); f.flat(band(t => 0.1 + w(t, 3) * 0.5, t => 0.32 + w(t, 4)), c.l, { op: far ? 0.2 : 0.46 });
      const n = Math.round(E.len(sub(front[0], front[front.length - 1])) / 7); for (let i = 0; i < n; i++) { const t = (i + 0.2 + f.r() * 0.6) / n; f.stroke([q(t, 0.5), q(t + 0.012, 0.64), q(t + 0.01, 0.8)], 1.8, INK, { op: 0.42 }); }
      for (const [l, z, op] of o.lit || []) f.flat(l, z || c.l, { op: op ?? (far ? 0.2 : 0.42) }); for (const [l, z, op] of o.lines || []) { f.stroke(l, z, c.dd, { op: op ?? 0.65 }); f.stroke(l.map(p => add(p, mul(f.L, z * 0.8))), z * 0.5, c.l, { op: far ? 0.15 : 0.32 }); } if (o.after) o.after(q, band); });
    f.line(front, o.ink ?? 2.2, INK); f.line(back, (o.ink ?? 2.2) * 1.9, INK); if (o.over) o.over(q); }, cuts);
  return { q, band, poly };
}
// a dog's foot, or any toed one: A the pastern's middle, s its scale, the ground at gy; toes knuckled, each with its blunt claw
function paw(f, A, s, gy, c, o = {}) { const F = q => q.map(([x, y, z]) => [A[0] + x * s, gy + y * s, z]), lk = (x = {}) => F3.flesh(f, c, Object.assign({ inkW: 1.5, inkHeavy: 2.8, hatch: false, cast: false, maxShade: 6 * s }, x)); f.part(F([[-16, -44], [14, -46], [26, -34], [32, -18], [20, -2], [-16, 0], [-24, -10], [-22, -26]]), lk()); for (const [x, y, r] of [[52, -13, 11], [43, -12, 13], [30, -11, 14], [15, -10, 13]].slice(o.far ? 1 : 0)) { f.flat(F([[x + r * 0.5, y - 3], [x + r + 8, y + 2], [x + r + 11, y + 10, 1], [x + r * 0.5, y + 8]]), '#1a161b', { stroke: INK, sw: 1.2 }); const d = f.part(F([[x - r * 1.3, y - r * 0.9], [x - r * 0.2, y - r * 1.5], [x + r * 0.7, y - r * 0.9], [x + r, y + 2], [x + r * 0.5, y + 10], [x - r * 0.9, y + 10], [x - r * 1.5, y]]), lk()); clip(f, d, () => f.flat(F([[x - r * 2, y + 2], [x + r * 1.4, y + 3], [x + r * 1.4, y + 14], [x - r * 2, y + 14]]), c.dd, { op: 0.6 })); f.flat(F([[x - r * 0.4, y - r * 1.2], [x + r * 0.4, y - r * 0.9], [x + r * 0.5, y - r * 0.3], [x - r * 0.2, y - r * 0.6]]), c.l, { op: o.far ? 0.25 : 0.6 }); } }
module.exports = { along, curve, beastLeg, paw, G, F4, D2, E, INK, F2, F3, V2, HOT, VH, P, C, pal, clip, split, side, violet, rnd, seam, seams, sparks, glow, tongue, fire, creep, ash, smoke, charPatch, hem, rag, foot, leg, beads, cross, sentence, placard, brand, foe, floor };
