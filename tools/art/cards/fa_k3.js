// The kinds of object, batch 6 (2026-12-07): cord, scroll, charter, illuminated initial, door, pulley, purse,
// gauntlet, spigot, ewer, salt, sack, keg, hand mirror, pocket watch, feather, quill, skull, sword
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const B3 = () => require('./float_b3').B3H;
const fold = (f, pts, col, w = 2) => f.raw(`<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`);
const parch = v => SO.mat(['#d8c8a0', '#cdb98c', '#e0d2ae', '#c8b48a'][v % 4], 'matte', { lit: '#f2e6c8', grain: 0.08 });
// lines of a scribe's hand between x0 and x1 at heights ys (fig px via q)
const writing = (f, q, x0, x1, ys, col = '#2a1e14', w = 1.8) => { for (const y of ys) { const pts = []; for (let x = x0; x <= x1; x += (x1 - x0) / 30) pts.push(q(x, y + Math.sin(x * 900 + y * 300) * 0.002 + (Math.sin(x * 371 + y * 50) > 0.7 ? 0.003 : 0))); f.raw(`<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" opacity="0.8"/>`); } };
// a hanging wax seal on its cord: the cord from a to the seal, plumb (the card turns the object; seals hang in fx)
const sealAt = (C, p, len, col, r) => { const a = C.rotPt(p), b = [a[0], a[1] + len]; return `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${INK}" stroke-width="5"/><path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#c8a868" stroke-width="2.6"/><circle cx="${f1(b[0])}" cy="${f1(b[1] + r)}" r="${f1(r)}" fill="${col}" stroke="${INK}" stroke-width="3"/><circle cx="${f1(b[0])}" cy="${f1(b[1] + r)}" r="${f1(r * 0.62)}" fill="none" stroke="${mix(col, '#fff', 0.35)}" stroke-width="2"/><path d="M${f1(b[0] - r * 0.3)} ${f1(b[1] + r)} l${f1(r * 0.6)} 0 M${f1(b[0])} ${f1(b[1] + r * 0.7)} l0 ${f1(r * 0.6)}" stroke="${mix(col, '#fff', 0.35)}" stroke-width="2"/>`; };

// ---- CORD: a length of braided cord tied in a knot, its ends whipped or frayed
def('cord', { size: 0.34, Yc: 0.16, look: 0, set: v => ({ rot: [-10, 14, -18, 8, 20][v % 5] }), draw({ f, u, q, C, v }) {
  const col = ['#a08a5a', '#7a2a1e', '#3a3a3a', '#c8b48a', '#5a4a3a'][v % 5], m = SO.mat(col, 'matte', { lit: mix(col, '#f4e8c8', 0.4) }), w = SO.w(16);
  const a = [q(-0.2, 0.3), q(-0.1, 0.26), q(-0.02, 0.2), q(0.02, 0.14), q(-0.03, 0.09), q(-0.08, 0.12), q(-0.06, 0.18), q(0.02, 0.2)], b = [q(0.02, 0.2), q(0.1, 0.17), q(0.16, 0.1), q(0.12, 0.03), q(0.2, 0.0)];
  B3().ropeAt(f, a, w, m); B3().ropeAt(f, b, w, m);
  B3().ropeAt(f, [q(-0.04, 0.22), q(0.0, 0.16), q(0.04, 0.12)], w, m);   // the knot's crossing over
  for (const [p, d] of [[q(-0.2, 0.3), [-1, -0.4]], [q(0.2, 0.0), [1, 0.1]]]) { for (let k = 0; k < 6; k++) { const a2 = Math.atan2(d[1], d[0]) + (k - 2.5) * 0.18; f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} q${f1(Math.cos(a2) * SO.w(14))} ${f1(Math.sin(a2) * SO.w(14) + SO.w(4))} ${f1(Math.cos(a2) * SO.w(26))} ${f1(Math.sin(a2) * SO.w(26))}" stroke="${m.lit}" stroke-width="${SO.w(2)}" fill="none"/>`); } }
  if (v % 2) for (const p of [q(-0.17, 0.29), q(-0.15, 0.285)]) f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(4)}" ry="${SO.w(10)}" transform="rotate(-30 ${f1(p[0])} ${f1(p[1])})" fill="#2a1e14" opacity="0.8"/>`);
  return { top: [0, 0.22], strike: [0, 0.2], edge: [[-0.2, 0.3], [-0.1, 0.27], [-0.02, 0.21], [0.05, 0.2], [0.1, 0.18]], under: [[-0.06, 0.09], [0.14, 0.05]], drip: [[0.2, 0.0], [-0.03, 0.09]], hole: [-0.06, 0.15, 0.012, 0.012], cut: m.lit, fireW: 0.5, fireH: 0.5 }; } });

// ---- SCROLL: a parchment scroll half unrolled, its two rolls, the written sheet between, a ribbon and seal on one roll
def('scroll', { size: 0.34, Yc: 0.16, look: 0.1, set: v => ({ rot: [-16, 12, -8, 20][v % 4] }), draw({ f, u, q, C, v }) {
  const pm = parch(v), y0 = 0.05, y1 = 0.29, x0 = -0.16, x1 = 0.16;
  const sheet = [q(x0, y1), q(x1, y1 - 0.01), q(x1, y0 - 0.01), q(x0, y0)]; SO.face(f, sheet, pm, { lum: 0.82 });
  writing(f, q, x0 + 0.03, x1 - 0.03, [0.26, 0.24, 0.22, 0.2, 0.18, 0.16, 0.14, 0.12, 0.1, 0.08].slice(0, 7 + v % 4));
  if (v % 2) f.raw(`<path d="M${q(x0 + 0.03, 0.265).join(' ')} l${SO.w(14)} 0" stroke="#8a1a12" stroke-width="${SO.w(5)}"/>`);
  for (const [x, yy] of [[x0, [y0, y1]], [x1, [y0 - 0.01, y1 - 0.01]]]) { const c0 = q(x, yy[1] + 0.01), c1 = q(x, yy[0] - 0.01), rr = 0.025 * u;
    f.raw(`<path d="${SO.pd([[c0[0] - rr, c0[1]], [c0[0] + rr, c0[1]], [c1[0] + rr, c1[1]], [c1[0] - rr, c1[1]]])}" fill="${pm.mid}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><path d="M${f1(c0[0] - rr * 0.5)} ${f1(c0[1])} L${f1(c1[0] - rr * 0.5)} ${f1(c1[1])}" stroke="${pm.lit}" stroke-width="${SO.w(4)}"/><path d="M${f1(c0[0] + rr * 0.6)} ${f1(c0[1])} L${f1(c1[0] + rr * 0.6)} ${f1(c1[1])}" stroke="${pm.sh}" stroke-width="${SO.w(5)}"/>`);
    for (const c of [c0, c1]) f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr)}" ry="${f1(rr * 0.35)}" fill="${pm.sh}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(c[0] - rr * 0.7)} ${f1(c[1])} a${f1(rr * 0.7)} ${f1(rr * 0.25)} 0 1 0 ${f1(rr * 1.4)} 0" fill="none" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  // the ribbon round the right roll and its seal
  const rc = q(x1, 0.17); f.raw(`<path d="M${f1(rc[0] - 0.026 * u)} ${f1(rc[1])} L${f1(rc[0] + 0.026 * u)} ${f1(rc[1] + SO.w(4))}" stroke="#7a1a12" stroke-width="${SO.w(8)}"/>`);
  f.raw(`<circle cx="${f1(rc[0] + 0.03 * u)}" cy="${f1(rc[1] + 0.03 * u)}" r="${f1(0.02 * u)}" fill="#8a1a12" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><circle cx="${f1(rc[0] + 0.03 * u)}" cy="${f1(rc[1] + 0.03 * u)}" r="${f1(0.012 * u)}" fill="none" stroke="#c84a3a" stroke-width="${SO.w(1.6)}"/>`);
  return { top: [0, y1], strike: [0, y1], edge: [[x0, y1 + 0.01], [-0.08, y1], [0, y1 - 0.005], [0.08, y1 - 0.007], [x1, y1]], under: [[x0, y0 - 0.01], [x1, y0 - 0.02]], drip: [[x0, y0 - 0.02], [0.02, y0 - 0.01]], hole: [0.04, 0.17, 0.03, 0.03], cut: '#efe2c0' }; } });

// ---- CHARTER: a charter on parchment, its plica folded up along the foot, seals hanging from it on cords
def('charter', { size: 0.4, Yc: 0.2, look: 0, set: { rot: 0 }, draw({ f, u, q, C, v }) {
  const pm = parch(v), W = 0.17, sheet = [q(-W, 0.4), q(W, 0.4), q(W, 0.12), q(-W, 0.12)];
  SO.slab(f, sheet, [SO.w(4), SO.w(3)], pm, { frontLum: 0.84 });
  writing(f, q, -W + 0.025, W - 0.025, [0.37, 0.35, 0.33, 0.31, 0.29, 0.27, 0.25, 0.23, 0.21, 0.19, 0.17]);
  f.raw(`<path d="M${q(-W + 0.025, 0.375).join(' ')} l${SO.w(18)} 0" stroke="#2a1e14" stroke-width="${SO.w(6)}"/>`);
  SO.face(f, [q(-W, 0.15), q(W, 0.15), q(W, 0.12), q(-W, 0.12)], pm, { lum: 0.6 });   // the plica
  for (let k = 0; k < 3; k++) { const x = -0.1 + k * 0.1; f.raw(`<ellipse cx="${q(x, 0.135)[0]}" cy="${q(x, 0.135)[1]}" rx="${SO.w(3)}" ry="${SO.w(2)}" fill="#1a120a"/>`); }
  // the parchment's cockling, a stain
  fold(f, [q(-W, 0.3), q(0, 0.31), q(W, 0.29)], mix(pm.base, '#5a4020', 0.4), 1.2);
  if (v % 2) f.raw(`<ellipse cx="${q(0.08, 0.22)[0]}" cy="${q(0.08, 0.22)[1]}" rx="${f1(0.04 * u)}" ry="${f1(0.03 * u)}" fill="#8a6a3a" opacity="0.3"/>`);
  return { top: [0, 0.4], strike: [0, 0.4], edge: [[-W, 0.4], [-W / 2, 0.4], [0, 0.4], [W / 2, 0.4], [W, 0.4]], under: [[-W, 0.12], [W, 0.12]], drip: [[-W, 0.12], [W, 0.12]], hole: [0.05, 0.28, 0.03, 0.03], cut: '#efe2c0', seals: 2 + v % 3 }; },
  after(C, A, course, v) { C.layer('fx'); const k = C.K(C.Z), cols = ['#8a1a12', '#2e4a2e', '#7a5a1e', '#3a2a40']; for (let i = 0; i < A.seals; i++) { const x = -0.1 + i * 0.2 / Math.max(1, A.seals - 1); C.raw(sealAt(C, C.P(x, 0.135, C.Z), k * (0.05 + (i % 2) * 0.03), cols[(i + v) % 4], k * 0.026)); } } });

// ---- INITIAL: a leaf of a book with an illuminated initial: the letter in gold on a blue and red ground, vine work
def('initial', { size: 0.36, Yc: 0.18, look: 0, set: v => ({ rot: [-8, 10, -14, 6][v % 4] }), draw({ f, u, q, C, v }) {
  const pm = parch(v), W = 0.13, H = 0.36, leaf = [q(-W, H), q(W, H - 0.005), q(W + 0.004, 0.0), q(-W, 0.004)];
  SO.slab(f, leaf, [SO.w(3), SO.w(2)], pm, { frontLum: 0.84 });
  const L0 = ['B', 'D', 'O', 'R', 'S', 'A', 'M'][v], bx = -W + 0.02, by = H - 0.02, bs = 0.12, box = [q(bx, by), q(bx + bs, by), q(bx + bs, by - bs), q(bx, by - bs)];
  f.raw(`<path d="${SO.pd(box)}" fill="${['#2a4a8a', '#8a1a12', '#2e5a3a'][v % 3]}" stroke="${INK}" stroke-width="${SO.w(3)}"/><path d="${SO.pd([q(bx + 0.008, by - 0.008), q(bx + bs - 0.008, by - 0.008), q(bx + bs - 0.008, by - bs + 0.008), q(bx + 0.008, by - bs + 0.008)])}" fill="none" stroke="#e8c868" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 9; k++) { const p = q(bx + 0.015 + (k % 3) * 0.045, by - 0.015 - Math.floor(k / 3) * 0.045); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(2.4)}" fill="#e8c868" opacity="0.7"/>`); }
  for (const st of STROKE[L0] || []) { const pts = st.map(([gx, gy]) => q(bx + 0.025 + gx * 0.07, by - 0.02 - gy * 0.08)); f.raw(`<path d="${SO.pd(pts, false)}" stroke="${INK}" stroke-width="${SO.w(14)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${SO.pd(pts, false)}" stroke="#d8a838" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${SO.pd(pts.map(p => [p[0] - SO.w(2), p[1] - SO.w(2)]), false)}" stroke="#fff0b0" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); }
  // the vine trailing down the margin from the initial, leaves and berries
  const vine = [q(bx + 0.005, by - bs), q(bx - 0.005, by - bs - 0.06), q(bx + 0.006, by - bs - 0.13), q(bx - 0.004, by - bs - 0.2)]; f.raw(`<path d="${SO.sm(vine, false)}" stroke="#2e5a3a" stroke-width="${SO.w(3)}" fill="none"/>`);
  for (let k = 0; k < 5; k++) { const p = lerp(vine[0], vine[3], (k + 0.5) / 5); f.raw(`<ellipse cx="${f1(p[0] + (k % 2 ? 1 : -1) * SO.w(8))}" cy="${f1(p[1])}" rx="${SO.w(7)}" ry="${SO.w(3.4)}" transform="rotate(${k % 2 ? 30 : -30} ${f1(p[0])} ${f1(p[1])})" fill="#3e7a4a" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); if (k % 2) f.raw(`<circle cx="${f1(p[0] - SO.w(8))}" cy="${f1(p[1] + SO.w(6))}" r="${SO.w(3.4)}" fill="#8a1a12" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
  writing(f, q, bx + bs + 0.015, W - 0.02, [by - 0.015, by - 0.04, by - 0.065, by - 0.09, by - 0.115]); writing(f, q, -W + 0.035, W - 0.02, [0.19, 0.165, 0.14, 0.115, 0.09, 0.065, 0.04]);
  f.raw(`<path d="M${q(-W + 0.035, 0.19).join(' ')} l${SO.w(30)} 0" stroke="#8a1a12" stroke-width="${SO.w(2.4)}"/>`);
  return { top: [0, H], strike: [0, H], edge: [[-W, H], [-W / 2, H], [0, H - 0.002], [W / 2, H - 0.004], [W, H - 0.005]], under: [[-W, 0.004], [W, 0.0]], drip: [[-W, 0.004], [W, 0.0]], hole: [0.05, 0.12, 0.03, 0.03], cut: '#efe2c0' }; } });

// ---- DOOR: a heavy oak door: vertical planks, iron strap hinges with their curling ends, studs, a ring handle
def('door', { size: 0.66, Yc: 0.32, look: 0, set: v => ({ rot: [-6, 8, -4][v % 3] }), draw({ f, u, q, C, v }) {
  const oak = SO.mat(['#5a3e26', '#6a4a2e', '#4a3420'][v % 3], 'matte', { lit: '#a8845a' }), iron = SO.MAT.darkIron(), W = 0.2, H = 0.62;
  const shape = v % 2 ? [q(-W, 0), q(W, 0), q(W, H - 0.1), q(W * 0.7, H - 0.03), q(0, H), q(-W * 0.7, H - 0.03), q(-W, H - 0.1)] : [q(-W, 0), q(W, 0), q(W, H), q(-W, H)];
  SO.slab(f, shape, [SO.w(16), SO.w(-8)], oak, { frontLum: 0.72 });
  const clip = SO.clipTo(f, SO.pd(shape)); let g = '';
  for (let k = 1; k < 5; k++) { const x = -W + k * 0.08; g += `<path d="M${q(x, -0.01).join(' ')} L${q(x, H + 0.01).join(' ')}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`; }
  for (let k = 0; k < 10; k++) { const x = -W + 0.02 + k * 0.04; g += `<path d="M${q(x, 0.02).join(' ')} Q${q(x + 0.008, H * 0.5).join(' ')} ${q(x, H - 0.02).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.4"/>`; }
  f.raw(`<g ${clip}>${g}</g>`);
  for (const y of [0.12, H - 0.16]) { SO.slab(f, [q(-W - 0.02, y + 0.018), q(0.1, y + 0.018), q(0.1, y - 0.018), q(-W - 0.02, y - 0.018)], [SO.w(3), SO.w(-3)], iron, { frontLum: 0.6 }); SO.tube(f, p => p, [q(0.1, y), q(0.13, y + 0.02), q(0.15, y), q(0.13, y - 0.015), q(0.12, y)], SO.w(7), iron); for (let k = 0; k < 5; k++) SO.rivet(f, q(-W + 0.02 + k * 0.05, y), SO.w(3.4), iron); }
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) SO.rivet(f, q(-W + 0.04 + j * 0.16, 0.22 + k * 0.08), SO.w(3), iron);
  SO.lathe(f, p => p.map(z => [z[0] + q(0.12, 0.32)[0], z[1] + q(0.12, 0.32)[1]]), [[SO.w(9), -SO.w(5)], [SO.w(12), 0], [SO.w(9), SO.w(5)]], { mat: iron, t: 0.8, top: 'flat' });
  SO.tube(f, p => p, ellP(q(0.12, 0.27), 0.03 * u, 0.04 * u, 0, 24).concat([ellP(q(0.12, 0.27), 0.03 * u, 0.04 * u, 0, 24)[0]]), SO.w(6), iron);
  return { top: [0, H], strike: [0, H], edge: (v % 2 ? [[-W, H - 0.1], [-W * 0.7, H - 0.03], [0, H], [W * 0.7, H - 0.03], [W, H - 0.1]] : [[-W, H], [-W / 2, H], [0, H], [W / 2, H], [W, H]]), under: [[-W, 0], [W, 0]], drip: [[-W + 0.05, 0], [W - 0.05, 0]], hole: [-0.06, 0.4, 0.04, 0.05], cut: '#a8845a', fireW: 0.5, fireH: 0.3 }; } });

// ---- PULLEY: a wooden pulley block, its iron sheave and strop, a hook; the rope over it, both falls hanging
def('pulley', { size: 0.42, Yc: 0.2, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, C, v }) {
  const oak = SO.MAT.oak(), iron = SO.MAT.darkIron(), rope = SO.mat('#a08a5a', 'matte', { lit: '#d8c8a0' });
  SO.tube(f, p => p, [q(0, 0.36), q(0, 0.6)], SO.w(8), iron, { straight: true });
  SO.tube(f, p => p, [q(0, 0.36), q(-0.02, 0.34), q(-0.03, 0.31), q(-0.015, 0.295), q(0.015, 0.3)], SO.w(10), iron);   // the hook
  SO.slab(f, [q(-0.07, 0.3), q(0.07, 0.3), q(0.075, 0.12), q(-0.075, 0.12)], [SO.w(10), SO.w(-6)], oak, { frontLum: 0.74, smooth: false });
  const c = q(0, 0.21); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.045 * u)}" ry="${f1(0.06 * u)}" fill="#1a120a" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  SO.lathe(f, p => p.map(z => [z[0] + c[0], z[1] + c[1]]), [[0.04 * u, -0.006 * u], [0.042 * u, 0], [0.04 * u, 0.006 * u]], { mat: iron, t: 1.3, top: 'flat' }); SO.rivet(f, c, SO.w(6), iron);
  SO.tube(f, p => p, [q(-0.075, 0.3), q(-0.08, 0.12), q(0, 0.095), q(0.08, 0.12), q(0.075, 0.3)], SO.w(8), iron);   // the strop
  const B = B3(); B.ropeAt(f, [q(-0.045, 0.21), q(-0.045, 0.0), q(-0.045, -0.15)], SO.w(13), rope); B.ropeAt(f, [q(0.045, 0.21), q(0.045, 0.05), q(0.045, -0.06)], SO.w(13), rope);
  B.ropeAt(f, [q(-0.045, 0.2), q(-0.03, 0.255), q(0.0, 0.268), q(0.03, 0.255), q(0.045, 0.2)], SO.w(13), rope);
  return { top: [0, 0.3], strike: [0, 0.34], edge: [[-0.075, 0.3], [-0.035, 0.3], [0, 0.3], [0.035, 0.3], [0.075, 0.3]], under: [[-0.075, 0.12], [0.075, 0.12]], drip: [[-0.045, -0.15], [0.045, -0.06]], hole: [0.03, 0.16, 0.012, 0.015], cut: '#a8845a', fireW: 0.4, fireH: 0.4 }; } });

// ---- PURSE: a soft leather purse gathered at the neck on its drawstring, coins at its mouth
def('purse', { size: 0.26, Yc: 0.12, look: 0.15, draw({ f, u, q, C, v }) {
  const lea = ['#6a4428', '#4a3020', '#7a5a3a'][v % 3];
  const body = [q(-0.12, 0.0), q(-0.04, -0.02), q(0.06, -0.015), q(0.12, 0.02), q(0.125, 0.07), q(0.09, 0.12), q(0.04, 0.15), q(0.02, 0.165), q(-0.03, 0.165), q(-0.07, 0.14), q(-0.12, 0.09), q(-0.135, 0.04)];
  part(f, body, lea, { shade: 0.5, hi: 0.18 });
  part(f, [q(-0.04, 0.16), q(0.04, 0.16), q(0.065, 0.205), q(0.025, 0.188), q(0.0, 0.215), q(-0.022, 0.188), q(-0.065, 0.205)], mix(lea, '#e8c898', 0.12), { shade: 0.4 });
  f.line([q(-0.045, 0.165), q(0.0, 0.158), q(0.045, 0.165)], 2.6, '#c8b088'); f.line([q(0.04, 0.163), q(0.075, 0.13), q(0.085, 0.1)], 2.2, '#c8b088');
  for (const [a, b] of [[q(-0.09, 0.12), q(-0.06, 0.03)], [q(-0.01, 0.15), q(0.01, 0.06)], [q(0.07, 0.12), q(0.07, 0.05)]]) f.line([a, b], 2, mix(lea, '#0a0604', 0.6), { op: 0.65 });
  f.stitches([q(-0.13, 0.05), q(-0.1, 0.11), q(-0.05, 0.145)], '#c8b088', 1.6);
  if (v % 2 === 0) for (const [x, y] of [[0.02, 0.2], [-0.01, 0.21]]) { const c = q(x, y); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(13)}" ry="${SO.w(5)}" fill="#b8963e" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  return { top: [0, 0.2], strike: [0, 0.21], edge: [[-0.12, 0.09], [-0.07, 0.14], [-0.03, 0.165], [0.04, 0.15], [0.09, 0.12]], under: [[-0.12, 0.0], [0.12, 0.02]], drip: [[-0.04, -0.02], [0.06, -0.015]], hole: [-0.04, 0.06, 0.025, 0.025], cut: mix(lea, '#e8c898', 0.5) }; } });

// ---- GAUNTLET: a plate mitten gauntlet: flared cuff, the back plate, the finger lames, the thumb, the leather glove
def('gauntlet', { size: 0.34, Yc: 0.16, look: 0, set: v => ({ rot: [-18, 14, -26][v % 3] }), draw({ f, u, q, C, v }) {
  const st = [SO.mat('#7a7e84', 'metal', { lit: '#dfe4e8' }), SO.mat('#4a4c50', 'metal', { lit: '#9a9c9e' }), SO.mat('#6a5a3a', 'metal', { lit: '#c8b080' })][v % 3], lea = SO.mat('#4a3020', 'matte');
  part(f, [q(-0.06, 0.12), q(0.06, 0.12), q(0.07, 0.0), q(0.03, -0.03), q(-0.05, -0.02), q(-0.07, 0.02)], lea.base, { shade: 0.5 });   // the glove within
  SO.face(f, [q(-0.11, 0.33), q(0.11, 0.33), q(0.075, 0.2), q(-0.075, 0.2)], st, { lum: 0.8 });   // the cuff
  SO.tube(f, p => p, [q(-0.11, 0.33), q(0.11, 0.33)], SO.w(8), st, { straight: true });
  SO.face(f, [q(-0.075, 0.2), q(0.075, 0.2), q(0.07, 0.12), q(-0.065, 0.12)], st, { lum: 0.7 });   // the back plate
  for (let k = 0; k < 4; k++) { const y = 0.12 - k * 0.032, w2 = 0.065 - k * 0.004; SO.face(f, [q(-w2, y), q(w2, y), q(w2 - 0.002, y - 0.036), q(-w2 + 0.002, y - 0.036)], st, { lum: 0.78 - k * 0.06 }); SO.rivet(f, q(-w2 + 0.01, y - 0.018), SO.w(2.6), st); SO.rivet(f, q(w2 - 0.01, y - 0.018), SO.w(2.6), st); }
  SO.face(f, [q(0.06, 0.13), q(0.11, 0.1), q(0.12, 0.06), q(0.1, 0.05), q(0.065, 0.08)], st, { lum: 0.6 });   // the thumb
  SO.tube(f, p => p, [q(-0.07, 0.125), q(0, 0.14), q(0.07, 0.125)], SO.w(6), st);   // the knuckle ridge
  for (const p of [q(-0.08, 0.3), q(0.08, 0.3), q(-0.06, 0.18), q(0.06, 0.18)]) SO.rivet(f, p, SO.w(3), st);
  f.raw(`<path d="M${q(-0.03, 0.29).join(' ')} L${q(0.04, 0.23).join(' ')}" stroke="#f4f8fa" stroke-width="${SO.w(2)}" opacity="0.7"/>`);
  return { top: [0, 0.33], strike: [0, 0.33], edge: [[-0.11, 0.33], [-0.05, 0.335], [0, 0.335], [0.05, 0.335], [0.11, 0.33]], under: [[-0.06, -0.01], [0.06, -0.01]], drip: [[-0.05, -0.02], [0.05, -0.02]], hole: [-0.02, 0.26, 0.025, 0.025], cut: st.lit }; } });

// ---- SPIGOT: a wooden spile and brass tap: the barrel's spile, the key, the spout, a drop gathering
def('spigot', { size: 0.26, Yc: 0.12, look: 0.1, draw({ f, u, q, C, v, course }) {
  const br = [SO.MAT.brass(), SO.MAT.oak(), SO.MAT.pewter()][v % 3], wood = SO.MAT.oak();
  turned(f, q, u, [[0.04, 0.2], [0.045, 0.19], [0.045, 0.13], [0.04, 0.12]], wood, { t: -0.0001 });
  SO.tube(f, p => p, [q(-0.12, 0.16), q(0.06, 0.16)], SO.w(34), br, { straight: true, cap: 'butt' });
  SO.tube(f, p => p, [q(0.06, 0.16), q(0.1, 0.15), q(0.12, 0.1), q(0.12, 0.05)], SO.w(26), br);
  turned(f, q, u, [[0.022, 0.06], [0.026, 0.045], [0.022, 0.035]], br, { t: 0.4, mouth: 'open', dx: 0.12 });
  SO.tube(f, p => p, [q(0.01, 0.2), q(0.01, 0.26)], SO.w(12), br, { straight: true });
  SO.slab(f, [q(-0.03, 0.27), q(0.05, 0.27), q(0.05, 0.25), q(-0.03, 0.25)], [SO.w(4), SO.w(-3)], br, { frontLum: 0.8 });
  SO.line(f, [q(-0.1, 0.17), q(0.04, 0.17)], 3, br.lit, { op: 0.7, straight: true });
  return { top: course === 'fire' ? [0.12, 0.03] : [0.01, 0.27], strike: [0.01, 0.27], edge: [[-0.12, 0.18], [-0.06, 0.18], [0.0, 0.18], [0.06, 0.18]], under: [[-0.1, 0.14], [0.05, 0.14]], drip: [[0.12, 0.03]], hole: [-0.05, 0.16, 0.015, 0.012], cut: br.lit, fireW: course === 'fire' ? 0.18 : 0.4, fireH: course === 'fire' ? 0.3 : 0.5 }; },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const p = C.rotPt(C.P(0.12, 0.03, C.Z)); C.raw(FX.drop(C.r, [p[0], p[1] + 12], 1) + FX.drop(C.r, [p[0], p[1] + 46], 0.8)); } } });

// ---- EWER: a jug with a beaked spout and a strap handle, of brass, pewter or glazed earthenware
def('ewer', { size: 0.34, Yc: 0.16, look: 0.15, draw({ f, u, q, C, v }) {
  const m = [SO.MAT.brass(), SO.MAT.pewter(), SO.mat('#6a7a4a', 'metal', { lit: '#c8d098' }), SO.mat('#8a5a3a', 'metal', { lit: '#e0a878' })][v % 4], t = 0.24;
  SO.tube(f, p => p, [q(0.07, 0.28), q(0.15, 0.27), q(0.16, 0.18), q(0.1, 0.1)], SO.w(14), m);   // the handle
  const prof = [[0.04, 0.32], [0.045, 0.3], [0.04, 0.26], [0.06, 0.22], [0.1, 0.15], [0.105, 0.09], [0.085, 0.04], [0.06, 0.02], [0.07, 0.0]];
  const b = turned(f, q, u, prof, m, { t, top: 'open', lip: SO.w(4), inside: '#140e0a' });
  f.raw(`<path d="${SO.sm([q(-0.04, 0.31), q(-0.11, 0.34), q(-0.12, 0.335), q(-0.06, 0.29)])}" fill="${m.mid}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);   // the beak
  hoop(f, q, u, b, prof, 0.235, 0.225, m, 0.003); hoop(f, q, u, b, prof, 0.03, 0.022, m, 0.003);
  SO.line(f, b.ring(0.15, 0.001, 9).slice(1, 6), 3, m.lit, { op: 0.5 });
  return { top: [-0.12, 0.34], strike: [0, 0.32], edge: [[-0.1, 0.15], [-0.06, 0.22], [-0.04, 0.26], [0.04, 0.26], [0.06, 0.22], [0.1, 0.15]], under: [[-0.1, 0.09], [0.1, 0.09]], drip: [[-0.12, 0.33], [0, 0.0]], hole: [0.04, 0.12, 0.025, 0.03], cut: m.lit, fireW: 0.4, fireH: 0.5 }; } });

// ---- SALT: a standing salt of pewter, the salt heaped in its well, grains spilled
def('salt', { size: 0.2, Yc: 0.09, look: 0.3, draw({ f, u, q, C, v }) {
  const m = [SO.MAT.pewter(), SO.mat('#8a8c86', 'metal', { lit: '#ece6d8' }), SO.MAT.oak()][v % 3], t = 0.3;
  const b = turned(f, q, u, [[0.07, 0.14], [0.075, 0.13], [0.05, 0.1], [0.03, 0.07], [0.04, 0.04], [0.08, 0.01], [0.085, 0.0]], m, { t, top: 'open', lip: SO.w(5), inside: '#2a2820' });
  turned(f, q, u, [[0.004, 0.17], [0.03, 0.155], [0.055, 0.14]], SO.mat('#ece6dc', 'matte', { lit: '#ffffff' }), { t, top: null });
  for (let k = 0; k < 12; k++) { const p = q(-0.1 + C.r() * 0.22, -0.005 - C.r() * 0.01); f.raw(`<rect x="${f1(p[0])}" y="${f1(p[1])}" width="${SO.w(3.4)}" height="${SO.w(3.4)}" fill="#f4f0e8" stroke="${INK}" stroke-width="${SO.w(0.8)}" transform="rotate(${f1(C.r() * 90)} ${f1(p[0])} ${f1(p[1])})"/>`); }
  for (let k = -3; k <= 3; k++) { const p = b.at(k / 4, 0.02); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(2.6)}" fill="${m.lit}" stroke="${INK}" stroke-width="${SO.w(0.8)}"/>`); }
  return { top: [0, 0.17], strike: [0, 0.17], edge: [[-0.07, 0.14], [-0.035, 0.155], [0, 0.17], [0.035, 0.155], [0.07, 0.14]], under: [[-0.08, 0.005], [0.08, 0.005]], drip: [[-0.06, 0.0], [0.06, 0.0]], hole: [0.0, 0.075, 0.014, 0.012], cut: m.lit, fireW: 0.6, fireH: 0.7 }; } });

// ---- SACK: a burlap sack, tied at the neck, its contents bulging, a patch, the weave
def('sack', { size: 0.4, Yc: 0.18, look: 0.05, draw({ f, u, q, C, v }) {
  const col = ['#a8905e', '#8a7a52', '#b8a070', '#7a6a4a'][v % 4];
  const body = [q(-0.13, 0.02), q(0.0, -0.01), q(0.14, 0.03), q(0.17, 0.12), q(0.15, 0.22), q(0.06, 0.3), q(0.035, 0.32), q(-0.03, 0.32), q(-0.07, 0.29), q(-0.15, 0.22), q(-0.17, 0.12)];
  part(f, body, col, { shade: 0.5, hi: 0.12 });
  const clip = SO.clipTo(f, SO.sm(body)); let g = ''; for (let k = 0; k < 22; k++) { const y = -0.01 + k * 0.016; g += `<path d="M${q(-0.2, y).join(' ')} Q${q(0, y - 0.01).join(' ')} ${q(0.2, y)}" stroke="${mix(col, '#2a1e10', 0.45)}" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.45"/>`; } for (let k = 0; k < 14; k++) { const x = -0.18 + k * 0.027; g += `<path d="M${q(x, -0.02).join(' ')} L${q(x + 0.01, 0.34).join(' ')}" stroke="${mix(col, '#2a1e10', 0.45)}" stroke-width="${SO.w(0.9)}" opacity="0.3"/>`; }
  f.raw(`<g ${clip}>${g}</g>`);
  part(f, [q(-0.04, 0.32), q(0.04, 0.32), q(0.07, 0.4), q(0.02, 0.37), q(-0.01, 0.41), q(-0.03, 0.37), q(-0.07, 0.39)], mix(col, '#f0e0c0', 0.1), { shade: 0.4 });
  cordLine(f, [q(-0.05, 0.325), q(0, 0.315), q(0.05, 0.325)], SO.w(5), '#7a6440'); cordLine(f, [q(0.04, 0.32), q(0.08, 0.28), q(0.085, 0.24)], SO.w(4), '#7a6440');
  for (const [a, b] of [[q(-0.12, 0.2), q(-0.06, 0.08)], [q(0.08, 0.22), q(0.11, 0.1)], [q(-0.02, 0.27), q(0.0, 0.15)]]) fold(f, [a, b], mix(col, '#0a0604', 0.55), 2.4);
  if (v % 2) { const p = [q(0.04, 0.12), q(0.12, 0.12), q(0.12, 0.05), q(0.04, 0.05)]; f.raw(`<path d="${SO.pd(p)}" fill="${mix(col, '#5a4a2a', 0.4)}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); f.stitches([...p, p[0]], '#e8d8b0', 1.2); }
  return { top: [0, 0.4], strike: [0, 0.4], edge: [[-0.15, 0.22], [-0.07, 0.29], [0, 0.32], [0.06, 0.3], [0.15, 0.22]], under: [[-0.13, 0.02], [0.14, 0.03]], drip: [[0, -0.01], [-0.12, 0.02]], hole: [-0.05, 0.14, 0.035, 0.035], cut: mix(col, '#f0e0c0', 0.4) }; } });

// ---- KEG: a small cask stood on end, its staves and hoops, a bung and a spigot
def('keg', { size: 0.34, Yc: 0.15, look: 0.25, draw({ f, u, q, C, v }) {
  const oak = SO.mat(['#6e4e30', '#5e4228', '#7a5838'][v % 3], 'matte', { lit: '#a8845a' }), iron = SO.MAT.darkIron(), t = 0.26;
  const prof = [[0.1, 0.3], [0.115, 0.27], [0.13, 0.15], [0.115, 0.03], [0.1, 0.0]];
  const b = turned(f, q, u, prof, oak, { t, top: 'flat' });
  for (let k = -5; k <= 5; k++) { const x = k / 6.2; const pts = [0.29, 0.22, 0.15, 0.08, 0.01].map(y => b.at(x, y)); f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none" opacity="0.7"/>`); }
  for (const [ya, yb] of [[0.28, 0.265], [0.22, 0.205], [0.095, 0.08], [0.035, 0.02]]) hoop(f, q, u, b, prof, ya, yb, iron, 0.004);
  const c = q(0, 0.3); f.raw(`<ellipse cx="${f1(c[0] + 0.03 * u)}" cy="${f1(c[1])}" rx="${SO.w(9)}" ry="${SO.w(4)}" fill="#3a2414" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 4; k++) f.raw(`<path d="M${q(-0.08, 0.3 + (k - 1.5) * 0.008).join(' ')} L${q(0.08, 0.3 + (k - 1.5) * 0.008).join(' ')}" stroke="${INK}" stroke-width="${SO.w(1.4)}" opacity="0.5"/>`);
  SO.tube(f, p => p, [b.at(0.3, 0.06), [b.at(0.3, 0.06)[0] + SO.w(4), b.at(0.3, 0.06)[1] + SO.w(30)]], SO.w(12), SO.MAT.brass(), { straight: true });
  return { top: [0, 0.31], strike: [0, 0.31], edge: [[-0.1, 0.3], [-0.05, 0.3 + 0.08 * t], [0, 0.3 + 0.1 * t], [0.05, 0.3 + 0.08 * t], [0.1, 0.3]], under: [[-0.11, 0.03], [0.11, 0.03]], drip: [[0.035, -0.01], [-0.08, 0.0]], hole: [-0.04, 0.15, 0.03, 0.03], cut: '#a8845a', fireW: 0.5, fireH: 0.5 }; } });

// ---- MIRROR: a hand glass in a turned wooden or silver frame, its handle, the room dim in it
def('mirror', { size: 0.4, Yc: 0.2, look: 0, set: v => ({ rot: [-20, 24, -14][v % 3] }), draw({ f, u, q, C, v }) {
  const fr = [SO.MAT.oak(), SO.MAT.pewter(), SO.MAT.brass()][v % 3], c = q(0, 0.27), R = 0.1 * u;
  SO.tube(f, p => p, [q(0, 0.16), q(0, 0.02)], SO.w(18), fr, { straight: true });
  for (const y of [0.04, 0.1, 0.155]) turned(f, q, u, [[0.012, y + 0.008], [0.017, y], [0.012, y - 0.008]], fr, { t: 0.4, top: 'flat' });
  SO.slab(f, ellP(c, R * 1.18, R * 1.18, 0, 60), [SO.w(8), SO.w(-4)], fr, { frontLum: 0.75, smooth: true });
  const gl = ellP(c, R, R, 0, 60), clip = SO.clipTo(f, SO.sm(gl));
  f.raw(`<g ${clip}><path d="${SO.sm(gl)}" fill="#4e5560"/><path d="M${f1(c[0] - R)} ${f1(c[1] + R * 0.3)} Q${f1(c[0])} ${f1(c[1] + R * 0.15)} ${f1(c[0] + R)} ${f1(c[1] + R * 0.35)} L${f1(c[0] + R)} ${f1(c[1] + R)} L${f1(c[0] - R)} ${f1(c[1] + R)} Z" fill="#2e2a28"/><path d="${SO.pd([[c[0] - R * 0.7, c[1] - R * 0.05], [c[0] - R * 0.15, c[1] - R * 0.85], [c[0] + R * 0.1, c[1] - R * 0.85], [c[0] - R * 0.5, c[1] + R * 0.05]])}" fill="#e8ecea" opacity="0.4"/></g><path d="${SO.sm(gl)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; f.raw(`<circle cx="${f1(c[0] + Math.cos(a) * R * 1.09)}" cy="${f1(c[1] + Math.sin(a) * R * 1.09)}" r="${SO.w(3)}" fill="${fr.lit}" stroke="${INK}" stroke-width="${SO.w(0.8)}"/>`); }
  return { top: [0, 0.39], strike: [0, 0.39], edge: [[-0.118, 0.27], [-0.083, 0.353], [0, 0.388], [0.083, 0.353], [0.118, 0.27]], under: [[-0.1, 0.2], [0.1, 0.2]], drip: [[0, 0.02], [0.08, 0.2]], hole: [0.03, 0.29, 0.03, 0.035], cut: '#9ab0b0', fireW: 0.5, fireH: 0.5 }; } });

// ---- POCKET WATCH: a brass watch hanging on its chain: the case's band, the enamel dial and its hours, the hands
def('pocketwatch', { size: 0.2, Yc: 0.09, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, C, v }) {
  const br = [SO.MAT.brass(), SO.MAT.pewter(), SO.mat('#c8a050', 'metal', { lit: '#fff0b0' })][v % 3], c = q(0, 0.06), rx = 0.05 * u * 0.9, ry = 0.05 * u, dep = [SO.w(16), SO.w(-2)];
  { const lw = SO.w(10), a = q(0, 0.148), b = q(0, 0.5); chainF(f, a, b, Math.round(Math.abs(b[1] - a[1]) / (lw * 2.3)), lw, br); }
  SO.tube(f, p => p, ellP(q(0, 0.133), 0.014 * u, 0.016 * u, 0, 30).concat([ellP(q(0, 0.133), 0.014 * u, 0.016 * u, 0, 30)[0]]), SO.w(6), br);
  SO.tube(f, p => p, [q(0, 0.1), q(0, 0.118)], SO.w(12), br, { straight: true, cap: 'butt' });
  const front = ellP(c, rx, ry, 0, 72), back = ellP([c[0] + dep[0], c[1] + dep[1]], rx, ry, 0, 72), Rr = front.slice(54).concat(front.slice(0, 19)), Bk = back.slice(54).concat(back.slice(0, 19)).reverse();
  SO.face(f, [...Rr, ...Bk], br, { lum: 0.42, smooth: true }); SO.face(f, front, br, { lum: 0.86, smooth: true });
  f.raw(`<path d="${SO.sm(ellP(c, rx * 0.82, ry * 0.82, 0, 72))}" fill="${['#e8e0c8', '#f0ece0', '#d8ccb0'][v % 3]}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`);
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r0 = k % 5 ? 0.7 : 0.6; f.raw(`<path d="M${f1(c[0] + Math.sin(a) * rx * r0)} ${f1(c[1] - Math.cos(a) * ry * r0)} L${f1(c[0] + Math.sin(a) * rx * 0.76)} ${f1(c[1] - Math.cos(a) * ry * 0.76)}" stroke="${INK}" stroke-width="${SO.w(k % 5 ? 1 : 2.4)}"/>`); }
  const hand = (ang, len, w) => { const d = [Math.sin(ang) * rx / ry, -Math.cos(ang)], n = [-d[1], d[0]], tip = [c[0] + d[0] * ry * len, c[1] + d[1] * ry * len]; f.raw(`<path d="${SO.pd([[c[0] + n[0] * w, c[1] + n[1] * w], tip, [c[0] - n[0] * w, c[1] - n[1] * w]])}" fill="#243452" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); };
  const h = [[-1, 1.1], [2.2, 0.6], [0.4, 3.2], [-2.4, 2.6], [1.4, -0.4], [3, 1.9], [-0.8, -2]][v]; hand(h[0], 0.45, SO.w(5)); hand(h[1], 0.66, SO.w(3));
  f.raw(`<ellipse cx="${f1(c[0] - rx * 0.35)}" cy="${f1(c[1] - ry * 0.45)}" rx="${SO.w(4)}" ry="${SO.w(3)}" fill="#fff" opacity="0.85"/>`);
  return { top: [0, 0.11], strike: [0, 0.13], edge: [[-0.045, 0.06], [-0.03, 0.095], [0, 0.11], [0.03, 0.095], [0.045, 0.06]], under: [[-0.04, 0.02], [0.04, 0.02]], drip: [[0, 0.01]], hole: [0.015, 0.045, 0.012, 0.014], cut: '#e8e0c8', fireW: 0.4, fireH: 0.5 }; } });

// ---- FEATHER: a flight feather drifting, barred or plain (goose, raven, owl)
def('feather', { size: 0.34, Yc: 0.17, look: 0, set: v => ({ rot: [52, -48, 38, -60, 30][v % 5] }), draw({ f, u, q, C, v }) {
  const cols = [['#8e887a', '#635c50', '#dcd6c4'], ['#2a2a30', '#141418', '#6a6a78'], ['#a88a5a', '#5a4428', '#e0c898']][v % 3];
  B3().featherAt(f, q(0, 0.0), q(0.0, 0.34), { wide: 0.13, narrow: 0.055, strip: 0.17, bars: v % 3 === 2 ? 10 : 0, splits: [[0.52, 1], [0.6, -1]].slice(0, 1 + v % 2), col: cols[0], colD: cols[1], lit: cols[2], bend: -0.05 });
  return { top: [0, 0.32], strike: [0, 0.34], edge: [[0.0, 0.06], [0.02, 0.14], [0.03, 0.22], [0.02, 0.3]], under: [[-0.03, 0.1], [-0.02, 0.28]], drip: [[0, 0.0]], hole: [0.02, 0.2, 0.012, 0.02], cut: cols[2], fireW: 0.4, fireH: 0.5 }; } });

// ---- QUILL: a goose quill cut to a pen, its barbs stripped from the shaft, the nib split and inked
def('quill', { size: 0.36, Yc: 0.18, look: 0, set: v => ({ rot: [40, -36, 28][v % 3] }), draw({ f, u, q, C, v }) {
  const F = B3().featherAt(f, q(0, 0.02), q(0, 0.36), { wide: 0.09, narrow: 0.04, strip: 0.42, bars: 0, col: '#c8c0ac', colD: '#8a8270', lit: '#f0ead8', bend: 0.03, down: 0 });
  const a = q(0, 0.02), b = q(0, -0.0); f.raw(`<path d="${SO.pd([[a[0] - SO.w(5), a[1]], b, [a[0] + SO.w(5), a[1]]])}" fill="#d8ccb0" stroke="${INK}" stroke-width="${SO.w(2)}"/><path d="M${f1(b[0])} ${f1(b[1])} L${f1(a[0])} ${f1(a[1] - SO.w(8))}" stroke="${INK}" stroke-width="${SO.w(1)}"/>`);
  f.raw(`<path d="M${q(0, 0.0).join(' ')} L${q(0, 0.05).join(' ')}" stroke="${['#1a1410', '#8a1a12', '#2a3a6a'][v % 3]}" stroke-width="${SO.w(5)}" stroke-linecap="round"/>`);
  return { top: [0, 0.34], strike: [0, 0.36], edge: [[0.0, 0.18], [0.015, 0.24], [0.02, 0.3], [0.01, 0.35]], under: [[-0.02, 0.2], [-0.02, 0.32]], drip: [[0, -0.005]], hole: [0.01, 0.27, 0.01, 0.02], cut: '#f0ead8', fireW: 0.3, fireH: 0.4 }; } });

// ---- SKULL: a human skull turned three-quarters: the cranium, sockets, nasal opening, the upper teeth worn and gapped
def('skull', { size: 0.24, Yc: 0.11, look: 0.06, draw({ f, u, q, C, v }) {
  const bone = ['#c8b890', '#b8a882', '#d4c8a8', '#a89870'][v % 4];
  const head = [q(-0.075, 0.07), q(-0.088, 0.115), q(-0.08, 0.16), q(-0.05, 0.195), q(0.0, 0.212), q(0.05, 0.205), q(0.085, 0.18), q(0.1, 0.14), q(0.095, 0.1), q(0.08, 0.075), q(0.06, 0.06)];
  part(f, [...head, q(0.045, 0.035), q(0.03, 0.012), q(0.012, 0.0), q(-0.03, 0.0), q(-0.052, 0.02), q(-0.065, 0.045)], bone, { shade: 0.45, hi: 0.15, inkW: 1.6, inkHeavy: 3 });
  f.flat([q(0.05, 0.14), q(0.085, 0.13), q(0.09, 0.095), q(0.06, 0.09)], mix(bone, '#3a2a14', 0.5), { op: 0.45 });
  SO.line(f, [q(0.02, 0.07), q(0.05, 0.075), q(0.085, 0.07)], 2.6, mix(bone, INK, 0.5), { op: 0.75 });
  for (const [x, w2, sl] of [[-0.04, 0.022, -0.2], [0.018, 0.019, 0.25]]) { const c = q(x, 0.105), pts = [[-1, -0.7], [0, -1], [1, -0.8], [1.05, 0.3], [0.4, 1], [-0.6, 0.9], [-1.05, 0.2]].map(([a2, b2]) => [c[0] + a2 * w2 * u, c[1] + b2 * 0.02 * u + a2 * sl * w2 * u]); f.raw(`<path d="${SO.sm(pts)}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.sm(pts.slice(3, 6), false)}" stroke="#e8dcc0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/>`); }
  f.raw(`<path d="${SO.sm([q(-0.01, 0.085), q(-0.002, 0.08), q(0.006, 0.065), q(0.004, 0.05), q(-0.008, 0.048), q(-0.014, 0.062)])}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 9; k++) { if ((k + v) % 4 === 1) continue; const x = -0.038 + k * 0.0085, y0 = 0.028, w3 = 0.007 * (1 - Math.abs(k - 4) * 0.06); f.raw(`<path d="${SO.sm([q(x, y0), q(x + w3, y0), q(x + w3 * 0.9, y0 - 0.014), q(x + w3 * 0.5, y0 - 0.017), q(x + w3 * 0.1, y0 - 0.014)])}" fill="#d8ccaa" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
  SO.line(f, [q(-0.06, 0.185), q(-0.045, 0.18), q(-0.035, 0.19), q(-0.015, 0.183), q(0.005, 0.195), q(0.02, 0.187), q(0.04, 0.198)], 1.4, mix(bone, INK, 0.55), { op: 0.7 });
  if (v % 2) SO.line(f, [q(0.03, 0.2), q(0.045, 0.17), q(0.04, 0.15)], 1.6, INK, { op: 0.85 });   // a crack
  return { top: [0, 0.21], strike: [0, 0.21], edge: [[-0.08, 0.16], [-0.05, 0.195], [0, 0.212], [0.05, 0.205], [0.085, 0.18]], under: [[-0.04, 0.01], [0.04, 0.01]], drip: [[-0.02, 0.0], [0.03, 0.012]], hole: [0.06, 0.15, 0.016, 0.016], cut: '#a89870', fireW: 0.6, fireH: 0.6 }; } });

// ---- SWORD: an arming sword: the blade's bevels and fuller, the cross guard, the bound grip, the wheel pommel
def('sword', { size: 0.72, Yc: 0.45, look: 0, set: v => ({ rot: [34, -30, 22, -40][v % 4] }), draw({ f, u, q, C, v }) {
  const st = SO.mat('#7a7e84', 'metal', { lit: '#dfe4e8' }), iron = [SO.MAT.darkIron(), SO.MAT.brass(), SO.MAT.iron()][v % 3];
  const bl = [q(-0.025, 0.7), q(0.025, 0.7), q(0.02, 0.15), q(0, 0.02), q(-0.02, 0.15)];
  f.raw(`<path d="${SO.pd([bl[0], q(0, 0.7), q(0, 0.02), bl[4]])}" fill="#b8bec4"/><path d="${SO.pd([q(0, 0.7), bl[1], bl[2], q(0, 0.02)])}" fill="#7a8088"/><path d="${SO.pd([q(-0.005, 0.69), q(0.005, 0.69), q(0.003, 0.3), q(-0.003, 0.3)])}" fill="#3a3e44" opacity="0.6"/><path d="${SO.pd(bl)}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  SO.line(f, [q(-0.022, 0.65), q(-0.016, 0.2)], 2.4, '#f4f8fa', { op: 0.7 });
  SO.slab(f, v % 2 ? [q(-0.11, 0.725), q(0.11, 0.725), q(0.1, 0.7), q(-0.1, 0.7)] : [q(-0.12, 0.735), q(-0.1, 0.72), q(0.1, 0.72), q(0.12, 0.735), q(0.1, 0.7), q(-0.1, 0.7)], [SO.w(6), SO.w(-5)], iron, { frontLum: 0.65 });
  SO.tube(f, p => p, [q(0, 0.725), q(0, 0.86)], SO.w(18), SO.mat(['#4a3020', '#2a2420', '#5a2a1e'][v % 3], 'matte'), { straight: true, cap: 'butt' });
  for (let k = 0; k < 9; k++) { const y = 0.735 + k * 0.014; f.raw(`<path d="M${q(-0.012, y).join(' ')} L${q(0.012, y + 0.008).join(' ')}" stroke="#8a8a84" stroke-width="${SO.w(2)}"/>`); }
  SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.88)[0], z[1] + q(0, 0.88)[1]]), [[0.028 * u, -0.02 * u], [0.034 * u, 0], [0.028 * u, 0.02 * u]], { mat: iron, t: 0.9, top: 'flat' });
  for (const y of [0.45, 0.32].slice(0, 1 + v % 2)) f.flat([q(0.02, y), q(0.013, y - 0.008), q(0.02, y - 0.016)], '#1a1a1e');
  return { top: [0, 0.6], strike: [0, 0.88], edge: [[-0.024, 0.66], [-0.022, 0.5], [-0.02, 0.35], [-0.018, 0.2]], under: [[-0.1, 0.7], [0.1, 0.7]], drip: [[0, 0.02]], hole: [0.0, 0.45, 0.012, 0.03], cut: '#dfe4e8', fireW: 0.12, fireH: 0.25 }; } });
