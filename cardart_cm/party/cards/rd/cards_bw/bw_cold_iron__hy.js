'use strict';
// Cold Iron. Chain: a chain is drawn across the way and the padlock snapped shut on it -> the lock and the chain are
// furred with rime -> beyond it the foes stand crusted with frost, and their cold is what feeds the iron (Block per
// Frost on all foes): frost runs along the chain from them to the lock.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_cold_iron', { land: [560, 220], course: 'frost' }); P.inkDefs(C);
  // the foes beyond the chain, rimed
  const Fs = [hy.foe(C, 'stand', { at: [880, 610], h: 420, back: true }), hy.foe(C, 'stand', { at: [1030, 610], h: 460, back: true }), hy.foe(C, 'stand', { at: [130, 610], h: 430, back: true })];
  for (const F of Fs) P.frostFoe(C, F);
  const id = 'bw_cold_iron', at = [520, 330], h = 360, sh = P.objFr(id, at, h, 0, [0.37, 0.03]);
  // the chain: links from off the left edge to the shackle, and on from it off the right edge, sagging
  const link = (p, a, k) => P.at(C, p, a, 1, C2 => { C2.cel(`M-22,0A22,12 0 1,1 22,0A22,12 0 1,1 -22,0ZM-12,0A12,4 0 1,0 12,0A12,4 0 1,0 -12,0Z`, k % 2 ? '#7a7e86' : '#8e929a', { w: 3.5, tone: 0.2, light: 'M-20,-6L20,-6L20,-2L-20,-2Z' }); });
  const chain = (a, b, sag) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34); for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag]; const t2 = Math.min(1, t + 0.02), p2 = [a[0] + (b[0] - a[0]) * t2, a[1] + (b[1] - a[1]) * t2 + Math.sin(Math.PI * t2) * sag]; link(p, Math.atan2(p2[1] - p[1], p2[0] - p[0]) * 180 / Math.PI + (i % 2 ? 0 : 0), i); } };
  chain([-30, 150], [sh[0], sh[1] + 6], 40); chain([sh[0], sh[1] + 6], [1150, 140], 40);
  K.obj(C, id, { at, h });
  // rime on the lock and along the chain toward the foes
  // rime on the lock where it would lie: along its shoulders either side of the shackle, its underside, and down its sides
  const body = { keep: (x, y) => y > 0.36 };
  P.rimeOn(C, id, at, h, 0, 'top', 0, 0.22, 14, body); P.rimeOn(C, id, at, h, 0, 'top', 0.78, 1, 14, body);
  P.rimeOn(C, id, at, h, 0, 'bottom', 0.05, 0.95, 12); P.rimeOn(C, id, at, h, 0, 'left', 0.45, 0.9, 10); P.rimeOn(C, id, at, h, 0, 'right', 0.45, 0.9, 10);
  P.rimeOn(C, id, at, h, 0, 'top', 0.3, 0.7, 10, { keep: (x, y) => y < 0.36 });
  P.rime(C, [[0, 160], [200, 186], [sh[0] - 30, sh[1] + 10]], 10); P.rime(C, [[sh[0] + 30, sh[1] + 10], [800, 178], [1120, 150]], 10);
  return C.svg();
};
