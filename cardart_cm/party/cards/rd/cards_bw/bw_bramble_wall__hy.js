'use strict';
// Thicket. Chain: a bramble thicket has grown up round where the bulwark stands -> its canes arch over one another, thick
// with hooked thorns (Block, and Thorns for every foe that comes for him) -> it is a living wall: leaves, berries, and
// fresh red on the thorns where something has already pushed in.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_bramble_wall', { land: [560, 240] });
  P.ground(C, 560, 440);
  // the bush's dark mass first, then canes: rooted at uneven places, each wandering up, crossing others, some arching over
  // and down again, some short and stiff, all different
  C.raw(`<path d="M90,600C80,470 170,330 320,300C420,230 600,220 720,290C860,300 990,420 1010,600Z" fill="#1a1a10" opacity="0.75" filter="url(#soft)"/>`);
  for (let i = 0; i < 16; i++) { const x = 110 + C.r() * 880, hgt = 140 + C.r() * 300, lean = (C.r() - 0.5) * 420, w = 5 + C.r() * 7, wob = (C.r() - 0.5) * 120;
    const pts = [[x, 602], [x + lean * 0.15 + wob * 0.3, 602 - hgt * 0.45], [x + lean * 0.45 - wob, 602 - hgt * 0.85], [x + lean * 0.8, 602 - hgt]];
    if (C.r() < 0.6) pts.push([x + lean * 1.1 + wob * 0.5, 602 - hgt * (0.55 + C.r() * 0.3)]);
    P.bramble(C, pts, w, { leaves: 0.45, berries: 0.18 }); }
  for (const [x, y] of [[480, 330], [700, 360], [360, 400]]) P.blood(C, [x, y], 4, { runs: 1, run: 14, fleck: 1 });
  return C.svg();
};
