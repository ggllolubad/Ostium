'use strict';
// Scar Tally (scar_tally; hx-L 2026-12-22). The gateway of an abbey's field on a bright windy noon. Its old oak post is notched from top to foot, every notch black with age. One hand holding the post steady, she cuts a new one with her bone knife, raw and pale -> in the gateway the foe is laid open across the breast at the same height, by nothing, and staggers.
// Anchor: the bright notch and the red one. Layers: field, abbey, walls -> foe, wound -> post, notches -> her -> knife, fists -> chips.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('scar_tally', { land: [640, 300] }), lit = '#fff6d4', B = Z.abbeyField(C, { gx: [70, 560], ax: -34 });
  Y.wicket(C, [492, 268, 566], [398, 316, 452], { n: 4, lit: '#fff0c8' });
  Z.shade(C, 266, 578, 130, 13); const M = Y.foe(C, [[276, 576], [270, 474], [258, 380], [238, 300], [238, 242]], 0.84, 1, { L: [500, 40], lit, eyes: 'wide', head: -14, seed: 5, rimW: 4, alw: 3.6 });
  HR.cleaverArm(C, M, 0.84, [208, 312], [128, 402], [94, 326], -108, -1, 1.0);
  HS.tear(C, [250, 356], 46, -14, 13, [[-0.4, 58, 4.6], [0.25, 104, 6]], { seed: 9, lit: '#f0c8a0' }); M.arm([282, 304], [358, 332], [380, 258], 'open', true);
  U.drops(C, [312, 328], [408, 306], 9, { seed: 6, r0: 5, spread: 34, sag: 30 });
  const y = 322, o = { at: [874, 366], scale: 1.1, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, g = [724, 262], R = U.fit(C, 'hexweaver', { torso: 8, head: 0, skirt: 29 }, o, { n: g, feet: { n: [818, 558], f: [948, 564] } }); Z.shade(C, 808, 576, 80, 12); Z.shade(C, 938, 580, 80, 12); J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  require('../parts_hxz').farArm(C, [836, 254], [762, 352], [634, 412], 1.1); Z.overArm(C, R);
  require('../parts_pvr').patched('./parts_hx6', [['for (let y = y0 + 34; y < y1 - 34; n++)', 'for (let y = y1; y < y1 - 34; n++)']]).notchPost(C, 570, 146, 590, 50, { skip: y }); HS.tallyCuts(C, 620, 182, 590, 62, { skip: [y, 26] }); Z.overTop(C, [619, 414], 184, 0.84, -1);
  Z.notch(C, [621, y], 76, 10, { fresh: true, a: -2, seed: 5 }); Z.boneKnife(C, g, [576, 325], { up: 1 }); C.raw(`<path d="M622,${y + 6}L592,${y + 9}L570,${y + 5}L548,${y + 2}L566,${y + 11}L590,${y + 16}L622,${y + 19}Z" fill="#fff0bc"/><path d="M622,${y + 6}L592,${y + 9}L570,${y + 5}" stroke="${INK}" stroke-width="2.4" fill="none"/>`); Z.clean(C, () => R.top(['hand_n']));
  for (const [a, b, z, t] of [[640, 352, 13, 30], [662, 372, 9, -20], [648, 392, 11, 70], [676, 344, 7, 10]]) { const Q = Z.frame([a, b], t, z); Z.body(C, Z.PL([Q(-1.3, -0.2), Q(0, -0.6), Q(1.4, -0.1), Q(0.5, 0.5), Q(-0.8, 0.4)]), { col: '#f0cc84', dark: '#6a4420', lite: '#fffbe0', w: 3, r: 3 }); }
  return C.svg();
};
