'use strict';
// Tithe of Blood (new picture 2026-12-22). First light on a bare down, the parish bound running off over the hills. On the old boundary stone stands a stone bowl brim full of blood, still moving: the due has just been paid. In the stone's top a hand is cut, a channel across its palm running to the bowl: the due is a palm's blood, and the stone pays it. Her own hand hovers over the cut one, whole and unhurt.
// Anchor: bowl and open palm. Layers: down, bank -> her -> stone -> bowl -> her forearm and hand.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('tithe_of_blood', { land: [420, 300] }), lit = '#ffdcac'; Z.boundBank(C);
  const s = 1.62, w = [722, 316], o = { at: [1052, 566], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: 6 }, o, { n: [w[0] + 10, w[1]], f: [960, 700] }); J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  C.raw('<g transform="translate(-20,28)">'); HS.tollStone(C); C.raw('</g>'); Z.stoneBowl(C, [270, 304], 140, 108, { q: 0.66 });
  const e = R.J('forearm_n'), a = U.ang(e, w); C.raw('<ellipse cx="596" cy="382" rx="96" ry="13" fill="#000" opacity="0.4" filter="url(#soft)"/>'); require('../parts_fix7').clip(C, 'M0,0H820V612H0Z', () => R.top(['forearm_n'])); { const h = R.J('hand_n'); HU.palm6(C, h, 176, s, { side: -1, open: 0.6 }); HR.wraps(C, h, a, 26); } return C.svg();
};
