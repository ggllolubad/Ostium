'use strict';
// Burial Axe (WC, 2026-12-23). The chamber inside the barrow. A dead king lies in his niche, his hands still bent round what he held -> the Billman has torn the long bearded axe out of them and brings it round over his head on a foe -> dust, bones and grave gold fly out of the niche along its path.
// Anchor: the axe head. Layers: chamber, niche, king -> dust trail -> foe -> him, haft, fists -> axe head -> grave goods.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A = require('../parts_al'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), X = require('../parts_x1'), F1 = require('../parts_fix1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_barrow_burial_axe', { land: [760, 200], course: 'toxin' }), lit = '#c4f4c8', L = [760, 200];
  const c = I.graveNiche(C, { niches: [[-3.5, -1.2, 1.0, 2.0]], L: [0.4, 1.9, 2.4] }), n = c.N[0];
  I.graveLamp(C, [n[2] - 42, n[3] - 24], 22, { stand: 20 }); I.deadKing(C, [n[0] + 12, n[3] - 6, n[2] - n[0] - 76]); I.graveLamp(C, [1070, 190], 30, { hang: 200 });
  // the path of the axe: grave dust drawn out of the niche, over his head
  const tr = [[250, 236], [330, 150], [450, 74], [590, 40], [730, 52], [850, 110]];
  G.steamCloud(C, [[[230, 262], [226, 214], [290, 140], [400, 60], [540, 10], [690, 4], [820, 50], [880, 110], [800, 100], [690, 66], [560, 76], [430, 130], [330, 210], [290, 262]]], { body: '#b4ac90', shade: '#5c5c4c', lite: '#f0f0d4', seed: 6, thin: 0.42, op: 0.85, tear: 60, blur: 2.4 });
  for (const [o, w, op] of [[-14, 5, 0.8], [0, 8, 0.9], [16, 4, 0.7]]) C.raw(I.P0(A.ribD(tr.slice(1).map(p => [p[0], p[1] + o]), [0.4, w * 0.5, w, 0.6], 50, 0.3, 4), '#f0fce4', `opacity="${op}" ${G.blur(C, 1.4)}`));
  // the foe
  const M0 = [936, 600]; V.armed(C, [980, 300], [1048, 340], [1064, 246], 0.86, -62, { kind: 'cleaver', side: -1, rim: lit });
  G.shade(C, 940, 602, 130, 12); const M = A5.foeTall(C, M0, 462, { k: 0.84, face: -1, bend: [-14, -4, 6, 18, 34], head: -20, L: [820, 160], lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[872, 392], [812, 330], { hand: 'open' }] }); BM.onRobe(C, M, () => { I.hoarOn(C, [M.at(26, 0.9), M.at(25, 0.2), M.at(24, -0.6)].sort((p, q) => p[0] - q[0]), 9, { seed: 4 }); });
  const a = [596, 312], h = [842, 152], b = BM.bill(C, a, h, { k: 0.9 });
  const P = BM.man(C, { at: [520, 386], scale: 0.86, pose: { torso: 18, head: 2 }, feet: { n: [402, 566], f: [650, 566] }, bill: b, n: [628, 291], f: [708, 239], noBill: true, lit, dx: 5 }); G.shade(C, 530, 592, 190, 13); P.put();
  I.beardedAxe(C, a, h, 112, 1); P.over(['arm_f', 'fist_f', 'arm_n', 'fist_n']);
  // grave goods thrown along with it
  X.goldRing(C, [402, 96], 17, 30, 0.5); X.goldRing(C, [664, 44], 14, -24, 0.4); X.clayPot(C, [506, 60], 46, { a: 38 }); F1.bone(C, [318, 190], [364, 152], 8); F1.bone(C, [742, 40], [782, 66], 7); X.antlerComb(C, [586, 30], 14, 54); for (const [x, y, w, t] of [[356, 122, 9, 20], [452, 108, 8, 70], [560, 92, 9, -30], [622, 76, 7, 40], [700, 92, 8, 10], [430, 52, 7, 50], [784, 30, 7, -20]]) { C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.6}" transform="rotate(${t} ${x} ${y})" fill="#e8b83c" stroke="#1c1004" stroke-width="3"/><ellipse cx="${x - 1}" cy="${y - 1.4}" rx="${w * 0.5}" ry="${w * 0.26}" transform="rotate(${t} ${x} ${y})" fill="#fff4b0"/>`); }
  return C.svg(); };
