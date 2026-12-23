'use strict';
// Clapper (ring_the_bell; urgent batch 2026-12-22). Up in the belfry, sunset through the louvres. The great bell hangs still from its beam; she has a cord on the clapper's tail and hauls it back with all her weight,
// about to let it fly -> the foe under the other lip knows, and is scrambling back round the oak post. Anchor: the clapper. Layers: belfry -> beam -> bell -> foe -> post -> clapper, cord -> her -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), PR = require('../parts_pvr'), X = PR.bellUp(), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ring_the_bell', { land: [560, 260] }), L = [560, 300], lit = '#ffc890'; X.belfry(C); X.oakBeam(C, [-20, 34], [1140, 34], 62, { t: 20 });
  const B = X.greatBell(C, [500, 84], 300, 208, 0, { e: 0.2, lx: 1 }), cl = [650, 474]; for (const x of [446, 554]) PV.fbar(C, [[x, 4], [x, 96]], 15, { t: 6 });
  const K2 = PR.clapIn(C, { m: [500, 384], W: 208, e: 0.2, k: 0.9 }, [500, 190], cl, 36, { lx: 1 }), cd = [K2.fl[0] + 2, K2.fl[1] + 2];
  PV.cloak(C, { spine: [[96, 640], [104, 556], [120, 470], [146, 396], [170, 350]], k: 0.92, face: 1, head: -12, L, lit, eyes: 'wide', seed: 5, glow: 0.14, nearTop: true, near: { el: [222, 484], wr: [246, 404], hand: 'open' }, far: { el: [66, 420], wr: [24, 366], hand: 'fist' } });
  const gF = [846, 366], gN = [918, 330], o = { at: [986, 404], scale: 1.08, mirror: true, hide: ['pin', 'poppet'] }; U.feetShadow(C, [884, 1086], 592); const R = U.fit(C, 'hexweaver', { torso: -28, head: 16, skirt: 24 }, o, { n: gN, f: gF, feet: { n: [876, 566], f: [1076, 566] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffd8a8' });
  X.bellRope(C, [cd, U.L2(cd, gF, 0.5), gF, gN], 11, [[gN[0] + 16, gN[1] - 2], [gN[0] + 30, gN[1] + 12]]); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
