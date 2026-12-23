'use strict';
// Triage (new picture, 2026-12-22, owner). Night, a big tent full of straw pallets. Three came in hurt -> the worst, the duelist, has been put up on the chest in the middle and holds his arm out -> the alchemist stands before him and winds linen round it with both hands -> the bulwark stands by, a cloth pressed to his own shoulder, and waits.
// Anchor: the white bandage with the red in it, between two chests. Light: the lantern over it. Layers: tent -> trestle -> bulwark -> chest, duelist -> alchemist -> the held-out arm, turns, stain -> strip, roll -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), B5 = require('../parts_bm5'), BM = require('../parts_bm'), U = require('../parts_du2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('al_triage', { land: [520, 240] }), lit = '#ffd898'; B5.infirmaryTent(C, { L: [588, 66] });
  { const y = B5.surgeonTable(C, -30, 206, 412, 552); B5.crock(C, 14, y, 50, 68, '#7c5a44'); B5.crock(C, 64, y, 38, 46, '#5c6c60'); B5.basin(C, [126, y - 31], 40); B5.linenRoll(C, [188, y - 11], 0, 11, 22); for (const [x, l, w] of [[34, 74, 20], [58, 50, 17], [164, 88, 19]]) A.strip(C, [[x, y + 1], [x + 1, y + 22], [x - 4, y + l * 0.6], [x + 3, y + l]], w, { tw: [] }); }
  for (const [x, w] of [[414, 130], [706, 170], [960, 120]]) BM.shade(C, x, 588, w, 0.5);
  const wc = [910, 206], B = W.him(C, { torso: 0, head: 0 }, { at: [966, 338], scale: 0.82, mirror: true }, { n: { to: [wc[0] + 14, wc[1] + 10], grip: -40, len: 1.2, bend: 1 } }); BM.litUp(C, () => B.draw(), { dx: 5, dy: 4, rim: lit, k: 1.15 }); B5.foldedLinen(C, [wc[0] - 4, wc[1] + 2], -12, 0.94); B.top('n', ['hand']);
  B5.oakChest(C, 634, 842, 410, 588);
  const D = U.fit(C, 'duelist', { torso: -4, head: 4 }, { at: [708, 386], scale: 0.86, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, { n: [540, 246], f: [778, 392], feet: { n: [606, 556], f: [638, 562] } });
  BM.litUp(C, () => D.draw(), { dx: 5, dy: 4, rim: lit, k: 1.2 });
  const R = A.fig(C, { torso: 14, head: 4 }, { at: [408, 350], scale: 0.86, hide: ['flask'] }, { n: [590, 272], f: [614, 184] }); R.put(); require('../parts_al2').elbowSleeve(C, R, 'f', { from: 0.45, to: 0.42, w: 19, dim: 0.25 }); R.top(['hand_f']); const hf = R.fist('f'), hn = R.fist('n');
  const S = D.J('upperarm_n'), E = D.J('forearm_n'); BM.litUp(C, () => D.top(['upperarm_n', 'forearm_n', 'hand_n']), { dx: 5, dy: 4, rim: lit, k: 1.25 });
  const V = A.wrapLinen(C, D, 'upperarm_n', 'upperarm_n', 'forearm_n', { turns: 3, t0: 0.42, t1: 0.92, w: 25, slant: 0.4, bow: 0.3 }), at = t => [S[0] + (E[0] - S[0]) * t, S[1] + (E[1] - S[1]) * t];
  B5.soakedStain(C, at(0.55), 21, 14, V.bands, { a: -9 });
  const e = V.ends[2].slice().sort((p, q) => p[1] - q[1])[0]; A.strip(C, [[e[0] + 2, e[1] + 6], [e[0] + 1, e[1] - 6], [hf[0] + 30, hf[1] + 20], [hf[0] + 26, hf[1] + 4]], 17, { tw: [] }); B5.tornRoll(C, [hf[0] + 8, hf[1] - 3], -14, 0.92);
  R.top(['hand_f', 'forearm_n', 'hand_n']); return C.svg(); };
