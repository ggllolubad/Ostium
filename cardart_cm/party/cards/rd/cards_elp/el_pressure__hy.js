'use strict';
// scratch probe (not a card): poses from el_work/poses.json drawn in a grid with joint dots
const K = require('../r2kit'), EL = require('../parts_el'), { hy, f } = K;
module.exports = () => { const C = hy.card('el_pressure', { land: [560, 300] });
  const L = JSON.parse(require('fs').readFileSync('/home/claude/cardart_cm/el_work/poses.json', 'utf8'));
  L.forEach((e, i) => { const cx = 140 + (i % 4) * 280, cy = (i < 4 ? 190 : 496), sc = e.sc || 0.44, o = Object.assign({ hide: ['sign', 'book'], rot: 0 }, e.o || {});
    const R = EL.hero(C, e.pose, [cx, cy], sc, o); R.put();
    for (const b of ['hand_f', 'hand_n']) { const q = R.J(b); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="${b === 'hand_f' ? 'red' : 'lime'}"/>`); }
    const g = R.grip(), pm = R.palm(); C.raw(`<circle cx="${f(g[0])}" cy="${f(g[1])}" r="2.5" fill="yellow"/><circle cx="${f(pm[0])}" cy="${f(pm[1])}" r="2.5" fill="cyan"/>`);
    C.raw(`<text x="${cx - 130}" y="${cy - 170}" font-size="13" fill="#fff">${i}: ${(e.n || '')}</text>`); });
  return C.svg(); };
