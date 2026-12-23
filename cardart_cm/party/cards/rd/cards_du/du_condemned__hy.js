'use strict';
// Noose (urgent2, second try 2026-12-22): a rabbit snare. The foot of a hedge at first light, close to the ground. A little run comes out of a gap in the hedge -> across it stands one small loop of brass wire, made off on a stout peg, dew on it -> his gloved hand is just drawing back from it.
// No people, nothing hangs. Anchor: the loop. Layers: sky, hedge, run -> snare -> grass -> sleeve, glove -> near grass.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A3 = require('../parts_al3'), X = require('../parts_x1'), Y = require('../parts_x2'), F6 = require('../parts_fix6'), D9 = require('../parts_du9'), LV = require('../parts_lvd'), VZ = require('../parts_vez'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_condemned', { land: [600, 420] }); Y.hedgeBank(C); const G = { lit: '#f4e0b0', dark: '#0c1410', mid: '#4a6044' };
  Y.grass(C, [[-10, 560, 420, 432, 120, 34], [760, 1130, 416, 420, 110, 34], [-10, 430, 480, 500, 90, 46], [720, 1130, 470, 480, 100, 46]], G);
  PV.halo(C, [650, 440], 260, 0.4, '#fff4d4');
  for (const [x, y, a, k] of [[566, 586, -84, 1.15], [598, 492, -80, 0.72], [636, 424, -76, 0.42]]) D9.harePrint(C, [x, y], a, k);
  C.raw('<ellipse cx="706" cy="400" rx="70" ry="20" fill="#101812" opacity="0.9" filter="url(#soft)"/>'); Y.grass(C, [[640, 786, 420, 424, 60, 30]], Object.assign({ seed: 12 }, G));
  // the snare: thin twisted wire in a slack oval, a running knot at its top, its tail pegged down on the right; his hand has just drawn the loop to size: finger and thumb still hold the wire at its left
  const S = VZ.wireLoop(C, [604, 440], 66, 80, [742, 536], 104); Y.grass(C, [[700, 800, 546, 546, 22, 34], [522, 566, 536, 534, 9, 46], [612, 650, 532, 536, 8, 40]], G);
  LV.pinchGlove(C, [S.left[0] + 20, S.left[1] - 2], -6, 1.12, () => { const id = 'sw' + C.id_(), n = S.q.length - 1; C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><path d="${smooth(S.q.slice(Math.round(n * 0.46) + 1, Math.round(n * 0.8) - 1), false)}" fill="none" stroke="#fff" stroke-width="20"/></mask>`); C.raw(`<g mask="url(#${id})">`); S.again(); C.raw('</g>'); }); C.raw(`<path d="${smooth([[-40, 602], [120, 594], [300, 600], [440, 596], [560, 606], [700, 598], [860, 590], [1160, 596], [1160, 700], [-40, 700]], true, 0.6)}" fill="#0c140f"/><path d="${smooth([[-40, 600], [120, 590], [300, 596], [440, 592], [560, 602], [700, 594], [860, 586], [1160, 592]], false, 0.6)}" fill="none" stroke="#0c140f" stroke-width="20" opacity="0.7" filter="url(#soft)"/>`); Y.grass(C, [[-10, 540, 652, 650, 150, 92], [650, 1130, 652, 648, 130, 88], [530, 660, 654, 654, 34, 58]], Object.assign({ seed: 8 }, G));
  require('../parts_al2').zoom(C, 1.36, [604, 470], [566, 386]); return C.svg();
};
