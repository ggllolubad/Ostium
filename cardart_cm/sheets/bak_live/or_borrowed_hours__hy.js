'use strict';
// Borrowed Time (file id or_borrowed_hours; redrawn with the Chronomancer's present figure, 2026-12-22). In a bare stone hall by night a great hourglass, taller than she is, stands with most of its sand still above (the hours not yet run) ->
// she has cracked the upper bulb low in its wall -> the sand runs out there, not down through the neck, into her open hand.
// Anchor: the crack and the run of sand. Layers: wall, floor -> hourglass -> crack -> her far hand on the post -> her -> sand -> her hand, heap.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_ex'), PV = require('../parts_pv'), O = require('../parts_or2'), G = require('../parts_or'), T = require('../parts_tu'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_borrowed_hours', { land: [640, 260] }), lit = '#ffe2a8', L = [700, 220], r = PV.rng11(6); P.inkDefs(C);
  PV.stoneRoom(C, { floorY: 512, L, R: 760, warm: '#8c7a62', cold: '#0e0d14', bw: 118, bh: 54, seed: 9, floorWarm: '#7a664c', floorCold: '#0c0b10' }); PV.halo(C, [780, 220], 380, 0.55, '#ffd890'); C.raw('<ellipse cx="800" cy="590" rx="210" ry="18" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const HG = G.hourglass(C, [800, 596], 576, 320, { sand: { up: 0.66, low: 0.1, fall: 0.1 } }), pr = HG.prof(0.35, -1), crack = [pr[0] + 5, pr[1]];
  for (const t of [0.12, 0.6]) { const q = [0, 0.05, 0.1, 0.15, 0.2].map(d => { const p = HG.prof(t + d, 1); return [p[0] - 22, p[1]]; }); C.raw(`<path d="${smooth(q, false)}" stroke="#fff" stroke-width="7" fill="none" opacity="0.65" stroke-linecap="round"/>`); }
  // the crack: a hole with its edge broken, fine cracks branching from it across the glass
  let d = ''; for (const [a, l] of [[-70, 74], [-28, 96], [12, 80], [48, 58], [96, 46]]) { let p = crack, an = a / 57.3; for (let i = 0; i < 4; i++) { an += (r() - 0.5) * 0.5; const e = [p[0] + Math.cos(an) * l / 4, p[1] + Math.sin(an) * l / 4]; d += `M${p.map(f)}L${e.map(f)}`; if (i === 1) d += `M${e.map(f)}l${f(Math.cos(an + 0.8) * l * 0.26)},${f(Math.sin(an + 0.8) * l * 0.26)}`; p = e; } } C.raw(`<path d="${d}" stroke="#2c3438" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/><path d="${d}" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  C.raw(`<path d="${smooth([[-9, -17], [6, -13], [13, -2], [8, 13], [-6, 17], [-12, 3]].map(([x, y]) => [crack[0] + x, crack[1] + y]), true, 0.3)}" fill="#7a5420" stroke="${INK}" stroke-width="3.4"/>`);
  const palmAt = [crack[0] - 30, crack[1] + 176], post = [672, 206], o = { at: [508, 426], scale: 1.12 }, R = O.orac(C, 'oracle_chronomancer', { torso: 8, head: 2 }, o, { n: palmAt, f: post, open: 'n', wn: -6, sp: 0.2, cu: 0.5, off: [54, -2] });
  C.raw('<ellipse cx="505" cy="600" rx="130" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>'); R.draw({ near: false }); 
  const land = [crack[0] - 42, palmAt[1] - 20];
  const sand = (pts, w0, w1) => { const c = PV.curve(pts, 40), U = [], V = []; c.forEach((p, i) => { const k = (w0 + (w1 - w0) * i / 40) * (0.85 + 0.3 * r()); U.push([p[0] + k, p[1]]); V.unshift([p[0] - k, p[1]]); }); C.raw(`<path d="${smooth([...U, ...V], true, 0.5)}" fill="#ecc878" stroke="#7a5420" stroke-width="2.6"/><path d="${smooth(c.map(p => [p[0] - 1, p[1]]), false)}" stroke="#fff2c8" stroke-width="${f(w0 * 0.6)}" fill="none" opacity="0.85"/>`); for (let i = 0; i < 70; i++) { const p = c[Math.floor(r() * 40)], s = (r() - 0.5) * (w0 + w1) * 2.6; C.raw(`<circle cx="${f(p[0] + s)}" cy="${f(p[1])}" r="${f(1.2 + r() * 1.6)}" fill="#ffe2a0"/>`); } };
  sand([[crack[0] - 2, crack[1] + 4], [crack[0] - 18, crack[1] + 26], [land[0], crack[1] + 80], [land[0], land[1]]], 5, 11);
  R.topN(); C.raw(`<path d="${smooth([[-24, 7], [-14, -5], [0, -13], [13, -6], [23, 7], [0, 11]].map(([x, y]) => [land[0] + x, land[1] + y]), true, 0.6)}" fill="#e8c474" stroke="#6a4818" stroke-width="3"/><path d="M${land[0] - 16},${land[1] - 5}Q${land[0]},${land[1] - 15} ${land[0] + 14},${land[1] - 4}" stroke="#fff2c8" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  for (let i = 0; i < 34; i++) C.raw(`<circle cx="${f(land[0] + (r() - 0.5) * 80)}" cy="${f(land[1] + 14 + r() * r() * 170)}" r="${f(1.3 + r() * 1.7)}" fill="#ffdf98" opacity="0.9"/>`);
  PV.log('or_borrowed_hours', `crack ${crack.map(Math.round)} dn ${Math.round(R.dn || 0)} df ${Math.round(R.F.dn || 0)}`);
  C._R = R; return C.svg();
};
