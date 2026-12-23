'use strict';
// Sinker. On a fishing quay the Billman has his bill high over his head, about to bring it down on a foe; behind him he clips a lead sinker as big as a head round the haft under the blade, so that its weight goes into the blow.
// Anchor: the sinker under the bill's head, his two hands on it. Layers: harbour -> nets -> foe -> bill, Billman -> sinker -> him, hands -> clasp.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_lend_weight', { land: [780, 180] }), lit = '#ffe8bc'; D.netQuay(C, {}); D.netRail(C, 20, 150, 300, 478);
  const F = B.foe(C, [176, 592], 508, 1, { bend: [6, 2, -8, -20, -28], dy: [0, 0, 2, 4, 8], head: -10, L: [640, 260], lit, eyes: 'wide', seed: 5 }); V.shade(C, 176, 594, 110, 12, 0.5);
  V.dagger(C, F, F.sh(-1), [96, 336], [70, 440], 98, 110, 0.95); F.arm(F.sh(1), [282, 300], [262, 192], 'open');
  const b = BM.bill(C, [336, 150], [930, 60], { side: -1, k: 0.84, hk: 1.4 }), P = BM.man(C, { at: [566, 396], scale: 0.82, mirror: true, pose: { torso: 2, head: 2 }, feet: { n: [660, 574], f: [474, 576] }, bill: b, n: 0.44, f: 0.2, lit, dx: -5, noBill: true, el: { n: -1, f: -1 } });
  BM.shade(C, 566, 592, 130); P.put(); b.put(); P.over(['fist_f', 'fist_n']);
  const h = b.haft(0.985), c = [h[0] - 2, h[1] + 124];
  const R = M.monk(C, { torso: -2, head: -8 }, { at: [908, 366], scale: 0.84, mirror: true, lit: { rim: lit }, legs: { n: { a: [990, 556] }, f: { a: [844, 558] } } }, { n: { to: [c[0] + 2, c[1] + 62], flat: true, point: 186, cup: 0.6, bend: 1, drop: 36, len: 1.12 }, f: { to: [h[0] + 26, h[1] + 34], grip: -90, bend: -1, len: 1.06, drop: 34 } });
  R.shadow(990, 580, 70); R.shadow(844, 582, 70); V.bright(C, 1.12, () => R.draw()); b.head(); const s = D.leadSinker(C, h, c, 47); s.clasp(); V.bright(C, 1.12, () => { R.top('f', ['hand']); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
