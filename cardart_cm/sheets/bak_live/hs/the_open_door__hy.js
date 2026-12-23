'use strict';
// The Open Door (hx-N 2026-12-22). An empty heath by moonlight, and on it all that is left of a house long fallen: a stone doorway between two broken stumps of wall, sky over it and behind it. But its door stands open, and through it, impossibly, is the room as it was, lamplit, the fire burning -> its light falls out over the sill on to the grass -> she waits on the sill, one hand on the jamb, the other on the latch.
// Anchor: the lit opening. Layers: heath -> light on grass -> room -> ruin, doorway -> leaf -> her -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_open_door', { land: [540, 300] }), lit = '#ffe0a0', O = [440, 642, 100, 512]; N.nightHeath(C, {});
  PV.halo(C, [540, 330], 430, 0.55, '#ffb860'); N.lightOnGround(C, [O[0], O[1], 540], [170, 120], 640, [[[600, 540], [640, 545], [700, 640], [590, 640]]]);
  N.warmRoom(C, O, {}); N.fallenHouse(C, O); N.fallenHouse(C, O, 'sill');
  Z.shade(C, 730, 545, 100, 12, 0.6); Y.plankLeaf(C, [648, 96, 508], [800, 46, 556], { n: 5, lit: '#ffe4a8' });
  N.pull(C, [774, 306], 1);
  const s = 0.76, o = { at: [574, 364], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, w = [464, 346], R = U.fit(C, 'hexweaver', { torso: 4, head: -4 }, o, { n: w, f: [758, 306], feet: { n: [548, 502], f: [608, 502] } });
  Z.shade(C, 592, 520, 80, 8); N.her(C, R, s, { dx: -6, dy: 2, rim: lit }); J.openHand(C, R, w, 0.3); J.wristRag2(C, [w[0] + 4, w[1] - 7], 122, 12); R.top(['hand_f']);
  return C.svg();
};
