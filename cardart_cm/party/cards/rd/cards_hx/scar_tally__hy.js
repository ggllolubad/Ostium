'use strict';
// Scar Tally (scar_tally; hx-L 2026-12-22). The gateway of an abbey's field on a bright windy noon. Its old oak post is notched from top to foot, every notch black with age. One hand on the post's head, she cuts a new one with her bone knife, raw and pale -> in the gateway the foe is laid open across the breast at the same height, by nothing, and staggers.
// Anchor: the bright notch and the red one. Layers: field, abbey, walls -> foe, wound -> post, notches -> her -> knife, fists -> chips.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('scar_tally', { land: [640, 300] }), lit = '#fff6d4', B = Z.abbeyField(C, { gx: [70, 560] });
  Z.shade(C, 290, 578, 130, 13); const M = Y.foe(C, [[300, 576], [294, 474], [282, 380], [262, 300], [262, 242]], 0.84, 1, { L: [500, 40], lit, eyes: 'wide', head: -14, seed: 5, rimW: 4, alw: 3.6 });
  M.cleaver([232, 312], [172, 372], [150, 440], 112, -1, 1.0);
  U.rent(C, [[238, 372], [276, 352], [330, 336]], 17, [[0.3, 70, 5], [0.55, 104, 6], [0.78, 56, 4.4]], { seed: 5, lit: '#f0c8a0' }); M.arm([302, 312], [382, 340], [404, 266], 'open', true);
  U.drops(C, [334, 330], [430, 300], 9, { seed: 6, r0: 5.5, spread: 34, sag: 30 });
  const y = 318, P = Z.notchPost(C, 590, 142, 590, 60, { skip: y }); Z.notch(C, [651, y], 96, 11, { fresh: true, a: -8 });
  const o = { at: [886, 370], scale: 1.1, mirror: true, hide: ['pin', 'poppet'] }, g = [744, 296], gf = [664, 132], R = U.fit(C, 'hexweaver', { torso: 8, head: 0, skirt: 22 }, o, { n: g, f: gf, feet: { n: [830, 562], f: [960, 568] } }); Z.shade(C, 820, 580, 80, 12); Z.shade(C, 950, 584, 80, 12); K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: lit });
  Z.boneKnife(C, g, [630, 320], { up: 1 }); R.top(['hand_n']); R.top(['hand_f']);
  return C.svg();
};
