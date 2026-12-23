'use strict';
// Salt. In a larder under the hams he flings a fistful of salt from the open salt box across a foe; wherever it lands the courses in the black cloth turn to coloured crystals, break off and fly back into his other palm.
// Anchor: the white fan of salt on the foe's breast. Layers: larder -> foe -> crusts, salt -> him -> crystals in the palm -> block, salt box.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
module.exports = () => { const C = hy.card('ve_taste', { land: [850, 250] }), lit = '#fff0cc'; G.larder(C, { win: [98, 190, 116, 236] });
  G.ham(C, [30, 86], 0.8, 3, 3); G.sausages(C, 232, 52, 3); G.ham(C, [462, 82], 0.72, -4, 5); G.sausages(C, 548, 52, 2); G.ham(C, [636, 82], 0.66, 3, 7);
  const F = B.foe(C, [866, 596], 556, -1, { bend: [-8, 0, 12, 26, 34], dy: [0, 0, 2, 4, 6], head: -14, L: [660, 180], lit, eyes: 'wide', seed: 6 }); V.shade(C, 872, 596, 130, 12, 0.5);
  V.cleaver(C, F, F.sh(-1), [1046, 312], [1058, 196], -84, 1, 0.95); V.foeArm(C, F, F.sh(1), [776, 366], [742, 462], { open: 124, curl: 0.3 }, 0.8);
  const hand = [512, 226], palm = [526, 348];
  G.saltFan(C, [hand[0] + 44, hand[1] - 8], [862, 262], 112, { n: 560, sag: 30 });
  G.crust(C, [842, 236], 34, 'fire', { n: 9, seed: 3 }); G.crust(C, [890, 322], 32, 'frost', { n: 8, seed: 5 }); G.crust(C, [842, 398], 30, 'toxin', { n: 8, seed: 8 });
  const R = M.monk(C, { torso: 6, head: 2 }, { at: [306, 366], scale: 0.86, lit: { dx: 5, rim: lit }, legs: { n: { a: [226, 566] }, f: { a: [384, 560] } } }, { n: { to: hand, open: true, view: 'back', point: -10, bend: 1, len: 1.12, drop: 46, curls: [0.05, 0.1, 0.14, 0.2], spread: 0.75 }, f: { to: palm, flat: true, point: -2, cup: 0.8, bend: 1, drop: 36, len: 1.12 } });
  R.shadow(230, 590, 80); R.shadow(388, 584, 80); C6.inked(C, () => R.draw(), { k: 1.12 });
  // three lanes of crystals home to the palm
  const lanes = { fire: [[812, 250], [724, 288], [640, 306], [562, 326]], frost: [[862, 336], [760, 356], [650, 340], [570, 336]], toxin: [[812, 402], [730, 404], [640, 376], [576, 346]] }; let s = 1; for (const c in lanes) { const q = PV.curve(lanes[c], 40); for (const [i, z] of [[4, 11], [10, 9], [16, 12], [23, 8], [29, 10], [35, 8]]) G.crystal(C, [q[i][0], q[i][1] + ((s * 7) % 9) - 4], z, c, (s++ * 37) % 60 - 30); }
  for (const [x, y, z, c, a] of [[506, 331, 11, 'frost', 10], [527, 330, 13, 'fire', -12], [548, 332, 11, 'toxin', 20], [516, 314, 11, 'toxin', -20], [538, 313, 11, 'frost', 8], [527, 298, 9, 'fire', 14]]) G.crystal(C, [x, y], z, c, a, { glow: 0.3 });
  C6.inked(C, () => R.top('f', ['front']), { k: 1.12 });
  G.chopBlock(C, [560, 560], 150, 22); G.saltBox(C, [560, 574], 0.84);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
