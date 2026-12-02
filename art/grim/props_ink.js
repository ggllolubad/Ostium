// Shaded props for the shop panels and signs (2026-12-02, Cole: "lots of flat, detail-less shapes"). Every prop is
// built with the engraver's shape (gr.js Art.shape: cel wash, hatching on the shadow side, mottle and grime, a heavier
// ink line on the dark side) instead of flat fills, and sits on its own contact shadow so it is grounded.
// Each draw function takes the Art `a`, the prop's foot (cx, cy: centre of where it touches the surface), a scale s
// (1 = the size noted) and a random source R.
'use strict';
const { INK, blob, smooth } = require('../gr');
const f = n => +(+n).toFixed(1);
const { mix, dark, light } = require('./kit');

const shadow = (a, cx, cy, rx, ry, op = 0.4) => a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#0a0604" opacity="${op}"/>`);
const P = (pts) => 'M' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';

// a round cob loaf, about 90 x 64: domed, its crust darker on the crown, three score cuts opened pale, flour in the
// cuts and on the shoulders, a crack along the side where it burst in the oven, the paler underside showing at the foot
function loaf(a, cx, cy, s, R, o = {}) {
  const w = 46 * s, h = 34 * s, crust = o.crust || '#8a5428';
  shadow(a, cx + 4 * s, cy + 2 * s, w * 1.05, h * 0.2, 0.45);
  const d = `M${f(cx - w)} ${f(cy - h * 0.08)} C${f(cx - w * 1.06)} ${f(cy - h * 0.72)} ${f(cx - w * 0.55)} ${f(cy - h * 1.06)} ${f(cx + w * 0.04)} ${f(cy - h)} C${f(cx + w * 0.62)} ${f(cy - h * 1.02)} ${f(cx + w * 1.06)} ${f(cy - h * 0.62)} ${f(cx + w)} ${f(cy - h * 0.08)} Q${f(cx + w * 0.6)} ${f(cy + h * 0.1)} ${f(cx)} ${f(cy + h * 0.08)} Q${f(cx - w * 0.6)} ${f(cy + h * 0.1)} ${f(cx - w)} ${f(cy - h * 0.08)} Z`;
  a.shape({ d, fill: crust, depth: h * 0.55, hatch: 30, gap: 2.6, mottle: 0.6, grime: 0.25, wash: 0.42, hlCol: '#ffd8a0', hlOp: 0.22, ink: 1.6 * s + 0.4,
    spec: [`M${f(cx - w * 0.62)} ${f(cy - h * 0.62)} Q${f(cx - w * 0.3)} ${f(cy - h * 0.92)} ${f(cx + w * 0.1)} ${f(cy - h * 0.94)}`], specOp: 0.3, specW: 2.2 * s,
    decals: `<path d="M${f(cx - w * 0.9)} ${f(cy - h * 0.12)} Q${f(cx)} ${f(cy - h * 0.02)} ${f(cx + w * 0.9)} ${f(cy - h * 0.12)} L${f(cx + w)} ${f(cy)} L${f(cx - w)} ${f(cy)} Z" fill="#c8945a" opacity="0.7"/>` });
  // the crown burnt darker
  a.raw(`<path d="M${f(cx - w * 0.5)} ${f(cy - h * 0.86)} Q${f(cx)} ${f(cy - h * 1.06)} ${f(cx + w * 0.55)} ${f(cy - h * 0.84)} Q${f(cx)} ${f(cy - h * 0.7)} ${f(cx - w * 0.5)} ${f(cy - h * 0.86)} Z" fill="#3a1e0c" opacity="0.35"/>`);
  // score cuts: lens-shaped openings with pale crumb, their lips catching the light
  for (const [u, v, len, ang] of [[-0.42, 0.62, 0.5, -0.5], [0.02, 0.76, 0.56, -0.45], [0.44, 0.58, 0.46, -0.4]]) {
    const x = cx + u * w, y = cy - v * h, L = len * w, dx = Math.cos(ang) * L / 2, dy = Math.sin(ang) * L / 2, nx = -dy / L * 2 * h * 0.12, ny = dx / L * 2 * h * 0.12;
    a.raw(`<path d="M${f(x - dx)} ${f(y - dy)} Q${f(x + nx)} ${f(y + ny)} ${f(x + dx)} ${f(y + dy)} Q${f(x - nx * 0.4)} ${f(y - ny * 0.4)} ${f(x - dx)} ${f(y - dy)} Z" fill="#e8c88a" stroke="${INK}" stroke-width="${f(1.1 * s + 0.3)}"/>` +
      `<path d="M${f(x - dx * 0.8)} ${f(y - dy * 0.8 - 1)} Q${f(x - nx * 0.5)} ${f(y - ny * 0.5 - 1)} ${f(x + dx * 0.8)} ${f(y + dy * 0.8 - 1)}" stroke="#fff0c8" stroke-width="${f(1.2 * s)}" fill="none" opacity="0.7"/>`);
  }
  // flour, and the burst seam low on the side
  let fl = ''; for (let k = 0; k < 22; k++) { const u = (R() - 0.5) * 1.5, v = 0.5 + R() * 0.45; fl += `<circle cx="${f(cx + u * w)}" cy="${f(cy - v * h)}" r="${f((0.5 + R() * 1.2) * s)}" fill="#f4ead4" opacity="${f(0.35 + R() * 0.4)}"/>`; }
  a.raw(fl + `<path d="M${f(cx + w * 0.55)} ${f(cy - h * 0.3)} q${f(w * 0.15)} ${f(-h * 0.05)} ${f(w * 0.32)} ${f(h * 0.02)}" stroke="#e0b878" stroke-width="${f(2 * s)}" fill="none"/><path d="M${f(cx + w * 0.55)} ${f(cy - h * 0.3)} q${f(w * 0.15)} ${f(-h * 0.05)} ${f(w * 0.32)} ${f(h * 0.02)}" stroke="${INK}" stroke-width="${f(0.7 * s)}" fill="none"/>`);
}

// a tallow candle about 18 x 90: uneven body, a hollowed top, runs of wax down one side pooling at the foot, a black wick
function candle(a, cx, cy, s, R, o = {}) {
  const w = 9 * s, h = (o.h || 90) * s, wax = o.wax || '#ddd0a8';
  shadow(a, cx + 2 * s, cy + 1, w * 1.8, w * 0.45, 0.4);
  const d = `M${f(cx - w)} ${f(cy)} L${f(cx - w * 1.02)} ${f(cy - h * 0.5)} L${f(cx - w * 0.96)} ${f(cy - h)} Q${f(cx)} ${f(cy - h + w * 0.5)} ${f(cx + w * 0.98)} ${f(cy - h - w * 0.15)} L${f(cx + w * 1.04)} ${f(cy - h * 0.4)} L${f(cx + w)} ${f(cy)} Z`;
  a.shape({ d, fill: wax, depth: w * 0.9, hatch: 70, gap: 2.4, mottle: 0.35, grime: 0.3, wash: 0.3, ink: 1.2 * s + 0.4, hlOp: 0.2 });
  for (let k = 0; k < 2 + Math.floor(R() * 2); k++) { const x = cx + (R() < 0.5 ? -1 : 1) * w * (0.5 + R() * 0.45), L = h * (0.15 + R() * 0.45);
    a.raw(`<path d="M${f(x - 2 * s)} ${f(cy - h + 2)} L${f(x - 2.2 * s)} ${f(cy - h + L)} Q${f(x)} ${f(cy - h + L + 5 * s)} ${f(x + 2.2 * s)} ${f(cy - h + L)} L${f(x + 2 * s)} ${f(cy - h + 2)} Z" fill="${light(wax, 0.08)}" stroke="${INK}" stroke-width="${f(0.8 * s)}"/>`); }
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - h + w * 0.15)}" rx="${f(w * 0.85)}" ry="${f(w * 0.3)}" fill="${dark(wax, 0.25)}" stroke="${INK}" stroke-width="${f(0.8 * s)}"/><path d="M${f(cx)} ${f(cy - h + w * 0.1)} l${f(1 * s)} ${f(-7 * s)}" stroke="#1a120c" stroke-width="${f(1.6 * s)}"/>` +
    `<path d="M${f(cx - w * 1.6)} ${f(cy)} Q${f(cx - w)} ${f(cy - 3 * s)} ${f(cx + w * 1.4)} ${f(cy + 1)}" stroke="${wax}" stroke-width="${f(3 * s)}" fill="none"/>`);
  if (o.lit) a.raw(`<path d="M${f(cx + s)} ${f(cy - h - 26 * s)} Q${f(cx + 7 * s)} ${f(cy - h - 10 * s)} ${f(cx + s)} ${f(cy - h - 5 * s)} Q${f(cx - 6 * s)} ${f(cy - h - 10 * s)} ${f(cx + s)} ${f(cy - h - 26 * s)} Z" fill="#ffd27a"/><path d="M${f(cx + s)} ${f(cy - h - 17 * s)} Q${f(cx + 3 * s)} ${f(cy - h - 10 * s)} ${f(cx + s)} ${f(cy - h - 7 * s)} Q${f(cx - 2 * s)} ${f(cy - h - 10 * s)} ${f(cx + s)} ${f(cy - h - 17 * s)} Z" fill="#fff4d0"/>`);
}

// a tincture bottle about 44 x 100: round shoulders, a neck, a cork with string, the liquid line, a paper label, glints
function bottle(a, cx, cy, s, R, o = {}) {
  const w = 22 * s, h = (o.h || 100) * s, col = o.col || '#3a5a3a';
  shadow(a, cx + 3 * s, cy + 1, w * 1.2, w * 0.3, 0.45);
  const d = `M${f(cx - w)} ${f(cy)} Q${f(cx - w * 1.18)} ${f(cy - h * 0.45)} ${f(cx - w * 0.38)} ${f(cy - h * 0.74)} L${f(cx - w * 0.3)} ${f(cy - h * 0.92)} L${f(cx + w * 0.3)} ${f(cy - h * 0.92)} L${f(cx + w * 0.38)} ${f(cy - h * 0.74)} Q${f(cx + w * 1.18)} ${f(cy - h * 0.45)} ${f(cx + w)} ${f(cy)} Q${f(cx)} ${f(cy + w * 0.2)} ${f(cx - w)} ${f(cy)} Z`;
  a.shape({ d, fill: col, depth: w * 0.8, hatch: 60, gap: 2.4, mottle: 0.3, grime: 0.35, wash: 0.45, ink: 1.3 * s + 0.4, hlOp: 0.18,
    spec: [`M${f(cx - w * 0.6)} ${f(cy - h * 0.15)} Q${f(cx - w * 0.72)} ${f(cy - h * 0.42)} ${f(cx - w * 0.36)} ${f(cy - h * 0.66)}`], specOp: 0.6, specW: 2.4 * s,
    decals: `<rect x="${f(cx - w * 1.2)}" y="${f(cy - h * 0.62)}" width="${f(w * 2.4)}" height="${f(h * 0.1)}" fill="${light(col, 0.3)}" opacity="0.35"/>` });
  a.raw(`<path d="${P([[cx - w * 0.34, cy - h * 0.92], [cx + w * 0.34, cy - h * 0.92], [cx + w * 0.3, cy - h * 1.04], [cx - w * 0.3, cy - h * 1.04]])}" fill="#8a6a42" stroke="${INK}" stroke-width="${f(1 * s)}"/>` +
    `<path d="M${f(cx - w * 0.42)} ${f(cy - h * 0.9)} q${f(w * 0.42)} ${f(3 * s)} ${f(w * 0.84)} 0" stroke="#c8b48a" stroke-width="${f(1.4 * s)}" fill="none"/>`);
  const lx = cx - w * 0.62, ly = cy - h * 0.42, lw = w * 1.24, lh = h * 0.2;
  a.raw(`<path d="${P([[lx, ly + 1], [lx + lw, ly], [lx + lw - 1, ly + lh], [lx + 1, ly + lh + 1]])}" fill="#d8ccac" stroke="${INK}" stroke-width="${f(0.8 * s)}"/>` +
    [0, 1].map(k => `<path d="M${f(lx + 3 * s)} ${f(ly + lh * (0.35 + k * 0.3))} q${f(lw * 0.2)} ${f(-1.5 * s)} ${f(lw * 0.4)} 0 t${f(lw * 0.4)} 0" stroke="#3a2416" stroke-width="${f(0.8 * s)}" fill="none" opacity="0.8"/>`).join(''));
}

// a pry-bar with a ring of three keys hung on it, about 120 wide
function tools(a, cx, cy, s, R) {
  shadow(a, cx, cy + 2, 64 * s, 8 * s, 0.4);
  const bar = `M${f(cx - 60 * s)} ${f(cy - 4 * s)} L${f(cx + 40 * s)} ${f(cy - 70 * s)} Q${f(cx + 52 * s)} ${f(cy - 80 * s)} ${f(cx + 58 * s)} ${f(cy - 64 * s)} L${f(cx + 50 * s)} ${f(cy - 62 * s)} Q${f(cx + 48 * s)} ${f(cy - 70 * s)} ${f(cx + 42 * s)} ${f(cy - 64 * s)} L${f(cx - 56 * s)} ${f(cy + 2 * s)} Z`;
  a.shape({ d: bar, fill: '#4a4642', depth: 5 * s, hatch: 20, ink: 1.4 * s + 0.4, mottle: 0.4, grime: 0.4, spec: [`M${f(cx - 50 * s)} ${f(cy - 6 * s)} L${f(cx + 36 * s)} ${f(cy - 64 * s)}`], specOp: 0.5, specW: 1.4 * s,
    decals: `<circle cx="${f(cx - 20 * s)}" cy="${f(cy - 28 * s)}" r="${f(5 * s)}" fill="#6a3a22" opacity="0.6"/><circle cx="${f(cx + 10 * s)}" cy="${f(cy - 48 * s)}" r="${f(3 * s)}" fill="#6a3a22" opacity="0.5"/>` });
  const rx = cx - 8 * s, ry = cy - 34 * s;
  a.raw(`<circle cx="${f(rx)}" cy="${f(ry)}" r="${f(11 * s)}" fill="none" stroke="${INK}" stroke-width="${f(5 * s)}"/><circle cx="${f(rx)}" cy="${f(ry)}" r="${f(11 * s)}" fill="none" stroke="#7a766e" stroke-width="${f(3 * s)}"/><path d="M${f(rx - 8 * s)} ${f(ry - 6 * s)} a${f(11 * s)} ${f(11 * s)} 0 0 1 ${f(10 * s)} ${f(-5 * s)}" stroke="#c8c4b8" stroke-width="${f(1.2 * s)}" fill="none"/>`);
  for (const [dx, ang] of [[-8, 0.15], [0, -0.05], [8, -0.25]]) {
    const kx = rx + dx * s, ky = ry + 10 * s, L = 34 * s, ex = kx + Math.sin(ang) * L, ey = ky + Math.cos(ang) * L;
    a.raw(`<circle cx="${f(kx)}" cy="${f(ky + 4 * s)}" r="${f(4.5 * s)}" fill="none" stroke="${INK}" stroke-width="${f(3.6 * s)}"/><circle cx="${f(kx)}" cy="${f(ky + 4 * s)}" r="${f(4.5 * s)}" fill="none" stroke="#8a7a5a" stroke-width="${f(2 * s)}"/>` +
      `<path d="M${f(kx)} ${f(ky + 8 * s)} L${f(ex)} ${f(ey)}" stroke="${INK}" stroke-width="${f(4 * s)}" stroke-linecap="round"/><path d="M${f(kx)} ${f(ky + 8 * s)} L${f(ex)} ${f(ey)}" stroke="#8a7a5a" stroke-width="${f(2.2 * s)}" stroke-linecap="round"/>` +
      `<path d="M${f(ex)} ${f(ey - 6 * s)} l${f(5 * s)} 0 l0 ${f(3 * s)} l${f(-3 * s)} 0 l0 ${f(3 * s)} l${f(3 * s)} 0" stroke="${INK}" stroke-width="${f(2.2 * s)}" fill="none"/>`);
  }
}

// a turned wooden bowl about 90 x 40, seen a little from above: rim ellipse, dark inside, grain, a crack mended with a staple
function bowl(a, cx, cy, s, R) {
  const w = 44 * s, h = 22 * s;
  shadow(a, cx + 3 * s, cy + 1, w * 1.05, h * 0.3, 0.45);
  a.shape({ d: `M${f(cx - w)} ${f(cy - h)} Q${f(cx - w)} ${f(cy)} ${f(cx)} ${f(cy + 1)} Q${f(cx + w)} ${f(cy)} ${f(cx + w)} ${f(cy - h)} Z`, fill: '#7a5230', depth: h * 0.6, hatch: 20, mottle: 0.5, grime: 0.35, ink: 1.4 * s + 0.4,
    lines: [0.3, 0.55, 0.8].map(t => `M${f(cx - w * (1 - t * 0.15))} ${f(cy - h * (1 - t))} Q${f(cx)} ${f(cy - h * (1 - t) + h * 0.4)} ${f(cx + w * (1 - t * 0.15))} ${f(cy - h * (1 - t))}`), lineCol: '#3a2412', lineW: 0.8 * s });
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - h)}" rx="${f(w)}" ry="${f(h * 0.32)}" fill="#2a180c" stroke="${INK}" stroke-width="${f(1.4 * s)}"/><path d="M${f(cx - w * 0.9)} ${f(cy - h - h * 0.12)} Q${f(cx)} ${f(cy - h - h * 0.4)} ${f(cx + w * 0.9)} ${f(cy - h - h * 0.12)}" stroke="#c8945a" stroke-width="${f(1.6 * s)}" fill="none" opacity="0.7"/>` +
    `<path d="M${f(cx + w * 0.5)} ${f(cy - h * 0.9)} l${f(-3 * s)} ${f(h * 0.6)}" stroke="#140a04" stroke-width="${f(1.2 * s)}"/><path d="M${f(cx + w * 0.4)} ${f(cy - h * 0.6)} l${f(8 * s)} ${f(1 * s)}" stroke="#5a5650" stroke-width="${f(2 * s)}"/>`);
}

// a roll of linen bandage about 90 tall lying on its side, its tail unrolled across the cloth: the end face shows the
// wound layers (a spiral, not rings), the side is shaded and creased, the tail frays at its cut end and is spotted with
// old blood
function bandage(a, cx, cy, s, R, tail = 160) {
  const r = 42 * s, len = 30 * s, lin = '#d8d0bc';
  shadow(a, cx + len * 0.6, cy + 4 * s, r * 1.2 + len, r * 0.28, 0.45);
  // the tail, lying flat out to the right, a little twisted
  const t0 = cx + len * 0.4, tw = 18 * s;
  const td = `M${f(t0)} ${f(cy - tw * 0.2)} C${f(t0 + tail * 0.3 * s)} ${f(cy - tw * 0.6)} ${f(t0 + tail * 0.6 * s)} ${f(cy + tw * 0.1)} ${f(t0 + tail * s)} ${f(cy - tw * 0.3)} L${f(t0 + tail * s + 4 * s)} ${f(cy + tw * 0.5)} C${f(t0 + tail * 0.6 * s)} ${f(cy + tw * 1.0)} ${f(t0 + tail * 0.3 * s)} ${f(cy + tw * 0.5)} ${f(t0)} ${f(cy + tw * 0.7)} Z`;
  a.shape({ d: td, fill: lin, depth: tw * 0.3, hatch: 10, gap: 2.4, tex: 'url(#weave)', texOp: 0.35, mottle: 0.35, grime: 0.4, ink: 1.2 * s + 0.4,
    lines: [0.3, 0.55, 0.8].map(u => `M${f(t0 + tail * s * u)} ${f(cy - tw * 0.3)} q${f(2 * s)} ${f(tw * 0.5)} ${f(-1 * s)} ${f(tw)}`), lineCol: '#9a907a', lineW: 0.9 * s,
    decals: a.splat(t0 + tail * s * 0.62, cy + tw * 0.15, 5 * s, { drops: 3 }) + `<circle cx="${f(t0 + tail * s * 0.35)}" cy="${f(cy + tw * 0.2)}" r="${f(3 * s)}" fill="#7a3a22" opacity="0.5"/>` });
  for (let k = 0; k < 7; k++) a.raw(`<path d="M${f(t0 + tail * s + 2 * s)} ${f(cy - tw * 0.2 + k * tw * 0.11)} l${f((4 + R() * 6) * s)} ${f((R() - 0.4) * 4 * s)}" stroke="#c8c0aa" stroke-width="${f(0.9 * s)}"/>`); // frayed threads
  // the roll's side: a short cylinder lying on the cloth, its far end hidden
  const side = `M${f(cx)} ${f(cy - r)} L${f(cx + len)} ${f(cy - r * 0.98)} A${f(r * 0.45)} ${f(r)} 0 0 1 ${f(cx + len)} ${f(cy + r * 0.02)} L${f(cx)} ${f(cy)} Z`;
  a.shape({ d: side, fill: lin, depth: r * 0.4, hatch: 0, gap: 2.6, tex: 'url(#weave)', texOp: 0.35, mottle: 0.35, grime: 0.35, ink: 1.4 * s + 0.4,
    lines: [0.25, 0.5, 0.75].map(u => `M${f(cx + len * u)} ${f(cy - r * 0.99)} l${f(1.5 * s)} ${f(r * 0.98)}`), lineCol: '#a89e88', lineW: 0.8 * s });
  let sp = ''; const n = 120;
  for (let k = 0; k <= n; k++) { const th = k / n * Math.PI * 2 * 4.5, rr = r * (0.12 + 0.86 * k / n); sp += (k ? 'L' : 'M') + `${f(cx + Math.cos(th) * rr * 0.45)} ${f(cy - r / 2 + Math.sin(th) * rr * 0.5)} `; }
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - r / 2)}" rx="${f(r * 0.45)}" ry="${f(r / 2)}" fill="${light(lin, 0.06)}" stroke="${INK}" stroke-width="${f(1.6 * s + 0.4)}"/><path d="${sp}" stroke="#8a8270" stroke-width="${f(0.9 * s)}" fill="none"/>` +
    `<ellipse cx="${f(cx)}" cy="${f(cy - r / 2)}" rx="${f(r * 0.07)}" ry="${f(r * 0.08)}" fill="#1a140e"/><path d="M${f(cx - r * 0.3)} ${f(cy - r * 0.86)} A${f(r * 0.45)} ${f(r / 2)} 0 0 0 ${f(cx - r * 0.42)} ${f(cy - r * 0.3)}" stroke="#fff8e8" stroke-width="${f(1.6 * s)}" fill="none" opacity="0.5"/>` +
    a.splat(cx + r * 0.12, cy - r * 0.2, 4 * s, { drops: 2, op: 0.7 }));
}

// a pewter basin about 190 x 60 with leeches in dark water: the rim catches the light, the bowl is dented and scratched
function basin(a, cx, cy, s, R) {
  const w = 92 * s, h = 30 * s;
  shadow(a, cx + 6 * s, cy + h * 0.5, w * 1.05, h * 0.45, 0.45);
  a.shape({ d: `M${f(cx - w)} ${f(cy - h * 0.3)} Q${f(cx - w * 0.9)} ${f(cy + h * 0.7)} ${f(cx)} ${f(cy + h * 0.75)} Q${f(cx + w * 0.9)} ${f(cy + h * 0.7)} ${f(cx + w)} ${f(cy - h * 0.3)} Z`, fill: '#6a6864', depth: h * 0.5, hatch: 20, mottle: 0.45, grime: 0.45, ink: 1.6 * s + 0.4,
    spec: [`M${f(cx - w * 0.7)} ${f(cy + h * 0.1)} Q${f(cx - w * 0.4)} ${f(cy + h * 0.5)} ${f(cx)} ${f(cy + h * 0.56)}`], specOp: 0.45, specW: 2 * s,
    decals: `<path d="M${f(cx + w * 0.4)} ${f(cy + h * 0.2)} q${f(8 * s)} ${f(6 * s)} ${f(4 * s)} ${f(14 * s)}" stroke="#2a2826" stroke-width="${f(1.4 * s)}" fill="none"/>` });
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - h * 0.3)}" rx="${f(w)}" ry="${f(h * 0.62)}" fill="#8a8680" stroke="${INK}" stroke-width="${f(1.8 * s)}"/><ellipse cx="${f(cx)}" cy="${f(cy - h * 0.26)}" rx="${f(w * 0.86)}" ry="${f(h * 0.48)}" fill="#1e0e0a" stroke="${INK}" stroke-width="${f(1 * s)}"/>` +
    `<path d="M${f(cx - w * 0.92)} ${f(cy - h * 0.5)} Q${f(cx - w * 0.3)} ${f(cy - h * 0.98)} ${f(cx + w * 0.5)} ${f(cy - h * 0.88)}" stroke="#e8e4dc" stroke-width="${f(1.8 * s)}" fill="none" opacity="0.55"/>` +
    `<ellipse cx="${f(cx - w * 0.25)}" cy="${f(cy - h * 0.36)}" rx="${f(w * 0.3)}" ry="${f(h * 0.12)}" fill="#6a2a1e" opacity="0.35"/>`);
  for (let k = 0; k < 6; k++) { const lx = cx + (R() - 0.5) * w * 1.3, ly = cy - h * 0.26 + (R() - 0.5) * h * 0.55, L = (16 + R() * 12) * s, ang = (R() - 0.5) * 1.2, ex = lx + Math.cos(ang) * L, ey = ly + Math.sin(ang) * L * 0.4;
    a.raw(`<path d="M${f(lx)} ${f(ly)} Q${f((lx + ex) / 2)} ${f((ly + ey) / 2 - 5 * s)} ${f(ex)} ${f(ey)}" stroke="#0a0604" stroke-width="${f(6.5 * s)}" fill="none" stroke-linecap="round"/><path d="M${f(lx + 2 * s)} ${f(ly - 1.5 * s)} Q${f((lx + ex) / 2)} ${f((ly + ey) / 2 - 7 * s)} ${f(ex - 2 * s)} ${f(ey - 1.5 * s)}" stroke="#5a3a2a" stroke-width="${f(1.6 * s)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
}

// Wenna's chart: the bones of a man standing square to the reader, drawn in brown ink like the surgeons' plates
// (2026-12-02, Cole: no face, just the bones, true proportions). Eight heads tall: the elbow at the waist, the wrist at
// the crotch, the fingertips at mid-thigh, the knee a quarter up from the sole. Every bone is a shaded shape with knobbed
// ends; the ribs curve down from the spine. Feet at (cx, cy), height H.
function woundMan(a, cx, cy, H, R) {
  const k = H / 360, X = u => cx + u * k, Y = v => cy - (360 - v) * k, ink = '#3a2618', ivory = '#e4d8b8';
  const sh = (d, o = {}) => a.shape(Object.assign({ d, fill: ivory, depth: 4 * k, hatch: 25, gap: 1.8, wash: 0.3, washCol: '#6a4a2a', mottle: 0.25, ink: 1.25 * k, hw: 0.4 * k, inkCol: ink }, o));
  const fp = (pts) => 'M' + pts.map(([u, v]) => `${f(X(u))} ${f(Y(v))}`).join(' L') + ' Z';
  const curve = (pts, w = 1, op = 1) => { let d = `M${f(X(pts[0][0]))} ${f(Y(pts[0][1]))}`; for (let i = 1; i + 1 < pts.length; i += 2) d += ` Q${f(X(pts[i][0]))} ${f(Y(pts[i][1]))} ${f(X(pts[i + 1][0]))} ${f(Y(pts[i + 1][1]))}`; return `<path d="${d}" stroke="${ink}" stroke-width="${f(w * k * 1.3)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; };
  // a long bone from (u0,v0) to (u1,v1): a shaft of width w swelling to knobs of width e at each end
  const bone = (u0, v0, u1, v1, w, e0, e1 = e0) => {
    const L = Math.hypot(u1 - u0, v1 - v0), tu = (u1 - u0) / L, tv = (v1 - v0) / L, nu = -tv, nv = tu, at = (t, o) => [u0 + tu * L * t + nu * o, v0 + tv * L * t + nv * o];
    const side = (sg) => [at(0.0, sg * e0 * 0.5), at(0.06, sg * e0 * 0.6), at(0.16, sg * w * 0.62), at(0.5, sg * w * 0.46), at(0.84, sg * w * 0.62), at(0.94, sg * e1 * 0.6), at(1.0, sg * e1 * 0.5)];
    const a1 = side(1), a2 = side(-1).reverse();
    const cap0 = [at(-0.03, e0 * 0.2), at(-0.04, 0), at(-0.03, -e0 * 0.2)], cap1 = [at(1.03, -e1 * 0.2), at(1.04, 0), at(1.03, e1 * 0.2)];
    if (tag) rec(tag, [...a1, ...cap1, ...a2, ...cap0]);
    sh(fp([...a1, ...cap1, ...a2, ...cap0]), { depth: Math.min(4, w * 0.6) * k, wash: 0.2, gap: 2.2, spec: [`M${f(X(at(0.2, -w * 0.25)[0]))} ${f(Y(at(0.2, -w * 0.25)[1]))} L${f(X(at(0.8, -w * 0.25)[0]))} ${f(Y(at(0.8, -w * 0.25)[1]))}`], specOp: 0.4, specW: 1 * k });
  };
  // the regions the game marks injuries on (layout body: shop_panel.gd _anatomy): each a list of outlines in svg space
  const REG = {}; let tag = null;
  const rec = (name, pts, closed = true) => { (REG[name] = REG[name] || []).push({ p: pts.map(([u, v]) => [+X(u).toFixed(1), +Y(v).toFixed(1)]), z: closed }); };
  const qpts = (pts) => { const out = [pts[0]]; for (let i = 1; i + 1 < pts.length; i += 2) { const p0 = out[out.length - 1], c = pts[i], e = pts[i + 1]; for (let t = 0.2; t <= 1.001; t += 0.2) out.push([(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]]); } return out; };
  let o = '';
  // the spine behind everything: neck, then the lumbar blocks below the ribs, and the sacrum
  for (let i = 0; i < 6; i++) { const v = 46 + i * 2.6; sh(fp([[-3.2, v], [3.2, v], [3, v + 2], [-3, v + 2]]), { depth: 1 * k, hatch: 0 }); }
  for (let i = 0; i < 5; i++) { const v = 134 + i * 7.4; sh(fp([[-6, v], [6, v], [7, v + 3], [6, v + 6], [-6, v + 6], [-7, v + 3]]), { depth: 2 * k }); }
  // the pelvis: iliac wings flaring, the sacrum between, the ring of the pubis, the hip sockets
  for (const sg of [-1, 1]) { const Pq = (u, v) => `${f(X(sg * u))} ${f(Y(v))}`;
    sh(`M${Pq(6, 172)} Q${Pq(18, 160)} ${Pq(32, 166)} Q${Pq(37, 172)} ${Pq(32, 182)} Q${Pq(24, 188)} ${Pq(22, 196)} Q${Pq(18, 206)} ${Pq(8, 207)} L${Pq(3, 205)} Q${Pq(4, 198)} ${Pq(10, 197)} Q${Pq(16, 194)} ${Pq(15, 186)} Q${Pq(12, 182)} ${Pq(7, 184)} Z`, { depth: 4 * k, wash: 0.25 });
    a.raw(`<ellipse cx="${f(X(sg * 11))}" cy="${f(Y(199))}" rx="${f(4 * k)}" ry="${f(4.6 * k)}" fill="#5a3e26" opacity="0.35"/>`); }
  sh(fp([[-6, 172], [6, 172], [4, 190], [0, 194], [-4, 190]]), { depth: 2 * k, fill: '#d8caa6' });
  for (const sg of [-1, 1]) o += `<circle cx="${f(X(sg * 19))}" cy="${f(Y(193))}" r="${f(4 * k)}" fill="#5a3e26" opacity="0.5"/>`;
  // the rib cage: the sternum, then ten ribs a side curving out and down from the spine to the front
  sh(fp([[-3.5, 64], [3.5, 64], [3, 104], [1, 112], [-1, 112], [-3, 104]]), { depth: 2 * k });
  for (let i = 0; i < 10; i++) {
    const v = 64 + i * 5.6, out = 20 + Math.sin((i + 1.6) / 11.5 * Math.PI) * 13, drop = 9 + i * 1.6, lw = 1.9 - i * 0.06;
    for (const sg of [-1, 1]) {
      // from the spine out and over the shoulder of the cage, then down and forward; the upper seven join the sternum
      // by cartilage (a fainter line), the lower ones float short
      const pts = [[sg * 3, v], [sg * out * 0.85, v - 3], [sg * out, v + drop * 0.55], [sg * out * 0.9, v + drop], [sg * (out * 0.55), v + drop + 3]];
      if (sg < 0 && i >= 3 && i <= 7) rec('ribs', qpts(pts), false);
      o += curve(pts, lw * 1.9, 1) + curve(pts.map(([u, w]) => [u - sg * 0.25, w - 0.5]), lw * 0.9, 1).replace(`stroke="${ink}"`, `stroke="${ivory}"`);
      if (i < 7) o += curve([[sg * out * 0.55, v + drop + 3], [sg * 6, v + drop + 3], [sg * 3.5, Math.min(110, v + drop - 4)]], 0.7, 0.55);
    }
  }
  // collarbones and shoulder blades' edges
  for (const sg of [-1, 1]) { bone(sg * 3, 62, sg * 35, 58, 2.6, 4); o += curve([[sg * 24, 64], [sg * 36, 72], [sg * 32, 96]], 1, 0.5); }
  a.raw(o); o = '';
  // the skull: the cranium seen from the front, the jaw, the hollows of the eyes and nose as shadow, no living face
  sh(`M${f(X(-15))} ${f(Y(24))} Q${f(X(-17))} ${f(Y(2))} ${f(X(0))} ${f(Y(0))} Q${f(X(17))} ${f(Y(2))} ${f(X(15))} ${f(Y(24))} Q${f(X(13))} ${f(Y(32))} ${f(X(10))} ${f(Y(34))} L${f(X(-10))} ${f(Y(34))} Q${f(X(-13))} ${f(Y(32))} ${f(X(-15))} ${f(Y(24))} Z`, { depth: 6 * k });
  sh(`M${f(X(-11))} ${f(Y(34))} L${f(X(11))} ${f(Y(34))} L${f(X(10))} ${f(Y(41))} Q${f(X(6))} ${f(Y(46))} ${f(X(0))} ${f(Y(46.5))} Q${f(X(-6))} ${f(Y(46))} ${f(X(-10))} ${f(Y(41))} Z`, { depth: 3 * k });
  for (const sg of [-1, 1]) o += `<path d="M${f(X(sg * 2.5))} ${f(Y(19))} L${f(X(sg * 6.5))} ${f(Y(17.5))} L${f(X(sg * 10.5))} ${f(Y(19.5))} L${f(X(sg * 10))} ${f(Y(25))} L${f(X(sg * 6))} ${f(Y(26))} L${f(X(sg * 3))} ${f(Y(24.5))} Z" fill="#4a3220" opacity="0.55"/>` + curve([[sg * 11, 27], [sg * 13, 30], [sg * 9, 32]], 0.7, 0.6);
  o += `<path d="M${f(X(0))} ${f(Y(26.5))} L${f(X(2))} ${f(Y(31.5))} L${f(X(0))} ${f(Y(32.5))} L${f(X(-2))} ${f(Y(31.5))} Z" fill="#4a3220" opacity="0.55"/>`;
  for (let i = -4; i <= 4; i++) o += `<path d="M${f(X(i * 1.6))} ${f(Y(34.5))} l0 ${f(2.6 * k)}" stroke="${ink}" stroke-width="${f(0.6 * k)}"/>`;
  o += curve([[-14, 14], [-8, 10], [-2, 12]], 0.6, 0.5) + curve([[3, 6], [6, 10], [4, 13]], 0.6, 0.5); // the sutures, faint
  a.raw(o); o = '';
  rec('head', qpts([[-15, 24], [-17, 2], [0, 0], [17, 2], [15, 24], [13, 32], [10, 34], [10, 41], [6, 46], [0, 46.5], [-6, 46], [-10, 41], [-10, 34], [-13, 32], [-15, 24]]));
  { const e = []; for (let q = 0; q < 16; q++) { const t = q / 16 * Math.PI * 2; e.push([-15 + Math.cos(t) * 8, 140 + Math.sin(t) * 11]); } rec('gut', e); }
  // the arms: upper arm to the elbow at the waist, the two bones of the forearm to the wrist at the crotch, the hand
  for (const sg of [-1, 1]) {
    bone(sg * 37, 64, sg * 42, 138, 4.6, 8, 7.5);
    tag = sg < 0 ? 'arm' : null;
    bone(sg * 40, 141, sg * 41, 200, 2.6, 5, 4);     // ulna
    bone(sg * 44, 141, sg * 46, 200, 2.8, 4, 5.5);   // radius
    tag = null;
    for (let d = 0; d < 4; d++) bone(sg * (40 + d * 2.2), 204, sg * (39 + d * 2.8), 226 - Math.abs(d - 1.5) * 2, 1.2, 1.9, 1.5);
    bone(sg * 46, 202, sg * 50, 216, 1.4, 2, 1.6);
    sh(fp([[sg * 39, 200], [sg * 48, 200], [sg * 47, 205], [sg * 39, 205]]), { depth: 1 * k, hatch: 0 });
  }
  // the legs: thighbone from the hip socket in to the knee, the kneecap, shin and the thin bone beside it, the foot
  for (const sg of [-1, 1]) {
    bone(sg * 20, 193, sg * 14, 282, 6, 9, 11);
    o = `<ellipse cx="${f(X(sg * 14))}" cy="${f(Y(282))}" rx="${f(4.2 * k)}" ry="${f(5 * k)}" fill="${ivory}" stroke="${ink}" stroke-width="${f(1.1 * k)}"/>`; a.raw(o);
    tag = sg < 0 ? 'leg' : null;
    bone(sg * 13, 288, sg * 13, 346, 4.4, 10, 7);    // tibia
    bone(sg * 19, 290, sg * 18.5, 346, 1.8, 3.2, 3.4); // fibula
    tag = null;
    sh(fp([[sg * 9, 348], [sg * 19, 348], [sg * 23, 356], [sg * 30, 360], [sg * 8, 360]]), { depth: 2 * k });
    if (sg < 0) rec('leg', [[-9, 348], [-19, 348], [-23, 356], [-30, 360], [-8, 360]]);
    for (let d = 0; d < 4; d++) o += `<path d="M${f(X(sg * (12 + d * 4)))} ${f(Y(356))} L${f(X(sg * (13 + d * 5)))} ${f(Y(360))}" stroke="${ink}" stroke-width="${f(0.6 * k)}"/>`;
  }
  // the flesh as one contour round the bones, nothing more (Cole, 2026-12-02): head, neck, shoulders, the arms hanging
  // free of the trunk, waist, hips, the legs to the feet
  { const R_ = [[0, -2], [12, 0], [17, 10], [17, 26], [13, 40], [8, 48], [8, 56], [22, 60], [38, 63], [45, 74], [47, 100], [47, 138], [49, 170], [50, 200], [53, 214], [50, 228], [43, 230], [39, 214], [38, 200], [37, 160], [36, 138], [35, 104], [31, 86], [30, 112], [27, 140], [31, 162], [36, 184], [34, 214], [28, 248], [22, 280], [24, 304], [20, 340], [22, 350], [33, 358], [32, 362], [9, 362], [9, 350], [9, 330], [8, 290], [6, 260], [3, 222], [0, 214]];
    const L_ = R_.slice(0, -1).reverse().map(([u, v]) => [-u, v]);
    const pts = [...R_, ...L_.slice(0, -1)].map(([u, v]) => [X(u), Y(v)]);
    o += `<path d="${smooth(pts, true, 0.45)}" fill="none" stroke="#5a3e26" stroke-width="${f(1.1 * k)}" opacity="0.75"/>`; }
  // the surgeon's marks: a ruled box round the figure, ticks of measure, numerals down the margin in a cramped hand
  o += `<rect x="${f(X(-84))}" y="${f(Y(-12))}" width="${f(168 * k)}" height="${f(380 * k)}" fill="none" stroke="#5a3e26" stroke-width="${f(0.8 * k)}" opacity="0.5"/>`;
  for (let i = 0; i <= 8; i++) { const v = i * 45; o += `<path d="M${f(X(-84))} ${f(Y(v))} l${f(8 * k)} 0" stroke="#5a3e26" stroke-width="${f(0.7 * k)}" opacity="0.6"/>`; let d = ''; let u = -98; for (let c = 0; c < 1 + (i % 3); c++) { d += `M${f(X(u))} ${f(Y(v + 3))} l${f(1.5 * k)} ${f(-6 * k)} `; u += 3; } o += `<path d="${d}" stroke="#5a3e26" stroke-width="${f(0.7 * k)}" fill="none" opacity="0.7"/>`; }
  a.raw(o);
  const at = { head: [0, 20], ribs: [-24, 84], gut: [-15, 140], arm: [-42, 172], leg: [-15, 344] };
  for (const n in REG) REG[n] = { c: [+X(at[n][0]).toFixed(1), +Y(at[n][1]).toFixed(1)], s: REG[n] };
  return REG;
}


// ---- emblems for the trade signs, drawn in the same manner, about 100 wide at s = 1, standing on (cx, cy)
function anvil(a, cx, cy, s, R) {
  shadow(a, cx, cy + 1, 46 * s, 5 * s, 0.4);
  const d = `M${f(cx - 46 * s)} ${f(cy - 40 * s)} L${f(cx + 30 * s)} ${f(cy - 40 * s)} Q${f(cx + 52 * s)} ${f(cy - 40 * s)} ${f(cx + 58 * s)} ${f(cy - 34 * s)} Q${f(cx + 46 * s)} ${f(cy - 30 * s)} ${f(cx + 26 * s)} ${f(cy - 28 * s)} L${f(cx + 16 * s)} ${f(cy - 20 * s)} L${f(cx + 14 * s)} ${f(cy - 8 * s)} L${f(cx + 28 * s)} ${f(cy)} L${f(cx - 30 * s)} ${f(cy)} L${f(cx - 16 * s)} ${f(cy - 8 * s)} L${f(cx - 16 * s)} ${f(cy - 20 * s)} L${f(cx - 30 * s)} ${f(cy - 28 * s)} L${f(cx - 46 * s)} ${f(cy - 30 * s)} Z`;
  a.shape({ d, fill: '#5a5856', depth: 8 * s, hatch: 20, mottle: 0.4, grime: 0.35, ink: 1.4 * s + 0.4, spec: [`M${f(cx - 42 * s)} ${f(cy - 39 * s)} L${f(cx + 40 * s)} ${f(cy - 39 * s)}`], specOp: 0.6, specW: 1.6 * s });
  const hd = `M${f(cx - 6 * s)} ${f(cy - 92 * s)} L${f(cx + 14 * s)} ${f(cy - 78 * s)} L${f(cx + 4 * s)} ${f(cy - 64 * s)} L${f(cx - 16 * s)} ${f(cy - 78 * s)} Z`;
  a.raw(`<path d="M${f(cx - 4 * s)} ${f(cy - 76 * s)} L${f(cx - 46 * s)} ${f(cy - 46 * s)}" stroke="${INK}" stroke-width="${f(6 * s)}" stroke-linecap="round"/><path d="M${f(cx - 4 * s)} ${f(cy - 76 * s)} L${f(cx - 46 * s)} ${f(cy - 46 * s)}" stroke="#8a6a44" stroke-width="${f(3.6 * s)}" stroke-linecap="round"/>`);
  a.shape({ d: hd, fill: '#4a4846', depth: 4 * s, hatch: 20, ink: 1.2 * s + 0.4, spec: [`M${f(cx - 4 * s)} ${f(cy - 90 * s)} L${f(cx + 11 * s)} ${f(cy - 79 * s)}`], specOp: 0.5, specW: 1.2 * s });
  for (const [dx, dy] of [[24, -52], [32, -58], [20, -60], [36, -48]]) a.raw(`<circle cx="${f(cx + dx * s)}" cy="${f(cy + dy * s)}" r="${f(1.6 * s)}" fill="#ffb050"/>`);
}
function mortar(a, cx, cy, s, R) {
  shadow(a, cx, cy + 1, 40 * s, 5 * s, 0.4);
  a.raw(`<path d="M${f(cx + 4 * s)} ${f(cy - 38 * s)} L${f(cx + 34 * s)} ${f(cy - 92 * s)}" stroke="${INK}" stroke-width="${f(10 * s)}" stroke-linecap="round"/><path d="M${f(cx + 4 * s)} ${f(cy - 38 * s)} L${f(cx + 34 * s)} ${f(cy - 92 * s)}" stroke="#a8a090" stroke-width="${f(7 * s)}" stroke-linecap="round"/>`);
  a.shape({ d: `M${f(cx - 38 * s)} ${f(cy - 42 * s)} Q${f(cx - 38 * s)} ${f(cy - 8 * s)} ${f(cx - 16 * s)} ${f(cy - 6 * s)} L${f(cx - 20 * s)} ${f(cy)} L${f(cx + 20 * s)} ${f(cy)} L${f(cx + 16 * s)} ${f(cy - 6 * s)} Q${f(cx + 38 * s)} ${f(cy - 8 * s)} ${f(cx + 38 * s)} ${f(cy - 42 * s)} Z`, fill: '#a8a294', depth: 10 * s, hatch: 20, mottle: 0.6, grime: 0.4, ink: 1.4 * s + 0.4 });
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - 42 * s)}" rx="${f(38 * s)}" ry="${f(7 * s)}" fill="#3a3430" stroke="${INK}" stroke-width="${f(1.2 * s)}"/><ellipse cx="${f(cx - 6 * s)}" cy="${f(cy - 41 * s)}" rx="${f(18 * s)}" ry="${f(3 * s)}" fill="#4a6a3a" opacity="0.8"/>`);
  for (const [dx, dy] of [[-30, -48], [-24, -54], [-34, -56]]) a.raw(`<path d="M${f(cx + dx * s)} ${f(cy + dy * s)} q${f(-4 * s)} ${f(-6 * s)} ${f(-8 * s)} ${f(-4 * s)} q${f(4 * s)} ${f(6 * s)} ${f(8 * s)} ${f(4 * s)} Z" fill="#5a7a3a" stroke="${INK}" stroke-width="${f(0.6 * s)}"/>`);
}
function book(a, cx, cy, s, R) {
  shadow(a, cx, cy + 2, 52 * s, 6 * s, 0.4);
  for (const sg of [-1, 1]) a.shape({ d: `M${f(cx)} ${f(cy - 6 * s)} Q${f(cx + sg * 24 * s)} ${f(cy - 14 * s)} ${f(cx + sg * 50 * s)} ${f(cy - 8 * s)} L${f(cx + sg * 50 * s)} ${f(cy - 50 * s)} Q${f(cx + sg * 24 * s)} ${f(cy - 56 * s)} ${f(cx)} ${f(cy - 48 * s)} Z`, fill: '#e2d4b0', depth: 6 * s, hatch: sg < 0 ? 30 : 60, mottle: 0.4, grime: 0.3, ink: 1.2 * s + 0.4,
    lines: [0, 1, 2, 3, 4].map(r => `M${f(cx + sg * 8 * s)} ${f(cy - (44 - r * 7) * s)} q${f(sg * 18 * s)} ${f(-3 * s)} ${f(sg * 36 * s)} ${f(1 * s)}`), lineCol: '#3a2a1a', lineW: 0.8 * s });
  a.raw(`<path d="M${f(cx)} ${f(cy - 48 * s)} L${f(cx)} ${f(cy - 4 * s)}" stroke="${INK}" stroke-width="${f(1.6 * s)}"/><rect x="${f(cx - 44 * s)}" y="${f(cy - 46 * s)}" width="${f(7 * s)}" height="${f(7 * s)}" fill="#9a2a1a" stroke="${INK}" stroke-width="${f(0.6 * s)}"/>`);
  a.raw(`<path d="M${f(cx + 6 * s)} ${f(cy - 28 * s)} Q${f(cx + 30 * s)} ${f(cy - 70 * s)} ${f(cx + 52 * s)} ${f(cy - 96 * s)} Q${f(cx + 38 * s)} ${f(cy - 62 * s)} ${f(cx + 10 * s)} ${f(cy - 26 * s)} Z" fill="#ece4d0" stroke="${INK}" stroke-width="${f(1.2 * s)}"/><path d="M${f(cx + 6 * s)} ${f(cy - 26 * s)} L${f(cx + 46 * s)} ${f(cy - 88 * s)}" stroke="#8a7a60" stroke-width="${f(0.8 * s)}"/>`);
}
function charter(a, cx, cy, s, R) {
  shadow(a, cx, cy + 2, 40 * s, 5 * s, 0.35);
  a.shape({ d: `M${f(cx - 36 * s)} ${f(cy - 96 * s)} L${f(cx + 36 * s)} ${f(cy - 94 * s)} Q${f(cx + 40 * s)} ${f(cy - 90 * s)} ${f(cx + 34 * s)} ${f(cy - 88 * s)} L${f(cx + 34 * s)} ${f(cy - 36 * s)} L${f(cx - 34 * s)} ${f(cy - 36 * s)} L${f(cx - 34 * s)} ${f(cy - 88 * s)} Q${f(cx - 40 * s)} ${f(cy - 92 * s)} ${f(cx - 36 * s)} ${f(cy - 96 * s)} Z`, fill: '#e2d4b0', depth: 6 * s, hatch: 30, mottle: 0.5, grime: 0.35, ink: 1.2 * s + 0.4,
    lines: [0, 1, 2, 3, 4, 5].map(r => `M${f(cx - 26 * s)} ${f(cy - (82 - r * 7) * s)} l${f((44 + (r % 2) * 6) * s)} ${f(0.5 * s)}`), lineCol: '#3a2a1a', lineW: 0.9 * s });
  a.raw(`<path d="M${f(cx - 6 * s)} ${f(cy - 36 * s)} L${f(cx - 10 * s)} ${f(cy - 18 * s)} M${f(cx + 6 * s)} ${f(cy - 36 * s)} L${f(cx + 10 * s)} ${f(cy - 18 * s)}" stroke="#8a1a14" stroke-width="${f(2.2 * s)}"/>`);
  a.shape({ d: `M${f(cx - 13 * s)} ${f(cy - 14 * s)} Q${f(cx - 14 * s)} ${f(cy - 28 * s)} ${f(cx)} ${f(cy - 27 * s)} Q${f(cx + 15 * s)} ${f(cy - 27 * s)} ${f(cx + 13 * s)} ${f(cy - 12 * s)} Q${f(cx + 10 * s)} ${f(cy)} ${f(cx)} ${f(cy - 1 * s)} Q${f(cx - 12 * s)} ${f(cy)} ${f(cx - 13 * s)} ${f(cy - 14 * s)} Z`, fill: '#8a1a14', depth: 4 * s, hatch: 30, ink: 1.2 * s + 0.4, spec: [`M${f(cx - 7 * s)} ${f(cy - 22 * s)} q${f(4 * s)} ${f(-3 * s)} ${f(9 * s)} ${f(-1 * s)}`], specOp: 0.5, specW: 1.2 * s });
}
function cask(a, cx, cy, s, R) {
  shadow(a, cx, cy + 1, 38 * s, 5 * s, 0.45);
  a.shape({ d: `M${f(cx - 30 * s)} ${f(cy - 92 * s)} L${f(cx + 30 * s)} ${f(cy - 92 * s)} Q${f(cx + 40 * s)} ${f(cy - 46 * s)} ${f(cx + 30 * s)} ${f(cy)} L${f(cx - 30 * s)} ${f(cy)} Q${f(cx - 40 * s)} ${f(cy - 46 * s)} ${f(cx - 30 * s)} ${f(cy - 92 * s)} Z`, fill: '#7a5430', depth: 12 * s, hatch: 20, mottle: 0.5, grime: 0.4, ink: 1.4 * s + 0.4,
    lines: [-0.5, -0.17, 0.17, 0.5].map(u => `M${f(cx + u * 60 * s)} ${f(cy - 92 * s)} Q${f(cx + u * 78 * s)} ${f(cy - 46 * s)} ${f(cx + u * 60 * s)} ${f(cy)}`), lineCol: '#3a2410', lineW: 0.9 * s });
  for (const v of [10, 30, 62, 82]) a.raw(`<path d="M${f(cx - (v === 30 || v === 62 ? 36 : 32) * s)} ${f(cy - v * s)} Q${f(cx)} ${f(cy - v * s + 3 * s)} ${f(cx + (v === 30 || v === 62 ? 36 : 32) * s)} ${f(cy - v * s)}" stroke="${INK}" stroke-width="${f(4.4 * s)}" fill="none"/><path d="M${f(cx - (v === 30 || v === 62 ? 35 : 31) * s)} ${f(cy - v * s - 0.8 * s)} Q${f(cx)} ${f(cy - v * s + 2 * s)} ${f(cx + (v === 30 || v === 62 ? 35 : 31) * s)} ${f(cy - v * s - 0.8 * s)}" stroke="#6a6662" stroke-width="${f(2 * s)}" fill="none"/>`);
  a.raw(`<path d="M${f(cx - 3 * s)} ${f(cy - 44 * s)} l${f(6 * s)} 0 l0 ${f(8 * s)} l${f(-6 * s)} 0 Z" fill="#2a1a0c" stroke="${INK}" stroke-width="${f(0.8 * s)}"/><ellipse cx="${f(cx)}" cy="${f(cy - 92 * s)}" rx="${f(30 * s)}" ry="${f(5 * s)}" fill="#5a3a20" stroke="${INK}" stroke-width="${f(1.2 * s)}"/>`);
}
function chalice(a, cx, cy, s, R) {
  shadow(a, cx, cy + 1, 28 * s, 4 * s, 0.4);
  a.shape({ d: `M${f(cx - 28 * s)} ${f(cy - 96 * s)} L${f(cx + 28 * s)} ${f(cy - 96 * s)} Q${f(cx + 26 * s)} ${f(cy - 62 * s)} ${f(cx + 6 * s)} ${f(cy - 54 * s)} L${f(cx + 5 * s)} ${f(cy - 24 * s)} Q${f(cx + 26 * s)} ${f(cy - 10 * s)} ${f(cx + 24 * s)} ${f(cy)} L${f(cx - 24 * s)} ${f(cy)} Q${f(cx - 26 * s)} ${f(cy - 10 * s)} ${f(cx - 5 * s)} ${f(cy - 24 * s)} L${f(cx - 6 * s)} ${f(cy - 54 * s)} Q${f(cx - 26 * s)} ${f(cy - 62 * s)} ${f(cx - 28 * s)} ${f(cy - 96 * s)} Z`,
    fill: '#b8903e', depth: 8 * s, hatch: 30, mottle: 0.35, grime: 0.25, ink: 1.4 * s + 0.4, hlCol: '#fff0b0', hlOp: 0.25, spec: [`M${f(cx - 18 * s)} ${f(cy - 90 * s)} Q${f(cx - 18 * s)} ${f(cy - 70 * s)} ${f(cx - 6 * s)} ${f(cy - 62 * s)}`], specOp: 0.7, specW: 2 * s });
  a.raw(`<ellipse cx="${f(cx)}" cy="${f(cy - 96 * s)}" rx="${f(28 * s)}" ry="${f(5 * s)}" fill="#5a3a10" stroke="${INK}" stroke-width="${f(1.2 * s)}"/><ellipse cx="${f(cx)}" cy="${f(cy - 38 * s)}" rx="${f(8 * s)}" ry="${f(5 * s)}" fill="#a8803a" stroke="${INK}" stroke-width="${f(1 * s)}"/>`);
}
function key(a, cx, cy, s, R) {
  shadow(a, cx, cy + 1, 50 * s, 5 * s, 0.35);
  const y = cy - 40 * s;
  a.raw(`<circle cx="${f(cx - 30 * s)}" cy="${f(y)}" r="${f(18 * s)}" fill="none" stroke="${INK}" stroke-width="${f(11 * s)}"/><circle cx="${f(cx - 30 * s)}" cy="${f(y)}" r="${f(18 * s)}" fill="none" stroke="#6a6660" stroke-width="${f(7.5 * s)}"/><path d="M${f(cx - 44 * s)} ${f(y - 8 * s)} A${f(18 * s)} ${f(18 * s)} 0 0 1 ${f(cx - 26 * s)} ${f(y - 18 * s)}" stroke="#c8c4b8" stroke-width="${f(2 * s)}" fill="none"/>`);
  a.shape({ d: `M${f(cx - 12 * s)} ${f(y - 4 * s)} L${f(cx + 44 * s)} ${f(y - 4 * s)} L${f(cx + 44 * s)} ${f(y + 22 * s)} L${f(cx + 38 * s)} ${f(y + 22 * s)} L${f(cx + 38 * s)} ${f(y + 12 * s)} L${f(cx + 32 * s)} ${f(y + 12 * s)} L${f(cx + 32 * s)} ${f(y + 18 * s)} L${f(cx + 26 * s)} ${f(y + 18 * s)} L${f(cx + 26 * s)} ${f(y + 4 * s)} L${f(cx - 12 * s)} ${f(y + 4 * s)} Z`, fill: '#5a5652', depth: 3 * s, hatch: 20, mottle: 0.4, grime: 0.4, ink: 1.3 * s + 0.4, spec: [`M${f(cx - 8 * s)} ${f(y - 3 * s)} L${f(cx + 40 * s)} ${f(y - 3 * s)}`], specOp: 0.5, specW: 1 * s,
    decals: `<circle cx="${f(cx + 10 * s)}" cy="${f(y)}" r="${f(2.4 * s)}" fill="#6a3a22" opacity="0.7"/>` });
}

module.exports = { anvil, mortar, book, charter, cask, chalice, key, loaf, candle, bottle, tools, bowl, bandage, basin, woundMan, shadow };
