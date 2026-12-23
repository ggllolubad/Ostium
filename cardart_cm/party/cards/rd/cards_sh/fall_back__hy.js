'use strict';
// Fall Back (SA, 2026-12-22). A stone stair in a great garden, morning. A foe has come up from the gravel and brought its axe down two-handed -> the Pursuivant has already sprung back up two steps, bow still at his shoulder, mantle flying forward -> the axe has bitten into the tread where his foot was: stone breaks, chips fly.
// Wide. Anchor: the treads (cam's top(i)). Layers: garden, stair -> foe -> axe in the stone -> chips -> him.
const K = require('../r2kit'), U = require('../parts_du2'), P4 = require('../parts_pv4'), W = require('../parts_bw'), E8 = require('../parts_el8'), PV = require('../parts_pv'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('fall_back', { land: [600, 470] }), c = G.gardenStair(C), z = 3.5, T = (i, dx = 0) => { const [x, y] = c.top(i); return c.P(x + dx, y, z); };
  const bite = c.P(c.x0 - c.tread * 1.5, c.rise * 2, z), lit = '#fff0c8';
  // the foe, bent over its blow
  const M = E8.foe8(C, c, [1.92, z], { face: -1, bend: [26, 24, 12, -20, -42], dy: [0, 0, 2, 12, 20], head: 14, lit, eyes: 'wide', seed: 5, L: [500, 60] }), k = M.k, Q = (x, y) => M.q(x, y);
  const eye = [bite[0] + 16, bite[1] - 54]; G.stoneGash(C, [bite[0] + 2, bite[1] + 4], 84, -4);
  G.stoneBite(C, [bite[0] - 8, bite[1]], -128, 1.45);
  { const raw = W.battleAxe; W.battleAxe = (...q) => G.clip(C, `M-10,-10H1130V${bite[1] + 3}H-10Z`, () => G.dimmed(C, 0.62, () => raw(...q))); try {
  G.foeAxe(C, M, [bite[0] + 236, bite[1] - 104], eye, { sd: -1, W: 74, h0: 0.14, h1: 0.46, n: { sh: Q(-4, -254), el: Q(-46, -176) }, f: { sh: Q(-52, -258), el: Q(-104, -196) } });
  } finally { W.battleAxe = raw; } }
  const s = c.s(z) * 1.8 / 640, fN = T(4, -0.02), fF = T(6, 0.0), at = [(fN[0] + fF[0]) / 2 - 22, fF[1] - 214 * s];
  const F = U.fit(C, 'pursuivant', { torso: -14, head: 12 }, { at, scale: s }, { feet: { n: [fF[0] - 4, fF[1] - 34 * s], f: [fN[0] + 14, fN[1] - 34 * s - 40] }, heel: { f: -16 } });
  G.shade(C, fF[0] + 6, fF[1] + 1, 50, 8, 0.7); G.shade(C, fN[0] + 14, fN[1] + 1, 40, 6, 0.4);
  P4.bowman(C, F.pose, { at, scale: s, lit: { dx: -6, dy: 4, rim: '#fff4d4' } }, { deg: 22, state: 'loaded' }).put();
  for (const [x, y] of [[306, 319], [309, 238]]) C.raw(`<circle cx="${x}" cy="${y}" r="5" fill="#33261c" ${G.blur(C, 1.6)}/>`);
  return C.svg(); };
