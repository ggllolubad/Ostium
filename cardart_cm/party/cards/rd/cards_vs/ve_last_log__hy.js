'use strict';
// Last Log (repair 2026-12-22). A hut deep in snow, its hearth dead, its basket empty: he swings the last log, still burning, two-handed like a club -> it breaks
// across the foe's shoulder -> bark and coals fly. Anchor: the log. Layers: hut, hearth, basket -> foe -> him -> log -> fists -> fire, coals, bark.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_last_log', { land: [780, 240] }), L = [740, 210], lit = '#ffb468', r = PV.rng11(7); M.snowHut(C, { L });
  PV.cloak(C, { spine: [[790, 640], [800, 540], [822, 446], [856, 382], [876, 350]], k: 1.04, face: -1, head: -20, L, lit, eyes: 'shut', seed: 6, glow: 0.3, far: { el: [970, 520], wr: [1030, 580], hand: 'open' }, near: { el: [990, 440], wr: [1070, 370], hand: 'open', sh: [876, 412] } });
  const a = [474, 300], b = [838, 262], P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ga = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const R = M.monk(C, { torso: 20, head: 0 }, { at: [386, 366], scale: 0.94, legs: { n: { a: [266, 556] }, f: { a: [500, 566] } } }, { n: { to: P(0.08), grip: ga, bend: 1, len: 1.1 }, f: { to: P(0.25), grip: ga, bend: 1, len: 1.25 } });
  R.shadow(386, 600, 170); R.draw(); R.heart('fire', 44, 0.7);
  PV.halo(C, b, 200, 0.8, '#ff9a3a'); PV.arcStreak(C, PV.curve([[640, 40], [760, 70], [820, 150], [836, 230]], 14), 2, 26, { col: '#ffc070', op: 0.5 }); M.log(C, a, b, 27, { char: 0.52, seed: 5 }); R.top('f', ['hand']); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); R.veins('n', 'fire', 0.8);
  PV.flames(C, [[690, 254, -100, 60, 17], [730, 248, -110, 92, 23], [770, 244, -96, 112, 26], [810, 240, -112, 84, 22], [842, 250, -80, 60, 17]].map(([x, y, an, L2, w], i) => ({ b: [x, y], a: an, L: L2, w, s: i % 2 ? 8 : -8, ph: i })), {});
  const h = [852, 292]; PV.halo(C, h, 110, 0.8, '#ffd890'); W.chips(C, h, -30, 18, { spread: 230, R: 170, seed: 5, cols: ['#5a3c26', '#2a1a12', '#8a6440'] }); for (let i = 0; i < 42; i++) { const an = -2.7 + r() * 1.7, k = 50 + r() * 170; PV.fleck(C, [h[0] + Math.cos(an) * k, h[1] + Math.sin(an) * k], 2.4 + r() * 4.4, [Math.cos(an), Math.sin(an)], 4); }
  return C.svg();
};
