'use strict';
// Church Door (batch bw-b1, 2026-12-22). The west door of a church by night. The nave behind him is full of candle light -> he has taken the church's own great leaf off its hinges and stands on the step outside with it before him, his shield and theirs, his mace back over his shoulder ->
// two armed things that came up out of the dark for the light are stopped by it: the near one, its back to us, swings an axe up; the other throws up an arm against the glare. Anchor: the leaf, planted on the step. Layers: wall, nave, orders, steps -> far foe -> him -> leaf -> his open hand on its boards -> near foe.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), Q4 = require('../parts_fix4'), F7 = require('../parts_fix7'), F9 = require('../parts_fix9'), Z7 = require('../parts_bw7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_aegis_of_the_door', { land: [560, 300] }), L = [780, 280], lit = '#ffdc9c'; B.churchDoor(C, { cx: 850, hw: 196, ys: 262, k: 1.02 });
  // two of the company, safe in the light
  // two of them inside the arch: its jamb stands before them
  C.def('<clipPath id="arc"><path d="M668,640V262A182,182 0 0 1 1032,262V640Z"/></clipPath>'); C.raw('<g clip-path="url(#arc)">');
  for (const [cls, x, y, sc, hide, nn, ff] of [['duelist', 1024, 352, 0.61, ['rapier', 'dagger', 'thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'], [1004, 352], [984, 302]], ['oracle', 960, 356, 0.58, ['robe_front'], [931, 319], [921, 330]]]) { C.raw(`<ellipse cx="${x}" cy="${y + 188}" rx="58" ry="8" fill="#000" opacity="0.4" filter="url(#soft)"/>`); const h = A.fig(C, { torso: 4, head: 2, cape: 0, thigh_n: 10, thigh_f: -10 }, { cls, at: [x, y], scale: sc, mirror: true, hide }, { n: nn, f: ff }); K.lit(C, () => h.draw(), { dx: 4, dy: 2, rim: '#fff0c0' }); }
  C.raw('</g>');
  const Lq = [[504, 74], [656, 44], [656, 590], [504, 562]], push = [630, 306], o = { at: [812, 338], scale: 0.76, mirror: true, feet: { n: [882, 524], f: [748, 518] }, lit: { rim: '#fff0c0' } }, R = W.him(C, { torso: 8, head: 0 }, o, { n: { to: [918, 240], mace: true, grip: -100, len: 1.4, bend: -1 }, f: { to: push, len: 1.35, bend: 1 } });
  { const F = Y.foe(C, [[388, 570], [392, 484], [396, 404], [388, 340], [378, 306]], 0.68, 1, { L, lit, eyes: 'wide', seed: 6, head: 4, rimW: 3.6 }); F.sword([420, 366], [440, 440], [478, 384], -98, 210, 10); }
  const P = Q4.strapLeaf(C, Lq, { ring: [0.22, 0.31], straps: [0.215, 0.8] }); C.raw('<ellipse cx="586" cy="584" rx="110" ry="10" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  // his far arm in one piece, shoulder to wrist, the rest of him, his palm flat on the boards
  R.shadow(568); Q4.unlit(() => R.top('f', ['upper', 'fore'])); R.draw({ far: false }); F7.palmOn(C, [R.wr_f[0] + 4, R.wr_f[1]], 240, 0.86, { flip: true }); Z7.maceOn(C, R, 0.96, { lit: '#ffe8b8' });
  { const F = Y.foe(C, [[150, 660], [160, 566], [172, 470], [178, 388], [176, 344]], 1.0, 1, { L, lit, seed: 5, head: 2, eyes: 'open', rimW: 4 }); F9.axeJoint(C, F.axe([128, 430], [56, 366], [92, 268], -84, 128, 72, 1, 96)); F.arm([214, 440], [250, 540], [284, 474], 'open'); }
  return C.svg();
};
