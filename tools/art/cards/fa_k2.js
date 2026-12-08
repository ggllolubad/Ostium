// The kinds of object, batch 5 (2026-12-07): hood, sponge, spoon, funnel, shard, bell, hourglass, oil lamp, book,
// kettle, coffin, boot, breastplate, aspergillum
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF } = require('./fa_core');
const fold = (f, pts, col, w = 2) => f.raw(`<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`);

// ---- HOOD: a woollen cowl with its shoulder cape, empty, the dark of its opening; colours by card
def('hood', { size: 0.5, Yc: 0.24, look: 0, draw({ f, u, q, C, v }) {
  const cols = ['#5a4430', '#2e2a2c', '#6a6a5e', '#6a2a1e', '#3e3a2a', '#4a3a4a', '#7a6a4a'], cloth = cols[v];
  const body = [q(0.02, 0.5), q(0.1, 0.42), q(0.14, 0.32), q(0.15, 0.22), q(0.22, 0.14), q(0.27, 0.06), q(0.25, 0.0), q(0.15, 0.02), q(0.05, -0.005), q(-0.06, 0.01), q(-0.16, -0.005), q(-0.26, 0.03), q(-0.26, 0.1), q(-0.19, 0.17), q(-0.14, 0.25), q(-0.13, 0.35), q(-0.08, 0.44)];
  part(f, body, cloth, { shade: 0.5, hi: 0.12, inkW: 1.8, inkHeavy: 3.4 });
  // the opening: a deep oval, its far inside dark, the near rim's thickness lit
  const op = [q(-0.08, 0.36), q(-0.03, 0.4), q(0.04, 0.38), q(0.08, 0.3), q(0.07, 0.2), q(0.02, 0.15), q(-0.05, 0.17), q(-0.09, 0.26)];
  f.raw(`<path d="${SO.sm(op)}" fill="#0c0806" stroke="${INK}" stroke-width="${SO.w(3)}"/><path d="${SO.sm(op.slice(4, 8), false)}" stroke="${mix(cloth, '#f0e0c0', 0.3)}" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`);
  // the folds: from the crown round the face, and hanging down the cape
  const dk = mix(cloth, '#0a0604', 0.55), lt = mix(cloth, '#f0e0c0', 0.25);
  fold(f, [q(0.0, 0.46), q(0.08, 0.38), q(0.11, 0.26)], dk, 2.6); fold(f, [q(-0.05, 0.44), q(-0.11, 0.34)], dk, 2.2);
  for (const [x0, x1] of [[-0.18, -0.2], [-0.08, -0.1], [0.1, 0.14], [0.19, 0.22]]) { fold(f, [q(x0, 0.13), q((x0 + x1) / 2 + 0.01, 0.07), q(x1, 0.01)], dk, 2.6); fold(f, [q(x0 + 0.015, 0.13), q((x0 + x1) / 2 + 0.025, 0.07), q(x1 + 0.015, 0.02)], lt, 1.6); }
  // the hem stitched, a patch on the cape, a cord at the throat
  f.stitches([q(-0.25, 0.04), q(-0.1, 0.012), q(0.05, 0.008), q(0.2, 0.02)], mix(cloth, '#f0e0c0', 0.4), 1.4);
  if (v % 2) { const p = [q(0.08, 0.1), q(0.15, 0.1), q(0.15, 0.05), q(0.08, 0.05)]; f.raw(`<path d="${SO.pd(p)}" fill="${mix(cloth, '#8a7a5a', 0.5)}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); f.stitches([...p, p[0]], '#c8b088', 1.2); }
  cordLine(f, [q(-0.08, 0.15), q(0.0, 0.13), q(0.07, 0.15)], SO.w(4), '#a08a5a'); cordLine(f, [q(0.0, 0.13), q(0.01, 0.06)], SO.w(4), '#a08a5a');
  return { top: [0, 0.48], strike: [0.02, 0.5], edge: [[-0.13, 0.35], [-0.08, 0.44], [0.02, 0.5], [0.1, 0.42], [0.14, 0.32]], under: [[-0.24, 0.02], [0.22, 0.01]], drip: [[-0.2, 0.0], [0.15, 0.02]], hole: [-0.16, 0.08, 0.035, 0.03], cut: mix(cloth, '#e8d8b8', 0.4) }; } });

// ---- SPONGE: a sea sponge, its body pored and channelled, darker where it is soaked
def('sponge', { size: 0.16, Yc: 0.07, look: 0.15, draw({ f, u, q, C, v }) {
  const col = ['#b8945a', '#a8844a', '#c8a468', '#9a7a48', '#b08a50'][v % 5], pts = [];
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, m = 1 + 0.12 * Math.sin(a * 3 + v) + 0.08 * Math.sin(a * 7 + v * 2); pts.push(q(Math.cos(a) * 0.1 * m, 0.07 + Math.sin(a) * 0.07 * m)); }
  part(f, pts, col, { shade: 0.55, hi: 0.16, inkW: 1.6, inkHeavy: 3 });
  // the pores: oscula on top (big), small pores everywhere, each a dark hole with its lit lower lip
  const clip = SO.clipTo(f, SO.sm(pts)); let g = '';
  for (let k = 0; k < 70; k++) { const x = (C.r() - 0.5) * 0.19, y = 0.07 + (C.r() - 0.5) * 0.13; if ((x / 0.1) ** 2 + ((y - 0.07) / 0.07) ** 2 > 0.8) continue; const big = k < 8, c = q(x, y), rx = SO.w(big ? 12 + C.r() * 6 : 5 + C.r() * 5), ry = rx * (0.6 + C.r() * 0.3);
    g += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${mix(col, '#1a0e06', 0.75)}"/><path d="M${f1(c[0] - rx)} ${f1(c[1] + ry * 0.2)} Q${f1(c[0])} ${f1(c[1] + ry * 1.3)} ${f1(c[0] + rx)} ${f1(c[1] + ry * 0.2)}" stroke="${mix(col, '#fff4d8', 0.45)}" stroke-width="${SO.w(1.4)}" fill="none"/>`; }
  g += `<path d="${SO.sm(pts)}" transform="translate(${f1(0.03 * u)},${f1(0.03 * u)})" fill="${mix(col, '#2a1808', 0.5)}" opacity="0.45"/>`;
  f.raw(`<g ${clip}>${g}</g>`);
  return { top: [0, 0.14], strike: [0, 0.14], edge: [[-0.09, 0.1], [-0.05, 0.13], [0, 0.14], [0.05, 0.13], [0.09, 0.1]], under: [[-0.08, 0.02], [0.08, 0.02]], drip: [[0.0, 0.0], [-0.06, 0.01], [0.06, 0.01]], hole: [0.02, 0.07, 0.022, 0.02], cut: mix(col, '#fff', 0.3), fireW: 0.7, fireH: 0.8 }; } });

// ---- SPOON: a spoon of horn, pewter or wood, its bowl holding a dose; a knop at its handle's end
def('spoon', { size: 0.3, Yc: 0.15, look: 0.1, set: v => ({ rot: [-34, 28, -42, 36, -24][v % 5] }), draw({ f, u, q, C, v, course }) {
  const m = [SO.mat('#8a8c86', 'metal', { lit: '#dcdcd4' }), SO.mat('#6e4e30', 'matte', { lit: '#a8845a' }), SO.mat('#5a4a3a', 'metal', { lit: '#c8b090' })][v % 3];
  // the handle, tapering, a knop at its end (a ball, an acorn, a seal)
  const h0 = q(0, 0.11), h1 = q(0, 0.28); f.raw(`<path d="${SO.pd([[h0[0] - SO.w(6), h0[1]], [h1[0] - SO.w(10), h1[1]], [h1[0] + SO.w(10), h1[1]], [h0[0] + SO.w(6), h0[1]]])}" fill="${m.mid}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><path d="M${f1(h0[0] - SO.w(3))} ${f1(h0[1] - SO.w(6))} L${f1(h1[0] - SO.w(6))} ${f1(h1[1] + SO.w(6))}" stroke="${m.lit}" stroke-width="${SO.w(2.4)}"/>`);
  turned(f, q, u, v % 2 ? [[0.004, 0.31], [0.012, 0.3], [0.014, 0.29], [0.012, 0.28]] : [[0.006, 0.305], [0.013, 0.298], [0.016, 0.29], [0.013, 0.282]], m, { t: 0.3, top: 'flat' });
  // the bowl: a fig-shaped dish seen from above, its inside shaded toward the light's side, the dose in it
  const bw = 0.04, bh = 0.06, bc = q(0, 0.06), bowl = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, s = Math.sin(a) > 0 ? 1 : 0.8; bowl.push([bc[0] + Math.cos(a) * bw * u * (Math.sin(a) > 0 ? 1 : 0.86), bc[1] + Math.sin(a) * bh * u * s]); }
  f.raw(`<path d="${SO.sm(bowl)}" fill="${m.sh}" stroke="${INK}" stroke-width="${SO.w(4)}"/><path d="${SO.sm(bowl.map(p => [bc[0] + (p[0] - bc[0]) * 0.82, bc[1] + (p[1] - bc[1]) * 0.82 + SO.w(2)]))}" fill="${m.mid}"/><path d="${SO.sm(bowl.slice(2, 12).map(p => [bc[0] + (p[0] - bc[0]) * 0.8, bc[1] + (p[1] - bc[1]) * 0.8]), false)}" stroke="${m.lit}" stroke-width="${SO.w(3)}" fill="none"/>`);
  const dose = { toxin: '#7a8a2a', void: '#2a1838', fire: '#c8541a', frost: '#c8dce8', water: '#5f9ac8' }[course] || ['#5a2a1a', '#e8e0c8', '#3a5a2a', '#8a1a12', '#c8a040'][v % 5];
  f.raw(`<ellipse cx="${f1(bc[0])}" cy="${f1(bc[1] + SO.w(3))}" rx="${f1(bw * u * 0.6)}" ry="${f1(bh * u * 0.5)}" fill="${dose}" stroke="${mix(dose, INK, 0.5)}" stroke-width="${SO.w(1.6)}"/><ellipse cx="${f1(bc[0] - bw * u * 0.2)}" cy="${f1(bc[1] - bh * u * 0.15)}" rx="${f1(bw * u * 0.15)}" ry="${f1(bh * u * 0.08)}" fill="#fff" opacity="0.7"/>`);
  return { top: [0, 0.08], strike: [0, 0.31], edge: [[-0.04, 0.06], [-0.025, 0.1], [0, 0.11], [0.025, 0.1], [0.04, 0.06]], under: [[-0.035, 0.03], [0.035, 0.03]], drip: [[0, 0.0]], hole: [0.0, 0.2, 0.008, 0.016], cut: m.lit, fireW: 0.4, fireH: 0.5 }; } });

// ---- FUNNEL: a tinned or copper funnel, its cone soldered along a seam, a ring to hang it by, its spout
def('funnel', { size: 0.3, Yc: 0.14, look: 0.3, draw({ f, u, q, C, v, course }) {
  const m = [SO.mat('#8a8a84', 'metal', { lit: '#e0e0d8' }), SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' }), SO.mat('#7a6a3a', 'metal', { lit: '#e0c88a' })][v % 3], t = 0.3;
  turned(f, q, u, [[0.016, 0.12], [0.012, 0.06], [0.009, 0.0]], m, { t: 0.2, top: null });
  const prof = [[0.12, 0.3], [0.118, 0.29], [0.06, 0.18], [0.02, 0.13], [0.016, 0.12]];
  const col = { water: '#3e6a96', toxin: '#6a7a28', void: '#120a18' }[course];
  const b = turned(f, q, u, prof, m, { t, top: 'open', lip: SO.w(5), inside: mix(m.base, '#0a0608', 0.65), ...(col ? { fill: { d: SO.w(26), k: 0.8, col } } : {}) });
  SO.line(f, [b.at(-0.45, 0.295), b.at(-0.5, 0.18), b.at(-0.5, 0.13)], 1.8, INK, { op: 0.7 });   // the seam
  for (const y of [0.27, 0.22]) SO.rivet(f, b.at(-0.47, y), SO.w(2.4), m);
  hoop(f, q, u, b, prof, 0.3, 0.285, m, 0.003);
  SO.tube(f, p => p, [q(0.12, 0.29), q(0.15, 0.3), q(0.165, 0.28), q(0.15, 0.26), q(0.12, 0.27)], SO.w(5), m);
  SO.line(f, b.ring(0.2, 0.001, 9).slice(5, 9), 3, '#2a1a0e', { op: 0.4 });   // a dent
  return { top: [0, 0.3], strike: [0.1, 0.3], edge: [[-0.12, 0.3], [-0.06, 0.33], [0, 0.335], [0.06, 0.33], [0.12, 0.3]], under: [[-0.11, 0.28], [0.11, 0.28]], drip: [[0.0, 0.0]], hole: [0.04, 0.22, 0.02, 0.018], cut: m.lit, fireW: 0.6, fireH: 0.6 }; } });

// ---- SHARD: a broken piece: window glass, a mirror's silvered glass, a stained-glass piece in its lead, or a glazed sherd
def('shard', { size: 0.34, Yc: 0.15, look: 0, set: v => ({ rot: [-12, 18, -26, 8, 22][v % 5] }), draw({ f, u, q, C, v }) {
  const kind = v % 4, pts = [[-0.11, 0.3], [-0.02, 0.33], [0.06, 0.24], [0.12, 0.2], [0.09, 0.08], [0.03, 0.0], [-0.04, 0.05], [-0.1, 0.12], [-0.13, 0.2]].map((p, i) => [p[0] * (1 + (v % 3) * 0.06), p[1]]), Q = pts.map(p => q(...p)), dQ = SO.pd(Q);
  const fills = ['#9ab8b0', '#5a6670', '#8a2a2a', '#c8b890'], clip = SO.clipTo(f, dQ);
  // its thickness: the broken edge seen along the lower right, greener in glass
  f.raw(`<path d="${dQ}" transform="translate(${SO.w(7)},${SO.w(6)})" fill="${kind === 3 ? '#8a6a4a' : '#3e5a4a'}" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/>`);
  let g = `<path d="${dQ}" fill="${fills[kind]}" opacity="${kind === 0 ? 0.45 : 1}"/>`;
  if (kind === 0) g += `<path d="${SO.pd([q(-0.08, 0.3), q(-0.02, 0.32), q(0.06, 0.05), q(0.0, 0.03)])}" fill="#e8f0ec" opacity="0.35"/>`;
  if (kind === 1) g += `<path d="${SO.pd([q(-0.13, 0.2), q(0.12, 0.25), q(0.12, 0.2), q(-0.13, 0.12)])}" fill="#8a96a0" opacity="0.6"/><path d="${SO.pd([q(-0.06, 0.33), q(0.0, 0.33), q(-0.04, 0.0), q(-0.1, 0.05)])}" fill="#c8d0d4" opacity="0.4"/>`;
  if (kind === 2) { g += `<path d="M${q(-0.13, 0.17).join(' ')} Q${q(0.0, 0.22).join(' ')} ${q(0.12, 0.14).join(' ')}" stroke="#2a2420" stroke-width="${SO.w(9)}" fill="none"/>`; for (let k = 0; k < 3; k++) g += `<path d="M${q(-0.1 + k * 0.06, 0.28).join(' ')} q${SO.w(10)} ${SO.w(-14)} ${SO.w(22)} 0" stroke="#3a0a0a" stroke-width="${SO.w(3)}" fill="none"/>`; }
  if (kind === 3) { g += `<path d="${SO.pd([q(-0.13, 0.3), q(0.12, 0.3), q(0.12, 0.25), q(-0.13, 0.25)])}" fill="#2a4a6a"/>`; for (let k = 0; k < 4; k++) g += `<circle cx="${q(-0.09 + k * 0.05, 0.17)[0]}" cy="${q(-0.09 + k * 0.05, 0.17)[1]}" r="${SO.w(6)}" fill="#2a4a6a"/>`; }
  // conchoidal ripples off the break, the edge's glint
  for (let k = 0; k < 3; k++) g += `<path d="M${q(0.09 - k * 0.012, 0.08 + k * 0.01).join(' ')} Q${q(0.05, 0.12).join(' ')} ${q(0.06 - k * 0.01, 0.2 - k * 0.005).join(' ')}" stroke="${kind === 3 ? '#6a5040' : '#e8f4f0'}" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/>`;
  f.raw(`<g ${clip}>${g}</g><path d="${dQ}" fill="none" stroke="${INK}" stroke-width="${SO.w(4.4)}" stroke-linejoin="round"/>`);
  SO.line(f, [Q[0], Q[1]], 3, '#ffffff', { op: 0.8, straight: true }); SO.line(f, [Q[7], Q[8]], 2.4, '#ffffff', { op: 0.6, straight: true });
  return { top: [0, 0.3], strike: [-0.02, 0.33], edge: [[-0.11, 0.3], [-0.06, 0.315], [-0.02, 0.33], [0.02, 0.29], [0.06, 0.24]], under: [[-0.1, 0.12], [0.03, 0.0]], drip: [[0.03, 0.0], [-0.1, 0.12]], hole: [-0.02, 0.18, 0.03, 0.03], cut: '#e8f4f0', fireW: 0.5, fireH: 0.6 }; } });

// ---- BELL: a cast bell hung by its canons on a short chain, its clapper's ball in the mouth; bands, an inscription
def('bell', { size: 0.4, Yc: 0.17, look: -0.3, set: { rot: 0, hang: true }, draw({ f, u, q, C, v }) {
  const br = [SO.MAT.bronze(), SO.mat('#7a5a2a', 'metal', { lit: '#d8b070' }), SO.mat('#5a5c5a', 'metal', { lit: '#b4b6b0' })][v % 3], iron = SO.MAT.darkIron(), t = -0.22;
  chainF(f, q(0, 0.385), q(0, 0.7), Math.round(0.315 * u / (SO.w(10) * 2.3)), SO.w(10), iron);
  for (const x of [-0.025, 0, 0.025]) SO.tube(f, p => p, [q(x - 0.012, 0.335), q(x - 0.013, 0.36), q(x, 0.375), q(x + 0.013, 0.36), q(x + 0.012, 0.335)], SO.w(7), br);
  const prof = [[0.05, 0.34], [0.085, 0.33], [0.1, 0.3], [0.104, 0.24], [0.112, 0.16], [0.13, 0.09], [0.15, 0.04], [0.158, 0.012], [0.16, 0.0]];
  const b = turned(f, q, u, prof, br, { t, mouth: 'open', lip: 0.012 * u, inside: '#120c08' });
  for (const [ya, yb] of [[0.29, 0.282], [0.25, 0.244], [0.06, 0.05], [0.035, 0.028]]) hoop(f, q, u, b, prof, ya, yb, br, 0.003);
  // the inscription between the shoulder bands: letters cast in relief
  { const words = ['+ VOCO', '+ AVE', '+ SANCTA', '+ IHS', '+ MARIA', '+ DEO', '+ VIVOS'][v]; let x = -0.5; for (const ch of words) { if (ch === ' ') { x += 0.08; continue; } const g = STROKEg[ch] || [], a = b.at(x, 0.266), h = 0.016 * u, wd = 0.012 * u * Math.sqrt(Math.max(0.1, 1 - x * x)); for (const st of g) f.raw(`<path d="${SO.pd(st.map(([gx, gy]) => [a[0] - wd / 2 + gx * wd, a[1] - h / 2 + gy * h]), false)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`); x += 0.14; } }
  // the clapper's ball in the mouth, its rod up into the dark; verdigris run from the bands
  { const Fb = [0.03 * u, -0.0 * u + 0.16 * u * Math.abs(t) * 0.55]; f.raw(`<circle cx="${f1(Fb[0])}" cy="${f1(Fb[1])}" r="${f1(0.022 * u)}" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(3)}"/><circle cx="${f1(Fb[0] - 0.007 * u)}" cy="${f1(Fb[1] - 0.007 * u)}" r="${f1(0.006 * u)}" fill="${iron.lit}"/>`); }
  for (const [x, y0, len] of [[-0.55, 0.24, 0.1], [0.2, 0.24, 0.05], [-0.2, 0.05, 0.03]]) { const pts = []; for (let k = 0; k <= 6; k++) pts.push(b.at(x + k * 0.004, y0 - len * k / 6, 0.001)); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#5e8a6e" stroke-width="${SO.w(4)}" stroke-linecap="round" opacity="0.6" fill="none"/>`); }
  return { top: [0, 0.34], strike: [0.0, 0.37], edge: [[-0.1, 0.29], [-0.08, 0.32], [-0.04, 0.34], [0.04, 0.34], [0.08, 0.32], [0.1, 0.29]], under: [[-0.16, -0.005], [0.16, -0.005]], drip: [[-0.15, 0.0], [0.15, 0.0]], hole: [0.05, 0.16, 0.025, 0.03], cut: '#c8a060', fireW: 0.5, fireH: 0.5 }; } });
const STROKEg = require('./fa_core').STROKE;

// ---- HOURGLASS: a sand glass in a turned frame of oak or brass, sand running
def('hourglass', { size: 0.42, Yc: 0.2, look: 0.15, set: v => ({ rot: [0, 10, -14, 6, -8, 12][v % 6] }), draw({ f, u, q, C, v, course }) {
  const fr = [SO.MAT.oak(), SO.MAT.brass(), SO.mat('#3a2a1e', 'matte', { lit: '#7a5a3a' })][v % 3], t = 0.24, sandC = ['#c8a870', '#d8c8a0', '#8a7a5a'][v % 3];
  const disc = (y0, y1) => turned(f, q, u, [[0.125, y1], [0.13, (y0 + y1) / 2], [0.125, y0]], fr, { t, top: 'flat' });
  const sp = (x, y0, y1) => SO.tube(f, p => p, [q(x, y0), q(x, y1)], SO.w(10), fr, { straight: true, cap: 'butt' });
  sp(0.02, 0.36, 0.04); disc(0.0, 0.045);
  // the sand: a heap below, a funnel of what is left above, the thread running between
  const lvl = [0.2, 0.4, 0.6, 0.8, 0.3, 0.7][v % 6];
  turned(f, q, u, [[0.004, 0.06 + 0.07 * lvl], [0.05, 0.065], [0.078, 0.05]], SO.mat(sandC, 'matte'), { t, top: null });
  turned(f, q, u, [[0.075 * (1 - lvl) + 0.005, 0.19 + 0.12 * (1 - lvl) * 0.6], [0.006, 0.205]], SO.mat(sandC, 'matte'), { t, top: 'flat' });
  f.raw(`<path d="M${q(0, 0.205).join(' ')} L${q(0, 0.06 + 0.07 * lvl).join(' ')}" stroke="${sandC}" stroke-width="${SO.w(1.8)}"/>`);
  const gl = [[0.03, 0.36], [0.075, 0.33], [0.09, 0.29], [0.075, 0.25], [0.02, 0.21], [0.009, 0.2], [0.02, 0.19], [0.075, 0.15], [0.09, 0.11], [0.075, 0.07], [0.03, 0.045]];
  f.raw(`<path d="${SO.sm([...gl.map(([rr, y]) => q(rr, y)), ...gl.slice().reverse().map(([rr, y]) => q(-rr, y))])}" fill="#a8c0a8" opacity="0.18" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
  for (const pts of [[q(-0.07, 0.32), q(-0.085, 0.29), q(-0.07, 0.26)], [q(-0.07, 0.14), q(-0.085, 0.11), q(-0.072, 0.08)]]) SO.line(f, pts, 4, '#f4f8f0', { op: 0.75 });
  disc(0.36, 0.405); sp(0.105, 0.36, 0.045); sp(-0.105, 0.36, 0.045);
  return { top: [0, 0.405], strike: [0, 0.41], edge: [[-0.125, 0.405], [-0.06, 0.42], [0, 0.425], [0.06, 0.42], [0.125, 0.405]], under: [[-0.12, 0.36], [0.12, 0.36]], drip: [[0, 0.0]], hole: [0.045, 0.12, 0.022, 0.028], cut: '#e8f0e8', fireW: 0.45, fireH: 0.45 }; } });

// ---- OIL LAMP: a clay lamp, its round body with the filling hole, its nozzle with the wick burning, a ring handle
def('oillamp', { size: 0.22, Yc: 0.06, look: 0.35, set: v => ({ rot: [-6, 8, -10, 4][v % 4] }), draw({ f, u, q, C, v, course }) {
  const clay = [SO.mat('#a8643a', 'matte', { lit: '#e0a070' }), SO.mat('#6a5a4a', 'matte', { lit: '#b0a088' }), SO.mat('#7a6a3a', 'metal', { lit: '#e0c88a' })][v % 3], t = 0.42;
  // the handle behind, a ring on the back
  SO.tube(f, p => p, ellP(q(0.1, 0.06), 0.025 * u, 0.028 * u, 0, 20).concat([ellP(q(0.1, 0.06), 0.025 * u, 0.028 * u, 0, 20)[0]]), SO.w(9), clay);
  const b = turned(f, q, u, [[0.03, 0.06], [0.07, 0.055], [0.08, 0.035], [0.07, 0.01], [0.04, 0.0]], clay, { t, top: 'flat' });
  // the nozzle out to the left, the wick in its mouth
  const n0 = q(-0.065, 0.045), n1 = q(-0.14, 0.04); f.raw(`<path d="${SO.sm([[n0[0], n0[1] - SO.w(16)], [n1[0] + SO.w(6), n1[1] - SO.w(12)], [n1[0] - SO.w(6), n1[1] - SO.w(4)], [n1[0] - SO.w(2), n1[1] + SO.w(10)], [n0[0], n0[1] + SO.w(16)]])}" fill="${clay.mid}" stroke="${INK}" stroke-width="${SO.w(4)}"/><ellipse cx="${f1(n1[0])}" cy="${f1(n1[1] - SO.w(4))}" rx="${SO.w(8)}" ry="${SO.w(5)}" fill="#1a0e06" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  // the discus: a sunk ring with the filling hole, a relief (a cross, a rosette) round it
  const c = q(0, 0.06); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.045 * u)}" ry="${f1(0.045 * u * t)}" fill="${clay.sh}" stroke="${INK}" stroke-width="${SO.w(2)}"/><ellipse cx="${f1(c[0] + 0.012 * u)}" cy="${f1(c[1])}" rx="${f1(0.01 * u)}" ry="${f1(0.01 * u * t)}" fill="#0c0806"/>`);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; f.raw(`<ellipse cx="${f1(c[0] + Math.cos(a) * 0.03 * u)}" cy="${f1(c[1] + Math.sin(a) * 0.03 * u * t)}" rx="${SO.w(4)}" ry="${SO.w(2)}" fill="${clay.lit}" opacity="0.7"/>`); }
  const lit = !(course === 'water' || course === 'frost'); if (lit && course !== 'fire') smallFlame(f, [n1[0] - SO.w(2), n1[1] - SO.w(6)], 0.05 * u);
  SO.line(f, [q(-0.13, 0.045), q(-0.1, 0.07)], 5, '#0a0806', { op: 0.5 });   // soot over the nozzle
  return { top: [-0.14, 0.05], strike: [-0.02, 0.07], edge: [[-0.08, 0.035], [-0.05, 0.06], [0, 0.075], [0.05, 0.06], [0.08, 0.035]], under: [[-0.07, 0.01], [0.07, 0.01]], drip: [[-0.14, 0.03], [0.0, 0.0]], hole: [0.035, 0.025, 0.016, 0.012], cut: clay.lit, fireW: 0.3, fireH: 0.9 }; } });

// ---- BOOK: a bound book closed, its leather cover tooled, brass corners and a clasp; the page edges
def('book', { size: 0.3, Yc: 0.13, look: 0.15, set: v => ({ rot: [-14, 10, -22, 16][v % 4] }), draw({ f, u, q, C, v }) {
  const lea = ['#5a2a1e', '#3a2a1e', '#2e3a2a', '#4a3a2a'][v % 4], m = SO.mat(lea, 'matte', { lit: mix(lea, '#f0d8b0', 0.35) }), br = SO.MAT.brass();
  const W = 0.2, H = 0.27, D = [SO.w(26), SO.w(-12)];
  // the pages' fore-edge and head (the block's depth), then the cover
  const front = [q(-W / 2, H), q(W / 2, H), q(W / 2, 0), q(-W / 2, 0)];
  f.raw(`<path d="${SO.pd([front[1], [front[1][0] + D[0], front[1][1] + D[1]], [front[2][0] + D[0], front[2][1] + D[1]], front[2]])}" fill="#d8c8a0" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (let k = 1; k < 9; k++) { const a = lerp(front[1], [front[1][0] + D[0], front[1][1] + D[1]], k / 9), b = lerp(front[2], [front[2][0] + D[0], front[2][1] + D[1]], k / 9); f.raw(`<path d="M${f1(a[0])} ${f1(a[1] + SO.w(3))} L${f1(b[0])} ${f1(b[1] - SO.w(3))}" stroke="#8a7a5a" stroke-width="${SO.w(0.9)}"/>`); }
  f.raw(`<path d="${SO.pd([front[0], [front[0][0] + D[0], front[0][1] + D[1]], [front[1][0] + D[0], front[1][1] + D[1]], front[1]])}" fill="${mix(lea, '#0a0604', 0.3)}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  SO.face(f, front, m, { lum: 0.72 });
  // tooling: a double rule border, a lozenge in the middle; the boards' edges rubbed
  const inset = (d) => [q(-W / 2 + d, H - d), q(W / 2 - d, H - d), q(W / 2 - d, d), q(-W / 2 + d, d)];
  for (const d of [0.015, 0.024]) f.raw(`<path d="${SO.pd(inset(d))}" fill="none" stroke="${mix(lea, '#0a0604', 0.5)}" stroke-width="${SO.w(1.6)}"/>`);
  f.raw(`<path d="${SO.pd([q(0, H - 0.06), q(0.05, H / 2), q(0, 0.06), q(-0.05, H / 2)])}" fill="none" stroke="${v % 2 ? '#c8a050' : mix(lea, '#0a0604', 0.5)}" stroke-width="${SO.w(2.4)}"/>`);
  for (const [x, y, sx, sy] of [[-W / 2, H, 1, -1], [W / 2, H, -1, -1], [W / 2, 0, -1, 1], [-W / 2, 0, 1, 1]]) SO.face(f, [q(x, y), q(x + sx * 0.03, y), q(x, y + sy * 0.03)], br, { lum: 0.8 });
  // the clasp: a strap from the back board over the fore-edge to a brass catch
  SO.slab(f, [q(W / 2 - 0.01, H * 0.55), q(W / 2 + 0.035, H * 0.55), q(W / 2 + 0.035, H * 0.45), q(W / 2 - 0.01, H * 0.45)], [SO.w(4), SO.w(-3)], SO.mat('#3a2a1e', 'matte'), { frontLum: 0.6 });
  SO.face(f, [q(W / 2 - 0.03, H * 0.56), q(W / 2 - 0.005, H * 0.56), q(W / 2 - 0.005, H * 0.44), q(W / 2 - 0.03, H * 0.44)], br, { lum: 0.85 });
  SO.line(f, [q(-W / 2 + 0.005, H - 0.01), q(-W / 2 + 0.005, 0.01)], 3, mix(lea, '#f0d8b0', 0.5), { op: 0.5, straight: true });
  return { top: [0, H], strike: [0, H], edge: [[-W / 2, H], [-W / 4, H], [0, H], [W / 4, H], [W / 2, H]], under: [[-W / 2, 0], [W / 2, 0]], drip: [[-W / 2 + 0.02, 0], [W / 2 - 0.02, 0]], hole: [-0.03, H * 0.3, 0.025, 0.025], cut: '#d8c8a0' }; } });

// ---- KETTLE: a kettle of copper or iron, its spout, its bail and lid, soot on its belly
def('kettle', { size: 0.3, Yc: 0.13, look: 0.25, draw({ f, u, q, C, v, course }) {
  const m = [SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' }), SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), SO.MAT.brass()][v % 3], t = 0.26;
  // the spout behind the body on the left
  SO.tube(f, p => p, [q(-0.09, 0.08), q(-0.15, 0.12), q(-0.19, 0.17), q(-0.2, 0.19)], SO.w(15), m);
  const prof = [[0.06, 0.2], [0.07, 0.19], [0.11, 0.16], [0.135, 0.11], [0.135, 0.06], [0.12, 0.02], [0.1, 0.0]];
  const b = turned(f, q, u, prof, m, { t, top: 'flat' });
  turned(f, q, u, [[0.01, 0.235], [0.02, 0.225], [0.05, 0.21], [0.062, 0.2]], m, { t, top: 'flat' });
  hoop(f, q, u, b, prof, 0.165, 0.155, m, 0.003); SO.line(f, b.ring(0.105, 0.001), 1.6, INK, { op: 0.5 });
  SO.tube(f, p => p, [q(-0.1, 0.17), q(-0.09, 0.28), q(0, 0.31), q(0.09, 0.28), q(0.1, 0.17)], SO.w(8), SO.MAT.darkIron());
  f.raw(`<g ${SO.clipTo(f, SO.pd(b.out))}><ellipse cx="${q(0, 0.02)[0]}" cy="${q(0, 0.02)[1]}" rx="${f1(0.16 * u)}" ry="${f1(0.05 * u)}" fill="#0a0806" opacity="0.6"/></g>`);
  rivetsRound(f, b, 0.14, 6, SO.w(2.4), m);
  return { top: [-0.2, 0.19], strike: [0, 0.31], edge: [[-0.11, 0.16], [-0.06, 0.2], [0, 0.21], [0.06, 0.2], [0.11, 0.16]], under: [[-0.13, 0.05], [0.13, 0.05]], drip: [[-0.2, 0.18], [0, 0.0]], hole: [0.06, 0.08, 0.025, 0.025], cut: m.lit, fireW: 0.4, fireH: 0.6 }; },
  after(C, A, course) { if (course === 'physical' || course === 'fire') { C.layer('fx'); const s = C.rotPt(C.P(-0.2, 0.2, C.Z)); C.raw(`<path d="M${f1(s[0])} ${f1(s[1])} c-12 -18 10 -30 -4 -52 s12 -28 -2 -46" stroke="#e8e4dc" stroke-width="7" fill="none" opacity="0.35" stroke-linecap="round"/>`); } } });

// ---- COFFIN: a plank coffin, its lid tapering to the feet, nailed, a cross cut on it (some), iron handles
def('coffin', { size: 0.7, Yc: 0.32, look: 0.2, set: v => ({ rot: [-58, 54, -62, 60][v % 4] }), draw({ f, u, q, C, v }) {
  const wood = SO.mat(['#5a4028', '#4a3420', '#6a4a2e', '#3e2e22'][v % 4], 'matte', { lit: '#a07a50' }), iron = SO.MAT.darkIron();
  const lid = [q(-0.12, 0.68), q(0.12, 0.68), q(0.19, 0.5), q(0.11, 0.0), q(-0.11, 0.0), q(-0.19, 0.5)];
  SO.slab(f, lid, [SO.w(30), SO.w(10)], wood, { frontLum: 0.74 });
  const clip = SO.clipTo(f, SO.pd(lid)); let g = '';
  for (let k = 1; k < 3; k++) { const x = -0.19 + k * 0.127; g += `<path d="M${q(x, 0.7).join(' ')} L${q(x * 0.6, -0.01).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`; }
  for (let k = 0; k < 8; k++) g += `<path d="M${q(-0.18 + k * 0.05, 0.66).join(' ')} Q${q(-0.17 + k * 0.05, 0.35).join(' ')} ${q(-0.12 + k * 0.035, 0.02).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.45"/>`;
  if (v % 2 === 0) g += `<path d="M${q(0, 0.6).join(' ')} L${q(0, 0.25).join(' ')} M${q(-0.07, 0.48).join(' ')} L${q(0.07, 0.48).join(' ')}" stroke="${INK}" stroke-width="${SO.w(6)}"/><path d="M${q(0.003, 0.6).join(' ')} L${q(0.003, 0.25).join(' ')} M${q(-0.07, 0.475).join(' ')} L${q(0.07, 0.475).join(' ')}" stroke="#a07a50" stroke-width="${SO.w(2)}"/>`;
  f.raw(`<g ${clip}>${g}</g>`);
  for (let i = 0; i < lid.length; i++) for (const tt of [0.25, 0.75]) SO.rivet(f, lerp(lid[i], lid[(i + 1) % lid.length], tt), SO.w(3), iron);
  for (const y of [0.15, 0.4]) SO.tube(f, p => p, [q(0.17 - (0.4 - y) * 0.12, y + 0.04), q(0.2 - (0.4 - y) * 0.12, y + 0.02), q(0.2 - (0.4 - y) * 0.12, y - 0.02), q(0.17 - (0.4 - y) * 0.12, y - 0.04)], SO.w(7), iron);
  return { top: [0, 0.68], strike: [0, 0.68], edge: [[-0.19, 0.5], [-0.12, 0.68], [0, 0.68], [0.12, 0.68], [0.19, 0.5]], under: [[-0.11, 0.0], [0.11, 0.0]], drip: [[-0.11, 0.0], [0.11, 0.0]], hole: [-0.06, 0.3, 0.04, 0.05], cut: '#a07a50', fireW: 0.4, fireH: 0.4 }; } });

// ---- BOOT: a leather boot, its shaft turned down at the top, buckled or laced, the sole worn
def('boot', { size: 0.42, Yc: 0.2, look: 0, set: v => ({ rot: [-6, 8, -10, 4][v % 4] }), draw({ f, u, q, C, v }) {
  const lea = ['#4a3020', '#3a2a1e', '#5a3a24', '#2e2420'][v % 4];
  const sh = [q(-0.08, 0.42), q(0.06, 0.42), q(0.07, 0.25), q(0.08, 0.12), q(0.18, 0.08), q(0.22, 0.05), q(0.23, 0.02), q(0.2, 0.0), q(-0.07, 0.0), q(-0.1, 0.06), q(-0.09, 0.2)];
  part(f, sh, lea, { shade: 0.5, hi: 0.15, inkW: 1.8, inkHeavy: 3.4 });
  // the sole and the heel, the welt stitched; the sole worn through at the ball
  SO.slab(f, [q(-0.075, 0.015), q(0.21, 0.015), q(0.23, 0.0), q(-0.075, 0.0)], [SO.w(3), SO.w(6)], SO.mat('#2a1c12', 'matte'), { frontLum: 0.45 });
  SO.slab(f, [q(-0.075, 0.035), q(-0.01, 0.035), q(-0.01, 0.0), q(-0.075, 0.0)], [SO.w(3), SO.w(6)], SO.mat('#2a1c12', 'matte'), { frontLum: 0.4 });
  f.stitches([q(-0.07, 0.03), q(0.05, 0.025), q(0.15, 0.025), q(0.21, 0.03)], '#c8b088', 1.4);
  // the turned-down cuff, the ankle's creases, a buckled strap or laces
  part(f, [q(-0.09, 0.42), q(0.07, 0.42), q(0.075, 0.36), q(-0.095, 0.36)], mix(lea, '#c8a070', 0.18), { shade: 0.4, hi: 0.12 });
  for (const y of [0.15, 0.17, 0.2]) fold(f, [q(-0.08, y), q(0.0, y - 0.01), q(0.06, y + 0.005)], mix(lea, '#0a0604', 0.6), 2.2);
  if (v % 2) { SO.slab(f, [q(-0.09, 0.27), q(0.07, 0.26), q(0.07, 0.24), q(-0.09, 0.25)], [SO.w(3), SO.w(-2)], SO.mat('#2a1c12', 'matte'), { frontLum: 0.5 }); SO.face(f, [q(0.0, 0.275), q(0.03, 0.272), q(0.03, 0.238), q(0.0, 0.242)], SO.MAT.iron(), { lum: 0.8 }); }
  else for (let k = 0; k < 5; k++) { const y = 0.12 + k * 0.04; cordLine(f, [q(0.035, y), q(0.075, y + 0.02)], SO.w(2.4), '#8a7048'); }
  f.raw(`<ellipse cx="${q(0.14, 0.06)[0]}" cy="${q(0.14, 0.06)[1]}" rx="${SO.w(14)}" ry="${SO.w(7)}" fill="${mix(lea, '#c8a070', 0.3)}" opacity="0.6"/>`);   // a scuff on the toe
  return { top: [-0.01, 0.42], strike: [-0.01, 0.42], edge: [[-0.09, 0.42], [-0.04, 0.42], [0.01, 0.42], [0.06, 0.42]], under: [[-0.07, 0.0], [0.2, 0.0]], drip: [[0.2, 0.0], [-0.07, 0.0]], hole: [-0.02, 0.28, 0.03, 0.035], cut: mix(lea, '#c8a070', 0.5), fireW: 0.4, fireH: 0.4 }; } });

// ---- BREASTPLATE: a steel breastplate, its medial ridge, the fauld's lames below, the neck and arm rolls, rivets, straps
def('breastplate', { size: 0.5, Yc: 0.24, look: 0, draw({ f, u, q, C, v }) {
  const st = [SO.mat('#7a7e84', 'metal', { lit: '#dfe4e8' }), SO.mat('#5a5c60', 'metal', { lit: '#b4b6b4' }), SO.mat('#3e3f44', 'metal', { lit: '#8e9090' })][v % 3], lea = SO.mat('#5a3a24', 'matte');
  const L2 = [q(0, 0.46), q(-0.055, 0.452), q(-0.1, 0.405), q(-0.16, 0.395), q(-0.175, 0.33), q(-0.17, 0.25), q(-0.15, 0.17), q(-0.125, 0.11), q(-0.06, 0.085), q(0, 0.075)], R2 = L2.map(p => [-p[0] + 2 * q(0, 0)[0], p[1]]);
  SO.face(f, L2, st, { lum: 0.88, smooth: true }); SO.face(f, R2.slice().reverse(), st, { lum: 0.48, smooth: true });
  f.raw(`<path d="${SO.sm([...L2, ...R2.slice().reverse().slice(1, -1)])}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
  f.raw(`<path d="${SO.sm([q(-0.15, 0.32), q(-0.1, 0.36), q(-0.03, 0.3), q(-0.05, 0.2), q(-0.12, 0.2)])}" fill="#ffffff" opacity="0.12"/>`);   // the chest's swell lit
  SO.line(f, [q(0, 0.455), q(0, 0.085)], 2.4, '#f4f8fa', { op: 0.7, straight: true });   // the ridge's light
  // the rolled edges at the neck and arms, the fauld's lames, rivets and the straps' buckles
  for (const pts of [[q(-0.06, 0.45), q(0, 0.43), q(0.06, 0.45)], [q(-0.1, 0.4), q(-0.16, 0.38)], [q(0.1, 0.4), q(0.16, 0.38)]]) SO.tube(f, p => p, pts, SO.w(9), st);
  for (let k = 0; k < 3; k++) { const y = 0.085 - k * 0.028, w2 = 0.125 + k * 0.014, arc = x => y - 0.012 * (1 - (x / w2) ** 2), lame = [...[-1, -0.5, 0, 0.5, 1].map(x => q(x * w2, arc(x * w2))), ...[1, 0.5, 0, -0.5, -1].map(x => q(x * (w2 + 0.006), arc(x * w2) - 0.032))]; SO.face(f, lame, st, { lum: 0.7 - k * 0.08, smooth: true }); SO.rivet(f, q(-w2 + 0.015, y - 0.016), SO.w(3), st); SO.rivet(f, q(w2 - 0.015, y - 0.016), SO.w(3), st); }
  for (const sx of [-1, 1]) { SO.slab(f, [q(sx * 0.13, 0.36), q(sx * 0.16, 0.36), q(sx * 0.16, 0.3), q(sx * 0.13, 0.3)], [SO.w(3), SO.w(-2)], lea, { frontLum: 0.6 }); SO.rivet(f, q(sx * 0.145, 0.345), SO.w(3), st); }
  // dents and a scored blow across the left
  f.raw(`<ellipse cx="${q(-0.08, 0.24)[0]}" cy="${q(-0.08, 0.24)[1]}" rx="${SO.w(14)}" ry="${SO.w(9)}" fill="#2a2a30" opacity="0.3"/><path d="M${q(-0.13, 0.2).join(' ')} L${q(-0.05, 0.27).join(' ')}" stroke="#f4f8fa" stroke-width="${SO.w(2)}" opacity="0.7"/>`);
  return { top: [0, 0.46], strike: [-0.03, 0.4], edge: [[-0.17, 0.39], [-0.1, 0.4], [-0.06, 0.45], [0, 0.46], [0.06, 0.45], [0.1, 0.4], [0.17, 0.39]], under: [[-0.16, -0.01], [0.16, -0.01]], drip: [[-0.13, -0.01], [0.13, -0.01]], hole: [0.07, 0.25, 0.035, 0.04], cut: st.lit, fireW: 0.4, fireH: 0.4 }; } });

// ---- ASPERGILLUM: a holy-water sprinkler, a turned handle and a pierced brass ball, water flicking from its holes
def('aspergillum', { size: 0.4, Yc: 0.2, look: 0, set: v => ({ rot: [-40, 36, -30, 44][v % 4] }), draw({ f, u, q, C, v }) {
  const br = [SO.MAT.brass(), SO.MAT.pewter(), SO.MAT.bronze()][v % 3], wood = SO.MAT.oak();
  SO.tube(f, p => p, [q(0, 0.0), q(0, 0.26)], SO.w(14), v % 2 ? wood : br, { straight: true, cap: 'butt' });
  for (const y of [0.05, 0.13, 0.25]) turned(f, q, u, [[0.012, y + 0.008], [0.016, y], [0.012, y - 0.008]], br, { t: 0.4, top: 'flat' });
  const ball = turned(f, q, u, [[0.012, 0.36], [0.04, 0.35], [0.055, 0.32], [0.055, 0.29], [0.04, 0.265], [0.014, 0.258]], br, { t: 0.25, top: 'flat' });
  for (let row = 0; row < 2; row++) for (let k = -3; k <= 3; k++) { const p = ball.at(k / 3.6, 0.32 - row * 0.03); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(SO.w(3.4) * Math.sqrt(1 - (k / 3.6) ** 2))}" ry="${SO.w(3)}" fill="#120c08"/>`); }
  turned(f, q, u, [[0.004, 0.375], [0.01, 0.368], [0.008, 0.36]], br, { t: 0.3, top: 'flat' });
  return { top: [0, 0.37], strike: [0, 0.37], edge: [[-0.055, 0.31], [-0.04, 0.35], [0, 0.362], [0.04, 0.35], [0.055, 0.31]], under: [[-0.05, 0.27], [0.05, 0.27]], drip: [[0.04, 0.27], [-0.03, 0.26], [0, 0.0]], hole: [0.0, 0.15, 0.008, 0.02], cut: br.lit, fireW: 0.35, fireH: 0.4 }; },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); for (let i = 0; i < 5; i++) { const p = C.rotPt(C.P(-0.04 + i * 0.02, 0.3, C.Z)); C.raw(FX.drop(C.r, [p[0] + (C.r() - 0.5) * 20, p[1] + 30 + i * 14], 0.6 + C.r() * 0.4)); } } } });
