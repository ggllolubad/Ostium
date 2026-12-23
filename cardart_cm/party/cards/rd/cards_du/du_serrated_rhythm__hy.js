'use strict';
// Bonesaw (batch du-b2, 2026-12-22). The deck of a ship in a seaway. The foe has got its axe haft across to stop him -> his saw-toothed blade is down on it, both hands' weight behind, and ripping through -> pale sawdust streams off the teeth, the wood is half gone, and the glove behind it is opened too.
// Anchor: the teeth in the haft. Layers: sea, deck -> foe -> haft -> him, saw -> fist, dust, blood.
// Repair 2026-12-22: the teeth lie in the foe's forearm; dust and blood both start at that cut.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), W = require('../parts_bw'), B = require('../parts_bw3'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du4'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_serrated_rhythm', { land: [640, 260] }), L = [560, 60], lit = '#f0f4e0'; T.shipDeck(C);
  const M = Y.foe(C, [[966, 592], [960, 486], [942, 386], [918, 288], [894, 228]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12 });
  // its axe arm thrown up behind it; its other arm flung out to ward him off: the saw lies across that forearm, teeth down in it
  M.axe([958, 306], [1036, 286], [1034, 194], -96, 100, 74, -1, 74); const el = [866, 330], wr = [690, 474]; F6.boneDust(C, [758, 388], 150); M.arm([922, 322], el, wr, 'open');
  const g = [474, 286], a = 16.5, L0 = 436, o = { at: [300, 366], scale: 1.0, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [176, 430], 600);
  const R = U.fit(C, 'duelist', { torso: 26, head: -14, cape: 26, sash: 20 }, o, { n: g, f: [180, 210], feet: { n: [424, 566], f: [160, 568] } }); F6.him(C, R, { dx: 6, dy: 5, rim: '#f0f4e0' });
  F6.boneSaw(C, g, a, L0, [el, wr], 28, { w: 19 }); U.rapier(C, g, a, 60, { k: 1.05, part: 'hilt' }); F6.over(C, R, ['hand_n']);
  return C.svg();
};
