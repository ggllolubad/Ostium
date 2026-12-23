'use strict';
// Sour Milk (new picture 2026-12-22). A summer pasture under snow peaks. On her table by the hut stands a pail of milk she has cursed: it has gone green and lumpy, and in the same moment so has what three foes have in their cups -> they reel from the smell, the nearest lets its cup fall -> she grins behind the pail.
// Anchor: the pail. Layers: pasture -> foes, cups -> her -> table, pail -> her fists on its rim -> the smell.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('sour_milk', { land: [360, 330] }), L = [420, 80], lit = '#fff6d8'; Z.alpMeadow(C);
  const F = (x, k, sp, o) => { H.shade(C, x, 592, 108 * k); return Y.foe(C, sp, k, -1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.8 }, o)); };
  { const M = F(1040, 0.74, [[1040, 590], [1042, 510], [1046, 436], [1056, 372], [1070, 336]], { seed: 9, head: -16 }); J.up(C, M, [1076, 392], [1112, 440], [1106, 372]); M.arm([1026, 390], [978, 420], [962, 366], null); Z.sourCup(C, [954, 344], -16, 0.8); M.grip([962, 354], 74); }
  { const M = F(880, 0.82, [[876, 592], [878, 500], [884, 418], [900, 346], [920, 306]], { seed: 6, head: -20 }); J.up(C, M, [924, 368], [968, 330], [938, 238], true); M.arm([868, 372], [812, 420], [784, 372], null); Z.sourCup(C, [776, 346], 14, 0.92); M.grip([784, 358], 104); }
  { const M = F(690, 0.94, [[684, 596], [688, 490], [698, 396], [718, 312], [742, 266]], { seed: 4, head: -22 }); J.up(C, M, [744, 336], [792, 282], [758, 178], true); J.up(C, M, [682, 344], [610, 372], [574, 300], true); }
  const s = 1.2, o = { at: [236, 482], scale: s, hide: ['pin', 'poppet'] }, c = [392, 330], n = [308, 338], fr = [470, 316], R = U.fit(C, 'hexweaver', { torso: 12, head: 2 }, o, { n, f: fr }); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); Z.grin(C, R, 14, s, false);
  Z.plankTable(C, -30, 556, 492, 40); Z.sourPail(C, c, 98, 136, { lit }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  // the cup it has let go
  Z.sourCup(C, [588, 474], 118, 0.98, [[-44, 14, 13], [-62, 40, 9], [-34, 46, 11], [-54, 74, 7], [-22, 82, 6]]);
  Z.stench(C, [[400, 306], [420, 246], [470, 206], [540, 200], [616, 230]], 34); Z.stench(C, [[360, 304], [340, 230], [372, 160], [348, 96], [380, 40]], 30, { seed: 6 }); Z.stench(C, [[776, 322], [770, 282], [792, 246], [780, 206]], 17, { seed: 4 }); Z.stench(C, [[956, 322], [950, 286], [968, 254], [960, 220]], 15, { seed: 8 });
  return C.svg();
};
