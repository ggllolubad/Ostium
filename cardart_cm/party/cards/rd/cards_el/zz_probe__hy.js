'use strict';
const K = require('../r2kit'), CK = require('../../card_kit'), M = require('../parts_el2'), { hy, f } = K;
module.exports = () => { const C = hy.card('zz_probe', { land: [560, 300] }); C.raw('<rect width="1120" height="612" fill="#4a4038"/>');
  const R = M.mage(C, {}, { at: [150, 560], scale: 1.6, course: 'fire', legs: null, bag: false }, { n: { to: [420, 330], open: true, spread: 0.5, bend: 1 }, f: { to: [400, 460], grip: 90 } }); R.draw(); R.veins('n'); R.veins('f'); R.eye();
  const Q = M.mage(C, { torso: 18, head: -14 }, { at: [620, 356], scale: 0.9, course: 'void', legs: { n: { a: [510, 560] }, f: { a: [740, 556] } } }, { n: { to: [790, 300], open: true, spread: 0.6 }, f: { to: [770, 400], grip: 0 } }); Q.draw(); Q.veins('n'); Q.eye();
  const S = M.mage(C, { torso: 10, head: -20 }, { at: [980, 400], scale: 0.9, mirror: true, course: 'lightning', legs: { n: { k: [1000, 540], a: [1100, 556] }, f: { a: [880, 560] } } }, { n: { to: [860, 330], grip: -60 }, f: { to: [860, 180], open: true } }); S.draw(); S.veins('n'); S.eye();
  return C.svg(); };
