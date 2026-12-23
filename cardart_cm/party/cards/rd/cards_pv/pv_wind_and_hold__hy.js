'use strict';
// Wind and Hold (repair 2026-12-21). Winter daylight in a timbered tower loft, him close at the right, facing left. The bow is wound:
// the windlass is still hooked on at its butt, its two cords run taut to the hooks on the string, the string hard back on the nut, the
// steel bent -> his quarrel already lies in the groove; his near hand is still on the crank, the other holds the stock up: he waits.
// 3D: the bow lies level before him, nose to the left, rolled toward us so its top face, groove, string and nut show.
// Layers: loft, window -> him -> bow3 (spanned, empty) -> windlass cords, drum, cranks -> far fist -> near limb -> bolt -> near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), PR = require('../parts_pvr'), G = S.withG([['far: () => { crank(-1); drumD(-1); }', 'far: () => { drumD(-1); }']]), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_wind_and_hold', { land: [300, 200] }), s = 1.16;
  A.loft(C, { win: [96, 60, 176, 250], seed: 4 });
  const lit = '#e8dcc0', X = G.bow(C, { butt: [806, 404], dir: [-0.998, 0.05] }, { s: 1.16, cant: 58, draw: 1, state: 'loaded', span: 1.12, head: 'heavy', vane: '#f4ead0' }), W = G.windlass(C, X, { turn: 335, k: 1.05, arm: 0.7, grip: 74 });
  G.man(C, { torso: 6, head: 16 }, { at: [902, 512], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: W.gN, hand: 'fist', grip: W.dN }, f: { hand: 'cradle', stock: X.hold(1.95) },
    mid: H => { H.card(() => G.clip(C, 'M0,331H1120V620H0Z', W.far)); H.back('f'); H.card(() => { X.back(); W.cords(); W.body(); }); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.card(() => { G.clip(C, 'M742,331H1000V600H742Z', () => { W.far(); W.cords(); W.body(); }); W.near(); }); H.fore('n'); H.back('n'); H.hand('n'); H.card(() => PR.gloveFist(C, W.gN, W.dN + 180, 1.22, { fa: -62 })); } }).put();
  return C.svg();
};
