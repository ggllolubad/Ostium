'use strict';
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f } = K;
module.exports = () => { const C = hy.card('el_soot', { land: [760, 330], course: 'water' }); P.inkDefs(C);
  const poses = JSON.parse(process.env.PZ || '[{}]');
  poses.forEach((pz, i) => { const o = { hide: pz._hide || ['sign', 'book'] }; const p = Object.assign({}, pz); delete p._hide; const R = EL.hero(C, p, [140 + i * 260, 360], 0.62, o); R.put();
    for (const k of ['thumb', 'index', 'little']) { const q = R.tipOf(k); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`); } const g = R.grip(); C.raw(`<circle cx="${f(g[0])}" cy="${f(g[1])}" r="3" fill="#f0f"/>`); });
  return C.svg(); };
