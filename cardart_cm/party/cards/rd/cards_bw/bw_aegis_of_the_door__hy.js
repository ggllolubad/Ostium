'use strict';
// Church Door (batch bw-b1, 2026-12-22). The west door of a church by night. The nave behind him is full of candle light -> he has taken the church's own great leaf off its hinges and stands on the step outside with it before him, his shield and theirs, his mace back over his shoulder ->
// two armed things that came up out of the dark for the light are stopped by it: the near one, its back to us, swings an axe up; the other throws up an arm against the glare. Anchor: the leaf, planted on the step. Layers: wall, nave, orders, steps -> far foe -> him -> leaf -> his far hand on its edge -> near foe.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_aegis_of_the_door', { land: [560, 300] }), L = [780, 280], lit = '#ffdc9c'; B.churchDoor(C, { cx: 800, hw: 160, ys: 250, k: 1.08 });
  const o = { at: [842, 334], scale: 0.76, mirror: true, feet: { n: [908, 522], f: [784, 516] }, lit: { rim: '#fff0c0' } }, R = W.him(C, { torso: 8, head: 0 }, o, { n: { to: [952, 214], mace: true, grip: -100, len: 1.4, bend: -1 }, f: { to: [692, 262], len: 1.25, bend: 1, grip: -90 } });
  { const F = Y.foe(C, [[388, 570], [392, 484], [396, 404], [388, 340], [378, 306]], 0.68, 1, { L, lit, eyes: 'wide', seed: 6, head: 4, rimW: 3.6 }); F.sword([420, 366], [440, 440], [478, 384], -98, 210, 10); }
  R.shadow(568); R.draw();
  const P = B.churchLeaf(C, [[524, 74], [676, 44], [676, 590], [524, 562]]); C.raw('<ellipse cx="606" cy="584" rx="110" ry="10" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  R.top('f', ['hand'], true);
  { const F = Y.foe(C, [[150, 660], [160, 566], [172, 470], [178, 388], [176, 344]], 1.0, 1, { L, lit, seed: 5, head: 2, eyes: 'open', rimW: 4 }); F.axe([128, 430], [56, 366], [70, 250], -78, 120, 88, 1, 96); F.arm([214, 440], [262, 520], [322, 466], 'open'); }
  return C.svg();
};
