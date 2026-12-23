'use strict'; const K = require('../r2kit'), BM = require('../parts_bm'), W = require('../parts_bw'), U = require('../parts_du2'), Z = require('../parts_pv3'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_thrust', { land: [600, 260] }); C.raw('<rect width="1120" height="612" fill="#7a7468"/>');
 const R = U.fit(C, 'alchemist', {}, { at: [200, 380], scale: 0.85, hide: [] }, { feet: { n: [150, 580], f: [260, 580] } }); BM.litUp(C, () => R.draw(), {});
 const P = Z.him(C, {}, { at: [480, 380], scale: 0.85 }, { feet: { n: [430, 580], f: [540, 580] } }, { bow: true }); P.put();
 const b = BM.bill(C, [800, 900], [830, -500], { side: 1, k: 2.6 }); BM.man(C, { at: [700, 1400], scale: 3.1, feet: { n: [130, 2580], f: [270, 2580] }, bill: b, n: 0.5, f: 0.75 }).put(); return C.svg(); };
