'use strict';
// Tithe of Blood (new picture 2026-12-22). First light on a bare down, the parish bound running off over the hills. On the old boundary stone stands a stone bowl brim full of blood, still moving: the due has just been paid. Her hand lies turned up beside it, empty, whole, clean.
// Anchor: bowl and open palm. Layers: down, bank -> her -> stone -> bowl -> her forearm and hand.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('tithe_of_blood', { land: [420, 300] }), lit = '#ffdcac'; Z.boundBank(C);
  const s = 1.62, w = [690, 366], o = { at: [1004, 586], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: 6 }, o, { n: [w[0] + 10, w[1]], f: [960, 700] }); J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  Z.boundStone(C, [416, 390], 292, 660); Z.stoneBowl(C, [308, 264], 148, 114, { q: 0.66 });
  const e = R.J('forearm_n'), a = U.ang(e, w); C.raw('<ellipse cx="606" cy="392" rx="104" ry="11" fill="#000" opacity="0.6" filter="url(#soft)"/>'); require('../parts_fix7').clip(C, 'M0,0H790V612H0Z', () => R.top(['forearm_n'])); C.raw(`<g transform="translate(0,${w[1]}) scale(1,0.74) translate(0,${-w[1]})">`); Z.palmFlat(C, w, 181, 0.72, 1); C.raw('</g>'); J.wristRag2(C, [w[0] + 6, w[1] + 2], a, 23); return C.svg();
};
