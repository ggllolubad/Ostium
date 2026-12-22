'use strict';
// Sidestep (batch du-b2, 2026-12-22). A narrow bridge high over a valley at dusk. Three armed foes have him between them and all three blades go in at once -> sword over his chest, sword at his legs, axe where his head was -> he is bent back into the one gap they leave, and they cut only air and each other's way.
// Anchor: him in the gap between blades. Layers: valley, bridge -> far foe -> left and right foes -> him -> blades.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_untouchable', { land: [560, 280] }), L = [560, 200], lit = '#ffdcb0'; T.highBridge(C, { y: 536 });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  const M3 = F([[716, 524], [714, 440], [708, 350], [692, 262], [676, 214]], 0.68, -1, { seed: 7, head: 4 }); M3.arm([676, 296], [640, 372], [664, 424], 'fist');
  const M1 = F([[96, 590], [104, 490], [124, 390], [160, 300], [188, 246]], 0.86, 1, { seed: 3, head: -4 }), M2 = F([[1030, 590], [1022, 490], [1002, 390], [962, 300], [932, 246]], 0.86, -1, { seed: 5, head: 4 });
  const o = { at: [524, 368], scale: 0.86, hide: ['rapier', 'dagger', 'cape'] }, g = [582, 266], fa = [366, 372]; U.feetShadow(C, [470, 640], 566, 0.8);
  const R = U.fit(C, 'duelist', { torso: -46, head: 22, cape: 34, sash: -34 }, o, { n: g, f: fa, feet: { n: [640, 540], f: [482, 540] } }); M1.sword([140, 340], [150, 452], [214, 470], 3, 196, 12); U.rapier(C, g, 24, 176, { k: 1.0 }); K.lit(C, () => R.draw(), { dx: 4, dy: 6, rim: '#ffdcb0' }); R.top(['hand_n']);
  M3.axe([722, 288], [782, 216], [748, 82], -177, 268, 72, -1, 60); M2.sword([980, 340], [894, 300], [812, 236], 186, 330, 13);
  return C.svg();
};
