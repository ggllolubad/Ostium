'use strict';
// Misericorde (batch du-H, 2026-12-22). A chapel, coloured light from its window. On the cushion of a kneeler a closed helmet, nobody in it -> down through its sight, up to the rondel, stands the long thin dagger it is named for.
// Anchor: the blade in the sight. Layers: wall, window, light -> kneeler, cushion -> helm -> blade in front of the brow, into the slit.
const K = require('../r2kit'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_misericorde', { land: [560, 280] }); H.chapelLight(C); H.kneeler(C, [560, 488]); H.closedHelm(C, [590, 356], 1.06, 0); return C.svg(); };
