'use strict';
// Witch's Bridle (pv-b1, 2026-12-22). A farrier's forge open on its yard at dusk. A horse's bridle hangs by its crown strap from his tongs, over a brazier of coals: brow band, nose band, cheek straps, and at its foot the jointed bit and cheek rings, red going white; the reins hang scorched over the rim -> out in the yard the witch-foe burns at her loom, and the ward-threads on it snap, curl and go to ash.
// Nobody wears it and nobody is bound. Anchor: the glowing bit. Layers: yard, forge -> loom, foe, fire -> brazier -> him -> tongs, bit, reins -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_du3'), S2 = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witchs_bridle', { land: [440, 380] }), G = Z.farrierForge(C), lit = '#ffb068'; for (const [x, y, a] of [[800, 96, -88], [880, 90, -94], [960, 98, -90], [1044, 92, -86]]) S2.horseshoe(C, [x, y], 26, { a, lit: '#ffc890', seed: x }); PV.fbar(C, [[760, 70], [920, 66], [1100, 70]], 12, { pal: Z.WD, t: 4 });
  // the yard: the loom, and the foe alight at it
  Z.wardLoom(C, [112, 416], 190, 300, { keep: 0.22 }); PV.halo(C, [452, 460], 480, 0.75, '#ff8a30'); PV.halo(C, [246, 290], 200, 0.95, '#ff8a34');
  const M = Y.foe(C, [[262, 428], [260, 362], [252, 298], [240, 236], [226, 198]], 0.56, -1, { L: [330, 160], lit: '#ff9a3c', eyes: 'wide', seed: 5, head: -12, rimW: 4, glow: 0.05 }); M.arm([228, 248], [172, 262], [150, 196], 'open'); M.arm([262, 254], [314, 236], [326, 170], 'open', true);
  Z.burning(C, [[272, 420, 124, 38, 10], [280, 310, 100, 22, 16], [238, 350, 72, 16, 4], [256, 146, 74, 16, 14]], 6);
  // him, close at the right
  const s = 1.06, o = { at: [944, 540], scale: s, mirror: true }, T0 = [470, 150], h = [874, 420], u = [(h[0] - T0[0]) / 486, (h[1] - T0[1]) / 486], at = d => [T0[0] + u[0] * d, T0[1] + u[1] * d], R = Z.him(C, { torso: 10, head: 4 }, o, { n: at(410), f: at(306) }, { lit, dx: -5 }); R.put();
  T.brazier(C, [452, 540], 246, 100, 680, { glow: false });
  // the bridle, hanging as it would on a horse: far strap, crown, brow band, nose band, cheek straps, bit, reins
  const x0 = 366, x1 = 556, cl = '#9a5c34', st = (q, w, e = {}) => Z.strap(C, q, w, Object.assign({ col: cl, seed: q[0][0] | 0 }, e));
  st([[x1 + 4, 424], [580, 470], [598, 520], [604, 570], [612, 660]], 22, { seed: 6 }); st([[x0 - 4, 428], [334, 474], [312, 522], [306, 572], [300, 660]], 22, { seed: 4 });
  st([[x1 - 6, 220], [576, 262], [574, 316], [560, 352]], 15, { burnt: 0.3 });   // the throat latch, loose
  st([[x0 + 2, 398], [x0 - 2, 330], [x0 + 4, 250], [x0 + 26, 190], [T0[0] - 30, 158], [T0[0], 152], [T0[0] + 32, 158], [x1 - 24, 190], [x1 - 2, 250], [x1 + 2, 330], [x1 - 2, 398]], 24);
  st([[x0 + 8, 226], [410, 248], [462, 256], [512, 248], [x1 - 6, 226]], 23); for (let i = 0; i < 5; i++) { const p = [402 + i * 30, 245 + 9 * Math.sin((i + 0.6) / 5 * 3.14)]; PV.rivet(C, p, 7, '#c8963c'); }
  st([[x0, 330], [406, 358], [462, 368], [516, 358], [x1, 330]], 24, { burnt: 0 });
  Z.buckle(C, [x0 + 1, 288], 94, 25); Z.buckle(C, [x1 + 1, 288], 86, 25);
  const B0 = [x0, 424], A0 = [x1, 424]; Z.snaffle(C, [B0[0] + 26, B0[1] + 3], [A0[0] - 26, A0[1] + 3], [461, 440], 17); Z.bitRing(C, B0, 31, 1, { a: -8, w: 12 }); Z.bitRing(C, A0, 31, 1, { a: 6, w: 12 });
  Z.tongs(C, [T0[0] - 6, T0[1] - 4], h, { t: 0.2, jaw: 17 });
  T.cinders(C, [[330, 390, 5], [424, 400, 4, 3, 12], [640, 450, 4], [512, 412, 4, -3, 12]]);
  R.over(['hand_f']); R.over(['hand_n']);
  return C.svg();
};
