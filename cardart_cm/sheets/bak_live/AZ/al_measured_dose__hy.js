'use strict';
// Dram, al_measured_dose (B+ pass 2026-12-22, second round). Very close, over an apothecary's counter by lamplight. Between his finger and thumb he holds up a small glass, one line scratched round it; from a little
// flask in the other hand the last drop is falling -> the liquor stands exactly at the line. The bulwark has leant right in to watch it. Layers: drawers -> bulwark -> him -> finger -> glass -> thumb -> flask -> drop.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [560, 330] }), lit = '#ffd890'; A3.drawerWall(C, { L: [560, 130] });
  const G = [592, 556], k = 1.28, ob = { cls: 'bulwark', at: [1000, 800], scale: 1.9, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll'] }, B = A.fig(C, { torso: 6, head: 16 }, ob, {}); PV.log('al_meas', `B head ${B.bbox('head').map(Math.round)}`); K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  const o = { at: [120, 800], scale: 1.9, hide: ['flask', 'hand_n'] }, W0 = [394, 452], R = A.fig(C, { torso: 6, head: 16 }, o, { f: [520, 178], n: W0 }); PV.log('al_meas', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} el ${R.J('forearm_n').map(Math.round)} h ${R.J('hand_n').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  const d0 = A3.dramGlass(new (require('../kit').Card)('x', { back: false }), G, k), h = R.J('hand_n'), g = [d0.grip[0], d0.grip[1]], kk = 1.12, a = Math.atan2(g[1] - h[1], g[0] - h[0]) * 57.3 + Math.atan2(38, 170) * 57.3, H = A3.gloveHand(C, h, a, kk, { fg: A3.PINCH }), t = H.P(170, -38), v = [g[0] - t[0], g[1] - t[1]], H2 = A3.gloveHand(C, [h[0] + v[0], h[1] + v[1]], a, kk, { fg: A3.PINCH }); PV.log('al_meas', `shift ${v.map(Math.round)}`);
  H2.draw(); const d = A3.dramGlass(C, G, k); H2.front(['thumb']);
  A2.bigFlask(C, [512, 158], 116, 1.0, '#d8842a', { shape: 0, level: 0.5, cork: null }); R.top(['hand_f']);
  { const p = [598, 250]; C.raw(`<path d="${smooth([[p[0], p[1] - 20], [p[0] + 3, p[1] - 9], [p[0] + 9, p[1] + 2], [p[0] + 5, p[1] + 10], [p[0] - 5, p[1] + 10], [p[0] - 9, p[1] + 2], [p[0] - 3, p[1] - 9]], true, 0.8)}" fill="#d8842a" stroke="#1c0c04" stroke-width="4"/><circle cx="${p[0] - 3}" cy="${p[1] + 2}" r="3" fill="#fff4d0"/>`); } PV.halo(C, d.surf, 80, 0.35, '#ffc060');
  return C.svg();
};
