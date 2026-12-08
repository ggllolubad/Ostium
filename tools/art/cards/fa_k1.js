// The kinds of object, batch 4 (2026-12-07): shears, shield, bucket, candle, lantern, brazier, basin, plumb bob, anchor, bowl
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP } = require('./fa_core');

// ============================================================================================ BATCH 4: THE KINDS
// ---- SHEARS: bow shears, one bar forged into two blades and the spring bow that opens them
def('shears', { size: 0.34, Yc: 0.16, look: 0, set: v => ({ rot: [-20, 24, -32, 14, -12, 30, -26][v] }), draw({ f, u, q, v, course }) {
  const st = SO.mat('#55585c', 'metal', { lit: '#c4c8ca' }), st2 = SO.mat('#46484c', 'metal', { lit: '#9a9ea2' }), open = [0.012, 0.004, 0.02, 0.0, 0.016, 0.008, 0.01][v];
  const blade = (tip, heelIn, heelOut, mt, lum, front) => { SO.face(f, [tip, lerp(heelIn, heelOut, 0.5), heelOut], mt, { lum }); SO.face(f, [tip, heelIn, lerp(heelIn, heelOut, 0.35), lerp(tip, heelOut, 0.12)], mt, { lum: front ? 0.95 : 0.7 });
    SO.line(f, [lerp(tip, heelIn, 0.08), lerp(tip, heelIn, 0.92)], 1.6, '#f4f6f6', { op: front ? 0.8 : 0.4, straight: true }); f.raw(`<path d="${SO.pd([tip, heelIn, heelOut])}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/>`); };
  SO.tube(f, p => p, [q(-0.024, 0.24), q(-0.042, 0.28), q(-0.027, 0.318), q(0.0, 0.332), q(0.027, 0.318), q(0.042, 0.28), q(0.024, 0.24)], SO.w(14), st2);
  for (const [x, y] of [[-0.036, 0.3], [0.022, 0.325]]) { const c = q(x, y); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(6)}" ry="${SO.w(4)}" fill="#7a3a18" opacity="0.75"/>`); }
  const grip = (x0, x1, mt, wrap) => { SO.slab(f, [q(x0 - 0.007, 0.162), q(x0 + 0.007, 0.162), q(x1 + 0.007, 0.244), q(x1 - 0.007, 0.244)], [SO.w(4), SO.w(-3)], mt, { frontLum: 0.6 });
    if (wrap) for (let k = 0; k < 10; k++) { const y = 0.176 + k * 0.0062, x = x0 + (x1 - x0) * (y - 0.162) / 0.082; f.raw(`<path d="M${q(x - 0.0085, y).join(' ')} L${q(x + 0.0085, y + 0.005).join(' ')}" stroke="${INK}" stroke-width="${SO.w(5)}"/><path d="M${q(x - 0.0085, y).join(' ')} L${q(x + 0.0085, y + 0.005).join(' ')}" stroke="${v % 2 ? '#8a7048' : '#5a3a24'}" stroke-width="${SO.w(3)}"/>`); } };
  grip(0.017, 0.024, st2, v % 3 !== 1); blade(q(0.047 + open, 0.008), q(0.003, 0.162), q(0.035, 0.166), st2, 0.5, false);
  grip(-0.017, -0.024, st, v % 3 !== 1); blade(q(-0.052 - open, 0.0), q(0.0, 0.16), q(-0.035, 0.166), st, 0.75, true);
  if (v % 2) { const p0 = q(-0.031 - open * 0.6, 0.064); f.flat([[p0[0], p0[1]], [p0[0] - SO.w(7), p0[1] - SO.w(3)], [p0[0] - SO.w(1), p0[1] + SO.w(7)]], '#1a1a1e'); }
  return { top: [0, 0.2], strike: [0.0, 0.33], edge: [[-0.042, 0.28], [-0.027, 0.318], [0, 0.332], [0.027, 0.318], [0.042, 0.28]], under: [[-0.03, 0.16], [0.03, 0.16]], drip: [[-0.05, 0.0], [0.045, 0.006]], hole: [-0.02, 0.09, 0.009, 0.014], cut: '#9a9ea2' }; } });

// ---- SHIELD: a heater shield of boards in an iron rim, its painted device worn; the device varies by card
def('shield', { size: 0.66, Yc: 0.3, look: 0, draw({ f, u, q, C, v }) {
  const woods = ['#7a5a36', '#6a4a2c', '#86643e'], wood = woods[v % 3], pine = SO.mat(wood, 'matte', { lit: mix(wood, '#f0d8b0', 0.4) }), iron = SO.MAT.darkIron();
  const paints = ['#3e5662', '#7a2a1e', '#2e4a2e', '#6a5a2a', '#3a3040', '#7a5a1e', '#2a3e5a'], paint = paints[v];
  const out = [q(-0.24, 0.62), q(0.24, 0.62), q(0.245, 0.4), q(0.2, 0.22), q(0.12, 0.09), q(0, 0.0), q(-0.12, 0.09), q(-0.2, 0.22), q(-0.245, 0.4)];
  SO.slab(f, out, [SO.w(12), SO.w(-10)], pine, { frontLum: 0.76, smooth: true });
  const clip = SO.clipTo(f, SO.sm(out)); let g = '';
  for (let k = 1; k < 5; k++) { const x = -0.24 + k * 0.096; g += `<path d="M${q(x, 0.63).join(' ')} L${q(x + 0.002, -0.01).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`; for (let j = 0; j < 3; j++) g += `<path d="M${q(x - 0.08 + j * 0.025, 0.6).join(' ')} Q${q(x - 0.07 + j * 0.025, 0.3).join(' ')} ${q(x - 0.075 + j * 0.026, 0.02).join(' ')}" stroke="#3a2614" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.45"/>`; }
  // the device: a chevron, a cross, a bend, a pale, a saltire, a fess, a roundel
  const dev = [[[-0.25, 0.3], [0, 0.5], [0.25, 0.3], [0.25, 0.2], [0, 0.4], [-0.25, 0.2]], [[-0.035, 0.62], [0.035, 0.62], [0.035, 0.42], [0.25, 0.42], [0.25, 0.34], [0.035, 0.34], [0.035, 0.0], [-0.035, 0.0], [-0.035, 0.34], [-0.25, 0.34], [-0.25, 0.42], [-0.035, 0.42]],
    [[-0.25, 0.62], [-0.15, 0.62], [0.25, 0.14], [0.25, 0.02], [0.2, 0.02]], [[-0.06, 0.62], [0.06, 0.62], [0.06, 0.0], [-0.06, 0.0]], [[-0.25, 0.62], [-0.17, 0.62], [0.25, 0.1], [0.25, 0.0], [0.15, 0.0], [-0.25, 0.5]], [[-0.25, 0.46], [0.25, 0.46], [0.25, 0.34], [-0.25, 0.34]], null][v];
  if (dev) g += `<path d="${SO.pd(dev.map(p => q(...p)))}" fill="${paint}" opacity="0.88"/>`; else g += `<circle cx="${q(0, 0.36)[0]}" cy="${q(0, 0.36)[1]}" r="${f1(0.11 * u)}" fill="${paint}" opacity="0.88"/>`;
  if (v === 4) g += `<path d="${SO.pd([[0.25, 0.62], [0.17, 0.62], [-0.25, 0.1], [-0.25, 0.0], [-0.15, 0.0], [0.25, 0.5]].map(p => q(...p)))}" fill="${paint}" opacity="0.88"/>`;
  for (let k = 0; k < 9; k++) { const c = q(-0.2 + C.r() * 0.4, 0.12 + C.r() * 0.42); g += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(6 + C.r() * 10)}" ry="${SO.w(3 + C.r() * 5)}" fill="${wood}" opacity="0.9"/>`; }
  for (const [x, y, a] of [[-0.1, 0.48, 0.4], [0.12, 0.33, -0.6], [-0.04, 0.2, 0.9]].slice(0, 1 + v % 3)) { const c = q(x, y); g += `<path d="M${f1(c[0] - SO.w(18) * Math.cos(a))} ${f1(c[1] - SO.w(18) * Math.sin(a))} L${f1(c[0] + SO.w(18) * Math.cos(a))} ${f1(c[1] + SO.w(18) * Math.sin(a))}" stroke="${INK}" stroke-width="${SO.w(5)}"/><path d="M${f1(c[0] - SO.w(16) * Math.cos(a))} ${f1(c[1] - SO.w(16) * Math.sin(a) + SO.w(2))} L${f1(c[0] + SO.w(16) * Math.cos(a))} ${f1(c[1] + SO.w(16) * Math.sin(a) + SO.w(2))}" stroke="#c8a070" stroke-width="${SO.w(2)}"/>`; }
  f.raw(`<g ${clip}>${g}</g>`);
  SO.tube(f, p => p, [...out, out[0]], SO.w(10), iron);
  for (let i = 0; i < out.length; i++) SO.rivet(f, lerp(out[i], out[(i + 1) % out.length], 0.5), SO.w(4), iron);
  if (v === 2 || v === 5) { SO.rivet(f, q(0, 0.36), SO.w(14), iron); }   // a boss
  return { top: [0, 0.6], strike: [0.05, 0.62], edge: [[-0.24, 0.62], [-0.12, 0.62], [0, 0.62], [0.12, 0.62], [0.24, 0.62]], under: [[-0.2, 0.22], [-0.02, 0.02]], drip: [[0, 0.0], [-0.2, 0.22]], hole: [0.07, 0.42, 0.04, 0.045], cut: '#c8a070' }; } });

// ---- BUCKET: a coopered bucket, its staves in iron hoops, a rope or iron bail; contents vary by course
def('bucket', { size: 0.34, Yc: 0.15, look: 0.3, draw({ f, u, q, C, v, course }) {
  const oak = SO.mat(['#6e4e30', '#5e4228', '#7a5838'][v % 3], 'matte', { lit: '#a8845a' }), iron = SO.MAT.darkIron(), t = 0.28;
  const prof = [[0.12, 0.26], [0.117, 0.2], [0.108, 0.1], [0.1, 0.0]];
  const fillC = { water: '#3e6a96', frost: '#c8dce8', toxin: '#6a7a28', fire: '#3a2a1a', lightning: '#2e4a68', void: '#120a18' }[course] || ['#3e5a72', '#5a0a0a', '#8a8070', '#3e5a72', '#2a2218', '#7a6a40', '#3e5a72'][v];
  const b = turned(f, q, u, prof, oak, { t, top: 'open', lip: SO.w(7), inside: '#2a1a0e', fill: { d: SO.w(18), k: 0.95, col: fillC } });
  // the staves: joints down the body, each its own tone
  for (let k = -5; k <= 5; k++) { const x = k / 6.2, a = b.at(x, 0.258), c = b.at(x * 0.98, 0.004); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])}" stroke="${INK}" stroke-width="${SO.w(2.2)}" opacity="0.75"/>`); if (k % 2) f.raw(`<path d="${SO.pd([a, b.at(x + 0.16, 0.258), b.at((x + 0.16) * 0.98, 0.004), c])}" fill="#2a1a0e" opacity="0.12"/>`); }
  for (const [ya, yb] of [[0.225, 0.205], [0.06, 0.04]]) { hoop(f, q, u, b, prof, ya, yb, iron, 0.004); rivetsRound(f, b, (ya + yb) / 2, 5, SO.w(2.4), iron); }
  // the bail: rope through two ears, or an iron hoop
  for (const sx of [-1, 1]) SO.slab(f, [q(sx * 0.118, 0.27), q(sx * 0.135, 0.27), q(sx * 0.133, 0.23), q(sx * 0.116, 0.23)], [SO.w(3), SO.w(-3)], oak, { frontLum: 0.6 });
  if (v % 2) SO.tube(f, p => p, [q(-0.13, 0.255), q(-0.12, 0.36), q(0, 0.41), q(0.12, 0.36), q(0.13, 0.255)], SO.w(8), iron);
  else cordLine(f, [q(-0.13, 0.255), q(-0.11, 0.35), q(0, 0.395), q(0.11, 0.35), q(0.13, 0.255)], SO.w(6));
  // wear: the bottom edge dark with wet, a crack in a stave, rust run from the hoop
  SO.line(f, b.ring(0.012), 6, '#1a120a', { op: 0.5 }); SO.line(f, [b.at(0.3, 0.2), b.at(0.32, 0.12)], 1.6, INK, { op: 0.8 });
  for (const x of [-0.4, 0.2]) SO.line(f, [b.at(x, 0.2), b.at(x + 0.02, 0.15)], 3, '#7a3a18', { op: 0.5 });
  return { top: [0, 0.26], strike: [0, 0.4], edge: [[-0.12, 0.26], [-0.06, 0.27], [0, 0.272], [0.06, 0.27], [0.12, 0.26]], under: [[-0.1, 0.03], [0.1, 0.03]], drip: [[0.05, -0.005], [-0.07, 0.0]], hole: [0.03, 0.12, 0.03, 0.03], cut: '#a8845a' }; } });

// ---- CANDLE: tallow or wax candles on an iron pricket, lit; snuffed by water or frost (smoke off the wick)
def('candle', { size: 0.4, Yc: 0.18, look: 0.22, draw({ f, u, q, C, v, course }) {
  const iron = SO.MAT.darkIron(), wax = v % 2 ? SO.MAT.tallow() : SO.mat('#e4d8b8', 'wax', { lit: '#fff8e4' }), t = 0.26;
  const n = 1 + v % 3, cs = [[[0, 0.26, 0.03]], [[-0.04, 0.22, 0.026], [0.045, 0.16, 0.025]], [[-0.06, 0.2, 0.024], [0.015, 0.29, 0.028], [0.08, 0.14, 0.022]]][n - 1];
  turned(f, q, u, [[0.04, 0.03], [0.025, 0.015], [0.055, 0.0]], iron, { t });
  turned(f, q, u, [[0.13, 0.05], [0.125, 0.04], [0.1, 0.03]], iron, { t, top: 'open', lip: SO.w(5), inside: '#16120e', fill: { d: SO.w(4), k: 0.92, col: '#c8b48a', hi: '#efe0c0' } });
  const lit = !(course === 'water' || course === 'frost'), tops = [];
  for (const [x, h, rad] of cs) { const c = turned(f, q, u, [[rad * 0.95, 0.045 + h], [rad, 0.045 + h - 0.006], [rad * 1.03, 0.045]], wax, { t, top: 'open', lip: SO.w(4), inside: '#a89060', fill: { d: SO.w(2), k: 0.85, col: '#f4e6c0' }, dx: x });
    // the drips run down the side, a pool of wax at its foot
    for (const xx of [-0.5, 0.3]) { const p0 = c.at(xx, 0.045 + h - 0.008); f.raw(`<path d="M${f1(p0[0] + x * u)} ${f1(p0[1])} q${SO.w(-2)} ${f1(h * u * 0.25)} ${SO.w(1)} ${f1(h * u * (0.3 + (xx + 0.5) * 0.3))}" stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linecap="round"/><path d="M${f1(p0[0] + x * u)} ${f1(p0[1])} q${SO.w(-2)} ${f1(h * u * 0.25)} ${SO.w(1)} ${f1(h * u * (0.3 + (xx + 0.5) * 0.3))}" stroke="${wax.lit}" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`); }
    const wk = q(x, 0.045 + h + 0.012); f.line([q(x, 0.045 + h), wk], 2.2, INK);
    if (lit) smallFlame(f, wk, 0.045 * u * (course === 'fire' ? 0 : 1)); tops.push([x, 0.045 + h + 0.015]); }
  return { top: tops[0], tops, lit, strike: tops[tops.length - 1], edge: [[-0.13, 0.05], [-0.06, 0.058], [0, 0.06], [0.06, 0.058], [0.13, 0.05]], under: [[-0.12, 0.03], [0.11, 0.03]], drip: [[-0.1, 0.03], [0.1, 0.03]], hole: [cs[0][0], 0.045 + cs[0][1] * 0.5, cs[0][2] * 0.6, 0.02], cut: '#f4e6c0', fireW: 0.12, fireH: 0.35 }; },
  after(C, A, course) { if (!A.lit) { C.layer('fx'); for (const p of A.tops) { const b = C.rotPt(C.P(p[0], p[1], C.Z)); C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} c-10 -20 14 -34 0 -56 s10 -30 -4 -50" stroke="#8a8680" stroke-width="3.4" fill="none" opacity="0.6" stroke-linecap="round"/>`); } } } });

// ---- LANTERN: a horn-paned lantern with a candle in it, a ring to carry it by
def('lantern', { size: 0.46, Yc: 0.22, look: 0.22, draw({ f, u, q, C, v, course }) {
  const iron = [SO.MAT.darkIron(), SO.MAT.brass(), SO.MAT.iron()][v % 3], wax = SO.MAT.tallow(), W2 = 0.085, H1 = 0.3, lit = !(course === 'water' || course === 'frost' || course === 'void');
  if (lit) f.raw(`<ellipse cx="${q(0, 0.16)[0]}" cy="${q(0, 0.16)[1]}" rx="${f1(0.1 * u)}" ry="${f1(0.13 * u)}" fill="#ffb050" opacity="0.5"/>`);
  turned(f, q, u, [[0.02, 0.13], [0.022, 0.09], [0.024, 0.04]], wax, { t: 0.2, top: 'open', lip: SO.w(3), inside: '#a89060', fill: { d: SO.w(2), k: 0.9, col: '#f4e6c0' } });
  if (lit) smallFlame(f, q(0, 0.135), 0.05 * u);
  const paneC = lit ? '#e8b860' : '#8a7a5a', paneOp = lit ? 0.45 : 0.3;
  { const pts = [q(-W2, 0.05), q(W2, 0.05), q(W2, H1 - 0.03), q(-W2, H1 - 0.03)]; f.raw(`<path d="${SO.pd(pts)}" fill="${paneC}" opacity="${paneOp}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); for (let k = 0; k < 5; k++) { const x = -W2 + 2 * W2 * (k + 0.5) / 5; f.raw(`<path d="M${q(x, 0.06).join(' ')} L${q(x + 0.004, H1 - 0.04).join(' ')}" stroke="#a87830" stroke-width="${SO.w(1)}" opacity="0.4"/>`); } }
  SO.slab(f, [q(-W2 - 0.015, 0.05), q(W2 + 0.015, 0.05), q(W2 + 0.015, 0.0), q(-W2 - 0.015, 0.0)], [SO.w(10), SO.w(-8)], iron, { frontLum: 0.6 });
  for (const x of [-W2, W2]) SO.tube(f, p => p, [q(x, 0.05), q(x, H1)], SO.w(7), iron, { straight: true, cap: 'butt' });
  for (const y of [0.13, 0.22]) SO.tube(f, p => p, [q(-W2, y), q(W2, y)], SO.w(4), iron, { straight: true });
  SO.slab(f, [q(-W2 - 0.012, H1 + 0.015), q(W2 + 0.012, H1 + 0.015), q(W2 + 0.012, H1), q(-W2 - 0.012, H1)], [SO.w(10), SO.w(-8)], iron, { frontLum: 0.6 });
  if (v % 2) SO.face(f, [q(-W2 - 0.012, H1 + 0.015), q(W2 + 0.012, H1 + 0.015), q(0.01, H1 + 0.1), q(-0.01, H1 + 0.1)], iron, { lum: 0.72 });
  else turned(f, q, u, [[0.02, H1 + 0.09], [0.06, H1 + 0.05], [W2 + 0.01, H1 + 0.015]], iron, { t: 0.3 });
  for (let k = 0; k < 4; k++) { const c = q(-0.045 + k * 0.03, H1 + 0.04); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(3)}" ry="${SO.w(2)}" fill="#120c08"/>`); }
  SO.tube(f, p => p, [q(-0.03, H1 + 0.09), q(-0.035, H1 + 0.13), q(0, H1 + 0.15), q(0.035, H1 + 0.13), q(0.03, H1 + 0.09)], SO.w(7), iron);
  for (const y of [0.09, 0.26]) SO.face(f, [q(W2 - 0.012, y + 0.012), q(W2 + 0.01, y + 0.012), q(W2 + 0.01, y - 0.012), q(W2 - 0.012, y - 0.012)], iron, { lum: 0.55 });
  SO.line(f, [q(-0.02, H1 + 0.02), q(-0.015, H1 + 0.06)], 5, '#0a0806', { op: 0.5 });   // soot at the vents
  return { top: [0, H1 + 0.12], strike: [0, H1 + 0.15], edge: [[-W2 - 0.012, H1 + 0.015], [-0.04, H1 + 0.05], [0, H1 + 0.09], [0.04, H1 + 0.05], [W2 + 0.012, H1 + 0.015]], under: [[-W2 - 0.015, 0.0], [W2 + 0.015, 0.0]], drip: [[-W2, 0.0], [W2, 0.0]], hole: [-0.03, 0.18, 0.025, 0.03], cut: '#c8a060' }; } });

// ---- BRAZIER: an iron fire basket on three legs, coals burning in it (cold ash under frost or water)
def('brazier', { size: 0.42, Yc: 0.18, look: 0.3, draw({ f, u, q, C, v, course }) {
  const iron = SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), t = 0.3, cold = course === 'frost' || course === 'water';
  for (const x of [-0.12, 0.11, 0.0]) SO.tube(f, p => p, [q(x * 0.9, 0.17), q(x * 1.3, 0.04), q(x * 1.45, 0.0)], SO.w(11), iron);
  const prof = [[0.17, 0.3], [0.165, 0.27], [0.13, 0.2], [0.07, 0.15]];
  const b = turned(f, q, u, prof, iron, { t, top: 'open', lip: SO.w(8), inside: '#141008', fill: { d: SO.w(10), k: 0.92, col: cold ? '#6a6660' : '#3a1a0e', hi: cold ? '#a8a49c' : '#e8742c' } });
  // its basket pierced in rows of holes, the glow showing through them; a ring of rivets at the rim
  for (let row = 0; row < 2; row++) for (let k = -4; k <= 4; k++) { const x = k / 5 + (row % 2) * 0.1, p = b.at(x, 0.255 - row * 0.035); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(SO.w(5) * Math.sqrt(Math.max(0.1, 1 - x * x)))}" ry="${SO.w(4)}" fill="${cold ? '#0c0a08' : '#ff9a3c'}" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  rivetsRound(f, b, 0.285, 7, SO.w(2.6), iron);
  // the coals heaped above the rim, glowing in their cracks (or grey ash, cold)
  const sc = q(0, 0.3 - SO.w(10) / u); for (let i = 0; i < 12; i++) { const c = [sc[0] + (C.r() - 0.5) * 0.24 * u, sc[1] + (C.r() - 0.5) * 0.24 * u * t - SO.w(4)], rr = SO.w(9 + C.r() * 9), pts = []; for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2, m = 0.7 + C.r() * 0.4; pts.push([c[0] + Math.cos(a) * rr * 1.3 * m, c[1] + Math.sin(a) * rr * 0.7 * m]); }
    f.raw(`<path d="${FX.S(pts, true, 0.4)}" fill="${cold ? '#5a5650' : '#2a140c'}" stroke="${INK}" stroke-width="${SO.w(2)}"/>${cold ? `<path d="${FX.S(pts.slice(4, 7), false)}" stroke="#b8b4aa" stroke-width="${SO.w(2)}" fill="none"/>` : `<path d="M${f1(c[0] - rr * 0.7)} ${f1(c[1])} L${f1(c[0] + rr * 0.2)} ${f1(c[1] + rr * 0.15)} L${f1(c[0] + rr * 0.5)} ${f1(c[1] - rr * 0.2)}" stroke="#ff8a2c" stroke-width="${SO.w(3)}" fill="none"/>`}`); }
  return { top: [0, 0.31], strike: [0, 0.31], cold, edge: [[-0.17, 0.3], [-0.08, 0.33], [0, 0.34], [0.08, 0.33], [0.17, 0.3]], under: [[-0.16, 0.26], [0.0, 0.2]], drip: [[0.0, 0.15], [-0.12, 0.04]], hole: [0.05, 0.22, 0.03, 0.025], cut: '#7a7a7c', fireW: 0.6, fireH: 0.55 }; },
  after(C, A, course) { if (!A.cold && course !== 'fire') { C.layer('fx'); const b = C.rotPt(C.P(0, 0.31, C.Z)), k = C.K(C.Z); C.raw(FX.fire(C.r, [b[0], b[1] + 4], k * 0.24, k * 0.18, { n: 4, smoke: 0.45, drift: 0.05 })); } } });

// ---- BASIN: a brass or pewter basin with a broad rim, something in it
def('basin', { size: 0.3, Yc: 0.04, look: 0.5, set: { rot: -5 }, draw({ f, u, q, C, v, course }) {
  const br = [SO.mat('#8a6a34', 'metal', { lit: '#ecd08e' }), SO.mat('#7e807a', 'metal', { lit: '#d8d8d0' }), SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' })][v % 3], t = 0.55, Y = 0.06, turn = C.turn || 0;
  const plan = (x, z) => q(x, Y - z * t);
  const b = turned(f, q, u, [[0.135, Y], [0.13, 0.045], [0.115, 0.026], [0.09, 0.011], [0.07, 0.0]], br, { t, top: null });
  const outer = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2; return plan(Math.cos(a) * 0.19, Math.sin(a) * 0.19); }), inner = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2; return plan(Math.cos(a) * 0.135, Math.sin(a) * 0.135); });
  { const fr = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * i / 40; return plan(Math.cos(a) * 0.19, Math.sin(a) * 0.19); }), e2 = fr.map(p => [p[0], p[1] + SO.w(9)]).reverse(); SO.face(f, [...fr, ...e2], br, { lum: 0.42 }); }
  f.raw(`<path d="${SO.pd(outer)} ${SO.pd(inner.slice().reverse())}" fill="${br.top}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(4.4)}"/>`);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, p = plan(Math.cos(a) * 0.163, Math.sin(a) * 0.163); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(2.4)}" ry="${SO.w(1.6)}" fill="${mix(br.mid, INK, 0.6)}"/>`); }
  const col = { toxin: '#5a6a22', void: '#1a0c24', frost: '#c8dce8', water: '#3e6a96', fire: '#3a1a0e' }[course] || ['#4a0808', '#3e6a96', '#6a5a3a', '#4a0808', '#8a8070', '#4a0808', '#3e6a96'][v];
  const dIn = SO.pd(inner), clip = SO.clipTo(f, dIn), lv = q(0, 0.03);
  f.raw(`<g ${clip}><path d="${dIn}" fill="${br.mid}"/><path d="${dIn}" transform="translate(0,${f1(0.028 * u)})" fill="${br.sh}"/><g transform="rotate(${f1(-turn)} ${f1(lv[0])} ${f1(lv[1])})"><ellipse cx="${f1(lv[0])}" cy="${f1(lv[1])}" rx="${f1(0.118 * u)}" ry="${f1(0.118 * u * t)}" fill="${col}"/><path d="M${f1(lv[0] - 0.08 * u)} ${f1(lv[1] - 0.025 * u)} Q${f1(lv[0] - 0.03 * u)} ${f1(lv[1] - 0.045 * u)} ${f1(lv[0] + 0.03 * u)} ${f1(lv[1] - 0.04 * u)}" stroke="${mix(col, '#ffffff', 0.45)}" stroke-width="${SO.w(3)}" fill="none" opacity="0.75"/></g></g><path d="${dIn}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  SO.line(f, outer.slice(48, 70), 3, mix(br.lit, '#fff', 0.3), { op: 0.6 });
  return { top: [0, 0.07], strike: [0.1, 0.06], edge: [[-0.19, 0.06], [-0.1, 0.06 + 0.16 * t], [0, 0.06 + 0.19 * t], [0.1, 0.06 + 0.16 * t], [0.19, 0.06]], under: [[-0.18, 0.05 - 0.04], [0.18, 0.05 - 0.04]], drip: [[0.0, 0.0], [0.12, 0.02]], hole: [-0.155, 0.06 + 0.02, 0.016, 0.012], cut: '#c8a060', fireW: 0.7, fireH: 0.45 }; } });

// ---- PLUMB BOB: a turned plumb bob on its line, hanging dead still
def('plumbbob', { size: 0.25, Yc: 0.12, look: 0.1, set: { rot: 0, hang: true }, draw({ f, u, q, C, v }) {
  const br = [SO.mat('#7e6232', 'metal', { lit: '#e4c886' }), SO.mat('#5a5c60', 'metal', { lit: '#c8cacc' }), SO.mat('#6a6a6e', 'metal', { lit: '#b4b4b0' })][v % 3], steel = SO.mat('#5a5c60', 'metal', { lit: '#c8cacc' }), t = 0.14;
  cordLine(f, [q(0, 0.16), q(0, 0.6)], SO.w(4), '#b8a478');
  const prof = v % 2 ? [[0.008, 0.175], [0.013, 0.172], [0.014, 0.16], [0.011, 0.156], [0.017, 0.152], [0.017, 0.142], [0.013, 0.138], [0.031, 0.122], [0.037, 0.103], [0.037, 0.086], [0.031, 0.062], [0.019, 0.036], [0.009, 0.019]]
    : [[0.008, 0.175], [0.013, 0.17], [0.012, 0.16], [0.03, 0.15], [0.034, 0.12], [0.034, 0.07], [0.028, 0.045], [0.016, 0.03], [0.009, 0.019]];
  const b = turned(f, q, u, prof, br, { t, top: 'flat' });
  turned(f, q, u, [[0.009, 0.02], [0.005, 0.009], [0.0008, 0.0]], steel, { t, top: null });
  for (const [ya, yb] of [[0.1, 0.104], [0.083, 0.087]]) SO.band(f, p => p, prof.map(([rr, y]) => q(rr, y)), -ya * u, -yb * u, { mat: br, t, dr: SO.w(2) });
  f.raw(`<ellipse cx="${q(0, 0.18)[0]}" cy="${q(0, 0.18)[1]}" rx="${SO.w(6)}" ry="${SO.w(4)}" fill="#b8a478" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  SO.line(f, b.ring(0.113, 0, 9).slice(1, 7), 3, '#fff0c0', { op: 0.55 });
  return { top: [0, 0.12], strike: [0, 0.17], edge: [[-0.03, 0.12], [-0.015, 0.14], [0, 0.15], [0.015, 0.14], [0.03, 0.12]], under: [[-0.034, 0.08], [0.034, 0.08]], drip: [[0, 0.0]], hole: [0.008, 0.09, 0.012, 0.012], cut: '#c8a060', fireW: 0.3, fireH: 0.5 }; } });

// ---- ANCHOR: a ship's anchor, its oak stock banded with iron, rusted and barnacled
def('anchor', { size: 0.8, Yc: 0.38, look: 0, draw({ f, u, q, C, v }) {
  const iron = SO.mat('#4e4c4a', 'metal', { lit: '#9a968e' }), oak = SO.MAT.oak();
  const arm = [q(-0.26, 0.2), q(-0.25, 0.12), q(-0.2, 0.05), q(-0.1, 0.0), q(0, -0.01), q(0.1, 0.0), q(0.2, 0.05), q(0.25, 0.12), q(0.26, 0.2)];
  SO.tube(f, p => p, arm, SO.w(24), iron);
  for (const sx of [-1, 1]) { const tip = q(sx * 0.27, 0.25); SO.face(f, [q(sx * 0.255, 0.12), [tip[0] + sx * SO.w(30), tip[1] + SO.w(30)], tip, [tip[0] - sx * SO.w(26), tip[1] + SO.w(26)]], iron, { lum: sx < 0 ? 0.75 : 0.45 }); }
  SO.tube(f, p => p, [q(0, 0.0), q(0, 0.68)], SO.w(22), iron, { straight: true });
  SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.7)[0], z[1] + q(0, 0.7)[1]]), [[SO.w(14), -SO.w(10)], [SO.w(16), 0], [SO.w(14), SO.w(10)]], { mat: iron, t: 0.6, top: 'flat' });
  { const c = q(0, 0.79), rr = 0.07 * u; SO.tube(f, p => p, ellP(c, rr, rr * 1.1, 0, 30).concat([ellP(c, rr, rr * 1.1, 0, 30)[0]]), SO.w(12), iron); }
  if (v % 3 !== 2) { SO.slab(f, [q(-0.3, 0.63), q(0.3, 0.6), q(0.3, 0.56), q(-0.3, 0.59)], [SO.w(10), SO.w(-8)], oak, { frontLum: 0.78 }); for (const x of [-0.04, 0.04]) SO.face(f, [q(x - 0.012, 0.635), q(x + 0.012, 0.633), q(x + 0.012, 0.555), q(x - 0.012, 0.557)], iron, { lum: 0.55 }); for (let k = 0; k < 4; k++) SO.line(f, [q(-0.28, 0.605 - k * 0.008), q(0.28, 0.58 - k * 0.008)], 1.4, '#2a1a0e', { op: 0.5 }); }
  else SO.tube(f, p => p, [q(-0.28, 0.61), q(0.28, 0.6)], SO.w(14), iron, { straight: true });   // an iron stock
  for (const [x, y] of [[-0.12, 0.01], [-0.05, -0.005], [0.08, 0.0], [0.15, 0.03], [0.0, 0.1], [0.0, 0.3]]) { const c = q(x, y); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(12)}" ry="${SO.w(7)}" fill="#7a3a18" opacity="0.5"/>`); }
  for (let k = 0; k < 12; k++) { const a = lerp(arm[2], arm[6], C.r()), rr = SO.w(3 + C.r() * 4); f.raw(`<ellipse cx="${f1(a[0] + (C.r() - 0.5) * SO.w(14))}" cy="${f1(a[1] + (C.r() - 0.5) * SO.w(10))}" rx="${f1(rr)}" ry="${f1(rr * 0.8)}" fill="#a8a698" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  return { top: [0, 0.62], strike: [0, 0.8], edge: [[-0.3, 0.63], [-0.15, 0.62], [0, 0.615], [0.15, 0.61], [0.3, 0.6]], under: [[-0.3, 0.59], [0.3, 0.56]], drip: [[-0.27, 0.15], [0, -0.01], [0.27, 0.15]], hole: [0.0, 0.4, 0.014, 0.03], cut: '#9a968e', fireW: 0.2, fireH: 0.25 }; } });

// ---- BOWL: a turned wooden bowl (or an earthenware one), something in it
def('bowl', { size: 0.16, Yc: 0.06, look: 0.25, set: { rot: 0 }, draw({ f, u, q, C, v, course }) {
  const m = [SO.mat('#7e5634', 'matte', { lit: '#c8985e' }), SO.mat('#8a5a3a', 'metal', { lit: '#d8a070' }), SO.mat('#a8a090', 'metal', { lit: '#ece6d8' })][v % 3], t = 0.3;
  const col = { toxin: '#8a8a5a', frost: '#c8dce8', water: '#3e6a96', fire: '#6a3a1a', void: '#1a0c24' }[course] || ['#e8e0c8', '#8a5a2a', '#5a0a0a', '#c8b890', '#3e6a96', '#8a7a4a', '#e8e0c8'][v];
  const prof = [[0.13, 0.09], [0.128, 0.075], [0.115, 0.045], [0.085, 0.02], [0.055, 0.012], [0.05, 0.004], [0.058, 0.0]];
  const b = turned(f, q, u, prof, m, { t, top: 'open', lip: SO.w(6), inside: mix(m.base, '#0a0608', 0.6), fill: { d: SO.w(12), k: 0.93, col } });
  if (v % 3 === 0) for (let k = 0; k < 5; k++) { const yy = 0.08 - k * 0.012; f.raw(`<path d="${SO.sm(b.ring(yy, 0.001, 15).slice(1, 14), false)}" stroke="#4a2e18" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.5"/>`); }
  else if (v % 3 === 1) for (let k = -4; k <= 4; k++) { const p = b.at(k / 5, 0.06); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(3)}" fill="#e8c890" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
  SO.line(f, b.ring(0.008, 0, 15).slice(2, 13), 2.2, INK, { op: 0.6 });
  if (v === 3) { SO.line(f, [b.at(0.3, 0.09), b.at(0.35, 0.05), b.at(0.32, 0.03)], 1.6, INK, { op: 0.85 }); }   // a crack mended
  return { top: [0, 0.09], strike: [0, 0.09], edge: [[-0.13, 0.09], [-0.065, 0.09 + 0.11 * t], [0, 0.09 + 0.13 * t], [0.065, 0.09 + 0.11 * t], [0.13, 0.09]], under: [[-0.12, 0.06], [0.12, 0.06]], drip: [[0.12, 0.05], [-0.11, 0.04]], hole: [0.06, 0.05, 0.018, 0.014], cut: '#c8985e', fireW: 0.9, fireH: 0.7 }; } });

