'use strict';
// Bonesaw (batch du-b2, 2026-12-22). The deck of a ship in a seaway. The foe has got its axe haft across to stop him -> his saw-toothed blade is down on it, both hands' weight behind, and ripping through -> pale sawdust streams off the teeth, the wood is half gone, and the glove behind it is opened too.
// Anchor: the teeth in the haft. Layers: sea, deck -> foe -> haft -> him, saw -> fist, dust, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), W = require('../parts_bw'), B = require('../parts_bw3'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du4'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_serrated_rhythm', { land: [640, 260] }), L = [560, 60], lit = '#f0f4e0'; T.shipDeck(C);
  const M = Y.foe(C, [[930, 612], [924, 500], [906, 400], [882, 300], [858, 236]], 0.96, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12 });
  M.arm([920, 330], [890, 440], [782, 392], null); M.arm([862, 350], [790, 340], [706, 226], null); W.battleAxe(C, [812, 464], [640, 72], { sd: -1, W: 124 }); M.grip([782, 394], -114); M.grip([708, 226], -114);
  const g = [470, 324], o = { at: [300, 372], scale: 1.0, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [176, 430], 606);
  T.sawBlade(C, g, -5, 372, { w: 19, tooth: 23 });
  const R = U.fit(C, 'duelist', { torso: 26, head: -14, cape: 26, sash: 20 }, o, { n: g, f: [430, 342], feet: { n: [424, 578], f: [160, 580] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#f0f4e0' });
  U.rapier(C, g, -5, 60, { k: 1.3, part: 'hilt' }); R.top(['hand_n']);
  T3.sawdust(C, [744, 318], 112); for (const [x, y, l, w] of [[700, 246, 40, 5], [716, 248, 24, 3.6]]) T3.drip(C, [x, y], l, w, x);
  return C.svg();
};
