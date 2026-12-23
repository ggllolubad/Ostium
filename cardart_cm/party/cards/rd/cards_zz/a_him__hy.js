'use strict'; const K = require('../r2kit'), BM = require('../parts_bm'), W = require('../parts_bw'), V2 = require('../parts_vs2'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_thrust', { land: [600, 260] }); C.raw('<rect width="1120" height="612" fill="#7a7468"/>');
 const b = BM.bill(C, [300, 590], [330, 20], { side: 1, k: 0.85 }); BM.man(C, { at: [200, 380], scale: 0.85, feet: { n: [130, 580], f: [270, 580] }, bill: b, n: 0.5, f: 0.75 }).put();
 const v = V2.monk(C, { torso: 0, head: 0 }, { at: [470, 380], scale: 0.8, lit: { dx: 6, rim: '#ffd8a0' }, legs: { n: { a: [440, 570] }, f: { a: [520, 570] } } }, { n: { to: [560, 330], open: true, bend: 1, spread: 0.3 }, f: { to: [580, 300], open: true, bend: 1, spread: 0.3 } }); v.draw();
 const B = W.him(C, { torso: 0, head: 0 }, { at: [720, 400], scale: 0.85, door: true, feet: { n: [670, 580], f: [780, 580] } }, { n: { to: [640, 420], grip: -90 } }); B.draw();
 const D = BM.duel(C, { torso: 0 }, { at: [960, 390], scale: 0.85 }, { n: [1040, 330], f: [1040, 380], feet: { n: [920, 580], f: [1010, 580] } }); D.put(); return C.svg(); };
