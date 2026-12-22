'use strict';
const K = require('../r2kit'), BM = require('../parts_bm'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_thrust', { land: [600, 260] }); C.raw('<rect width="1120" height="612" fill="#8a7a60"/>');
  { const b = BM.bill(C, [40, 420], [560, 300], { side: 1 }), M = BM.man(C, { at: [200, 390], scale: 0.62, pose: { torso: 8 }, feet: { n: [110, 540], f: [290, 540] }, bill: b, n: 0.2, f: 0.5 }); M.put(); }
  { const b = BM.bill(C, [620, 60], [1090, 110], { side: 1 }), M = BM.man(C, { at: [900, 380], scale: 0.62, mirror: true, pose: { torso: -4 }, feet: { n: [980, 540], f: [810, 540] }, bill: b, n: 0.6, f: 0.3 }); M.put(); }
  { const b = BM.bill(C, [560, 590], [760, 330], { side: -1, hk: 1.5 }); b.put(); for (const q of ['spike', 'beak', 'edge', 'hook', 'horn', 'heel']) C.raw(`<circle cx="${b[q][0]}" cy="${b[q][1]}" r="4" fill="red"/><text x="${b[q][0] + 6}" y="${b[q][1]}" font-size="14" fill="#fff">${q}</text>`); }
  return C.svg(); };
