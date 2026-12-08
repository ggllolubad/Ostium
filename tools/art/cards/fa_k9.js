// The detail pass, part 2 (2026-12-07): the rest of the kinds that read as plain shapes, rebuilt from their real parts.
'use strict';
const { def, TYPES, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const BODY = () => require('./fa_body');
const K4 = () => require('./fa_k4');
const rot = arr => v => ({ rot: arr[v % arr.length] });
const A0 = (top, edge, under, drip, hole, cut, o = {}) => Object.assign({ top, strike: top, edge, under, drip, hole, cut }, o);
const edgeLine = (x0, x1, y) => [[x0, y], [(x0 * 3 + x1) / 4, y], [(x0 + x1) / 2, y], [(x0 + x1 * 3) / 4, y], [x1, y]];
const RNG = seed => { let s = seed * 7919 + 13; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const IRON = () => SO.MAT.darkIron(), OAK = () => SO.MAT.oak(), BRASS = () => SO.MAT.brass();
const mk = (f, u) => { const W = m => f1(m * u);
  return { W,
    line: (pts, col, w, op = 1, close = false) => f.raw(`<path d="${close ? SO.sm(pts) : SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${W(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`),
    seg: (a, b, col, w, op = 1) => f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${col}" stroke-width="${W(w)}" stroke-linecap="round" opacity="${op}"/>`),
    fill: (pts, col, op = 1, ink = 0, sharp = false) => f.raw(`<path d="${sharp ? SO.pd(pts) : SO.sm(pts)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}" stroke-linejoin="round"` : ''}/>`),
    dot: (c, r, col, ink = 0, op = 1) => f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${W(r)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}"` : ''}/>`),
    ell: (c, rx, ry, col, ink = 0, op = 1, rotd = 0) => f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${W(rx)}" ry="${W(ry)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}"` : ''}${rotd ? ` transform="rotate(${f1(rotd)} ${f1(c[0])} ${f1(c[1])})"` : ''}/>`),
    grad: (stops, x1 = 0.15, y1 = 0, x2 = 0.85, y2 = 1, radial = false) => { const id = `fk9g${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`; f.defs.push(radial ? `<radialGradient id="${id}" cx="${x1}" cy="${y1}" r="${x2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>` : `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${id})`; } }; };
// a solid shape lit from the upper left with its ink line
const solid = (f, D, pts, col, ink = 3, sharp = false) => { const d = sharp ? SO.pd(pts) : SO.sm(pts); f.raw(`<path d="${d}" fill="${D.grad([[0, mix(col, '#fffaf0', 0.4)], [0.45, col], [1, mix(col, '#0a0604', 0.55)]])}" stroke="${INK}" stroke-width="${SO.w(ink)}" stroke-linejoin="round"/>`); };

// ---- BASIN: the barber-surgeon's basin as before, now worked: a band of punched and engraved leaves round the rim, a rose
// embossed at the bottom showing under the liquid's edge, hammer marks on the outside, a folded linen cloth over the rim
{ const base = TYPES.basin; def('basin', Object.assign({}, base, { draw(o) { const A = base.draw(o), { f, u, q, v } = o, D = mk(f, u), t = 0.55, Y = 0.06, plan = (x, z) => q(x, Y - z * t);
  for (let i = 0; i < 20; i++) { const a = Math.PI * (0.05 + i / 20 * 0.9), p = plan(Math.cos(a) * 0.178, Math.sin(a) * 0.178); D.ell(p, 0.007, 0.0035, '#3a2810', 0, 0.55, -a * 57 + 90); }
  for (let i = 0; i < 9; i++) { const p = q(-0.1 + i * 0.025, 0.035 - Math.abs(i - 4) * 0.002); D.ell(p, 0.006, 0.004, i % 2 ? '#fffaf0' : '#2a1a0a', 0, 0.18); }
  const cl = [plan(0.06, -0.19), plan(0.15, -0.12), plan(0.165, -0.1), q(0.17, -0.02), q(0.13, -0.035), q(0.09, -0.03), plan(0.05, -0.175)];
  f.raw(`<path d="${SO.sm(cl)}" fill="${D.grad([[0, '#fffaf0'], [0.6, '#e0d8c4'], [1, '#a89e88']])}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`);
  for (const k of [0, 1, 2]) D.line([plan(0.08 + k * 0.025, -0.18 + k * 0.025), q(0.11 + k * 0.02, -0.025)], '#9a907a', 0.0025, 0.7);
  if (v % 2) D.fill([q(0.12, -0.02), q(0.14, -0.04), q(0.15, -0.02)], '#7a0a0a', 0.6);
  return A; } })); }

// ---- BOWL: a turned bowl with its surface worked (slip, glaze, grain or hammering), a horn spoon resting in it
{ const base = TYPES.bowl; def('bowl', Object.assign({}, base, { draw(o) { const A = base.draw(o), { f, u, q, v } = o, D = mk(f, u);
  const prof = [[0.13, 0.09], [0.128, 0.075], [0.115, 0.045], [0.085, 0.02], [0.055, 0.012], [0.05, 0.004], [0.058, 0.0]], t = 0.3;
  const fakeB = { at: (x, yy, dr = 0) => { let r = 0.058; for (let i = 0; i < prof.length - 1; i++) if (yy <= prof[i][1] && yy >= prof[i + 1][1]) r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * (prof[i][1] - yy) / (prof[i][1] - prof[i + 1][1]); return q(x * (r + dr), yy - Math.sqrt(Math.max(0, 1 - x * x)) * (r + dr) * t * 0 ); } };
  K4().surface(f, q, u, Object.assign({}, fakeB, { at: (x, yy, dr) => { const p = fakeB.at(x, yy, dr); let r = 0.058; for (let i = 0; i < prof.length - 1; i++) if (yy <= prof[i][1] && yy >= prof[i + 1][1]) r = prof[i][0]; return [p[0], p[1] + Math.sqrt(Math.max(0, 1 - x * x)) * r * t * u * 0.9]; } }), prof, ['maple', 'copper', 'glazeW'][v % 3], v, {});
  // a spoon of horn laid across it, its bowl in the liquid
  const a = q(0.14, 0.15), b = q(-0.03, 0.085); SO.tube(f, p => p, [a, b], D.W(0.009), SO.mat('#7a6a4a', 'metal', { lit: '#d8c8a0' }), { straight: true }); D.ell(b, 0.022, 0.012, '#6a5a3a', 0.002, 1, -15); D.ell([b[0] - 0.003 * u, b[1] - 0.002 * u], 0.012, 0.005, '#d8c8a0', 0, 0.5, -15);
  return A; } })); }

// ---- PATEN: a gilt paten: its sunk sexfoil centre, the engraved hand of blessing in a roundel, a ring of engraved leaves round
// the rim, a wafer stamped with a cross lying on it
def('paten', { size: 0.34, Yc: 0.05, look: 0.55, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const D = mk(f, u), g = SO.mat(['#b08a30', '#9a9c98'][v % 2], 'metal', { lit: ['#ffe8a0', '#f0f0ea'][v % 2] }), t = 0.5, c = q(0, 0.04), R = 0.15;
  const P = (r, a) => [c[0] + Math.cos(a) * r * u, c[1] + Math.sin(a) * r * u * t];
  const rim = Array.from({ length: 72 }, (_, i) => P(R, i / 72 * Math.PI * 2)); D.fill(rim.map(p => [p[0], p[1] + 0.012 * u]), mix(g.base, '#0a0604', 0.5), 1, 0.003);
  f.raw(`<path d="${SO.sm(rim)}" fill="${D.grad([[0, g.lit], [0.5, g.mid], [1, mix(g.base, '#2a1a08', 0.4)]])}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  const foil = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2, r = 0.1 - 0.012 * Math.abs(Math.cos(a * 3)); return P(r, a); });
  D.fill(foil, mix(g.base, '#2a1a08', 0.25), 1, 0.0025); D.fill(foil.map(p => [p[0], p[1] - 0.004 * u]), g.mid, 0.6);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = P(0.127, a); D.ell(p, 0.009, 0.004, '#3a2810', 0, 0.55, a * 57 + 90); }
  const ro = Array.from({ length: 40 }, (_, i) => P(0.045, i / 40 * Math.PI * 2)); D.line(ro, '#3a2810', 0.0025, 0.8, true);
  { const h = P(0.0, 0); D.line([[h[0] - 0.012 * u, h[1] + 0.008 * u], [h[0] - 0.012 * u, h[1] - 0.006 * u], [h[0] - 0.006 * u, h[1] - 0.016 * u]], '#3a2810', 0.003, 0.8); D.line([[h[0] - 0.006 * u, h[1] - 0.006 * u], [h[0], h[1] - 0.02 * u]], '#3a2810', 0.003, 0.8); D.line([[h[0], h[1] - 0.006 * u], [h[0] + 0.006 * u, h[1] - 0.018 * u]], '#3a2810', 0.003, 0.8); }
  const w = P(0.06, -0.6); D.ell(w, 0.04, 0.04 * t, '#f4ecd8', 0.0025); D.ell([w[0], w[1] + 0.004 * u], 0.04, 0.04 * t, '#d8ccb0', 0, 0.5); D.ell(w, 0.04, 0.04 * t, '#f8f2e4', 0); D.seg([w[0] - 0.022 * u, w[1]], [w[0] + 0.022 * u, w[1]], '#b8ac90', 0.003); D.seg([w[0], w[1] - 0.012 * u], [w[0], w[1] + 0.012 * u], '#b8ac90', 0.003);
  D.line(rim.slice(40, 58), '#ffffff', 0.004, 0.6);
  return A0([0, 0.06], [[-0.15, 0.04], [-0.1, 0.04 + 0.11 * t], [0, 0.04 + 0.15 * t], [0.1, 0.04 + 0.11 * t], [0.15, 0.04]], [[-0.15, 0.03], [0.15, 0.03]], [[0, 0.0]], [-0.05, 0.03, 0.02, 0.01], g.lit); } });

// ---- WITCH BALL: a ball of silvered glass hung in a window: the room and the window bent round in it, bright and sharp,
// the brass cap and its loop, the chain; dust in the cap's rim, a flaw in the glass
def('witchball', { size: 0.3, Yc: 0.13, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const D = mk(f, u), c = q(0, 0.09), R = 0.09, tints = [['#c8d4d8', '#6a7a88', '#1a2430'], ['#c8d8c0', '#5a7a5a', '#1a2a1a'], ['#d8c8c0', '#8a5a4a', '#2a1a14']][v % 3];
  { const a = q(0, 0.22), b = q(0, 0.6); chainF(f, a, b, Math.round(Math.abs(b[1] - a[1]) / (0.012 * u * 2.3)), D.W(0.012), IRON()); }
  const ball = ellP(c, R * u, R * u, 0, 80), dB = SO.sm(ball);
  let g = `<path d="${dB}" fill="${D.grad([[0, tints[0]], [0.55, tints[1]], [1, tints[2]]], 0.4, 0.35, 0.7, 0, true)}"/>`;
  // the room bent round the ball: the floor below as a dark curved band, the beams above, the window as a bright bent pane
  g += `<path d="M${f1(c[0] - R * u)} ${f1(c[1] + R * u * 0.15)} Q${f1(c[0])} ${f1(c[1] + R * u * 0.45)} ${f1(c[0] + R * u)} ${f1(c[1] + R * u * 0.15)} L${f1(c[0] + R * u)} ${f1(c[1] + R * u)} L${f1(c[0] - R * u)} ${f1(c[1] + R * u)} Z" fill="#2a2018" opacity="0.85"/>`;
  for (let k = 0; k < 5; k++) { const y = -0.85 + k * 0.12; g += `<path d="M${f1(c[0] - R * u)} ${f1(c[1] + y * R * u)} Q${f1(c[0])} ${f1(c[1] + (y - 0.2) * R * u)} ${f1(c[0] + R * u)} ${f1(c[1] + y * R * u)}" stroke="#2a2018" stroke-width="${D.W(0.004)}" fill="none" opacity="0.4"/>`; }
  for (let k = 0; k < 6; k++) { const x = -0.9 + k * 0.36; g += `<path d="M${f1(c[0] + x * R * u)} ${f1(c[1] + R * u * 0.2)} Q${f1(c[0] + x * 0.7 * R * u)} ${f1(c[1] + R * u * 0.6)} ${f1(c[0] + x * 0.5 * R * u)} ${f1(c[1] + R * u)}" stroke="#4a3a2a" stroke-width="${D.W(0.003)}" fill="none" opacity="0.6"/>`; }
  // the window bent round in it: a small arched window, its mullion and transom, bright, up on the left
  { const wx = c[0] - R * u * 0.45, wy = c[1] - R * u * 0.42, ww = R * u * 0.26, wh = R * u * 0.36; g += `<path d="M${f1(wx - ww / 2)} ${f1(wy + wh / 2)} L${f1(wx - ww / 2)} ${f1(wy - wh * 0.15)} Q${f1(wx)} ${f1(wy - wh * 0.75)} ${f1(wx + ww / 2)} ${f1(wy - wh * 0.15)} L${f1(wx + ww / 2)} ${f1(wy + wh / 2)} Z" fill="#f8f4e8" transform="rotate(-18 ${f1(wx)} ${f1(wy)})"/><path d="M${f1(wx)} ${f1(wy - wh * 0.45)} L${f1(wx)} ${f1(wy + wh / 2)} M${f1(wx - ww / 2)} ${f1(wy + wh * 0.05)} L${f1(wx + ww / 2)} ${f1(wy + wh * 0.05)}" stroke="#5a5048" stroke-width="${D.W(0.004)}" transform="rotate(-18 ${f1(wx)} ${f1(wy)})"/>`; }
  g += `<path d="M${f1(c[0] + R * u * 0.35)} ${f1(c[1] - R * u * 0.6)} Q${f1(c[0] + R * u * 0.7)} ${f1(c[1] - R * u * 0.2)} ${f1(c[0] + R * u * 0.62)} ${f1(c[1] + R * u * 0.3)}" stroke="#ffffff" stroke-width="${D.W(0.006)}" fill="none" opacity="0.5"/>`;
  g += `<ellipse cx="${f1(c[0] - R * u * 0.45)}" cy="${f1(c[1] - R * u * 0.5)}" rx="${D.W(0.012)}" ry="${D.W(0.008)}" fill="#ffffff"/><circle cx="${f1(c[0] + R * u * 0.25)}" cy="${f1(c[1] + R * u * 0.05)}" r="${D.W(0.004)}" fill="none" stroke="#ffffff" stroke-width="${D.W(0.0015)}" opacity="0.6"/>`;
  f.raw(`<g ${SO.clipTo(f, dB)}>${g}</g><path d="${dB}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  const br = BRASS(); turned(f, q, u, [[0.012, 0.2], [0.02, 0.19], [0.024, 0.18], [0.03, 0.175]], br, { t: 0.4, top: 'flat' }); D.line([q(-0.028, 0.178), q(0.028, 0.178)], '#8a7a6a', 0.003, 0.6);
  for (let k = -2; k <= 2; k++) D.dot(q(k * 0.009, 0.185), 0.0018, '#3a2810');
  f.raw(`<circle cx="${q(0, 0.212)[0]}" cy="${q(0, 0.212)[1]}" r="${D.W(0.012)}" fill="none" stroke="${INK}" stroke-width="${D.W(0.008)}"/><circle cx="${q(0, 0.212)[0]}" cy="${q(0, 0.212)[1]}" r="${D.W(0.012)}" fill="none" stroke="${br.mid}" stroke-width="${D.W(0.005)}"/>`);
  return A0([0, 0.2], [[-0.09, 0.09], [-0.064, 0.154], [0, 0.18], [0.064, 0.154], [0.09, 0.09]], [[-0.07, 0.03], [0.07, 0.03]], [[0, 0.0]], [0.035, 0.07, 0.02, 0.02], '#c8d4d8'); } });

// ---- MASK: a half mask of tooled leather: the brow worked in scrolls, the eye openings cut and bound, the nose ridge
// moulded, a stitched seam, the ribbons that tie it trailing (a thing to wear: no face in it)
def('mask', { size: 0.32, Yc: 0.14, look: 0, set: rot([-10, 12]), draw({ f, u, q, v }) {
  const D = mk(f, u), col = ['#2a2420', '#e8e0c8', '#5a1a1a'][v % 3], dk = mix(col, '#0a0604', 0.5), lt = mix(col, '#fffaf0', 0.35), tie = ['#7a1a12', '#2a3a6a', '#c8a040'][v % 3];
  for (const sx of [-1, 1]) { const r = [q(sx * 0.115, 0.185), q(sx * 0.15, 0.17), q(sx * 0.165, 0.12), q(sx * 0.17, 0.06), q(sx * 0.19, 0.02), q(sx * 0.165, 0.035), q(sx * 0.15, 0.015), q(sx * 0.15, 0.065), q(sx * 0.14, 0.12), q(sx * 0.115, 0.16)]; D.fill(r, tie, 1, 0.0025); D.line([q(sx * 0.14, 0.165), q(sx * 0.158, 0.1)], mix(tie, '#fffaf0', 0.35), 0.003, 0.7); }
  const out = [q(-0.125, 0.2), q(-0.08, 0.25), q(0.0, 0.26), q(0.08, 0.25), q(0.125, 0.2), q(0.12, 0.13), q(0.08, 0.09), q(0.04, 0.1), q(0.02, 0.07), q(0.0, 0.06), q(-0.02, 0.07), q(-0.04, 0.1), q(-0.08, 0.09), q(-0.12, 0.13)];
  solid(f, D, out, col, 3.2);
  for (const sx of [-1, 1]) { const eye = [q(sx * 0.025, 0.165), q(sx * 0.05, 0.188), q(sx * 0.085, 0.183), q(sx * 0.1, 0.165), q(sx * 0.075, 0.152), q(sx * 0.045, 0.152)]; D.fill(eye, '#0a0806', 1, 0.003); D.line(eye.slice(0, 4), lt, 0.003, 0.7);
    for (let k = 0; k < 3; k++) { const p0 = q(sx * (0.03 + k * 0.03), 0.225 - k * 0.004); f.raw(`<path d="M${p0.join(' ')} q${D.W(sx * 0.015)} ${D.W(-0.012)} ${D.W(sx * 0.03)} 0 q${D.W(sx * -0.008)} ${D.W(0.008)} ${D.W(sx * -0.016)} 0" stroke="${dk}" stroke-width="${D.W(0.0025)}" fill="none"/>`); } }
  D.line([q(0.0, 0.2), q(-0.004, 0.13), q(0.0, 0.07)], lt, 0.008, 0.6); D.line([q(0.01, 0.2), q(0.012, 0.13), q(0.008, 0.075)], dk, 0.004, 0.6);
  f.stitches([q(-0.12, 0.13), q(-0.08, 0.095), q(-0.04, 0.105)], mix(col, '#c8a878', 0.6), 1.2); f.stitches([q(0.04, 0.105), q(0.08, 0.095), q(0.12, 0.13)], mix(col, '#c8a878', 0.6), 1.2);
  for (let k = 0; k < 9; k++) D.dot(q(-0.08 + k * 0.02, 0.245 - Math.abs(k - 4) * 0.002), 0.0025, '#c8a040', 0.0008);
  return A0([0, 0.26], [[-0.125, 0.2], [-0.08, 0.25], [0, 0.26], [0.08, 0.25], [0.125, 0.2]], [[-0.12, 0.13], [0.12, 0.13]], [[0, 0.06]], [0.06, 0.12, 0.015, 0.015], lt); } });

// ---- WEIGHTS: a nest of cup weights in brass, the great cup open on its hinge, the cups nested inside it and two taken
// out, each stamped with its mark; the latch, the handle cast as a beast's tail (no head), a pair of small bell weights
def('weights', { size: 0.34, Yc: 0.12, look: 0.3, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const D = mk(f, u), br = BRASS(), t = 0.35;
  const cup = (x, y, r, h) => { const b = turned(f, q, u, [[r, y + h], [r * 0.98, y + h * 0.5], [r * 0.8, y]], br, { t, top: 'open', lip: D.W(0.004), inside: mix(br.base, '#1a0e04', 0.55), dx: x }); for (const yy of [y + h * 0.75, y + h * 0.3]) D.line(b.ring(yy, 0.0005, 13).map(p => [p[0] + x * u, p[1]]), '#3a2810', 0.002, 0.7); return b; };
  // the great cup, its lid open behind it on the hinge, the latch
  const big = cup(-0.06, 0.0, 0.09, 0.1); turned(f, q, u, [[0.07, 0.1], [0.06, 0.098]], br, { t, top: 'open', lip: D.W(0.004), inside: mix(br.base, '#1a0e04', 0.4), dx: -0.06 });
  turned(f, q, u, [[0.05, 0.096], [0.045, 0.094]], br, { t, top: 'open', lip: D.W(0.004), inside: mix(br.base, '#1a0e04', 0.3), dx: -0.06 });
  const lid = ellP(q(-0.06, 0.2), 0.09 * u, 0.022 * u, 0, 30); D.fill(lid, br.mid, 1, 0.003); D.fill(ellP(q(-0.06, 0.2), 0.06 * u, 0.014 * u, 0, 20), mix(br.base, '#3a2810', 0.3), 0.6);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, p = [q(-0.06, 0.2)[0] + Math.cos(a) * 0.04 * u, q(-0.06, 0.2)[1] + Math.sin(a) * 0.01 * u]; D.dot(p, 0.003, '#3a2810'); }
  D.seg(q(-0.06, 0.1), q(-0.06, 0.18), br.mid, 0.008); D.dot(q(-0.06, 0.105), 0.006, br.lit, 0.002);
  SO.tube(f, p => p, [q(0.03, 0.08), q(0.06, 0.1), q(0.07, 0.07), q(0.055, 0.05)], D.W(0.009), br);   // the tail handle
  // two cups set out beside it, smaller and smaller, stamped
  for (const [x, r] of [[0.09, 0.045], [0.16, 0.03]]) { cup(x, 0.0, r, r * 1.05); D.dot(q(x, r * 0.5), 0.004, '#3a2810'); D.line([q(x - r * 0.3, r * 0.45), q(x + r * 0.3, r * 0.45)], '#3a2810', 0.0015); }
  for (const x of [0.12, 0.2]) { turned(f, q, u, [[0.004, 0.06], [0.008, 0.055], [0.006, 0.05], [0.016, 0.035], [0.02, 0.01], [0.016, 0.0]], SO.MAT.bronze(), { t: 0.3, top: 'flat', dx: x }); }
  D.line([q(-0.13, 0.08), q(-0.13, 0.02)], '#ffffff', 0.005, 0.45);
  return A0([-0.06, 0.22], [[-0.15, 0.1], [-0.1, 0.12], [-0.06, 0.13], [0.0, 0.12], [0.03, 0.1]], [[-0.15, 0.0], [0.03, 0.0]], [[0, 0.0]], [-0.06, 0.05, 0.02, 0.02], br.lit); } });

// ---- SIGIL STONES: two river stones polished by water, each cut with a sigil and the cut filled with colour; a quartz vein
// in one, the speckle of the stone, a thong through a bored hole in the other
def('sigilstone', { size: 0.32, Yc: 0.1, look: 0.15, draw({ f, u, q, v }) {
  const D = mk(f, u), R = RNG(v + 11);
  for (const [x, y, s, col, ch, stone, bored] of [[-0.07, 0.0, 1, '#c8541a', 'A', '#6a6a62', false], [0.08, 0.03, 0.85, '#3a6a9a', 'V', '#7a6a58', true]]) {
    const pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return q(x + Math.cos(a) * 0.075 * s * (1 + 0.07 * Math.sin(a * 3 + x * 20)), y + 0.07 * s + Math.sin(a) * 0.062 * s); });
    solid(f, D, pts, stone, 3); const clip = SO.clipTo(f, SO.sm(pts)); let g = '';
    for (let k = 0; k < 60; k++) { const p = q(x + (R() - 0.5) * 0.14 * s, y + 0.07 * s + (R() - 0.5) * 0.12 * s); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${D.W(0.0012 + R() * 0.0015)}" fill="${R() > 0.5 ? '#e8e4d8' : '#1a1814'}" opacity="0.5"/>`; }
    if (!bored) g += `<path d="M${q(x - 0.08 * s, y + 0.03 * s).join(' ')} Q${q(x, y + 0.08 * s).join(' ')} ${q(x + 0.08 * s, y + 0.12 * s).join(' ')}" stroke="#f0ece0" stroke-width="${D.W(0.008 * s)}" fill="none" opacity="0.8"/>`;
    f.raw(`<g ${clip}>${g}</g>`);
    for (const st of STROKE[ch] || []) { const pp = st.map(([gx, gy]) => q(x - 0.025 * s + gx * 0.05 * s, y + 0.1 * s - gy * 0.06 * s)); D.line(pp, '#1a1410', 0.009 * s, 0.9); D.line(pp, col, 0.006 * s, 1); }
    D.ell(q(x - 0.035 * s, y + 0.11 * s), 0.018 * s, 0.009 * s, '#ffffff', 0, 0.35, -20);
    if (bored) { const h = q(x + 0.045 * s, y + 0.1 * s); D.ell(h, 0.008 * s, 0.007 * s, '#0a0806', 0.0015); cordLine(f, [h, q(x + 0.08 * s, y + 0.15 * s), q(x + 0.05 * s, y + 0.2 * s)], D.W(0.004), '#6a4a2a'); } }
  return A0([0, 0.15], [[-0.14, 0.07], [-0.07, 0.135], [0, 0.11], [0.08, 0.13], [0.14, 0.09]], [[-0.12, 0.02], [0.12, 0.04]], [[0, 0.0]], [-0.07, 0.07, 0.015, 0.015], '#a8a89a'); } });

// ---- FLINT: a nodule of flint, knapped: the chalky white rind on its back, the dark glassy inside where the flakes came
// off, each scar rippled; sharp edges catching the light, a flake lying by it
const flintAt = (f, D, q, u, x, y, s, R) => { // a knapped flint: almond-shaped, the dark glassy stone flaked all over in shallow scars that ripple from the edge, a patch of white chalky rind left on its back
  const pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return q(x + Math.cos(a) * 0.08 * s * (0.92 + R() * 0.16), y + 0.06 * s + Math.sin(a) * 0.052 * s * (0.92 + R() * 0.16) * (Math.cos(a) > 0 ? 0.75 : 1)); });
  const d = SO.sm(pts); f.raw(`<path d="${d}" fill="${D.grad([[0, '#6a6a76'], [0.45, '#3a3a44'], [1, '#16161c']])}"/>`);
  let g = `<path d="${SO.sm([q(x - 0.09 * s, y + 0.02 * s), q(x - 0.06 * s, y + 0.12 * s), q(x - 0.02 * s, y + 0.1 * s), q(x - 0.035 * s, y + 0.05 * s), q(x - 0.05 * s, y + 0.0)])}" fill="#e4dcc6"/>`;
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 0.3, e = q(x + Math.cos(a) * 0.085 * s, y + 0.06 * s + Math.sin(a) * 0.055 * s), m2 = q(x + Math.cos(a) * 0.03 * s, y + 0.06 * s + Math.sin(a) * 0.02 * s);
    for (let r = 1; r <= 3; r++) { const p = lerp(e, m2, r / 4), n = [-(m2[1] - e[1]), m2[0] - e[0]], L = Math.hypot(...n) || 1, w = 0.018 * s * u * (1 - r * 0.15); g += `<path d="M${f1(p[0] - n[0] / L * w)} ${f1(p[1] - n[1] / L * w)} Q${f1(p[0] + (m2[0] - e[0]) * 0.08)} ${f1(p[1] + (m2[1] - e[1]) * 0.08)} ${f1(p[0] + n[0] / L * w)} ${f1(p[1] + n[1] / L * w)}" stroke="#8a8a9a" stroke-width="${D.W(0.0012 * s)}" fill="none" opacity="0.75"/>`; }
    g += `<path d="M${e.join(' ')} L${m2.join(' ')}" stroke="#0a0a0e" stroke-width="${D.W(0.0015 * s)}" opacity="0.5"/>`; }
  g += `<path d="${SO.sm([q(x - 0.01 * s, y + 0.1 * s), q(x + 0.03 * s, y + 0.105 * s), q(x + 0.05 * s, y + 0.09 * s)], false)}" stroke="#ffffff" stroke-width="${D.W(0.004 * s)}" fill="none" opacity="0.6"/>`;
  f.raw(`<g ${SO.clipTo(f, d)}>${g}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); D.line(pts.slice(10, 15), '#c8c8d8', 0.002 * s, 0.7);
  return pts; };
def('flint', { size: 0.2, Yc: 0.07, look: 0.1, set: rot([-10, 8]), draw({ f, u, q, v }) { const D = mk(f, u), R = RNG(v + 2); flintAt(f, D, q, u, 0, 0.0, 1, R);
  const fl = [q(0.1, 0.0), q(0.135, 0.012), q(0.15, 0.0), q(0.12, -0.008)]; D.fill(fl, '#3a3a44', 1, 0.0025, true); D.seg(fl[0], fl[2], '#c8c8d0', 0.0015, 0.7);
  return A0([0, 0.13], [[-0.07, 0.07], [-0.04, 0.11], [0, 0.125], [0.04, 0.115], [0.07, 0.08]], [[-0.06, 0.01], [0.06, 0.01]], [[0, 0.0]], [0.02, 0.06, 0.012, 0.012], '#d8d0b8', { fireW: 0.7, fireH: 0.8 }); } });
def('firesteel', { size: 0.26, Yc: 0.09, look: 0, set: rot([-10, 14]), draw({ f, u, q, v }) { const D = mk(f, u), st = SO.mat('#4a4a50', 'metal', { lit: '#b8bcc4' });
  // the steel: a C of forged steel, its striking face bright, the ends scrolled back on themselves
  SO.tube(f, p => p, [q(-0.1, 0.1), q(-0.125, 0.065), q(-0.1, 0.03), q(0.1, 0.03), q(0.125, 0.065), q(0.1, 0.1)], D.W(0.016), st);
  for (const sx of [-1, 1]) { const c = q(sx * 0.085, 0.1); f.raw(`<path d="M${q(sx * 0.1, 0.1).join(' ')} q${D.W(-sx * 0.01)} ${D.W(-0.02)} ${D.W(-sx * 0.025)} ${D.W(-0.006)} q${D.W(-sx * 0.004)} ${D.W(0.012)} ${D.W(sx * 0.008)} ${D.W(0.012)}" stroke="${INK}" stroke-width="${D.W(0.012)}" fill="none"/><path d="M${q(sx * 0.1, 0.1).join(' ')} q${D.W(-sx * 0.01)} ${D.W(-0.02)} ${D.W(-sx * 0.025)} ${D.W(-0.006)} q${D.W(-sx * 0.004)} ${D.W(0.012)} ${D.W(sx * 0.008)} ${D.W(0.012)}" stroke="${st.mid}" stroke-width="${D.W(0.008)}" fill="none"/>`); }
  D.line([q(-0.08, 0.026), q(0.08, 0.026)], '#f4f8fa', 0.004, 0.8);
  flintAt(f, D, q, u, 0.05, 0.1, 0.8, RNG(v + 5));
  return A0([0.06, 0.13], [[-0.1, 0.1], [-0.05, 0.035], [0, 0.03], [0.05, 0.035], [0.1, 0.1]], [[-0.08, 0.03], [0.08, 0.03]], [[0, 0.02]], [0.07, 0.16, 0.01, 0.01], '#c8c8c0', { fireW: 0.5, fireH: 0.6 }); },
  after(C, A, course) { C.layer('fx'); const b = C.rotPt(C.P(0.02, 0.1, C.Z)); for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.1 + C.r() * 0.6), d = 20 + C.r() * 60; C.raw(`<path d="M${f1(b[0])} ${f1(b[1])} l${f1(Math.cos(a) * d)} ${f1(Math.sin(a) * d)}" stroke="#fff0b0" stroke-width="2" stroke-linecap="round"/><circle cx="${f1(b[0] + Math.cos(a) * d)}" cy="${f1(b[1] + Math.sin(a) * d)}" r="2.4" fill="#ffd060"/>`); } } });

// ---- PUFFBALLS: three puffballs on a clump of moss and leaf litter, their skins netted with fine cracks and warts, the
// oldest split open at the crown and breathing out its brown spores
def('puffball', { size: 0.26, Yc: 0.09, look: 0.1, draw({ f, u, q, C, v }) {
  const D = mk(f, u), R = RNG(v + 7);
  const moss = [q(-0.13, 0.005), q(-0.08, 0.03), q(0.0, 0.035), q(0.09, 0.03), q(0.13, 0.008), q(0.08, -0.01), q(-0.08, -0.01)]; solid(f, D, moss, '#4a5a2a', 2.6);
  for (let k = 0; k < 30; k++) { const p = q(-0.12 + R() * 0.24, 0.0 + R() * 0.03); D.seg(p, [p[0] + (R() - 0.5) * 0.008 * u, p[1] - 0.012 * u], R() > 0.5 ? '#7a8a3a' : '#3a4a1a', 0.002, 0.9); }
  for (const [x, w] of [[-0.09, 0.02], [0.1, -0.015]]) D.fill([q(x, 0.02), q(x + w, 0.045), q(x + w * 2, 0.02)], '#8a5a2a', 1, 0.0015);   // dead leaves
  for (const [x, rr, k0] of [[0.07, 0.035, 0], [-0.065, 0.04, 1], [0.0, 0.06, 2]]) { const c = q(x, 0.025 + rr * 0.85), pts = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, m = 1 + 0.04 * Math.sin(a * 4 + k0); return [c[0] + Math.cos(a) * rr * u * m, c[1] + Math.sin(a) * rr * u * 0.88 * m * (Math.sin(a) > 0 ? 0.92 : 1)]; });
    const col = k0 === 2 ? '#c8b088' : '#ece4d0'; f.raw(`<path d="${SO.sm(pts)}" fill="${D.grad([[0, '#fffaf0'], [0.45, col], [1, mix(col, '#4a3a20', 0.5)]], 0.35, 0.3, 0.75, 0, true)}" stroke="${INK}" stroke-width="${SO.w(2.8)}"/>`);
    let g = ''; for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * rr * 0.85, p = [c[0] + Math.cos(a) * d * u, c[1] + Math.sin(a) * d * u * 0.85]; g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${D.W(0.0016 + R() * 0.002)}" fill="#8a7a5a" opacity="0.7"/>`; }
    if (k0 === 2) for (let i = 0; i < 8; i++) { const a = R() * Math.PI * 2, d = rr * (0.3 + R() * 0.5), p = [c[0] + Math.cos(a) * d * u, c[1] + Math.sin(a) * d * u * 0.85]; g += `<path d="M${f1(p[0])} ${f1(p[1])} l${D.W(0.008)} ${D.W(0.004)} l${D.W(0.004)} ${D.W(-0.006)}" stroke="#6a5a3a" stroke-width="${D.W(0.0015)}" fill="none"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.sm(pts))}>${g}</g>`); D.ell([c[0] - rr * u * 0.35, c[1] - rr * u * 0.4], rr * 0.25, rr * 0.15, '#ffffff', 0, 0.6, -25);
    if (k0 === 2) { const top = [c[0], c[1] - rr * u * 0.85]; D.fill([[top[0] - rr * u * 0.25, top[1] + rr * u * 0.05], [top[0] - rr * u * 0.1, top[1] - rr * u * 0.08], [top[0] + rr * u * 0.05, top[1] + rr * u * 0.02], [top[0] + rr * u * 0.22, top[1] - rr * u * 0.06], [top[0] + rr * u * 0.25, top[1] + rr * u * 0.08], [top[0], top[1] + rr * u * 0.12]], '#3a2a14', 1, 0.002, true);
      for (let i = 0; i < 9; i++) D.dot([top[0] + (i - 4) * 0.004 * u + i * i * 0.0004 * u, top[1] - i * 0.012 * u], 0.006 + i * 0.003, '#8a7650', 0, Math.max(0.05, 0.4 - i * 0.04)); } }
  return A0([0, 0.17], [[-0.1, 0.08], [-0.05, 0.12], [0, 0.17], [0.05, 0.13], [0.1, 0.07]], [[-0.12, 0.0], [0.12, 0.0]], [[0, -0.01]], [0.0, 0.09, 0.02, 0.02], '#ece4d0', { fireW: 0.6, fireH: 0.6 }); } });

// ---- SPONGE: a sea sponge, its lobes and the round mouths of its canals, the fine pores all over it, damp and darker
// where it was last wrung; a twist of it hanging where it was squeezed
def('sponge', { size: 0.2, Yc: 0.08, look: 0.15, set: rot([-8, 10]), draw({ f, u, q, C, v }) {
  const D = mk(f, u), R = RNG(v + 9), col = ['#c8a060', '#b08a4a', '#d8b878'][v % 3];
  const pts = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, m = 1 + 0.1 * Math.sin(a * 5 + v) + 0.07 * Math.abs(Math.sin(a * 9)) ; return q(Math.cos(a) * 0.1 * m, 0.075 + Math.sin(a) * 0.075 * m); });
  f.raw(`<path d="${SO.sm(pts)}" fill="${D.grad([[0, mix(col, '#fffaf0', 0.35)], [0.5, col], [1, mix(col, '#3a2010', 0.55)]])}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  let g = ''; for (let i = 0; i < 700; i++) { const p = q((R() - 0.5) * 0.22, 0.005 + R() * 0.14); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${D.W(0.0009 + R() * 0.0013)}" fill="${mix(col, '#2a1808', 0.6)}" opacity="0.6"/>`; }
  for (let i = 0; i < 6; i++) { const p = q((R() - 0.5) * 0.15, 0.04 + R() * 0.08), r = 0.004 + R() * 0.004; g += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${D.W(r)}" ry="${D.W(r * 0.75)}" fill="#2a1808" stroke="${mix(col, '#fffaf0', 0.3)}" stroke-width="${D.W(0.002)}"/><ellipse cx="${f1(p[0] + r * u * 0.2)}" cy="${f1(p[1] + r * u * 0.25)}" rx="${D.W(r * 0.5)}" ry="${D.W(r * 0.35)}" fill="#0a0604"/>`; }
  g += `<ellipse cx="${q(0.03, 0.05)[0]}" cy="${q(0.03, 0.05)[1]}" rx="${D.W(0.06)}" ry="${D.W(0.035)}" fill="#3a2010" opacity="0.25"/>`;
  f.raw(`<g ${SO.clipTo(f, SO.sm(pts))}>${g}</g>`);
  for (const [x, y, r] of [[-0.06, 0.11, 0.03], [0.02, 0.125, 0.035], [0.07, 0.08, 0.028], [-0.04, 0.05, 0.03]]) { D.line(ellP(q(x, y), r * u, r * u * 0.8, 0, 16).slice(9, 15), mix(col, '#fffaf0', 0.45), 0.004, 0.6); D.line(ellP(q(x, y), r * u, r * u * 0.8, 0, 16).slice(1, 6), mix(col, '#2a1808', 0.4), 0.003, 0.5); }
  return A0([0, 0.145], [[-0.11, 0.075], [-0.07, 0.13], [0, 0.145], [0.07, 0.13], [0.11, 0.075]], [[-0.09, 0.02], [0.09, 0.02]], [[0.03, 0.005], [-0.04, 0.008]], [0.03, 0.08, 0.015, 0.015], col); } });

// ---- CURFEW (firecover): a hood of brass to cover the night's embers: its face embossed with a vine, pierced with a row
// of vents at the crown, its rim rolled over iron wire and riveted, a strap handle with a scroll; ash at its foot
def('firecover', { size: 0.36, Yc: 0.15, look: 0.1, set: rot([-4, 6]), draw({ f, u, q, v }) {
  const D = mk(f, u), br = [BRASS(), SO.mat('#8a4e2e', 'metal', { lit: '#e8a878' })][v % 2];
  const out = [q(-0.17, 0.0), q(-0.165, 0.06), q(-0.13, 0.17), q(-0.07, 0.25), q(0.0, 0.28), q(0.07, 0.25), q(0.13, 0.17), q(0.165, 0.06), q(0.17, 0.0)];
  f.raw(`<path d="${SO.sm(out, false)} Z" fill="${D.grad([[0, br.lit], [0.45, br.mid], [1, mix(br.base, '#1a0e04', 0.55)]])}" stroke="${INK}" stroke-width="${SO.w(3.2)}"/>`);
  // the embossed vine: a wavy stem with leaves and grapes, lit on top, shadowed under
  const vine = []; for (let i = 0; i <= 14; i++) { const x = -0.13 + i * 0.0186; vine.push(q(x, 0.1 + Math.sin(i * 0.9) * 0.025 * (1 - Math.abs(x) * 3))); }
  D.line(vine, mix(br.base, '#1a0e04', 0.4), 0.006, 0.8); D.line(vine.map(p => [p[0], p[1] - 0.003 * u]), br.lit, 0.003, 0.7);
  for (let i = 1; i < 14; i += 2) { const p = vine[i], up = i % 4 === 1 ? -1 : 1; D.ell([p[0], p[1] + up * 0.015 * u], 0.012, 0.007, br.mid, 0.0018, 1, up * 30); D.line([[p[0] - 0.008 * u, p[1] + up * 0.015 * u], [p[0] + 0.008 * u, p[1] + up * 0.015 * u]], mix(br.base, '#1a0e04', 0.4), 0.0015, 0.7); }
  for (const i of [3, 7, 11]) { const p = vine[i]; for (let k = 0; k < 5; k++) D.dot([p[0] + (k % 3 - 1) * 0.006 * u, p[1] + 0.02 * u + Math.floor(k / 3) * 0.006 * u], 0.004, br.mid, 0.0012); }
  for (let i = -3; i <= 3; i++) D.ell(q(i * 0.024, 0.22 - Math.abs(i) * 0.012), 0.005, 0.009, '#1a0a04', 0.0012);   // the vents
  SO.tube(f, p => p, [q(-0.17, 0.005), q(0.0, -0.01), q(0.17, 0.005)], D.W(0.012), br); for (let k = 0; k < 7; k++) D.dot(q(-0.15 + k * 0.05, 0.0 - Math.abs(k - 3) * 0.002), 0.003, br.lit, 0.001);
  SO.tube(f, p => p, [q(-0.04, 0.27), q(-0.035, 0.33), q(0.035, 0.33), q(0.04, 0.27)], D.W(0.014), br); D.ell(q(0.0, 0.338), 0.01, 0.007, br.mid, 0.002);
  D.line([q(-0.12, 0.17), q(-0.08, 0.23)], '#ffffff', 0.006, 0.5);
  for (let k = 0; k < 8; k++) D.dot(q(-0.18 + k * 0.05, -0.012), 0.008, '#8a8278', 0, 0.6); D.dot(q(0.19, -0.008), 0.004, '#ff8a2c', 0, 0.9);
  return A0([0, 0.34], [[-0.13, 0.17], [-0.07, 0.25], [0, 0.28], [0.07, 0.25], [0.13, 0.17]], [[-0.17, 0.0], [0.17, 0.0]], [[0, 0.0]], [0.06, 0.12, 0.025, 0.025], br.lit); } });

// ---- LECTERN: an oak lectern seen from its side and front: the sloping desk with its ledge, a great book lying open on it,
// its pages and the ribbon; the turned post, the three feet carved as scrolls; the desk's edge carved with a running leaf
def('lectern', { size: 0.66, Yc: 0.3, look: 0.15, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const D = mk(f, u), oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), pm = '#ece0c0';
  for (const [x, dx] of [[-0.02, -0.14], [0.02, 0.14], [0.0, 0.02]]) SO.tube(f, p => p, [q(x, 0.04), q(x + dx * 0.6, 0.015), q(x + dx, 0.0), q(x + dx * 1.05, 0.02)], D.W(0.018), oak);
  turned(f, q, u, [[0.026, 0.4], [0.034, 0.38], [0.022, 0.34], [0.03, 0.27], [0.022, 0.2], [0.034, 0.12], [0.026, 0.06], [0.04, 0.04]], oak, { t: 0.3, top: 'flat' });
  const desk = [q(-0.22, 0.47), q(0.22, 0.47), q(0.24, 0.4), q(-0.24, 0.4)];
  SO.slab(f, desk, [f1(0.02 * u), f1(-0.03 * u)], oak, { frontLum: 0.72 });
  for (let k = 0; k < 10; k++) { const x = -0.22 + k * 0.048; f.raw(`<path d="M${q(x, 0.405).join(' ')} q${D.W(0.012)} ${D.W(-0.01)} ${D.W(0.024)} 0 q${D.W(0.012)} ${D.W(0.01)} ${D.W(0.024)} 0" stroke="#2a1a0e" stroke-width="${D.W(0.0025)}" fill="none" opacity="0.8"/>`); }
  SO.slab(f, [q(-0.24, 0.41), q(0.24, 0.41), q(0.24, 0.395), q(-0.24, 0.395)], [f1(0.008 * u), f1(-0.006 * u)], oak, { frontLum: 0.85 });   // the ledge the book rests on
  // the book open on it: the boards, the two blocks of pages curling up from the gutter, lines of black-letter, a red initial, the ribbon
  D.fill([q(-0.21, 0.47), q(0.21, 0.47), q(0.21, 0.415), q(-0.21, 0.415)], '#4a1a12', 1, 0.003, true);
  for (const sx of [-1, 1]) { const pg = [q(0, 0.46), q(sx * 0.06, 0.49), q(sx * 0.15, 0.488), q(sx * 0.2, 0.472), q(sx * 0.2, 0.42), q(sx * 0.15, 0.432), q(sx * 0.06, 0.434), q(0, 0.418)];
    f.raw(`<path d="${SO.sm(pg)}" fill="${D.grad([[0, '#fffaf0'], [0.6, pm], [1, '#c8b890']], sx < 0 ? 1 : 0, 0, sx < 0 ? 0 : 1, 0)}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    for (let k = 0; k < 6; k++) { const y = 0.476 - k * 0.0085; D.line([q(sx * 0.03, y - 0.002), q(sx * 0.1, y + 0.002), q(sx * 0.18, y - 0.001)], '#2a1e14', 0.0025, 0.75); }
    for (let k = 0; k < 4; k++) D.line([q(sx * 0.2, 0.47 - k * 0.012), q(sx * 0.205, 0.468 - k * 0.012)], '#c8b890', 0.002); }
  D.fill([q(-0.18, 0.484), q(-0.155, 0.484), q(-0.155, 0.462), q(-0.18, 0.462)], '#8a1a12', 1, 0.0015, true);
  cordLine(f, [q(0.0, 0.46), q(0.01, 0.42), q(0.0, 0.36)], D.W(0.004), '#8a1a12');
  return A0([0, 0.49], [[-0.2, 0.472], [-0.1, 0.488], [0, 0.46], [0.1, 0.488], [0.2, 0.472]], [[-0.24, 0.395], [0.24, 0.395]], [[-0.14, 0.0], [0.14, 0.0]], [0.0, 0.25, 0.02, 0.04], '#a8845a', { fireW: 0.4, fireH: 0.3 }); } });

// ---- PENDULUM: a clock's pendulum: the brass bob shaped like a lens and engraved with a sun, its rating nut below, the iron
// rod, the suspension spring and its block at the top; still, hanging plumb
def('pendulum', { size: 0.56, Yc: 0.26, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const D = mk(f, u), br = BRASS(), c = q(0, 0.1), R = 0.075;
  SO.tube(f, p => p, [q(0, 0.03), q(0, 0.66)], D.W(0.008), SO.mat('#4a4a50', 'metal', { lit: '#a8acb4' }), { straight: true });
  SO.slab(f, [q(-0.018, 0.7), q(0.018, 0.7), q(0.018, 0.66), q(-0.018, 0.66)], [f1(0.004 * u), f1(-0.003 * u)], br, { frontLum: 0.8 });
  D.fill([q(-0.008, 0.66), q(0.008, 0.66), q(0.006, 0.64), q(-0.006, 0.64)], '#8a8a90', 1, 0.0015, true); D.dot(q(0, 0.68), 0.004, '#2a2a2e');
  const bob = ellP(c, R * u, R * u * 0.95, 0, 50); f.raw(`<path d="${SO.sm(bob)}" fill="${D.grad([[0, '#fff4c8'], [0.3, '#e8c060'], [0.7, br.mid], [1, mix(br.base, '#1a0e04', 0.5)]], 0.35, 0.3, 0.75, 0, true)}" stroke="${INK}" stroke-width="${SO.w(3.2)}"/>`);
  D.line(ellP(c, R * u * 0.82, R * u * 0.78, 0, 40).concat([ellP(c, R * u * 0.82, R * u * 0.78, 0, 40)[0]]), '#5a3e10', 0.0025, 0.8);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r0 = R * 0.2, r1 = R * (k % 2 ? 0.48 : 0.66); D.seg([c[0] + Math.cos(a) * r0 * u, c[1] + Math.sin(a) * r0 * u], [c[0] + Math.cos(a) * r1 * u, c[1] + Math.sin(a) * r1 * u], '#5a3e10', 0.0025, 0.85); }
  D.dot(c, R * 0.18, '#d8a848', 0.002); D.ell([c[0] - R * u * 0.4, c[1] - R * u * 0.45], R * 0.25, R * 0.12, '#ffffff', 0, 0.55, -30);
  turned(f, q, u, [[0.008, 0.02], [0.014, 0.015], [0.014, 0.005], [0.008, 0.0]], br, { t: 0.5, top: 'flat' }); for (let k = -1; k <= 1; k++) D.seg(q(k * 0.006, 0.018), q(k * 0.006, 0.004), '#5a3e10', 0.0015);
  return A0([0, 0.18], [[-0.075, 0.1], [-0.053, 0.155], [0, 0.175], [0.053, 0.155], [0.075, 0.1]], [[-0.07, 0.05], [0.07, 0.05]], [[0, 0.0]], [0.03, 0.1, 0.02, 0.02], '#ffe8a0', { fireW: 0.3, fireH: 0.4 }); } });

// ---- SKEP: a straw bee skep: coil on coil of twisted straw, each coil a swollen rope of straw stitched to the one below with
// split bramble, the arched entrance at its foot, the stone it sits on, bees at the door
def('skep', { size: 0.38, Yc: 0.16, look: 0.1, draw({ f, u, q, v }) {
  const D = mk(f, u), straw = '#c8a860', R = RNG(v + 4); box9(f, q, u, -0.17, 0.17, -0.03, 0.0, SO.mat('#7a786e', 'matte', { lit: '#c0bcb0' }));
  const prof = y => 0.155 * Math.sqrt(Math.max(0, 1 - Math.pow(y / 0.3, 2.2)));
  const n = 12; for (let i = n - 1; i >= 0; i--) { const y0 = i * 0.025, y1 = y0 + 0.027, r0 = prof(y0), r1 = prof(y1); if (r0 < 0.01) continue;
    const coil = [q(-r0, y0), q(-r1 * 1.02, y0 + 0.013), q(-r1, y1), q(r1, y1), q(r1 * 1.02, y0 + 0.013), q(r0, y0)];
    f.raw(`<path d="${SO.sm(coil)}" fill="${D.grad([[0, mix(straw, '#fff4d0', 0.4)], [0.5, straw], [1, mix(straw, '#4a3010', 0.55)]], 0, 0, 0, 1)}" stroke="${INK}" stroke-width="${D.W(0.0028)}"/>`);
    for (let k = 0; k < 14; k++) { const x = -r0 + (k + 0.5) * 2 * r0 / 14; D.seg(q(x, y0 + 0.004), q(x + 0.006, y1 - 0.004), mix(straw, '#4a3010', 0.35), 0.0018, 0.7); }
    for (let k = 0; k < 5; k++) { const x = -r0 * 0.85 + (k + (i % 2) * 0.5) * r0 * 0.4; if (Math.abs(x) < r0) { D.seg(q(x, y0 - 0.003), q(x, y0 + 0.008), '#5a3a20', 0.004, 0.9); D.seg(q(x - 0.002, y0 - 0.002), q(x - 0.002, y0 + 0.006), '#a8845a', 0.0015, 0.8); } } }
  const e = q(0.03, 0.0); f.raw(`<path d="M${f1(e[0] - 0.03 * u)} ${f1(e[1])} Q${f1(e[0])} ${f1(e[1] - 0.05 * u)} ${f1(e[0] + 0.03 * u)} ${f1(e[1])} Z" fill="#0a0604" stroke="${INK}" stroke-width="${D.W(0.003)}"/>`);
  D.line([q(-0.12, 0.2), q(-0.07, 0.26)], '#fff4d0', 0.006, 0.45);
  return A0([0, 0.3], [[-0.14, 0.12], [-0.1, 0.22], [0, 0.3], [0.1, 0.22], [0.14, 0.12]], [[-0.155, 0.0], [0.155, 0.0]], [[0, -0.03]], [-0.05, 0.12, 0.025, 0.025], '#e8d090'); },
  after(C, A, course) { if (course === 'physical') { C.layer('fx'); for (let i = 0; i < 7; i++) { const p = C.rotPt(C.P(-0.2 + C.r() * 0.45, 0.0 + C.r() * 0.32, C.Z)); C.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="6" ry="4" fill="#c8a020" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(p[0] - 2)} ${f1(p[1] - 3)} l0 6 M${f1(p[0] + 2)} ${f1(p[1] - 3)} l0 6" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${f1(p[0] - 2)}" cy="${f1(p[1] - 5)}" rx="4.4" ry="2.6" fill="#e8f0f4" opacity="0.65"/>`); } } } });
function box9(f, q, u, x0, x1, y0, y1, m) { SO.slab(f, [q(x0, y1), q(x1, y1), q(x1, y0), q(x0, y0)], [f1(0.02 * u), f1(-0.014 * u)], m, { frontLum: 0.7 }); }

// ---- HAG STONE: a flint pebble worn through by the sea, hung on a cord: its pale rind and its grey heart where it is
// chipped, the hole's inner wall worn smooth and shining, lichen on its back
def('hagstone', { size: 0.34, Yc: 0.14, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const D = mk(f, u), R = RNG(v + 21), st = ['#8a867a', '#a89a84'][v % 2];
  cordLine(f, [q(-0.015, 0.13), q(0, 0.6)], D.W(0.005), '#6a4a2a');
  const pts = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, m = 1 + 0.12 * Math.sin(a * 3 + v) + 0.06 * Math.sin(a * 5); return q(Math.cos(a) * 0.085 * m, 0.08 + Math.sin(a) * 0.068 * m); });
  solid(f, D, pts, st, 3); let g = '';
  for (let k = 0; k < 80; k++) { const p = q((R() - 0.5) * 0.17, 0.02 + R() * 0.13); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${D.W(0.001 + R() * 0.0015)}" fill="${R() > 0.5 ? '#f0ece0' : '#2a2620'}" opacity="0.5"/>`; }
  for (let k = 0; k < 4; k++) { const p = q(0.03 + R() * 0.04, 0.04 + R() * 0.05); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${D.W(0.006 + R() * 0.006)}" fill="${['#c8b84a', '#8a9a5a'][k % 2]}" opacity="0.7"/>`; }
  f.raw(`<g ${SO.clipTo(f, SO.sm(pts))}>${g}</g>`);
  const h = ellP(q(-0.012, 0.095), 0.022 * u, 0.026 * u, 0.3, 18); D.fill(h, '#0a0806', 1, 0.003); D.line(h.slice(9, 16), '#f4f0e8', 0.004, 0.7); D.line(h.slice(1, 6).map(p => [p[0] + 0.004 * u, p[1] + 0.004 * u]), mix(st, '#2a2620', 0.6), 0.005, 0.7);
  D.fill([q(0.05, 0.13), q(0.075, 0.12), q(0.08, 0.1), q(0.06, 0.105)], '#4a4a52', 1, 0.0018, true);
  cordLine(f, [q(-0.015, 0.13), q(-0.04, 0.1), q(-0.012, 0.072), q(0.005, 0.095)], D.W(0.005), '#6a4a2a');
  return A0([0, 0.15], [[-0.085, 0.08], [-0.055, 0.135], [0, 0.148], [0.055, 0.135], [0.085, 0.08]], [[-0.065, 0.025], [0.065, 0.025]], [[0, 0.012]], [0.04, 0.06, 0.012, 0.012], '#f0ece0', { fireW: 0.5, fireH: 0.6 }); } });

// ---- SPINDLE: a drop spindle: the shaft of turned wood, the whorl of carved stone with its ring of incised dots, the cop of
// spun yarn wound on it in a cone of crossing turns, the yarn running up to the hand above; a twist of fleece
def('spindle', { size: 0.4, Yc: 0.18, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const D = mk(f, u), wool = ['#e8e0c8', '#8a6a4a', '#5a5a5e'][v % 3];
  cordLine(f, [q(0, 0.31), q(0.005, 0.6)], D.W(0.003), wool);
  SO.tube(f, p => p, [q(0, 0.34), q(0, -0.02)], D.W(0.008), SO.mat('#8a6038', 'matte', { lit: '#c8985e' }), { straight: true });
  const cop = [q(0, 0.3), q(0.04, 0.27), q(0.055, 0.2), q(0.045, 0.13), q(0.02, 0.1), q(0, 0.095), q(-0.02, 0.1), q(-0.045, 0.13), q(-0.055, 0.2), q(-0.04, 0.27)];
  solid(f, D, cop, wool, 2.6); let g = '';
  for (let k = 0; k < 22; k++) { const y = 0.105 + k * 0.009, w = 0.055 * Math.sin(Math.PI * (y - 0.09) / 0.22); g += `<path d="M${q(-w, y - 0.004).join(' ')} Q${q(0, y + 0.008 * (k % 2 ? 1 : -1)).join(' ')} ${q(w, y + 0.004).join(' ')}" stroke="${mix(wool, '#2a1e10', 0.4)}" stroke-width="${D.W(0.0014)}" fill="none" opacity="0.8"/>`; }
  f.raw(`<g ${SO.clipTo(f, SO.sm(cop))}>${g}</g>`);
  const wh = turned(f, q, u, [[0.038, 0.075], [0.048, 0.06], [0.04, 0.045]], SO.mat('#6a6258', 'matte', { lit: '#b8b0a0' }), { t: 0.4, top: 'flat' });
  for (let k = -4; k <= 4; k++) D.dot(wh.at(k / 5, 0.06, 0.0005), 0.0022, '#2a2620');
  return A0([0, 0.31], [[-0.04, 0.27], [-0.02, 0.29], [0, 0.3], [0.02, 0.29], [0.04, 0.27]], [[-0.048, 0.045], [0.048, 0.045]], [[0, -0.02]], [0.02, 0.2, 0.012, 0.02], wool, { fireW: 0.4, fireH: 0.5 }); } });

// ---- GOLD LEAF: the gilder's book of leaf open on its cushion: the tissue pages each holding a sheet of gold, one sheet
// lifted and crinkling, the gilder's tip of squirrel hair across it, the agate burnisher beside
def('goldleaf', { size: 0.34, Yc: 0.1, look: 0.4, set: rot([-8, 12]), draw({ f, u, q, v }) {
  const D = mk(f, u), lea = SO.mat('#5a3a24', 'matte', { lit: '#9a7a54' });
  SO.slab(f, [q(-0.16, 0.06), q(0.16, 0.06), q(0.16, 0.0), q(-0.16, 0.0)], [f1(0.02 * u), f1(-0.016 * u)], lea, { frontLum: 0.75 });
  f.stitches([q(-0.15, 0.055), q(0.15, 0.055)], '#c8a878', 1.2);
  for (let k = 5; k >= 0; k--) { const pg = [q(-0.13 + k * 0.003, 0.11 + k * 0.004), q(0.13 + k * 0.003, 0.11 + k * 0.004), q(0.12 + k * 0.003, 0.06 + k * 0.003), q(-0.12 + k * 0.003, 0.06 + k * 0.003)]; D.fill(pg, k ? '#e8dcc0' : '#f4ecd8', 1, 0.0018, true); }
  D.fill([q(-0.09, 0.105), q(0.09, 0.105), q(0.085, 0.07), q(-0.085, 0.07)], D.grad([[0, '#fff0a8'], [0.5, '#e0b848'], [1, '#a87818']]), 1, 0.0015, true);
  const lf = [q(-0.06, 0.11), q(-0.02, 0.15), q(0.04, 0.18), q(0.1, 0.2), q(0.12, 0.17), q(0.08, 0.15), q(0.03, 0.125), q(-0.03, 0.11)];
  f.raw(`<path d="${SO.sm(lf)}" fill="${D.grad([[0, '#fff4c0'], [0.4, '#e8c050'], [1, '#a87818']])}" stroke="${INK}" stroke-width="${D.W(0.002)}"/>`);
  for (let k = 0; k < 6; k++) D.line([q(-0.04 + k * 0.025, 0.115 + k * 0.012), q(-0.03 + k * 0.025, 0.13 + k * 0.012)], '#8a6010', 0.0015, 0.7);
  // the tip: a flat brush of squirrel hair between card cheeks
  SO.slab(f, [q(-0.2, 0.15), q(-0.1, 0.17), q(-0.1, 0.155), q(-0.2, 0.135)], [f1(0.003 * u), f1(-0.002 * u)], SO.mat('#d8c8a0', 'matte'), { frontLum: 0.85 });
  for (let k = 0; k < 14; k++) D.seg(q(-0.1, 0.155 + k * 0.0011), q(-0.04, 0.165 + k * 0.0016 + Math.sin(k) * 0.002), '#6a4a2a', 0.0015, 0.9);
  // the burnisher: an agate tooth on a turned handle
  SO.tube(f, p => p, [q(0.13, 0.02), q(0.26, 0.05)], D.W(0.012), SO.mat('#8a6038', 'matte', { lit: '#c8985e' }), { straight: true }); D.ell(q(0.12, 0.016), 0.016, 0.008, '#8a6a7a', 0.002, 1, -12); D.ell(q(0.116, 0.014), 0.006, 0.003, '#ffffff', 0, 0.6, -12);
  return A0([0, 0.2], edgeLine(-0.13, 0.13, 0.11), [[-0.16, 0.0], [0.16, 0.0]], [[0, 0.0]], [0.03, 0.08, 0.02, 0.012], '#fff0b0'); } });

// ---- FLASH PAN / COAL PAN: an iron pan on its long handle, seen tilted toward us: hammered, rusted at the rim, the handle's
// hook; a heap of priming powder in it, or live coals glowing in their ash
const pan = coals => ({ f, u, q, v }) => { const D = mk(f, u), iron = SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), t = 0.55, c = q(0, 0.05), R = 0.11, R2 = RNG(v + 31);
  SO.tube(f, p => p, [q(0.1, 0.05), q(0.32, 0.1), q(0.34, 0.12), q(0.335, 0.135)], D.W(0.012), iron);
  turned(f, q, u, [[R, 0.05], [R * 0.95, 0.03], [R * 0.8, 0.0]], iron, { t, top: null });
  const rim = ellP(c, R * u, R * u * t, 0, 50); D.fill(rim, '#1a1610', 1, 0.003);
  const inner = ellP([c[0], c[1] + 0.006 * u], R * u * 0.88, R * u * t * 0.85, 0, 40);
  if (coals) { D.fill(inner, '#4a3a30', 1); for (let k = 0; k < 16; k++) { const a = R2() * Math.PI * 2, d = Math.sqrt(R2()) * R * 0.75, p = [c[0] + Math.cos(a) * d * u, c[1] + 0.006 * u + Math.sin(a) * d * u * t];
      D.fill(ellP(p, (0.014 + R2() * 0.01) * u, (0.008 + R2() * 0.005) * u, R2(), 7), '#2a140c', 1, 0.0015, true); D.seg([p[0] - 0.008 * u, p[1]], [p[0] + 0.006 * u, p[1] + 0.002 * u], R2() > 0.4 ? '#ff8a2c' : '#ffd060', 0.004, 0.9); }
    for (let k = 0; k < 10; k++) D.dot([c[0] + (R2() - 0.5) * R * u * 1.5, c[1] + (R2() - 0.5) * R * u * t], 0.003, '#b8b0a8', 0, 0.6); }
  else { D.fill(inner, '#2a2826', 1); const heap = [q(-0.07, 0.05), q(-0.03, 0.075), q(0.02, 0.08), q(0.07, 0.06), q(0.05, 0.045), q(-0.05, 0.045)]; D.fill(heap, '#3a3836', 1, 0.0015);
    for (let k = 0; k < 60; k++) D.dot(q(-0.07 + R2() * 0.14, 0.045 + R2() * 0.032), 0.0014, R2() > 0.6 ? '#8a8880' : '#0a0a0a', 0, 0.9); }
  for (let k = 0; k < 6; k++) { const a = Math.PI * (0.1 + k * 0.15), p = [c[0] + Math.cos(a) * R * u, c[1] + Math.sin(a) * R * u * t]; D.dot(p, 0.008, '#8a4a1e', 0, 0.5); }
  D.line(rim.slice(28, 40), '#a8a8a8', 0.004, 0.6);
  return A0([0, 0.08], [[-0.11, 0.05], [-0.06, 0.05 + 0.08 * t], [0, 0.05 + 0.1 * t], [0.06, 0.05 + 0.08 * t], [0.11, 0.05]], [[-0.1, 0.02], [0.1, 0.02]], [[0, 0.0]], [0.05, 0.03, 0.016, 0.01], '#7a7a7c', { fireW: 0.7, fireH: 0.7, hot: coals }); };
def('flashpan', { size: 0.26, Yc: 0.06, look: 0.35, set: rot([-8, 6]), draw: pan(false) });
{ const cp = TYPES.coalpan; def('coalpan', Object.assign({}, cp || {}, { size: 0.26, Yc: 0.06, look: 0.35, set: rot([6, -8]), draw: pan(true) })); }

// ---- BEETLE (Death Watch): a deathwatch beetle on the end of an old oak beam: the beam's end grain and its worm holes with
// frass spilling from them; the beetle big enough to see: its hooded thorax, the wing cases mottled with gold hairs, the legs
def('beetle', { size: 0.32, Yc: 0.1, look: 0.15, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const D = mk(f, u), oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }), R = RNG(v + 41);
  SO.slab(f, [q(-0.2, 0.1), q(0.12, 0.1), q(0.12, 0.0), q(-0.2, 0.0)], [f1(0.06 * u), f1(-0.035 * u)], oak, { frontLum: 0.7 });
  const e = q(0.12, 0.05); for (let k = 1; k < 6; k++) D.ell([e[0] + 0.03 * u, e[1] - 0.017 * u], 0.03 * k / 6, 0.05 * k / 6 * 0.6, 'none', 0.001);
  for (let k = 0; k < 4; k++) D.line([q(-0.19, 0.015 + k * 0.025), q(0.0, 0.02 + k * 0.025), q(0.11, 0.015 + k * 0.025)], '#2a1a0e', 0.0016, 0.45);
  for (let k = 0; k < 18; k++) { const p = q(-0.18 + R() * 0.28, 0.01 + R() * 0.08); D.dot(p, 0.0028, '#0a0604'); }
  for (let k = 0; k < 20; k++) D.dot(q(-0.05 + R() * 0.1, -0.003 + R() * 0.004), 0.0015, '#c8a878', 0, 0.9);
  const c = q(-0.03, 0.135);
  for (const sx of [-1, 1]) for (const dy of [-0.012, 0.0, 0.012]) f.raw(`<path d="M${f1(c[0])} ${f1(c[1] + dy * u)} l${D.W(sx * 0.03)} ${D.W(-0.004)} l${D.W(sx * 0.01)} ${D.W(0.014)}" stroke="${INK}" stroke-width="${D.W(0.003)}" fill="none"/>`);
  const el = ellP([c[0] + 0.012 * u, c[1]], 0.03 * u, 0.02 * u, 0, 20); f.raw(`<path d="${SO.sm(el)}" fill="${D.grad([[0, '#8a6a3a'], [0.5, '#5a3e20'], [1, '#2a1a0a']])}" stroke="${INK}" stroke-width="${D.W(0.002)}"/>`);
  D.seg([c[0] - 0.016 * u, c[1]], [c[0] + 0.04 * u, c[1]], INK, 0.0015); for (let k = 0; k < 14; k++) D.dot([c[0] + (R() - 0.3) * 0.05 * u, c[1] + (R() - 0.5) * 0.03 * u], 0.0016, '#d8b868', 0, 0.8);
  D.ell([c[0] - 0.026 * u, c[1]], 0.014, 0.015, '#4a3018', 0.002); D.ell([c[0] - 0.042 * u, c[1]], 0.006, 0.007, '#3a2410', 0.0015);
  for (const sx of [-1, 1]) D.line([[c[0] - 0.045 * u, c[1] + sx * 0.003 * u], [c[0] - 0.058 * u, c[1] + sx * 0.012 * u], [c[0] - 0.062 * u, c[1] + sx * 0.02 * u]], INK, 0.0018);
  return A0([-0.03, 0.16], edgeLine(-0.2, 0.12, 0.1), [[-0.2, 0.0], [0.12, 0.0]], [[0, 0.0]], [-0.12, 0.05, 0.02, 0.02], '#a8845a', { fireW: 0.5, fireH: 0.5 }); } });

// ---- SALT: a standing salt of silver-gilt: the bowl on its knopped stem and spreading foot, gadrooned and engraved, heaped
// with white salt; a little spoon resting in the salt, grains spilt round the foot
def('salt', { size: 0.26, Yc: 0.11, look: 0.3, set: rot([-4, 4]), draw({ f, u, q, C, v }) {
  const D = mk(f, u), g = SO.mat(['#b08a30', '#9a9c98'][v % 2], 'metal', { lit: ['#ffe8a0', '#f0f0ea'][v % 2] }), t = 0.32;
  const prof = [[0.07, 0.2], [0.072, 0.19], [0.06, 0.16], [0.03, 0.14], [0.014, 0.13], [0.02, 0.11], [0.012, 0.09], [0.014, 0.04], [0.04, 0.02], [0.07, 0.008], [0.072, 0.0]];
  const b = turned(f, q, u, prof, g, { t, top: 'open', lip: D.W(0.004), inside: '#f4f0e8', fill: { d: D.W(0.004), k: 0.95, col: '#f8f6f0' } });
  for (let k = -6; k <= 6; k++) { const a = b.at(k / 7, 0.185, 0.0008), e = b.at(k / 7 * 0.8, 0.15, 0.0008); D.seg(a, e, mix(g.base, '#1a0e04', 0.45), 0.003, 0.7); D.seg([a[0] + 0.003 * u, a[1]], [e[0] + 0.003 * u, e[1]], g.lit, 0.0015, 0.6); }
  for (let k = -5; k <= 5; k++) { const a = b.at(k / 6, 0.025, 0.0008); D.ell(a, 0.004, 0.006, mix(g.base, '#1a0e04', 0.4), 0, 0.6); }
  D.line(b.ring(0.11, 0.003, 9), g.lit, 0.004, 0.7);
  const heap = [q(-0.066, 0.2), q(-0.04, 0.225), q(0.0, 0.235), q(0.04, 0.226), q(0.066, 0.2)]; D.fill(heap, '#fbf9f4', 1, 0.0025);
  for (let k = 0; k < 40; k++) { const R = C.r; D.dot(q(-0.055 + R() * 0.11, 0.2 + R() * 0.028), 0.0012, R() > 0.5 ? '#c8c4b8' : '#ffffff', 0, 0.8); }
  SO.tube(f, p => p, [q(0.01, 0.215), q(0.1, 0.27)], D.W(0.005), g, { straight: true }); D.ell(q(0.005, 0.213), 0.012, 0.006, g.mid, 0.0018);
  for (let k = 0; k < 14; k++) D.dot(q(-0.1 + C.r() * 0.2, -0.004 + C.r() * 0.006), 0.0015, '#ffffff', 0, 0.9);
  return A0([0, 0.235], [[-0.07, 0.2], [-0.035, 0.222], [0, 0.235], [0.035, 0.222], [0.07, 0.2]], [[-0.07, 0.0], [0.07, 0.0]], [[0, 0.0]], [0.03, 0.17, 0.015, 0.012], '#f8f6f0'); } });

// ---- MORTAR: a bronze or stone mortar with its four lugs and a cast band of lettering, the pestle standing in it, the herbs
// half pounded in its mouth
def('mortar', { size: 0.26, Yc: 0.1, look: 0.35, set: rot([-4, 6]), draw({ f, u, q, v }) {
  const D = mk(f, u), m = [SO.MAT.bronze(), SO.mat('#8a867a', 'matte', { lit: '#d8d0c0' })][v % 2], t = 0.35;
  const prof = [[0.1, 0.16], [0.104, 0.15], [0.092, 0.12], [0.088, 0.06], [0.1, 0.025], [0.104, 0.0]];
  for (const sx of [-1, 1]) SO.slab(f, [q(sx * 0.09, 0.13), q(sx * 0.12, 0.125), q(sx * 0.12, 0.075), q(sx * 0.09, 0.08)], [f1(0.004 * u), f1(-0.004 * u)], m, { frontLum: sx < 0 ? 0.8 : 0.55 });
  const b = turned(f, q, u, prof, m, { t, top: 'open', lip: D.W(0.006), inside: mix(m.base, '#0a0604', 0.6), fill: { d: D.W(0.02), k: 0.85, col: ['#6a7a3a', '#8a6a3a'][v % 2] } });
  K4().surface(f, q, u, b, prof, v % 2 ? 'stone' : 'bronze', v, {});
  for (let k = 0; k < 12; k++) { const p = b.at(-0.85 + k * 0.155, 0.09, 0.001); D.seg([p[0], p[1] - 0.008 * u], [p[0] + 0.004 * u, p[1] + 0.008 * u], mix(m.base, '#0a0604', 0.5), 0.003, 0.7); D.seg([p[0] - 0.004 * u, p[1]], [p[0] + 0.006 * u, p[1]], mix(m.base, '#0a0604', 0.5), 0.0025, 0.6); }
  for (let k = 0; k < 10; k++) { const p = q(-0.06 + k * 0.012, 0.158 + (k % 2) * 0.004); D.ell(p, 0.008, 0.003, ['#5a7a2a', '#8aa84a'][k % 2], 0.001, 1, k * 37); }
  SO.tube(f, p => p, [q(0.02, 0.15), q(0.11, 0.33)], D.W(0.022), v % 2 ? SO.MAT.oak() : m, { straight: true });
  turned(f, q, u, [[0.014, 0.35], [0.02, 0.34], [0.014, 0.325]], v % 2 ? SO.MAT.oak() : m, { t: 0.6, top: 'flat', dx: 0.115 });
  return A0([0, 0.17], [[-0.1, 0.16], [-0.05, 0.19], [0, 0.195], [0.05, 0.19], [0.1, 0.16]], [[-0.1, 0.07], [0.1, 0.07]], [[0, 0.0]], [-0.04, 0.08, 0.02, 0.02], m.lit); } });

// ---- MEDICINE CHEST: an oak chest bound at its corners in iron: its lid with a raised panel, the lock plate and keyhole,
// the drop handles; the lid propped open a little on its stay showing the stoppered bottles in their row of cells
def('medchest', { size: 0.34, Yc: 0.15, look: 0.25, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const D = mk(f, u), oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), iron = IRON();
  SO.slab(f, [q(-0.15, 0.15), q(0.15, 0.15), q(0.15, 0.0), q(-0.15, 0.0)], [f1(0.035 * u), f1(-0.025 * u)], oak, { frontLum: 0.68 });
  // the bottles in their cells, seen inside the open box
  const cols = ['#5a7a4a', '#7a5a3a', '#4a5a7a', '#8a2a1a', '#c8a040'];
  for (let k = 0; k < 5; k++) { const x = -0.11 + k * 0.055 + 0.015, b = q(x, 0.15); f.raw(`<rect x="${f1(b[0] - 0.014 * u)}" y="${f1(b[1] - 0.06 * u)}" width="${D.W(0.028)}" height="${D.W(0.06)}" rx="${D.W(0.006)}" fill="${cols[k]}" opacity="0.85" stroke="${INK}" stroke-width="${D.W(0.002)}"/>`); D.fill([[b[0] - 0.006 * u, b[1] - 0.06 * u], [b[0] + 0.006 * u, b[1] - 0.06 * u], [b[0] + 0.005 * u, b[1] - 0.072 * u], [b[0] - 0.005 * u, b[1] - 0.072 * u]], '#a8885a', 1, 0.0015, true); D.seg([b[0] - 0.008 * u, b[1] - 0.05 * u], [b[0] - 0.008 * u, b[1] - 0.015 * u], '#ffffff', 0.002, 0.5); }
  // the lid, propped open: its underside showing, its raised panel, the stay
  const lid = [q(-0.15, 0.15), q(0.15, 0.15), q(0.17, 0.27), q(-0.13, 0.27)]; SO.slab(f, lid, [f1(0.0), f1(-0.012 * u)], oak, { frontLum: 0.55 });
  D.fill([q(-0.12, 0.17), q(0.12, 0.17), q(0.14, 0.25), q(-0.1, 0.25)], 'none', 1, 0.003, true); D.seg(q(0.12, 0.15), q(0.14, 0.22), iron.mid, 0.004);
  // the iron: corner straps, the lock plate and keyhole, the drop handles
  for (const [x, y] of [[-0.15, 0.15], [0.15, 0.15], [-0.15, 0.0], [0.15, 0.0]]) { const sx = x < 0 ? 1 : -1, sy = y > 0.1 ? -1 : 1; D.fill([q(x, y), q(x + sx * 0.04, y), q(x + sx * 0.04, y + sy * 0.012), q(x + sx * 0.012, y + sy * 0.012), q(x + sx * 0.012, y + sy * 0.04), q(x, y + sy * 0.04)], iron.mid, 1, 0.0025, true); D.dot(q(x + sx * 0.025, y + sy * 0.006), 0.0025, '#9a9a9a'); }
  SO.slab(f, [q(-0.025, 0.13), q(0.025, 0.13), q(0.025, 0.07), q(-0.025, 0.07)], [f1(0.003 * u), f1(-0.003 * u)], iron, { frontLum: 0.6 }); D.fill([q(0, 0.112), q(0.006, 0.104), q(0.003, 0.088), q(-0.003, 0.088), q(-0.006, 0.104)], '#0a0806', 1, 0, true);
  for (const x of [-0.1, 0.1]) { const a = q(x, 0.11); f.raw(`<path d="M${f1(a[0] - 0.02 * u)} ${f1(a[1])} q${D.W(0.02)} ${D.W(0.03)} ${D.W(0.04)} 0" stroke="${INK}" stroke-width="${D.W(0.008)}" fill="none"/><path d="M${f1(a[0] - 0.02 * u)} ${f1(a[1])} q${D.W(0.02)} ${D.W(0.03)} ${D.W(0.04)} 0" stroke="${iron.mid}" stroke-width="${D.W(0.005)}" fill="none"/>`); }
  for (let k = 0; k < 5; k++) D.line([q(-0.145, 0.02 + k * 0.028), q(0.0, 0.024 + k * 0.028), q(0.145, 0.02 + k * 0.028)], '#2a1a0e', 0.0015, 0.4);
  return A0([0, 0.27], [[-0.13, 0.27], [-0.05, 0.27], [0.02, 0.27], [0.1, 0.27], [0.17, 0.27]], [[-0.15, 0.0], [0.15, 0.0]], [[-0.1, 0.0], [0.1, 0.0]], [-0.07, 0.06, 0.025, 0.025], '#a8845a'); } });

// ---- BANDOLIER: a leather bandolier of the musket: the broad belt in a loop, hung with its wooden powder flasks (the
// apostles) each capped and corded, the bullet bag and the priming flask; brass buckle
def('bandolier', { size: 0.4, Yc: 0.18, look: 0.05, set: { rot: 0, hang: true }, draw({ f, u, q, v }) {
  const D = mk(f, u), lea = SO.mat('#5a3a24', 'matte', { lit: '#9a7a54' });
  const belt = [q(-0.18, 0.4), q(-0.16, 0.2), q(-0.08, 0.12), q(0.0, 0.1), q(0.08, 0.12), q(0.16, 0.2), q(0.18, 0.4)];
  f.raw(`<path d="${SO.sm(belt, false)}" stroke="${INK}" stroke-width="${D.W(0.034)}" fill="none"/><path d="${SO.sm(belt, false)}" stroke="${lea.mid}" stroke-width="${D.W(0.028)}" fill="none"/>`); f.stitches(belt.map(p => [p[0], p[1] - 0.008 * u]), '#d8c8a0', 1.1);
  SO.slab(f, [q(0.13, 0.25), q(0.18, 0.25), q(0.18, 0.21), q(0.13, 0.21)], [f1(0.003 * u), f1(-0.003 * u)], BRASS(), { frontLum: 0.85 });
  const fl = [[-0.12, 0.15], [-0.06, 0.115], [0.0, 0.105], [0.06, 0.115], [0.12, 0.15]], cols = ['#6a3a1a', '#3a4a2a', '#2a2a3a'];
  fl.forEach(([x, y], i) => { cordLine(f, [q(x, y), q(x, y - 0.06)], D.W(0.003), '#c8a060'); const b = turned(f, q, u, [[0.012, y - 0.06], [0.018, y - 0.07], [0.02, y - 0.12], [0.016, y - 0.135]], SO.mat(cols[(i + v) % 3], 'matte', { lit: '#c8985e' }), { t: 0.3, top: 'flat', dx: x }); turned(f, q, u, [[0.008, y - 0.05], [0.014, y - 0.055], [0.012, y - 0.062]], BRASS(), { t: 0.3, top: 'flat', dx: x }); D.line(b.ring(y - 0.08, 0.0005, 9).map(p => [p[0] + x * u, p[1]]), '#c8a040', 0.003, 0.9); });
  const bag = [q(0.0, 0.08), q(0.04, 0.07), q(0.05, 0.02), q(0.03, -0.01), q(-0.03, -0.01), q(-0.05, 0.02), q(-0.04, 0.07)];
  return A0([0, 0.4], [[-0.18, 0.4], [-0.16, 0.2], [0, 0.1], [0.16, 0.2], [0.18, 0.4]], [[-0.14, 0.05], [0.14, 0.05]], fl.map(([x, y]) => [x, y - 0.14]), [0.06, 0.07, 0.012, 0.02], '#c8985e', { fireW: 0.3, fireH: 0.3 }); } });

// ---- FUR MANTLE (pelt): a mantle of wolf fur folded over itself: the long guard hairs in locks along every edge, the
// lining of red wool showing where it turns back, the bronze clasp and its chain
def('pelt', { size: 0.44, Yc: 0.17, look: 0.1, set: rot([-6, 8]), draw({ f, u, q, v }) {
  const D = mk(f, u), fur = ['#6a5038', '#8a8478', '#3a2e24'][v % 3], R = RNG(v + 51);
  const out = [q(-0.2, 0.04), q(-0.12, 0.0), q(0.0, 0.02), q(0.12, 0.0), q(0.2, 0.04), q(0.18, 0.18), q(0.1, 0.28), q(0.0, 0.3), q(-0.1, 0.28), q(-0.18, 0.18)];
  solid(f, D, out, fur, 3); let g = '';
  for (let k = 0; k < 220; k++) { const p = q(-0.2 + R() * 0.4, R() * 0.3), a = -1.2 + R() * 0.6; g += `<path d="M${f1(p[0])} ${f1(p[1])} q${D.W(Math.cos(a) * 0.01)} ${D.W(Math.sin(a) * 0.02)} ${D.W(Math.cos(a) * 0.004)} ${D.W(0.03)}" stroke="${R() > 0.6 ? mix(fur, '#fffaf0', 0.35) : mix(fur, '#0a0604', 0.4)}" stroke-width="${D.W(0.0018)}" fill="none" opacity="0.7"/>`; }
  f.raw(`<g ${SO.clipTo(f, SO.sm(out))}>${g}</g>`);
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; for (let k = 0; k < 5; k++) { const p = lerp(a, b, k / 5), n = [p[0] - q(0, 0.15)[0], p[1] - q(0, 0.15)[1]], L = Math.hypot(...n) || 1; D.line([p, [p[0] + n[0] / L * 0.012 * u, p[1] + n[1] / L * 0.012 * u], [p[0] + n[0] / L * 0.018 * u + 0.004 * u, p[1] + n[1] / L * 0.018 * u + 0.006 * u]], fur, 0.004, 1); } }
  const fold = [q(-0.18, 0.18), q(-0.1, 0.22), q(0.0, 0.2), q(0.1, 0.22), q(0.18, 0.18), q(0.12, 0.15), q(0.0, 0.16), q(-0.12, 0.15)];
  solid(f, D, fold, ['#7a1a12', '#5a4a2a', '#2a3a5a'][v % 3], 2.4); for (let k = 0; k < 6; k++) D.line([q(-0.15 + k * 0.06, 0.165), q(-0.14 + k * 0.06, 0.205)], '#1a0a06', 0.002, 0.35);
  for (const sx of [-1, 1]) { D.dot(q(sx * 0.05, 0.24), 0.016, '#b08a40', 0.003); D.dot(q(sx * 0.05, 0.24), 0.008, '#6a4a10', 0); D.dot([q(sx * 0.05, 0.24)[0] - 0.004 * u, q(sx * 0.05, 0.24)[1] - 0.004 * u], 0.003, '#fff0b0'); }
  chainF(f, q(-0.05, 0.24), q(0.05, 0.24), 5, D.W(0.006), BRASS());
  return A0([0, 0.3], [[-0.18, 0.18], [-0.1, 0.28], [0, 0.3], [0.1, 0.28], [0.18, 0.18]], [[-0.2, 0.04], [0.2, 0.04]], [[0, 0.02]], [0.08, 0.1, 0.025, 0.025], mix(fur, '#fff', 0.3)); } });

// ---- SPIGOT: the tap's body is now a turned brass barrel with its mouldings, not a block
{ const base = TYPES.spigot; def('spigot', Object.assign({}, base, { draw(o) { const A = base.draw(o), { f, u, q } = o, D = mk(f, u), br = BRASS();
  const b = turned(f, q, u, [[0.032, 0.2], [0.038, 0.195], [0.034, 0.185], [0.04, 0.16], [0.034, 0.135], [0.038, 0.125], [0.032, 0.12]], br, { t: 0.4, top: 'flat' });
  for (const y of [0.19, 0.13]) D.line(b.ring(y, 0.0008, 11), '#3a2810', 0.002, 0.7); D.line([q(-0.025, 0.185), q(-0.028, 0.135)], '#ffffff', 0.004, 0.5);
  SO.tube(f, p => p, [q(0.01, 0.2), q(0.01, 0.26)], D.W(0.012), br, { straight: true });
  return A; } })); }

// ---- TOURNIQUET: a field tourniquet: a band of linen webbing in a loop, its weave and a brown bloodstain, the brass buckle
// with its tongue, the windlass stick of turned ash through the twist, the tag of linen tied to it
def('tourniquet', { size: 0.36, Yc: 0.14, look: 0.3, set: rot([-8, 10]), draw({ f, u, q, v }) {
  const D = mk(f, u), lin = '#d8ccaa', c = q(0, 0.12), t = 0.45, R = 0.12;
  const band = (a0, a1, w) => { const A = [], B = []; for (let i = 0; i <= 30; i++) { const a = a0 + (a1 - a0) * i / 30; A.push([c[0] + Math.cos(a) * (R + w) * u, c[1] + Math.sin(a) * (R + w) * u * t]); B.push([c[0] + Math.cos(a) * (R - w) * u, c[1] + Math.sin(a) * (R - w) * u * t]); } return [...A, ...B.reverse()]; };
  const back = band(Math.PI, Math.PI * 2, 0.016); solid(f, D, back, mix(lin, '#5a4a30', 0.25), 2.4);
  const front = band(0, Math.PI, 0.018); solid(f, D, front, lin, 2.6);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI, p0 = [c[0] + Math.cos(a) * (R - 0.016) * u, c[1] + Math.sin(a) * (R - 0.016) * u * t], p1 = [c[0] + Math.cos(a) * (R + 0.016) * u, c[1] + Math.sin(a) * (R + 0.016) * u * t]; D.seg(p0, p1, '#a89a78', 0.0012, 0.6); }
  D.ell([c[0] + 0.02 * u, c[1] + R * u * t], 0.03, 0.012, '#7a3a1a', 0, 0.45);
  { const p = [c[0] - R * u * 0.8, c[1] + R * u * t * 0.6]; SO.slab(f, [[p[0] - 0.022 * u, p[1] - 0.02 * u], [p[0] + 0.022 * u, p[1] - 0.02 * u], [p[0] + 0.022 * u, p[1] + 0.02 * u], [p[0] - 0.022 * u, p[1] + 0.02 * u]], [f1(0.003 * u), f1(-0.003 * u)], BRASS(), { frontLum: 0.85 }); D.fill([[p[0] - 0.012 * u, p[1] - 0.011 * u], [p[0] + 0.012 * u, p[1] - 0.011 * u], [p[0] + 0.012 * u, p[1] + 0.011 * u], [p[0] - 0.012 * u, p[1] + 0.011 * u]], lin, 1, 0.0015, true); D.seg([p[0], p[1] - 0.02 * u], [p[0] + 0.004 * u, p[1] + 0.01 * u], '#8a6a20', 0.003); }
  { const p = [c[0] + R * u * 0.55, c[1] + R * u * t * 0.85]; for (let k = 0; k < 3; k++) D.line([[p[0] - 0.01 * u + k * 0.008 * u, p[1] - 0.015 * u], [p[0] + k * 0.008 * u, p[1]], [p[0] - 0.008 * u + k * 0.008 * u, p[1] + 0.016 * u]], '#8a7a5a', 0.003, 0.8);
    SO.tube(f, z => z, [[p[0] - 0.07 * u, p[1] + 0.02 * u], [p[0] + 0.08 * u, p[1] - 0.02 * u]], D.W(0.014), SO.mat('#b8a078', 'matte', { lit: '#e8d8b0' }), { straight: true });
    cordLine(f, [[p[0] + 0.07 * u, p[1] - 0.018 * u], [p[0] + 0.09 * u, p[1] + 0.02 * u]], D.W(0.003), '#8a7a5a'); D.fill([[p[0] + 0.08 * u, p[1] + 0.02 * u], [p[0] + 0.11 * u, p[1] + 0.025 * u], [p[0] + 0.105 * u, p[1] + 0.06 * u], [p[0] + 0.075 * u, p[1] + 0.055 * u]], '#e8dcc0', 1, 0.002, true); D.seg([p[0] + 0.082 * u, p[1] + 0.035 * u], [p[0] + 0.1 * u, p[1] + 0.038 * u], '#5a2a1a', 0.002); }
  return A0([0, 0.18], [[-0.12, 0.12], [-0.06, 0.165], [0, 0.174], [0.06, 0.165], [0.12, 0.12]], [[-0.1, 0.08], [0.1, 0.08]], [[0, 0.066]], [0.05, 0.12, 0.012, 0.012], '#f4ecd8'); } });

// ---- RAZOR / FLEAM / LANCET: the barber-surgeon's folding blades: scales of horn or tortoiseshell pinned with brass, a
// steel blade with its ground edge, its tang worked with file marks and the maker's stamp; the fleam's several blades fanned
const fold = kind => ({ f, u, q, v }) => { const D = mk(f, u), scale = [SO.mat('#4a3a2a', 'metal', { lit: '#b8a080' }), SO.mat('#6a3a1a', 'metal', { lit: '#d89a58' })][v % 2], st = SO.mat('#8a8e94', 'metal', { lit: '#f0f4f8' });
  const sc = [q(-0.022, 0.0), q(0.022, 0.0), q(0.026, 0.12), q(0.02, 0.18), q(-0.016, 0.18), q(-0.022, 0.12)]; solid(f, D, sc, scale.mid, 2.6);
  for (let k = 0; k < 6; k++) D.ell(q(-0.008 + (k % 2) * 0.014, 0.03 + k * 0.024), 0.008, 0.005, mix(scale.mid, '#fff0c0', 0.4), 0, 0.35, 30);
  for (const y of [0.015, 0.165]) { D.dot(q(0.002, y), 0.005, BRASS().mid, 0.0015); D.dot(q(0.0, y + 0.002), 0.0015, '#fff0b0'); }
  const blades = kind === 'fleam' ? [[0.15, 0.4], [0.17, 0.0], [0.15, -0.4]] : [[0.2, kind === 'razor' ? 0.25 : -0.05]];
  for (const [len, a] of blades) { const o = q(0.0, 0.17), P = (s2, w) => [o[0] + Math.sin(a) * s2 * u + Math.cos(a) * w * u, o[1] - Math.cos(a) * s2 * u + Math.sin(a) * w * u];
    const bl = kind === 'razor' ? [P(0, -0.01), P(0.03, -0.012), P(len, -0.014), P(len + 0.01, 0.004), P(len, 0.022), P(0.03, 0.018), P(0, 0.01)]
      : kind === 'fleam' ? [P(0, -0.006), P(len * 0.6, -0.006), P(len * 0.7, -0.03), P(len * 0.85, -0.03), P(len * 0.9, -0.006), P(len, -0.004), P(len, 0.006), P(0, 0.006)]
      : [P(0, -0.008), P(len * 0.7, -0.01), P(len, 0), P(len * 0.7, 0.01), P(0, 0.008)];
    f.raw(`<path d="${SO.pd(bl)}" fill="${D.grad([[0, st.lit], [0.5, st.mid], [1, mix(st.base, '#1a1a1e', 0.4)]])}" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`);
    D.seg(P(0.03, kind === 'razor' ? -0.01 : -0.004), P(len * 0.95, kind === 'razor' ? -0.012 : -0.003), '#ffffff', 0.002, 0.85);
    for (let k = 0; k < 4; k++) D.seg(P(0.006 + k * 0.004, -0.006), P(0.006 + k * 0.004, 0.006), '#3a3a40', 0.001, 0.8);
    D.ell(P(0.05, 0.004), 0.006, 0.003, '#4a4a50', 0, 0.6, 0); }
  return A0(kind === 'razor' ? [0.05, 0.35] : [0.0, 0.33], [[-0.02, 0.18], [0, 0.18], [0.02, 0.18]], [[-0.022, 0.0], [0.022, 0.0]], [[0.0, 0.0]], [0.0, 0.08, 0.008, 0.02], '#f0f4f8', { fireW: 0.3, fireH: 0.4 }); };
def('razor', { size: 0.34, Yc: 0.15, look: 0, set: rot([20, -16]), draw: fold('razor') });
def('fleam', { size: 0.32, Yc: 0.14, look: 0, set: rot([-24, 18]), draw: fold('fleam') });
def('lancet', { size: 0.34, Yc: 0.15, look: 0, set: rot([-30, 36]), draw: fold('lancet') });
