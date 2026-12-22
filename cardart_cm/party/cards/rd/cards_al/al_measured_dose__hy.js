'use strict';
// Dram, al_measured_dose (B+ pass 2026-12-22, second round). Very close, over an apothecary's counter by lamplight. Between his finger and thumb he holds up a small glass, one line scratched round it; from a little
// flask in the other hand the last drop is falling -> the liquor stands exactly at the line. The bulwark has leant right in to watch it. Layers: drawers -> bulwark -> him -> finger -> glass -> thumb -> flask -> drop.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [560, 330] }), lit = '#ffd890'; A3.drawerWall(C, { L: [560, 130] });
  const G = [592, 556], k = 1.28, ob = { cls: 'bulwark', at: [1000, 800], scale: 1.9, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll'] }, B = A.fig(C, { torso: 6, head: 16 }, ob, {}); PV.log('al_meas', `B head ${B.bbox('head').map(Math.round)}`); K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  const o = { at: [120, 800], scale: 1.9, hide: ['flask', 'hand_n'] }, W0 = [394, 452], R = A.fig(C, { torso: 6, head: 16 }, o, { f: [478, 190], n: W0 }); PV.log('al_meas', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} el ${R.J('forearm_n').map(Math.round)} h ${R.J('hand_n').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  const D = A3.dramGlass(new (require('../kit').Card)('x', { back: false }), G, k), h = R.J('hand_n'), g = [D.grip[0] - 4, D.grip[1]], a = Math.atan2(g[1] - h[1], g[0] - h[0]) * 57.3, kk = Math.hypot(g[0] - h[0], g[1] - h[1]) / 172;
  A3.pinchHand(C, h, a, kk, { part: 'back' }); const d = A3.dramGlass(C, G, k); A3.pinchHand(C, h, a, kk, { part: 'front' });
  A2.bigFlask(C, [470, 170], 116, 1.0, '#d8842a', { shape: 0, level: 0.5, cork: null }); R.top(['hand_f']);
  A3.goldDrop(C, [G[0] - 2, d.surf[1] - 64], 11, { glow: 60 }); PV.halo(C, d.surf, 80, 0.35, '#ffc060');
  return C.svg();
};
