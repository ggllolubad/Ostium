// The kinds of object, batch 9 (2026-12-07): the rest of the objects that come two to a kind, and the first singles
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const B3 = () => require('./float_b3').B3H;
const fold = (f, pts, col, w = 2) => f.raw(`<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`);
const ring = (f, c, rx, ry, w, m) => SO.tube(f, p => p, ellP(c, rx, ry, 0, 28).concat([ellP(c, rx, ry, 0, 28)[0]]), w, m);
const rot = arr => v => ({ rot: arr[v % arr.length] });
const box = (f, q, x0, x1, y0, y1, m, lum = 0.72, d = [10, -8]) => SO.slab(f, [q(x0, y1), q(x1, y1), q(x1, y0), q(x0, y0)], [SO.w(d[0]), SO.w(d[1])], m, { frontLum: lum });
const grain = (f, q, x0, x1, y0, y1, n = 6, vert = true) => { for (let k = 1; k < n; k++) { const u = k / n; f.raw(vert ? `<path d="M${q(x0 + (x1 - x0) * u, y0 + 0.005).join(' ')} Q${q(x0 + (x1 - x0) * u + 0.004, (y0 + y1) / 2).join(' ')} ${q(x0 + (x1 - x0) * u, y1 - 0.005).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.4"/>` : `<path d="M${q(x0 + 0.005, y0 + (y1 - y0) * u).join(' ')} Q${q((x0 + x1) / 2, y0 + (y1 - y0) * u + 0.004).join(' ')} ${q(x1 - 0.005, y0 + (y1 - y0) * u).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.4"/>`); } };
const A0 = (top, edge, under, drip, hole, cut, o = {}) => Object.assign({ top, strike: top, edge, under, drip, hole, cut }, o);
const edgeLine = (x0, x1, y) => [[x0, y], [(x0 * 3 + x1) / 4, y], [(x0 + x1) / 2, y], [(x0 + x1 * 3) / 4, y], [x1, y]];
const IRON = () => SO.MAT.darkIron(), OAK = () => SO.MAT.oak(), BRASS = () => SO.MAT.brass();

// ---- WASP / BLOWFLY: an insect seen from above at a slant: head, thorax, the banded abdomen, veined wings, legs
const insect = (wasp) => ({ f, u, q, v }) => {
  const body = wasp ? '#c8a020' : '#2a3a2a', band = wasp ? '#1a1410' : '#3a5a3a';
  for (const [sx, y] of [[-1, 0.1], [1, 0.1], [-1, 0.08], [1, 0.08], [-1, 0.06], [1, 0.06]]) f.raw(`<path d="M${q(0, y).join(' ')} l${f1(sx * 0.05 * u)} ${f1(0.01 * u)} l${f1(sx * 0.02 * u)} ${f1(0.03 * u)}" stroke="${INK}" stroke-width="${SO.w(3)}" fill="none"/>`);
  for (const sx of [-1, 1]) f.raw(`<path d="${SO.sm([q(0, 0.11), q(sx * 0.06, 0.16), q(sx * 0.16, 0.14), q(sx * 0.14, 0.1), q(sx * 0.02, 0.09)])}" fill="#d8e0e8" opacity="0.45" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><path d="M${q(sx * 0.01, 0.1).join(' ')} L${q(sx * 0.13, 0.13).join(' ')} M${q(sx * 0.05, 0.12).join(' ')} L${q(sx * 0.08, 0.1).join(' ')}" stroke="${INK}" stroke-width="${SO.w(1)}" opacity="0.6"/>`);
  part(f, [q(0, 0.1), q(0.025, 0.08), q(0.03, 0.04), q(0.02, 0.0), q(0, -0.02), q(-0.02, 0.0), q(-0.03, 0.04), q(-0.025, 0.08)], body, { shade: 0.4, hi: 0.2 });
  if (wasp) for (let k = 0; k < 4; k++) f.raw(`<path d="M${q(-0.028, 0.07 - k * 0.018).join(' ')} Q${q(0, 0.062 - k * 0.018).join(' ')} ${q(0.028, 0.07 - k * 0.018).join(' ')}" stroke="${band}" stroke-width="${SO.w(6)}" fill="none"/>`);
  part(f, ellP(q(0, 0.12), 0.024 * u, 0.026 * u, 0, 16), wasp ? '#3a2a10' : '#1a2a1a', { shade: 0.4, hi: 0.2 }); part(f, ellP(q(0, 0.155), 0.018 * u, 0.016 * u, 0, 16), body, { shade: 0.4, hi: 0.2 });
  for (const sx of [-1, 1]) { f.raw(`<circle cx="${q(sx * 0.012, 0.16)[0]}" cy="${q(sx * 0.012, 0.16)[1]}" r="${SO.w(5)}" fill="${wasp ? '#1a1410' : '#8a2a1a'}"/>`); f.raw(`<path d="M${q(sx * 0.006, 0.17).join(' ')} q${f1(sx * 0.02 * u)} ${f1(-0.02 * u)} ${f1(sx * 0.03 * u)} ${f1(-0.015 * u)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none"/>`); }
  return A0([0, 0.17], [[-0.14, 0.12], [-0.06, 0.16], [0, 0.17], [0.06, 0.16], [0.14, 0.12]], [[-0.03, 0.04], [0.03, 0.04]], [[0, -0.02]], [0.0, 0.05, 0.012, 0.014], '#d8e0e8', { fireW: 0.6, fireH: 0.6 }); };
def('wasp', { size: 0.22, Yc: 0.08, look: 0, set: rot([-20, 30]), draw: insect(true) });
def('blowfly', { size: 0.22, Yc: 0.08, look: 0, set: rot([16]), draw: insect(false) });

// ---- PAVISE / BUCKLER: a tall painted pavise with its ridge; a round steel buckler with its boss
def('pavise', { size: 0.7, Yc: 0.33, look: 0, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const wood = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }), out = [q(-0.18, 0.62), q(-0.12, 0.66), q(0, 0.68), q(0.12, 0.66), q(0.18, 0.62), q(0.19, 0.02), q(0.0, -0.01), q(-0.19, 0.02)];
  SO.slab(f, out, [SO.w(14), SO.w(-10)], wood, { frontLum: 0.74 });
  const clip = SO.clipTo(f, SO.pd(out)), cols = [['#2a4a6a', '#e8d8a8'], ['#7a1a12', '#e8c868']][v % 2];
  f.raw(`<g ${clip}><path d="${SO.pd([q(-0.2, 0.68), q(0, 0.68), q(0, -0.02), q(-0.2, -0.02)])}" fill="${cols[0]}" opacity="0.88"/><path d="${SO.pd([q(0, 0.68), q(0.2, 0.68), q(0.2, -0.02), q(0, -0.02)])}" fill="${cols[1]}" opacity="0.85"/></g>`);
  SO.tube(f, p => p, [q(0, 0.66), q(0, 0.0)], SO.w(16), wood, { straight: true });
  f.raw(`<path d="${SO.pd(out)}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}"/>`); for (let k = 0; k < 5; k++) SO.rivet(f, q(0, 0.06 + k * 0.14), SO.w(4), IRON()); { const c = q(-0.09, 0.42); f.raw(`<path d="M${f1(c[0])} ${f1(c[1] - 0.09 * u)} L${f1(c[0])} ${f1(c[1] + 0.09 * u)} M${f1(c[0] - 0.05 * u)} ${f1(c[1] - 0.03 * u)} L${f1(c[0] + 0.05 * u)} ${f1(c[1] - 0.03 * u)}" stroke="${cols[1]}" stroke-width="${SO.w(14)}"/>`); const d = q(0.09, 0.42); f.raw(`<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="${f1(0.045 * u)}" fill="${cols[0]}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  return A0([0, 0.66], edgeLine(-0.18, 0.18, 0.66), [[-0.19, 0.02], [0.19, 0.02]], [[0, -0.01]], [0.09, 0.4, 0.04, 0.05], '#a8845a', { fireW: 0.4, fireH: 0.3 }); } });
def('buckler', { size: 0.34, Yc: 0.16, look: 0, set: rot([-14, 18]), draw({ f, u, q, v }) {
  const st = [SO.mat('#7a7e84', 'metal', { lit: '#dfe4e8' }), SO.MAT.darkIron()][v % 2], c = q(0, 0.16);
  SO.slab(f, ellP(c, 0.15 * u, 0.15 * u, 0, 60), [SO.w(8), SO.w(-6)], st, { frontLum: 0.74, smooth: true });
  for (let k = 1; k < 4; k++) f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.15 * u * k / 4)}" fill="none" stroke="${mix(st.base, INK, 0.5)}" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`);
  turned(f, q, u, [[0.01, 0.21], [0.04, 0.19], [0.055, 0.16]], st, { t: 0.9, top: 'flat' });
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; SO.rivet(f, [c[0] + Math.cos(a) * 0.13 * u, c[1] + Math.sin(a) * 0.13 * u], SO.w(3), st); }
  f.raw(`<path d="M${q(-0.1, 0.22).join(' ')} L${q(-0.03, 0.27).join(' ')}" stroke="#f4f8fa" stroke-width="${SO.w(2)}" opacity="0.7"/>`);
  return A0([0, 0.31], [[-0.15, 0.16], [-0.106, 0.266], [0, 0.31], [0.106, 0.266], [0.15, 0.16]], [[-0.13, 0.08], [0.13, 0.08]], [[0, 0.01]], [0.07, 0.1, 0.03, 0.03], st.lit); } });

// ---- RELIQUARY: a little house-shaped shrine of gilt copper, enamelled, set with stones
def('reliquary', { size: 0.34, Yc: 0.15, look: 0.15, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const g = SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }), en = ['#2a4a8a', '#2e5a3a'][v % 2];
  box(f, q, -0.15, 0.15, 0.03, 0.17, g, 0.78, [14, -8]);
  SO.slab(f, [q(-0.16, 0.17), q(0.16, 0.17), q(0.1, 0.27), q(-0.1, 0.27)], [SO.w(14), SO.w(-8)], g, { frontLum: 0.85 });
  for (const [x0, x1] of [[-0.13, -0.05], [-0.04, 0.04], [0.05, 0.13]]) { f.raw(`<path d="${SO.pd([q(x0, 0.15), q(x1, 0.15), q(x1, 0.05), q(x0, 0.05)])}" fill="${en}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); const c = q((x0 + x1) / 2, 0.1); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(9)}" ry="${SO.w(14)}" fill="#e8c868" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  for (const [x, col] of [[-0.06, '#8a1a2a'], [0.0, '#2a6a8a'], [0.06, '#8a1a2a']]) { const c = q(x, 0.22); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(7)}" ry="${SO.w(6)}" fill="${col}" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${f1(c[0] - SO.w(2))}" cy="${f1(c[1] - SO.w(2))}" r="${SO.w(2)}" fill="#fff"/>`); }
  for (const x of [-0.13, 0.13]) turned(f, q, u, [[0.008, 0.03], [0.014, 0.015], [0.012, 0.0]], g, { t: 0.4, top: 'flat', dx: x });
  turned(f, q, u, [[0.004, 0.32], [0.012, 0.3], [0.01, 0.27]], g, { t: 0.3, top: 'flat' });
  return A0([0, 0.3], [[-0.16, 0.17], [-0.1, 0.27], [0, 0.27], [0.1, 0.27], [0.16, 0.17]], [[-0.15, 0.03], [0.15, 0.03]], [[-0.1, 0.0], [0.1, 0.0]], [-0.09, 0.1, 0.025, 0.03], '#ffe8a0'); } });

// ---- DOOR AJAR: an oak door standing a little open in its stone frame, the dark beyond it, light from the gap
def('doorajar', { size: 0.66, Yc: 0.32, look: 0, set: rot([0, 3]), draw({ f, u, q, v }) {
  const st = SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }), oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' });
  SO.slab(f, [q(-0.26, 0.66), q(0.26, 0.66), q(0.26, 0.0), q(-0.26, 0.0)], [SO.w(12), SO.w(-8)], st, { frontLum: 0.7 });
  f.raw(`<path d="${SO.pd([q(-0.19, 0.6), q(0.19, 0.6), q(0.19, 0.0), q(-0.19, 0.0)])}" fill="#08060a" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  for (let k = 0; k < 6; k++) { const y = 0.1 * k; f.raw(`<path d="M${q(-0.26, y).join(' ')} L${q(-0.19, y).join(' ')} M${q(0.19, y + 0.05).join(' ')} L${q(0.26, y + 0.05).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  const leaf = [q(-0.19, 0.6), q(0.08, 0.62), q(0.08, -0.02), q(-0.19, 0.0)]; SO.face(f, leaf, oak, { lum: 0.62 });
  for (let k = 1; k < 4; k++) f.raw(`<path d="M${q(-0.19 + k * 0.067, 0.6 + k * 0.006).join(' ')} L${q(-0.19 + k * 0.067, -0.005).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (const y of [0.12, 0.48]) SO.face(f, [q(-0.19, y + 0.014), q(0.05, y + 0.02), q(0.05, y - 0.012), q(-0.19, y - 0.014)], IRON(), { lum: 0.55 });
  f.raw(`<path d="${SO.pd([q(0.08, 0.62), q(0.19, 0.6), q(0.19, 0.0), q(0.08, -0.02)])}" fill="${v % 2 ? '#e8b860' : '#c8d0d8'}" opacity="0.35"/>`);
  return A0([0, 0.66], edgeLine(-0.26, 0.26, 0.66), [[-0.26, 0.6], [0.26, 0.6]], [[-0.22, 0.0], [0.22, 0.0]], [-0.05, 0.3, 0.04, 0.05], '#a8845a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- LAUNDRY / BASKET: a wicker basket, its weave and handle, linen or goods in it
const basketD = (linen) => ({ f, u, q, v }) => {
  const wk = SO.mat(['#a8844a', '#8a6a3a'][v % 2], 'matte', { lit: '#d8b878' }), t = 0.3;
  const prof = [[0.15, 0.2], [0.14, 0.1], [0.12, 0.0]], b = turned(f, q, u, prof, wk, { t, top: 'open', lip: SO.w(8), inside: '#3a2a14' });
  for (let k = 0; k < 9; k++) f.raw(`<path d="${SO.sm(b.ring(0.02 + k * 0.021, 0.002, 21), false)}" stroke="${mix(wk.base, INK, 0.5)}" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`);
  for (let k = -6; k <= 6; k++) f.raw(`<path d="M${f1(b.at(k / 7, 0.2)[0])} ${f1(b.at(k / 7, 0.2)[1])} L${f1(b.at(k / 7 * 0.95, 0.0)[0])} ${f1(b.at(k / 7 * 0.95, 0.0)[1])}" stroke="${mix(wk.base, INK, 0.4)}" stroke-width="${SO.w(2.4)}" opacity="0.7"/>`);
  if (linen) part(f, [q(-0.13, 0.2), q(-0.08, 0.26), q(0.0, 0.24), q(0.06, 0.28), q(0.13, 0.21), q(0.0, 0.18)], '#e8e0c8', { shade: 0.35 });
  else for (const [x, col] of [[-0.06, '#8a2a1a'], [0.0, '#6a7a3a'], [0.06, '#c8a040']]) part(f, ellP(q(x, 0.215), 0.035 * u, 0.03 * u, 0, 14), col, { shade: 0.4, hi: 0.2 });
  SO.tube(f, p => p, [q(-0.14, 0.2), q(-0.1, 0.36), q(0, 0.4), q(0.1, 0.36), q(0.14, 0.2)], SO.w(14), wk);
  return A0([0, 0.4], [[-0.15, 0.2], [-0.08, 0.24], [0, 0.25], [0.08, 0.24], [0.15, 0.2]], [[-0.13, 0.05], [0.13, 0.05]], [[0, 0.0], [-0.1, 0.0]], [0.06, 0.1, 0.03, 0.03], '#d8b878'); };
def('laundry', { size: 0.42, Yc: 0.2, look: 0.25, draw: basketD(true) });
def('basket', { size: 0.42, Yc: 0.2, look: 0.25, draw: basketD(false) });

// ---- ANTLER: a red deer's antler, its beam and tines, the burr at the base
def('antler', { size: 0.46, Yc: 0.22, look: 0, set: rot([-12, 16]), draw({ f, u, q, v }) {
  const bone = SO.mat('#8a6a4a', 'matte', { lit: '#d8c0a0' });
  SO.tube(f, p => p, [q(0, 0.0), q(0.02, 0.12), q(0.0, 0.25), q(0.04, 0.36), q(0.1, 0.44)], SO.w(22), bone);
  for (const pts of [[q(0.015, 0.08), q(-0.06, 0.13), q(-0.11, 0.12)], [q(0.01, 0.2), q(-0.07, 0.25), q(-0.1, 0.3)], [q(0.04, 0.36), q(0.0, 0.43), q(-0.01, 0.46)], [q(0.08, 0.42), q(0.14, 0.42)]]) SO.tube(f, p => p, pts, SO.w(14), bone);
  turned(f, q, u, [[0.025, 0.02], [0.035, 0.005], [0.03, -0.01]], SO.mat('#6a4a2c', 'matte'), { t: 0.5, top: 'flat' });
  for (let k = 0; k < 10; k++) { const p = lerp(q(0.0, 0.05), q(0.03, 0.34), k / 10); f.raw(`<path d="M${f1(p[0] - SO.w(6))} ${f1(p[1])} l${SO.w(8)} ${SO.w(-10)}" stroke="#4a3020" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`); }
  return A0([0.05, 0.44], [[-0.11, 0.12], [-0.1, 0.3], [-0.01, 0.46], [0.1, 0.44], [0.14, 0.42]], [[-0.06, 0.13], [0.02, 0.12]], [[0, -0.01]], [0.02, 0.18, 0.01, 0.02], '#d8c0a0', { fireW: 0.3, fireH: 0.3 }); } });

// ---- GOLD LEAF: a booklet of gold leaf, its tissue leaves, the leaf lifting, the gilder's tip of squirrel hair
def('goldleaf', { size: 0.26, Yc: 0.11, look: 0.4, set: rot([-8, 12]), draw({ f, u, q, v }) {
  const pap = SO.mat('#d8c8a0', 'matte', { lit: '#f4e8c8' }), gold = SO.mat('#c8a040', 'metal', { lit: '#fff0b0' });
  for (let k = 3; k >= 0; k--) SO.face(f, [q(-0.12 + k * 0.004, 0.12 + k * 0.006), q(0.12 + k * 0.004, 0.12 + k * 0.006), q(0.12 + k * 0.004, 0.0 + k * 0.006), q(-0.12 + k * 0.004, 0.0 + k * 0.006)], k ? pap : gold, { lum: k ? 0.7 : 0.9 });
  f.raw(`<path d="${SO.sm([q(-0.1, 0.13), q(0.02, 0.2), q(0.12, 0.24), q(0.13, 0.2), q(0.03, 0.15), q(-0.08, 0.11)])}" fill="#e8c860" stroke="${INK}" stroke-width="${SO.w(2)}"/><path d="M${q(-0.06, 0.14).join(' ')} Q${q(0.03, 0.19).join(' ')} ${q(0.11, 0.22).join(' ')}" stroke="#fff4c8" stroke-width="${SO.w(2)}" fill="none"/>`);
  SO.slab(f, [q(-0.18, 0.08), q(-0.13, 0.08), q(-0.13, -0.04), q(-0.18, -0.04)], [SO.w(3), SO.w(-2)], SO.MAT.oak(), { frontLum: 0.7 });
  for (let k = 0; k < 9; k++) f.raw(`<path d="M${q(-0.177 + k * 0.006, 0.08).join(' ')} l${SO.w(1)} ${SO.w(-30)}" stroke="#8a5a2a" stroke-width="${SO.w(2)}"/>`);
  return A0([0, 0.24], edgeLine(-0.12, 0.12, 0.13), [[-0.12, 0.0], [0.12, 0.0]], [[0, 0.0]], [0.03, 0.06, 0.03, 0.03], '#fff0b0'); } });

// ---- RAT SACK / RATS: a sack with rats at its mouth; a pair of rats
const rat = (f, q, u, x, y, s, flip) => { const sx = flip ? -1 : 1, Q = (a, b) => q(x + sx * a * s, y + b * s), pink = '#d8a0a0', fur = '#5a4a3e';
  // a rat side on, nose to the left: the long tail, the hind and fore feet, the humped body, the pointed head, the round ear, the bead eye, whiskers
  const tail = [Q(0.13, 0.025), Q(0.2, 0.0), Q(0.27, 0.02), Q(0.33, 0.005)]; f.raw(`<path d="${SO.sm(tail, false)}" stroke="${INK}" stroke-width="${f1(0.011 * u * s)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(tail, false)}" stroke="${pink}" stroke-width="${f1(0.006 * u * s)}" fill="none" stroke-linecap="round"/>`);
  for (const [a, b] of [[0.1, 0.0], [0.02, 0.0]]) f.raw(`<path d="M${Q(a, 0.02).join(' ')} L${Q(a - 0.008, b - 0.004).join(' ')} L${Q(a - 0.03, b - 0.004).join(' ')}" stroke="${INK}" stroke-width="${f1(0.009 * u * s)}" fill="none" stroke-linecap="round"/><path d="M${Q(a, 0.02).join(' ')} L${Q(a - 0.008, b - 0.004).join(' ')} L${Q(a - 0.03, b - 0.004).join(' ')}" stroke="${pink}" stroke-width="${f1(0.005 * u * s)}" fill="none" stroke-linecap="round"/>`);
  part(f, [Q(-0.01, 0.02), Q(0.02, 0.06), Q(0.07, 0.085), Q(0.12, 0.075), Q(0.15, 0.045), Q(0.14, 0.01), Q(0.1, 0.0), Q(0.02, 0.003)], fur, { shade: 0.4, hi: 0.15 });
  part(f, [Q(0.01, 0.06), Q(-0.03, 0.055), Q(-0.07, 0.03), Q(-0.08, 0.022), Q(-0.04, 0.01), Q(0.0, 0.012)], fur, { shade: 0.35, hi: 0.18 });
  for (let k = 0; k < 7; k++) f.raw(`<path d="M${Q(0.03 + k * 0.016, 0.075 - Math.abs(k - 3) * 0.006).join(' ')} l${f1(0.008 * u * sx * s)} ${f1(-0.004 * u * s)}" stroke="#2a201a" stroke-width="${SO.w(2)}"/>`);
  const ear = Q(-0.008, 0.07); f.raw(`<ellipse cx="${f1(ear[0])}" cy="${f1(ear[1])}" rx="${f1(0.017 * u * s)}" ry="${f1(0.021 * u * s)}" fill="${pink}" stroke="${INK}" stroke-width="${SO.w(3)}"/><ellipse cx="${f1(ear[0])}" cy="${f1(ear[1] + 0.004 * u * s)}" rx="${f1(0.009 * u * s)}" ry="${f1(0.012 * u * s)}" fill="#a86868"/>`);
  const eye = Q(-0.04, 0.037); f.raw(`<circle cx="${f1(eye[0])}" cy="${f1(eye[1])}" r="${f1(0.0065 * u * s)}" fill="#0a0604"/><circle cx="${f1(eye[0] - 0.002 * u * s)}" cy="${f1(eye[1] - 0.002 * u * s)}" r="${f1(0.002 * u * s)}" fill="#fff"/>`);
  const n = Q(-0.08, 0.022); f.raw(`<circle cx="${f1(n[0])}" cy="${f1(n[1])}" r="${f1(0.006 * u * s)}" fill="${pink}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); for (const dy of [-6, 0, 6]) f.raw(`<path d="M${f1(n[0] + 0.005 * u * sx * s)} ${f1(n[1])} l${f1(-0.035 * u * sx * s)} ${f1(dy * 0.0012 * u * s)}" stroke="#e8e0d0" stroke-width="${SO.w(1.2)}" opacity="0.8"/>`); };
def('rats', { size: 0.2, Yc: 0.06, look: 0.1, draw({ f, u, q }) { rat(f, q, u, -0.1, 0.0, 0.9, false); rat(f, q, u, 0.06, 0.065, 0.8, false); return A0([0, 0.1], [[-0.15, 0.04], [-0.07, 0.06], [0, 0.07], [0.07, 0.1], [0.15, 0.09]], [[-0.1, 0.0], [0.1, 0.05]], [[0, 0.0]], [-0.06, 0.03, 0.01, 0.01], '#c8a0a0', { fireW: 0.8, fireH: 0.8 }); } });
def('ratsack', { size: 0.36, Yc: 0.16, look: 0.05, draw({ f, u, q, v }) {
  const col = '#9a8456', body = [q(-0.13, 0.02), q(0.0, -0.01), q(0.14, 0.03), q(0.16, 0.12), q(0.14, 0.22), q(0.06, 0.28), q(-0.04, 0.28), q(-0.14, 0.22), q(-0.16, 0.12)];
  part(f, body, col, { shade: 0.5, hi: 0.12 }); for (const [a, b] of [[q(-0.1, 0.2), q(-0.05, 0.08)], [q(0.08, 0.22), q(0.1, 0.1)]]) fold(f, [a, b], mix(col, '#0a0604', 0.55), 2.4);
  f.raw(`<ellipse cx="${q(0.05, 0.12)[0]}" cy="${q(0.05, 0.12)[1]}" rx="${f1(0.04 * u)}" ry="${f1(0.025 * u)}" fill="#0a0604" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);   // gnawed through
  rat(f, q, u, -0.02, 0.27, 0.8, false); if (v % 2) rat(f, q, u, 0.06, 0.1, 0.6, true);
  return A0([0, 0.34], [[-0.14, 0.22], [-0.04, 0.28], [0, 0.3], [0.06, 0.28], [0.14, 0.22]], [[-0.13, 0.02], [0.14, 0.03]], [[0, -0.01]], [-0.06, 0.12, 0.03, 0.03], '#c8b088'); } });

// ---- FLASH PAN / COAL PAN: an iron pan on a long handle: priming powder, or live coals
const pan = (coals) => ({ f, u, q, v }) => { const iron = SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), t = 0.4;
  SO.tube(f, p => p, [q(0.11, 0.04), q(0.3, 0.12)], SO.w(10), iron, { straight: true }); turned(f, q, u, [[0.008, 0.13], [0.014, 0.12], [0.012, 0.11]], SO.MAT.oak(), { t: 0.3, top: 'flat', dx: 0.3 });
  const b = turned(f, q, u, [[0.12, 0.06], [0.118, 0.05], [0.1, 0.02], [0.08, 0.0]], iron, { t, top: 'open', lip: SO.w(5), inside: '#141008', fill: { d: SO.w(6), k: 0.9, col: coals ? '#3a1a0e' : '#3a3632' } });
  if (coals) for (let k = 0; k < 8; k++) { const c = [q(0, 0.06)[0] + (k % 4 - 1.5) * 0.04 * u, q(0, 0.06)[1] + (Math.floor(k / 4) - 0.5) * 0.04 * u * t]; f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(14)}" ry="${SO.w(7)}" fill="#2a140c" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><path d="M${f1(c[0] - SO.w(8))} ${f1(c[1])} l${SO.w(10)} ${SO.w(2)}" stroke="#ff8a2c" stroke-width="${SO.w(2.4)}"/>`); }
  else for (let k = 0; k < 20; k++) { const c = [q(0, 0.06)[0] + (Math.sin(k * 7) * 0.07) * u, q(0, 0.06)[1] + Math.cos(k * 5) * 0.07 * u * t]; f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(2.4)}" fill="#1a1814"/>`); }
  return A0([0, 0.07], [[-0.12, 0.06], [-0.06, 0.09], [0, 0.1], [0.06, 0.09], [0.12, 0.06]], [[-0.11, 0.03], [0.11, 0.03]], [[0, 0.0]], [0.05, 0.03, 0.016, 0.01], '#7a7a7c', { fireW: 0.7, fireH: 0.7, hot: coals }); };
def('flashpan', { size: 0.2, Yc: 0.06, look: 0.35, set: rot([-8, 6]), draw: pan(false) });
def('coalpan', { size: 0.2, Yc: 0.06, look: 0.35, set: rot([6, -8]), draw: pan(true), after(C, A, course) { if (course === 'physical') { C.layer('fx'); const b = C.rotPt(C.P(0, 0.07, C.Z)), k = C.K(C.Z); C.raw(FX.fire(C.r, b, k * 0.12, k * 0.08, { n: 3, smoke: 0.4 })); } } });

// ---- BULRUSH: bulrushes cut and bundled, their brown heads, the long leaves
def('bulrush', { size: 0.5, Yc: 0.24, look: 0, set: rot([-14, 18]), draw({ f, u, q, C, v }) {
  for (let k = 0; k < 6; k++) { const x = -0.04 + k * 0.016, top = q(x + (k - 2.5) * 0.02, 0.42 + (k % 2) * 0.04); f.line([q(x, 0.0), top], 4, '#6a7a3a');
    if (k % 2 === 0) { const c = lerp(q(x, 0.0), top, 0.82); f.raw(`<rect x="${f1(c[0] - SO.w(8))}" y="${f1(c[1] - SO.w(30))}" width="${SO.w(16)}" height="${SO.w(60)}" rx="${SO.w(8)}" fill="#5a3a20" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(c[0] - SO.w(4))} ${f1(c[1] - SO.w(26))} l0 ${SO.w(50)}" stroke="#8a6040" stroke-width="${SO.w(2)}"/>`); } }
  for (const [x, a] of [[-0.02, -0.3], [0.03, 0.2]]) f.raw(`<path d="M${q(x, 0.02).join(' ')} Q${q(x + a * 0.3, 0.25).join(' ')} ${q(x + a * 0.6, 0.4).join(' ')}" stroke="${INK}" stroke-width="${SO.w(7)}" fill="none"/><path d="M${q(x, 0.02).join(' ')} Q${q(x + a * 0.3, 0.25).join(' ')} ${q(x + a * 0.6, 0.4).join(' ')}" stroke="#7a8a4a" stroke-width="${SO.w(4)}" fill="none"/>`);
  for (let k = 0; k < 4; k++) cordLine(f, [q(-0.05, 0.06 + k * 0.008), q(0.05, 0.065 + k * 0.008)], SO.w(2.4), '#b89a68');
  return A0([0, 0.46], [[-0.08, 0.4], [-0.03, 0.44], [0, 0.46], [0.04, 0.44], [0.08, 0.42]], [[-0.05, 0.06], [0.05, 0.06]], [[0, 0.0]], [0.0, 0.3, 0.01, 0.02], '#c8d0a0', { fireW: 0.3, fireH: 0.3 }); } });

// ---- WATERING CAN: a copper watering can, its long spout and rose, the handle over its top
def('wateringcan', { size: 0.34, Yc: 0.15, look: 0.2, set: rot([-6, 8, -10]), draw({ f, u, q, v }) {
  const m = [SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' }), SO.MAT.pewter(), SO.MAT.brass()][v % 3];
  SO.tube(f, p => p, [q(-0.08, 0.06), q(-0.18, 0.16), q(-0.24, 0.22)], SO.w(12), m);
  { const e = q(-0.24, 0.22); f.raw(`<path d="M${f1(e[0] + SO.w(10))} ${f1(e[1] + SO.w(2))} L${f1(e[0] - SO.w(14))} ${f1(e[1] - SO.w(26))} Q${f1(e[0] - SO.w(26))} ${f1(e[1] - SO.w(4))} ${f1(e[0] - SO.w(10))} ${f1(e[1] + SO.w(18))} Z" fill="${m.mid}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); for (let k = 0; k < 5; k++) f.raw(`<circle cx="${f1(e[0] - SO.w(16) + k * SO.w(1.5))}" cy="${f1(e[1] - SO.w(16) + k * SO.w(7))}" r="${SO.w(1.8)}" fill="${INK}"/>`); }
  const b = turned(f, q, u, [[0.08, 0.22], [0.085, 0.21], [0.1, 0.15], [0.1, 0.03], [0.095, 0.0]], m, { t: 0.26, top: 'flat' });
  SO.tube(f, p => p, [q(-0.06, 0.22), q(-0.02, 0.32), q(0.06, 0.32), q(0.09, 0.15)], SO.w(10), m);
  rivetsRound(f, b, 0.19, 6, SO.w(2.4), m); hoop(f, q, u, b, [[0.08, 0.22], [0.085, 0.21], [0.1, 0.15], [0.1, 0.03], [0.095, 0.0]], 0.035, 0.025, m, 0.003);
  return A0([0, 0.32], [[-0.08, 0.22], [-0.04, 0.24], [0, 0.245], [0.04, 0.24], [0.08, 0.22]], [[-0.1, 0.1], [0.1, 0.1]], [[-0.27, 0.19], [0, 0.0]], [0.03, 0.1, 0.025, 0.025], m.lit); } });

// ---- DRAWBAR: a heavy oak drawbar across its two iron staples
def('drawbar', { size: 0.3, Yc: 0.13, look: 0, set: rot([-6, 6]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), iron = IRON();
  for (const x of [-0.18, 0.18]) SO.tube(f, p => p, [q(x - 0.03, 0.0), q(x - 0.03, 0.2), q(x + 0.03, 0.2), q(x + 0.03, 0.0)], SO.w(12), iron);
  box(f, q, -0.3, 0.3, 0.06, 0.16, oak, 0.72, [14, -10]); grain(f, q, -0.3, 0.3, 0.06, 0.16, 5, false);
  for (const x of [-0.18, 0.18]) { SO.tube(f, p => p, [q(x - 0.03, 0.2), q(x + 0.03, 0.2)], SO.w(12), iron, { straight: true }); for (const y of [0.05, 0.17]) SO.rivet(f, q(x - 0.03, y), SO.w(3.4), iron); }
  return A0([0, 0.2], edgeLine(-0.3, 0.3, 0.16), [[-0.3, 0.06], [0.3, 0.06]], [[-0.25, 0.06], [0.25, 0.06]], [0.0, 0.11, 0.03, 0.03], '#a8845a', { fireW: 0.4, fireH: 0.4 }); } });

// ---- DRUM: a tabor, its hoops laced with cord, the hide head, a stick resting on it
def('drum', { size: 0.3, Yc: 0.13, look: 0.3, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const wood = SO.mat(['#7a4a2a', '#5a3e26'][v % 2], 'matte', { lit: '#b08a5a' }), t = 0.32;
  const prof = [[0.14, 0.2], [0.14, 0.0]], b = turned(f, q, u, prof, wood, { t, top: 'flat' });
  f.raw(`<ellipse cx="${q(0, 0.2)[0]}" cy="${q(0, 0.2)[1]}" rx="${f1(0.13 * u)}" ry="${f1(0.13 * u * t)}" fill="#e0d0a8" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (const y of [0.19, 0.01]) hoop(f, q, u, b, prof, y + 0.012, y - 0.012, SO.mat('#4a3020', 'matte'), 0.006);
  for (let k = 0; k < 8; k++) { const x0 = -0.85 + k * 0.24, a = b.at(x0, 0.18), c = b.at(x0 + 0.12, 0.02), d = b.at(x0 + 0.24, 0.18); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])} L${f1(d[0])} ${f1(d[1])}" stroke="#c8b088" stroke-width="${SO.w(2.4)}" fill="none"/>`); }
  SO.tube(f, p => p, [q(-0.08, 0.2), q(0.16, 0.28)], SO.w(9), SO.MAT.oak(), { straight: true }); turned(f, q, u, [[0.015, 0.21], [0.02, 0.2], [0.015, 0.19]], SO.MAT.oak(), { t: 0.6, top: 'flat', dx: -0.08 });
  return A0([0, 0.24], [[-0.14, 0.2], [-0.07, 0.235], [0, 0.245], [0.07, 0.235], [0.14, 0.2]], [[-0.14, 0.01], [0.14, 0.01]], [[0, 0.0]], [0.06, 0.1, 0.03, 0.03], '#e0d0a8'); } });

// ---- SCOURGE: a scourge: a turned handle, knotted cords hanging from it, iron barbs at the knots
def('scourge', { size: 0.46, Yc: 0.22, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  SO.tube(f, p => p, [q(0, 0.34), q(0, 0.5)], SO.w(16), SO.MAT.oak(), { straight: true }); turned(f, q, u, [[0.02, 0.34], [0.026, 0.33], [0.02, 0.32]], SO.MAT.darkIron(), { t: 0.4, top: 'flat' });
  for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.03, pts = [q(x * 0.3, 0.32), q(x * 0.8, 0.2), q(x, 0.05 + (k % 2) * 0.04)]; cordLine(f, pts, SO.w(5), ['#7a5a3a', '#5a2a1e'][v % 2]); for (const tt of [0.4, 0.8]) { const p = lerp(pts[1], pts[2], tt); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(6)}" fill="#4a3020" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><path d="M${f1(p[0] - SO.w(8))} ${f1(p[1])} l${SO.w(16)} 0" stroke="#5a5a5e" stroke-width="${SO.w(2)}"/>`); } }
  return A0([0, 0.45], [[-0.02, 0.5], [0, 0.5], [0.02, 0.5]], [[-0.06, 0.32], [0.06, 0.32]], [[-0.06, 0.05], [0.0, 0.05], [0.06, 0.05]], [0.0, 0.42, 0.008, 0.02], '#a8845a', { fireW: 0.3, fireH: 0.3 }); } });

// ---- MILLSTONE: a millstone, its dressing of furrows, the eye, the rynd slot
def('millstone', { size: 0.4, Yc: 0.18, look: 0.35, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const st = SO.mat(['#8a867a', '#7a6e5e'][v % 2], 'matte', { lit: '#c8c0b0' }), t = 0.4;
  const b = turned(f, q, u, [[0.2, 0.08], [0.2, 0.0]], st, { t, top: 'flat' }), c = q(0, 0.08);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; f.raw(`<path d="M${f1(c[0] + Math.cos(a) * 0.04 * u)} ${f1(c[1] + Math.sin(a) * 0.04 * u * t)} L${f1(c[0] + Math.cos(a + 0.3) * 0.19 * u)} ${f1(c[1] + Math.sin(a + 0.3) * 0.19 * u * t)}" stroke="${INK}" stroke-width="${SO.w(2)}" opacity="0.6"/>`); }
  f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.035 * u)}" ry="${f1(0.035 * u * t)}" fill="#0c0a08" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  return A0([0, 0.1], [[-0.2, 0.08], [-0.1, 0.08 + 0.17 * t], [0, 0.08 + 0.2 * t], [0.1, 0.08 + 0.17 * t], [0.2, 0.08]], [[-0.2, 0.0], [0.2, 0.0]], [[0, -0.02]], [0.1, 0.06, 0.025, 0.015], st.lit, { fireW: 0.6, fireH: 0.4 }); } });

// ---- YOKE: an ox yoke of shaped oak, its two bows of bent ash, the ring at its middle
def('yoke', { size: 0.34, Yc: 0.15, look: 0, set: rot([-4, 6]), draw({ f, u, q, v }) {
  const oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }), ash = SO.mat('#b8a078', 'matte', { lit: '#e8d8b0' });
  for (const x of [-0.16, 0.16]) SO.tube(f, p => p, [q(x - 0.07, 0.24), q(x - 0.075, 0.1), q(x, 0.03), q(x + 0.075, 0.1), q(x + 0.07, 0.24)], SO.w(14), ash);
  SO.slab(f, [q(-0.3, 0.3), q(-0.2, 0.27), q(-0.1, 0.3), q(0.1, 0.3), q(0.2, 0.27), q(0.3, 0.3), q(0.3, 0.22), q(0.2, 0.2), q(0.1, 0.23), q(-0.1, 0.23), q(-0.2, 0.2), q(-0.3, 0.22)], [SO.w(12), SO.w(-8)], oak, { frontLum: 0.72, smooth: true });
  ring(f, q(0, 0.2), 0.03 * u, 0.035 * u, SO.w(7), IRON()); SO.rivet(f, q(0, 0.25), SO.w(5), IRON());
  return A0([0, 0.3], edgeLine(-0.3, 0.3, 0.3), [[-0.3, 0.22], [0.3, 0.22]], [[-0.16, 0.03], [0.16, 0.03]], [0.12, 0.26, 0.02, 0.02], '#a8845a', { fireW: 0.4, fireH: 0.4 }); } });

// ---- BRAMBLE: a cut bramble branch, its thorns, its leaves, its berries
def('bramble', { size: 0.4, Yc: 0.18, look: 0, set: rot([-20, 24]), draw({ f, u, q, C, v }) {
  const stem = [q(-0.2, 0.0), q(-0.1, 0.12), q(0.02, 0.2), q(0.16, 0.24), q(0.22, 0.36)]; f.raw(`<path d="${SO.sm(stem, false)}" stroke="${INK}" stroke-width="${SO.w(24)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(stem, false)}" stroke="#6a3a3a" stroke-width="${SO.w(16)}" fill="none" stroke-linecap="round"/>`);
  for (let k = 0; k < 16; k++) { const p = lerp(stem[Math.floor(k / 4)], stem[Math.floor(k / 4) + 1], (k % 4) / 4), sd = k % 2 ? 1 : -1; f.raw(`<path d="M${f1(p[0] - SO.w(6))} ${f1(p[1])} L${f1(p[0] + sd * SO.w(4))} ${f1(p[1] - sd * SO.w(12))} L${f1(p[0] + SO.w(6))} ${f1(p[1])} Z" fill="#c8a0a0" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  for (const [i, sd] of [[1, 1], [2, -1], [3, 1]]) { const p = stem[i]; for (let j = 0; j < 3; j++) { const a = sd * (0.6 + j * 0.5); f.raw(`<ellipse cx="${f1(p[0] + Math.cos(a) * SO.w(54))}" cy="${f1(p[1] - Math.sin(a) * SO.w(42) * sd)}" rx="${SO.w(38)}" ry="${SO.w(20)}" transform="rotate(${f1(-a * 57)} ${f1(p[0] + Math.cos(a) * SO.w(54))} ${f1(p[1] - Math.sin(a) * SO.w(42) * sd)})" fill="#3e6a34" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); } }
  for (const [x, y] of [[0.22, 0.38], [0.26, 0.35], [0.19, 0.34], [0.23, 0.32]]) { const c = q(x, y); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(20)}" fill="${v % 2 ? '#2a1428' : '#8a1a2a'}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><circle cx="${f1(c[0] - SO.w(7))}" cy="${f1(c[1] - SO.w(7))}" r="${SO.w(5)}" fill="#fff" opacity="0.7"/>`); }
  return A0([0.2, 0.36], [[-0.1, 0.12], [0.02, 0.2], [0.16, 0.24], [0.22, 0.36]], [[-0.1, 0.12], [0.1, 0.22]], [[-0.2, 0.0]], [0.02, 0.2, 0.01, 0.01], '#c8a0a0', { fireW: 0.4, fireH: 0.5 }); } });

// ---- SETTLE / CHAIR: a high-backed oak settle; a joined chair
const seat = (wide) => ({ f, u, q, v }) => { const oak = SO.mat(['#5a3e26', '#6a4a2e'][v % 2], 'matte', { lit: '#a8845a' }), W = wide ? 0.3 : 0.14;
  box(f, q, -W, W, 0.2, 0.6, oak, 0.62, [8, -6]); grain(f, q, -W, W, 0.2, 0.6, wide ? 6 : 3);
  if (!wide) f.raw(`<path d="${SO.pd([q(-0.08, 0.52), q(0.08, 0.52), q(0.08, 0.3), q(-0.08, 0.3)])}" fill="none" stroke="#2a1a0e" stroke-width="${SO.w(3)}"/>`);
  SO.slab(f, [q(-W - 0.02, 0.24), q(W + 0.02, 0.24), q(W + 0.02, 0.2), q(-W - 0.02, 0.2)], [SO.w(26), SO.w(-16)], oak, { frontLum: 0.8 });
  for (const x of [-W, W - 0.03]) box(f, q, x, x + 0.03, 0.0, 0.2, oak, 0.55, [6, -4]);
  if (wide) for (const x of [-W - 0.02, W - 0.01]) box(f, q, x, x + 0.03, 0.24, 0.4, oak, 0.6, [6, -4]);
  return A0([0, 0.6], edgeLine(-W, W, 0.6), [[-W - 0.02, 0.2], [W + 0.02, 0.2]], [[-W, 0.0], [W, 0.0]], [0.0, 0.4, 0.03, 0.04], '#a8845a', { fireW: 0.4, fireH: 0.3 }); };
def('settle', { size: 0.62, Yc: 0.3, look: 0.1, set: rot([-4, 4]), draw: seat(true) });
def('chair', { size: 0.62, Yc: 0.3, look: 0.1, set: rot([6]), draw: seat(false) });

// ---- UMBRELLA: a waxed-linen sunshade on its ribs and staff, half open
def('umbrella', { size: 0.5, Yc: 0.24, look: -0.1, set: rot([-16, 20]), draw({ f, u, q, v }) {
  const cl = ['#4a3a2a', '#5a2a2a'][v % 2];
  SO.tube(f, p => p, [q(0, 0.0), q(0, 0.46)], SO.w(9), SO.MAT.oak(), { straight: true }); SO.tube(f, p => p, [q(0, 0.0), q(0.03, -0.02), q(0.05, 0.0)], SO.w(9), SO.MAT.oak());
  const pts = [q(-0.24, 0.3), q(-0.16, 0.38), q(-0.08, 0.36), q(0, 0.47), q(0.08, 0.36), q(0.16, 0.38), q(0.24, 0.3), q(0.16, 0.33), q(0.08, 0.31), q(0, 0.32), q(-0.08, 0.31), q(-0.16, 0.33)];
  part(f, pts, cl, { shade: 0.45, hi: 0.15 });
  for (const x of [-0.24, -0.08, 0.08, 0.24]) f.raw(`<path d="M${q(0, 0.47).join(' ')} L${q(x, x === -0.24 || x === 0.24 ? 0.3 : 0.31).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (const x of [-0.12, 0.12]) SO.tube(f, p => p, [q(0, 0.2), q(x, 0.32)], SO.w(4), SO.MAT.darkIron(), { straight: true });
  return A0([0, 0.47], [[-0.24, 0.3], [-0.16, 0.38], [0, 0.47], [0.16, 0.38], [0.24, 0.3]], [[-0.24, 0.3], [0.24, 0.3]], [[-0.24, 0.29], [0.24, 0.29]], [0.08, 0.36, 0.02, 0.02], mix(cl, '#e8d8b8', 0.5)); } });

// ---- LANCET / FLEAM / RAZOR: a small blade folding into its horn or brass scales
const smallBlade = (kind) => ({ f, u, q, v }) => { const scale = [SO.mat('#6a5a4a', 'metal', { lit: '#c8b8a0' }), SO.MAT.brass()][v % 2], st = SO.mat('#7a7c7e', 'metal', { lit: '#e0e2e4' });
  SO.slab(f, [q(-0.02, 0.0), q(0.02, 0.0), q(0.022, 0.16), q(-0.018, 0.16)], [SO.w(4), SO.w(-3)], scale, { frontLum: 0.7 }); SO.rivet(f, q(0, 0.15), SO.w(3), SO.MAT.brass()); SO.rivet(f, q(0, 0.02), SO.w(3), SO.MAT.brass());
  const blade = kind === 'razor' ? [q(-0.005, 0.15), q(0.06, 0.18), q(0.16, 0.2), q(0.16, 0.24), q(0.0, 0.19)] : kind === 'fleam' ? [q(-0.005, 0.15), q(0.06, 0.16), q(0.08, 0.2), q(0.1, 0.16), q(0.06, 0.14), q(0.0, 0.14)] : [q(-0.01, 0.15), q(0.0, 0.26), q(0.006, 0.3), q(0.012, 0.26), q(0.016, 0.15)];
  SO.face(f, blade, st, { lum: 0.88 }); SO.line(f, blade.slice(1, 3), 1.6, '#ffffff', { op: 0.7, straight: true });
  return A0([0.0, 0.24], [[-0.02, 0.16], [0, 0.16], [0.02, 0.16]], [[-0.02, 0.0], [0.02, 0.0]], [[0.0, 0.0]], [0.0, 0.08, 0.008, 0.02], '#e0e2e4', { fireW: 0.3, fireH: 0.4 }); };
def('lancet', { size: 0.32, Yc: 0.15, look: 0, set: rot([-30, 36]), draw: smallBlade('lancet') });
def('fleam', { size: 0.26, Yc: 0.12, look: 0, set: rot([-24]), draw: smallBlade('fleam') });
def('razor', { size: 0.28, Yc: 0.12, look: 0, set: rot([20]), draw: smallBlade('razor') });

// ---- NOOSE: a hangman's noose: the coils of its knot, the loop below, the rope up out of the picture
def('noose', { size: 0.44, Yc: 0.2, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const hemp = SO.mat(['#a08a5a', '#7a6440'][v % 2], 'matte', { lit: '#d8c8a0' }), B = B3();
  B.ropeAt(f, [q(0, 0.3), q(0, 0.7)], SO.w(16), hemp); B.ropeAt(f, ellP(q(0, 0.1), 0.08 * u, 0.1 * u, 0, 30).concat([ellP(q(0, 0.1), 0.08 * u, 0.1 * u, 0, 30)[0]]), SO.w(16), hemp);
  for (let k = 0; k < 8; k++) { const y = 0.2 + k * 0.016; f.raw(`<ellipse cx="${q(0, y)[0]}" cy="${q(0, y)[1]}" rx="${f1(0.028 * u)}" ry="${SO.w(9)}" fill="${hemp.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(q(0, y)[0] - 0.02 * u)} ${f1(q(0, y)[1] - SO.w(3))} q${f1(0.02 * u)} ${SO.w(-3)} ${f1(0.04 * u)} 0" stroke="${hemp.lit}" stroke-width="${SO.w(2)}" fill="none"/>`); }
  return A0([0, 0.34], [[-0.03, 0.33], [0, 0.34], [0.03, 0.33]], [[-0.08, 0.1], [0.08, 0.1]], [[0, 0.0]], [0.0, 0.25, 0.01, 0.02], '#d8c8a0', { fireW: 0.3, fireH: 0.3 }); } });

// ---- FIRESTEEL / FLINT / MATCH: a C-shaped striker and a flint, sparks thrown; a coil of slow match smouldering
def('firesteel', { size: 0.22, Yc: 0.09, look: 0, set: rot([-10, 14]), draw({ f, u, q, v }) {
  SO.tube(f, p => p, [q(-0.1, 0.1), q(-0.12, 0.06), q(-0.08, 0.03), q(0.08, 0.03), q(0.12, 0.06), q(0.1, 0.1)], SO.w(14), SO.MAT.darkIron());
  part(f, [q(0.02, 0.18), q(0.09, 0.2), q(0.12, 0.15), q(0.08, 0.11), q(0.03, 0.12)], '#8a8a7a', { shade: 0.45, hi: 0.2 });
  return A0([0.06, 0.13], [[-0.1, 0.1], [-0.05, 0.035], [0, 0.03], [0.05, 0.035], [0.1, 0.1]], [[-0.08, 0.03], [0.08, 0.03]], [[0, 0.02]], [0.07, 0.16, 0.01, 0.01], '#c8c8c0', { fireW: 0.5, fireH: 0.6 }); },
  after(C, A, course) { C.layer('fx'); const b = C.rotPt(C.P(0.05, 0.11, C.Z)); for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + C.r() * 0.6), d = 20 + C.r() * 50; C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} l${f1(Math.cos(a) * d)} ${f1(Math.sin(a) * d)}" stroke="#fff0b0" stroke-width="2" stroke-linecap="round"/>`); } } });
def('flint', { size: 0.16, Yc: 0.07, look: 0.1, draw({ f, u, q }) { part(f, [q(-0.06, 0.02), q(0.0, 0.12), q(0.07, 0.1), q(0.08, 0.03), q(0.02, -0.01)], '#5a5a54', { shade: 0.45, hi: 0.2 }); for (let k = 0; k < 3; k++) f.raw(`<path d="M${q(0.06 - k * 0.012, 0.03 + k * 0.01).join(' ')} Q${q(0.02, 0.06).join(' ')} ${q(0.03 - k * 0.01, 0.1).join(' ')}" stroke="#c8c8c0" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/>`); return A0([0, 0.12], [[-0.06, 0.02], [-0.03, 0.07], [0, 0.12], [0.04, 0.11], [0.07, 0.1]], [[-0.04, 0.0], [0.06, 0.0]], [[0.02, -0.01]], [0.02, 0.05, 0.012, 0.012], '#c8c8c0', { fireW: 0.7, fireH: 0.8 }); } });
def('match', { size: 0.26, Yc: 0.1, look: 0.2, draw({ f, u, q }) { const B = B3(), hemp = SO.mat('#8a7448', 'matte', { lit: '#c0a878' }); for (let k = 0; k < 3; k++) B.ropeAt(f, ellP(q(0, 0.06), (0.1 - k * 0.025) * u, (0.04 - k * 0.01) * u, 0, 30).concat([ellP(q(0, 0.06), (0.1 - k * 0.025) * u, (0.04 - k * 0.01) * u, 0, 30)[0]]), SO.w(9), hemp); B.ropeAt(f, [q(0.1, 0.06), q(0.14, 0.12), q(0.12, 0.2)], SO.w(9), hemp); const e = q(0.12, 0.2); f.raw(`<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${SO.w(6)}" fill="#ff8a2c" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${SO.w(3)}" fill="#fff0b0"/>`); return A0([0.12, 0.21], [[-0.1, 0.06], [-0.05, 0.09], [0, 0.1], [0.05, 0.09], [0.1, 0.06]], [[-0.1, 0.04], [0.1, 0.04]], [[0, 0.02]], [0.0, 0.06, 0.01, 0.006], '#c0a878', { fireW: 0.3, fireH: 0.5 }); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const b = C.rotPt(C.P(0.12, 0.21, C.Z)); C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} c-10 -18 12 -30 0 -50 s10 -26 -4 -46" stroke="#8a8680" stroke-width="4" fill="none" opacity="0.55" stroke-linecap="round"/>`); } } });

// ---- REED PEN: a cut reed, its slit nib inked
def('reedpen', { size: 0.34, Yc: 0.16, look: 0, set: rot([36, -30]), draw({ f, u, q, v }) {
  const reed = SO.mat('#b8a070', 'matte', { lit: '#e8d8b0' }); SO.tube(f, p => p, [q(0, 0.03), q(0, 0.34)], SO.w(14), reed, { straight: true });
  for (const y of [0.12, 0.24]) f.raw(`<ellipse cx="${q(0, y)[0]}" cy="${q(0, y)[1]}" rx="${SO.w(8)}" ry="${SO.w(3)}" fill="${reed.sh}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`);
  f.raw(`<path d="${SO.pd([q(-0.007, 0.03), q(0, -0.005), q(0.007, 0.03)])}" fill="${reed.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/><path d="M${q(0, 0.0).join(' ')} L${q(0, 0.05).join(' ')}" stroke="${['#120c08', '#8a1a12'][v % 2]}" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`);
  return A0([0, 0.34], [[-0.007, 0.1], [-0.007, 0.2], [-0.007, 0.3]], [[-0.007, 0.15], [0.007, 0.15]], [[0, -0.005]], [0.0, 0.18, 0.004, 0.02], '#e8d8b0', { fireW: 0.2, fireH: 0.3 }); } });

// ---- DIVIDERS: a pair of brass dividers, open, their steel points
def('dividers', { size: 0.34, Yc: 0.16, look: 0, set: rot([-8, 12]), draw({ f, u, q, v }) {
  const br = BRASS(), st = SO.mat('#7a7c7e', 'metal', { lit: '#e0e2e4' }), sp = 0.06 + (v % 2) * 0.04;
  for (const sx of [-1, 1]) { SO.face(f, [q(sx * 0.008, 0.3), q(sx * 0.02, 0.29), q(sx * sp + sx * 0.008, 0.06), q(sx * sp - sx * 0.004, 0.06)], br, { lum: sx < 0 ? 0.85 : 0.55 }); SO.face(f, [q(sx * sp - sx * 0.004, 0.06), q(sx * sp + sx * 0.008, 0.06), q(sx * sp * 1.1, 0.0)], st, { lum: 0.8 }); }
  turned(f, q, u, [[0.02, 0.33], [0.028, 0.31], [0.022, 0.28]], br, { t: 0.6, top: 'flat' }); SO.rivet(f, q(0, 0.3), SO.w(5), br);
  return A0([0, 0.33], [[-0.03, 0.3], [0, 0.33], [0.03, 0.3]], [[-sp, 0.06], [sp, 0.06]], [[-sp, 0.0], [sp, 0.0]], [-sp * 0.5, 0.18, 0.006, 0.02], '#ffe8a0', { fireW: 0.3, fireH: 0.4 }); } });

// ---- LECTERN: an oak lectern, its sloped desk, a book open on it
def('lectern', { size: 0.62, Yc: 0.3, look: 0.15, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), pm = SO.mat('#e0d2ae', 'matte', { lit: '#f8f0d8' });
  box(f, q, -0.03, 0.03, 0.04, 0.42, oak, 0.6, [6, -4]); SO.slab(f, [q(-0.14, 0.04), q(0.14, 0.04), q(0.14, 0.0), q(-0.14, 0.0)], [SO.w(16), SO.w(-10)], oak, { frontLum: 0.7 });
  SO.slab(f, [q(-0.2, 0.46), q(0.2, 0.46), q(0.22, 0.4), q(-0.22, 0.4)], [SO.w(14), SO.w(-14)], oak, { frontLum: 0.75 });
  for (const sx of [-1, 1]) f.raw(`<path d="${SO.sm([q(0, 0.465), q(sx * 0.08, 0.5), q(sx * 0.18, 0.49), q(sx * 0.19, 0.465)])}" fill="${pm.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) f.raw(`<path d="M${q(sx * 0.03, 0.478 - k * 0.003 + 0.015).join(' ')} L${q(sx * 0.16, 0.476 - k * 0.003 + 0.01).join(' ')}" stroke="#2a1e14" stroke-width="${SO.w(1.4)}" opacity="0.7"/>`);
  return A0([0, 0.5], [[-0.2, 0.46], [-0.1, 0.49], [0, 0.5], [0.1, 0.49], [0.2, 0.46]], [[-0.22, 0.4], [0.22, 0.4]], [[-0.14, 0.0], [0.14, 0.0]], [0.0, 0.25, 0.02, 0.04], '#a8845a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- ASTROLABE / ARMILLARY: a brass astrolabe, its plate, the pierced rete, the rule; an armillary sphere of rings
def('astrolabe', { size: 0.36, Yc: 0.17, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const br = BRASS(), c = q(0, 0.15), R = 0.13 * u;
  SO.tube(f, p => p, [q(0, 0.3), q(0, 0.6)], SO.w(5), SO.MAT.darkIron(), { straight: true }); ring(f, q(0, 0.3), 0.02 * u, 0.02 * u, SO.w(6), br);
  SO.slab(f, ellP(c, R, R, 0, 60), [SO.w(8), SO.w(-4)], br, { frontLum: 0.78, smooth: true }); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.86)}" fill="${br.sh}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; f.raw(`<path d="M${f1(c[0] + Math.cos(a) * R * 0.86)} ${f1(c[1] + Math.sin(a) * R * 0.86)} L${f1(c[0] + Math.cos(a) * R * 0.97)} ${f1(c[1] + Math.sin(a) * R * 0.97)}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
  ring(f, [c[0] + R * 0.15, c[1] - R * 0.1], R * 0.55, R * 0.55, SO.w(5), br); ring(f, c, R * 0.3, R * 0.3, SO.w(4), br);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3; f.raw(`<path d="M${f1(c[0])} ${f1(c[1])} q${f1(Math.cos(a + 0.5) * R * 0.4)} ${f1(Math.sin(a + 0.5) * R * 0.4)} ${f1(Math.cos(a) * R * 0.7)} ${f1(Math.sin(a) * R * 0.7)}" stroke="${br.lit}" stroke-width="${SO.w(3)}" fill="none"/>`); }
  SO.tube(f, p => p, [[c[0] - R * 0.9, c[1] + R * 0.3], [c[0] + R * 0.9, c[1] - R * 0.3]], SO.w(7), br, { straight: true }); SO.rivet(f, c, SO.w(5), br);
  return A0([0, 0.28], [[-0.13, 0.15], [-0.09, 0.24], [0, 0.28], [0.09, 0.24], [0.13, 0.15]], [[-0.1, 0.05], [0.1, 0.05]], [[0, 0.02]], [0.06, 0.12, 0.02, 0.02], '#ffe8a0'); } });
def('armillary', { size: 0.4, Yc: 0.18, look: 0.1, draw({ f, u, q, v }) {
  const br = BRASS(), c = q(0, 0.22), R = 0.12 * u; turned(f, q, u, [[0.012, 0.1], [0.02, 0.05], [0.06, 0.0]], br, { t: 0.3, top: 'flat' });
  for (const [rx, ry, a] of [[R, R, 0], [R, R * 0.35, 0], [R * 0.35, R, 0], [R, R * 0.35, 0.4]]) SO.tube(f, p => p, ellP(c, rx, ry, a, 40).concat([ellP(c, rx, ry, a, 40)[0]]), SO.w(6), br);
  f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.18)}" fill="#4a6a9a" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); SO.tube(f, p => p, [[c[0] - R * 0.3, c[1] + R * 1.2], [c[0] + R * 0.3, c[1] - R * 1.2]], SO.w(4), br, { straight: true });
  return A0([0, 0.34], [[-0.12, 0.22], [-0.085, 0.3], [0, 0.34], [0.085, 0.3], [0.12, 0.22]], [[-0.1, 0.16], [0.1, 0.16]], [[0, 0.0]], [0.0, 0.22, 0.012, 0.012], '#ffe8a0'); } });

// ---- SCREW PRESS: a wooden screw press: two posts, the beam, the great screw and its bar, the platen
def('screwpress', { size: 0.6, Yc: 0.28, look: 0.1, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' });
  for (const x of [-0.2, 0.17]) box(f, q, x, x + 0.04, 0.0, 0.56, oak, 0.6, [8, -6]); box(f, q, -0.24, 0.25, 0.48, 0.56, oak, 0.75, [10, -8]); box(f, q, -0.24, 0.25, 0.0, 0.08, oak, 0.7, [10, -8]);
  SO.tube(f, p => p, [q(0, 0.48), q(0, 0.2)], SO.w(30), oak, { straight: true }); for (let k = 0; k < 10; k++) { const y = 0.46 - k * 0.026; f.raw(`<path d="M${q(-0.03, y).join(' ')} L${q(0.03, y - 0.014).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); }
  SO.tube(f, p => p, [q(-0.14, 0.3), q(0.14, 0.32)], SO.w(10), oak, { straight: true }); box(f, q, -0.14, 0.15, 0.16, 0.2, oak, 0.8, [10, -6]);
  f.raw(`<path d="${SO.pd([q(-0.12, 0.08), q(0.12, 0.08), q(0.12, 0.13), q(-0.12, 0.13)])}" fill="#d8c8a0" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  return A0([0, 0.56], edgeLine(-0.24, 0.25, 0.56), [[-0.24, 0.48], [0.25, 0.48]], [[-0.2, 0.0], [0.2, 0.0]], [0.0, 0.36, 0.015, 0.03], '#a8845a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- SIX RING: six iron rings strung on a cord, each a different metal
def('sixring', { size: 0.4, Yc: 0.18, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const mats = [SO.MAT.darkIron(), BRASS(), SO.MAT.bronze(), SO.MAT.pewter(), SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }), SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' })];
  cordLine(f, [q(-0.18, 0.6), q(-0.15, 0.24), q(0, 0.12), q(0.15, 0.24), q(0.18, 0.6)], SO.w(4), '#8a6a3a');
  for (let k = 0; k < 6; k++) { const tt = k / 5, x = -0.14 + tt * 0.28, y = 0.12 + Math.pow(Math.abs(tt - 0.5) * 2, 2) * 0.11; ring(f, q(x, y - 0.03), 0.026 * u, 0.034 * u, SO.w(7), mats[(k + v) % 6]); }
  return A0([0, 0.25], [[-0.15, 0.24], [-0.08, 0.16], [0, 0.12], [0.08, 0.16], [0.15, 0.24]], [[-0.14, 0.18], [0.14, 0.18]], [[0, 0.06]], [0.0, 0.09, 0.008, 0.008], '#c8a060'); } });

// ---- COG / MAINSPRING / PENDULUM: a brass gear wheel and its pinion; a coiled mainspring; a pendulum bob on its rod
def('cog', { size: 0.34, Yc: 0.16, look: 0, set: rot([-10, 14]), draw({ f, u, q, v }) {
  const br = BRASS(), c = q(0, 0.16), R = 0.13 * u, n = 24, pts = [];
  for (let k = 0; k < n * 4; k++) { const a = k / (n * 4) * Math.PI * 2, tooth = Math.floor(k / 2) % 2 ? 1 : 0.88; pts.push([c[0] + Math.cos(a) * R * tooth, c[1] + Math.sin(a) * R * tooth]); }
  SO.slab(f, pts, [SO.w(7), SO.w(-4)], br, { frontLum: 0.8 });
  for (let k = 0; k < 5; k++) { const a0 = k / 5 * Math.PI * 2 + 0.4 + 0.16, a1 = a0 + Math.PI * 2 / 5 - 0.32, arc = (rr, aa, bb) => Array.from({ length: 9 }, (_, i) => { const a = aa + (bb - aa) * i / 8; return [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]; }); f.raw(`<path d="${SO.pd([...arc(R * 0.7, a0, a1), ...arc(R * 0.26, a1 - 0.12, a0 + 0.12)])}" fill="#0c0806" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`); }
  f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.7)}" fill="none" stroke="${br.lit}" stroke-width="${SO.w(1.6)}" opacity="0.5"/>`);
  f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.12)}" fill="#0c0806" stroke="${br.lit}" stroke-width="${SO.w(3)}"/>`);
  return A0([0, 0.29], [[-0.13, 0.16], [-0.09, 0.25], [0, 0.29], [0.09, 0.25], [0.13, 0.16]], [[-0.1, 0.07], [0.1, 0.07]], [[0, 0.03]], [0.05, 0.12, 0.02, 0.02], '#ffe8a0'); } });
def('mainspring', { size: 0.26, Yc: 0.12, look: 0, set: rot([0]), draw({ f, u, q }) { const st = SO.mat('#3a4a6a', 'metal', { lit: '#9ab0d0' }), c = q(0, 0.12), pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * Math.PI * 2 * 5.5, rr = (0.015 + k / 160 * 0.1) * u; pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(9)}" fill="none"/><path d="${SO.sm(pts, false)}" stroke="${st.mid}" stroke-width="${SO.w(5)}" fill="none"/><path d="${SO.sm(pts, false)}" stroke="${st.lit}" stroke-width="${SO.w(1.6)}" fill="none" transform="translate(${SO.w(-1)},${SO.w(-1)})"/>`); return A0([0, 0.23], [[-0.11, 0.12], [-0.08, 0.2], [0, 0.23], [0.08, 0.2], [0.11, 0.12]], [[-0.09, 0.05], [0.09, 0.05]], [[0, 0.01]], [0.0, 0.12, 0.012, 0.012], '#9ab0d0'); } });
def('pendulum', { size: 0.5, Yc: 0.24, look: 0, set: { rot: 14, hang: true }, draw({ f, u, q }) { const br = BRASS(); SO.tube(f, p => p, [q(0, 0.1), q(0, 0.7)], SO.w(7), SO.MAT.darkIron(), { straight: true }); turned(f, q, u, [[0.02, 0.14], [0.07, 0.11], [0.08, 0.08], [0.07, 0.05], [0.02, 0.02]], br, { t: 0.0001 }); f.raw(`<path d="M${q(-0.05, 0.11).join(' ')} Q${q(-0.07, 0.08).join(' ')} ${q(-0.05, 0.05).join(' ')}" stroke="#fff0b0" stroke-width="${SO.w(4)}" fill="none"/>`); return A0([0, 0.15], [[-0.07, 0.11], [0, 0.14], [0.07, 0.11]], [[-0.07, 0.05], [0.07, 0.05]], [[0, 0.02]], [0.02, 0.08, 0.02, 0.02], '#ffe8a0', { fireW: 0.3, fireH: 0.4 }); } });

// ---- CHEVAL MIRROR / MIRROR HALL: a tall glass swung in its standing frame
const cheval = ({ f, u, q, v }) => { const fr = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }), gl = [q(-0.12, 0.62), q(0.12, 0.62), q(0.12, 0.12), q(-0.12, 0.12)];
  for (const x of [-0.17, 0.15]) box(f, q, x, x + 0.025, 0.0, 0.5, fr, 0.6, [6, -4]); SO.slab(f, [q(-0.14, 0.64), q(0.14, 0.64), q(0.14, 0.1), q(-0.14, 0.1)], [SO.w(8), SO.w(-6)], fr, { frontLum: 0.72 });
  const clip = SO.clipTo(f, SO.pd(gl)); f.raw(`<g ${clip}><path d="${SO.pd(gl)}" fill="#4e5560"/><path d="${SO.pd([q(-0.12, 0.25), q(0.12, 0.28), q(0.12, 0.12), q(-0.12, 0.12)])}" fill="#2e2a28"/><path d="${SO.pd([q(-0.1, 0.4), q(-0.02, 0.62), q(0.03, 0.62), q(-0.06, 0.38)])}" fill="#e8ecea" opacity="0.35"/></g><path d="${SO.pd(gl)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (const x of [-0.17, 0.15]) box(f, q, x - 0.04, x + 0.065, 0.0, 0.02, fr, 0.7, [10, -6]); for (const x of [-0.15, 0.155]) SO.rivet(f, q(x, 0.4), SO.w(5), BRASS());
  return A0([0, 0.64], edgeLine(-0.14, 0.14, 0.64), [[-0.14, 0.1], [0.14, 0.1]], [[-0.17, 0.0], [0.17, 0.0]], [0.03, 0.4, 0.04, 0.05], '#9ab0b0', { fireW: 0.4, fireH: 0.3 }); };
def('chevalmirror', { size: 0.66, Yc: 0.32, look: 0, set: rot([-4, 4]), draw: cheval });
def('mirrorhall', { size: 0.66, Yc: 0.32, look: 0, set: rot([3]), draw: cheval });

// ---- HAG STONE: a flint pebble with a hole worn through it, hung on a cord
def('hagstone', { size: 0.34, Yc: 0.14, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  cordLine(f, [q(-0.01, 0.12), q(0, 0.6)], SO.w(4), '#8a6a3a');
  const st = ['#6a6a62', '#8a8070'][v % 2], pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, m = 1 + 0.12 * Math.sin(a * 3 + v) + 0.06 * Math.sin(a * 5); return q(Math.cos(a) * 0.08 * m, 0.08 + Math.sin(a) * 0.065 * m); });
  part(f, pts, st, { shade: 0.45, hi: 0.18 });
  const h = ellP(q(-0.01, 0.1), 0.018 * u, 0.022 * u, 0.3, 16); f.raw(`<path d="${SO.sm(h)}" fill="#0a0806" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="${SO.sm(h.slice(8, 14), false)}" stroke="${mix(st, '#fff', 0.4)}" stroke-width="${SO.w(2)}" fill="none"/>`);
  cordLine(f, [q(-0.01, 0.12), q(-0.03, 0.1), q(-0.01, 0.08)], SO.w(4), '#8a6a3a');
  return A0([0, 0.14], [[-0.08, 0.08], [-0.05, 0.13], [0, 0.145], [0.05, 0.13], [0.08, 0.08]], [[-0.06, 0.03], [0.06, 0.03]], [[0, 0.015]], [0.035, 0.06, 0.012, 0.012], mix(st, '#fff', 0.3), { fireW: 0.5, fireH: 0.6 }); } });

// ---- FIRE COVER: a curfew: a brass hood put over the night's embers, its handle, the coals' glow at its foot
def('firecover', { size: 0.34, Yc: 0.15, look: 0.1, set: rot([-4, 6]), draw({ f, u, q, v }) {
  const br = [BRASS(), SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' })][v % 2];
  const b = turned(f, q, u, [[0.004, 0.3], [0.05, 0.27], [0.12, 0.18], [0.16, 0.06], [0.17, 0.0]], br, { t: 0.0001 });
  for (let k = 0; k < 3; k++) SO.line(f, b.ring(0.08 + k * 0.06, 0.001, 15).slice(1, 14), 1.6, INK, { op: 0.5 });
  SO.tube(f, p => p, [q(-0.04, 0.28), q(-0.02, 0.34), q(0.02, 0.34), q(0.04, 0.28)], SO.w(10), br);
  for (let k = -4; k <= 4; k++) { const p = b.at(k / 5, 0.12); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(4)}" fill="${INK}"/>`); }
  return A0([0, 0.34], [[-0.12, 0.18], [-0.05, 0.27], [0, 0.3], [0.05, 0.27], [0.12, 0.18]], [[-0.17, 0.0], [0.17, 0.0]], [[0, 0.0]], [0.05, 0.12, 0.025, 0.025], br.lit); } });

// ---- MASK: a plain mask of leather, its eyeholes and ties: a mask, not a face
def('mask', { size: 0.3, Yc: 0.14, look: 0, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const col = ['#2a2420', '#e8e0c8'][v % 2], out = [q(-0.12, 0.2), q(-0.06, 0.25), q(0.06, 0.25), q(0.12, 0.2), q(0.11, 0.1), q(0.05, 0.03), q(0.0, 0.02), q(-0.05, 0.03), q(-0.11, 0.1)];
  part(f, out, col, { shade: 0.45, hi: 0.15 });
  for (const sx of [-1, 1]) f.raw(`<path d="${SO.sm([q(sx * 0.03, 0.16), q(sx * 0.06, 0.18), q(sx * 0.09, 0.16), q(sx * 0.06, 0.145)])}" fill="#0a0806" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (const sx of [-1, 1]) cordLine(f, [q(sx * 0.12, 0.18), q(sx * 0.17, 0.16), q(sx * 0.18, 0.08)], SO.w(3), '#8a6a3a');
  f.stitches([q(-0.11, 0.1), q(-0.05, 0.035), q(0, 0.025), q(0.05, 0.035), q(0.11, 0.1)], mix(col, '#a08060', 0.5), 1.2);
  return A0([0, 0.25], [[-0.12, 0.2], [-0.06, 0.25], [0, 0.255], [0.06, 0.25], [0.12, 0.2]], [[-0.11, 0.1], [0.11, 0.1]], [[0, 0.02]], [0.0, 0.08, 0.02, 0.02], mix(col, '#e8d8b8', 0.5)); } });

const BODY = () => require('./fa_body');
// a long bone: the shaft and the knuckled ends (two lobes at one end, a ball at the other), in metres
const longBone = (f, q, u, a, b, wd, bone) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = Math.hypot(dx, dy), ux = dx / L2, uy = dy / L2, nx = -uy, ny = ux, P = (t, s2) => q(a[0] + ux * t + nx * s2, a[1] + uy * t + ny * s2), w2 = wd / 2;
  const pts = [P(0, -w2 * 1.5), P(-wd * 0.5, -w2 * 1.3), P(-wd * 0.55, 0), P(-wd * 0.5, w2 * 1.4), P(0, w2 * 1.7), P(wd * 1.2, w2 * 0.6), P(L2 * 0.5, w2 * 0.5), P(L2 - wd * 1.2, w2 * 0.6), P(L2 - wd * 0.2, w2 * 1.5), P(L2 + wd * 0.45, w2 * 1.0), P(L2 + wd * 0.35, w2 * 0.05), P(L2 + wd * 0.5, -w2 * 0.9), P(L2 - wd * 0.1, -w2 * 1.6), P(L2 - wd * 1.2, -w2 * 0.6), P(L2 * 0.5, -w2 * 0.5), P(wd * 1.2, -w2 * 0.6)];
  BODY().boneShape(f, pts, { bone, ink: 2.4 }); f.raw(`<path d="M${P(L2 + wd * 0.1, w2 * 0.1).join(' ')} L${P(L2 + wd * 0.42, w2 * 0.05).join(' ')}" stroke="#1a120c" stroke-width="${f1(wd * 0.08 * u)}"/>`); };

// ---- BIRD SKULL: a crow's skull side on: the round braincase, the great socket with its ring of little bones, the long beak and its nostril, the lower bill parted from it
def('birdskull', { size: 0.24, Yc: 0.08, look: 0, set: rot([-12, 16]), draw({ f, u, q, v }) {
  const bone = ['#ddd2b4', '#cfc29e'][v % 2], W = m => f1(m * u);
  BODY().boneShape(f, [q(-0.01, 0.06), q(0.06, 0.062), q(0.12, 0.062), q(0.19, 0.056), q(0.2, 0.052), q(0.12, 0.05), q(0.05, 0.048), q(0.0, 0.045)], { bone, ink: 2.4 });
  BODY().boneShape(f, [q(-0.1, 0.1), q(-0.095, 0.135), q(-0.07, 0.158), q(-0.03, 0.165), q(0.01, 0.155), q(0.04, 0.135), q(0.1, 0.112), q(0.16, 0.09), q(0.205, 0.068), q(0.2, 0.064), q(0.13, 0.072), q(0.06, 0.078), q(0.03, 0.074), q(0.0, 0.07), q(-0.04, 0.062), q(-0.08, 0.07)], { bone, ink: 2.6 });
  const c = q(-0.005, 0.11); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${W(0.032)}" ry="${W(0.03)}" fill="#120a06" stroke="#1a120c" stroke-width="${W(0.002)}"/>`);
  for (let k = 0; k < 14; k++) { const a0 = k / 14 * Math.PI * 2, a1 = a0 + Math.PI * 2 / 14 * 0.8, r0 = 0.014 * u, r1 = 0.022 * u, p = (a, r) => `${f1(c[0] + Math.cos(a) * r)} ${f1(c[1] + Math.sin(a) * r * 0.95)}`; f.raw(`<path d="M${p(a0, r0)} L${p(a0, r1)} L${p(a1, r1)} L${p(a1, r0)} Z" fill="${k < 7 ? '#b8aa88' : '#e8dec4'}" stroke="#1a120c" stroke-width="${W(0.0008)}"/>`); }
  f.raw(`<ellipse cx="${q(0.07, 0.103)[0]}" cy="${q(0.07, 0.103)[1]}" rx="${W(0.014)}" ry="${W(0.005)}" transform="rotate(14 ${q(0.07, 0.103).join(' ')})" fill="#120a06"/>`);
  f.raw(`<path d="M${q(0.04, 0.12).join(' ')} Q${q(0.12, 0.098).join(' ')} ${q(0.195, 0.07).join(' ')}" stroke="#7a6a4a" stroke-width="${W(0.0016)}" fill="none"/><path d="M${q(-0.04, 0.072).join(' ')} L${q(0.04, 0.078).join(' ')}" stroke="#1a120c" stroke-width="${W(0.004)}" opacity="0.7"/>`);
  f.raw(`<path d="M${q(-0.09, 0.14).join(' ')} Q${q(-0.06, 0.162).join(' ')} ${q(-0.02, 0.16).join(' ')}" stroke="#fffaf0" stroke-width="${W(0.005)}" fill="none" opacity="0.6"/><path d="M${q(-0.085, 0.09).join(' ')} Q${q(-0.06, 0.085).join(' ')} ${q(-0.04, 0.09).join(' ')}" stroke="#1a120c" stroke-width="${W(0.0015)}" fill="none"/>`);
  f.raw(`<ellipse cx="${q(-0.075, 0.085)[0]}" cy="${q(-0.075, 0.085)[1]}" rx="${W(0.006)}" ry="${W(0.005)}" fill="#120a06"/>`);
  return A0([-0.03, 0.165], [[-0.095, 0.135], [-0.06, 0.16], [-0.02, 0.164], [0.04, 0.135], [0.12, 0.105]], [[-0.04, 0.05], [0.12, 0.05]], [[0.2, 0.05]], [-0.06, 0.13, 0.008, 0.008], '#e8dec4', { fireW: 0.6, fireH: 0.7 }); } });

// ---- RAM SKULL: from the front: the heavy horns curling back and down, the long face tapering to the muzzle, the sockets set out at the sides, the nasal bones down the middle, the nostrils at the foot
def('ramskull', { size: 0.36, Yc: 0.15, look: 0, draw({ f, u, q }) {
  const bone = '#d4c8a4', horn = SO.mat('#7a6a4e', 'matte', { lit: '#c0b088' }), W = m => f1(m * u);
  for (const sx of [-1, 1]) { const pts = Array.from({ length: 26 }, (_, i) => { const a = -0.3 + i / 25 * Math.PI * 1.8, rr = 0.12 - i * 0.0034; return q(sx * (0.13 + Math.sin(a) * rr * 0.9), 0.18 + Math.cos(a) * rr); }); pts.unshift(q(sx * 0.05, 0.27));
    SO.tube(f, p => p, pts, f1(0.05 * u), horn); for (let k = 2; k < 24; k += 1) { const a = pts[k], b = pts[k + 1], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1; f.raw(`<path d="M${f1(a[0] - nx / n * 0.022 * u)} ${f1(a[1] - ny / n * 0.022 * u)} Q${f1(a[0] + (b[0] - a[0]) * 0.8)} ${f1(a[1] + (b[1] - a[1]) * 0.8)} ${f1(a[0] + nx / n * 0.022 * u)} ${f1(a[1] + ny / n * 0.022 * u)}" stroke="#3a2e1e" stroke-width="${W(0.0016)}" fill="none" opacity="0.7"/>`); } }
  const face = [q(-0.075, 0.27), q(-0.03, 0.29), q(0.03, 0.29), q(0.075, 0.27), q(0.1, 0.235), q(0.1, 0.19), q(0.075, 0.16), q(0.05, 0.11), q(0.035, 0.05), q(0.028, 0.005), q(0.012, -0.005), q(-0.012, -0.005), q(-0.028, 0.005), q(-0.035, 0.05), q(-0.05, 0.11), q(-0.075, 0.16), q(-0.1, 0.19), q(-0.1, 0.235)];
  BODY().boneShape(f, face, { bone, ink: 3 });
  for (const sx of [-1, 1]) { const c = q(sx * 0.078, 0.205); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${W(0.022)}" ry="${W(0.026)}" fill="#120a06" stroke="#1a120c" stroke-width="${W(0.003)}"/><path d="M${f1(c[0] - sx * 0.02 * u)} ${f1(c[1] + 0.018 * u)} Q${f1(c[0])} ${f1(c[1] + 0.03 * u)} ${f1(c[0] + sx * 0.022 * u)} ${f1(c[1] + 0.012 * u)}" stroke="#fffaf0" stroke-width="${W(0.004)}" fill="none" opacity="0.6"/>`);
    f.raw(`<path d="M${q(sx * 0.004, 0.2).join(' ')} Q${q(sx * 0.02, 0.12).join(' ')} ${q(sx * 0.012, 0.05).join(' ')}" stroke="#7a6a4a" stroke-width="${W(0.002)}" fill="none"/>`);
    f.raw(`<path d="${SO.sm([q(sx * 0.03, 0.085), q(sx * 0.036, 0.05), q(sx * 0.026, 0.015), q(sx * 0.016, 0.04), q(sx * 0.02, 0.075)])}" fill="#120a06"/>`);
    f.raw(`<circle cx="${q(sx * 0.035, 0.235)[0]}" cy="${q(sx * 0.035, 0.235)[1]}" r="${W(0.004)}" fill="#120a06"/>`); }
  f.raw(`<path d="M${q(0, 0.27).join(' ')} L${q(0, 0.03).join(' ')}" stroke="#5a4a30" stroke-width="${W(0.002)}" opacity="0.8"/><path d="M${q(-0.06, 0.28).join(' ')} Q${q(0, 0.3).join(' ')} ${q(0.06, 0.28).join(' ')}" stroke="#fffaf0" stroke-width="${W(0.006)}" fill="none" opacity="0.5"/>`);
  return A0([0, 0.29], [[-0.075, 0.27], [-0.03, 0.29], [0, 0.29], [0.03, 0.29], [0.075, 0.27]], [[-0.05, 0.11], [0.05, 0.11]], [[0, -0.005]], [0.0, 0.15, 0.012, 0.016], bone); } });

// ---- BONE PILE: a heap of bones: long bones with their knuckled ends, a few ribs, and a skull (its jaw lost) set on top
def('bonepile', { size: 0.3, Yc: 0.1, look: 0.2, draw({ f, u, q, C, v }) {
  const bone = ['#d4c8a4', '#c8b890'][v % 2];
  for (const [a, b] of [[[-0.15, 0.02], [0.1, 0.05]], [[-0.05, 0.0], [0.17, -0.01]], [[-0.17, 0.07], [0.05, 0.11]], [[0.02, 0.08], [0.18, 0.05]]]) longBone(f, q, u, a, b, 0.022, bone);
  for (let k = 0; k < 3; k++) { const pts = [q(-0.12 + k * 0.03, 0.06), q(-0.09 + k * 0.03, 0.1), q(-0.05 + k * 0.03, 0.11), q(-0.02 + k * 0.03, 0.09)]; f.raw(`<path d="${SO.sm(pts, false)}" stroke="#1a120c" stroke-width="${f1(0.011 * u)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="${bone}" stroke-width="${f1(0.007 * u)}" fill="none" stroke-linecap="round"/>`); }
  const K = BODY().skullAt(f, q, u, { x: 0.03, y: 0.075, s: 0.6, bone, jaw: 'none', missing: [3, 10], seed: 31 + v });
  return A0(K.crown, K.edge, [[-0.15, 0.0], [0.17, 0.0]], [[0, 0.0]], [K.temple[0], K.temple[1], 0.01, 0.01], '#f4ecd8', { fireW: 0.6, fireH: 0.5 }); } });

// ---- RAVEN / MAGPIE / SWALLOW: a bird perched, its folded wings, its tail
const bird = (kind) => ({ f, u, q, v }) => { const col = { raven: '#1a1a20', magpie: '#1a1a20', swallow: '#2a2a4a' }[kind], white = kind === 'magpie', lit = kind === 'swallow' ? '#4a5a8a' : '#3a3a4a';
  SO.tube(f, p => p, [q(-0.14, 0.0), q(0.14, 0.01)], SO.w(14), SO.MAT.oak(), { straight: true });
  const tail = kind === 'swallow' ? [q(0.06, 0.06), q(0.2, 0.0), q(0.14, 0.04), q(0.22, 0.03), q(0.08, 0.08)] : [q(0.06, 0.06), q(0.18, 0.0), q(0.2, 0.03), q(0.08, 0.09)];
  part(f, tail, col, { shade: 0.3, hi: 0.15 });
  part(f, [q(-0.06, 0.16), q(-0.02, 0.18), q(0.04, 0.14), q(0.09, 0.08), q(0.06, 0.04), q(-0.02, 0.03), q(-0.06, 0.07), q(-0.08, 0.12)], col, { shade: 0.3, hi: 0.2 });
  if (white) f.raw(`<path d="${SO.sm([q(-0.05, 0.1), q(0.0, 0.11), q(0.03, 0.07), q(-0.02, 0.05)])}" fill="#f0ece4" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
  if (kind === 'swallow') f.raw(`<path d="${SO.sm([q(-0.07, 0.12), q(-0.04, 0.1), q(-0.05, 0.07)])}" fill="#a83a1a"/>`);
  for (let k = 0; k < 5; k++) f.raw(`<path d="M${q(-0.03 + k * 0.022, 0.15 - k * 0.018).join(' ')} q${SO.w(14)} ${SO.w(6)} ${SO.w(30)} ${SO.w(16)}" stroke="${lit}" stroke-width="${SO.w(2)}" fill="none"/>`);
  part(f, ellP(q(-0.07, 0.18), 0.035 * u, 0.032 * u, 0, 16), col, { shade: 0.3, hi: 0.2 });
  f.raw(`<path d="${SO.pd([q(-0.1, 0.19), q(kind === 'raven' ? -0.17 : -0.14, 0.18), q(-0.1, 0.17)])}" fill="${kind === 'swallow' ? '#1a1a1a' : '#2a2a2a'}" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${q(-0.075, 0.19)[0]}" cy="${q(-0.075, 0.19)[1]}" r="${SO.w(3.4)}" fill="#e8d8a0"/><circle cx="${q(-0.075, 0.19)[0]}" cy="${q(-0.075, 0.19)[1]}" r="${SO.w(1.8)}" fill="#0a0604"/>`);
  for (const x of [-0.02, 0.02]) f.raw(`<path d="M${q(x, 0.035).join(' ')} L${q(x - 0.005, 0.005).join(' ')} M${q(x - 0.005, 0.005).join(' ')} l${SO.w(-8)} ${SO.w(4)} M${q(x - 0.005, 0.005).join(' ')} l${SO.w(8)} ${SO.w(4)}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  return A0([-0.02, 0.2], [[-0.1, 0.19], [-0.07, 0.215], [-0.02, 0.18], [0.04, 0.14], [0.09, 0.08]], [[-0.14, 0.0], [0.14, 0.01]], [[0.18, 0.0]], [0.02, 0.1, 0.015, 0.015], '#6a6a7a', { fireW: 0.6, fireH: 0.6 }); };
def('raven', { size: 0.26, Yc: 0.1, look: 0, set: rot([-4, 6]), draw: bird('raven') });
def('magpie', { size: 0.26, Yc: 0.1, look: 0, set: rot([4]), draw: bird('magpie') });
def('swallow', { size: 0.26, Yc: 0.1, look: 0, set: rot([-6, 8]), draw: bird('swallow') });

// ---- DIPTYCH / ICON: two hinged painted panels (or one): a gilt ground, a figure in a robe (no face shown), a frame
const panels = (n) => ({ f, u, q, v }) => { const fr = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), gold = '#c8a040', robe = ['#2a4a8a', '#7a1a12', '#2e5a3a'][v % 3], W = 0.12;
  for (let i = 0; i < n; i++) { const x0 = n === 1 ? -W : -2 * W + i * 2 * W + i * 0.005, ang = n === 2 ? (i ? 0.01 : -0.01) : 0;
    SO.slab(f, [q(x0, 0.32), q(x0 + 2 * W, 0.32 + ang), q(x0 + 2 * W, 0.0 + ang), q(x0, 0.0)], [SO.w(6), SO.w(-4)], fr, { frontLum: i ? 0.62 : 0.78 });
    f.raw(`<path d="${SO.pd([q(x0 + 0.02, 0.24), q(x0 + W, 0.3), q(x0 + 2 * W - 0.02, 0.24), q(x0 + 2 * W - 0.02, 0.02), q(x0 + 0.02, 0.02)])}" fill="${gold}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    f.raw(`<path d="${SO.sm([q(x0 + W - 0.05, 0.03), q(x0 + W - 0.045, 0.16), q(x0 + W - 0.02, 0.2), q(x0 + W + 0.02, 0.2), q(x0 + W + 0.045, 0.16), q(x0 + W + 0.05, 0.03)])}" fill="${i % 2 ? '#7a1a12' : robe}" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${q(x0 + W, 0.23)[0]}" cy="${q(x0 + W, 0.23)[1]}" r="${f1(0.035 * u)}" fill="#e8c868" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${q(x0 + W, 0.225)[0]}" cy="${q(x0 + W, 0.225)[1]}" r="${f1(0.02 * u)}" fill="#3a2a1e"/>`); }
  return A0([0, 0.32], edgeLine(n === 1 ? -W : -2 * W, n === 1 ? W : 2 * W, 0.32), [[-0.2, 0.0], [0.2, 0.0]], [[0, 0.0]], [0.05, 0.1, 0.025, 0.03], '#c8a040'); };
def('diptych', { size: 0.36, Yc: 0.16, look: 0, set: rot([-6, 8]), draw: panels(2) });
def('icon', { size: 0.36, Yc: 0.16, look: 0, set: rot([-8]), draw: panels(1) });

// ---- WEATHERVANE: an iron cockerel on its spindle, the arms of the quarters with their letters
def('weathervane', { size: 0.6, Yc: 0.28, look: 0, set: { rot: 0 }, draw({ f, u, q, v }) {
  const iron = IRON(); SO.tube(f, p => p, [q(0, 0.0), q(0, 0.5)], SO.w(10), iron, { straight: true });
  SO.tube(f, p => p, [q(-0.2, 0.2), q(0.2, 0.2)], SO.w(6), iron, { straight: true }); SO.tube(f, p => p, [q(-0.08, 0.16), q(0.08, 0.24)], SO.w(6), iron, { straight: true });
  for (const [x, y, ch] of [[-0.23, 0.2, 'V'], [0.23, 0.2, 'E'], [-0.1, 0.15, 'S'], [0.1, 0.25, 'N']]) for (const st of STROKE[ch] || []) f.raw(`<path d="${SO.pd(st.map(([gx, gy]) => q(x - 0.012 + gx * 0.024, y + 0.015 - gy * 0.03)), false)}" stroke="${INK}" stroke-width="${SO.w(6)}" fill="none"/>`);
  const ck = [q(-0.16, 0.5), q(-0.12, 0.56), q(-0.06, 0.55), q(-0.02, 0.6), q(0.03, 0.62), q(0.05, 0.58), q(0.02, 0.55), q(0.06, 0.5), q(0.12, 0.54), q(0.16, 0.6), q(0.18, 0.52), q(0.1, 0.46), q(-0.12, 0.46)];
  SO.slab(f, ck, [SO.w(4), SO.w(-3)], iron, { frontLum: 0.6 }); f.raw(`<circle cx="${q(0.03, 0.585)[0]}" cy="${q(0.03, 0.585)[1]}" r="${SO.w(3)}" fill="#0a0806"/>`);
  return A0([0, 0.62], [[-0.16, 0.5], [-0.06, 0.55], [0.03, 0.62], [0.12, 0.54], [0.18, 0.52]], [[-0.2, 0.2], [0.2, 0.2]], [[0, 0.0]], [0.06, 0.5, 0.015, 0.015], '#86868a', { fireW: 0.3, fireH: 0.3 }); } });

// ---- SPINDLE / SKEIN / EMBROIDERY / TAPESTRY: the spinner's and the needlewoman's work
def('spindle', { size: 0.36, Yc: 0.17, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const wool = ['#e8e0c8', '#8a6a4a'][v % 2]; cordLine(f, [q(0, 0.3), q(0, 0.6)], SO.w(3), wool);
  SO.tube(f, p => p, [q(0, 0.32), q(0, 0.0)], SO.w(7), SO.MAT.oak(), { straight: true }); turned(f, q, u, [[0.05, 0.08], [0.055, 0.07], [0.05, 0.06]], SO.MAT.oak(), { t: 0.4, top: 'flat' });
  const cop = [q(0, 0.29), q(0.045, 0.25), q(0.05, 0.18), q(0.03, 0.12), q(0, 0.1), q(-0.03, 0.12), q(-0.05, 0.18), q(-0.045, 0.25)]; part(f, cop, wool, { shade: 0.4 });
  for (let k = 0; k < 9; k++) { const y = 0.12 + k * 0.018; f.raw(`<path d="M${q(-0.045, y).join(' ')} Q${q(0, y + 0.01).join(' ')} ${q(0.045, y + 0.004).join(' ')}" stroke="${mix(wool, '#2a1e10', 0.4)}" stroke-width="${SO.w(1.4)}" fill="none"/>`); }
  return A0([0, 0.3], [[-0.045, 0.25], [0, 0.29], [0.045, 0.25]], [[-0.05, 0.065], [0.05, 0.065]], [[0, 0.0]], [0.02, 0.18, 0.012, 0.015], '#e8e0c8', { fireW: 0.4, fireH: 0.5 }); } });
def('skein', { size: 0.26, Yc: 0.12, look: 0, set: rot([-10]), draw({ f, u, q, v }) { const wool = ['#8a2a2a', '#2a4a6a', '#c8a040'][v % 3]; for (let k = 0; k < 9; k++) f.raw(`<path d="${SO.sm(ellP(q(0, 0.12), (0.11 - k * 0.002) * u, (0.06 + (k % 3) * 0.004) * u, (k - 4) * 0.03, 30))}" fill="none" stroke="${INK}" stroke-width="${SO.w(8)}"/><path d="${SO.sm(ellP(q(0, 0.12), (0.11 - k * 0.002) * u, (0.06 + (k % 3) * 0.004) * u, (k - 4) * 0.03, 30))}" fill="none" stroke="${mix(wool, '#fff', (k % 3) * 0.1)}" stroke-width="${SO.w(5)}"/>`); cordLine(f, [q(-0.02, 0.17), q(0.0, 0.2), q(0.02, 0.17), q(0.02, 0.06), q(-0.02, 0.06)], SO.w(5), mix(wool, '#000', 0.2)); return A0([0, 0.19], [[-0.11, 0.12], [-0.05, 0.17], [0, 0.18], [0.05, 0.17], [0.11, 0.12]], [[-0.1, 0.08], [0.1, 0.08]], [[0, 0.06]], [0.05, 0.12, 0.015, 0.012], mix(wool, '#fff', 0.4)); } });
def('embroidery', { size: 0.3, Yc: 0.14, look: 0.1, set: rot([-8]), draw({ f, u, q }) { const oak = SO.MAT.oak(), c = q(0, 0.14); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.12 * u)}" fill="#e8e0c8" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; f.raw(`<ellipse cx="${f1(c[0] + Math.cos(a) * 0.05 * u)}" cy="${f1(c[1] + Math.sin(a) * 0.05 * u)}" rx="${f1(0.03 * u)}" ry="${f1(0.014 * u)}" transform="rotate(${f1(a * 57)} ${f1(c[0] + Math.cos(a) * 0.05 * u)} ${f1(c[1] + Math.sin(a) * 0.05 * u)})" fill="#8a1a2a" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); } f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.02 * u)}" fill="#c8a040" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); ring(f, c, 0.125 * u, 0.125 * u, SO.w(10), oak); SO.tube(f, p => p, [q(0.08, 0.05), q(0.18, -0.02)], SO.w(3), SO.MAT.pewter(), { straight: true }); cordLine(f, [q(0.08, 0.05), q(0.03, 0.1), q(0.02, 0.12)], SO.w(2.4), '#8a1a2a'); return A0([0, 0.265], [[-0.125, 0.14], [-0.088, 0.228], [0, 0.265], [0.088, 0.228], [0.125, 0.14]], [[-0.1, 0.06], [0.1, 0.06]], [[0, 0.015]], [-0.05, 0.1, 0.02, 0.02], '#e8e0c8'); } });
def('tapestry', { size: 0.6, Yc: 0.28, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q }) { SO.tube(f, p => p, [q(-0.3, 0.6), q(0.3, 0.6)], SO.w(14), SO.MAT.oak(), { straight: true }); const cl = [q(-0.27, 0.6), q(0.27, 0.6), q(0.28, 0.05), q(0.15, 0.03), q(0.0, 0.06), q(-0.15, 0.03), q(-0.28, 0.05)]; part(f, cl, '#5a2a1e', { shade: 0.35 }); const clip = SO.clipTo(f, SO.sm(cl)); let g = `<path d="${SO.pd([q(-0.24, 0.56), q(0.24, 0.56), q(0.24, 0.1), q(-0.24, 0.1)])}" fill="#2e4a3a"/>`; for (let k = 0; k < 7; k++) { const x = -0.18 + k * 0.06; g += `<path d="M${q(x, 0.12).join(' ')} Q${q(x + 0.02, 0.3).join(' ')} ${q(x, 0.5).join(' ')}" stroke="#7a8a4a" stroke-width="${SO.w(6)}" fill="none"/><circle cx="${q(x + 0.02, 0.5)[0]}" cy="${q(x + 0.02, 0.5)[1]}" r="${SO.w(10)}" fill="#c8a040"/>`; } g += `<path d="${SO.sm([q(-0.1, 0.12), q(-0.06, 0.3), q(0.0, 0.38), q(0.06, 0.3), q(0.1, 0.12)])}" fill="#e8e0c8" stroke="${INK}" stroke-width="${SO.w(2)}"/>`; f.raw(`<g ${clip}>${g}</g>`); for (let k = 0; k < 9; k++) cordLine(f, [q(-0.24 + k * 0.06, 0.04), q(-0.24 + k * 0.06, 0.0)], SO.w(3), '#c8a040'); return A0([0, 0.6], edgeLine(-0.3, 0.3, 0.6), [[-0.27, 0.05], [0.27, 0.05]], [[-0.2, 0.0], [0.2, 0.0]], [0.12, 0.3, 0.04, 0.05], '#e8e0c8', { fireW: 0.4, fireH: 0.3 }); } });

// ---- SKEP: a straw bee skep, its coiled straw bound with bramble, the entrance, bees about it
def('skep', { size: 0.36, Yc: 0.15, look: 0.1, draw({ f, u, q, v }) {
  const straw = SO.mat('#b89a58', 'matte', { lit: '#e8d090' }), b = turned(f, q, u, [[0.004, 0.3], [0.06, 0.28], [0.11, 0.22], [0.14, 0.12], [0.15, 0.0]], straw, { t: 0.0001 });
  for (let k = 1; k < 12; k++) f.raw(`<path d="${SO.sm(b.ring(k * 0.025, 0.002, 21), false)}" stroke="${mix(straw.base, INK, 0.5)}" stroke-width="${SO.w(2.4)}" fill="none"/>`);
  for (let k = -6; k <= 6; k += 2) for (let j = 0; j < 6; j++) { const p = b.at(k / 7 + (j % 2) * 0.07, 0.02 + j * 0.045); f.raw(`<path d="M${f1(p[0])} ${f1(p[1] - SO.w(5))} l0 ${SO.w(10)}" stroke="#6a4a2a" stroke-width="${SO.w(2)}"/>`); }
  const e = b.at(0.1, 0.02); f.raw(`<path d="M${f1(e[0] - SO.w(14))} ${f1(e[1])} Q${f1(e[0])} ${f1(e[1] - SO.w(16))} ${f1(e[0] + SO.w(14))} ${f1(e[1])} Z" fill="#0a0604" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  return A0([0, 0.3], [[-0.14, 0.12], [-0.1, 0.22], [0, 0.3], [0.1, 0.22], [0.14, 0.12]], [[-0.15, 0.0], [0.15, 0.0]], [[0, 0.0]], [-0.05, 0.12, 0.025, 0.025], '#e8d090'); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); for (let i = 0; i < 6; i++) { const p = C.rotPt(C.P(-0.2 + C.r() * 0.4, 0.05 + C.r() * 0.3, C.Z)); C.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="5" ry="3.4" fill="#c8a020" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(p[0] - 2)} ${f1(p[1])} l4 0" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 4)}" rx="4" ry="2.4" fill="#e8f0f4" opacity="0.6"/>`); } } } });

// ---- RESERVOIR (the other card of the kind): the brass reservoir drawn by its own builder's look, plain
def('reservoir', { size: 0.62, Yc: 0.3, look: 0.25, draw({ f, u, q }) {
  const br = BRASS(), iron = IRON(), PROF = [[0.075, 0.425], [0.085, 0.41], [0.07, 0.395], [0.09, 0.37], [0.14, 0.33], [0.165, 0.27], [0.17, 0.16], [0.163, 0.06], [0.15, 0.03], [0.158, 0.012], [0.155, 0]];
  const b = turned(f, q, u, PROF, br, { t: 0.2, top: 'open', lip: 0.016 * u, inside: '#1a1008' });
  for (const yy of [0.11, 0.24]) { SO.line(f, b.ring(yy, 0.002), 2.4, INK, { op: 0.8 }); rivetsRound(f, b, yy - 0.007, 8, SO.w(2.6), br); }
  for (const sx of [-1, 1]) ring(f, q(sx * 0.2, 0.27), 0.03 * u, 0.035 * u, SO.w(5), iron);
  SO.tube(f, p => p, [q(0.155, 0.05), q(0.215, 0.045), q(0.238, 0.028)], SO.w(10), br);
  return A0([0, 0.43], [[-0.075, 0.425], [-0.04, 0.44], [0, 0.445], [0.04, 0.44], [0.075, 0.425]], [[-0.16, 0.06], [0.16, 0.06]], [[0.238, 0.02]], [0.06, 0.18, 0.03, 0.03], '#ecd292', { fireW: 0.25, fireH: 0.5 }); } });
