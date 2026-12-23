'use strict';
// Triage (new picture, 2026-12-22, owner). Night, a big tent full of straw pallets. Three came in hurt -> the worst, the duelist, has been put up on the chest in the middle and holds his arm out -> the alchemist stands before him and winds linen round it with both hands -> the bulwark stands by, a cloth pressed to his own shoulder, and waits.
// Anchor: the white bandage with the red in it, between two chests. Light: the lantern over it. Layers: tent -> trestle -> bulwark -> chest, duelist -> alchemist -> the held-out arm, turns, stain -> strip, roll -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), B5 = require('../parts_bm5'), BM = require('../parts_bm'), U = require('../parts_du2'), W = require('../parts_bw'), M4 = require('../parts_al4'), AR = require('../parts_alr'), { hy } = K;
module.exports = () => { const C = hy.card('al_triage', { land: [520, 240] }), lit = '#ffd898'; B5.infirmaryTent(C, { L: [588, 66] });
  { const y = B5.surgeonTable(C, -30, 206, 412, 552); B5.crock(C, 14, y, 50, 68, '#7c5a44'); B5.crock(C, 64, y, 38, 46, '#5c6c60'); B5.basin(C, [126, y - 31], 40); B5.linenRoll(C, [188, y - 11], 0, 11, 22); for (const [x, l, w] of [[34, 74, 20], [58, 50, 17], [164, 88, 19]]) A.strip(C, [[x, y + 1], [x + 1, y + 22], [x - 4, y + l * 0.6], [x + 3, y + l]], w, { tw: [] }); }
  for (const [x, w] of [[414, 130], [706, 170], [960, 120]]) BM.shade(C, x, 588, w, 0.5);
  const wc = [910, 206], B = W.him(C, { torso: 0, head: 0 }, { at: [966, 338], scale: 0.82, mirror: true }, { n: { to: [wc[0] + 22, wc[1] + 12], open: true, spread: 0.12, curl: 0.35, len: 1.2, bend: 1 } }); BM.litUp(C, () => B.draw(), { dx: 5, dy: 4, rim: lit, k: 1.15 }); AR.pressCloth(C, [wc[0] + 8, wc[1] + 2], 50, -18, { blood: [[-0.45, 0.35, 0.5]] }); { const RR = require('../r2kit'), l0 = RR.lit; RR.lit = (c0, fn) => fn(); try { B.top('n', ['fore', 'hand']); } finally { RR.lit = l0; } }
  B5.oakChest(C, 634, 842, 410, 588);
  const D = U.fit(C, 'duelist', { torso: -4, head: 4 }, { at: [708, 386], scale: 0.86, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, { n: [540, 246], f: [778, 392], feet: { n: [606, 556], f: [638, 562] } });
  BM.litUp(C, () => D.draw(), { dx: 5, dy: 4, rim: lit, k: 1.2 });
  const hf = [626, 176], hn = [606, 275], R = M4.man(C, { torso: 14, head: 4 }, { at: [408, 350], scale: 0.86, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: hn, hand: 'under', turn: 6 }, f: { to: hf, grip: -60, front: true } }); R.put();
  const S = D.J('upperarm_n'), E = D.J('forearm_n'); BM.litUp(C, () => D.top(['upperarm_n', 'forearm_n', 'hand_n']), { dx: 5, dy: 4, rim: lit, k: 1.25 });
  const at = t => [S[0] + (E[0] - S[0]) * t, S[1] + (E[1] - S[1]) * t], e = AR.bandOn(C, at(0.36), at(1.0), 21, 3, { seed: 5, stain: [0.45, 15] });
  A.strip(C, [[e[0] - 2, e[1] + 6], [e[0] + 2, e[1] - 12], [hf[0] + 26, hf[1] + 26], [hf[0] + 24, hf[1] + 4]], 17, { tw: [] }); B5.tornRoll(C, [hf[0] + 8, hf[1] - 3], -14, 0.92);
  R.put({ arms: true }); return C.svg(); };
