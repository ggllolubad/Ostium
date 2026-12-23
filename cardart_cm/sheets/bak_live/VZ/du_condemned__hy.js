'use strict';
// Noose (urgent2, second try 2026-12-22): a rabbit snare. The foot of a hedge at first light, close to the ground. A little run comes out of a gap in the hedge -> across it stands one small loop of brass wire, made off on a stout peg, dew on it -> his gloved hand is just drawing back from it.
// No people, nothing hangs. Anchor: the loop. Layers: sky, hedge, run -> snare -> grass -> sleeve, glove -> near grass.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A3 = require('../parts_al3'), X = require('../parts_x1'), Y = require('../parts_x2'), F6 = require('../parts_fix6'), D9 = require('../parts_du9'), LV = require('../parts_lvd'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_condemned', { land: [600, 420] }); Y.hedgeBank(C); const G = { lit: '#f4e0b0', dark: '#0c1410', mid: '#4a6044' };
  Y.grass(C, [[-10, 560, 420, 432, 120, 34], [760, 1130, 416, 420, 110, 34], [-10, 430, 480, 500, 90, 46], [720, 1130, 470, 480, 100, 46]], G);
  PV.halo(C, [650, 440], 260, 0.4, '#fff4d4');
  for (const [x, y, a, k] of [[566, 586, -84, 1.15], [598, 492, -80, 0.72], [636, 424, -76, 0.42]]) D9.harePrint(C, [x, y], a, k);
  // the snare: thin twisted wire in a slack oval, a running knot at its top, its tail pegged down on the right; his hand has just drawn the loop to size: finger and thumb still hold the wire at its left
  const S = F6.wireLoop(C, [604, 440], 66, 80, [742, 536], 104); Y.grass(C, [[700, 800, 546, 546, 22, 34], [522, 566, 536, 534, 9, 46], [612, 650, 532, 536, 8, 40]], G);
  LV.pinchGlove(C, [S.left[0] + 20, S.left[1] - 2], -6, 1.12, () => { const id = 'sw' + C.id_(), n = S.q.length - 1; C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><path d="${smooth(S.q.slice(Math.round(n * 0.46) + 1, Math.round(n * 0.8) - 1), false)}" fill="none" stroke="#fff" stroke-width="20"/></mask>`); C.raw(`<g mask="url(#${id})">`); S.again(); C.raw('</g>'); }); Y.grass(C, [[-10, 520, 616, 608, 130, 70], [700, 1130, 616, 606, 110, 66]], Object.assign({ seed: 8 }, G));
  require('../parts_al2').zoom(C, 1.36, [604, 470], [566, 386]); return C.svg();
};
