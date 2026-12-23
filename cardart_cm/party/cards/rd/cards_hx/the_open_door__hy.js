'use strict';
// The Open Door (hx-N 2026-12-22). An empty heath by moonlight, and on it all that is left of a house long fallen: a stone doorway between two broken stumps of wall, sky over it and behind it. But its door stands open, and through it, impossibly, is the room as it was, lamplit, the fire burning -> its light falls out over the sill on to the grass -> she waits on the sill, one hand on the jamb, the other on the latch.
// Anchor: the lit opening. Layers: heath -> light on grass -> room -> ruin, doorway -> leaf -> her -> fists.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_open_door', { land: [540, 300] }), lit = '#ffe0a0', O = [440, 642, 100, 512]; N.nightHeath(C, {});
  PV.halo(C, [540, 330], 430, 0.55, '#ffb860'); N.lightOnGround(C, [O[0], O[1], 540], [170, 120], 640, [[[600, 540], [640, 545], [700, 640], [590, 640]]]);
  N.warmRoom(C, O, {}); N.fallenHouse(C, O); N.fallenHouse(C, O, 'sill');
  Z.shade(C, 730, 545, 100, 12, 0.6); Y.plankLeaf(C, [648, 96, 508], [800, 46, 556], { n: 5, lit: '#ffe4a8' });
  const pl = () => N.pull(C, [774, 306], 1); pl();
  const s = 0.76, o = { at: [574, 364], scale: s, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, w = [464, 346], R = U.fit(C, 'hexweaver', { torso: 4, head: -4 }, o, { n: w, f: [728, 316], feet: { n: [548, 502], f: [608, 502] } });
  Z.shade(C, 592, 520, 80, 8); N.her(C, R, s, { dx: -6, dy: 2, rim: lit }); { const h = R.J('hand_n'), a = U.ang(R.J('forearm_n'), h); HU.palm6(C, h, a - 6, s, { side: 1, open: 0.7 }); HR.wraps(C, h, a, 12); } HR.gripBack(C, R.J('hand_f'), [750, 309], 4, 0.48); pl(); HR.fingersOver(C, [750, 309], 4, 0.48, { len: [32, 38, 37, 30] }); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 11, { n: 3 });
  return C.svg();
};
