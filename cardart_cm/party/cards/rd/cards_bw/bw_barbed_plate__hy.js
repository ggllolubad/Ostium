'use strict';
// Spiked Buckler. Chain: the bulwark has set his door and mace aside and fights with the spiked buckler -> he holds it
// at chest height, straight out in front of him, his fist behind its boss -> a foe grabs for him and its hand closes
// on the spikes round the rim -> the grab stops dead (Block) and the hand comes away bleeding (Thorns).
// The buckler is placed FROM the fist (its boss over the hand), and the foe FROM the spike it is caught on.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_barbed_plate', { land: [600, 240] }); P.inkDefs(C);
  const o = { at: [330, 560], scale: 1.0, rot: 0, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
  // arm out in front at chest height: solve the shoulder and elbow so the fist is where the buckler's boss will be
  const chest = [o.at[0] + 250, o.at[1] - 215];
  const best = S.reach('bulwark', { torso: 4, head: 2, thigh_n: -30, shin_n: 34, thigh_f: 24 }, o, '_n', chest, { sh: [-110, -40], el: [40, 130] });
  const pose = best.pose, fist = best.c;
  K.lit(C, () => rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)));
  const id = 'bw_barbed_plate', bh = 190, bc = [fist[0] + 6, fist[1]];
  K.obj(C, id, { at: bc, h: bh });
  // a plain domed boss over the fist, face on like the rest of the buckler; spikes all round the rim, each standing
  // straight out of the rim where it is rooted
  const c = P.objFr(id, bc, bh, 0, [0.5, 0.5]);
  P.at(C, c, 0, bh / 270, C2 => { C2.cel('M-48,0A48,48 0 1,1 48,0A48,48 0 1,1 -48,0Z', require('../parts').steelFill(C2), { w: 4.5, shadow: 'M-34,32A47,47 0 0,0 47,-8A62,62 0 0,1 -34,32Z', hatch: 0.2, light: 'M-34,-26A40,40 0 0,1 10,-42L8,-30A30,30 0 0,0 -26,-18Z', li: 'rgba(255,255,255,0.6)' }); C2.raw('<circle cx="0" cy="0" r="7" fill="#5a5e66" stroke="#140a06" stroke-width="2"/>'); });
  for (const side of ['top', 'right', 'bottom']) P.spikesOn(C, id, bc, bh, 0, side, 0.12, 0.88, { k: 6, L: 26, root: false });
  const hit = P.edge(id, bc, bh, 0, 'right', 0.5, 0.5)[0];
  const F = hy.foeAt(C, 'reach', 'hand', [hit[0] + 30, hit[1]], { h: 500 });
  P.blood(C, [F.hand[0] - 2, F.hand[1] + 6], 10, { runs: 2, run: 44, fleck: 3 });
  return C.svg();
};
