'use strict';
// Burning Effigy (burn_the_poppet; hx-L 2026-12-22). A stubble field at the end of dusk. A straw man as tall as a man stands bound to a bean pole; she has set her torch to its shoulder and it burns -> the foe who came to look at it finds the same shoulder of its own cloak alight and smoking, and throws up its hands.
// Anchor: the burning straw shoulder. Layers: sky, field, stooks -> foe, its smoke -> straw man, char, fire -> her, torch -> flame, sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), V3 = require('../parts_ve3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('burn_the_poppet', { land: [540, 200] }), hot = '#ffb060'; PV.stubble(C, { gy: 408, seed: 9, sun: [760, 420], sky: ['#1c1c34', '#d87a5c'], field: ['#8a6448', '#170f12'], stooks: [[40, 430, 0.5], [330, 424, 0.42], [700, 422, 0.4], [1070, 436, 0.6]] });
  PV.halo(C, [520, 220], 420, 0.75, '#ff9a48');
  Z.shade(C, 900, 588, 130, 14); const M = Y.foe(C, [[904, 584], [902, 482], [900, 384], [890, 302], [864, 250]], 0.82, -1, { L: [540, 200], lit: hot, eyes: 'wide', head: 14, seed: 5, rimW: 4, alw: 3.6 });
  M.arm([944, 330], [1010, 404], [1024, 322], 'open'); const b = [858, 332]; M.arm([888, 348], [822, 428], [776, 368], 'open', true); Z.reek(C, [[b[0] - 14, b[1] + 2], [b[0] - 44, b[1] - 34], [b[0] - 104, b[1] - 90], [b[0] - 126, b[1] - 170], [b[0] - 160, b[1] - 240], [b[0] - 176, b[1] - 310]], 9, 34, { seed: 6, col: '#c8b4ac', thread: '#fff0e0', op: 0.8, n: 14, fade: 0.55, amp: 20 });
  Z.charred(C, b, 38, 25, 32, { seed: 5 }); PV.blaze(C, [b[0] - 6, b[1] + 4], 50, 24, 9, { char: false, seed: 12, lean: -12 }); 
  Z.shade(C, 540, 584, 110, 12); const E = Z.strawMan(C, [548, 334], 0.96, 2), sh = E.Q(-54, -108);
  Z.charred(C, E.Q(-50, -104), 40, 32, 24, { seed: 4 }); Z.charred(C, E.Q(-88, -66), 14, 26, 30, { seed: 7 }); PV.blaze(C, E.Q(-90, -62), 66, 14, 6, { seed: 9, lean: -10, char: false }); PV.blaze(C, sh, 168, 44, 15, { seed: 4, lean: -10, char: false });
  const o = { at: [176, 374], scale: 1.04, hide: ['pin', 'poppet'] }, g = [300, 264], g2 = [362, 234], R = U.fit(C, 'hexweaver', { torso: 8, head: -4 }, o, { n: g, f: g2, feet: { n: [120, 560], f: [250, 564] } }); Z.shade(C, 124, 574, 70, 10); Z.shade(C, 262, 578, 70, 10); J.litClean(C, R, { dx: -9, dy: 2, rim: hot });
  V3.torchStaff(C, [g[0] - 62, g[1] + 32], [sh[0] - 40, sh[1] - 46]); R.top(['hand_n']); R.top(['hand_f']); PV.blaze(C, [sh[0] - 30, sh[1] - 48], 80, 20, 8, { char: false, seed: 8, lean: 6 }); Y.sparksUp(C, [420, 560, 20, 200], 26, 5);
  return C.svg();
};
