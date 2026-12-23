'use strict';
// Fire Pot, fl_firepot (B+ pass 2026-12-22). Inside a stockade by night. From the fighting-walk at the back he has just thrown it -> a round clay pot, burning rag still in its neck, breaks on the foe's shoulder ->
// the oil bursts there as one lopsided splash and runs down that side in streaks of unlike length; the pieces and burning gouts fly outward from it. Layers: stockade -> him -> foe -> fire -> pot pieces -> gouts.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_firepot', { land: [420, 260] }), c = A3.palisadeYard(C), lit = '#ffb068', r = PV.rng11(5), rb = (q, w, sd = 4) => A.ribD(q, w, 34, 0.25, sd), T = (p, a, l, w, b, s) => A2.tongue(p, a, l, w, b, s);
  const bd = c.P(2.2, c.wy + 0.09, 3.62), sc = 0.46, o = { at: [bd[0] + 6, bd[1] - 283 * sc], scale: sc, fore: [1, 1.3], mirror: true, hide: ['apron'], lit: { dx: -4, dy: 3, rim: lit } }, pose = { torso: 24, head: -4, thigh_n: 18, shin_n: 10, thigh_f: -30, shin_f: 32 };
  for (const [x, w] of [[-52, 25], [42, 27]]) C.raw(`<ellipse cx="${f(bd[0] + x)}" cy="${f(bd[1] + 1)}" rx="${w}" ry="4.6" fill="#000" opacity="0.7" filter="url(#soft)"/>`);
  M4.man(C, pose, o, { f: { to: [o.at[0] - 84, o.at[1] - 40], hand: 'open', front: true }, n: {} }).put();
  const G = [480, 330]; PV.halo(C, G, 460, 0.75, '#ff8a34'); A2.shadow(C, 330, 600, 190, 16);
  const M = PV.cloak(C, { spine: [[424, 800], [386, 620], [330, 450], [277, 341], [260, 305]], k: 0.98, face: 1, head: -16, L: G, lit, eyes: 'wide', seed: 5, glow: 0.4, shadow: false }); A5.foeArm(C, M, [262, 352], [186, 424], [130, 340], 0.98, { flip: true });
  const s = M.at(20.5, 0.72), on = (i, o) => M.at(i, o);
  const FC = { cols: ['#8a3410', '#dc6a1c', '#f8ac44', '#fff0b8'], r: [3.4, 9, 16], glow: 0.5, warp: 24, eat: 0.5 };
  // its other arm, thrown out to catch itself: whole and dark, from the shoulder; the fire is laid over its root
  A5.foeArm(C, M, [348, 372], [462, 436], [536, 510], 1.0, { col: '#0d0907', rim: lit });
  // the splash sits on the one shoulder and all of it goes down that side; what leaps up leans away with it. No level run may cross an upright one here.
  A2.tornFire(C, [rb([on(23, 0.5), on(20.5, 0.72), on(17.5, 0.95)], [16, 38, 24], 4), rb([on(20, 0.86), on(15, 0.98), on(9, 0.94), on(3, 0.98)], [28, 20, 13, 3], 6), rb([on(19.5, 0.66), on(16, 0.62), on(12.5, 0.56)], [22, 13, 3], 7), rb([on(20, 0.44), on(17.4, 0.32), on(15.6, 0.3)], [15, 8, 2], 3), rb([on(12, 0.86), on(8, 0.68), on(6, 0.66)], [10, 7, 2], 5), T([s[0] + 14, s[1] - 26], -74, 150, 25, 26, 3), T([s[0] + 34, s[1] - 12], -50, 178, 27, -24, 5), T([s[0] + 46, s[1] + 8], -24, 112, 19, 24, 7), T(on(13, 0.98), -46, 84, 16, 22, 2), T(on(7, 0.96), -58, 62, 13, -20, 8)], [], { ...FC, seed: 5 });
  A2.tornFire(C, [rb([on(20, 0.8), on(15.5, 0.86), on(10, 0.78), on(3.5, 0.84)], [24, 17, 12, 5], 6), rb([on(19.5, 0.6), on(15.5, 0.54), on(11, 0.5)], [20, 12, 4], 7), rb([on(20, 0.42), on(17.6, 0.3), on(15.8, 0.28)], [14, 9, 4], 3), T(on(12, 0.8), -44, 70, 13, 22, 2), T(on(6.5, 0.82), -60, 52, 11, -20, 8)], [], { ...FC, r: [2.6, 6.5, 11], warp: 13, eat: 0, seed: 9 });
  // beyond the fire the same arm again, black against the light (the fire's glow would leave it brown)
  { const id = 'rt' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="418" y1="392" x2="474" y2="436"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="640"><rect width="1120" height="640" fill="url(#${id})"/></mask>`); C.raw(`<g mask="url(#${id}m)">`); A5.foeArm(C, M, [348, 372], [462, 436], [536, 510], 1.0, { col: '#0d0907', rim: lit }); C.raw('</g>'); }
  const P = A3.firePot(C, [s[0] + 40, s[1]], 1.05, 34, { at: { neck: [118, -74], sherds: [[62, 92, 40, [0, 48], [-0.7, 0.95], 8], [150, 26, 62, [36, 98], [0.0, 0.9], 4], [-6, -196, -38, [40, 98], [-0.95, -0.1], 6], [206, -36, 18, [30, 66], [-0.4, 0.3], 9]] } });
  // the rag still burns in the pot's mouth: one flame rooted inside the rim, leaning back from the throw
  { const m = [P.rim[0] + 9, P.rim[1] - 28]; A2.fireBody(C, [rb([[m[0] - 15, m[1] - 9], [m[0], m[1] - 2], [m[0] + 15, m[1] + 9]], [3, 9, 3], 3), T([m[0] - 2, m[1] + 2], -98, 92, 19, 30, 3), T([m[0] + 8, m[1] + 4], -84, 52, 14, 20, 5), T([m[0] - 10, m[1] - 2], -112, 40, 11, 14, 8)], { r: [2.4, 6, 11] }); }
  // burning gouts: thrown clear, each with its own tail, and burning where they fall
  for (const [x, y, u, z, l] of [[s[0] + 262, s[1] - 10, [1, 0.1], 7, 44], [s[0] + 128, s[1] - 196, [0.4, -1], 7, 40], [s[0] + 214, s[1] + 132, [0.8, 0.7], 6, 40], [s[0] + 288, s[1] - 120, [1, -0.5], 6, 36]]) A.fireDrop(C, [x, y], z, u, l);
  // oil alight on the ground: low plain fire standing out of a dark wet patch
  { const HT = ['#963c10', '#dc7420', '#f8b450', '#fff0c0']; for (const [x, y, w, h] of [[660, 584, 46, 74], [790, 570, 24, 44], [452, 602, 30, 44]]) { C.raw(`<ellipse cx="${x}" cy="${y + 6}" rx="${w * 1.3}" ry="${f(w * 0.18)}" fill="#120805" opacity="0.8"/>`); A.blazeAlong(C, [[x - w, y + 4], [x - w * 0.3, y - 2], [x + w * 0.4, y - 1], [x + w, y + 4]], h, w * 0.62, { n: Math.round(w / 3.4), seed: 5 + Math.round(x / 50), lean: 2, spread: 14, stops: [[0, ...HT], [1, ...HT]] }); } }
  for (let i = 0; i < 60; i++) { const a = -2.6 + r() * 3, k = 60 + r() * 260; PV.fleck(C, [s[0] + 20 + Math.cos(a) * k, s[1] + Math.sin(a) * k], 1.6 + r() * 2.8, [Math.cos(a), Math.sin(a)], 3 + r() * 3); }
  return C.svg();
};
