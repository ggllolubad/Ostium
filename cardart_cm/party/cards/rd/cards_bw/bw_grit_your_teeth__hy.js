'use strict';
// Clenched Gauntlet (batch bw-b1, 2026-12-22). A castle wall-walk by night, close, a beacon burning on the turret behind. A foe has thrust a long sword at his face -> he has caught it by the blade in his closed gauntlet, its point a hand's breadth from his visor -> his own blood comes out between his fingers and he does not open them;
// the foe has set both hands to the hilt and leans back with all its weight and cannot get it away from him. Anchor: his fist on the blade. Layers: wall -> foe -> sword, its hands -> him -> blade over his breast -> his fist -> blood.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_grit_your_teeth', { land: [560, 290] }), L = [604, 96], lit = '#ffc890'; B.wallWalk(C);
  const F = Y.foe(C, [[930, 800], [960, 660], [1010, 510], [1040, 400], [1046, 330]], 1.28, -1, { L, lit, eyes: 'wide', seed: 6, head: -10, rimW: 4.6 });
  const g = [866, 330], a = 187, t = a * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], at = d => [g[0] + u[0] * d, g[1] + u[1] * d], h1 = at(-34), h2 = at(26);
  F.arm([1016, 450], [960, 520], h2, null);
  const R = W.him(C, { torso: -4, head: -4 }, { at: [176, 742], scale: 1.62, lit: { dx: -1.6, dy: 1.6, rim: '#8e8672' }, hide: ['thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] }, { n: { to: [at(330)[0] - 22, at(330)[1] + 40], len: 1.7, bend: 1, grip: a }, f: { to: [230, 760], len: 1.3, bend: 1 } });
  R.draw(); C.raw('<g filter="url(#fig)">'); B.longSword(C, g, a, 462, { w: 20 }); C.raw('</g>'); F.grip(h2, a, 1.05);
  F.arm([1060, 470], [1010, 590], h1, null); F.grip(h1, a, 1.05); F5.inked(C, () => R.top('n', ['upper', 'fore']));
  const p = at(330), nn = [-u[1], u[0]], q = (x, y) => [p[0] + u[0] * x, p[1] + u[1] * x + Math.abs(nn[1]) * y];
  // blood: along the blade on both sides of the fist, between the fingers, off the heel of the hand
  C.raw(`<path d="${smooth([q(-30, 2), q(-44, -2), q(-58, 5), q(-80, 4), q(-96, 11), q(-124, 13), q(-98, 17), q(-70, 18), q(-30, 19)].map(e => e), true, 0.5)}" fill="#a81c12" stroke="#3a0605" stroke-width="2.4"/>`); 
  B.bloodRuns(C, [[p[0] - 25, p[1] + 24, 106, 8, 6], [p[0] - 5, p[1] + 26, 190, 10, -7], [p[0] + 13, p[1] + 24, 73, 7, 4], [p[0] + 29, p[1] + 20, 139, 7.5, 6], [q(-70, 0)[0], q(-70, 0)[1] + 12, 44, 6, 3]], { seed: 4 });
  { const fa = Math.atan2(R.wr_n[1] - R.el_n[1], R.wr_n[0] - R.el_n[0]) * 180 / Math.PI; F5.noGlow(C, () => { F8.steelCuff(C, [p[0] - 18, p[1] + 48], fa + 180, 1.08, { lit: '#ffd8a8' }); F2.wrapHand(C, [p[0] - 2, p[1] + 20], -58, 1.3, { lit: '#ffd8a8', thumb: false }); }); }
  for (const x of [-24, -5, 14]) C.raw(`<path d="M${f(p[0] + x)},${f(p[1] - 6)}q3,10 -1,24" stroke="#a81c12" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  PV.flipCard(C); return C.svg();
};
