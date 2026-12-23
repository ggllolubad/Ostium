'use strict';
const K = require('../r2kit'), W = require('../parts_bw'), U = require('../parts_du2'), BM = require('../parts_bm'), G = require('../parts_pv4'), M2 = require('../parts_el2'), Q = require('../parts_or4'), VE = require('../parts_ve4'), PV=require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('swap', { land: [560, 300] }); C.raw('<rect width="1120" height="612" fill="#8a7a60"/>');
  const s = 0.72, y = 330;
  { const R = W.him(C, { torso: 4, head: 0 }, { at: [90, y], scale: s, feet: { n: [70, y + 200], f: [120, y + 200] } }, { n: { to: [150, 250], grip: -60, mace: true }, f: { to: [170, 330], grip: 0 } }); K.lit(C, () => { R.draw(); R.top('n', ['fore', 'hand']); }); }
  { const R = U.fit(C, 'duelist', { torso: 4 }, { at: [260, y - 8], scale: s, hide: ['rapier', 'dagger'] }, { n: [330, 230], f: [320, 330] }); K.lit(C, () => R.draw()); }
  { const b = BM.bill(C, [360, 420], [480, 120], { side: 1, k: 0.77, hk: 1.3 }); const P = BM.man(C, { at: [420, y], scale: s, bill: b, n: 0.3, f: 0.6, feet: { n: [390, y + 170], f: [450, y + 170] } }); P.put(); }
  { const R = G.man(C, {}, { at: [560, y], scale: s }, { n: { to: [620, 330] }, f: { to: [640, 260] } }); R.put ? R.put() : R.draw(); }
  { const m = M2.mage(C, { torso: 0, head: 0 }, { at: [700, y], scale: s }, { n: { to: [770, 330], grip: 0 }, f: { to: [780, 250], open: true } }); m.draw(); m.eye(); m.top('n'); }
  { const R = Q.seer(C, { at: [830, y - 10], scale: s }, { n: { to: [900, 340], hand: 'fist' }, f: { to: [920, 260], hand: 'pinch' } }); R.draw(); }
  { const v = VE.monk(C, { torso: 0, head: 0 }, { at: [950, y - 14], scale: s }, { n: { to: [1000, 330], grip: 0 }, f: { to: [1030, 250], open: true } }); v.draw(); v.top('n'); }
  { const R = U.fit(C, 'hexweaver', { torso: 8 }, { at: [1050, y + 20], scale: s, hide: ['pin', 'poppet'] }, { n: [1090, 330], f: [1105, 270] }); K.lit(C, () => R.draw()); }
  return C.svg(); };
