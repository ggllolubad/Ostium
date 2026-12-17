'use strict';
// Pack Ice. Chain: slabs of pack ice, every one a different shape, heaped into a wall on the snow -> a foe's cleaver comes
// down on it and bites into the ice -> the ice takes hold of the blade: rime runs up the steel to the foe's hand, and the
// foe cannot pull it free.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_glacier_wall', { land: [560, 260], course: 'frost' }); P.inkDefs(C);
  P.ground(C, 470, 330);
  // one great slab of pack ice heaved up on the snow, broken plates of thinner ice stood against its foot
  K.obj(C, 'bw_glacier_wall', { at: [440, 360], h: 420, rot: 6 });
  for (const [x, y, w, hh, r] of [[220, 560, 90, 120, -18], [620, 570, 110, 100, 14], [330, 580, 70, 70, 8]]) P.at(C, [x, y], r, 1, C2 => C2.cel(`M${-w / 2},${hh * 0.1}L${-w * 0.3},${-hh * 0.5}L${w * 0.1},${-hh * 0.6}L${w / 2},${-hh * 0.2}L${w * 0.45},${hh * 0.2}Z`, '#cfe4ee', { w: 3, light: `M${-w * 0.3},${-hh * 0.45}L${w * 0.05},${-hh * 0.52}L${-w * 0.1},${-hh * 0.2}Z`, li: 'rgba(255,255,255,0.7)', shadow: `M0,0L${w},0L${w},${hh}L0,${hh}Z`, sh: 'rgba(40,70,90,0.35)', hatch: 0.1 }));
  const bite = P.objFr('bw_glacier_wall', [440, 360], 420, 6, [0.92, 0.32]);
  const F = hy.foeAt(C, 'hack', 'blade', bite, { h: 500 });
  P.rime(C, [bite, [(bite[0] + F.hand[0]) / 2, (bite[1] + F.hand[1]) / 2], F.hand], 12);
  P.drift(C, 150, 860, 600, 26);
  return C.svg();
};
