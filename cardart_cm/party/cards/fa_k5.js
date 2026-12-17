// The kinds of object, batch 8 (2026-12-07): hand bell, torch, hammer, pincers and tongs, knife, cauldron, witch ball,
// oliphant, herbs, padlock, rope, wax seal, wheel, key, bandage, bread, bellows, snuffer, spectacles, mushroom and
// puffball, shell, wax tablet, orrery, icicles, robe, column, organ pipes
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const B3 = () => require('./float_b3').B3H;
const fold = (f, pts, col, w = 2) => f.raw(`<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`);
const ring = (f, c, rx, ry, w, m) => SO.tube(f, p => p, ellP(c, rx, ry, 0, 28).concat([ellP(c, rx, ry, 0, 28)[0]]), w, m);
const rot = arr => v => ({ rot: arr[v % arr.length] });

// ---- HAND BELL: a bronze hand bell, its turned wooden handle, the clapper's ball in the mouth
def('handbell', { size: 0.32, Yc: 0.15, look: -0.2, set: rot([-16, 20, -24, 12, -8]), draw({ f, u, q, v }) {
  const br = [SO.MAT.bronze(), SO.MAT.brass(), SO.mat('#5a5c5a', 'metal', { lit: '#b4b6b0' })][v % 3], oak = [SO.MAT.oak(), SO.mat('#2a1e14', 'matte', { lit: '#6a5a44' })][v % 2], t = -0.2;
  turned(f, q, u, [[0.012, 0.31], [0.018, 0.3], [0.016, 0.27], [0.02, 0.24], [0.015, 0.2], [0.02, 0.19], [0.022, 0.175]], oak, { t: 0.3, top: 'flat' });
  const prof = [[0.03, 0.17], [0.055, 0.162], [0.065, 0.14], [0.068, 0.1], [0.075, 0.06], [0.09, 0.025], [0.1, 0.008], [0.102, 0.0]];
  const b = turned(f, q, u, prof, br, { t, mouth: 'open', lip: 0.008 * u, inside: '#120c08' });
  for (const [ya, yb] of [[0.15, 0.144], [0.035, 0.028]]) hoop(f, q, u, b, prof, ya, yb, br, 0.002);
  f.raw(`<circle cx="${f1(0.015 * u)}" cy="${f1(0.1 * u * Math.abs(t) * 0.5)}" r="${f1(0.014 * u)}" fill="#3e3f44" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  SO.line(f, b.ring(0.06, 0.001, 9).slice(1, 5), 3, br.lit, { op: 0.5 });
  return { top: [0, 0.31], strike: [0, 0.31], edge: [[-0.065, 0.14], [-0.05, 0.16], [0, 0.17], [0.05, 0.16], [0.065, 0.14]], under: [[-0.1, -0.003], [0.1, -0.003]], drip: [[-0.1, 0.0], [0.1, 0.0]], hole: [0.03, 0.09, 0.016, 0.02], cut: '#c8a060', fireW: 0.4, fireH: 0.5 }; } });

// ---- TORCH: a pitch torch, its staff wrapped in tarred rags, burning (snuffed and smoking under water or frost)
def('torch', { size: 0.5, Yc: 0.22, look: 0, set: rot([-14, 16, -22, 10, -6]), draw({ f, u, q, v, course }) {
  const oak = SO.MAT.oak();
  SO.tube(f, p => p, [q(0, 0.0), q(0, 0.34)], SO.w(20), oak, { straight: true, cap: 'butt' });
  for (let k = 0; k < 6; k++) f.raw(`<path d="M${q(-0.006 + k * 0.003, 0.02).join(' ')} L${q(-0.004 + k * 0.003, 0.32).join(' ')}" stroke="#3a2614" stroke-width="${SO.w(1.2)}" opacity="0.5"/>`);
  const wrap = [q(-0.035, 0.42), q(0.035, 0.425), q(0.03, 0.3), q(-0.03, 0.3)]; part(f, wrap, '#2a221a', { shade: 0.4 });
  for (let k = 0; k < 6; k++) { const y = 0.31 + k * 0.02; f.raw(`<path d="M${q(-0.034, y).join(' ')} Q${q(0, y + 0.012).join(' ')} ${q(0.034, y + 0.006).join(' ')}" stroke="#5a4a3a" stroke-width="${SO.w(2.4)}" fill="none"/>`); }
  if (v % 2) for (const y of [0.29, 0.43]) SO.tube(f, p => p, [q(-0.036, y), q(0.036, y + 0.003)], SO.w(6), SO.MAT.darkIron(), { straight: true });
  const lit = !(course === 'water' || course === 'frost');
  return { top: [0, 0.42], strike: [0, 0.42], lit, edge: [[-0.035, 0.42], [0, 0.425], [0.035, 0.425]], under: [[-0.03, 0.3], [0.03, 0.3]], drip: [[0, 0.0], [0.03, 0.3]], hole: [0.0, 0.17, 0.008, 0.02], cut: '#a8845a', fireW: 0.3, fireH: 0.6 }; },
  after(C, A, course) { C.layer('fx'); const b = C.rotPt(C.P(0, 0.42, C.Z)), k = C.K(C.Z); if (A.lit && course !== 'fire') C.raw(FX.fire(C.r, [b[0], b[1] + 4], k * 0.08, k * 0.18, { n: 3, smoke: 0.5, drift: 0.05 })); else if (!A.lit) C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} c-14 -24 16 -40 0 -66 s14 -36 -6 -60" stroke="#8a8680" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/>`); } });

// ---- HAMMER: a smith's or mason's hammer, its iron head wedged on an ash haft
def('hammer', { size: 0.56, Yc: 0.24, look: 0, set: rot([-18, 22, -30]), draw({ f, u, q, v }) {
  const oak = SO.mat('#7a5634', 'matte', { lit: '#b08a5a' }), iron = SO.mat('#4a4a4e', 'metal', { lit: '#9a9a9c' });
  SO.tube(f, p => p, [q(0, 0.0), q(0.004, 0.46)], SO.w(24), oak, { straight: true });
  for (let k = 0; k < 4; k++) SO.line(f, [q(-0.006 + k * 0.004, 0.03), q(-0.004 + k * 0.004, 0.44)], 1.2, '#4a3018', { op: 0.5 });
  if (v === 1) { SO.slab(f, [q(-0.13, 0.52), q(0.13, 0.52), q(0.13, 0.46), q(-0.13, 0.46)], [SO.w(12), SO.w(-10)], iron, { frontLum: 0.7 }); }   // a sledge
  else { SO.slab(f, [q(-0.1, 0.53), q(0.05, 0.53), q(0.1, 0.515), q(0.13, 0.5), q(0.1, 0.485), q(0.05, 0.47), q(-0.1, 0.47)], [SO.w(12), SO.w(-10)], iron, { frontLum: 0.7 }); SO.slab(f, [q(-0.13, 0.545), q(-0.1, 0.545), q(-0.1, 0.455), q(-0.13, 0.455)], [SO.w(12), SO.w(-10)], iron, { frontLum: 0.66 }); }
  SO.face(f, [q(-0.01, 0.535), q(0.02, 0.535), q(0.02, 0.528), q(-0.01, 0.528)], SO.MAT.oak(), { lum: 0.8 });
  SO.line(f, [q(-0.13, 0.54), q(-0.13, 0.46)], 2.4, '#e0e0dc', { op: 0.7, straight: true });   // the face polished by blows
  return { top: [0, 0.54], strike: [-0.13, 0.5], edge: [[-0.13, 0.545], [-0.06, 0.53], [0, 0.53], [0.06, 0.525], [0.13, 0.5]], under: [[-0.1, 0.47], [0.05, 0.47]], drip: [[0, 0.0]], hole: [0.0, 0.25, 0.008, 0.02], cut: '#b08a5a', fireW: 0.3, fireH: 0.3 }; } });

// ---- PINCERS / TONGS: a smith's tongs, the reins, the rivet, the jaws closed on a bar or open
const tongs = ({ f, u, q, v }) => { const iron = SO.mat('#3a3a3e', 'metal', { lit: '#86868a' }), open = (v % 3) * 0.012;
  SO.tube(f, p => p, [q(-0.03, 0.34), q(-0.02, 0.2), q(0, 0.14)], SO.w(11), iron); SO.tube(f, p => p, [q(0.03 + open, 0.34), q(0.02 + open * 0.5, 0.2), q(0, 0.14)], SO.w(11), iron);
  SO.tube(f, p => p, [q(0, 0.14), q(0.012 + open, 0.08), q(0.01 + open, 0.03), q(0.002 + open * 0.6, 0.0)], SO.w(12), iron); SO.tube(f, p => p, [q(0, 0.14), q(-0.012, 0.08), q(-0.01, 0.03), q(-0.002, 0.0)], SO.w(12), iron);
  SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.14)[0], z[1] + q(0, 0.14)[1]]), [[0.012 * u, -0.004 * u], [0.014 * u, 0], [0.012 * u, 0.004 * u]], { mat: iron, t: 0.9, top: 'flat' }); SO.rivet(f, q(0, 0.14), SO.w(4), iron);
  if (v % 2) ring(f, q(0.003, 0.29), 0.04 * u, 0.008 * u, SO.w(6), iron);
  return { top: [0, 0.34], strike: [0, 0.01], edge: [[-0.03, 0.34], [0, 0.32], [0.03, 0.34]], under: [[-0.02, 0.2], [0.02, 0.2]], drip: [[0, 0.0]], hole: [-0.02, 0.24, 0.006, 0.012], cut: '#86868a', fireW: 0.3, fireH: 0.3 }; };
def('pincers', { size: 0.36, Yc: 0.17, look: 0, set: rot([-30, 26, -40]), draw: tongs });
def('tongs', { size: 0.36, Yc: 0.17, look: 0, set: rot([24, -34]), draw: tongs });

// ---- KNIFE: a dagger or a working knife: blade, bolster or guard, the bound or wooden grip, the pommel
def('knife', { size: 0.36, Yc: 0.2, look: 0, set: rot([-36, 30, -24]), draw({ f, u, q, v }) {
  const st = SO.mat('#7a7c7e', 'metal', { lit: '#d8dadc' }), iron = SO.MAT.darkIron();
  if (v % 2) { SO.face(f, [q(-0.02, 0.3), q(0, 0.3), q(0, 0.0), q(-0.015, 0.06)], st, { lum: 0.85, ink: 4 }); SO.face(f, [q(0, 0.3), q(0.02, 0.3), q(0.015, 0.06), q(0, 0.0)], st, { lum: 0.5, ink: 4 }); }
  else SO.face(f, [q(-0.022, 0.3), q(0.016, 0.3), q(0.02, 0.1), q(-0.005, 0.0), q(-0.022, 0.12)], st, { lum: 0.8, ink: 4 });
  SO.slab(f, v % 2 ? [q(-0.06, 0.32), q(0.06, 0.32), q(0.05, 0.3), q(-0.05, 0.3)] : [q(-0.026, 0.32), q(0.026, 0.32), q(0.026, 0.3), q(-0.026, 0.3)], [SO.w(5), SO.w(-4)], iron, { frontLum: 0.6 });
  SO.tube(f, p => p, [q(0, 0.32), q(0, 0.43)], SO.w(16), SO.mat(['#3e2a1a', '#6a4a2c', '#2a2420'][v % 3], 'matte'), { straight: true, cap: 'butt' });
  for (const y of [0.35, 0.4]) SO.rivet(f, q(0, y), SO.w(3), SO.MAT.brass());
  SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.445)[0], z[1] + q(0, 0.445)[1]]), [[0.016 * u, -0.014 * u], [0.02 * u, 0], [0.016 * u, 0.014 * u]], { mat: iron, t: 0.6, top: 'flat' });
  SO.line(f, [q(-0.015, 0.27), q(-0.008, 0.05)], 2.2, '#f4f6f6', { op: 0.6 });
  return { top: [0, 0.44], strike: [0, 0.3], edge: [[-0.02, 0.28], [-0.018, 0.2], [-0.015, 0.12], [-0.008, 0.05]], under: [[-0.05, 0.3], [0.05, 0.3]], drip: [[0, 0.0]], hole: [0.0, 0.18, 0.008, 0.02], cut: '#d8dadc', fireW: 0.2, fireH: 0.3 }; } });

// ---- CAULDRON: an iron cauldron on its three legs, something in it, its bail
def('cauldron', { size: 0.44, Yc: 0.2, look: 0.25, draw({ f, u, q, C, v, course }) {
  const iron = SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), t = 0.24, col = { water: '#3e6a96', toxin: '#6a7a28', frost: '#c8dce8', void: '#1a0c24', fire: '#c8541a', lightning: '#8a8a7a' }[course] || ['#8a867a', '#6a2a1a', '#4a5a2a'][v % 3];
  for (const x of [-0.11, 0.1, 0.0]) SO.tube(f, p => p, [q(x * 1.05, 0.06), q(x * 1.25, 0.0)], SO.w(12), iron);
  const b = turned(f, q, u, [[0.15, 0.3], [0.158, 0.29], [0.14, 0.275], [0.17, 0.22], [0.18, 0.16], [0.16, 0.09], [0.1, 0.055], [0.04, 0.045]], iron, { t, top: 'open', lip: SO.w(8), inside: '#1a1410', fill: { d: SO.w(16), k: 0.95, col } });
  for (const sx of [-1, 1]) SO.slab(f, [q(sx * 0.15, 0.3), q(sx * 0.175, 0.31), q(sx * 0.175, 0.275), q(sx * 0.15, 0.27)], [SO.w(4), SO.w(-3)], iron, { frontLum: 0.55 });
  SO.tube(f, p => p, [q(-0.17, 0.3), q(-0.14, 0.42), q(0, 0.47), q(0.14, 0.42), q(0.17, 0.3)], SO.w(7), iron);
  f.raw(`<g ${SO.clipTo(f, SO.pd(b.out))}><ellipse cx="${q(0, 0.07)[0]}" cy="${q(0, 0.07)[1]}" rx="${f1(0.2 * u)}" ry="${f1(0.09 * u)}" fill="#0a0806" opacity="0.55"/></g>`);
  if (v % 2) SO.tube(f, p => p, [q(0.03, 0.285), q(0.16, 0.44)], SO.w(9), SO.MAT.oak(), { straight: true });
  return { top: [0, 0.3], strike: [0, 0.47], edge: [[-0.15, 0.3], [-0.075, 0.33], [0, 0.336], [0.075, 0.33], [0.15, 0.3]], under: [[-0.17, 0.2], [0.17, 0.2]], drip: [[0, 0.045], [0.12, 0.08]], hole: [0.07, 0.18, 0.03, 0.03], cut: '#7a7a7c', fireW: 0.7, fireH: 0.45 }; } });

// ---- WITCH BALL: a silvered glass ball hung by its neck on a chain, the room curved in it
def('witchball', { size: 0.29, Yc: 0.13, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const br = SO.MAT.brass(), c = q(0, 0.09), R = 0.09 * u, tints = ['#3a4150', '#3a5040', '#50403a'];
  { const lw = SO.w(9), a = q(0, 0.215), b = q(0, 0.6); chainF(f, a, b, Math.round(Math.abs(b[1] - a[1]) / (lw * 2.3)), lw, SO.MAT.darkIron()); }
  const ball = ellP(c, R, R, 0, 80), dB = SO.sm(ball), clip = SO.clipTo(f, dB);
  let g = `<path d="${dB}" fill="${tints[v % 3]}"/><path d="M${f1(c[0] - R)} ${f1(c[1] + R * 0.1)} Q${f1(c[0])} ${f1(c[1] + R * 0.38)} ${f1(c[0] + R)} ${f1(c[1] + R * 0.1)} L${f1(c[0] + R)} ${f1(c[1] + R)} L${f1(c[0] - R)} ${f1(c[1] + R)} Z" fill="#2a2420"/>`;
  const win = [[-0.72, -0.05], [-0.78, -0.45], [-0.62, -0.75], [-0.38, -0.86], [-0.16, -0.8], [-0.08, -0.5], [-0.14, -0.1]].map(([x, y]) => [c[0] + x * R, c[1] + y * R]);
  g += `<path d="${SO.sm(win)}" fill="#d8d2c0"/><path d="M${f1(c[0] - R * 0.36)} ${f1(c[1] - R * 0.86)} Q${f1(c[0] - R * 0.62)} ${f1(c[1] - R * 0.45)} ${f1(c[0] - R * 0.4)} ${f1(c[1] - R * 0.06)} M${f1(c[0] - R * 0.77)} ${f1(c[1] - R * 0.3)} Q${f1(c[0] - R * 0.45)} ${f1(c[1] - R * 0.62)} ${f1(c[0] - R * 0.1)} ${f1(c[1] - R * 0.42)}" stroke="#2a2a2e" stroke-width="${SO.w(3.4)}" fill="none"/><path d="${dB}" fill="none" stroke="#14161c" stroke-width="${f1(R * 0.16)}" opacity="0.8"/><ellipse cx="${f1(c[0] - R * 0.5)}" cy="${f1(c[1] - R * 0.55)}" rx="${f1(R * 0.12)}" ry="${f1(R * 0.07)}" transform="rotate(-40 ${f1(c[0] - R * 0.5)} ${f1(c[1] - R * 0.55)})" fill="#ffffff"/>`;
  f.raw(`<g ${clip}>${g}</g><path d="${dB}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}"/>`);
  turned(f, q, u, [[0.016, 0.2], [0.018, 0.195], [0.018, 0.18], [0.022, 0.176], [0.02, 0.17]], br, { t: 0.2, top: 'flat' });
  return { top: [0, 0.2], strike: [0, 0.2], edge: [[-0.09, 0.09], [-0.064, 0.154], [0, 0.18], [0.064, 0.154], [0.09, 0.09]], under: [[-0.06, 0.02], [0.06, 0.02]], drip: [[0, 0.0]], hole: [0.035, 0.06, 0.022, 0.022], cut: '#9ab0b0', fireW: 0.5, fireH: 0.6 }; } });

// ---- OLIPHANT: an ivory horn, carved in bands, brass-mounted, slung on its baldric
def('oliphant', { size: 0.34, Yc: 0.15, look: 0, set: rot([-5, 8, -10]), draw({ f, u, q, v }) {
  const B = s => { const P0 = [-0.26, 0.2], P1 = [-0.12, 0.33], P2 = [0.14, 0.3], P3 = [0.25, 0.06], m = 1 - s; return [m * m * m * P0[0] + 3 * m * m * s * P1[0] + 3 * m * s * s * P2[0] + s * s * s * P3[0], m * m * m * P0[1] + 3 * m * m * s * P1[1] + 3 * m * s * s * P2[1] + s * s * s * P3[1]]; };
  const tg = s => { const a = B(Math.max(0, s - 0.005)), b = B(Math.min(1, s + 0.005)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, nr = s => { const t = tg(s); return [-t[1], t[0]]; }, rad = s => 0.008 + 0.058 * Math.pow(s, 1.8);
  const side = (s, k) => { const c = B(s), n = nr(s), rr = rad(s) * k; return [c[0] + n[0] * rr, c[1] + n[1] * rr]; }, Q = p => q(p[0], p[1]);
  const ivory = SO.mat(['#cfc2a0', '#b8a880', '#d8ccae'][v % 3], 'matte', { lit: '#f2ead4' }), brass = SO.MAT.brass(), leather = SO.mat('#4a2e1a', 'matte', { lit: '#7a5434' }), S = Array.from({ length: 41 }, (_, i) => i / 40);
  const r1 = side(0.28, -1), r2 = side(0.76, -1), strap = Array.from({ length: 13 }, (_, i) => { const w = i / 12; return [r1[0] + (r2[0] - r1[0]) * w, r1[1] + (r2[1] - r1[1]) * w - 0.075 * 4 * w * (1 - w)]; });
  SO.tube(f, p => p, strap.map(Q), SO.w(20), leather);
  const body = [...S.map(s => Q(side(s, 1))), ...S.slice().reverse().map(s => Q(side(s, -1)))], dB = SO.sm(body), D = SO.defs(f);
  let g = `<path d="${dB}" fill="${ivory.mid}"/><path d="${SO.sm([...S.map(s => Q(side(s, -0.15))), ...S.slice().reverse().map(s => Q(side(s, -1.2)))])}" fill="${ivory.sh}"/><path d="${SO.sm([...S.map(s => Q(side(s, -0.45))), ...S.slice().reverse().map(s => Q(side(s, -1.2)))])}" fill="url(#${D.hatch})" opacity="0.5"/><path d="${SO.sm(S.slice(4, 37).map(s => Q(side(s, 0.55))), false)}" stroke="${ivory.lit}" stroke-width="${SO.w(7)}" fill="none" stroke-linecap="round"/>`;
  for (const s of [0.4, 0.44, 0.6, 0.64]) { const a = Q(side(s, 1)), b = Q(side(s, -1)); g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`; }
  for (let s = 0.455; s < 0.59; s += 0.027) g += `<path d="${SO.pd([Q(side(s, 0.85)), Q(side(s + 0.0135, -0.1)), Q(side(s, -0.85))], false)}" stroke="#6a5a3a" stroke-width="${SO.w(2.6)}" fill="none"/>`;
  f.raw(`<g ${SO.clipTo(f, dB)}>${g}</g><path d="${dB}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
  const mount = (s0, s1) => { const pts = [...S.filter(s => s >= s0 && s <= s1).map(s => Q(side(s, 1.08))), ...S.filter(s => s >= s0 && s <= s1).reverse().map(s => Q(side(s, -1.08)))]; SO.face(f, pts, brass, { lum: 0.82, ink: SO.INKM }); };
  mount(0.0, 0.06); mount(0.25, 0.3); mount(0.73, 0.78); mount(0.93, 1.0);
  { const c = Q(B(1)), t = tg(1), n = nr(1), rr = rad(1) * u, a = Math.atan2(-n[1], n[0]); f.raw(`<ellipse cx="${f1(c[0] + t[0] * SO.w(4))}" cy="${f1(c[1] - t[1] * SO.w(4))}" rx="${f1(rr * 1.06)}" ry="${f1(rr * 0.42)}" transform="rotate(${f1(a * 57.3)} ${f1(c[0])} ${f1(c[1])})" fill="${brass.sh}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><ellipse cx="${f1(c[0] + t[0] * SO.w(5))}" cy="${f1(c[1] - t[1] * SO.w(5))}" rx="${f1(rr * 0.86)}" ry="${f1(rr * 0.3)}" transform="rotate(${f1(a * 57.3)} ${f1(c[0])} ${f1(c[1])})" fill="#120c08"/>`); }
  return { top: B(0.5), strike: B(0.4), edge: Array.from({ length: 10 }, (_, i) => side(0.1 + i * 0.09, 1)), under: [side(0.4, -1), side(0.8, -1)], drip: [side(0.99, -1), side(0.6, -1)], hole: [...B(0.55), 0.02, 0.025], cut: '#f2ead4', fireW: 0.3, fireH: 0.4 }; } });

// ---- HERBS: a bundle of herbs bound with twine at the cut stems: sage, lavender, rosemary, or yarrow
def('herbs', { size: 0.32, Yc: 0.15, look: 0, set: rot([-30, 24, -16]), draw({ f, u, q, C, v }) {
  const stems = []; for (let k = 0; k < 11; k++) { const a = -0.5 + k * 0.1, top = q(Math.sin(a) * 0.15, 0.25 + Math.cos(a) * 0.08 + C.r() * 0.04); stems.push(top); f.line([q((k - 5) * 0.004, 0.0), q((k - 5) * 0.005, 0.1), top], 4, k % 3 ? '#5a6a3a' : '#6a5a3a'); }
  for (let k = 0; k < 11; k++) { const b = q((k - 5) * 0.004, 0.0); f.raw(`<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${SO.w(3)}" ry="${SO.w(1.6)}" fill="#a8b080" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
  const leafC = ['#8a9a78', '#7a8a5a', '#9a9a6a'][v % 3], flowerC = ['#7a6a9a', '#e8e0c0', '#c8a040'][v % 3];
  stems.forEach((top, k) => { const base = q((k - 5) * 0.005, 0.1); for (const t2 of [0.35, 0.55, 0.75]) { const c = lerp(base, top, t2), side = (k + Math.round(t2 * 10)) % 2 ? 1 : -1, a = side * (35 + C.r() * 25); f.raw(`<ellipse cx="${f1(c[0] + side * SO.w(10))}" cy="${f1(c[1])}" rx="${SO.w(7)}" ry="${SO.w(15)}" transform="rotate(${f1(a)} ${f1(c[0] + side * SO.w(10))} ${f1(c[1])})" fill="${C.r() < 0.25 ? mix(leafC, '#2a2a14', 0.4) : leafC}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
    if (k % 2 === 0) for (let j = 0; j < 5; j++) { const c = [top[0] + Math.sin(j * 1.3) * SO.w(6), top[1] + j * SO.w(9)]; f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(4)}" ry="${SO.w(5.4)}" fill="${flowerC}" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); } });
  for (let k = 0; k < 5; k++) { const y = 0.05 + k * 0.008; cordLine(f, [q(-0.026, y), q(0, y - 0.006), q(0.026, y)], SO.w(2.6), '#b89a68'); }
  return { top: [0, 0.32], strike: [0, 0.32], edge: [[-0.1, 0.3], [-0.05, 0.32], [0, 0.33], [0.05, 0.32], [0.1, 0.3]], under: [[-0.02, 0.05], [0.02, 0.05]], drip: [[0, 0.0]], hole: [0.02, 0.2, 0.025, 0.025], cut: '#c8d0a0', fireW: 0.5, fireH: 0.5 }; } });

// ---- PADLOCK: an iron padlock, its shackle through a staple, the keyhole, rivets
def('padlock', { size: 0.34, Yc: 0.15, look: 0, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const iron = [SO.mat('#55534e', 'metal', { lit: '#a8a49a' }), SO.MAT.brass()][v % 2];
  SO.tube(f, p => p, [q(-0.055, 0.18), q(-0.055, 0.27), q(-0.04, 0.31), q(0, 0.325), q(0.04, 0.31), q(0.055, 0.27), q(0.055, 0.18)], SO.w(16), iron);
  const body = [q(-0.1, 0.19), q(0.1, 0.19), q(0.11, 0.08), q(0.09, 0.0), q(-0.09, 0.0), q(-0.11, 0.08)];
  SO.slab(f, body, [SO.w(12), SO.w(-8)], iron, { frontLum: 0.72, smooth: false });
  f.raw(`<path d="${SO.sm([q(-0.01, 0.13), q(0.01, 0.13), q(0.012, 0.11), q(0.006, 0.1), q(0.008, 0.06), q(-0.008, 0.06), q(-0.006, 0.1), q(-0.012, 0.11)])}" fill="#0c0806" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (const p of [q(-0.08, 0.17), q(0.08, 0.17), q(-0.075, 0.02), q(0.075, 0.02)]) SO.rivet(f, p, SO.w(4), iron);
  for (const [x, y] of [[-0.06, 0.05], [0.05, 0.14]]) { const c = q(x, y); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(12)}" ry="${SO.w(8)}" fill="#7a3a18" opacity="0.5"/>`); }
  return { top: [0, 0.325], strike: [0, 0.325], edge: [[-0.1, 0.19], [-0.05, 0.19], [0, 0.19], [0.05, 0.19], [0.1, 0.19]], under: [[-0.09, 0.0], [0.09, 0.0]], drip: [[0, 0.0]], hole: [-0.05, 0.08, 0.025, 0.028], cut: '#a8a49a', fireW: 0.4, fireH: 0.5 }; } });

// ---- ROPE: a coil of hemp rope, its end hanging
def('rope', { size: 0.3, Yc: 0.12, look: 0.4, set: rot([-9, 12]), draw({ f, u, q, v }) {
  const t = 0.42, th = 0.024, turns = 3.6 + v * 0.6, hemp = SO.mat(['#8a7448', '#6a5636'][v % 2], 'matte', { lit: '#c0a878' }), wd = th * u;
  const at = A => { const R = 0.13 - A / (2 * Math.PI) * 0.007, y = 0.03 + A / (2 * Math.PI) * th * 0.95; return [R * Math.cos(A), y - R * t * Math.sin(A)]; };
  const piece = (A0, A1) => { const pts = []; for (let k = 0; k <= 14; k++) pts.push(q(...at(A0 + (A1 - A0) * k / 14))); B3().ropeAt(f, pts, wd, hemp); };
  const Amax = turns * Math.PI * 2; for (let A = Math.PI; A < Amax; A += Math.PI * 2) piece(A, Math.min(A + Math.PI, Amax)); for (let A = 0; A < Amax; A += Math.PI * 2) piece(A, Math.min(A + Math.PI, Amax));
  const e0 = at(Amax); B3().ropeAt(f, [q(...e0), q(e0[0] + 0.02, e0[1] - 0.05), q(0.07, 0.02), q(0.06, -0.03), q(0.064, -0.1)], wd, hemp);
  return { top: [0, 0.14], strike: [0, 0.15], edge: [[-0.13, 0.1], [-0.07, 0.14], [0, 0.155], [0.07, 0.14], [0.13, 0.1]], under: [[-0.12, 0.02], [0.12, 0.02]], drip: [[0.064, -0.1], [-0.09, 0.0]], hole: [-0.05, 0.05, 0.012, 0.012], cut: '#c0a878' }; } });

// ---- WAX SEAL: a seal matrix of brass on its turned handle, and the stick of wax beside it, a seal pressed
def('waxseal', { size: 0.3, Yc: 0.14, look: 0.15, set: rot([-12, 14]), draw({ f, u, q, v }) {
  const br = SO.MAT.brass(), wax = ['#8a1a12', '#26222a'][v % 2];
  f.raw(`<path d="${SO.sm(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, m = 1 + 0.1 * Math.sin(a * 5 + 1); return q(0.08 + Math.cos(a) * 0.05 * m, 0.02 + Math.sin(a) * 0.02 * m); }))}" fill="${wax}" stroke="${INK}" stroke-width="${SO.w(3)}"/><ellipse cx="${q(0.08, 0.022)[0]}" cy="${q(0.08, 0.022)[1]}" rx="${f1(0.032 * u)}" ry="${f1(0.013 * u)}" fill="none" stroke="${mix(wax, '#fff', 0.35)}" stroke-width="${SO.w(2)}"/>`);
  turned(f, q, u, [[0.012, 0.3], [0.018, 0.29], [0.014, 0.25], [0.02, 0.2], [0.016, 0.13], [0.024, 0.1], [0.03, 0.08]], SO.MAT.oak(), { t: 0.3, top: 'flat', dx: -0.04 });
  turned(f, q, u, [[0.034, 0.08], [0.036, 0.07], [0.034, 0.055]], br, { t: 0.3, top: 'flat', dx: -0.04 });
  SO.tube(f, p => p, [q(0.04, 0.12), q(0.16, 0.2)], SO.w(18), SO.mat(wax, 'wax', { lit: mix(wax, '#fff', 0.4) }), { straight: true, cap: 'butt' });
  f.raw(`<ellipse cx="${q(0.16, 0.2)[0]}" cy="${q(0.16, 0.2)[1]}" rx="${SO.w(7)}" ry="${SO.w(9)}" fill="#1a0a06" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  return { top: [-0.04, 0.3], strike: [-0.04, 0.3], edge: [[-0.06, 0.28], [-0.04, 0.3], [-0.02, 0.28]], under: [[0.04, 0.12], [0.16, 0.2]], drip: [[0.08, 0.0], [0.04, 0.11]], hole: [0.08, 0.02, 0.012, 0.006], cut: '#c8a060', fireW: 0.4, fireH: 0.5 }; } });

// ---- WHEEL: a spoked cartwheel three-quarters on, felloes, the iron tyre, the nave
def('wheel', { size: 0.7, Yc: 0.35, look: 0, set: rot([12, -14]), draw({ f, u, q, v }) {
  const oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }), iron = SO.MAT.darkIron(), c = q(0, 0.36), cs = 0.68, R = 0.3 * u, Ri = 0.25 * u, dv = [0.055 * u, -0.004 * u], D = SO.defs(f);
  const E2 = (cc, rr, a0 = 0, a1 = Math.PI * 2, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cc[0] + Math.cos(a) * rr * cs, cc[1] + Math.sin(a) * rr]; });
  const cb = [c[0] + dv[0], c[1] + dv[1]], cm = [c[0] + dv[0] / 2, c[1] + dv[1] / 2], rn = 0.065 * u, nb = [cm[0] + dv[0] * 1.2, cm[1] + dv[1] * 1.2], nf = [cm[0] - dv[0] * 1.4, cm[1] - dv[1] * 1.4];
  f.raw(`<path d="${SO.pd(E2(cb, R))} ${SO.pd(E2(cb, Ri).reverse())}" fill="${oak.sh}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  SO.face(f, [...E2(c, R, -Math.PI / 2, Math.PI / 2, 40), ...E2(cb, R, -Math.PI / 2, Math.PI / 2, 40).reverse()], iron, { lum: 0.4 });
  f.raw(`<path d="${SO.pd(E2(nb, rn))}" fill="${oak.sh}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); SO.face(f, [[cm[0], cm[1] - rn], [nb[0], nb[1] - rn], [nb[0], nb[1] + rn], [cm[0], cm[1] + rn]], oak, { lum: 0.45 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.25, p = [cm[0] + Math.cos(a) * Ri * 1.02 * cs, cm[1] + Math.sin(a) * Ri * 1.02], h = [cm[0] + Math.cos(a) * 0.05 * u * cs, cm[1] + Math.sin(a) * 0.05 * u]; SO.tube(f, z => z, [h, p], SO.w(15), oak, { straight: true, cap: 'butt' }); }
  SO.face(f, [[nf[0], nf[1] - rn], [cm[0], cm[1] - rn], [cm[0], cm[1] + rn], [nf[0], nf[1] + rn]], oak, { lum: 0.55 }); SO.face(f, E2(nf, rn, 0, Math.PI * 2, 40), oak, { lum: 0.85, smooth: true });
  f.raw(`<path d="${SO.pd(E2(nf, rn * 0.38, 0, Math.PI * 2, 24))}" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="${SO.pd(E2(nf, rn * 0.2, 0, Math.PI * 2, 20))}" fill="#0c0a08"/>`);
  f.raw(`<path d="${SO.pd(E2(c, R))} ${SO.pd(E2(c, Ri).reverse())}" fill="${oak.mid}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(5)}"/><path d="${SO.pd(E2(c, R, -0.1, Math.PI * 0.6, 30))} ${SO.pd(E2(c, Ri, -0.1, Math.PI * 0.6, 30).reverse())}" fill="url(#${D.hatch})" opacity="0.45"/>`);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.5; f.raw(`<path d="M${f1(c[0] + Math.cos(a) * Ri * cs)} ${f1(c[1] + Math.sin(a) * Ri)} L${f1(c[0] + Math.cos(a + 0.03) * R * cs)} ${f1(c[1] + Math.sin(a + 0.03) * R)}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); SO.rivet(f, [c[0] + Math.cos(a + 0.12) * (R + Ri) / 2 * cs, c[1] + Math.sin(a + 0.12) * (R + Ri) / 2], SO.w(2.6), iron); }
  return { top: [0, 0.66], strike: [0, 0.66], edge: [[-0.2, 0.58], [-0.1, 0.645], [0, 0.66], [0.1, 0.645], [0.2, 0.58]], under: [[-0.18, 0.12], [0.18, 0.12]], drip: [[0, 0.06], [0.15, 0.1]], hole: [-0.1, 0.42, 0.02, 0.03], cut: '#a8845a', fireW: 0.4, fireH: 0.3 }; } });

// ---- KEY: a great iron key: the bow, the collared shank, the bit cut with its wards
def('key', { size: 0.36, Yc: 0.17, look: 0, set: rot([-24, 30]), draw({ f, u, q, v }) {
  const iron = [SO.mat('#55534e', 'metal', { lit: '#a8a49a' }), SO.MAT.brass()][v % 2];
  if (v % 2) ring(f, q(0, 0.31), 0.04 * u, 0.045 * u, SO.w(9), iron); else { for (const a3 of [0, 2.1, 4.2]) { const c3 = q(Math.cos(a3) * 0.02, 0.31 + Math.sin(a3) * 0.02); ring(f, c3, 0.02 * u, 0.02 * u, SO.w(7), iron); } }
  SO.tube(f, p => p, [q(0, 0.265), q(0, 0.03)], SO.w(11), iron, { straight: true });
  for (const y of [0.25, 0.23]) f.raw(`<ellipse cx="${q(0, y)[0]}" cy="${q(0, y)[1]}" rx="${SO.w(10)}" ry="${SO.w(4)}" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  SO.face(f, [q(0, 0.09), q(0.06, 0.09), q(0.06, 0.02), q(0, 0.02)], iron, { lum: 0.7 });
  for (const y of [0.07, 0.045]) f.raw(`<path d="M${q(0.06, y).join(' ')} L${q(0.032, y).join(' ')}" stroke="#120c08" stroke-width="${SO.w(5)}"/>`);
  f.raw(`<ellipse cx="${q(0, 0.15)[0]}" cy="${q(0, 0.15)[1]}" rx="${SO.w(8)}" ry="${SO.w(4)}" fill="#7a3a18" opacity="0.5"/>`);
  return { top: [0, 0.35], strike: [0, 0.35], edge: [[-0.04, 0.31], [-0.03, 0.34], [0, 0.355], [0.03, 0.34], [0.04, 0.31]], under: [[0, 0.02], [0.06, 0.02]], drip: [[0.03, 0.02]], hole: [0.0, 0.31, 0.015, 0.015], cut: '#a8a49a', fireW: 0.3, fireH: 0.4 }; } });

// ---- BANDAGE: a roll of linen bandage, its end hanging, stained where it lay on the wound
def('bandage', { size: 0.36, Yc: 0.1, look: 0.1, set: rot([-8, 10]), draw({ f, u, q, v }) {
  // a linen roll lying on its side, its end showing the wound layers, the free end run out along the ground and turned over, a spot of blood come through
  const lin = SO.mat(['#e8e0c8', '#d8ccae'][v % 2], 'matte', { lit: '#fffaf0' });
  const strip = [q(-0.02, 0.0), q(0.08, 0.0), q(0.16, 0.01), q(0.2, 0.04), q(0.18, 0.06), q(0.15, 0.035), q(0.08, 0.03), q(-0.02, 0.03)];
  part(f, strip, lin.mid, { shade: 0.35 }); for (let k = 1; k < 9; k++) { const a = lerp(q(-0.02, 0.0), q(0.16, 0.01), k / 9), b = lerp(q(-0.02, 0.03), q(0.15, 0.035), k / 9); f.raw(`<path d="M${a.join(' ')} L${b.join(' ')}" stroke="#b8ac90" stroke-width="${SO.w(1)}"/>`); }
  f.raw(`<path d="${SO.sm([q(0.2, 0.04), q(0.18, 0.06), q(0.15, 0.035)], false)}" fill="#c8bca0" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
  SO.tube(f, p => p, [q(-0.14, 0.07), q(-0.02, 0.07)], f1(0.14 * u), lin, { straight: true, cap: 'butt' });
  for (let k = 1; k < 6; k++) { const x = -0.14 + k * 0.02; f.raw(`<path d="M${q(x, 0.135).join(' ')} L${q(x, 0.005).join(' ')}" stroke="#b8ac90" stroke-width="${SO.w(1)}" opacity="0.7"/>`); }
  const e = q(-0.02, 0.07); f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${f1(0.025 * u)}" ry="${f1(0.07 * u)}" fill="${lin.lit}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (let k = 1; k < 5; k++) f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${f1(0.025 * u * k / 5)}" ry="${f1(0.07 * u * k / 5)}" fill="none" stroke="#a89a78" stroke-width="${SO.w(1.2)}"/>`);
  for (const [x, y, r2] of [[0.1, 0.016, 0.014], [0.05, 0.015, 0.008]]) { const p = q(x, y); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r2 * u)}" ry="${f1(r2 * u * 0.6)}" fill="#8a2a1a" opacity="0.75"/>`); }
  return { top: [-0.08, 0.14], strike: [-0.08, 0.14], edge: [[-0.14, 0.14], [-0.1, 0.14], [-0.06, 0.14], [-0.02, 0.14]], under: [[-0.14, 0.0], [-0.02, 0.0]], drip: [[0.19, 0.03], [-0.08, 0.0]], hole: [-0.08, 0.07, 0.02, 0.025], cut: '#fffaf0', fireW: 0.5, fireH: 0.5 }; } });

// ---- BREAD: a round loaf, scored, floured, a piece torn off it
def('bread', { size: 0.2, Yc: 0.08, look: 0.25, set: rot([-8, 10]), draw({ f, u, q, C, v }) {
  // a round loaf: the golden crust, three slashes opened pale in the baking, a dusting of flour, a piece torn away to the crumb
  const crust = ['#b07a3a', '#9a6428', '#c08a48'][v % 3], out = [q(-0.13, 0.02), q(-0.12, 0.08), q(-0.08, 0.13), q(0.0, 0.15), q(0.08, 0.13), q(0.12, 0.08), q(0.13, 0.02), q(0.1, 0.0), q(-0.1, 0.0)];
  part(f, out, crust, { shade: 0.4, hi: 0.22 });
  const clip = SO.clipTo(f, SO.sm(out)); let g = `<path d="${SO.sm([q(0.06, 0.16), q(0.14, 0.1), q(0.14, 0.04), q(0.08, 0.06), q(0.05, 0.11)])}" fill="#ecdcb4" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`;
  for (let k = 0; k < 9; k++) g += `<circle cx="${f1(q(0.08 + (k % 3) * 0.018, 0.07 + Math.floor(k / 3) * 0.022)[0])}" cy="${f1(q(0.08 + (k % 3) * 0.018, 0.07 + Math.floor(k / 3) * 0.022)[1])}" r="${SO.w(2 + (k % 2))}" fill="#b89a68"/>`;
  f.raw(`<g ${clip}>${g}</g>`);
  for (const dx of [-0.06, -0.02, 0.02]) { const a = q(dx - 0.02, 0.07), b = q(dx + 0.03, 0.135); f.raw(`<path d="M${a.join(' ')} Q${f1((a[0] + b[0]) / 2 - SO.w(8))} ${f1((a[1] + b[1]) / 2 - SO.w(4))} ${b.join(' ')} Q${f1((a[0] + b[0]) / 2 + SO.w(8))} ${f1((a[1] + b[1]) / 2 + SO.w(4))} ${a.join(' ')} Z" fill="#e8cf98" stroke="#5a3414" stroke-width="${SO.w(2)}"/>`); }
  for (let k = 0; k < 26; k++) { const p = q(-0.1 + C.r() * 0.16, 0.08 + C.r() * 0.06); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(1.6)}" fill="#f8f0e0" opacity="0.8"/>`); }
  return { top: [0, 0.16], strike: [0, 0.16], edge: [[-0.12, 0.08], [-0.06, 0.135], [0, 0.15], [0.06, 0.14], [0.12, 0.08]], under: [[-0.1, 0.0], [0.1, 0.0]], drip: [[0, 0.0]], hole: [-0.04, 0.06, 0.02, 0.016], cut: '#e0c890', fireW: 0.7, fireH: 0.7 }; } });

// ---- BELLOWS: a pair of bellows: two shaped boards, the leather between them pleated, the iron nozzle, handles
def('bellows', { size: 0.42, Yc: 0.14, look: 0, set: rot([-14, 12, -20]), draw({ f, u, q, v }) {
  // seen from the side: the two shaped boards hinged at the nozzle, the leather pleated between them, the handles
  const oak = SO.mat(['#6e4e30', '#5a3e26'][v % 2], 'matte', { lit: '#a8845a' }), lea = ['#5a3a24', '#4a2e1e'][v % 2], iron = SO.MAT.darkIron(), br = SO.MAT.brass();
  const gus = [q(-0.08, 0.13), q(0.0, 0.17), q(0.08, 0.2), q(0.15, 0.22), q(0.15, 0.04), q(0.08, 0.05), q(0.0, 0.08), q(-0.08, 0.11)];
  part(f, gus, lea, { shade: 0.4, hi: 0.12 });
  for (let k = 0; k < 7; k++) { const x = -0.04 + k * 0.03, yt = 0.15 + k * 0.011, yb = 0.09 - k * 0.007, pts = []; for (let j = 0; j <= 6; j++) pts.push(q(x + (j % 2 ? 0.012 : 0), yt - (yt - yb) * j / 6)); fold(f, pts, '#1a0e08', 2); fold(f, pts.map(p => [p[0] + SO.w(3), p[1]]), '#9a7a54', 1); }
  SO.slab(f, [q(-0.09, 0.135), q(0.24, 0.245), q(0.245, 0.225), q(-0.09, 0.12)], [SO.w(4), SO.w(-6)], oak, { frontLum: 0.78 });
  SO.slab(f, [q(-0.09, 0.115), q(0.24, 0.035), q(0.245, 0.015), q(-0.09, 0.1)], [SO.w(4), SO.w(-6)], oak, { frontLum: 0.6 });
  for (const [a, b] of [[q(0.2, 0.235), q(0.3, 0.27)], [q(0.2, 0.025), q(0.3, -0.01)]]) { SO.tube(f, p => p, [a, b], SO.w(14), oak, { straight: true }); f.raw(`<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${SO.w(11)}" fill="${oak.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); }
  for (const p of [q(0.0, 0.16), q(0.1, 0.19), q(0.0, 0.085), q(0.1, 0.06)]) SO.rivet(f, p, SO.w(3.4), br);
  SO.slab(f, [q(-0.1, 0.135), q(-0.22, 0.118), q(-0.22, 0.108), q(-0.1, 0.095)], [SO.w(3), SO.w(-3)], iron, { frontLum: 0.6 });
  SO.slab(f, [q(-0.08, 0.14), q(-0.11, 0.14), q(-0.11, 0.09), q(-0.08, 0.09)], [SO.w(3), SO.w(-3)], br, { frontLum: 0.85 });
  return { top: [0.05, 0.2], strike: [0.05, 0.2], edge: [[-0.09, 0.135], [0.0, 0.175], [0.08, 0.205], [0.16, 0.23], [0.24, 0.245]], under: [[-0.09, 0.1], [0.24, 0.015]], drip: [[-0.22, 0.113]], hole: [0.07, 0.13, 0.025, 0.03], cut: '#a8845a', fireW: 0.4, fireH: 0.4 }; } });

// ---- SNUFFER: a candle snuffer: its brass cone on a long handle; a candle just put out, smoke from its wick
def('snuffer', { size: 0.4, Yc: 0.16, look: 0.1, set: rot([-24, 30, -16]), draw({ f, u, q, v }) {
  const br = [SO.MAT.brass(), SO.MAT.pewter(), SO.MAT.darkIron()][v % 3];
  SO.tube(f, p => p, [q(0.02, 0.1), q(0.3, 0.12)], SO.w(9), br, { straight: true });
  turned(f, q, u, [[0.004, 0.16], [0.012, 0.15], [0.03, 0.1], [0.034, 0.09]], br, { t: -0.3, mouth: 'open', lip: SO.w(3), inside: '#120c08' });
  turned(f, q, u, [[0.008, 0.13], [0.014, 0.12], [0.012, 0.11]], br, { t: 0.3, top: 'flat', dx: 0.3 });
  return { top: [0.0, 0.16], strike: [0, 0.16], edge: [[-0.03, 0.1], [-0.015, 0.14], [0, 0.16], [0.015, 0.14], [0.03, 0.1]], under: [[0.05, 0.1], [0.28, 0.115]], drip: [[0, 0.085]], hole: [0.15, 0.11, 0.006, 0.01], cut: br.lit, fireW: 0.2, fireH: 0.4 }; },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const b = C.rotPt(C.P(0, 0.17, C.Z)); C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} c-12 -20 14 -36 0 -60 s12 -30 -4 -56" stroke="#8a8680" stroke-width="4" fill="none" opacity="0.55" stroke-linecap="round"/>`); } } });

// ---- SPECTACLES: a pair of rivet spectacles, two horn rims on a rivet, their lenses catching the light
def('spectacles', { size: 0.22, Yc: 0.1, look: 0.1, set: rot([-10, 14, -18]), draw({ f, u, q, v }) {
  const rim = [SO.mat('#4a3a2a', 'metal', { lit: '#a8906a' }), SO.MAT.brass(), SO.mat('#2a2420', 'metal', { lit: '#7a6a5a' })][v % 3];
  for (const [x, a] of [[-0.055, 0.25], [0.055, -0.25]]) { const c = q(x, 0.06), R = 0.045 * u; f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R)}" ry="${f1(R * 0.95)}" fill="#c8d8d8" opacity="0.28"/><path d="M${f1(c[0] - R * 0.5)} ${f1(c[1] - R * 0.5)} q${f1(R * 0.3)} ${f1(-R * 0.3)} ${f1(R * 0.7)} ${f1(-R * 0.25)}" stroke="#ffffff" stroke-width="${SO.w(3)}" fill="none" opacity="0.8"/>`); ring(f, c, R, R * 0.95, SO.w(9), rim); }
  SO.tube(f, p => p, [q(-0.012, 0.09), q(0, 0.11), q(0.012, 0.09)], SO.w(8), rim);   // the bridge, riveted
  SO.rivet(f, q(0, 0.11), SO.w(4), SO.MAT.brass());
  return { top: [0, 0.11], strike: [0, 0.11], edge: [[-0.1, 0.06], [-0.055, 0.105], [0, 0.11], [0.055, 0.105], [0.1, 0.06]], under: [[-0.09, 0.02], [0.09, 0.02]], drip: [[-0.055, 0.015], [0.055, 0.015]], hole: [0.055, 0.06, 0.02, 0.02], cut: '#e8f0f0', fireW: 0.5, fireH: 0.6 }; } });

// ---- MUSHROOM / PUFFBALL: toadstools growing in a clump from a lump of earth and moss; or a puffball, its skin cracked
const shroom = puff => ({ f, u, q, C, v }) => {
  part(f, [q(-0.1, 0.03), q(-0.05, 0.05), q(0.04, 0.05), q(0.1, 0.03), q(0.08, -0.01), q(-0.08, -0.01)], '#3a2e20', { shade: 0.4 });
  for (let k = 0; k < 8; k++) { const p = q(-0.08 + k * 0.022, 0.045); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(-2)} ${SO.w(-6)} M${f1(p[0] + SO.w(4))} ${f1(p[1])} l${SO.w(2)} ${SO.w(-7)}" stroke="#4a6a3a" stroke-width="${SO.w(2)}"/>`); }
  if (puff) { // three puffballs of a size, their white skins freckled and cracking, the biggest split at the top and smoking its spores
    for (const [x, rr, k0] of [[-0.06, 0.04, 0], [0.07, 0.035, 1], [0.0, 0.065, 2]]) { const c = q(x, 0.03 + rr * 0.9), pts = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, m = 1 + 0.05 * Math.sin(a * 4 + k0); return [c[0] + Math.cos(a) * rr * u * m, c[1] + Math.sin(a) * rr * u * 0.85 * m]; });
      part(f, pts, ['#e8e0cc', '#d8ccb0', '#c8b48c'][(v + k0) % 3], { shade: 0.35, hi: 0.3 });
      for (let k = 0; k < 10; k++) { const a = C.r() * Math.PI * 2, d = C.r() * 0.7; f.raw(`<circle cx="${f1(c[0] + Math.cos(a) * d * rr * u)}" cy="${f1(c[1] + Math.sin(a) * d * rr * u * 0.8)}" r="${SO.w(2)}" fill="#8a7a5a" opacity="0.7"/>`); }
      if (k0 === 2) f.raw(`<path d="M${f1(c[0] - rr * u * 0.3)} ${f1(c[1] - rr * u * 0.75)} l${f1(rr * u * 0.15)} ${f1(rr * u * 0.12)} l${f1(rr * u * 0.15)} ${f1(-rr * u * 0.1)} l${f1(rr * u * 0.15)} ${f1(rr * u * 0.1)}" stroke="${INK}" stroke-width="${SO.w(2.4)}" fill="#3a2a1a"/>`); }
    const sp = q(0.0, 0.16); for (let k = 0; k < 7; k++) f.raw(`<circle cx="${f1(sp[0] + (k - 3) * SO.w(6) + k * k * 0.4)}" cy="${f1(sp[1] - k * SO.w(9))}" r="${f1(SO.w(5 + k * 2.4))}" fill="#8a7650" opacity="${(0.35 - k * 0.04).toFixed(2)}"/>`);
    return { top: [0, 0.16], strike: [0, 0.16], edge: [[-0.1, 0.08], [-0.05, 0.12], [0, 0.16], [0.05, 0.12], [0.1, 0.07]], under: [[-0.08, 0.0], [0.08, 0.0]], drip: [[0, -0.01]], hole: [0.0, 0.09, 0.02, 0.02], cut: '#e8e0cc', fireW: 0.6, fireH: 0.6 }; }
  const caps = ['#8a2a1a', '#c8a050', '#6a5a3a'][v % 3];
  for (const [x, h, r2, tilt] of [[-0.05, 0.12, 0.045, -0.2], [0.03, 0.17, 0.06, 0.15], [0.07, 0.08, 0.03, 0.3]]) { const b = q(x, 0.04), tp = q(x + tilt * 0.05, 0.04 + h); f.raw(`<path d="${SO.pd([[b[0] - SO.w(6), b[1]], [tp[0] - SO.w(5), tp[1]], [tp[0] + SO.w(5), tp[1]], [b[0] + SO.w(6), b[1]]])}" fill="#e8e0c8" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    const cap = [[tp[0] - r2 * u, tp[1] + SO.w(4)], [tp[0] - r2 * u * 0.8, tp[1] - r2 * u * 0.5], [tp[0], tp[1] - r2 * u * 0.75], [tp[0] + r2 * u * 0.8, tp[1] - r2 * u * 0.5], [tp[0] + r2 * u, tp[1] + SO.w(4)]];
    part(f, cap, caps, { shade: 0.45, hi: 0.18 }); f.raw(`<path d="M${f1(tp[0] - r2 * u)} ${f1(tp[1] + SO.w(4))} Q${f1(tp[0])} ${f1(tp[1] + SO.w(10))} ${f1(tp[0] + r2 * u)} ${f1(tp[1] + SO.w(4))}" fill="#d8ccaa" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
    if (v % 3 === 0) for (let k = 0; k < 4; k++) f.raw(`<circle cx="${f1(tp[0] + (k - 1.5) * r2 * u * 0.4)}" cy="${f1(tp[1] - r2 * u * (0.3 + (k % 2) * 0.15))}" r="${SO.w(3)}" fill="#f4ecd8"/>`); }
  return { top: [0.03, 0.22], strike: [0.03, 0.22], edge: [[-0.09, 0.16], [-0.05, 0.19], [0.0, 0.22], [0.04, 0.23], [0.09, 0.21]], under: [[-0.1, 0.0], [0.1, 0.0]], drip: [[0, -0.01]], hole: [-0.06, 0.03, 0.015, 0.012], cut: '#e8e0c8', fireW: 0.6, fireH: 0.6 }; };
def('mushroom', { size: 0.26, Yc: 0.1, look: 0.1, draw: shroom(false) });
def('puffball', { size: 0.22, Yc: 0.09, look: 0.1, draw: shroom(true) });

// ---- SHELL: a scallop shell (the pilgrim's), its ribs fanning from the hinge, the ears
def('shell', { size: 0.24, Yc: 0.11, look: 0.05, set: rot([-14, 18, -6]), draw({ f, u, q, v }) {
  const col = ['#e8d8b8', '#d8b890', '#c8a8a0'][v % 3], pts = [q(-0.02, 0.0), q(-0.1, 0.08), q(-0.12, 0.16), q(-0.08, 0.21), q(0.0, 0.225), q(0.08, 0.21), q(0.12, 0.16), q(0.1, 0.08), q(0.02, 0.0)];
  part(f, [q(-0.03, 0.0), q(-0.05, -0.02), q(0.05, -0.02), q(0.03, 0.0)], mix(col, '#8a6a4a', 0.3), { shade: 0.4 });
  part(f, pts, col, { shade: 0.45, hi: 0.15 });
  for (let k = 0; k < 11; k++) { const a = Math.PI * (0.15 + 0.7 * k / 10), e = q(Math.cos(a) * 0.12, 0.005 + Math.sin(a) * 0.215); f.raw(`<path d="M${q(0, 0.005).join(' ')} L${f1(e[0])} ${f1(e[1])}" stroke="${mix(col, '#5a3a20', 0.5)}" stroke-width="${SO.w(2.4)}"/><path d="M${q(0.003, 0.008).join(' ')} L${f1(e[0] + SO.w(3))} ${f1(e[1])}" stroke="#fff8e8" stroke-width="${SO.w(1.4)}" opacity="0.7"/>`); }
  for (let k = 1; k < 4; k++) f.raw(`<path d="${SO.sm(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * i / 8); return q(Math.cos(a) * 0.12 * k / 4, 0.005 + Math.sin(a) * 0.215 * k / 4); }), false)}" stroke="${mix(col, '#5a3a20', 0.4)}" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`);
  return { top: [0, 0.22], strike: [0, 0.22], edge: [[-0.12, 0.16], [-0.08, 0.21], [0, 0.225], [0.08, 0.21], [0.12, 0.16]], under: [[-0.1, 0.08], [0.1, 0.08]], drip: [[0, -0.02], [-0.1, 0.07]], hole: [0.03, 0.12, 0.025, 0.025], cut: '#fff8e8', fireW: 0.5, fireH: 0.6 }; } });

// ---- WAX TABLET: a pair of wooden tablets hinged with cord, their wax faces written with a stylus, the stylus
def('waxtablet', { size: 0.3, Yc: 0.13, look: 0.15, set: rot([-10, 12, -16]), draw({ f, u, q, v }) {
  const oak = SO.MAT.oak(), wax = ['#3a2a1a', '#5a4a1a', '#2a2a2a'][v % 3];
  for (const [x0, lum] of [[-0.21, 0.5], [0.0, 0.8]]) { const fr = [q(x0, 0.26), q(x0 + 0.2, 0.26), q(x0 + 0.2, 0.0), q(x0, 0.0)]; SO.slab(f, fr, [SO.w(8), SO.w(-6)], oak, { frontLum: lum });
    f.raw(`<path d="${SO.pd([q(x0 + 0.02, 0.24), q(x0 + 0.18, 0.24), q(x0 + 0.18, 0.02), q(x0 + 0.02, 0.02)])}" fill="${wax}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    for (let k = 0; k < 6; k++) { const y = 0.21 - k * 0.035, pts = []; for (let x = x0 + 0.035; x < x0 + 0.165; x += 0.008) pts.push(q(x, y + Math.sin(x * 700 + k) * 0.004)); f.raw(`<path d="${SO.pd(pts, false)}" stroke="${mix(wax, '#e8d8a8', 0.5)}" stroke-width="${SO.w(1.6)}" fill="none"/>`); } }
  for (const y of [0.06, 0.2]) cordLine(f, [q(-0.012, y), q(0, y + 0.012), q(0.012, y)], SO.w(4), '#8a6a3a');
  SO.tube(f, p => p, [q(0.04, -0.03), q(0.2, 0.05)], SO.w(8), SO.MAT.bronze(), { straight: true });
  return { top: [0, 0.26], strike: [0, 0.26], edge: [[-0.21, 0.26], [-0.1, 0.26], [0, 0.26], [0.1, 0.26], [0.2, 0.26]], under: [[-0.21, 0.0], [0.2, 0.0]], drip: [[-0.1, 0.0], [0.1, 0.0]], hole: [0.1, 0.13, 0.03, 0.03], cut: '#a8845a' }; } });

// ---- ORRERY: a brass orrery: the sun on its pillar, the planets on their arms round it, a ring of the zodiac
def('orrery', { size: 0.4, Yc: 0.18, look: 0.25, draw({ f, u, q, v }) {
  const br = SO.MAT.brass(), t = 0.3;
  turned(f, q, u, [[0.04, 0.05], [0.06, 0.03], [0.08, 0.0]], SO.MAT.oak(), { t, top: 'flat' });
  SO.tube(f, p => p, [q(0, 0.05), q(0, 0.2)], SO.w(10), br, { straight: true });
  ring(f, q(0, 0.2), 0.17 * u, 0.17 * u * t, SO.w(7), br);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, p = [q(0, 0.2)[0] + Math.cos(a) * 0.17 * u, q(0, 0.2)[1] + Math.sin(a) * 0.17 * u * t]; f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(3)}" fill="${br.lit}" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
  const planets = [[0.06, 0.4, '#8a8a8a', 0.012], [0.1, 2.2, '#c8a060', 0.016], [0.14, 4.0, '#4a6a9a', 0.018], [0.12, 5.3, '#a84a2a', 0.014]];
  for (const [rr, a, col, ps] of planets.slice(0, 3 + v % 2)) { const p = [q(0, 0.2)[0] + Math.cos(a + v) * rr * u, q(0, 0.2)[1] + Math.sin(a + v) * rr * u * t]; SO.tube(f, z => z, [q(0, 0.2), p], SO.w(4), br, { straight: true }); SO.tube(f, z => z, [p, [p[0], p[1] - 0.04 * u]], SO.w(4), br, { straight: true }); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1] - 0.04 * u)}" r="${f1(ps * u)}" fill="${col}" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${f1(p[0] - ps * u * 0.35)}" cy="${f1(p[1] - 0.04 * u - ps * u * 0.35)}" r="${f1(ps * u * 0.3)}" fill="#fff" opacity="0.6"/>`); }
  f.raw(`<circle cx="${q(0, 0.24)[0]}" cy="${q(0, 0.24)[1]}" r="${f1(0.035 * u)}" fill="#e8b840" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, c = q(0, 0.24); f.raw(`<path d="M${f1(c[0] + Math.cos(a) * 0.04 * u)} ${f1(c[1] + Math.sin(a) * 0.04 * u)} l${f1(Math.cos(a) * 0.015 * u)} ${f1(Math.sin(a) * 0.015 * u)}" stroke="#c8902a" stroke-width="${SO.w(3)}"/>`); }
  return { top: [0, 0.28], strike: [0, 0.28], edge: [[-0.17, 0.2], [-0.085, 0.24], [0, 0.25], [0.085, 0.24], [0.17, 0.2]], under: [[-0.16, 0.19], [0.16, 0.19]], drip: [[0, 0.0]], hole: [0.0, 0.24, 0.015, 0.015], cut: br.lit, fireW: 0.4, fireH: 0.4 }; } });

// ---- ICICLES: icicles hanging from the end of a frozen beam, a rind of rime along it
def('icicles', { size: 0.42, Yc: 0.22, look: 0, set: rot([-4, 6, -8]), draw({ f, u, q, C, v }) {
  const oak = SO.mat('#4a3a2a', 'matte', { lit: '#8a7458' });
  SO.slab(f, [q(-0.24, 0.42), q(0.24, 0.42), q(0.24, 0.35), q(-0.24, 0.35)], [SO.w(16), SO.w(-10)], oak, { frontLum: 0.6 });
  for (let k = 0; k < 4; k++) f.raw(`<path d="M${q(-0.23, 0.41 - k * 0.018).join(' ')} Q${q(0, 0.4 - k * 0.018).join(' ')} ${q(0.23, 0.41 - k * 0.018).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.5"/>`);
  return { top: [0, 0.42], strike: [0, 0.42], edge: [[-0.24, 0.42], [-0.12, 0.425], [0, 0.42], [0.12, 0.425], [0.24, 0.42]], under: [[-0.24, 0.35], [0.24, 0.35]], drip: [[-0.1, 0.1], [0.08, 0.15]], hole: [0.0, 0.385, 0.02, 0.02], cut: '#8a7458', noFxIcicles: true }; },
  after(C, A, course) { C.layer('fx'); const k = C.K(C.Z), a = C.rotPt(C.P(-0.23, 0.35, C.Z)), b = C.rotPt(C.P(0.23, 0.35, C.Z)); C.raw(FX.icicles(C.r, a, b, 11, k * 0.3) + FX.rime(C.r, [C.P(-0.24, 0.42, C.Z), C.P(0, 0.42, C.Z), C.P(0.24, 0.42, C.Z)].map(C.rotPt), { w: 5, len: 18 })); } });

// ---- ROBE: a monk's or a scholar's robe laid out: the hood, the wide sleeves, the cord at the waist, the hem
def('robe', { size: 0.6, Yc: 0.28, look: 0, set: rot([-4, 6, -8]), draw({ f, u, q, v }) {
  const cloth = ['#4a3a2a', '#2e2a2c', '#5a2a2a'][v % 3], dk = mix(cloth, '#0a0604', 0.55), lt = mix(cloth, '#f0e0c0', 0.25);
  const body = [q(-0.05, 0.56), q(0.05, 0.56), q(0.12, 0.5), q(0.26, 0.4), q(0.28, 0.3), q(0.18, 0.3), q(0.14, 0.38), q(0.16, 0.0), q(-0.16, 0.0), q(-0.14, 0.38), q(-0.18, 0.3), q(-0.28, 0.3), q(-0.26, 0.4), q(-0.12, 0.5)];
  part(f, body, cloth, { shade: 0.5, hi: 0.1 });
  part(f, [q(-0.08, 0.56), q(0.08, 0.56), q(0.06, 0.48), q(0.0, 0.46), q(-0.06, 0.48)], mix(cloth, '#0a0604', 0.25), { shade: 0.4 });   // the hood lying back
  for (const [x0, x1] of [[-0.1, -0.13], [-0.04, -0.05], [0.04, 0.05], [0.1, 0.13]]) { fold(f, [q(x0, 0.28), q((x0 + x1) / 2, 0.15), q(x1, 0.01)], dk, 2.6); fold(f, [q(x0 + 0.012, 0.28), q((x0 + x1) / 2 + 0.012, 0.15), q(x1 + 0.012, 0.02)], lt, 1.4); }
  cordLine(f, [q(-0.15, 0.3), q(0, 0.29), q(0.15, 0.3)], SO.w(6), '#c8b48a'); cordLine(f, [q(0.03, 0.29), q(0.05, 0.18), q(0.04, 0.1)], SO.w(5), '#c8b48a');
  f.stitches([q(-0.16, 0.02), q(0, 0.012), q(0.16, 0.02)], lt, 1.4);
  return { top: [0, 0.56], strike: [0, 0.56], edge: [[-0.26, 0.4], [-0.12, 0.5], [0, 0.56], [0.12, 0.5], [0.26, 0.4]], under: [[-0.28, 0.3], [-0.18, 0.3]], drip: [[0, 0.0], [-0.12, 0.0]], hole: [-0.06, 0.18, 0.04, 0.05], cut: lt }; } });

// ---- COLUMN: a stone column: base, shaft in drums, a carved capital, broken (some)
def('column', { size: 0.66, Yc: 0.3, look: 0.1, set: rot([0, 4, -4]), draw({ f, u, q, v }) {
  const st = SO.mat(['#8a867a', '#7a6e5e', '#9a9488'][v % 3], 'matte', { lit: '#d8d0c0' }), t = 0.2, H = v % 2 ? 0.48 : 0.6;
  turned(f, q, u, [[0.12, 0.06], [0.13, 0.04], [0.14, 0.0]], st, { t, top: 'flat' });
  const b = turned(f, q, u, [[0.075, H], [0.08, H * 0.5], [0.085, 0.06]], st, { t, top: v % 2 ? null : 'flat' });
  for (let k = 1; k < 4; k++) SO.line(f, b.ring(0.06 + (H - 0.06) * k / 4, 0.001), 2, INK, { op: 0.6 });
  for (let k = -3; k <= 3; k++) SO.line(f, [b.at(k / 4, H - 0.01), b.at(k / 4, 0.07)], 1.4, mix(st.base, INK, 0.5), { op: 0.5 });   // the fluting
  if (v % 2) { const top = [b.at(-1, H), b.at(-0.4, H + 0.03), b.at(0.1, H - 0.02), b.at(0.6, H + 0.02), b.at(1, H)]; f.raw(`<path d="${SO.pd(top, false)}" stroke="${INK}" stroke-width="${SO.w(4)}" fill="none"/>`); }
  else { turned(f, q, u, [[0.13, H + 0.06], [0.13, H + 0.05], [0.1, H + 0.02], [0.08, H]], st, { t, top: 'flat' }); for (let k = -3; k <= 3; k++) { const p = b.at(k / 4, H); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} q${SO.w(6)} ${SO.w(-20)} ${SO.w(16)} ${SO.w(-30)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`); } }
  return { top: [0, H + 0.06], strike: [0, H + 0.06], edge: [[-0.13, H + 0.06], [-0.06, H + 0.07], [0, H + 0.075], [0.06, H + 0.07], [0.13, H + 0.06]], under: [[-0.13, H + 0.04], [0.13, H + 0.04]], drip: [[0, 0.0]], hole: [0.03, H * 0.5, 0.03, 0.04], cut: st.lit, fireW: 0.3, fireH: 0.3 }; } });

// ---- ORGAN PIPES: a rank of pipes of tin and lead, their mouths, ranged in a wooden case
def('organpipes', { size: 0.6, Yc: 0.28, look: 0, draw({ f, u, q, v }) {
  const tin = SO.mat('#8a8c86', 'metal', { lit: '#e0e0d8' }), oak = SO.MAT.oak();
  SO.slab(f, [q(-0.24, 0.12), q(0.24, 0.12), q(0.24, 0.0), q(-0.24, 0.0)], [SO.w(12), SO.w(-8)], oak, { frontLum: 0.7 });
  const n = 7; for (let k = 0; k < n; k++) { const x = -0.18 + k * 0.06, h = 0.2 + 0.36 * (1 - Math.abs(k - 3) / 3.5) * (0.85 + (k % 2) * 0.15), r = 0.022;
    turned(f, q, u, [[r, 0.12 + h], [r, 0.12 + 0.06], [r * 0.4, 0.12]], tin, { t: 0.25, top: 'open', lip: SO.w(3), inside: '#120c08', dx: x });
    const m = q(x, 0.12 + 0.08); f.raw(`<path d="M${f1(m[0] - r * u * 0.6)} ${f1(m[1])} L${f1(m[0] + r * u * 0.6)} ${f1(m[1])} L${f1(m[0] + r * u * 0.4)} ${f1(m[1] - 0.025 * u)} L${f1(m[0] - r * u * 0.4)} ${f1(m[1] - 0.025 * u)} Z" fill="#120c08" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  return { top: [0, 0.68], strike: [0, 0.68], edge: [[-0.18, 0.4], [-0.06, 0.6], [0, 0.68], [0.06, 0.6], [0.18, 0.4]], under: [[-0.24, 0.0], [0.24, 0.0]], drip: [[-0.1, 0.0], [0.1, 0.0]], hole: [0.0, 0.4, 0.015, 0.03], cut: tin.lit, fireW: 0.4, fireH: 0.3 }; } });
