'use strict';
const BM = require('../parts_bm'), { hy } = require('../r2kit');
module.exports = () => { const C = hy.card('bm_thrust', { land: [600, 260] }); BM[process.env.PL](C, { eyes: [[150, 330, 1], [300, 350, 0.9]] }); if (process.env.PL === 'woodYard') { BM.kite(C, [300, 150], [360, 420], 90); BM.roundShield(C, [700, 320], 130, { cleft: { x: 0.1, d: 0.5 } }); BM.backHim(C, [930, 330], 1.2); } return C.svg(); };
