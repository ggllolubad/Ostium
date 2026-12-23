'use strict';
// Tasting Spoon (builder AR, 2026-12-23; the old picture kept: close, he tastes and pulls a face). A manor kitchen by day: the brew simmers in its pot at the right -> he has a spoonful of it at his lips, handle in his near fist
// -> brows down, eye screwed shut, tongue out: it is vile. The used flask hangs in his far fist. Layers: kitchen, hearth -> pot, steam -> him -> flask, spoon (in his hands) -> the face.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), PV = require('../parts_pv'), Z = require('../parts_al6'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_tasting_spoon', { land: [560, 240] }), lit = '#ffdca0';
  const c = AR.chamber(C, { v: [420, 250], H: 1.45, zb: 3.6, hw: 3, h: 2.75, wall: 'plaster', col: '#a08c6c', floor: 'flags', fcol: '#6e5c46', L: [1.6, 1.4, 2.6], warm: '#ffc27a', wins: [{ x: -1.75, y: 1.2, w: 0.8, h: 1.0, sky: ['#b8c4c0', '#f4e6bc'], bars: [3, 4], glow: 170 }], seed: 7, spill: 0.06 });
  A.hearth(C, 880, 380, 520, { h: 330, seed: 5, glow: 1 }); AR.jars(C, c, 0.36, 1.02, 1.95, 3.45, { seed: 8 });
  // the pot on its trivet before the fire
  PV.halo(C, [880, 520], 260, 0.7, '#ff9438'); const m = [862, 398], R = 128; A2.tornFire(C, [A.ribD([[760, 606], [860, 600], [970, 606]], [6, 18, 6], 30, 0.3, 4), A2.tongue([800, 604], -100, 60, 14, 20, 3), A2.tongue([850, 604], -86, 74, 16, -20, 5), A2.tongue([900, 604], -80, 62, 15, 20, 7), A2.tongue([946, 604], -66, 52, 12, -20, 9)], [], { seed: 4, warp: 26, r: [4, 10, 18], cols: ['#c04c12', '#f09028', '#ffd060', '#fffbe4'], eat: 0.2, glow: 0.5 });
  AR.cauldron(C, m, R, { h: 1.22, col: '#36322f', lite: '#8c7c6c', brew: '#8a5424', hi: '#f0b468', rings: [[-0.2, 0.1, 0.34], [0.45, -0.2, 0.2]], seed: 6, legs: true });
  for (const [x, h, s] of [[820, 190, 3], [890, 240, 6], [930, 160, 9]]) PV.steamJet(C, [[x, 392], [x - 14, 392 - h * 0.35], [x + 12, 392 - h * 0.7], [x - 6, 392 - h]], 14, 46, { op: 0.34, seed: s });
  // him: the spoon level from his near fist to his lips
  const o = { at: [362, 632], scale: 1.52, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, pose = { torso: -4, head: 4 }, R0 = M4.man(C, pose, o, {}), lip = R0.P('head', [357, 266]), fist = [lip[0] + 150, lip[1] - 10];
  const spoon = X => { const u = [lip[0] - fist[0], lip[1] - fist[1]], l = Math.hypot(...u), e = [u[0] / l, u[1] / l], n = [-e[1], e[0]], q = (t, w) => [fist[0] + e[0] * t + n[0] * w, fist[1] + e[1] * t + n[1] * w], HO = { col: '#a8743a', dark: '#3a1e08', lite: '#f2cc94', lx: 1, w: 3.4 }, Lb = 40, bc = l - Lb * 0.9;
    A.tube(X, [q(-74, 3), q(0, 0), q(bc - Lb * 0.8, 0)], 15, 10, HO); X.raw(`<circle cx="${f(q(-76, 3)[0])}" cy="${f(q(-76, 3)[1])}" r="8" fill="#8a5a2a" stroke="${INK}" stroke-width="2.6"/>`);
    const egg = (k, dy = 0) => Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 6.2832, x = Math.cos(t), y = Math.sin(t) * (0.72 + 0.28 * x); return [q(bc + x * Lb * k, 0)[0], q(bc + x * Lb * k, 0)[1] + y * 17 * k + dy]; });
    X.raw(`<path d="${smooth(egg(1, 6), true, 0.9)}" fill="#5a3412" stroke="${INK}" stroke-width="4"/><path d="${smooth(egg(1), true, 0.9)}" fill="#dcaa68" stroke="${INK}" stroke-width="3"/><path d="${smooth(egg(0.82, 1), true, 0.9)}" fill="#7a4418"/><path d="${smooth(egg(0.7, 2), true, 0.9)}" fill="#3e1e08"/>`); Z.line(X, [q(bc - 12, -1), q(bc + 6, -2)], 3, '#f4c890', 0.8); };
  const R1 = M4.man(C, pose, o, { f: { to: [572, 474], grip: -92, front: true, held: X => AR.flaskL(X, [577, 440], 1.05, { liq: '#8a5424', level: 440 + 116, cork: false, tint: '#dce8e2' }) }, n: { to: fist, grip: -6, held: spoon }, last: X => AR.grimace(X, R0) }); R1.put();
  return C.svg(); };
