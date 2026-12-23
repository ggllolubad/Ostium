'use strict';
// Reflection (mirrored_curse; hx-M 2026-12-22). A mill pond with no wind on it, the sun just down. She leans out low from the near stone and whispers to the water -> where the breath touches, green rings go out over the black pool -> on the far bank three armed foes look down at themselves, and in the water each stands upside down with its eyes put out.
// Anchor: the three blind foes in the water. Layers: far bank twice, foes twice -> rings -> her -> stone -> breath.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mirrored_curse', { land: [560, 440] }), lit = '#ffb878', by = 292;
  const on = flip => { const o = { L: [560, 420], lit, eyes: flip ? 'none' : 'wide', rimW: 3.4, alw: 3, shadow: false }, z = M => { if (flip) Z.blindEyes(C, M); }; const g = by - 6;
    { const M = Y.foe(C, [[457, g], [457, g - 56], [459, g - 110], [453, g - 156], [445, g - 182]], 0.5, -1, { ...o, seed: 4, head: 8 }); M.sword([441, g - 136], [407, g - 96], [371, g - 116], 206, 96, 7.5); M.arm([479, g - 134], [511, g - 92], [501, g - 48], 'open'); z(M); }
    { const M = Y.foe(C, [[630, g], [630, g - 58], [628, g - 112], [620, g - 158], [610, g - 184]], 0.5, -1, { ...o, seed: 7, head: 10 }); J.up(C, M, [648, g - 134], [692, g - 116], [682, g - 172], false); J.up(C, M, [608, g - 134], [562, g - 108], [558, g - 164], true); z(M); }
    { const M = Y.foe(C, [[790, g], [792, g - 56], [790, g - 110], [780, g - 156], [770, g - 182]], 0.5, -1, { ...o, seed: 9, head: 8 }); M.arm([762, g - 134], [722, g - 98], [702, g - 62], 'open'); M.cleaver([800, g - 134], [838, g - 100], [842, g - 150], -82, 1, 1); z(M); } };
  const P = Z.millPond(C, { by, on }), p = [404, 562];
  Z.curseRings(C, p, [26, 84, 170, 290, 440, 620]);
  const o = { at: [96, 520], scale: 1.0, rot: 34, hide: ['pin', 'poppet'] }, R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 18, head: -6, skirt: 10 }, o, { n: [214, 526], f: [322, 546], flip: 'f', feet: { n: [-60, 600], f: [-90, 600] } }, { hid: true }); J.litClean(C, R, { dx: 5, dy: 3, rim: lit }); P.near(352, 540); Z6.clean(C, () => R.top(['upperarm_n', 'forearm_n', 'hand_n'])); Z6.clean(C, () => R.top(['forearm_f', 'hand_f', 'head'])); Z.whisper(C, [304, 472], [p[0] - 6, p[1] - 6]);
  return C.svg();
};
