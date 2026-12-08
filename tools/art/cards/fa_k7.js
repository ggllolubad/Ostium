// The kinds of object, batch 10 (2026-12-07): the last of the object cards, the singles and the hands, eyes and palms.
// Hands are carved, cast or dried hands (an object, not a limb on a body); eyes are amulets, ex-votos and painted boards.
'use strict';
const { def, TYPES, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const B3 = () => require('./float_b3').B3H;
const rot = arr => v => ({ rot: arr[v % arr.length] });
const box = (f, q, x0, x1, y0, y1, m, lum = 0.72, d = [10, -8]) => SO.slab(f, [q(x0, y1), q(x1, y1), q(x1, y0), q(x0, y0)], [SO.w(d[0]), SO.w(d[1])], m, { frontLum: lum });
const A0 = (top, edge, under, drip, hole, cut, o = {}) => Object.assign({ top, strike: top, edge, under, drip, hole, cut }, o);
const edgeLine = (x0, x1, y) => [[x0, y], [(x0 * 3 + x1) / 4, y], [(x0 + x1) / 2, y], [(x0 + x1 * 3) / 4, y], [x1, y]];
const ring = (f, c, rx, ry, w, m, a = 0) => SO.tube(f, p => p, ellP(c, rx, ry, a, 28).concat([ellP(c, rx, ry, a, 28)[0]]), w, m);
const dot = (f, c, r, fill, sw = 1.6) => f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${SO.w(sw)}"/>`);
const IRON = () => SO.MAT.darkIron(), OAK = () => SO.MAT.oak(), BRASS = () => SO.MAT.brass();
const STEEL = () => SO.mat('#7a7e84', 'metal', { lit: '#e0e4e8' });
const grain = (f, q, x0, x1, y0, y1, n = 5) => { for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n; f.raw(`<path d="M${q(x, y1 - 0.005).join(' ')} Q${q(x + 0.004, (y0 + y1) / 2).join(' ')} ${q(x, y0 + 0.005).join(' ')}" stroke="#2a1a0e" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.4"/>`); } };
const blade = (f, pts, st) => { SO.face(f, pts, st, { lum: 0.86 }); SO.line(f, pts.slice(0, 2), 1.8, '#ffffff', { op: 0.6, straight: true }); };

// ---- HAND: a carved hand on its turned stand (a glover's form, a votive hand); the Hand of Glory holds its candle; the Minute Hand is a clock's hand
def('hand', { size: 0.42, Yc: 0.2, look: 0.05, set: (v, id) => ({ rot: id === 'w_spire_second_hand' ? 32 : [-8, 10, -14, 6][v % 4] }), draw({ f, u, q, v, id }) {
  if (id === 'w_spire_second_hand') { const iron = SO.mat('#2a2a34', 'metal', { lit: '#7a7aa0' });
    const pts = [q(-0.012, -0.06), q(0.012, -0.06), q(0.01, 0.16), q(0.03, 0.2), q(0.0, 0.36), q(-0.03, 0.2), q(-0.01, 0.16)]; SO.slab(f, pts, [SO.w(3), SO.w(-2)], iron, { frontLum: 0.6 });
    f.raw(`<path d="${SO.sm(ellP(q(0, 0.23), 0.014 * u, 0.03 * u, 0, 16))}" fill="#0c0806" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); ring(f, q(0, 0.0), 0.03 * u, 0.03 * u, SO.w(6), iron); dot(f, q(0, 0.0), SO.w(5), BRASS().mid);
    ring(f, q(0, -0.09), 0.02 * u, 0.02 * u, SO.w(5), iron);
    return A0([0, 0.36], [[-0.02, 0.2], [0, 0.36], [0.02, 0.2]], [[-0.03, 0.0], [0.03, 0.0]], [[0, -0.11]], [0, 0.1, 0.006, 0.02], '#9a9ac0', { fireW: 0.2, fireH: 0.4 }); }
  const glory = id === 'hand_it_back', m = glory ? SO.mat('#5a3e2a', 'matte', { lit: '#9a7a5a' }) : [SO.mat('#b89a70', 'matte', { lit: '#ecd8b0' }), SO.mat('#d8d0c0', 'matte', { lit: '#f8f4ec' }), SO.MAT.bronze(), SO.mat('#7a5a3a', 'matte', { lit: '#c09a70' })][v % 4];
  const stand = () => turned(f, q, u, [[0.035, 0.065], [0.04, 0.055], [0.034, 0.04], [0.065, 0.018], [0.07, 0.0]], OAK(), { t: 0.3, top: 'flat' });
  stand(); const H = require('./fa_body').handAt(f, q, u, { x: 0, y: 0.06, s: 1, col: m, spread: glory ? 0.25 : [0.4, 0.6, 0.15, 0.5][v % 4], curl: glory ? [0, 0, 0, 0] : [[0, 0, 0, 0], [0, 0, 0, 0], [0.5, 0.6, 0.6, 0.5], [0, 0, 0.5, 0.6]][v % 4] });
  if (glory) { for (const p of H.tips) { const c = q(p[0], p[1] - 0.004), hw = 0.007 * u, hh = 0.03 * u; f.raw(`<rect x="${f1(c[0] - hw)}" y="${f1(c[1] - hh)}" width="${f1(hw * 2)}" height="${f1(hh)}" rx="${f1(hw * 0.4)}" fill="#d8c49a" stroke="${INK}" stroke-width="${f1(0.0025 * u)}"/><path d="M${f1(c[0] - hw)} ${f1(c[1] - hh + hw)} q${f1(hw * 0.5)} ${f1(hw)} 0 ${f1(hw * 2.4)}" stroke="#f4e6c2" stroke-width="${f1(0.002 * u)}" fill="none"/>`); smallFlame(f, [c[0], c[1] - hh], 0.026 * u); } }
  return A0(glory ? [H.top[0], H.top[1] + 0.04] : H.top, H.tips.concat([H.thumbTip]).sort((a, b) => a[0] - b[0]), [[-0.045, 0.07], [0.04, 0.07]], [[0, 0.0]], [H.palm[0], H.palm[1], 0.018, 0.02], m.lit, { fireW: 0.3, fireH: 0.4 }); } });

// ---- EYE: an eye amulet of blue glass on its cord; a silver ex-voto eye; a painted eye on a board (eye alone, no face)
def('eye', { size: 0.3, Yc: 0.14, look: 0, set: (v, id) => (id === 'or_painted_eye' || id === 'du_duellists_eye' ? { rot: [-6, 8][v % 2] } : v % 2 ? { rot: 0, hang: true } : { rot: [-10, 12][v % 2] }), draw({ f, u, q, v, id }) {
  const c = q(0, 0.12);
  if (id === 'or_painted_eye' || id === 'du_duellists_eye') { const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }); SO.slab(f, [q(-0.15, 0.22), q(0.15, 0.22), q(0.15, 0.02), q(-0.15, 0.02)], [SO.w(8), SO.w(-6)], oak, { frontLum: 0.72 });
    f.raw(`<path d="${SO.pd([q(-0.13, 0.2), q(0.13, 0.2), q(0.13, 0.04), q(-0.13, 0.04)])}" fill="${id === 'or_painted_eye' ? '#2a3a5a' : '#6a1a12'}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    f.raw(`<path d="M${q(-0.1, 0.12).join(' ')} Q${q(0, 0.2).join(' ')} ${q(0.1, 0.12).join(' ')} Q${q(0, 0.05).join(' ')} ${q(-0.1, 0.12).join(' ')} Z" fill="#e8e0c8" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); dot(f, c, 0.035 * u, '#c8a040', 2); dot(f, c, 0.016 * u, '#0a0806'); dot(f, [c[0] - SO.w(5), c[1] - SO.w(5)], SO.w(3), '#fff', 0);
    for (let k = 0; k < 9; k++) { const p = q(-0.08 + k * 0.02, 0.17 + Math.sin(k / 8 * Math.PI) * 0.025); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w((k - 4) * 2)} ${SO.w(-10)}" stroke="#c8a040" stroke-width="${SO.w(2.4)}"/>`); }
    return A0([0, 0.22], edgeLine(-0.15, 0.15, 0.22), [[-0.15, 0.02], [0.15, 0.02]], [[0, 0.02]], [0.08, 0.08, 0.02, 0.02], '#a8845a'); }
  if (v % 2) { cordLine(f, [q(0, 0.2), q(-0.01, 0.6)], SO.w(4), '#8a2a1a'); ring(f, q(0, 0.215), 0.012 * u, 0.012 * u, SO.w(4), BRASS());
    for (const [r, col] of [[0.085, '#1a3a8a'], [0.062, '#f0f0ec'], [0.045, '#5a9ad8'], [0.022, '#0a0a10']]) dot(f, c, r * u, col, 2.4);
    f.raw(`<path d="M${q(-0.06, 0.15).join(' ')} Q${q(-0.04, 0.19).join(' ')} ${q(0.0, 0.195).join(' ')}" stroke="#fff" stroke-width="${SO.w(4)}" fill="none" opacity="0.7"/>`);
    return A0([0, 0.2], [[-0.085, 0.12], [-0.06, 0.18], [0, 0.205], [0.06, 0.18], [0.085, 0.12]], [[-0.07, 0.07], [0.07, 0.07]], [[0, 0.035]], [0.03, 0.1, 0.015, 0.015], '#5a9ad8'); }
  const sil = SO.mat('#9a9ca0', 'metal', { lit: '#f0f2f4' }), out = [q(-0.14, 0.12), q(-0.08, 0.19), q(0, 0.21), q(0.08, 0.19), q(0.14, 0.12), q(0.08, 0.05), q(0, 0.03), q(-0.08, 0.05)];
  SO.slab(f, out, [SO.w(4), SO.w(-3)], sil, { frontLum: 0.8, smooth: true });
  f.raw(`<path d="M${q(-0.1, 0.12).join(' ')} Q${q(0, 0.18).join(' ')} ${q(0.1, 0.12).join(' ')} Q${q(0, 0.065).join(' ')} ${q(-0.1, 0.12).join(' ')} Z" fill="${sil.sh}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); ring(f, c, 0.032 * u, 0.032 * u, SO.w(4), sil); dot(f, c, 0.012 * u, sil.sh);
  for (let k = 0; k < 18; k++) { const p = out.length && lerp(out[Math.floor(k / 18 * 8)], out[(Math.floor(k / 18 * 8) + 1) % 8], (k * 8 / 18) % 1); f.raw(`<circle cx="${f1(p[0] + (c[0] - p[0]) * 0.1)}" cy="${f1(p[1] + (c[1] - p[1]) * 0.1)}" r="${SO.w(2.2)}" fill="${sil.sh}"/>`); }
  return A0([0, 0.21], [[-0.14, 0.12], [-0.08, 0.19], [0, 0.21], [0.08, 0.19], [0.14, 0.12]], [[-0.1, 0.05], [0.1, 0.05]], [[0, 0.03]], [0.06, 0.1, 0.015, 0.015], '#f0f2f4'); } });

// ---- PALM: hands shown palm out. Handprint: a leather glove, worn and stitched, the palm stained dark with use; Red Hand: a
// carved wooden hand with an iron nail driven through its palm and the blood run down it; Open Hand: a bronze votive hand,
// six coloured stones set in its palm
def('palm', { size: 0.4, Yc: 0.17, look: 0.05, set: rot([-8, 10, -4]), draw({ f, u, q, v, id }) {
  const BODY = require('./fa_body'), stand = () => turned(f, q, u, [[0.035, 0.065], [0.04, 0.055], [0.034, 0.04], [0.065, 0.018], [0.07, 0.0]], OAK(), { t: 0.3, top: 'flat' });
  if (id === 'el_open_palm') { const lea = SO.mat(['#6a4428', '#4a3424'][v % 2], 'matte', { lit: '#b08a5a' });
    const H = BODY.handAt(f, q, u, { x: 0, y: 0.04, s: 1.05, col: lea, spread: 0.55, glove: true, lines: false });
    const c = q(H.palm[0], H.palm[1]); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.034 * u)}" ry="${f1(0.03 * u)}" fill="#1a100a" opacity="0.45"/>`);
    for (const [x, y] of [[-0.03, 0.09], [0.02, 0.1], [0.0, 0.13]]) f.raw(`<path d="M${q(x, y).join(' ')} l${f1(0.012 * u)} ${f1(-0.004 * u)}" stroke="#d8b888" stroke-width="${f1(0.0018 * u)}" opacity="0.7"/>`);
    f.stitches([q(-0.045, 0.06), q(-0.046, 0.12), q(-0.044, 0.17)], '#d8c8a0', 1.4); f.stitches([q(0.04, 0.06), q(0.05, 0.1), q(0.06, 0.14)], '#d8c8a0', 1.4);
    return A0(H.top, H.tips.concat([H.thumbTip]).sort((a, b) => a[0] - b[0]), [[-0.05, 0.005], [0.045, 0.005]], [[0, 0.005]], [H.palm[0], H.palm[1], 0.018, 0.02], '#b08a5a', { fireW: 0.3, fireH: 0.4 }); }
  if (id === 'martyrs_pin') { const wood = SO.mat('#a88a62', 'matte', { lit: '#e0c8a0' }); stand();
    const H = BODY.handAt(f, q, u, { x: 0, y: 0.06, s: 1, col: wood, spread: 0.35 }); const c = q(H.palm[0], H.palm[1]);
    f.raw(`<path d="M${f1(c[0])} ${f1(c[1])} C${f1(c[0] - 0.006 * u)} ${f1(c[1] + 0.03 * u)} ${f1(c[0] + 0.004 * u)} ${f1(c[1] + 0.05 * u)} ${f1(c[0] - 0.004 * u)} ${f1(c[1] + 0.085 * u)}" stroke="#6a0a0a" stroke-width="${f1(0.009 * u)}" fill="none" stroke-linecap="round"/><path d="M${f1(c[0])} ${f1(c[1])} C${f1(c[0] + 0.012 * u)} ${f1(c[1] + 0.02 * u)} ${f1(c[0] + 0.014 * u)} ${f1(c[1] + 0.035 * u)} ${f1(c[0] + 0.02 * u)} ${f1(c[1] + 0.05 * u)}" stroke="#8a1010" stroke-width="${f1(0.006 * u)}" fill="none" stroke-linecap="round"/>`);
    f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.016 * u)}" ry="${f1(0.014 * u)}" fill="#7a0a0a" opacity="0.8"/>`);
    SO.slab(f, ellP(c, 0.011 * u, 0.009 * u, 0, 12), [+f1(0.003 * u), +f1(-0.003 * u)], IRON(), { frontLum: 0.7, smooth: true }); f.raw(`<path d="M${f1(c[0] - 0.004 * u)} ${f1(c[1] - 0.003 * u)} l${f1(0.005 * u)} ${f1(-0.002 * u)}" stroke="#c8c8c8" stroke-width="${f1(0.002 * u)}"/>`);
    return A0(H.top, H.tips.concat([H.thumbTip]).sort((a, b) => a[0] - b[0]), [[-0.045, 0.07], [0.04, 0.07]], [[0, 0.0], [H.palm[0], H.palm[1] - 0.09]], [H.palm[0] - 0.02, H.palm[1] + 0.03, 0.014, 0.016], '#e0c8a0', { fireW: 0.3, fireH: 0.4 }); }
  const br = SO.MAT.bronze(); stand(); const H = BODY.handAt(f, q, u, { x: 0, y: 0.06, s: 1, col: br, spread: 0.7 }); const c = H.palm, cols = ['#c8541a', '#3a6a9a', '#c8a040', '#3e7a3a', '#5a2a8a', '#8a1a12'];
  // an alms hand: the palm engraved with rays, a string of six coloured beads hung over two fingers and swinging below the wrist
  { const pc = q(c[0], c[1]); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; f.raw(`<path d="M${f1(pc[0] + Math.cos(a) * 0.008 * u)} ${f1(pc[1] + Math.sin(a) * 0.008 * u)} L${f1(pc[0] + Math.cos(a) * (k % 2 ? 0.018 : 0.026) * u)} ${f1(pc[1] + Math.sin(a) * (k % 2 ? 0.018 : 0.026) * u)}" stroke="#4a3418" stroke-width="${f1(0.0018 * u)}"/>`); } f.raw(`<circle cx="${f1(pc[0])}" cy="${f1(pc[1])}" r="${f1(0.007 * u)}" fill="none" stroke="#4a3418" stroke-width="${f1(0.002 * u)}"/>`); }
  { const a0 = q(H.tips[1][0] - 0.004, H.tips[1][1] - 0.05), a1 = q(H.tips[2][0] + 0.004, H.tips[2][1] - 0.055), low = q(0.035, 0.04), pts = [a0, q(-0.025, 0.08), q(-0.005, 0.02), low, q(0.04, 0.09), a1]; cordLine(f, pts, f1(0.002 * u), '#8a6a3a');
    for (let k = 0; k < 6; k++) { const p = lerp(pts[1 + Math.floor(k / 2)], pts[2 + Math.floor(k / 2)], (k % 2) * 0.5 + 0.25), r2 = 0.0065 * u; f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r2)}" fill="${cols[k]}" stroke="${INK}" stroke-width="${f1(0.0016 * u)}"/><circle cx="${f1(p[0] - r2 * 0.35)}" cy="${f1(p[1] - r2 * 0.35)}" r="${f1(r2 * 0.28)}" fill="#fff" opacity="0.8"/>`); } }
  return A0(H.top, H.tips.concat([H.thumbTip]).sort((a, b) => a[0] - b[0]), [[-0.045, 0.07], [0.04, 0.07]], [[0, 0.0]], [c[0], c[1] + 0.035, 0.014, 0.016], '#e2c28a', { fireW: 0.3, fireH: 0.4 }); } });

// ---- FINGER: a hag's finger: a withered finger bone, its long horn nail, tied with red thread on its cord
def('finger', { size: 0.34, Yc: 0.14, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const sk = SO.mat('#7a6a4a', 'matte', { lit: '#b8a47a' }); cordLine(f, [q(0, 0.27), q(0, 0.6)], SO.w(3), '#4a3a2a');
  SO.tube(f, p => p, [q(0, 0.26), q(0.006, 0.18), q(-0.01, 0.1), q(0.01, 0.03)], SO.w(22), sk);
  for (const y of [0.18, 0.1]) f.raw(`<path d="M${q(-0.018, y).join(' ')} Q${q(0, y - 0.008).join(' ')} ${q(0.02, y).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none"/><path d="M${q(-0.014, y + 0.008).join(' ')} l${SO.w(8)} ${SO.w(-2)}" stroke="${INK}" stroke-width="${SO.w(1)}" opacity="0.6"/>`);
  f.raw(`<path d="${SO.sm([q(-0.002, 0.05), q(0.016, 0.04), q(0.03, -0.02), q(0.02, -0.03), q(0.004, 0.02)])}" fill="#c8b880" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 4; k++) cordLine(f, [q(-0.016, 0.24 - k * 0.008), q(0.016, 0.236 - k * 0.008)], SO.w(2.4), '#a81a12');
  return A0([0, 0.27], [[-0.012, 0.26], [0, 0.27], [0.012, 0.26]], [[-0.012, 0.18], [0.012, 0.18]], [[0.025, -0.03]], [0.0, 0.14, 0.006, 0.02], '#b8a47a', { fireW: 0.3, fireH: 0.4 }); } });

// ---- STIGMATA: three square iron nails, forged, one wet with blood
def('stigmata', { size: 0.3, Yc: 0.13, look: 0, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const iron = IRON();
  for (const [x, a, k] of [[-0.06, -0.25, 0], [0.0, 0.05, 1], [0.06, 0.3, 2]]) { const t = q(x + Math.sin(a) * 0.0, 0.26), b = q(x + Math.sin(a) * 0.2, 0.26 - Math.cos(a) * 0.24);
    f.raw(`<path d="M${f1(t[0] - SO.w(15))} ${f1(t[1])} L${f1(b[0] - SO.w(2))} ${f1(b[1])} L${f1(b[0] + SO.w(2))} ${f1(b[1])} L${f1(t[0] + SO.w(15))} ${f1(t[1])} Z" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(t[0] - SO.w(3))} ${f1(t[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${iron.lit}" stroke-width="${SO.w(2)}" opacity="0.6"/>`);
    SO.slab(f, ellP(t, SO.w(32), SO.w(13), 0, 14), [SO.w(3), SO.w(-3)], iron, { frontLum: 0.7, smooth: true });
    if (k === 1) f.raw(`<path d="M${f1(lerp(t, b, 0.5)[0])} ${f1(lerp(t, b, 0.5)[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#7a0a0a" stroke-width="${SO.w(16)}" stroke-linecap="round" opacity="0.85"/>`); }
  return A0([0, 0.27], [[-0.08, 0.26], [-0.03, 0.27], [0, 0.27], [0.03, 0.27], [0.08, 0.26]], [[-0.08, 0.26], [0.08, 0.26]], [[0.0, 0.02]], [0.0, 0.15, 0.006, 0.02], '#8e9090', { fireW: 0.4, fireH: 0.5 }); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const p = C.rotPt(C.P(0.0, 0.02, C.Z)); C.raw(FX.drop(C.r, [p[0], p[1] + 14], 1, 'blood')); } } });

// ---- PENTECOST: a polycandelon: a bronze disc of little glass lamps on its chains, each lamp's tongue of flame
def('pentecost', { size: 0.44, Yc: 0.2, look: 0.3, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const br = SO.MAT.bronze(), t = 0.3, c = q(0, 0.1);
  for (const sx of [-1, 0, 1]) chainF(f, q(sx * 0.15, 0.12), q(0, 0.6), 14, SO.w(5), IRON());
  for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI, p = [c[0] + Math.cos(a) * 0.15 * u, c[1] + Math.sin(a) * 0.15 * u * t]; if (k > 0 && k < 6) continue; }
  ring(f, c, 0.17 * u, 0.17 * u * t, SO.w(20), br); ring(f, c, 0.08 * u, 0.08 * u * t, SO.w(8), br);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, p0 = [c[0] + Math.cos(a) * 0.08 * u, c[1] + Math.sin(a) * 0.08 * u * t], p1 = [c[0] + Math.cos(a) * 0.17 * u, c[1] + Math.sin(a) * 0.17 * u * t]; SO.tube(f, p => p, [p0, p1], SO.w(6), br, { straight: true }); }
  const lamps = [0.5, 1.2, 1.9, 2.6, 0, 3.14].map(a => [c[0] + Math.cos(a + 0.2) * 0.125 * u, c[1] + Math.sin(a + 0.2) * 0.125 * u * t]).concat([c]).sort((a, b) => a[1] - b[1]);
  for (const p of lamps) { f.raw(`<path d="M${f1(p[0] - SO.w(26))} ${f1(p[1] - SO.w(16))} Q${f1(p[0] - SO.w(26))} ${f1(p[1] + SO.w(44))} ${f1(p[0])} ${f1(p[1] + SO.w(56))} Q${f1(p[0] + SO.w(26))} ${f1(p[1] + SO.w(44))} ${f1(p[0] + SO.w(26))} ${f1(p[1] - SO.w(16))} Z" fill="#8aa89a" opacity="0.6" stroke="${INK}" stroke-width="${SO.w(2)}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - SO.w(16))}" rx="${SO.w(26)}" ry="${SO.w(7)}" fill="#c8a040" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); smallFlame(f, [p[0], p[1] - SO.w(18)], SO.w(56)); }
  return A0([0, 0.18], [[-0.17, 0.1], [-0.1, 0.13], [0, 0.14], [0.1, 0.13], [0.17, 0.1]], [[-0.15, 0.06], [0.15, 0.06]], [[0, 0.04]], [0.08, 0.1, 0.02, 0.01], '#e2c28a', { fireW: 0.5, fireH: 0.4 }); } });

// ---- WAX HEART: a red wax heart stuck with pins, a thread wound about it
def('waxheart', { size: 0.26, Yc: 0.12, look: 0, set: rot([-12, 14]), draw({ f, u, q, v }) {
  const wax = SO.mat(['#8a1a1a', '#a83a2a'][v % 2], 'wax', { lit: '#e87a6a' }), hp = [q(0, 0.0), q(-0.09, 0.09), q(-0.11, 0.16), q(-0.08, 0.21), q(-0.03, 0.21), q(0, 0.17), q(0.03, 0.21), q(0.08, 0.21), q(0.11, 0.16), q(0.09, 0.09)];
  SO.slab(f, hp, [SO.w(8), SO.w(-6)], wax, { frontLum: 0.8, smooth: true });
  f.raw(`<path d="M${q(-0.07, 0.17).join(' ')} Q${q(-0.06, 0.2).join(' ')} ${q(-0.035, 0.2).join(' ')}" stroke="#fff" stroke-width="${SO.w(4)}" fill="none" opacity="0.5"/>`);
  for (let k = 0; k < 3; k++) cordLine(f, [q(-0.1, 0.13 - k * 0.03), q(0.0, 0.12 - k * 0.03 - 0.01), q(0.1, 0.14 - k * 0.03)], SO.w(2), '#e8e0c8');
  for (const [x, y, a] of [[-0.05, 0.15, -0.6], [0.04, 0.17, 0.4], [0.0, 0.08, 0.1], [0.06, 0.1, 0.9], [-0.04, 0.07, -1.0]]) { const p = q(x, y), e = [p[0] + Math.sin(a) * SO.w(60), p[1] - Math.cos(a) * SO.w(60)]; f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} L${f1(e[0])} ${f1(e[1])}" stroke="${INK}" stroke-width="${SO.w(4)}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(e[0])} ${f1(e[1])}" stroke="#d8dade" stroke-width="${SO.w(2)}"/>`); dot(f, e, SO.w(6), '#c8a040'); }
  return A0([0, 0.21], [[-0.11, 0.16], [-0.06, 0.21], [0, 0.17], [0.06, 0.21], [0.11, 0.16]], [[-0.09, 0.09], [0.09, 0.09]], [[0, 0.0]], [0.04, 0.12, 0.018, 0.018], '#e87a6a'); } });

// ---- BOUND: a roll of parchment bound with three turns of red cord and sealed
def('bound', { size: 0.34, Yc: 0.12, look: 0, set: rot([-16, 12]), draw({ f, u, q, v }) {
  const pm = SO.mat('#d8c8a0', 'matte', { lit: '#f4ead0' });
  SO.tube(f, p => p, [q(-0.16, 0.1), q(0.16, 0.1)], SO.w(56), pm, { straight: true, cap: 'butt' });
  for (const x of [-0.16, 0.16]) { const c = q(x, 0.1); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(10)}" ry="${SO.w(28)}" fill="${pm.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(c[0])} ${f1(c[1])} m0 ${SO.w(-18)} a${SO.w(6)} ${SO.w(18)} 0 1 0 0.1 0" stroke="#8a7a5a" stroke-width="${SO.w(1.4)}" fill="none"/>`); }
  for (const x of [-0.1, 0.0, 0.1]) for (let k = 0; k < 3; k++) cordLine(f, [q(x - 0.008 + k * 0.006, 0.135), q(x - 0.004 + k * 0.006, 0.065)], SO.w(3), '#a81a12');
  const s = q(0.0, 0.06); f.raw(`<path d="M${f1(s[0])} ${f1(s[1])} l${SO.w(-6)} ${SO.w(26)} M${f1(s[0])} ${f1(s[1])} l${SO.w(8)} ${SO.w(24)}" stroke="#a81a12" stroke-width="${SO.w(4)}"/>`); dot(f, [s[0], s[1] + SO.w(30)], SO.w(14), '#8a1a12', 2);
  return A0([0, 0.14], edgeLine(-0.16, 0.16, 0.135), [[-0.16, 0.065], [0.16, 0.065]], [[0, 0.0]], [0.06, 0.1, 0.02, 0.02], '#f4ead0'); } });

// ---- HEADSMAN'S BLOCK: an oak block, its neck notch worn and stained, an axe bitten into it
def('block', { size: 0.44, Yc: 0.16, look: 0.15, set: rot([-4]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' });
  SO.slab(f, [q(-0.18, 0.16), q(-0.05, 0.16), q(-0.03, 0.12), q(0.03, 0.12), q(0.05, 0.16), q(0.18, 0.16), q(0.2, 0.0), q(-0.2, 0.0)], [SO.w(24), SO.w(-14)], oak, { frontLum: 0.7 });
  grain(f, q, -0.2, 0.2, 0.0, 0.16, 7); f.raw(`<path d="${SO.sm([q(-0.03, 0.12), q(0.03, 0.12), q(0.035, 0.06), q(0.0, 0.03), q(-0.03, 0.07)])}" fill="#3a0a0a" opacity="0.55"/>`);
  const st = STEEL(); SO.tube(f, p => p, [q(0.1, 0.16), q(0.2, 0.42)], SO.w(14), OAK(), { straight: true }); blade(f, [q(0.06, 0.17), q(0.14, 0.16), q(0.15, 0.22), q(0.11, 0.24), q(0.06, 0.22)], st);
  return A0([0, 0.17], edgeLine(-0.18, 0.18, 0.16), [[-0.2, 0.0], [0.2, 0.0]], [[0, 0.03], [-0.15, 0.0]], [-0.1, 0.08, 0.03, 0.03], '#a8845a', { fireW: 0.5, fireH: 0.4 }); } });

// ---- AXE: a long-hafted bearded axe, the edge bright from the stone
def('axe', { size: 0.6, Yc: 0.3, look: 0, set: rot([28, -32, 22]), draw({ f, u, q, v }) {
  const st = STEEL(), ash = SO.mat('#8a6a42', 'matte', { lit: '#c8a878' });
  SO.tube(f, p => p, [q(0, 0.0), q(0.005, 0.3), q(0, 0.6)], SO.w(18), ash); SO.tube(f, p => p, [q(-0.002, 0.04), q(-0.002, 0.12)], SO.w(22), SO.mat('#3a2418', 'matte'), { straight: true });
  const hd = [q(0.01, 0.6), q(0.02, 0.6), q(0.12, 0.62), q(0.16, 0.6), q(0.16, 0.46), q(0.12, 0.44), q(0.08, 0.5), q(0.02, 0.53), q(0.01, 0.53)];
  SO.slab(f, hd, [SO.w(4), SO.w(-3)], IRON(), { frontLum: 0.6 }); f.raw(`<path d="${SO.sm([q(0.15, 0.6), q(0.165, 0.53), q(0.16, 0.46)], false)}" stroke="#eef2f4" stroke-width="${SO.w(6)}" fill="none"/>`);
  SO.slab(f, [q(-0.03, 0.61), q(0.015, 0.61), q(0.015, 0.52), q(-0.03, 0.52)], [SO.w(4), SO.w(-3)], IRON(), { frontLum: 0.55 });
  return A0([0.08, 0.62], [[-0.03, 0.61], [0.02, 0.61], [0.08, 0.615], [0.12, 0.62], [0.16, 0.6]], [[0.12, 0.44], [0.16, 0.46]], [[0.16, 0.46]], [0.08, 0.55, 0.014, 0.014], '#eef2f4', { fireW: 0.2, fireH: 0.3 }); } });

// ---- BONESAW: a surgeon's frame saw, its fine teeth, the turned handle
def('saw', { size: 0.44, Yc: 0.18, look: 0, set: rot([-20, 24]), draw({ f, u, q, v }) {
  const st = STEEL(), iron = IRON();
  SO.tube(f, p => p, [q(-0.18, 0.04), q(-0.18, 0.26), q(0.18, 0.26), q(0.18, 0.04)], SO.w(9), iron);
  const bl = [q(-0.18, 0.06), q(0.18, 0.06), q(0.18, 0.02), q(-0.18, 0.02)]; SO.face(f, bl, st, { lum: 0.85 });
  let d = `M${q(-0.18, 0.02).join(' ')}`; for (let k = 0; k < 36; k++) d += ` L${q(-0.18 + (k + 0.5) * 0.01, 0.008).join(' ')} L${q(-0.18 + (k + 1) * 0.01, 0.02).join(' ')}`; f.raw(`<path d="${d}" fill="${st.mid}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`);
  SO.tube(f, p => p, [q(-0.18, 0.15), q(-0.3, 0.12)], SO.w(24), SO.mat('#2a2420', 'matte', { lit: '#6a5a4a' }));
  return A0([0, 0.26], edgeLine(-0.18, 0.18, 0.26), [[-0.18, 0.02], [0.18, 0.02]], [[0.0, 0.008], [0.1, 0.008]], [0.05, 0.04, 0.01, 0.01], '#e0e4e8', { fireW: 0.3, fireH: 0.4 }); } });

// ---- RAPIER / MAIN GAUCHE: a swept-hilt rapier; a parrying dagger, its broad guard and side ring
const thin = (kind) => ({ f, u, q, v }) => { const st = STEEL(), gild = [SO.MAT.darkIron(), BRASS()][v % 2], L2 = kind === 'rapier' ? 0.7 : 0.36;
  f.raw(`<path d="${SO.pd([q(-0.01, L2), q(0.01, L2), q(0.002, 0.02), q(-0.002, 0.02)])}" fill="#b8bec4" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); SO.line(f, [q(-0.006, L2 - 0.02), q(-0.001, 0.08)], 1.6, '#f4f8fa', { op: 0.7, straight: true });
  if (kind === 'rapier') { SO.tube(f, p => p, [q(-0.08, L2 + 0.06), q(-0.06, L2 + 0.01), q(0, L2), q(0.06, L2 + 0.01), q(0.08, L2 - 0.02)], SO.w(7), gild); SO.tube(f, p => p, [q(0.06, L2 + 0.01), q(0.05, L2 + 0.08), q(0.0, L2 + 0.12)], SO.w(6), gild); ring(f, q(0, L2 - 0.015), 0.035 * u, 0.02 * u, SO.w(6), gild); }
  else { SO.slab(f, [q(-0.1, L2 + 0.02), q(-0.02, L2 + 0.005), q(0.02, L2 + 0.005), q(0.1, L2 + 0.02), q(0.1, L2 - 0.005), q(-0.1, L2 - 0.005)], [SO.w(4), SO.w(-3)], gild, { frontLum: 0.7 }); ring(f, q(0.03, L2 - 0.02), 0.022 * u, 0.018 * u, SO.w(6), gild); }
  SO.tube(f, p => p, [q(0, L2 + 0.01), q(0, L2 + 0.11)], SO.w(16), SO.mat('#2a2420', 'matte', { lit: '#6a5a4a' }), { straight: true }); for (let k = 0; k < 7; k++) f.raw(`<path d="M${q(-0.01, L2 + 0.02 + k * 0.012).join(' ')} L${q(0.01, L2 + 0.026 + k * 0.012).join(' ')}" stroke="#c8a040" stroke-width="${SO.w(1.6)}"/>`);
  turned(f, q, u, [[0.012, L2 + 0.14], [0.024, L2 + 0.125], [0.014, L2 + 0.11]], gild, { t: 0.9, top: 'flat' });
  return A0([0, L2 * 0.8], [[-0.01, L2 * 0.9], [-0.008, L2 * 0.6], [-0.006, L2 * 0.4], [-0.004, L2 * 0.2]], [[-0.08, L2], [0.08, L2]], [[0, 0.02]], [0, L2 * 0.55, 0.006, 0.02], '#e0e4e8', { fireW: 0.12, fireH: 0.25 }); };
def('rapier', { size: 0.8, Yc: 0.44, look: 0, set: rot([36, -32]), draw: thin('rapier') });
def('maingauche', { size: 0.5, Yc: 0.25, look: 0, set: rot([-30, 26]), draw: thin('main') });

// ---- SCABBARD: a sword sheathed: the leather scabbard, its locket and chape, the hilt above
def('scabbard', { size: 0.7, Yc: 0.4, look: 0, set: rot([30, -26]), draw({ f, u, q, v }) {
  const lea = SO.mat(['#4a2a1a', '#2a2420'][v % 2], 'matte', { lit: '#8a6a4a' }), br = BRASS();
  SO.slab(f, [q(-0.03, 0.66), q(0.03, 0.66), q(0.024, 0.06), q(0, 0.02), q(-0.024, 0.06)], [SO.w(4), SO.w(-3)], lea, { frontLum: 0.65 });
  SO.slab(f, [q(-0.033, 0.66), q(0.033, 0.66), q(0.033, 0.6), q(-0.033, 0.6)], [SO.w(4), SO.w(-3)], br, { frontLum: 0.8 }); SO.slab(f, [q(-0.026, 0.1), q(0.026, 0.1), q(0, 0.015)], [SO.w(4), SO.w(-3)], br, { frontLum: 0.8 });
  f.stitches([q(0, 0.59), q(0, 0.12)], '#c8a878', 1.4); SO.slab(f, [q(-0.11, 0.69), q(0.11, 0.69), q(0.1, 0.665), q(-0.1, 0.665)], [SO.w(6), SO.w(-5)], IRON(), { frontLum: 0.65 });
  SO.tube(f, p => p, [q(0, 0.69), q(0, 0.82)], SO.w(18), SO.mat('#4a3020', 'matte'), { straight: true }); turned(f, q, u, [[0.022, 0.86], [0.034, 0.84], [0.024, 0.82]], IRON(), { t: 0.9, top: 'flat' });
  return A0([0, 0.6], [[-0.03, 0.62], [-0.028, 0.45], [-0.026, 0.3], [-0.024, 0.15]], [[-0.1, 0.665], [0.1, 0.665]], [[0, 0.015]], [0, 0.35, 0.012, 0.03], '#8a6a4a', { fireW: 0.12, fireH: 0.25 }); } });

// ---- BEACON: an iron cresset on its pole, the basket of bars, pitch and tow in it
def('beacon', { size: 0.6, Yc: 0.28, look: 0.15, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const iron = IRON(); SO.tube(f, p => p, [q(0, 0.0), q(0, 0.42)], SO.w(14), iron, { straight: true });
  const t = 0.3; for (let k = 0; k < 7; k++) { const x = -0.1 + k * 0.034, xb = x * 0.45; SO.tube(f, p => p, [q(xb, 0.42), q(x, 0.6)], SO.w(6), iron, { straight: true }); }
  for (const [y, r] of [[0.6, 0.11], [0.5, 0.075]]) ring(f, q(0, y), r * u, r * u * t, SO.w(7), iron);
  part(f, [q(-0.08, 0.58), q(-0.05, 0.63), q(0, 0.62), q(0.06, 0.64), q(0.09, 0.58), q(0.05, 0.5), q(-0.05, 0.5)], '#2a1a10', { shade: 0.4 });
  for (let k = 0; k < 6; k++) { const p = q(-0.06 + k * 0.024, 0.56 + (k % 2) * 0.03); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(12)} ${SO.w(2)}" stroke="#ff8a2c" stroke-width="${SO.w(3)}"/>`); }
  return A0([0, 0.62], [[-0.11, 0.6], [-0.05, 0.62], [0, 0.63], [0.05, 0.62], [0.11, 0.6]], [[-0.075, 0.5], [0.075, 0.5]], [[0, 0.0]], [0.02, 0.3, 0.007, 0.03], '#8e9090', { fireW: 0.45, fireH: 0.6, hot: 1 }); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const b = C.rotPt(C.P(0, 0.62, C.Z)), k = C.K(C.Z); C.raw(FX.fire(C.r, b, k * 0.6 * 0.3, k * 0.6 * 0.4, { n: 4, smoke: 0.5 })); } } });

// ---- BARK BUNDLE: strips of ironbark tied in a bundle, their rough outsides and pale insides
def('barkbundle', { size: 0.4, Yc: 0.16, look: 0.05, set: rot([-24, 20]), draw({ f, u, q, C, v }) {
  for (let k = 0; k < 7; k++) { const x = -0.05 + k * 0.016, y0 = (k % 3) * 0.02, pts = [q(x - 0.01, y0), q(x + 0.006, y0), q(x + 0.01, 0.34 - (k % 2) * 0.03), q(x - 0.006, 0.35 - (k % 2) * 0.03)];
    part(f, pts, k % 2 ? '#4a3a2e' : '#d8c09a', { shade: 0.4, hi: 0.1 }); if (k % 2) for (let j = 0; j < 5; j++) f.raw(`<path d="M${q(x - 0.006, 0.05 + j * 0.06).join(' ')} l${SO.w(8)} ${SO.w(-4)}" stroke="#1a120c" stroke-width="${SO.w(1.6)}"/>`); }
  for (const y of [0.1, 0.24]) for (let k = 0; k < 3; k++) cordLine(f, [q(-0.065, y + k * 0.008), q(0.07, y + k * 0.008 + 0.004)], SO.w(3), '#a08a5a');
  return A0([0, 0.34], edgeLine(-0.06, 0.07, 0.33), [[-0.06, 0.0], [0.07, 0.02]], [[0, 0.0]], [0.0, 0.17, 0.01, 0.03], '#d8c09a', { fireW: 0.4, fireH: 0.4 }); } });

// ---- PLAGUE PIT: a grave spade driven into a heap of quicklime and earth, a bone thrown up with it
def('plaguepit', { size: 0.5, Yc: 0.2, look: 0.15, set: rot([-4, 4]), draw({ f, u, q, v }) {
  part(f, [q(-0.24, 0.0), q(-0.16, 0.08), q(-0.06, 0.13), q(0.04, 0.12), q(0.14, 0.08), q(0.24, 0.0)], '#4a3a2a', { shade: 0.45 });
  part(f, [q(-0.14, 0.07), q(-0.06, 0.12), q(0.02, 0.115), q(0.08, 0.09), q(0.02, 0.07), q(-0.08, 0.06)], '#e8e4d8', { shade: 0.3 });
  SO.tube(f, p => p, [q(0.06, 0.1), q(0.14, 0.5)], SO.w(12), OAK(), { straight: true }); SO.tube(f, p => p, [q(0.12, 0.5), q(0.17, 0.49)], SO.w(12), OAK(), { straight: true });
  SO.face(f, [q(0.02, 0.06), q(0.08, 0.05), q(0.09, 0.15), q(0.05, 0.16)], IRON(), { lum: 0.6 });
  const bone = SO.mat('#d0c4a0', 'matte', { lit: '#f4ecd8' }); SO.tube(f, p => p, [q(-0.14, 0.1), q(-0.04, 0.14)], SO.w(12), bone, { straight: true }); for (const p of [q(-0.14, 0.1), q(-0.04, 0.14)]) dot(f, p, SO.w(9), bone.mid, 2.4);
  return A0([-0.04, 0.13], [[-0.16, 0.08], [-0.06, 0.13], [0.04, 0.12], [0.14, 0.08], [0.24, 0.0]], [[-0.2, 0.0], [0.2, 0.0]], [[-0.1, 0.0], [0.1, 0.0]], [-0.12, 0.05, 0.025, 0.02], '#8a7a60', { fireW: 0.6, fireH: 0.5 }); } });

// ---- UNICORN HORN: a narwhal's spiral tusk on its silver mount, a chain to hang it
def('unicornhorn', { size: 0.6, Yc: 0.28, look: 0, set: rot([28, -24]), draw({ f, u, q, v }) {
  const iv = SO.mat('#d8ccaa', 'matte', { lit: '#f8f0dc' }); SO.slab(f, [q(-0.03, 0.08), q(0.03, 0.08), q(0.004, 0.62), q(-0.004, 0.62)], [SO.w(3), SO.w(-2)], iv, { frontLum: 0.85 });
  for (let k = 0; k < 18; k++) { const y = 0.1 + k * 0.028, w = 0.03 * (1 - (y - 0.08) / 0.56); f.raw(`<path d="M${q(-w, y).join(' ')} Q${q(0, y + 0.006).join(' ')} ${q(w, y + 0.018).join(' ')}" stroke="#8a7a5a" stroke-width="${SO.w(1.6)}" fill="none"/>`); }
  const sil = SO.mat('#9a9ca0', 'metal', { lit: '#f0f2f4' }); turned(f, q, u, [[0.034, 0.1], [0.04, 0.08], [0.04, 0.03], [0.05, 0.0]], sil, { t: 0.4, top: 'flat' }); for (let k = -2; k <= 2; k++) dot(f, q(k * 0.015, 0.055), SO.w(3), k % 2 ? '#8a1a2a' : '#2a6a8a');
  return A0([0, 0.62], [[-0.028, 0.12], [-0.02, 0.3], [-0.012, 0.45], [-0.004, 0.6]], [[-0.04, 0.03], [0.04, 0.03]], [[0, 0.0]], [0, 0.3, 0.01, 0.02], '#f8f0dc', { fireW: 0.15, fireH: 0.3 }); } });

// ---- FIFTH PHIAL: a little wooden rack of four phials and the empty fifth socket
def('quintrack', { size: 0.4, Yc: 0.16, look: 0.15, set: rot([-6, 6]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), cols = ['#c8541a', '#3e7a5a', '#5a2a8a', '#c8a040'];
  box(f, q, -0.2, 0.2, 0.0, 0.04, oak, 0.72, [10, -8]);
  for (let k = 0; k < 5; k++) { const x = -0.16 + k * 0.08; if (k === 4) { f.raw(`<ellipse cx="${q(x, 0.14)[0]}" cy="${q(x, 0.14)[1]}" rx="${f1(0.022 * u)}" ry="${SO.w(6)}" fill="#120c08" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); continue; }
    const pr = [[0.008, 0.26], [0.01, 0.25], [0.01, 0.2], [0.02, 0.17], [0.022, 0.06], [0.016, 0.03]]; f.raw(`<path d="${SO.sm([...pr.map(([r, y]) => q(x + r, y)), ...pr.slice().reverse().map(([r, y]) => q(x - r, y))])}" fill="#9aa8a8" opacity="0.45" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="${SO.pd([q(x - 0.02, 0.12), q(x + 0.02, 0.12), q(x + 0.02, 0.04), q(x - 0.02, 0.04)])}" fill="${cols[k]}" opacity="0.85"/>`); turned(f, q, u, [[0.006, 0.275], [0.011, 0.268], [0.01, 0.255]], SO.mat('#a8885a', 'matte'), { t: 0.3, top: 'flat', dx: x }); }
  box(f, q, -0.2, 0.2, 0.12, 0.15, oak, 0.8, [10, -8]); for (const x of [-0.2, 0.18]) box(f, q, x, x + 0.02, 0.0, 0.15, oak, 0.6, [4, -3]);
  return A0([0.16, 0.16], edgeLine(-0.2, 0.2, 0.15), [[-0.2, 0.0], [0.2, 0.0]], [[0, 0.0]], [-0.1, 0.08, 0.02, 0.02], '#a8845a'); } });

// ---- POMEGRANATE: a split pomegranate, its crown, its seeds wet and red
def('pomegranate', { size: 0.26, Yc: 0.11, look: 0.1, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const c = q(0, 0.1); part(f, ellP(c, 0.11 * u, 0.1 * u, 0, 30), '#8a2a1a', { shade: 0.45, hi: 0.2 });
  for (let k = -2; k <= 2; k++) f.raw(`<path d="${SO.pd([q(k * 0.012 - 0.006, 0.195), q(k * 0.014, 0.23), q(k * 0.012 + 0.006, 0.195)])}" fill="#6a1a10" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
  const sp = [q(-0.02, 0.18), q(0.06, 0.15), q(0.09, 0.06), q(0.03, 0.02), q(0.0, 0.08)]; f.raw(`<path d="${SO.sm(sp)}" fill="#e8d8b0" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (let k = 0; k < 22; k++) { const p = lerp(lerp(sp[0], sp[2], (k % 5) / 5), lerp(sp[3], sp[1], (k % 5) / 5), Math.floor(k / 5) / 5 + 0.1); dot(f, p, SO.w(6), k % 3 ? '#b81a2a' : '#e83a4a', 1.2); }
  return A0([0, 0.23], [[-0.11, 0.1], [-0.07, 0.17], [0, 0.2], [0.07, 0.17], [0.11, 0.1]], [[-0.08, 0.03], [0.08, 0.03]], [[0.03, 0.02]], [-0.05, 0.08, 0.02, 0.02], '#e8d8b0'); } });

// ---- THORN HEDGE: a hawthorn branch, its long thorns and small leaves, white may flowers
def('barbs', { size: 0.42, Yc: 0.18, look: 0, set: rot([-16, 20]), draw({ f, u, q, v }) {
  const st = [q(-0.2, 0.0), q(-0.08, 0.1), q(0.04, 0.16), q(0.2, 0.3)]; f.raw(`<path d="${SO.sm(st, false)}" stroke="${INK}" stroke-width="${SO.w(30)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(st, false)}" stroke="#4a3a2a" stroke-width="${SO.w(22)}" fill="none" stroke-linecap="round"/>`);
  for (let k = 0; k < 10; k++) { const p = lerp(st[Math.floor(k / 3.4)], st[Math.floor(k / 3.4) + 1], (k % 3.4) / 3.4), sd = k % 2 ? 1 : -1, e = [p[0] + SO.w(20) * sd, p[1] - SO.w(70) * sd]; f.raw(`<path d="M${f1(p[0] - SO.w(9))} ${f1(p[1])} L${f1(e[0])} ${f1(e[1])} L${f1(p[0] + SO.w(9))} ${f1(p[1])} Z" fill="#3a2a1e" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
  for (const [i, tt] of [[0, 0.5], [1, 0.4], [2, 0.6]]) { const p = lerp(st[i], st[i + 1], tt); for (let j = 0; j < 3; j++) f.raw(`<ellipse cx="${f1(p[0] + (j - 1) * SO.w(34))}" cy="${f1(p[1] - SO.w(34))}" rx="${SO.w(22)}" ry="${SO.w(15)}" fill="#4a6a34" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); for (let j = 0; j < 2; j++) dot(f, [p[0] + (j - 0.5) * SO.w(46), p[1] - SO.w(62)], SO.w(13), '#f0ece0', 2); }
  return A0([0.2, 0.3], [[-0.08, 0.1], [0.04, 0.16], [0.12, 0.23], [0.2, 0.3]], [[-0.08, 0.1], [0.1, 0.2]], [[-0.2, 0.0]], [0.04, 0.16, 0.01, 0.01], '#c8a878', { fireW: 0.4, fireH: 0.5 }); } });

// ---- MITTEN: a pair of thick wool mittens, their cuffs and the cord between them
def('mitten', { size: 0.34, Yc: 0.15, look: 0, set: rot([-10, 8]), draw({ f, u, q, v }) {
  const col = ['#7a2a1a', '#2a4a6a', '#5a5a3a'][v % 3];
  cordLine(f, [q(-0.1, 0.02), q(0, -0.03), q(0.1, 0.03)], SO.w(3), mix(col, '#e8e0c8', 0.4));
  for (const [x, s] of [[-0.09, -1], [0.09, 1]]) { const Q = (a, b) => q(x + a * s, b); part(f, [Q(-0.045, 0.05), Q(0.045, 0.05), Q(0.05, 0.16), Q(0.07, 0.18), Q(0.08, 0.23), Q(0.065, 0.24), Q(0.045, 0.21), Q(0.04, 0.27), Q(0.0, 0.3), Q(-0.04, 0.27), Q(-0.05, 0.16)], col, { shade: 0.4, hi: 0.12 });
    box(f, q, x - 0.05, x + 0.05, 0.0, 0.06, SO.mat(mix(col, '#e8e0c8', 0.5), 'matte'), 0.8, [3, -2]); for (let k = 0; k < 5; k++) f.raw(`<path d="M${Q(-0.04 + k * 0.02, 0.01).join(' ')} l0 ${SO.w(-30)}" stroke="${INK}" stroke-width="${SO.w(1.2)}" opacity="0.5"/>`);
    for (let k = 0; k < 4; k++) f.raw(`<path d="M${Q(-0.03, 0.09 + k * 0.04).join(' ')} l${SO.w(8 * s)} ${SO.w(-6)} l${SO.w(8 * s)} ${SO.w(6)}" stroke="${mix(col, '#e8e0c8', 0.5)}" stroke-width="${SO.w(1.6)}" fill="none"/>`); }
  return A0([0, 0.3], [[-0.13, 0.24], [-0.09, 0.3], [0, 0.26], [0.09, 0.3], [0.13, 0.24]], [[-0.14, 0.0], [0.14, 0.0]], [[-0.09, 0.0], [0.09, 0.0]], [0.09, 0.14, 0.02, 0.025], '#e8e0c8'); } });

// ---- CALTROP: four iron spikes forged so one always stands up, a couple more scattered
def('caltrops', { size: 0.24, Yc: 0.09, look: 0.2, draw({ f, u, q, v }) {
  const iron = IRON(); for (const [x, y, s, a] of [[0, 0.03, 1, 0], [-0.12, 0.0, 0.6, 0.6], [0.12, 0.01, 0.55, -0.4]]) { const c = q(x, y + 0.04 * s);
    for (const [dx, dy] of [[0, -1], [-0.9, 0.45], [0.9, 0.45], [0.2, 0.3]].map(([a1, b1]) => [a1 * Math.cos(a) - b1 * Math.sin(a), a1 * Math.sin(a) + b1 * Math.cos(a)])) { const e = [c[0] + dx * 0.085 * u * s, c[1] + dy * 0.085 * u * s]; f.raw(`<path d="M${f1(c[0] - SO.w(12) * s)} ${f1(c[1])} L${f1(e[0])} ${f1(e[1])} L${f1(c[0] + SO.w(12) * s)} ${f1(c[1])} Z" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(3)}"/><path d="M${f1(c[0])} ${f1(c[1])} L${f1(e[0])} ${f1(e[1])}" stroke="${iron.lit}" stroke-width="${SO.w(3)}" opacity="0.6"/>`); } dot(f, c, SO.w(13) * s, iron.mid, 2.4); }
  return A0([0, 0.1], [[-0.06, 0.04], [-0.02, 0.08], [0, 0.1], [0.03, 0.07], [0.06, 0.04]], [[-0.06, 0.04], [0.06, 0.04]], [[0, 0.0]], [0.0, 0.05, 0.006, 0.006], '#8e9090', { fireW: 0.6, fireH: 0.6 }); } });

// ---- SAINT'S BANNER: a painted banner on its crossbar and staff, swallow-tailed, fringed
def('banner', { size: 0.62, Yc: 0.3, look: 0, set: { rot: 0 }, draw({ f, u, q, v }) {
  const col = ['#7a1a12', '#2a3a6a', '#2e5a3a'][v % 3]; SO.tube(f, p => p, [q(0, 0.0), q(0, 0.64)], SO.w(10), OAK(), { straight: true }); turned(f, q, u, [[0.004, 0.68], [0.018, 0.66], [0.01, 0.64]], BRASS(), { t: 0.6, top: 'flat' });
  SO.tube(f, p => p, [q(-0.16, 0.58), q(0.16, 0.58)], SO.w(8), OAK(), { straight: true }); for (const sx of [-1, 1]) cordLine(f, [q(0, 0.64), q(sx * 0.16, 0.58)], SO.w(2.4), '#c8a040');
  const cl = [q(-0.15, 0.58), q(0.15, 0.58), q(0.15, 0.16), q(0.06, 0.08), q(0.0, 0.17), q(-0.06, 0.08), q(-0.15, 0.16)]; part(f, cl, col, { shade: 0.35, hi: 0.12 });
  for (const x of [-0.08, 0.08]) f.raw(`<path d="M${q(x, 0.56).join(' ')} Q${q(x + 0.01, 0.35).join(' ')} ${q(x - 0.01, 0.14).join(' ')}" stroke="${mix(col, INK, 0.5)}" stroke-width="${SO.w(2.4)}" fill="none" opacity="0.6"/>`);
  const c = q(0, 0.4); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.07 * u)}" fill="#e8c868" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${q(0, 0.45).join(' ')} L${q(0, 0.3).join(' ')} M${q(-0.04, 0.4).join(' ')} L${q(0.04, 0.4).join(' ')}" stroke="${col}" stroke-width="${SO.w(8)}"/>`);
  for (let k = 0; k < 9; k++) { const p = lerp(q(-0.15, 0.16), q(-0.06, 0.08), k / 8); cordLine(f, [p, [p[0], p[1] + SO.w(10)]], SO.w(2), '#c8a040'); const p2 = lerp(q(0.06, 0.08), q(0.15, 0.16), k / 8); cordLine(f, [p2, [p2[0], p2[1] + SO.w(10)]], SO.w(2), '#c8a040'); }
  return A0([0, 0.66], edgeLine(-0.16, 0.16, 0.58), [[-0.15, 0.16], [0.15, 0.16]], [[-0.06, 0.08], [0.06, 0.08]], [0.08, 0.3, 0.03, 0.04], mix(col, '#e8d8b8', 0.5), { fireW: 0.4, fireH: 0.3 }); } });

// ---- MERLON (Ice Rampart): a merlon of dressed stone, its arrow slit, a coping
def('merlon', { size: 0.56, Yc: 0.26, look: 0.15, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const st = SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }); SO.slab(f, [q(-0.18, 0.5), q(0.18, 0.5), q(0.18, 0.0), q(-0.18, 0.0)], [SO.w(26), SO.w(-16)], st, { frontLum: 0.7 });
  for (let r = 0; r < 6; r++) { const y = r * 0.085; f.raw(`<path d="M${q(-0.18, y).join(' ')} L${q(0.18, y).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); for (let k = 0; k < 3; k++) { const x = -0.18 + (k + (r % 2) * 0.5) * 0.13; if (x > -0.17 && x < 0.17) f.raw(`<path d="M${q(x, y).join(' ')} L${q(x, y + 0.085).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); } }
  f.raw(`<path d="${SO.pd([q(-0.015, 0.4), q(0.015, 0.4), q(0.015, 0.12), q(-0.015, 0.12)])}" fill="#0c0a08" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); SO.slab(f, [q(-0.2, 0.54), q(0.2, 0.54), q(0.2, 0.5), q(-0.2, 0.5)], [SO.w(28), SO.w(-18)], st, { frontLum: 0.85 });
  return A0([0, 0.54], edgeLine(-0.2, 0.2, 0.54), [[-0.2, 0.5], [0.2, 0.5]], [[-0.15, 0.0], [0.15, 0.0]], [0.09, 0.25, 0.04, 0.04], '#c0bcb0', { fireW: 0.5, fireH: 0.3 }); } });

// ---- IRON MAIDEN: the open case of the iron maiden: its spiked doors, its nailed inside (no face on it)
def('ironmaiden', { size: 0.66, Yc: 0.32, look: 0.05, set: rot([-3, 3]), draw({ f, u, q, v }) {
  const iron = IRON(), out = [q(-0.12, 0.0), q(0.12, 0.0), q(0.14, 0.4), q(0.1, 0.56), q(0.0, 0.62), q(-0.1, 0.56), q(-0.14, 0.4)];
  SO.slab(f, out, [SO.w(10), SO.w(-6)], iron, { frontLum: 0.55 }); f.raw(`<path d="${SO.sm([q(-0.1, 0.03), q(0.1, 0.03), q(0.11, 0.4), q(0.08, 0.54), q(0, 0.59), q(-0.08, 0.54), q(-0.11, 0.4)])}" fill="#100a08" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (let k = 0; k < 14; k++) { const p = q(-0.07 + (k % 4) * 0.045 + (Math.floor(k / 4) % 2) * 0.02, 0.08 + Math.floor(k / 4) * 0.12); f.raw(`<path d="M${f1(p[0] - SO.w(4))} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - SO.w(16))} L${f1(p[0] + SO.w(4))} ${f1(p[1])} Z" fill="#8e9090" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  const door = [q(0.14, 0.4), q(0.26, 0.38), q(0.28, 0.02), q(0.12, 0.0)]; SO.face(f, door, iron, { lum: 0.42 });
  for (let k = 0; k < 8; k++) { const p = lerp(lerp(q(0.15, 0.36), q(0.25, 0.35), (k % 2) * 0.8 + 0.1), lerp(q(0.15, 0.04), q(0.26, 0.04), (k % 2) * 0.8 + 0.1), Math.floor(k / 2) / 4 + 0.1); f.raw(`<path d="M${f1(p[0])} ${f1(p[1] - SO.w(4))} L${f1(p[0] - SO.w(22))} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] + SO.w(4))} Z" fill="#8e9090" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
  for (const y of [0.1, 0.3]) SO.slab(f, [q(0.1, y + 0.012), q(0.16, y + 0.012), q(0.16, y - 0.012), q(0.1, y - 0.012)], [SO.w(3), SO.w(-2)], iron, { frontLum: 0.7 });
  return A0([0, 0.62], [[-0.14, 0.4], [-0.1, 0.56], [0, 0.62], [0.1, 0.56], [0.14, 0.4]], [[-0.12, 0.0], [0.12, 0.0]], [[0, 0.0]], [-0.02, 0.3, 0.04, 0.05], '#8e9090', { fireW: 0.4, fireH: 0.3 }); } });

// ---- IRON ROSE: a rose forged in iron, its beaten petals and leaves, the thorny stem
def('ironrose', { size: 0.4, Yc: 0.18, look: 0, set: rot([-24, 20]), draw({ f, u, q, v }) {
  const iron = SO.mat('#3e3a3a', 'metal', { lit: '#9a8a86' }); SO.tube(f, p => p, [q(0, 0.0), q(0.01, 0.16), q(-0.005, 0.28)], SO.w(8), iron);
  for (const [y, sd] of [[0.07, 1], [0.13, -1], [0.2, 1]]) f.raw(`<path d="M${q(0.004, y).join(' ')} l${SO.w(6 * sd)} ${SO.w(-10)}" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`);
  for (const [x, y, a] of [[0.0, 0.12, 0.5], [0.0, 0.18, -0.5]]) { const p = q(x, y); f.raw(`<ellipse cx="${f1(p[0] + Math.sin(a) * SO.w(30))}" cy="${f1(p[1] - SO.w(10))}" rx="${SO.w(28)}" ry="${SO.w(12)}" transform="rotate(${f1(-a * 60)} ${f1(p[0] + Math.sin(a) * SO.w(30))} ${f1(p[1] - SO.w(10))})" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  const c = q(-0.005, 0.31); for (let k = 0; k < 4; k++) { const r = (0.06 - k * 0.013) * u, a0 = k * 0.8; f.raw(`<path d="${SO.sm(Array.from({ length: 9 }, (_, i) => { const a = a0 + i / 9 * Math.PI * 2; return [c[0] + Math.cos(a) * r * (1 + 0.15 * Math.sin(a * 3)), c[1] + Math.sin(a) * r * 0.75]; }))}" fill="${mix(iron.mid, iron.lit, k * 0.2)}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); }
  return A0([0, 0.36], [[-0.06, 0.31], [-0.03, 0.35], [0, 0.36], [0.03, 0.35], [0.06, 0.31]], [[-0.05, 0.28], [0.05, 0.28]], [[0, 0.0]], [0.0, 0.31, 0.012, 0.01], '#9a8a86', { fireW: 0.3, fireH: 0.4 }); } });

// ---- PALISADE: sharpened stakes lashed in a row
def('stakes', { size: 0.5, Yc: 0.22, look: 0.05, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const w = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' });
  for (let k = 0; k < 6; k++) { const x = -0.2 + k * 0.08, h = 0.38 + (k % 3) * 0.04; SO.slab(f, [q(x - 0.03, 0.0), q(x + 0.03, 0.0), q(x + 0.03, h - 0.06), q(x, h), q(x - 0.03, h - 0.06)], [SO.w(5), SO.w(-4)], w, { frontLum: 0.6 + (k % 2) * 0.12 }); f.raw(`<path d="${SO.pd([q(x - 0.03, h - 0.06), q(x, h), q(x + 0.005, h - 0.06)])}" fill="#d8b888" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  for (const y of [0.08, 0.26]) cordLine(f, [q(-0.24, y), q(0.24, y + 0.01)], SO.w(5), '#a08a5a');
  return A0([0, 0.42], [[-0.2, 0.38], [-0.12, 0.42], [0, 0.46], [0.12, 0.4], [0.2, 0.42]], [[-0.23, 0.0], [0.23, 0.0]], [[-0.1, 0.0], [0.1, 0.0]], [0.02, 0.2, 0.02, 0.03], '#d8b888', { fireW: 0.5, fireH: 0.4 }); } });

// ---- FUR MANTLE: a fur mantle folded, its pelt edge, a brooch at its throat
def('pelt', { size: 0.42, Yc: 0.17, look: 0.1, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const fur = ['#6a5038', '#8a8478', '#3a2e24'][v % 3], out = [q(-0.2, 0.04), q(-0.12, 0.0), q(0.0, 0.02), q(0.12, 0.0), q(0.2, 0.04), q(0.18, 0.18), q(0.1, 0.28), q(0.0, 0.3), q(-0.1, 0.28), q(-0.18, 0.18)];
  part(f, out, fur, { shade: 0.45, hi: 0.15 }); for (let k = 0; k < 40; k++) { const p = lerp(out[k % 10], out[(k + 1) % 10], (k * 0.37) % 1); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(4)} ${SO.w(10)}" stroke="${mix(fur, '#fff', 0.3)}" stroke-width="${SO.w(1.4)}"/>`); }
  for (const pts of [[q(-0.1, 0.25), q(-0.06, 0.06)], [q(0.08, 0.26), q(0.1, 0.05)], [q(0, 0.28), q(0.0, 0.03)]]) f.raw(`<path d="M${pts[0].join(' ')} Q${lerp(pts[0], pts[1], 0.5)[0] + SO.w(10)} ${lerp(pts[0], pts[1], 0.5)[1]} ${pts[1].join(' ')}" stroke="${mix(fur, INK, 0.6)}" stroke-width="${SO.w(3)}" fill="none"/>`);
  part(f, ellP(q(0, 0.24), 0.03 * u, 0.03 * u, 0, 14), '#c8a040', { shade: 0.4, hi: 0.3 }); dot(f, q(0, 0.24), SO.w(5), '#8a1a2a');
  return A0([0, 0.3], [[-0.18, 0.18], [-0.1, 0.28], [0, 0.3], [0.1, 0.28], [0.18, 0.18]], [[-0.2, 0.04], [0.2, 0.04]], [[0, 0.02]], [0.08, 0.14, 0.025, 0.025], mix(fur, '#fff', 0.3)); } });

// ---- BRIAR MAIL: a mail shirt laid out, its rings, the short sleeves, the hem
def('hauberk', { size: 0.5, Yc: 0.24, look: 0.05, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const st = SO.mat('#5c5e62', 'metal', { lit: '#c8cac8' }), out = [q(-0.12, 0.0), q(0.12, 0.0), q(0.13, 0.32), q(0.25, 0.3), q(0.26, 0.4), q(0.1, 0.46), q(0.04, 0.44), q(0, 0.4), q(-0.04, 0.44), q(-0.1, 0.46), q(-0.26, 0.4), q(-0.25, 0.3), q(-0.13, 0.32)];
  part(f, out, st.mid, { shade: 0.45, hi: 0.15 }); const clip = SO.clipTo(f, SO.pd(out)); let g = '';
  for (let r = 0; r < 26; r++) for (let k = 0; k < 30; k++) { const p = q(-0.27 + k * 0.018 + (r % 2) * 0.009, 0.0 + r * 0.018); g += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(7)}" ry="${SO.w(5)}" fill="none" stroke="${r % 3 ? st.lit : INK}" stroke-width="${SO.w(1.6)}" opacity="0.7"/>`; }
  f.raw(`<g ${clip}>${g}</g><path d="${SO.pd(out)}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  for (let k = 0; k < 6; k++) { const p = q(-0.1 + k * 0.04, 0.0); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(4)} ${SO.w(14)}" stroke="#4a6a34" stroke-width="${SO.w(3)}"/>`); }
  return A0([0, 0.44], [[-0.26, 0.4], [-0.1, 0.46], [0, 0.4], [0.1, 0.46], [0.26, 0.4]], [[-0.12, 0.0], [0.12, 0.0]], [[-0.1, 0.0], [0.1, 0.0]], [0.04, 0.2, 0.03, 0.04], '#c8cac8', { fireW: 0.4, fireH: 0.3 }); } });

// ---- PORTCULLIS: an oak and iron portcullis, its spiked foot, a length of chain
def('portcullis', { size: 0.62, Yc: 0.3, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const oak = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }), iron = IRON();
  for (const sx of [-1, 1]) chainF(f, q(sx * 0.18, 0.56), q(sx * 0.18, 0.75), 6, SO.w(7), iron);
  for (let k = 0; k < 6; k++) { const x = -0.2 + k * 0.08; SO.slab(f, [q(x - 0.015, 0.56), q(x + 0.015, 0.56), q(x + 0.015, 0.04), q(x, 0.0), q(x - 0.015, 0.04)], [SO.w(5), SO.w(-4)], oak, { frontLum: 0.6 }); f.raw(`<path d="${SO.pd([q(x - 0.015, 0.06), q(x + 0.015, 0.06), q(x + 0.015, 0.04), q(x, 0.0), q(x - 0.015, 0.04)])}" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  for (let r = 0; r < 5; r++) { const y = 0.1 + r * 0.11; SO.slab(f, [q(-0.23, y + 0.015), q(0.23, y + 0.015), q(0.23, y - 0.015), q(-0.23, y - 0.015)], [SO.w(5), SO.w(-4)], oak, { frontLum: 0.72 }); for (let k = 0; k < 6; k++) SO.rivet(f, q(-0.2 + k * 0.08, y), SO.w(4), iron); }
  return A0([0, 0.56], edgeLine(-0.23, 0.23, 0.56), [[-0.23, 0.08], [0.23, 0.08]], [[-0.2, 0.0], [0.04, 0.0]], [0.04, 0.27, 0.02, 0.03], '#8a6a4a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- LION KNOCKER: a bronze ring knocker on its studded oak, its boss a rose (not a face)
def('knocker', { size: 0.42, Yc: 0.2, look: 0, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const oak = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }), br = SO.MAT.bronze(); SO.slab(f, [q(-0.2, 0.42), q(0.2, 0.42), q(0.2, 0.0), q(-0.2, 0.0)], [SO.w(8), SO.w(-6)], oak, { frontLum: 0.62 });
  for (let k = 1; k < 4; k++) f.raw(`<path d="M${q(-0.2 + k * 0.1, 0.42).join(' ')} L${q(-0.2 + k * 0.1, 0.0).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`); for (let k = 0; k < 8; k++) SO.rivet(f, q(-0.17 + (k % 4) * 0.113, 0.04 + Math.floor(k / 4) * 0.34), SO.w(6), IRON());
  const c = q(0, 0.27); SO.slab(f, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = (i % 2 ? 0.045 : 0.06) * u; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }), [SO.w(5), SO.w(-4)], br, { frontLum: 0.8 }); dot(f, c, SO.w(10), br.lit, 2);
  ring(f, q(0, 0.16), 0.08 * u, 0.09 * u, SO.w(14), br); SO.rivet(f, q(0, 0.05), SO.w(9), br);
  return A0([0, 0.42], edgeLine(-0.2, 0.2, 0.42), [[-0.2, 0.0], [0.2, 0.0]], [[0, 0.07]], [0.1, 0.12, 0.03, 0.03], '#8a6a4a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- YULE LOG (Midwinter): a great log, its bark, its sawn end ringed, a sprig of holly
def('yulelog', { size: 0.5, Yc: 0.16, look: 0.15, set: rot([-6, 6]), draw({ f, u, q, v }) {
  const bark = SO.mat('#4a3a2a', 'matte', { lit: '#8a7458' }); SO.tube(f, p => p, [q(-0.24, 0.1), q(0.2, 0.1)], SO.w(100), bark, { straight: true, cap: 'butt' });
  for (let k = 0; k < 12; k++) { const x = -0.22 + k * 0.036; f.raw(`<path d="M${q(x, 0.05).join(' ')} Q${q(x + 0.01, 0.1).join(' ')} ${q(x, 0.15).join(' ')}" stroke="#1a120c" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`); }
  const e = q(0.2, 0.1); f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${SO.w(24)}" ry="${SO.w(50)}" fill="#c8a070" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); for (let k = 1; k < 4; k++) f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${SO.w(24 * k / 4)}" ry="${SO.w(50 * k / 4)}" fill="none" stroke="#8a6040" stroke-width="${SO.w(1.4)}"/>`);
  for (let k = 0; k < 3; k++) { const p = q(-0.06 + k * 0.04, 0.16); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} q${SO.w(12)} ${SO.w(-24)} ${SO.w(32)} ${SO.w(-18)} q${SO.w(-6)} ${SO.w(10)} ${SO.w(-32)} ${SO.w(18)}" fill="#2a5a2a" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); } for (let k = 0; k < 3; k++) dot(f, q(-0.02 + k * 0.012, 0.17 + (k % 2) * 0.008), SO.w(6), '#b81a1a');
  return A0([0, 0.16], edgeLine(-0.22, 0.2, 0.16), [[-0.24, 0.05], [0.2, 0.05]], [[-0.1, 0.05], [0.1, 0.05]], [-0.06, 0.1, 0.03, 0.03], '#c8a070', { fireW: 0.6, fireH: 0.5 }); } });

// ---- CROWN OF THORNS: a ring of plaited thorn branches
def('crown', { size: 0.34, Yc: 0.12, look: 0.35, set: rot([-8, 8]), draw({ f, u, q, v }) {
  const c = q(0, 0.1), t = 0.4; for (let s = 0; s < 3; s++) { const pts = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [c[0] + Math.cos(a) * 0.14 * u + Math.sin(a * 6 + s * 2) * SO.w(12), c[1] + Math.sin(a) * 0.14 * u * t + Math.cos(a * 5 + s) * SO.w(12)]; }); f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(22)}" fill="none"/><path d="${SO.sm(pts, false)}" stroke="${['#4a3a2a', '#5a4630', '#3a2e22'][s]}" stroke-width="${SO.w(15)}" fill="none"/>`); }
  for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2, p = [c[0] + Math.cos(a) * 0.14 * u, c[1] + Math.sin(a) * 0.14 * u * t], d = [Math.cos(a + 0.8 * (k % 2 ? 1 : -1)), Math.sin(a + 0.8) * 0.6 - 0.6]; f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${f1(d[0] * SO.w(40))} ${f1(d[1] * SO.w(40))}" stroke="${INK}" stroke-width="${SO.w(8)}" stroke-linecap="round"/><path d="M${f1(p[0])} ${f1(p[1])} l${f1(d[0] * SO.w(37))} ${f1(d[1] * SO.w(37))}" stroke="#7a6448" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`); }
  return A0([0, 0.16], [[-0.14, 0.1], [-0.1, 0.14], [0, 0.156], [0.1, 0.14], [0.14, 0.1]], [[-0.13, 0.08], [0.13, 0.08]], [[0, 0.044]], [0.09, 0.08, 0.012, 0.01], '#a88a5a', { fireW: 0.6, fireH: 0.5 }); } });

// ---- TOURNIQUET: a field tourniquet: the linen band, its windlass stick and brass buckle
def('tourniquet', { size: 0.34, Yc: 0.14, look: 0.2, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const lin = SO.mat('#d8ccaa', 'matte', { lit: '#f4ecd8' }), c = q(0, 0.12), t = 0.45;
  SO.tube(f, p => p, ellP(c, 0.12 * u, 0.12 * u * t, 0, 30).concat([ellP(c, 0.12 * u, 0.12 * u * t, 0, 30)[0]]), SO.w(26), lin);
  f.raw(`<path d="${SO.sm(ellP(c, 0.12 * u, 0.12 * u * t, 0, 30).slice(16, 26), false)}" stroke="#8a1a12" stroke-width="${SO.w(10)}" fill="none" opacity="0.5"/>`);
  SO.tube(f, p => p, [q(-0.04, 0.02), q(0.1, 0.1)], SO.w(14), OAK(), { straight: true }); SO.slab(f, [q(-0.12, 0.13), q(-0.09, 0.13), q(-0.09, 0.09), q(-0.12, 0.09)], [SO.w(3), SO.w(-2)], BRASS(), { frontLum: 0.85 });
  return A0([0, 0.18], [[-0.12, 0.12], [-0.06, 0.165], [0, 0.174], [0.06, 0.165], [0.12, 0.12]], [[-0.1, 0.08], [0.1, 0.08]], [[0, 0.066]], [0.05, 0.12, 0.012, 0.012], '#f4ecd8'); } });

// ---- SALUTE: a plumed hat, its wide brim cocked up, the plume curling
def('plumedhat', { size: 0.4, Yc: 0.14, look: 0.15, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const fe = ['#2a2420', '#3a2a4a', '#4a1a1a'][v % 3]; part(f, [q(-0.22, 0.06), q(-0.1, 0.02), q(0.1, 0.02), q(0.22, 0.06), q(0.24, 0.1), q(0.12, 0.08), q(-0.1, 0.08), q(-0.2, 0.18)], fe, { shade: 0.4, hi: 0.15 });
  part(f, [q(-0.1, 0.08), q(-0.09, 0.2), q(0.0, 0.24), q(0.09, 0.2), q(0.1, 0.08)], fe, { shade: 0.4, hi: 0.15 }); f.raw(`<path d="${SO.pd([q(-0.1, 0.1), q(0.1, 0.1), q(0.1, 0.12), q(-0.1, 0.12)])}" fill="#c8a040" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
  const pl = [q(0.06, 0.13), q(0.14, 0.24), q(0.24, 0.3), q(0.3, 0.26), q(0.24, 0.24), q(0.14, 0.17)]; part(f, pl, ['#e8e0c8', '#8a1a2a', '#c8a040'][v % 3], { shade: 0.3 });
  for (let k = 0; k < 10; k++) { const p = lerp(q(0.08, 0.15), q(0.26, 0.28), k / 10); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(8)} ${SO.w(12)}" stroke="${INK}" stroke-width="${SO.w(1.2)}" opacity="0.5"/>`); }
  return A0([0, 0.24], [[-0.1, 0.18], [-0.05, 0.22], [0, 0.24], [0.05, 0.22], [0.1, 0.18]], [[-0.22, 0.06], [0.22, 0.06]], [[-0.15, 0.04], [0.15, 0.04]], [-0.04, 0.16, 0.025, 0.025], '#c8a040'); } });

// ---- SHACKLE: a pair of iron manacles on their chain, the hasp open on one
def('manacles', { size: 0.4, Yc: 0.17, look: 0.1, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const iron = IRON(); chainF(f, q(-0.1, 0.12), q(0.1, 0.12), 7, SO.w(9), iron); chainF(f, q(0, 0.12), q(0, 0.4), 8, SO.w(8), iron);
  for (const [x, open] of [[-0.15, 0], [0.15, 1]]) { ring(f, q(x, 0.12), 0.055 * u, 0.065 * u, SO.w(14), iron, open ? 0.6 : 0); SO.rivet(f, q(x + (x < 0 ? 0.05 : -0.05), 0.12), SO.w(6), iron); }
  return A0([0, 0.4], [[-0.2, 0.15], [-0.1, 0.17], [0, 0.18], [0.1, 0.17], [0.2, 0.15]], [[-0.2, 0.06], [0.2, 0.06]], [[-0.15, 0.055], [0.15, 0.055]], [0, 0.25, 0.006, 0.02], '#8e9090', { fireW: 0.4, fireH: 0.4 }); } });

// ---- GALLOWS: a little gallows: the post, the arm and its brace, the rope hanging
def('gallows', { size: 0.62, Yc: 0.3, look: 0.05, set: rot([-3, 3]), draw({ f, u, q, v }) {
  const oak = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }); box(f, q, -0.16, -0.1, 0.0, 0.6, oak, 0.6, [8, -6]); box(f, q, -0.16, 0.18, 0.56, 0.62, oak, 0.75, [8, -6]); SO.tube(f, p => p, [q(-0.1, 0.42), q(0.02, 0.56)], SO.w(18), oak, { straight: true });
  box(f, q, -0.24, 0.0, 0.0, 0.04, oak, 0.7, [10, -8]); const B = B3(), hemp = SO.mat('#a08a5a', 'matte', { lit: '#d8c8a0' }); B.ropeAt(f, [q(0.12, 0.56), q(0.12, 0.28)], SO.w(10), hemp);
  B.ropeAt(f, ellP(q(0.12, 0.22), 0.035 * u, 0.05 * u, 0, 24).concat([ellP(q(0.12, 0.22), 0.035 * u, 0.05 * u, 0, 24)[0]]), SO.w(10), hemp);
  return A0([0, 0.62], edgeLine(-0.16, 0.18, 0.62), [[-0.16, 0.56], [0.18, 0.56]], [[-0.2, 0.0], [0.12, 0.17]], [-0.13, 0.3, 0.02, 0.04], '#8a6a4a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- SIGNET: a gold signet ring, its engraved bezel, beside the wax it sealed
def('signet', { size: 0.22, Yc: 0.09, look: 0.25, set: rot([-12, 14]), draw({ f, u, q, v }) {
  const g = SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }); ring(f, q(0, 0.06), 0.07 * u, 0.05 * u, SO.w(16), g);
  SO.slab(f, ellP(q(0, 0.12), 0.04 * u, 0.032 * u, 0, 20), [SO.w(5), SO.w(-6)], g, { frontLum: 0.85, smooth: true }); f.raw(`<path d="M${q(-0.02, 0.12).join(' ')} L${q(0.02, 0.12).join(' ')} M${q(0, 0.14).join(' ')} L${q(0, 0.1).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  const w = q(0.12, 0.02); f.raw(`<path d="${SO.sm(ellP(w, 0.05 * u, 0.025 * u, 0, 14).map((p, i) => [p[0] + (i % 3) * SO.w(2), p[1]]))}" fill="#8a1a12" stroke="${INK}" stroke-width="${SO.w(2)}"/><path d="M${f1(w[0] - SO.w(10))} ${f1(w[1])} L${f1(w[0] + SO.w(10))} ${f1(w[1])} M${f1(w[0])} ${f1(w[1] - SO.w(6))} L${f1(w[0])} ${f1(w[1] + SO.w(6))}" stroke="#4a0a08" stroke-width="${SO.w(2.4)}"/>`);
  return A0([0, 0.16], [[-0.07, 0.06], [-0.04, 0.13], [0, 0.155], [0.04, 0.13], [0.07, 0.06]], [[-0.06, 0.02], [0.06, 0.02]], [[0, 0.01]], [0.0, 0.12, 0.012, 0.01], '#ffe8a0', { fireW: 0.6, fireH: 0.7 }); } });

// ---- SIGIL STONE: two river stones, each cut with a sigil and coloured
def('sigilstone', { size: 0.3, Yc: 0.1, look: 0.15, draw({ f, u, q, v }) {
  for (const [x, y, s, col, ch] of [[-0.07, 0.0, 1, '#c8541a', 'A'], [0.08, 0.03, 0.85, '#3a6a9a', 'V']]) { const pts = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return q(x + Math.cos(a) * 0.075 * s * (1 + 0.08 * Math.sin(a * 3)), y + 0.07 * s + Math.sin(a) * 0.065 * s); });
    part(f, pts, '#6a6a62', { shade: 0.45, hi: 0.2 }); for (const st of STROKE[ch] || []) f.raw(`<path d="${SO.pd(st.map(([gx, gy]) => q(x - 0.025 * s + gx * 0.05 * s, y + 0.1 * s - gy * 0.06 * s)), false)}" stroke="${col}" stroke-width="${SO.w(6)}" fill="none" stroke-linecap="round"/>`); }
  return A0([0, 0.14], [[-0.14, 0.07], [-0.07, 0.135], [0, 0.11], [0.08, 0.13], [0.14, 0.09]], [[-0.12, 0.02], [0.12, 0.04]], [[0, 0.0]], [-0.07, 0.07, 0.015, 0.015], '#a8a89a'); } });

// ---- SPATTER: an ink squirt: a brass syringe of ink, its plunger drawn
def('squirt', { size: 0.36, Yc: 0.14, look: 0, set: rot([-30, 26]), draw({ f, u, q, v }) {
  const br = BRASS(); SO.tube(f, p => p, [q(0, 0.06), q(0, 0.26)], SO.w(36), br, { straight: true, cap: 'butt' }); for (const y of [0.1, 0.22]) hoop(f, q, u, { t: 0.2 }, [[0.022, 0.3], [0.022, 0.0]], y + 0.006, y - 0.006, br, 0.003);
  turned(f, q, u, [[0.022, 0.06], [0.012, 0.03], [0.004, -0.04]], br, { t: 0.3, top: 'flat' }); SO.tube(f, p => p, [q(0, 0.26), q(0, 0.38)], SO.w(8), IRON(), { straight: true }); SO.tube(f, p => p, [q(-0.04, 0.38), q(0.04, 0.38)], SO.w(10), IRON(), { straight: true }); ring(f, q(0.02, 0.24), 0.012 * u, 0.012 * u, SO.w(4), br);
  return A0([0, 0.39], [[-0.018, 0.26], [-0.018, 0.2], [-0.018, 0.12], [-0.018, 0.07]], [[-0.02, 0.06], [0.02, 0.06]], [[0, -0.04]], [0, 0.16, 0.008, 0.02], '#ecd292', { fireW: 0.2, fireH: 0.3 }); },
  after(C, A, course) { if (course === 'physical' || course === 'attuned') { C.layer('fx'); const p = C.rotPt(C.P(0, -0.045, C.Z)); C.raw(FX.drop(C.r, [p[0], p[1] + 14], 1, 'ink') + FX.drop(C.r, [p[0] + 6, p[1] + 44], 0.7, 'ink')); } } });

// ---- TALISMAN: a lead talisman disc on a thong: a hexagram of lines, a border of marks
def('talisman', { size: 0.3, Yc: 0.13, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const pb = SO.mat(['#6a6a70', '#a8842e'][v % 2], 'metal', { lit: ['#c0c0c8', '#ffe8a0'][v % 2] }), c = q(0, 0.11);
  cordLine(f, [q(-0.02, 0.2), q(0, 0.6)], SO.w(4), '#4a3020'); ring(f, q(0, 0.21), 0.015 * u, 0.015 * u, SO.w(5), pb);
  SO.slab(f, ellP(c, 0.09 * u, 0.09 * u, 0, 40), [SO.w(4), SO.w(-3)], pb, { frontLum: 0.8, smooth: true });
  for (const a0 of [0, Math.PI / 4]) f.raw(`<path d="${SO.pd([0, 1, 2, 3].map(k => { const a = a0 + k * Math.PI / 2; return [c[0] + Math.cos(a) * 0.055 * u, c[1] - Math.sin(a) * 0.055 * u]; }))}" stroke="${INK}" stroke-width="${SO.w(2.4)}" fill="none"/>`);
  ring(f, c, 0.075 * u, 0.075 * u, SO.w(2), pb); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; f.raw(`<path d="M${f1(c[0] + Math.cos(a) * 0.078 * u)} ${f1(c[1] + Math.sin(a) * 0.078 * u)} l${SO.w(3)} ${SO.w(4)}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  return A0([0, 0.2], [[-0.09, 0.11], [-0.064, 0.174], [0, 0.2], [0.064, 0.174], [0.09, 0.11]], [[-0.07, 0.05], [0.07, 0.05]], [[0, 0.02]], [0.03, 0.1, 0.015, 0.015], '#c0c0c8'); } });

// ---- ABACUS: a counting frame, its wires and wooden beads in six colours
def('abacus', { size: 0.4, Yc: 0.16, look: 0, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), cols = ['#c8541a', '#3a6a9a', '#c8a040', '#3e7a3a', '#5a2a8a', '#e8e0c8'];
  box(f, q, -0.2, 0.2, 0.28, 0.31, oak, 0.75); box(f, q, -0.2, 0.2, 0.0, 0.03, oak, 0.75); for (const x of [-0.2, 0.18]) box(f, q, x, x + 0.02, 0.0, 0.31, oak, 0.6, [4, -3]);
  for (let r = 0; r < 6; r++) { const y = 0.055 + r * 0.04; f.raw(`<path d="M${q(-0.18, y).join(' ')} L${q(0.18, y).join(' ')}" stroke="#8a8a84" stroke-width="${SO.w(2)}"/>`); for (let k = 0; k < 6; k++) { const x = (k < 6 - r % 4 ? -0.16 + k * 0.03 : 0.04 + k * 0.022); part(f, ellP(q(x, y), 0.013 * u, 0.017 * u, 0, 12), cols[r], { shade: 0.4, hi: 0.25 }); } }
  return A0([0, 0.31], edgeLine(-0.2, 0.2, 0.31), [[-0.2, 0.0], [0.2, 0.0]], [[-0.15, 0.0], [0.15, 0.0]], [0.1, 0.15, 0.025, 0.03], '#a8845a'); } });

// ---- BELL-COTE / GREAT BELL / BELL WHEEL / PASSING BELL: bells, the cote they hang in, the wheel that swings them
def('greatbell', Object.assign({}, TYPES.bell, { size: 0.5, Yc: 0.21 }));
def('staffbell', Object.assign({}, TYPES.handbell, { size: 0.34 }));
def('belfry', { size: 0.62, Yc: 0.3, look: 0.1, set: rot([-3, 3]), draw({ f, u, q, C, v, course, id }) {
  const st = SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }); SO.slab(f, [q(-0.2, 0.0), q(0.2, 0.0), q(0.2, 0.48), q(0.0, 0.64), q(-0.2, 0.48)], [SO.w(16), SO.w(-10)], st, { frontLum: 0.7 });
  f.raw(`<path d="${SO.pd([q(-0.12, 0.08), q(0.12, 0.08), q(0.12, 0.36), q(0.0, 0.48), q(-0.12, 0.36)])}" fill="#0c0a08" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  for (let r = 0; r < 6; r++) f.raw(`<path d="M${q(-0.2, r * 0.08).join(' ')} L${q(-0.12, r * 0.08).join(' ')} M${q(0.12, r * 0.08 + 0.04).join(' ')} L${q(0.2, r * 0.08 + 0.04).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  SO.tube(f, p => p, [q(-0.12, 0.36), q(0.12, 0.36)], SO.w(10), OAK(), { straight: true });
  const br = SO.MAT.bronze(); turned(f, q, u, [[0.025, 0.35], [0.045, 0.33], [0.055, 0.28], [0.07, 0.22], [0.075, 0.2]], br, { t: -0.2, mouth: 'open', lip: 0.006 * u, inside: '#120c08' });
  SO.tube(f, p => p, [q(-0.02, 0.0), q(0.0, 0.2)], SO.w(3), SO.mat('#a08a5a', 'matte'), { straight: true });
  return A0([0, 0.64], [[-0.2, 0.48], [-0.1, 0.56], [0, 0.64], [0.1, 0.56], [0.2, 0.48]], [[-0.12, 0.08], [0.12, 0.08]], [[-0.15, 0.0], [0.15, 0.0]], [0.16, 0.25, 0.025, 0.04], '#c0bcb0', { fireW: 0.4, fireH: 0.3 }); } });
def('bellwheel', { size: 0.62, Yc: 0.3, look: 0, set: { rot: 0 }, draw({ f, u, q, v }) {
  const oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), c = q(0, 0.36), R = 0.2 * u;
  ring(f, c, R, R, SO.w(18), oak); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; SO.tube(f, p => p, [c, [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], SO.w(9), oak, { straight: true }); }
  cordLine(f, [[c[0] + R, c[1]], [c[0] + R + SO.w(4), c[1] + 0.3 * u]], SO.w(6), '#c8a878'); SO.rivet(f, c, SO.w(10), IRON());
  const br = SO.MAT.bronze(); turned(f, q, u, [[0.03, 0.34], [0.06, 0.32], [0.075, 0.26], [0.095, 0.18], [0.11, 0.15]], br, { t: -0.2, mouth: 'open', lip: 0.008 * u, inside: '#120c08' });
  SO.slab(f, [q(-0.08, 0.38), q(0.08, 0.38), q(0.08, 0.33), q(-0.08, 0.33)], [SO.w(6), SO.w(-4)], oak, { frontLum: 0.7 });
  return A0([0, 0.56], [[-0.2, 0.36], [-0.14, 0.5], [0, 0.56], [0.14, 0.5], [0.2, 0.36]], [[-0.11, 0.15], [0.11, 0.15]], [[0.21, 0.06]], [0.05, 0.25, 0.02, 0.025], '#c8a060', { fireW: 0.4, fireH: 0.3 }); } });

// ---- HORSESHOE: an iron horseshoe nailed up, points up to hold the luck, its nails
def('horseshoe', { size: 0.28, Yc: 0.12, look: 0, set: rot([0, 6, -6]), draw({ f, u, q, v }) {
  const iron = SO.mat('#4a4a4e', 'metal', { lit: '#9a9a9e' }), pts = Array.from({ length: 22 }, (_, i) => { const a = Math.PI * (2 / 3 + i / 21 * 5 / 3); return q(Math.cos(a) * 0.09, 0.12 + Math.sin(a) * 0.11); });
  SO.tube(f, p => p, pts.reverse(), SO.w(30), iron); for (let k = 0; k < 7; k++) { const p = pts[2 + k * 3]; f.raw(`<rect x="${f1(p[0] - SO.w(3))}" y="${f1(p[1] - SO.w(3))}" width="${SO.w(6)}" height="${SO.w(6)}" fill="#0a0806"/>`); }
  for (const i of [0, 21]) f.raw(`<path d="M${pts[i].join(' ')} l${SO.w(12)} ${SO.w(-2)}" stroke="#d8a070" stroke-width="${SO.w(3)}" opacity="0.5"/>`);
  return A0([0, 0.24], [[-0.09, 0.15], [-0.06, 0.2], [0, 0.22], [0.06, 0.2], [0.09, 0.15]], [[-0.06, 0.03], [0.06, 0.03]], [[0, 0.02]], [0.08, 0.12, 0.01, 0.015], '#9a9a9e'); } });

// ---- POPPET / TWOFOLD CURSE: a cloth poppet stuffed with straw, stitched, pins in it (no face: a button and stitches); two bound back to back
function poppetAt(f, q, u, x, y, s, col, pins) { const Q = (a, b) => q(x + a * s, y + b * s);
  part(f, [Q(-0.04, 0.0), Q(-0.02, 0.0), Q(0.0, 0.08), Q(0.02, 0.0), Q(0.04, 0.0), Q(0.04, 0.14), Q(0.09, 0.16), Q(0.1, 0.19), Q(0.04, 0.2), Q(0.03, 0.22), Q(-0.03, 0.22), Q(-0.04, 0.2), Q(-0.1, 0.19), Q(-0.09, 0.16), Q(-0.04, 0.14)], col, { shade: 0.4, hi: 0.12 });
  part(f, ellP(Q(0, 0.27), 0.045 * u * s, 0.05 * u * s, 0, 16), col, { shade: 0.4, hi: 0.15 });
  f.stitches([Q(-0.035, 0.27), Q(0.035, 0.27)], '#4a2a1a', 1.6); for (let k = 0; k < 3; k++) cordLine(f, [Q(-0.042, 0.21 - k * 0.006), Q(0.042, 0.21 - k * 0.006)], SO.w(2), '#a81a12');
  for (let k = 0; k < 4; k++) { const p = Q(-0.02 + (k % 2) * 0.03, 0.3 - k * 0.002), e = [p[0] + SO.w(4), p[1] - SO.w(10)]; f.raw(`<path d="M${Q(-0.08 + k * 0.05, 0.26 + (k % 2) * 0.03).join(' ')} l${SO.w(-8)} ${SO.w(-12)}" stroke="#d8c088" stroke-width="${SO.w(2)}"/>`); }
  for (const [a, b] of pins) { const p = Q(a, b); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(20)} ${SO.w(-24)}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(20)} ${SO.w(-24)}" stroke="#d8dade" stroke-width="${SO.w(1.6)}"/>`); dot(f, [p[0] + SO.w(20), p[1] - SO.w(24)], SO.w(4), '#2a2a30'); } }
def('poppet', { size: 0.34, Yc: 0.15, look: 0, set: rot([-8, 10]), draw({ f, u, q, v }) { poppetAt(f, q, u, 0, 0.0, 1, ['#a89a70', '#8a6a4a'][v % 2], [[0.0, 0.11], [0.05, 0.17], [-0.06, 0.17]]);
  return A0([0, 0.32], [[-0.1, 0.19], [-0.04, 0.22], [0, 0.32], [0.04, 0.22], [0.1, 0.19]], [[-0.04, 0.0], [0.04, 0.0]], [[-0.03, 0.0], [0.03, 0.0]], [0.0, 0.1, 0.02, 0.025], '#d8c088'); } });
def('twinpoppet', { size: 0.4, Yc: 0.15, look: 0, set: rot([-6, 6]), draw({ f, u, q, v }) { poppetAt(f, q, u, -0.07, 0.0, 0.9, '#8a6a4a', [[0.0, 0.11]]); poppetAt(f, q, u, 0.07, 0.01, 0.9, '#a89a70', [[0.03, 0.17]]); for (let k = 0; k < 3; k++) cordLine(f, [q(-0.12, 0.1 + k * 0.012), q(0.12, 0.11 + k * 0.012)], SO.w(3), '#a81a12');
  return A0([0, 0.3], [[-0.16, 0.17], [-0.07, 0.29], [0, 0.22], [0.07, 0.3], [0.16, 0.18]], [[-0.1, 0.0], [0.1, 0.0]], [[-0.07, 0.0], [0.07, 0.0]], [0.07, 0.1, 0.02, 0.025], '#d8c088'); } });

// ---- OLD WOUNDS: a surgeon's curved needle and its waxed thread, a strip of stitched leather
def('suture', { size: 0.3, Yc: 0.12, look: 0.2, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const lea = SO.mat('#a88a68', 'matte', { lit: '#d8c0a0' }); SO.slab(f, [q(-0.15, 0.12), q(0.15, 0.13), q(0.15, 0.03), q(-0.15, 0.02)], [SO.w(4), SO.w(-3)], lea, { frontLum: 0.78 });
  f.raw(`<path d="M${q(-0.12, 0.075).join(' ')} Q${q(0, 0.09).join(' ')} ${q(0.12, 0.075).join(' ')}" stroke="#6a2a1a" stroke-width="${SO.w(3)}" fill="none"/>`); for (let k = 0; k < 8; k++) { const x = -0.11 + k * 0.03; f.raw(`<path d="M${q(x, 0.105).join(' ')} L${q(x + 0.006, 0.05).join(' ')}" stroke="#2a1a10" stroke-width="${SO.w(2.4)}"/>`); }
  const nd = Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.1 + i / 11 * 0.8); return q(0.1 + Math.cos(a) * 0.05, 0.16 + Math.sin(a) * 0.05); }); f.raw(`<path d="${SO.sm(nd, false)}" stroke="${INK}" stroke-width="${SO.w(6)}" fill="none"/><path d="${SO.sm(nd, false)}" stroke="#d8dade" stroke-width="${SO.w(3)}" fill="none"/>`);
  cordLine(f, [nd[11], q(0.0, 0.2), q(-0.06, 0.16), q(0.04, 0.12)], SO.w(2), '#e8e0c8');
  return A0([0, 0.21], [[-0.15, 0.12], [-0.07, 0.123], [0, 0.125], [0.07, 0.127], [0.15, 0.13]], [[-0.15, 0.02], [0.15, 0.03]], [[0, 0.02]], [-0.06, 0.07, 0.02, 0.02], '#d8c0a0'); } });

// ---- LYCH GATE: a roofed lych gate: its oak posts and shingle roof, the coffin rest beneath
def('lychgate', { size: 0.62, Yc: 0.3, look: 0.1, set: rot([-3, 3]), draw({ f, u, q, v }) {
  const oak = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }); for (const x of [-0.2, 0.17]) box(f, q, x, x + 0.03, 0.0, 0.42, oak, 0.6, [8, -6]);
  box(f, q, -0.22, 0.22, 0.4, 0.44, oak, 0.75, [10, -8]); SO.tube(f, p => p, [q(-0.17, 0.42), q(0, 0.56), q(0.17, 0.42)], SO.w(10), oak);
  const roof = [q(-0.3, 0.38), q(0.0, 0.64), q(0.3, 0.38), q(0.26, 0.36), q(0.0, 0.58), q(-0.26, 0.36)]; part(f, roof, '#3a3430', { shade: 0.45, hi: 0.1 });
  for (let k = 0; k < 6; k++) { const a = lerp(q(-0.28, 0.38), q(0, 0.62), k / 6), b = lerp(q(0.28, 0.38), q(0, 0.62), k / 6); f.raw(`<path d="M${a.join(' ')} L${b.join(' ')}" stroke="${INK}" stroke-width="${SO.w(1.4)}" opacity="0.5"/>`); }
  box(f, q, -0.12, 0.12, 0.12, 0.16, SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }), 0.8, [12, -8]); box(f, q, -0.1, -0.06, 0.0, 0.12, SO.mat('#7a786e', 'matte'), 0.6, [4, -3]); box(f, q, 0.06, 0.1, 0.0, 0.12, SO.mat('#7a786e', 'matte'), 0.6, [4, -3]);
  return A0([0, 0.64], [[-0.3, 0.38], [-0.15, 0.51], [0, 0.64], [0.15, 0.51], [0.3, 0.38]], [[-0.28, 0.37], [0.28, 0.37]], [[-0.28, 0.37], [0.28, 0.37]], [0.0, 0.28, 0.04, 0.05], '#8a6a4a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- GRUDGE: a split tally stick, its notches cut, the two halves held together by a cord
def('tallystick', { size: 0.4, Yc: 0.14, look: 0, set: rot([-24, 20]), draw({ f, u, q, v }) {
  const w = SO.mat('#a8885a', 'matte', { lit: '#e0c898' }); box(f, q, -0.2, 0.2, 0.06, 0.11, w, 0.8, [3, -2]); box(f, q, -0.2, 0.12, 0.0, 0.055, SO.mat('#8a6a42', 'matte', { lit: '#c8a878' }), 0.7, [3, -2]);
  for (let k = 0; k < 11; k++) { const x = -0.17 + k * 0.026; f.raw(`<path d="${SO.pd([q(x - 0.006, 0.11), q(x, 0.09 - (k % 5 === 4 ? 0.02 : 0)), q(x + 0.006, 0.11)])}" fill="#3a2a1a" stroke="${INK}" stroke-width="${SO.w(1.2)}"/><path d="M${q(x, 0.055).join(' ')} L${q(x, 0.04).join(' ')}" stroke="#2a1a10" stroke-width="${SO.w(2.4)}"/>`); }
  for (let k = 0; k < 3; k++) cordLine(f, [q(0.14 + k * 0.008, 0.12), q(0.145 + k * 0.008, -0.005)], SO.w(2.4), '#8a1a12');
  return A0([0, 0.11], edgeLine(-0.2, 0.2, 0.11), [[-0.2, 0.0], [0.12, 0.0]], [[0.2, 0.06]], [-0.05, 0.08, 0.01, 0.015], '#e0c898', { fireW: 0.4, fireH: 0.5 }); } });

// ---- DEATH WATCH: a deathwatch beetle on a worm-eaten beam end
def('beetle', { size: 0.3, Yc: 0.1, look: 0.15, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }); box(f, q, -0.18, 0.18, 0.0, 0.1, oak, 0.7, [18, -12]);
  for (let k = 0; k < 14; k++) dot(f, q(-0.16 + (k * 0.13) % 0.32, 0.015 + (k * 0.037) % 0.08), SO.w(2.6), '#120a06', 0);
  const c = q(0.02, 0.14); for (const sx of [-1, 1]) for (const dy of [-0.012, 0.0, 0.012]) f.raw(`<path d="M${f1(c[0])} ${f1(c[1] + dy * u)} l${SO.w(26 * sx)} ${SO.w(-4)} l${SO.w(8 * sx)} ${SO.w(12)}" stroke="${INK}" stroke-width="${SO.w(2.4)}" fill="none"/>`);
  part(f, ellP(c, 0.035 * u, 0.022 * u, 0, 18), '#4a3020', { shade: 0.4, hi: 0.25 }); f.raw(`<path d="M${f1(c[0] - 0.034 * u)} ${f1(c[1])} L${f1(c[0] + 0.034 * u)} ${f1(c[1])}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); part(f, ellP([c[0] - 0.045 * u, c[1]], 0.014 * u, 0.012 * u, 0, 12), '#3a2418', { shade: 0.4 });
  return A0([0, 0.16], edgeLine(-0.18, 0.18, 0.1), [[-0.18, 0.0], [0.18, 0.0]], [[0, 0.0]], [-0.1, 0.05, 0.02, 0.02], '#a8845a', { fireW: 0.5, fireH: 0.5 }); } });

// ---- PREMONITION: a black silk blindfold, knotted, its tails falling
def('blindfold', { size: 0.34, Yc: 0.12, look: 0.1, set: rot([-8, 8]), draw({ f, u, q, v }) {
  const silk = ['#1a1820', '#3a1a2a'][v % 2], c = q(0, 0.12), t = 0.4; const band = ellP(c, 0.13 * u, 0.13 * u * t, 0, 30);
  f.raw(`<path d="${SO.sm(band.concat([band[0]]), false)}" stroke="${INK}" stroke-width="${SO.w(32)}" fill="none"/><path d="${SO.sm(band.concat([band[0]]), false)}" stroke="${silk}" stroke-width="${SO.w(26)}" fill="none"/><path d="${SO.sm(band.slice(2, 13), false)}" stroke="#8a8098" stroke-width="${SO.w(3)}" fill="none" opacity="0.6"/>`);
  part(f, [q(0.12, 0.1), q(0.15, 0.04), q(0.14, -0.06), q(0.16, -0.07), q(0.18, 0.04), q(0.16, 0.1)], silk, { shade: 0.3, hi: 0.15 }); part(f, [q(0.13, 0.1), q(0.2, 0.0), q(0.24, -0.04), q(0.25, -0.02), q(0.18, 0.1)], silk, { shade: 0.3, hi: 0.15 }); part(f, ellP(q(0.14, 0.11), 0.022 * u, 0.02 * u, 0, 12), silk, { shade: 0.3, hi: 0.2 });
  return A0([0, 0.18], [[-0.13, 0.12], [-0.08, 0.16], [0, 0.17], [0.08, 0.16], [0.13, 0.12]], [[-0.12, 0.08], [0.12, 0.08]], [[0.15, -0.07], [0.25, -0.03]], [-0.08, 0.09, 0.015, 0.012], '#8a8098'); } });

// ---- STILLED PENDULUM (sundial): a brass sundial, its gnomon and the hours cut round it
def('sundial', { size: 0.36, Yc: 0.12, look: 0.45, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const br = BRASS(), t = 0.45, c = q(0, 0.06); turned(f, q, u, [[0.15, 0.06], [0.15, 0.04], [0.14, 0.0]], SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }), { t, top: 'flat' });
  f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.13 * u)}" ry="${f1(0.13 * u * t)}" fill="${br.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (let k = 0; k < 13; k++) { const a = Math.PI + k / 12 * Math.PI, p0 = [c[0] + Math.cos(a) * 0.09 * u, c[1] + Math.sin(a) * 0.09 * u * t], p1 = [c[0] + Math.cos(a) * 0.12 * u, c[1] + Math.sin(a) * 0.12 * u * t]; f.raw(`<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  SO.face(f, [c, [c[0], c[1] - 0.1 * u], [c[0] - 0.1 * u, c[1]]].map(p => [p[0] + 0.04 * u, p[1]]), br, { lum: 0.8 }); f.raw(`<path d="M${f1(c[0] + 0.04 * u)} ${f1(c[1])} L${f1(c[0] - 0.08 * u)} ${f1(c[1] + 0.03 * u)}" stroke="#2a1a0e" stroke-width="${SO.w(5)}" opacity="0.5"/>`);
  return A0([0, 0.17], [[-0.15, 0.06], [-0.08, 0.11], [0.0, 0.12], [0.08, 0.11], [0.15, 0.06]], [[-0.14, 0.0], [0.14, 0.0]], [[0, 0.0]], [0.05, 0.03, 0.02, 0.008], '#ecd292'); } });

// ---- KNUCKLEBONES: five knucklebones thrown, their four faces
def('astragali', { size: 0.26, Yc: 0.07, look: 0.3, draw({ f, u, q, C, v }) {
  const bone = '#d8ccaa'; for (const [x, y, a] of [[-0.09, 0.0, 0.3], [-0.02, 0.04, -0.5], [0.06, 0.0, 0.9], [0.1, 0.06, 0.1], [-0.06, 0.08, 1.4]]) { const c = q(x, y + 0.02);
    const pts = [[-1, -0.6], [-0.5, -0.9], [0.2, -0.6], [0.6, -0.9], [1, -0.4], [0.8, 0.5], [0.2, 0.7], [-0.4, 0.5], [-0.9, 0.6]].map(([px, py]) => [c[0] + (px * Math.cos(a) - py * Math.sin(a)) * 0.03 * u, c[1] + (px * Math.sin(a) + py * Math.cos(a)) * 0.022 * u]);
    part(f, pts, bone, { shade: 0.45, hi: 0.2 }); f.raw(`<path d="M${f1(c[0] - SO.w(6))} ${f1(c[1])} q${SO.w(6)} ${SO.w(-5)} ${SO.w(12)} 0" stroke="${INK}" stroke-width="${SO.w(1.6)}" fill="none"/>`); }
  return A0([0, 0.1], [[-0.12, 0.03], [-0.06, 0.1], [0, 0.07], [0.06, 0.04], [0.13, 0.08]], [[-0.1, 0.0], [0.1, 0.0]], [[0, 0.0]], [-0.02, 0.06, 0.012, 0.01], '#d8ccaa', { fireW: 0.8, fireH: 0.7 }); } });

// ---- WHIP (spur): a riding whip: its plaited lash, the turned stock and its keeper
def('spur', { size: 0.5, Yc: 0.22, look: 0, set: rot([-20, 24]), draw({ f, u, q, v }) {
  const lea = SO.mat('#4a2a1a', 'matte', { lit: '#8a6a4a' }); SO.tube(f, p => p, [q(0, 0.0), q(0.0, 0.3)], SO.w(16), lea, { straight: true }); for (let k = 0; k < 12; k++) { const y = 0.02 + k * 0.024; f.raw(`<path d="M${q(-0.01, y).join(' ')} L${q(0.01, y + 0.012).join(' ')}" stroke="#2a1a10" stroke-width="${SO.w(2)}"/>`); }
  turned(f, q, u, [[0.012, 0.0], [0.02, -0.02], [0.012, -0.04]], BRASS(), { t: 0.5, top: 'flat' }); const lash = [q(0, 0.3), q(0.04, 0.4), q(0.12, 0.46), q(0.2, 0.42), q(0.22, 0.34), q(0.18, 0.3)];
  f.raw(`<path d="${SO.sm(lash, false)}" stroke="${INK}" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(lash, false)}" stroke="#6a4a2a" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`); cordLine(f, [q(0.18, 0.3), q(0.16, 0.27), q(0.17, 0.25)], SO.w(2), '#d8c8a0');
  ring(f, q(0, -0.05), 0.02 * u, 0.012 * u, SO.w(4), lea);
  return A0([0.12, 0.46], [[0, 0.3], [0.04, 0.4], [0.12, 0.46], [0.2, 0.42], [0.22, 0.34]], [[-0.01, 0.1], [0.01, 0.1]], [[0.17, 0.25]], [0, 0.15, 0.006, 0.03], '#8a6a4a', { fireW: 0.3, fireH: 0.4 }); } });

// ---- SIX BREATHS: a set of panpipes, six cane pipes bound, the stoppers' coloured wax
def('panpipes', { size: 0.34, Yc: 0.14, look: 0.1, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const cane = SO.mat('#b8a070', 'matte', { lit: '#e8d8b0' }), wax = ['#c8541a', '#3a6a9a', '#c8a040', '#3e7a3a', '#5a2a8a', '#8a1a12'];
  for (let k = 0; k < 6; k++) { const x = -0.1 + k * 0.04, L2 = 0.28 - k * 0.035; SO.tube(f, p => p, [q(x, 0.28), q(x, 0.28 - L2)], SO.w(28), cane, { straight: true }); f.raw(`<ellipse cx="${q(x, 0.28)[0]}" cy="${q(x, 0.28)[1]}" rx="${SO.w(12)}" ry="${SO.w(5)}" fill="#120c08" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); const b = q(x, 0.28 - L2); f.raw(`<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${SO.w(12)}" ry="${SO.w(5)}" fill="${wax[k]}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  for (const y of [0.24, 0.17]) SO.slab(f, [q(-0.12, y + 0.012), q(0.12, y + 0.012), q(0.12, y - 0.012), q(-0.12, y - 0.012)], [SO.w(3), SO.w(-2)], SO.mat('#6a3a1a', 'matte'), { frontLum: 0.7 });
  return A0([0, 0.29], edgeLine(-0.11, 0.11, 0.28), [[-0.12, 0.17], [0.12, 0.17]], [[-0.1, 0.0], [0.1, 0.1]], [0.06, 0.2, 0.012, 0.015], '#e8d8b0'); } });

// ---- CHIMNEY CORNER / FIRESIDE: an inglenook hearth of stone, its iron fireback, logs on firedogs
def('hearth', { size: 0.6, Yc: 0.28, look: 0.15, set: rot([-3, 3]), draw({ f, u, q, v }) {
  const st = SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }); SO.slab(f, [q(-0.28, 0.52), q(0.28, 0.52), q(0.28, 0.0), q(-0.28, 0.0)], [SO.w(18), SO.w(-12)], st, { frontLum: 0.68 });
  f.raw(`<path d="${SO.pd([q(-0.18, 0.34), q(0.18, 0.34), q(0.18, 0.0), q(-0.18, 0.0)])}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); SO.slab(f, [q(-0.3, 0.38), q(0.3, 0.38), q(0.3, 0.34), q(-0.3, 0.34)], [SO.w(20), SO.w(-14)], OAK(), { frontLum: 0.75 });
  SO.face(f, [q(-0.12, 0.28), q(0.12, 0.28), q(0.12, 0.08), q(-0.12, 0.08)], IRON(), { lum: 0.4 }); for (const x of [-0.08, 0.08]) SO.tube(f, p => p, [q(x, 0.0), q(x, 0.08), q(x - 0.02, 0.1)], SO.w(8), IRON());
  for (const [y, x0, x1] of [[0.07, -0.14, 0.14], [0.1, -0.1, 0.12]]) { SO.tube(f, p => p, [q(x0, y), q(x1, y)], SO.w(30), SO.mat('#4a3a2a', 'matte', { lit: '#8a7458' }), { straight: true }); }
  for (let k = 0; k < 7; k++) { const p = q(-0.12 + k * 0.04, 0.05 + (k % 2) * 0.03); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} l${SO.w(14)} ${SO.w(2)}" stroke="#ff8a2c" stroke-width="${SO.w(3)}"/>`); }
  return A0([0, 0.14], edgeLine(-0.3, 0.3, 0.38), [[-0.3, 0.34], [0.3, 0.34]], [[-0.25, 0.0], [0.25, 0.0]], [0.22, 0.2, 0.03, 0.04], '#c0bcb0', { fireW: 0.5, fireH: 0.35, hot: 1 }); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); const b = C.rotPt(C.P(0, 0.12, C.Z)), k = C.K(C.Z); C.raw(FX.fire(C.r, b, k * 0.6 * 0.4, k * 0.6 * 0.3, { n: 4, smoke: 0.3 })); } } });
def('firedog', { size: 0.4, Yc: 0.17, look: 0.1, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const iron = IRON(); for (const x of [-0.12, 0.12]) { SO.tube(f, p => p, [q(x - 0.06, 0.0), q(x - 0.02, 0.04), q(x + 0.02, 0.04), q(x + 0.06, 0.0)], SO.w(10), iron); SO.tube(f, p => p, [q(x, 0.04), q(x, 0.3)], SO.w(12), iron, { straight: true }); turned(f, q, u, [[0.01, 0.36], [0.03, 0.34], [0.03, 0.31], [0.012, 0.3]], BRASS(), { t: 0.6, top: 'flat', dx: x }); SO.tube(f, p => p, [q(x, 0.08), q(x + (x < 0 ? 0.08 : -0.08), 0.08)], SO.w(10), iron, { straight: true }); }
  SO.tube(f, p => p, [q(-0.2, 0.11), q(0.2, 0.11)], SO.w(36), SO.mat('#4a3a2a', 'matte', { lit: '#8a7458' }), { straight: true }); const e = q(0.2, 0.11); f.raw(`<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="${SO.w(8)}" ry="${SO.w(18)}" fill="#c8a070" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  return A0([0, 0.14], [[-0.2, 0.13], [-0.1, 0.13], [0, 0.135], [0.1, 0.13], [0.2, 0.13]], [[-0.2, 0.09], [0.2, 0.09]], [[-0.12, 0.0], [0.12, 0.0]], [-0.05, 0.11, 0.02, 0.012], '#c8a070', { fireW: 0.6, fireH: 0.4 }); } });

// ---- BALANCE / SCALES / THE WEIGHING: a balance with its pans, a set of nested weights, a steelyard and its pea
def('weights', { size: 0.3, Yc: 0.12, look: 0.3, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const br = BRASS(); let x = -0.12; for (let k = 0; k < 5; k++) { const r = 0.05 - k * 0.008; turned(f, q, u, [[r * 0.4, r * 1.7 + 0.01], [r, r * 1.4], [r, 0.0]], br, { t: 0.35, top: 'flat', dx: x }); x += r * 2 + 0.012; }
  turned(f, q, u, [[0.012, 0.18], [0.02, 0.17], [0.012, 0.16]], br, { t: 0.4, top: 'flat', dx: -0.12 });
  return A0([-0.12, 0.18], [[-0.17, 0.07], [-0.12, 0.09], [-0.04, 0.07], [0.04, 0.05], [0.1, 0.03]], [[-0.17, 0.0], [0.15, 0.0]], [[0, 0.0]], [-0.12, 0.04, 0.015, 0.015], '#ecd292'); } });
def('scales', { size: 0.5, Yc: 0.24, look: 0.05, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const br = BRASS(), tilt = [0, 0.03, -0.02][v % 3]; cordLine(f, [q(0, 0.46), q(0, 0.7)], SO.w(3), '#4a3020'); ring(f, q(0, 0.47), 0.014 * u, 0.014 * u, SO.w(4), br);
  SO.tube(f, p => p, [q(-0.2, 0.42 - tilt), q(0.2, 0.42 + tilt)], SO.w(9), br, { straight: true }); f.raw(`<path d="${SO.pd([q(-0.01, 0.42), q(0, 0.48), q(0.01, 0.42)])}" fill="${br.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  for (const sx of [-1, 1]) { const y = 0.42 + sx * tilt, py = 0.12 + sx * tilt; for (const dx of [-0.06, 0, 0.06]) cordLine(f, [q(sx * 0.2, y), q(sx * 0.2 + dx, py + 0.02)], SO.w(1.6), '#c8a050'); turned(f, q, u, [[0.075, py + 0.02], [0.06, py], [0.03, py - 0.015]], br, { t: 0.3, top: 'open', lip: SO.w(3), inside: '#3a2a10', dx: sx * 0.2 }); }
  return A0([0, 0.48], [[-0.2, 0.42], [-0.1, 0.42], [0, 0.42], [0.1, 0.42], [0.2, 0.42]], [[-0.2, 0.42], [0.2, 0.42]], [[-0.2, 0.1], [0.2, 0.1]], [0.0, 0.42, 0.006, 0.006], '#ecd292', { fireW: 0.4, fireH: 0.3 }); } });
def('steelyard', { size: 0.5, Yc: 0.24, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const iron = IRON(), br = BRASS(); cordLine(f, [q(-0.06, 0.42), q(-0.06, 0.7)], SO.w(3), '#4a3020'); ring(f, q(-0.06, 0.43), 0.014 * u, 0.014 * u, SO.w(5), iron);
  SO.tube(f, p => p, [q(-0.16, 0.4), q(0.26, 0.42)], SO.w(10), iron, { straight: true }); for (let k = 0; k < 14; k++) f.raw(`<path d="M${q(-0.02 + k * 0.02, 0.405 + k * 0.0005).join(' ')} l0 ${SO.w(6)}" stroke="#d8d8d0" stroke-width="${SO.w(1.4)}"/>`);
  chainF(f, q(-0.14, 0.39), q(-0.14, 0.22), 6, SO.w(6), iron); SO.tube(f, p => p, [q(-0.17, 0.22), q(-0.14, 0.18), q(-0.11, 0.22)], SO.w(8), iron);
  cordLine(f, [q(0.16, 0.41), q(0.16, 0.32)], SO.w(2), '#4a3020'); turned(f, q, u, [[0.01, 0.32], [0.04, 0.29], [0.045, 0.24], [0.02, 0.21]], br, { t: 0.0001, dx: 0.16 });
  return A0([0.05, 0.42], [[-0.16, 0.4], [0, 0.405], [0.1, 0.413], [0.26, 0.42]], [[-0.16, 0.4], [0.26, 0.42]], [[-0.14, 0.17], [0.16, 0.21]], [0.16, 0.26, 0.015, 0.015], '#ecd292', { fireW: 0.4, fireH: 0.3 }); } });

// ---- WARMING ROOM: a brass warming pan, its pierced lid, the long handle
def('warmingpan', { size: 0.56, Yc: 0.2, look: 0.3, set: rot([-24, 20]), draw({ f, u, q, v }) {
  const br = [BRASS(), SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' })][v % 2], t = 0.4; SO.tube(f, p => p, [q(0.12, 0.06), q(0.52, 0.12)], SO.w(14), OAK(), { straight: true });
  turned(f, q, u, [[0.13, 0.06], [0.13, 0.04], [0.11, 0.0]], br, { t, top: 'flat' }); const c = q(0, 0.06); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.13 * u)}" ry="${f1(0.13 * u * t)}" fill="${br.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, r = (k % 2 ? 0.05 : 0.09) * u; f.raw(`<circle cx="${f1(c[0] + Math.cos(a) * r)}" cy="${f1(c[1] + Math.sin(a) * r * t)}" r="${SO.w(3)}" fill="#ff8a2c" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
  f.raw(`<path d="M${f1(c[0] - 0.04 * u)} ${f1(c[1])} q${f1(0.04 * u)} ${f1(-0.02 * u)} ${f1(0.08 * u)} 0" stroke="${br.lit}" stroke-width="${SO.w(3)}" fill="none"/>`);
  return A0([0, 0.08], [[-0.13, 0.06], [-0.07, 0.09], [0, 0.11], [0.07, 0.09], [0.13, 0.06]], [[-0.11, 0.0], [0.11, 0.0]], [[0, 0.0]], [-0.06, 0.03, 0.02, 0.01], br.lit, { fireW: 0.5, fireH: 0.5, hot: 1 }); } });

// ---- HYSSOP: a bunch of hyssop tied with thread, its small blue flowers
def('hyssop', { size: 0.4, Yc: 0.18, look: 0, set: rot([-18, 20]), draw({ f, u, q, v }) {
  for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.08, top = q(Math.sin(a) * 0.3, 0.36 - Math.abs(k - 3) * 0.02); f.line([q(0, 0.0), top], 3, '#5a6a3a');
    for (let j = 0; j < 6; j++) { const p = lerp(q(0, 0.0), top, 0.55 + j * 0.08); f.raw(`<ellipse cx="${f1(p[0] - SO.w(6))}" cy="${f1(p[1])}" rx="${SO.w(6)}" ry="${SO.w(3)}" fill="#6a7a4a"/><circle cx="${f1(p[0] + SO.w(4))}" cy="${f1(p[1] - SO.w(2))}" r="${SO.w(4.4)}" fill="${['#4a4aa8', '#6a5ab8'][j % 2]}" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); } }
  for (let k = 0; k < 4; k++) cordLine(f, [q(-0.02, 0.08 + k * 0.008), q(0.02, 0.085 + k * 0.008)], SO.w(2.4), '#c8b088');
  return A0([0, 0.36], [[-0.08, 0.34], [-0.04, 0.35], [0, 0.36], [0.04, 0.35], [0.08, 0.34]], [[-0.03, 0.08], [0.03, 0.08]], [[0, 0.0]], [0.0, 0.25, 0.012, 0.02], '#8a9a6a', { fireW: 0.3, fireH: 0.4 }); } });

// ---- PULPIT: a hexagonal oak pulpit on its post, its sounding board above, a book on the desk
def('pulpit', { size: 0.64, Yc: 0.3, look: 0.1, set: rot([-3, 3]), draw({ f, u, q, v }) {
  const oak = SO.mat('#4a3420', 'matte', { lit: '#8a6a4a' }); box(f, q, -0.03, 0.03, 0.0, 0.2, oak, 0.6, [6, -4]); SO.slab(f, [q(-0.15, 0.2), q(0.15, 0.2), q(0.18, 0.42), q(-0.18, 0.42)], [SO.w(14), SO.w(-8)], oak, { frontLum: 0.7 });
  for (const x of [-0.09, 0.0, 0.09]) f.raw(`<path d="${SO.pd([q(x - 0.035, 0.24), q(x + 0.035, 0.24), q(x + 0.038, 0.38), q(x - 0.038, 0.38)])}" fill="none" stroke="#2a1a0e" stroke-width="${SO.w(2.4)}"/>`);
  SO.slab(f, [q(-0.2, 0.44), q(0.2, 0.44), q(0.2, 0.42), q(-0.2, 0.42)], [SO.w(16), SO.w(-10)], oak, { frontLum: 0.8 }); f.raw(`<path d="${SO.sm([q(-0.08, 0.445), q(0, 0.47), q(0.08, 0.445)])}" fill="#e0d2ae" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  SO.tube(f, p => p, [q(0.17, 0.42), q(0.17, 0.62)], SO.w(10), oak, { straight: true }); SO.slab(f, [q(-0.22, 0.64), q(0.22, 0.64), q(0.2, 0.6), q(-0.2, 0.6)], [SO.w(18), SO.w(-10)], oak, { frontLum: 0.6 });
  return A0([0, 0.64], edgeLine(-0.22, 0.22, 0.64), [[-0.2, 0.6], [0.2, 0.6]], [[-0.15, 0.2], [0.15, 0.2]], [0.05, 0.3, 0.025, 0.04], '#8a6a4a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- LAST RITES: an oil stock: three silver phials of holy oil in their leather case
def('oilstock', { size: 0.3, Yc: 0.12, look: 0.2, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const lea = SO.mat('#3a2418', 'matte', { lit: '#7a5a3a' }), sil = SO.mat('#9a9ca0', 'metal', { lit: '#f0f2f4' }); box(f, q, -0.14, 0.14, 0.0, 0.1, lea, 0.7, [12, -8]);
  for (let k = 0; k < 3; k++) { const x = -0.08 + k * 0.08; turned(f, q, u, [[0.014, 0.2], [0.022, 0.19], [0.03, 0.16], [0.03, 0.1], [0.026, 0.08]], sil, { t: 0.3, top: 'flat', dx: x }); turned(f, q, u, [[0.006, 0.225], [0.014, 0.21], [0.012, 0.2]], sil, { t: 0.3, top: 'flat', dx: x }); for (const st of STROKE[['O', 'C', 'I'][k]] || []) f.raw(`<path d="${SO.pd(st.map(([gx, gy]) => q(x - 0.01 + gx * 0.02, 0.15 - gy * 0.03)), false)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none"/>`); }
  f.stitches([q(-0.13, 0.09), q(0.13, 0.09)], '#c8a878', 1.2);
  return A0([0, 0.22], [[-0.14, 0.1], [-0.08, 0.2], [0, 0.2], [0.08, 0.2], [0.14, 0.1]], [[-0.14, 0.0], [0.14, 0.0]], [[0, 0.0]], [0.08, 0.05, 0.02, 0.02], '#f0f2f4'); } });

// ---- STOKE: an iron fire shovel, its pierced blade with a heap of embers
def('fireshovel', { size: 0.56, Yc: 0.24, look: 0, set: rot([-26, 22]), draw({ f, u, q, v }) {
  const iron = IRON(); SO.tube(f, p => p, [q(0, 0.12), q(0, 0.5)], SO.w(9), iron, { straight: true }); turned(f, q, u, [[0.012, 0.56], [0.022, 0.54], [0.02, 0.5], [0.012, 0.49]], BRASS(), { t: 0.6, top: 'flat' });
  SO.slab(f, [q(-0.07, 0.12), q(0.07, 0.12), q(0.08, 0.0), q(-0.08, 0.0)], [SO.w(4), SO.w(-3)], iron, { frontLum: 0.55 }); for (const x of [-0.07, 0.07]) SO.tube(f, p => p, [q(x, 0.12), q(x * 1.1, 0.0)], SO.w(6), iron, { straight: true });
  for (let k = 0; k < 7; k++) { const p = q(-0.05 + k * 0.016, 0.05 + (k % 2) * 0.015); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(8)}" ry="${SO.w(6)}" fill="#2a140c" stroke="${INK}" stroke-width="${SO.w(1.2)}"/><path d="M${f1(p[0] - SO.w(4))} ${f1(p[1])} l${SO.w(7)} 0" stroke="#ff8a2c" stroke-width="${SO.w(2.4)}"/>`); }
  return A0([0, 0.08], [[-0.07, 0.12], [-0.03, 0.12], [0, 0.12], [0.03, 0.12], [0.07, 0.12]], [[-0.08, 0.0], [0.08, 0.0]], [[0, 0.0]], [0.04, 0.06, 0.012, 0.012], '#8e9090', { fireW: 0.4, fireH: 0.5, hot: 1 }); } });

// ---- ARMLET (arm reliquary): an arm reliquary of gilt silver, its sleeve banded with six coloured stones, the blessing hand at its top
def('armreliquary', { size: 0.66, Yc: 0.32, look: 0.05, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const g = SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }), cols = ['#c8541a', '#3a6a9a', '#c8a040', '#3e7a3a', '#5a2a8a', '#8a1a12'];
  const b = turned(f, q, u, [[0.05, 0.46], [0.055, 0.3], [0.06, 0.1], [0.08, 0.04], [0.1, 0.0]], g, { t: 0.3, top: 'flat' });
  for (let k = 0; k < 6; k++) { const y = 0.1 + k * 0.055; hoop(f, q, u, b, [[0.05, 0.46], [0.055, 0.3], [0.06, 0.1], [0.08, 0.04], [0.1, 0.0]], y + 0.006, y - 0.006, g, 0.003); const p = b.at(0.0, y + 0.025); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(9)}" ry="${SO.w(7)}" fill="${cols[k]}" stroke="${INK}" stroke-width="${SO.w(2)}"/><circle cx="${f1(p[0] - SO.w(3))}" cy="${f1(p[1] - SO.w(2))}" r="${SO.w(2)}" fill="#fff"/>`); }
  require('./fa_body').handAt(f, q, u, { x: 0, y: 0.44, s: 0.85, col: g, spread: 0.2 });
  return A0([0, 0.66], [[-0.05, 0.6], [-0.02, 0.65], [0, 0.66], [0.03, 0.64], [0.06, 0.6]], [[-0.1, 0.0], [0.1, 0.0]], [[0, 0.0]], [0.03, 0.25, 0.02, 0.03], '#ffe8a0', { fireW: 0.3, fireH: 0.3 }); } });

// ---- MASON'S LEVEL: an A-frame mason's level, its plumb bob on a thread at the mark
def('masonslevel', { size: 0.5, Yc: 0.22, look: 0, set: { rot: 0 }, draw({ f, u, q, v }) {
  const oak = SO.mat('#8a6a42', 'matte', { lit: '#c8a878' }); SO.tube(f, p => p, [q(-0.22, 0.0), q(0, 0.42), q(0.22, 0.0)], SO.w(18), oak); SO.tube(f, p => p, [q(-0.12, 0.18), q(0.12, 0.18)], SO.w(14), oak, { straight: true });
  f.raw(`<path d="M${q(0, 0.19).join(' ')} l0 ${SO.w(-12)}" stroke="#2a1a0e" stroke-width="${SO.w(3)}"/>`); cordLine(f, [q(0, 0.42), q(0, 0.1)], SO.w(1.4), '#e8e0c8');
  turned(f, q, u, [[0.004, 0.11], [0.018, 0.09], [0.02, 0.07], [0.0, 0.04]], BRASS(), { t: 0.0001 });
  return A0([0, 0.43], [[-0.22, 0.0], [-0.11, 0.21], [0, 0.42], [0.11, 0.21], [0.22, 0.0]], [[-0.12, 0.18], [0.12, 0.18]], [[-0.22, 0.0], [0.22, 0.0]], [-0.08, 0.18, 0.008, 0.01], '#c8a878', { fireW: 0.3, fireH: 0.4 }); } });

// ---- WORLD'S WEIGHT: an orb of gilt bronze, its band and its cross
def('orb', { size: 0.36, Yc: 0.16, look: 0.05, set: rot([-8, 8]), draw({ f, u, q, v }) {
  const g = SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }), c = q(0, 0.13); SO.slab(f, ellP(c, 0.12 * u, 0.12 * u, 0, 50), [SO.w(1), SO.w(-1)], g, { frontLum: 0.8, smooth: true });
  f.raw(`<path d="${SO.sm(ellP(c, 0.12 * u, 0.03 * u, 0, 30).slice(15, 30), false)}" stroke="${INK}" stroke-width="${SO.w(14)}" fill="none"/><path d="${SO.sm(ellP(c, 0.12 * u, 0.03 * u, 0, 30).slice(15, 30), false)}" stroke="${g.mid}" stroke-width="${SO.w(10)}" fill="none"/><path d="M${q(0, 0.25).join(' ')} L${q(0, 0.03).join(' ')}" stroke="${INK}" stroke-width="${SO.w(12)}"/><path d="M${q(0, 0.25).join(' ')} L${q(0, 0.16).join(' ')}" stroke="${g.mid}" stroke-width="${SO.w(8)}"/>`);
  for (const [x, col] of [[-0.06, '#8a1a2a'], [0.06, '#2a6a8a']]) dot(f, q(x, 0.13 - 0.004), SO.w(7), col, 2); f.raw(`<path d="M${q(-0.08, 0.2).join(' ')} Q${q(-0.06, 0.23).join(' ')} ${q(-0.02, 0.24).join(' ')}" stroke="#fff8d8" stroke-width="${SO.w(5)}" fill="none" opacity="0.7"/>`);
  SO.tube(f, p => p, [q(0, 0.25), q(0, 0.34)], SO.w(10), g, { straight: true }); SO.tube(f, p => p, [q(-0.03, 0.305), q(0.03, 0.305)], SO.w(10), g, { straight: true });
  return A0([0, 0.34], [[-0.12, 0.13], [-0.085, 0.215], [0, 0.25], [0.085, 0.215], [0.12, 0.13]], [[-0.1, 0.06], [0.1, 0.06]], [[0, 0.01]], [0.05, 0.08, 0.02, 0.02], '#ffe8a0'); } });

// ---- MOTHER'S PLACE: an oak rocking cradle, its hood and rockers, a blanket folded in it
def('cradle', { size: 0.5, Yc: 0.2, look: 0.25, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }); SO.tube(f, p => p, [q(-0.24, 0.05), q(-0.12, 0.0), q(0.12, 0.0), q(0.24, 0.05)], SO.w(14), oak);
  SO.slab(f, [q(-0.2, 0.22), q(0.12, 0.22), q(0.16, 0.04), q(-0.18, 0.04)], [SO.w(20), SO.w(-14)], oak, { frontLum: 0.7 }); SO.slab(f, [q(0.06, 0.36), q(0.2, 0.34), q(0.2, 0.04), q(0.12, 0.04), q(0.12, 0.22)], [SO.w(20), SO.w(-14)], oak, { frontLum: 0.58 });
  for (const x of [-0.14, -0.06, 0.02]) f.raw(`<path d="${SO.sm(ellP(q(x, 0.13), 0.015 * u, 0.03 * u, 0, 12))}" fill="#2a1a0e" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`);
  part(f, [q(-0.19, 0.22), q(-0.12, 0.26), q(-0.02, 0.24), q(0.08, 0.27), q(0.12, 0.22)], ['#e8e0c8', '#8a2a2a', '#5a6a8a'][v % 3], { shade: 0.35 });
  return A0([0, 0.3], [[-0.2, 0.22], [-0.1, 0.25], [0, 0.25], [0.06, 0.36], [0.2, 0.34]], [[-0.18, 0.04], [0.16, 0.04]], [[-0.24, 0.05], [0.24, 0.05]], [-0.06, 0.13, 0.03, 0.03], '#a8845a'); } });
