'use strict';
// World's Weight. In the gate of a great garden a foe strikes at the Duelist; from behind he lets the huge stone globe with the world cut in it roll off his bent shoulders on to the foe, which goes down under it.
// Anchor: the globe on the foe's back. Layers: garden, whole pillar, stump -> Duelist -> foe, its sword -> globe -> chips, dust -> him, palms on the globe.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_weight_of_the_world', { land: [560, 200] }), lit = '#fff0c4'; H.gateGarden(C, {});
  H.pillar(C, [1040, 470], 92, 250, { ball: 46 }); H.pillar(C, [78, 520], 118, 190, { broken: true });
  for (const [x, y, z, a] of [[170, 540, 20, 8], [206, 566, 13, -14], [132, 572, 16, 20]]) B.block(C, [x, y], z * 2, z * 1.3, a);
  const c = [540, 178], R0 = 126;
  // the Duelist, thrown on to his back foot, rapier up
  const D = BM.duel(C, { torso: -10, head: 2, cape: -8 }, { at: [946, 366], scale: 0.8, mirror: true }, { n: [866, 262], f: [1010, 330], feet: { n: [896, 566], f: [1022, 560] } }, { lit, dx: -5 }); V.shade(C, 950, 590, 120, 11, 0.55);
  H.crisp(C, () => { D.put(); }, { k: 1.12 }); const fn = D.fist('n'); U.rapier && H.crisp(C, () => { U.rapier(C, fn, -86, 226, { k: 1 }); D.top(['hand_n']); }, { k: 1.12 });
  // the foe between them, its knees gone under the weight
  V.shade(C, 660, 592, 120, 12, 0.6); const F = B.foe(C, [664, 596], 446, 1, { bend: [-26, 30, 14, 10, 24], dy: [0, 0, 8, 12, 16], head: 16, L: [420, 60], lit, eyes: 'wide', seed: 5, far: null });
  
  V.foeArm(C, F, F.sh(-1), [592, 352], [538, 392], { open: 160, curl: 0.3 }, 0.78); F.sword(F.sh(1), [792, 286], [814, 200], -37, 120, 12); C.raw('<g opacity="0.95">'); PV.halo(C, [878, 143], 26, 0.9, '#fff4d0'); C.raw('</g>');
  X.bitten(C, [648, 118], 30, 151, () => H.stoneGlobe(C, c, R0, { turn: -24, crack: [[[c[0] + 126, c[1] + 26], [c[0] + 98, c[1] + 32], [c[0] + 80, c[1] + 52], [c[0] + 48, c[1] + 48]], [[c[0] + 98, c[1] + 32], [c[0] + 84, c[1] + 8], [c[0] + 66, c[1] - 6]]] }));
  H.stoneChips(C, [656, 122], -50, 90, { spread: 90, n: 0 }); X.solidChips(C, [656, 122], -44, 104, { spread: 116, n: 13 });
  const Rm = M.monk(C, { torso: 24, head: -10 }, { at: [262, 356], scale: 0.82, lit: { dx: 4, rim: '#f0dcb0' }, legs: { n: { a: [174, 566] }, f: { a: [346, 562] } } }, { n: { to: [434, 250], open: true, view: 'back', point: -34, bend: 1, drop: 40, curls: [0.12, 0.14, 0.18, 0.24] }, f: { to: [432, 102], open: true, view: 'back', point: -50, bend: 1, drop: 24, roll: 0.3, curls: [0.12, 0.14, 0.18, 0.24] } });
  V.shade(C, 262, 590, 140, 12, 0.6); H.crisp(C, () => Rm.draw(), { k: 1.1 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
