'use strict';
// Great Helm (helper D, 2026-12-22; repaired the same day), a still. The evening after a siege: he has hung his helm on the stub of a broken post on the wall walk and gone to sit down. Every dent it ever took is on it, hammered out or welded over, and one cut that is new, bright to the bare steel; blood has run from under the rim and down the post.
// Anchor: the bright cut. Layers: sky, valley, river, siege camp's smoke -> wall top -> post, lit from the sun's side, its top in the helm's shadow -> helm -> seams, dents, cut -> blood.
const K = require('../r2kit'), PV = require('../parts_pv'), Z = require('../parts_bw8'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_scar_tissue', { land: [560, 240] }); Z.wallEvening(C, {});
  F2.litPost(C, [560, 640], 128, 230);
  F2.hungHelm(C, [530, 214], 1.3, {});
  return C.svg();
};
