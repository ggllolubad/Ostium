'use strict';
// Borrowed Strength (borrowed_strength; RESTAGED HX2, 2026-12-22: the old one had a cord between knight and foe). A loft at evening. She stands between a foe and the Bulwark. With one hand spread over the foe's arm she draws the strength out of it, a red light in soft strands -> that arm is already thin as a stick, its axe dropped -> the light runs through her -> with the other hand she presses it into the knight's arm, which swells until the straps strain.
// Nothing ties them: no rope, no cord, no coils. Anchor: her two hands. Layers: loft -> knight -> foe, thin arm -> her -> glow, strands -> her hands.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), J = require('../parts_hx4'), L6 = require('../parts_hx6'), X = require('../parts_hx2'), N = require('../parts_hxu'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HV = require('../parts_hxv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const V9 = require('../parts_lvb'), C = hy.card('borrowed_strength', { land: [560, 260] }), L = [486, 176], lit = '#ffd0a0'; X.spinLoft(C, { L });
  const B = W.him(C, { torso: -4, head: -6 }, { at: [172, 366], scale: 0.84, feet: { n: [222, 556], f: [116, 552] } }, { n: { to: [328, 118], bend: 1, len: 1.3, open: true, spread: 0.4, curl: 0.2 }, f: { to: [112, 378], grip: 60 } }); B.shadow(590); B.draw(); PV.halo(C, B.wr_n, 120, 0.5, '#ff5a34'); V9.still(C, () => B.top('n', null, true)); 
  PV.halo(C, [900, 300], 260, 0.35, '#ffb878'); const M = PV.cloak(C, { spine: [[1000, 660], [990, 540], [964, 430], [958, 350], [980, 280]], k: 1.12, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.1 });
  W.battleAxe(C, [860, 516], [700, 556], { sd: -1, W: 70, lit: '#ffe8cc' });
  // the foe's far arm hangs; the near one is drawn out thin
  const sh = [916, 398], el = [848, 452], wr = [794, 420]; PV.sleeve(C, [1000, 404], [1050, 500], [1036, 590], 1.0, { col: M.col, rim: M.rim, op: 1, hand: 'open', lw: 3 }); 
  const s = 1.14, o = { at: [526, 470], scale: s, hide: ['pin', 'poppet', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, hn = [428, 216], hf = [766, 306]; const R = U.fit(C, 'hexweaver', { torso: 2, head: 4, skirt: 4 }, o, { n: hn, flip: 'n', feet: { n: [478, 742], f: [566, 744] } }), fs = R.J('upperarm_f'); const fel = [fs[0] + 60, fs[1] + 70]; J.litClean(C, R, { dx: 5, dy: 4, rim: '#ffd8a8', solid: 1 }); K.lit(C, () => require('../parts_hxz').farArm(C, [fs[0] - 26, fs[1] + 30], fel, [hf[0] - 6, hf[1] + 2], s, { over: 0.24 }), { dx: 5, dy: 4, rim: '#ffd8a8', solid: 1 }); require('../parts_hx7').noHalo(C, () => J.litClean(C, R, { dx: 5, dy: 4, rim: '#ffd8a8', solid: 1 })); L6.overArm(C, R, { dx: 5, dy: 4, rim: '#ffd8a8' }, true);
  // out of the thin arm, up into her palm
  PV.halo(C, [806, 330], 60, 0.4, '#ff4a2c'); for (const [q, w, sd] of [[[[842, 434], [861, 408], [862, 382], [848, 360]], 7, 5], [[[806, 442], [827, 420], [833, 396], [822, 374]], 5.5, 6], [[[770, 448], [794, 424], [802, 392], [792, 362]], 4.4, 7]]) HV.strand(C, q, w, { seed: sd }); HS.thinArm(C, M, [930, 392], [862, 446], [784, 452], 1.0);
  N.palm6(C, hf, 28, s, { side: 1, open: 1, k: 0.44 }); require('../parts_hxr').wraps(C, hf, U.ang(fel, hf), 18);
  // through her, and out of the other into his
  const eN = R.J('forearm_n'), mid = B.el_n ? U.L2(B.el_n, B.wr_n, 0.45) : [310, 280]; if (process.env.HXDBG) U.LOG('HY bs ' + JSON.stringify([B.sh_n, B.el_n, B.wr_n, eN, R.J('hand_n')]));
  PV.halo(C, [330, 130], 46, 0.5, '#ff4a2c'); for (const [q, w, sd] of [[[[442, 108], [416, 78], [380, 66], [352, 88]], 7, 5], [[[418, 116], [392, 104], [370, 102], [350, 110]], 5, 6], [[[402, 140], [380, 128], [366, 125], [350, 130]], 6, 7]]) HV.strand(C, q, w, { seed: sd }); { const a = U.ang(eN, R.J('hand_n')); N.palm6(C, R.J('hand_n'), a, s, { side: -1, open: 0.9, k: 0.44 }); require('../parts_hxr').wraps(C, R.J('hand_n'), a, 18); }
  return C.svg();
};
