'use strict';
// The Open Door (hx-N 2026-12-22). An empty heath by moonlight, not a wall on it. In the middle one door stands in its own oak frame, wide open, and a warm room with a fire is on the other side of it -> its light falls out over the sill on to the grass -> she waits on the sill, one hand on the jamb, the other on the latch, for whoever comes up the track.
// Anchor: the lit opening. Layers: heath -> light on grass -> room -> frame -> leaf -> her -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_open_door', { land: [540, 300] }), lit = '#ffe0a0', O = [440, 642, 92, 512]; N.nightHeath(C, {});
  PV.halo(C, [540, 330], 430, 0.55, '#ffb860'); N.lightOnGround(C, [O[0], O[1], 540], [170, 120], 640, [[[600, 540], [640, 545], [700, 640], [590, 640]]]);
  N.warmRoom(C, O, {}); N.doorFrame(C, O, 34, 'back'); N.doorFrame(C, O, 34, 'sill');
  Z.shade(C, 730, 545, 100, 12, 0.6); Y.plankLeaf(C, [648, 96, 508], [800, 46, 556], { n: 5, lit: '#ffe4a8' });
  N.pull(C, [780, 306], 1);
  const s = 0.76, o = { at: [588, 364], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, w = [450, 306], R = U.fit(C, 'hexweaver', { torso: 4, head: -4 }, o, { n: w, f: [764, 306], feet: { n: [560, 502], f: [620, 502] } });
  Z.shade(C, 592, 520, 80, 8); N.her(C, R, s, { dx: -6, dy: 2, rim: lit }); J.openHand(C, R, w, 0.36); J.wristRag2(C, [w[0] + 8, w[1] - 3], 160, 14); R.top(['hand_f']);
  return C.svg();
};
