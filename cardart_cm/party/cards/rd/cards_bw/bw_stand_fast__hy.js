'use strict';
// Stand Fast (batch bw-b2, 2026-12-22). Burning stubble at night. A siege ram on wheels stands wrecked and alight, bigger than a house, nobody in it -> the wind comes off it full of hot ash and cinders -> he has driven the foot of his door into the ground and gone down low behind it, shoulder to the boards, back leg straight: the storm breaks on the door, climbs over it, and leaves him a still place behind.
// Anchor: the door's face where the storm hits it. Drawn facing right, then flipped. Layers: field -> cart -> far storm -> him -> door -> hands -> storm over the top -> ash heaped at its foot.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_stand_fast', { land: [560, 330] }); B4.burningField(C, { sun: [860, 380] }); B4.siegeCart(C, [700, 520], 0.92);
  B4.ashStorm(C, [[[[1140, 330], [900, 320], [700, 300], [560, 230]], 130, 120]], { seed: 4 });
  const R = W.him(C, { torso: 34, head: -16 }, { at: [232, 424], scale: 0.88, feet: { n: [76, 560], f: [330, 566] }, lit: { dx: -6, dy: 5, rim: '#ffb468' } }, { n: { to: [488, 392], open: true, len: 1.4, bend: 1, spread: 0.4, curl: 0.15 }, f: { to: [474, 244], open: true, len: 1.6, bend: -1, spread: 0.4, curl: 0.15 } });
  R.shadow(610); R.draw();
  X.frontDoor(C, [[486, 156], [612, 178], [656, 584], [530, 606]], { th: 26 });
  R.top('f', ['hand'], true); R.top('n', ['hand'], true);
  X.ashHeap(C, [[520, 612], [600, 604], [680, 588], [760, 600], [850, 616]], 34, { seed: 5 });
  B4.ashStorm(C, [[[[1140, 430], [900, 420], [760, 400], [650, 300], [600, 150], [450, 74], [240, 50], [-20, 64]], 76, 420], [[[1140, 520], [900, 520], [760, 500], [650, 470]], 66, 150]], { seed: 9 });
  PV.flipCard(C); return C.svg();
};
