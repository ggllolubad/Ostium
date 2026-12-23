'use strict';
// Fen Rot (SC, 2026-12-23). The landing of a stilt hut at dusk, its door lit behind him. The Billman has sat down on the edge and pulled one boot off -> he turns it over: far more brown fen than a boot can hold runs out of it, weed and all -> and on his wet stocking, from the toes to the knee, toadstools have grown.
// Medium, whole figure seated. Anchor: the stocking foot on its post. Layers: fen, huts -> wall, landing, step -> post -> him (without the near shin) -> landing again under his seat -> near knee, stocking, toadstools -> boot -> fist -> water.
const K = require('../r2kit'), BM = require('../parts_bm'), A = require('../parts_al'), X = require('../parts_sh3'), { H, G } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_mire', { land: [610, 420] }), c = X.fenLanding(C), lit = '#ffe0a0';
  G.line(C, [[128, 58], [176, 56]], 8, '#1a120a'); H.lampOn(C, [172, 60], 92, 0, { glow: 0.6 });
  const an = [548, 484], b = [622, 202]; c.post(-0.045, 1.95, 0.175, 0.17);
  const M = BM.man(C, { at: [384, 368], scale: 1.0, noBill: true, pose: { torso: 5, head: 14 }, feet: { n: an, f: [474, 476] }, hide: ['shin_n', 'foot_n'], n: b, f: [572, 342], lit, dx: -5 });
  G.shade(C, 486, 504, 60, 8, 0.7); X.halo(C, 0.3, () => M.put());
  X.clip(C, 'M296,410L438,410L406,458L406,640L296,640Z', () => { c.land(); C.raw(`<ellipse cx="372" cy="410" rx="66" ry="17" fill="#000" opacity="0.62" ${X.blur(C, 7)}/>`); H.moss(C, [c.P(-1.0, 0.46, 1.49), c.P(-0.7, 0.45, 1.49), c.P(-0.36, 0.46, 1.49)], 16, { seed: 8 }); });
  const k0 = M.J('shin_n'), kn = [k0[0] + 6, k0[1] + 2], Z = X.stocking(C, [kn[0] + 3, kn[1] + 16], an, -14, [31, 30, 22, 19], { L: 86 });
  { const x = kn[0], y = kn[1], d = X.S([[404, 366], [440, 344], [x - 26, y - 34], [x + 8, y - 36], [x + 32, y - 20], [x + 40, y + 6], [x + 36, y + 36], [x + 33, y + 50], [x - 30, y + 48], [x - 34, y + 34], [x - 60, y + 42], [410, 410]], true, 0.75); X.body(C, d, { col: '#5c4630', dark: '#140c06', lite: '#e0b888', w: 5, r: 15, sh: [2, 10] }); for (const q of [[[x - 34, y + 34], [x - 18, y + 20], [x + 6, y + 10]], [[x - 34, y + 30], [x - 26, y + 8], [x - 18, y - 10]], [[x + 34, y + 30], [x + 16, y + 32], [x - 6, y + 26]], [[430, 372], [452, 380], [480, 378]]]) G.line(C, q, 3, '#1a0f08', 0.75);
    const g = [[x - 32, y + 44], [x - 10, y + 51], [x + 14, y + 52], [x + 35, y + 46]]; G.line(C, g, 15, '#120a06'); G.line(C, g, 9, '#8c3a26'); G.line(C, g.map(e => [e[0], e[1] - 2]), 2, '#e09070', 0.6); }
  // the rot: threads through the wool, and what has grown on them
  const { P, F } = Z; for (const q of [[P(0.3, 0.2), P(0.5, -0.1), P(0.75, 0.2), P(0.98, -0.1), F(0.2, -0.2), F(0.5, 0.2)], [P(0.5, -0.1), P(0.62, 0.6), P(0.8, 0.7)], [P(0.98, -0.1), F(0.0, 0.5), F(0.2, 0.9)]]) { G.line(C, q, 7, '#6c7c24', 0.4); G.line(C, q, 2.4, '#3c4412', 0.8); }
  const T = [[F(0.92, 0.2), -62, 26, 30], [F(0.7, 0.0), -84, 42, 44], [F(0.52, -0.2), -100, 22, 24], [F(0.24, -0.5), -58, 34, 38], [P(0.72, -0.9), -18, 30, 34], [P(0.5, -0.95), -2, 40, 46], [P(0.34, -0.9), -30, 22, 24], [P(0.62, 0.9), 196, 24, 28]];
  for (const [p, a, h, w] of T) { C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${w * 0.24}" ry="${w * 0.18}" fill="#1c1c08" opacity="0.7"/>`); A.toadstool(C, p, a, h, w, { cap: '#b8602a', dark: '#4a1c0a' }); }
  M.over(['arm_n', 'spaulder']); const B = X.oldBoot(C, b, 0.62, 152, -1); M.over(['fist_n']);
  X.spew(C, X.lerp(B.mouth[1], B.mouth[0], 0.12), X.lerp(B.mouth[1], B.mouth[0], 0.8), [4.6, 3], 572, { seed: 5, n: 120, w: 2.6, spread: 0.4, g: 10, wave: 3.2, cols: ['#cdb87c', '#7a6832', '#54481f', '#16120a'], bd: 0.95, foam: ['#d4c490', '#6c5c30', '#f0e4b8'] });
  H.strands(C, [B.mouth[0], X.lerp(B.mouth[0], B.mouth[1], 0.5), B.mouth[1]], 66, { n: 6, w: 7, seed: 7 }); H.rings(C, [716, 576], 74, 0.2, 2, { w: 3.4, seed: 5, col: '#e0d098' });
  return C.svg(); };
