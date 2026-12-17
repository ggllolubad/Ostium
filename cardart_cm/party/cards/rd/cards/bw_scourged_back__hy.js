'use strict';
// Lash Scars (hybrid): the Thornguard's bare back and shoulders, crossed with old pale lash scars; the newest are
// raised and dark, and small thorns have grown out along them like barbs from the wound. The scars are the subject,
// not the whip (Flagellant's Cord) and not a garment (Hair Shirt).
const hy = require('../hy');
const T = require('../scene3');
module.exports = () => {
  const C = hy.card('bw_scourged_back', { land: [560, 300] });
  const B = T.bareBack(C, [560, 300], 0.86);
  T.lashScars(C, B.M, {
    old: [[[-250, -110], [200, 30], -40, 6], [[-220, 60], [240, -70], 34, 8], [[-200, 220], [220, 150], 30, 6], [[190, -180], [-110, -10], 24, 5], [[-240, 10], [60, 150], 26, 6], [[60, -210], [250, 10], 20, 5], [[-140, 330], [210, 290], 18, 7], [[-260, 140], [-20, 260], 20, 5]],
    fresh: [[[-262, -50], [240, 90], 56], [[236, -150], [-200, 170], 40], [[-210, 250], [210, 200], 34]], k: 0.86 });
  return C.svg();
};
