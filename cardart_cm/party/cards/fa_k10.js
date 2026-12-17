// The four cards whose kind is 'hand-made' (one object each, drawn here by id), 2026-12-07
'use strict';
const { def, turned, hoop, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, chainF } = require('./fa_core');
const A0 = (top, edge, under, drip, hole, cut, o = {}) => Object.assign({ top, strike: top, edge, under, drip, hole, cut }, o);
const mk = (f, u) => { const W = m => f1(m * u); return { W,
  line: (pts, col, w, op = 1) => f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${W(w)}" stroke-linecap="round" opacity="${op}"/>`),
  fill: (pts, col, op = 1, ink = 0, sharp = false) => f.raw(`<path d="${sharp ? SO.pd(pts) : SO.sm(pts)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}" stroke-linejoin="round"` : ''}/>`),
  dot: (c, r, col, ink = 0, op = 1) => f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${W(r)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}"` : ''}/>`),
  grad: (stops, radial = false) => { const id = `fk10g${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`; f.defs.push(radial ? `<radialGradient id="${id}" cx="0.4" cy="0.35" r="0.75">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>` : `<linearGradient id="${id}" x1="0.15" y1="0" x2="0.85" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${id})`; } }; };

def('hand-made', { size: 0.34, Yc: 0.15, look: 0.1, set: (v, id) => id === 'el_strike_the_ring' || id === 'or_stolen_hour' ? { rot: 0, hang: id === 'el_strike_the_ring' } : { rot: [-8, 10][v % 2] }, draw({ f, u, q, v, id, C }) {
  const D = mk(f, u);
  if (id === 'al_plague_flask') { // a stoneware flask sealed with pitch over its cork, a red cross daubed on it (a house of plague), a cord round its neck, ooze crusted down its side
    const st = SO.mat('#7a6a4e', 'metal', { lit: '#d8c8a0' }), prof = [[0.022, 0.28], [0.026, 0.27], [0.024, 0.24], [0.07, 0.2], [0.095, 0.13], [0.09, 0.05], [0.07, 0.01], [0.06, 0.0]];
    const b = turned(f, q, u, prof, st, { t: 0.28, top: 'flat' }); require('./fa_k4').surface(f, q, u, b, prof, 'stoneware', v, {});
    turned(f, q, u, [[0.026, 0.3], [0.032, 0.29], [0.03, 0.275]], SO.mat('#1a1410', 'metal', { lit: '#5a4a3a' }), { t: 0.28, top: 'flat' });
    const c = b.at(0.05, 0.12, 0.001); f.raw(`<path d="M${f1(c[0] - 0.035 * u)} ${f1(c[1])} L${f1(c[0] + 0.035 * u)} ${f1(c[1])} M${f1(c[0])} ${f1(c[1] - 0.04 * u)} L${f1(c[0])} ${f1(c[1] + 0.04 * u)}" stroke="#8a1a12" stroke-width="${D.W(0.012)}" stroke-linecap="round" opacity="0.9"/>`);
    cordLine(f, [q(-0.03, 0.245), q(0.0, 0.24), q(0.03, 0.245)], D.W(0.004), '#8a6a3a'); cordLine(f, [q(0.03, 0.245), q(0.06, 0.22), q(0.07, 0.18)], D.W(0.003), '#8a6a3a');
    for (const x of [-0.6, -0.3]) { const a = b.at(x, 0.2, 0.002), e = b.at(x - 0.05, 0.08, 0.002); D.fill([[a[0] - 0.006 * u, a[1]], [a[0] + 0.006 * u, a[1]], [e[0] + 0.008 * u, e[1]], [e[0], e[1] + 0.012 * u], [e[0] - 0.008 * u, e[1]]], '#6a7a2a', 0.85, 0.0015); }
    return A0([0, 0.3], [[-0.026, 0.27], [0, 0.275], [0.026, 0.27]], [[-0.09, 0.1], [0.09, 0.1]], [[-0.05, 0.06], [0, 0.0]], [0.03, 0.12, 0.02, 0.02], '#d8c8a0'); }
  if (id === 'el_strike_the_ring') { // a bronze ring bell hung on its cord: a heavy cast ring, its face cut with the six courses' marks, the striker of horn on its own cord
    const br = SO.MAT.bronze(), c = q(0, 0.16), R = 0.12; cordLine(f, [q(0, 0.28), q(0, 0.6)], D.W(0.005), '#8a6a3a');
    const outer = ellP(c, R * u, R * u, 0, 60), inner = ellP(c, R * 0.55 * u, R * 0.55 * u, 0, 50);
    f.raw(`<path d="${SO.sm(outer)} ${SO.sm(inner.slice().reverse())}" fill="${D.grad([[0, br.lit], [0.45, br.mid], [1, mix(br.base, '#1a0e04', 0.55)]])}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
    const cols = ['#c8541a', '#9ac8e4', '#e8d060', '#3a6a9a', '#7a8a2a', '#5a2a8a'];
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k / 6 * Math.PI * 2, p = [c[0] + Math.cos(a) * R * 0.78 * u, c[1] + Math.sin(a) * R * 0.78 * u]; D.dot(p, 0.013, mix(br.base, '#1a0e04', 0.4), 0.002); D.dot(p, 0.008, cols[k], 0); }
    D.line(outer.slice(36, 50), '#fff4c8', 0.004, 0.7); D.line(inner.slice(8, 20), mix(br.base, '#1a0e04', 0.5), 0.004, 0.7);
    D.fill(ellP(q(0, 0.28), 0.012 * u, 0.012 * u, 0, 12), br.mid, 1, 0.003);
    cordLine(f, [q(0.06, 0.28), q(0.15, 0.2), q(0.16, 0.08)], D.W(0.003), '#8a6a3a'); SO.tube(f, p => p, [q(0.16, 0.08), q(0.16, -0.02)], D.W(0.012), SO.mat('#7a6a4a', 'metal', { lit: '#d8c8a0' }), { straight: true }); D.dot(q(0.16, -0.025), 0.016, '#6a5a3a', 0.003);
    return A0([0, 0.28], [[-0.12, 0.16], [-0.085, 0.245], [0, 0.28], [0.085, 0.245], [0.12, 0.16]], [[-0.1, 0.08], [0.1, 0.08]], [[0, 0.04]], [0.06, 0.1, 0.015, 0.015], '#e2c28a'); }
  if (id === 'or_stolen_hour') { // a pocket watch, its crystal cracked, its hour hand gone: the hand lies beside it on its chain
    const br = SO.mat('#a8842e', 'metal', { lit: '#ffe8a0' }), c = q(0, 0.13), R = 0.1;
    chainF(f, q(0, 0.24), q(0.18, 0.04), 12, D.W(0.008), br);
    D.fill(ellP(c, R * u, R * u, 0, 50), D.grad([[0, br.lit], [0.5, br.mid], [1, mix(br.base, '#1a0e04', 0.5)]]), 1, 0.004); D.fill(ellP(c, R * 0.86 * u, R * 0.86 * u, 0, 50), '#f4ecd8', 1, 0.002);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, p0 = [c[0] + Math.cos(a) * R * 0.72 * u, c[1] + Math.sin(a) * R * 0.72 * u], p1 = [c[0] + Math.cos(a) * R * 0.82 * u, c[1] + Math.sin(a) * R * 0.82 * u]; f.raw(`<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${D.W(k % 3 ? 0.003 : 0.006)}"/>`); }
    f.raw(`<path d="M${f1(c[0])} ${f1(c[1])} L${f1(c[0] + 0.06 * u)} ${f1(c[1] - 0.045 * u)}" stroke="${INK}" stroke-width="${D.W(0.004)}" stroke-linecap="round"/>`); D.dot(c, 0.006, br.mid, 0.0015);
    D.line([[c[0] - 0.06 * u, c[1] - 0.05 * u], [c[0] - 0.01 * u, c[1] + 0.01 * u], [c[0] + 0.03 * u, c[1] - 0.02 * u], [c[0] + 0.07 * u, c[1] + 0.04 * u]], '#ffffff', 0.002, 0.8);
    turned(f, q, u, [[0.012, 0.25], [0.016, 0.24], [0.012, 0.228]], br, { t: 0.5, top: 'flat' });
    const hp = q(0.12, 0.02); f.raw(`<path d="M${f1(hp[0] - 0.05 * u)} ${f1(hp[1])} L${f1(hp[0] + 0.03 * u)} ${f1(hp[1] - 0.008 * u)} L${f1(hp[0] + 0.045 * u)} ${f1(hp[1] - 0.004 * u)} L${f1(hp[0] + 0.03 * u)} ${f1(hp[1] + 0.004 * u)} Z" fill="#1a1a2a" stroke="${INK}" stroke-width="${D.W(0.0015)}"/>`);
    return A0([0, 0.25], [[-0.1, 0.13], [-0.07, 0.2], [0, 0.23], [0.07, 0.2], [0.1, 0.13]], [[-0.08, 0.06], [0.08, 0.06]], [[0, 0.03]], [0.04, 0.11, 0.015, 0.015], '#ffe8a0'); }
  // silver_lie: a clipped silver coin, its edge cut to show the copper core (a false coin), a second whole one beside it, the shears' clippings
  const ag = SO.mat('#9a9c98', 'metal', { lit: '#f0f0ea' });
  for (const [x, y, rr, cut] of [[0.07, 0.04, 0.06, false], [-0.04, 0.08, 0.085, true]]) { const c = q(x, y), pts = ellP(c, rr * u, rr * u * 0.95, 0, 40);
    const body = cut ? pts.filter((p, i) => !(i > 4 && i < 12)).concat([]) : pts; D.fill(body, D.grad([[0, ag.lit], [0.5, ag.mid], [1, mix(ag.base, '#1a1a1e', 0.5)]]), 1, 0.003);
    if (cut) { D.fill([pts[4], pts[12], lerp(pts[4], pts[12], 0.5)], '#b8683a', 1, 0.0015, true); D.line([pts[4], pts[12]], '#e8a070', 0.004, 0.9); }
    D.fill(ellP(c, rr * 0.75 * u, rr * 0.72 * u, 0, 30), 'none', 1, 0.0015); f.raw(`<path d="M${f1(c[0] - rr * 0.4 * u)} ${f1(c[1])} L${f1(c[0] + rr * 0.4 * u)} ${f1(c[1])} M${f1(c[0])} ${f1(c[1] - rr * 0.4 * u)} L${f1(c[0])} ${f1(c[1] + rr * 0.4 * u)}" stroke="${mix(ag.base, '#1a1a1e', 0.5)}" stroke-width="${D.W(0.004)}"/>`);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; D.dot([c[0] + Math.cos(a) * rr * 0.62 * u, c[1] + Math.sin(a) * rr * 0.6 * u], 0.0025, mix(ag.base, '#1a1a1e', 0.4)); } }
  for (const [x, y] of [[-0.14, 0.0], [-0.11, -0.01], [-0.16, 0.012]]) D.fill([q(x, y), q(x + 0.015, y + 0.004), q(x + 0.008, y - 0.006)], '#d8dad8', 1, 0.0015, true);
  return A0([-0.04, 0.17], [[-0.125, 0.08], [-0.08, 0.15], [-0.04, 0.165], [0.0, 0.15], [0.07, 0.1]], [[-0.1, 0.0], [0.12, 0.0]], [[0, 0.0]], [-0.04, 0.08, 0.02, 0.02], '#f0f0ea'); } });
