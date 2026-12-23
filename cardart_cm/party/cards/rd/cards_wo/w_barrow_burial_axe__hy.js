'use strict';
// Burial Axe (WC, 2026-12-23). The chamber inside the barrow. A dead king lies in his niche, his hands still bent round what he held -> the Billman has torn the long bearded axe out of them and brings it round over his head on a foe -> dust, bones and grave gold fly out of the niche along its path.
// Anchor: the axe head. Layers: chamber, niche, king -> dust trail -> foe -> him, haft, fists -> axe head -> grave goods.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A = require('../parts_al'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), X = require('../parts_x1'), F1 = require('../parts_fix1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_barrow_burial_axe', { land: [760, 200], course: 'toxin' }), lit = '#c4f4c8', L = [760, 200];
  const c = I.graveNiche(C, { niches: [[-3.5, -1.2, 1.0, 2.0]], L: [0.4, 1.9, 2.4] }), n = c.N[0];
  I.graveLamp(C, [n[2] - 42, n[3] - 24], 22, { stand: 20 }); I.deadKing(C, [n[0] + 12, n[3] - 6, n[2] - n[0] - 76]);
  // the path of the axe: grave dust drawn out of the niche, over his head
  const tr = [[250, 236], [330, 150], [450, 74], [590, 40], [730, 60], [810, 120]];
  G.veil(C, [[200, 296], [300, 292], [360, 270]], 46, '#c8c4a4', 0.5, { seed: 3, n: 20 }); G.veil(C, [[300, 280], [330, 190], [420, 110], [540, 62], [680, 50], [790, 96]], 40, '#d0ccac', 0.95, { seed: 6, n: 40, flat: 0.8 }); G.veil(C, [[330, 230], [400, 120], [540, 60], [700, 54]], 22, '#f0f0d4', 0.5, { seed: 8, n: 30, flat: 0.8 });
  for (const [o, w, op] of [[-14, 5, 0.8], [0, 8, 0.9], [16, 4, 0.7]]) C.raw(I.P0(A.ribD(tr.slice(1).map(p => [p[0], p[1] + o]), [0.4, w * 0.5, w, 0.6], 50, 0.3, 4), '#f0fce4', `opacity="${op}" ${G.blur(C, 1.4)}`));
  // the foe
  const M0 = [908, 600]; V.armed(C, [966, 312], [1052, 352], [1072, 256], 0.86, -64, { kind: 'axe', L: 84, side: -1, rim: lit });
  G.shade(C, 900, 602, 130, 12); const M = A5.foeTall(C, M0, 462, { k: 0.84, face: -1, bend: [-26, -12, 2, 8, 15], head: -15, L: [820, 160], lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[822, 410], [762, 372], { hand: 'open' }] }); BM.onRobe(C, M, () => { I.hoarOn(C, [M.at(26, 0.9), M.at(25, 0.2), M.at(24, -0.6)].sort((p, q) => p[0] - q[0]), 9, { seed: 4 }); });
  const a = [506, 340], h = [802, 184], b = BM.bill(C, a, h, { k: 0.9 });
  const P = BM.man(C, { at: [476, 386], scale: 0.86, pose: { torso: 18, head: 2 }, feet: { n: [358, 566], f: [606, 566] }, bill: b, n: [566, 309], f: [662, 258], noBill: true, el: { n: -1 }, lit, dx: 5 }); G.shade(C, 486, 592, 190, 13); P.put();
  I.beardedAxe(C, a, h, 112, 1); P.over(['fist_f', 'arm_n', 'fist_n']);
  // grave goods thrown along with it
  X.goldRing(C, [402, 96], 17, 30, 0.5); X.goldRing(C, [664, 44], 14, -24, 0.4); X.clayPot(C, [506, 60], 46, { a: 38 }); F1.bone(C, [318, 190], [364, 152], 8); F1.bone(C, [742, 40], [782, 66], 7); X.antlerComb(C, [586, 30], 14, 54); for (const [x, y, w, t] of [[356, 122, 9, 20], [452, 108, 8, 70], [560, 92, 9, -30], [622, 76, 7, 40], [700, 92, 8, 10], [430, 52, 7, 50], [784, 30, 7, -20]]) { C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.6}" transform="rotate(${t} ${x} ${y})" fill="#e8b83c" stroke="#1c1004" stroke-width="3"/><ellipse cx="${x - 1}" cy="${y - 1.4}" rx="${w * 0.5}" ry="${w * 0.26}" transform="rotate(${t} ${x} ${y})" fill="#fff4b0"/>`); }
  return C.svg(); };
