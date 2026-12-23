'use strict';
// Tithe of Blood (new picture 2026-12-22). First light on a bare down, the parish bound running off over the hills. On the old boundary stone stands a stone bowl brim full of blood, still moving: the due has just been paid. Her hand lies turned up beside it, empty, whole, clean.
// Anchor: bowl and open palm. Layers: down, bank -> her -> stone -> bowl -> her forearm and hand.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('tithe_of_blood', { land: [420, 300] }), lit = '#ffdcac'; Z.boundBank(C);
  const s = 1.62, w = [676, 348], o = { at: [1000, 640], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: 6 }, o, { n: w, f: [1010, 640] }); J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  Z.boundStone(C, [420, 388], 236, 660); Z.stoneBowl(C, [364, 264], 148, 112, { q: 0.66 });
  const e = R.J('forearm_n'), a = U.ang(e, w); C.raw('<ellipse cx="596" cy="392" rx="96" ry="10" fill="#000" opacity="0.5" filter="url(#soft)"/>'); Z.palmFlat(C, w, a, 0.62, 1); J.wristRag2(C, [w[0] - Math.cos(a * U.D2) * 4, w[1] - Math.sin(a * U.D2) * 4], a, 23); return C.svg();
};
