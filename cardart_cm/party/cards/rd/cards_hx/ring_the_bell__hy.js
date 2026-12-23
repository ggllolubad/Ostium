'use strict';
// Clapper (ring_the_bell; urgent batch 2026-12-22). Up in the belfry, sunset through the louvres. The great bell hangs still from its beam; she has a cord on the clapper's tail and hauls it back with all her weight,
// about to let it fly -> the foe under the other lip knows, and is scrambling back round the oak post. Anchor: the clapper. Layers: belfry -> beam -> bell -> foe -> post -> clapper, cord -> her -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), PR = require('../parts_pvr'), X = PR.bellUp(), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ring_the_bell', { land: [560, 260] }), L = [560, 300], lit = '#ffc890'; X.belfry(C); X.oakBeam(C, [-20, 34], [1140, 34], 62, { t: 20 });
  const B = X.greatBell(C, [500, 84], 300, 208, 0, { e: 0.2, lx: 1 }), cl = [650, 474]; for (const x of [446, 554]) PV.fbar(C, [[x, 4], [x, 96]], 15, { t: 6 });
  const K2 = PR.clapIn(C, { m: [500, 384], W: 208, e: 0.2, k: 0.9 }, [500, 190], cl, 36, { lx: 1 }), cd = [K2.fl[0] + 2, K2.fl[1] + 2];
  PV.cloak(C, { spine: [[96, 640], [104, 556], [120, 470], [146, 396], [170, 350]], k: 0.92, face: 1, head: -12, L, lit, eyes: 'wide', seed: 5, glow: 0.14, nearTop: true, near: { el: [184, 524], wr: [206, 462], hand: 'open' }, far: { el: [66, 420], wr: [24, 366], hand: 'fist' } });
  const gF = [842, 372], gN = [916, 330], o = { at: [986, 404], scale: 1.08, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }; U.feetShadow(C, [884, 1086], 592); const R = U.fit(C, 'hexweaver', { torso: -28, head: 16, skirt: 24 }, o, { n: gN, f: gF, feet: { n: [876, 566], f: [1076, 566] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffd8a8', solid: 1 });
  // the cord: turned three times round the clapper's tail and knotted, a slight sag, through both fists, its end hanging loose behind the near one
  const hf = R.J('hand_f'), af = U.ang(R.J('forearm_f'), hf), FF = [hf[0] + Math.cos(af * U.D2) * 28, hf[1] + Math.sin(af * U.D2) * 28], hn = R.J('hand_n'), an = U.ang(R.J('forearm_n'), hn), NN = [hn[0] + Math.cos(an * U.D2) * 25, hn[1] + Math.sin(an * U.D2) * 25], t0 = [K2.fl[0] - K2.v[0] * 13, K2.fl[1] - K2.v[1] * 13], m0 = U.L2(t0, FF, 0.5);
  HR.laidRope(C, [NN, [NN[0] + 26, NN[1] + 6], [NN[0] + 40, NN[1] + 46], [NN[0] + 32, NN[1] + 96], [NN[0] + 42, NN[1] + 138]], 12, { frays: [false, true], seed: 8 });
  HR.laidRope(C, [[t0[0] + 14, t0[1] + 2], [m0[0] + 4, m0[1] + 20], FF, U.L2(FF, NN, 0.5), NN], 13, { seed: 5 });
  { const v = K2.v, n = [-v[1], v[0]]; for (const z of [-15, -3, 9]) HR.laidRope(C, [[t0[0] + v[0] * z - n[0] * 15, t0[1] + v[1] * z - n[1] * 15], [t0[0] + v[0] * (z + 5), t0[1] + v[1] * (z + 5)], [t0[0] + v[0] * z + n[0] * 15, t0[1] + v[1] * z + n[1] * 15]], 11, { seed: 3 + z }); HR.laidRope(C, [[t0[0] + 10, t0[1] - 12], [t0[0] + 22, t0[1] - 2], [t0[0] + 14, t0[1] + 12]], 11, { seed: 12 }); HR.laidRope(C, [[t0[0] + 14, t0[1] + 8], [t0[0] + 20, t0[1] + 24], [t0[0] + 14, t0[1] + 40]], 9, { frays: [false, true], seed: 14 }); }
  require('../parts_hxu').farFist(C, R, 1.08, { m: -1 }); HR.wraps(C, hf, af, 15); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
