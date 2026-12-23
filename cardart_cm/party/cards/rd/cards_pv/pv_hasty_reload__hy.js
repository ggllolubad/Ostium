'use strict';
// Hasty Reload (repair 2026-12-21). Close at the right, facing left, foes already in the doorway: spanning in a rush, he has let
// the goat's-foot slip -> the string has cracked home, still quivering -> the lever has kicked up out of its hold and its
// edge has opened his knuckles -> and the bolt he had ready is tumbling away in front of him.
// 3D: the bow lies nose-down to the left, its butt against his belly, far fist round the stock; the near fist, up, still has the lever.
// Layers: wall, doorway, foes -> him, bow3 (loosed), string blur -> far fist -> lever -> near fist, blood -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hasty_reload', { land: [420, 300] }), s = 1.06, base = { torso: 6, head: 12 }, o = { at: [858, 496], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: '#ffd09a' } };
  A.stoneRoom(C, { floorY: 486, L: [150, 300], R: 760, warm: '#80582f', cold: '#141010', seed: 71, bw: 100, bh: 48 });
  A.doorLit(C, { x0: 34, x1: 308, y0: 78, y1: 204, fy: 490, spill: 120, lean: 60 });
  A.cloak(C, { spine: [[232, 512], [232, 430], [230, 340], [234, 272], [242, 230]], k: 0.54, face: 1, head: 4, L: [150, 200], lit: '#ffc070', eyes: 'slit', seed: 3, glow: 0.3, rimW: 2.6 }); V.longBlade(C, [313, 198], [334, 106], 5.4); { const c = { col: '#0c0908', rim: '#ffc070', op: 0.85, drop: 0, lw: 2.6 }; A.sleeve(C, [250, 292], [310, 284], [311, 216], 0.56, { ...c, hand: null }); A.gripFist(C, [313, 202], [0.21, -0.98], 0.56, c); }
  A.cloak(C, { spine: [[96, 524], [96, 430], [96, 330], [104, 254], [114, 208]], k: 0.6, face: 1, head: 6, L: [60, 200], lit: '#ffc070', eyes: 'slit', seed: 9, glow: 0.3, rimW: 2.8, near: { el: [58, 372], wr: [96, 420], hand: 'open' } });
  // the bow's line, then both arms solved onto it
  const a = 163 * Math.PI / 180, B = { butt: [836, 352], dir: [Math.cos(a), Math.sin(a)] }, b3 = { s, state: 'loosed', cant: 46, span: 1.12 }, X = G.bow(C, B, b3), hn = [668, 270];
  const ld = [-0.72, -0.694], lever = () => { C.raw('<g filter="url(#fig)">'); A.goatLever(C, hn, ld, 132, { k: 1.18 }); C.raw('</g>'); };
  G.man(C, base, o, { f: { hand: 'cradle', stock: X.hold(1.35) }, n: { to: hn, hand: 'fist', grip: Math.atan2(ld[1], ld[0]) * 180 / Math.PI }, mid: H => { H.back('f'); H.card(X.back); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.fore('n'); Q6.bright(C, () => H.back('n'), 1.7, 0.05); H.card(lever); Q6.bright(C, () => H.hand('n'), 1.75, 0.05); } }).put();
  // the string still quivering: pale ghosts of it either side of its line
  { const t0 = X.tip(-1), t1 = X.tip(1), m = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2]; for (const [k, op] of [[-34, 0.5], [-20, 0.6], [22, 0.55], [38, 0.4]]) C.raw(`<path d="M${t0.map(f)}Q${f(m[0] + X.u[0] * k * 1.6)},${f(m[1] + X.u[1] * k * 1.6)} ${t1.map(f)}" stroke="#f4e8c8" stroke-width="2.6" fill="none" opacity="${op}"/>`); }
  // the lever: kicked up, its fork off the string, the sweep it made behind it
  const tipL = [hn[0] + ld[0] * 200, hn[1] + ld[1] * 200], st = X.P(2.5, 26, 0);
  { const q = A.curve([st, [st[0] - 74, st[1] - 60], [tipL[0] - 62, tipL[1] + 80], [tipL[0] - 26, tipL[1] + 20]], 24); for (const [d, w, op] of [[0, 9, 0.5], [16, 5, 0.38], [-14, 4, 0.3]]) { const L2 = [], R2 = []; q.forEach((p, i) => { const k = w * Math.sin(Math.PI * Math.min(1, i / 24 * 0.9 + 0.05)); L2.push([p[0] + d - k / 2, p[1]]); R2.unshift([p[0] + d + k / 2, p[1]]); }); C.raw(`<path d="${K.smooth([...L2, ...R2], true, 0.7)}" fill="#ffe8c0" opacity="${op}"/>`); } }

  // the knuckles laid open: a red gash across them, blood thrown the way the lever went and running down his wrist
  { const k0 = [hn[0] - 13, hn[1] - 2], r = A.rng11(5); V.run(C, [656, 286], 62, 5, 3); V.run(C, [667, 287], 34, 3.6, 8); for (const [x, y, w, h] of [[663, 259, 6, 4], [664, 268, 7.5, 4.6], [662, 277, 6, 4]]) C.raw(`<path d="${K.smooth([[x - w, y - 1], [x - w * 0.3, y - h], [x + w * 0.6, y - h * 0.5], [x + w, y + h * 0.4], [x + w * 0.1, y + h * 0.7], [x - w * 0.6, y + h]], true, 0.6)}" fill="#b01e12" stroke="#3a0605" stroke-width="1.5"/>`); C.raw('<path d="M660,263Q654,268 656,275M661,272Q655,279 655,288M663,281Q666,285 667,289" stroke="#a51a10" stroke-width="4" fill="none" stroke-linecap="round"/>'); for (let i = 0; i < 15; i++) { const an = -2.5 + (r() - 0.5) * 1.5, d = 40 + r() * 105, p = [k0[0] + Math.cos(an) * d, k0[1] + Math.sin(an) * d + d * d * 0.0012]; if (Math.abs((p[0] - hn[0]) * ld[1] - (p[1] - hn[1]) * ld[0]) < 24) continue; P.bloodDrop(C, p, 2.6 + r() * 3.6); } }
  // the bolt, tumbling: end over end in front of him, the turn it has made shown by two arcs and a ghost of itself
  { const c = [390, 398], an = 58 * Math.PI / 180, d = [Math.cos(an), Math.sin(an)], L = 218, d0 = [Math.cos(an - 0.62), Math.sin(an - 0.62)]; 
    for (const [R0, a0, a1, w] of [[124, 1.62, 2.3, 5], [140, 1.7, 2.2, 3], [124, -1.52, -0.86, 5], [140, -1.42, -0.95, 3]]) { const q = Array.from({ length: 9 }, (_, i) => { const t = a0 + (a1 - a0) * i / 8; return [c[0] + Math.cos(t) * R0, c[1] + Math.sin(t) * R0]; }); C.raw(`<path d="${K.smooth(q, false, 0.9)}" stroke="#ffe8c0" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.5"/>`); }
    C.raw('<g filter="url(#fig)">'); A.bolt(C, [c[0] + d[0] * L / 2, c[1] + d[1] * L / 2], d, L, { w: 16, head: 'heavy', vane: '#f0e4c0' }); C.raw('</g>'); C.raw(`<ellipse cx="${c[0] + 20}" cy="560" rx="66" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  return C.svg();
};
