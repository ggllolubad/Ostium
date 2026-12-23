'use strict';
// Buckler (batch du-b1, 2026-12-22). A harbour stair by a grey morning. The foe on the upper step has cut down at him with a full long blade -> it skids off the face of his buckler in a scrape of sparks -> he gives ground, a step lower towards the water, rapier kept back.
// Anchor: blade on buckler. Layers: sea, boat, wall, steps -> foe -> him -> foe's blade -> buckler's scrape.
const K = require('../r2kit'), F7 = require('../parts_fix7'), F3 = require('../parts_fix3'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_fall_back_in_guard', { land: [600, 220] }), L = [420, 160], lit = '#f4f0d4'; T.waterStairs(C);
  C.raw('<ellipse cx="908" cy="425" rx="112" ry="9" fill="#000" opacity="0.8" filter="url(#soft)"/>');
  const M = Y.foe(C, [[908, 418], [902, 350], [872, 282], [836, 214], [804, 170]], 0.76, -1, { L, lit, eyes: 'wide', seed: 4, head: 2, rimW: 4, glow: 0.12, wind: 0.2 });
  F3.toes(C, 890, 424, 0.72, -1, M, { gap: 96 }); M.arm([880, 236], [956, 288], [1008, 246], 'open', true);
  const o = { at: [386, 316], scale: 0.84, hide: ['rapier', 'dagger'] }, fb = [292, 250];
  const g = [512, 212], R = U.fit(C, 'duelist', { torso: -6, head: 6, cape: 20, sash: 10 }, o, { n: g, f: fb, feet: { n: [476, 474], f: [262, 538] } }); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: '#f4f0d4' }); { const fh = R.bbox('hand_f'), p = [(fh[0] + fh[2]) / 2, (fh[1] + fh[3]) / 2]; U.rapier(C, p, -118, 232, { k: 1.05 }); R.top(['hand_f']); }
  B.buckler(C, [534, 208], 74, 0, { sq: 0.5, spike: 0, lit: '#ffffff', lx: 1 });
  M.sword([824, 238], [728, 264], [676, 128], 135.5, 176, 13);
  PV.sparks(C, [586, 216], [-0.2, 1], 70, { n: 7, sp: 60, seed: 3 }); PV.sparks(C, [586, 216], [0.6, 0.8], 50, { n: 4, sp: 50, seed: 6 });
  return C.svg();
};
