'use strict';
// The Weighing. In a round hall under a dome stands a balance twice a man's height. An armed foe has leapt on the one pan and it has slammed to the floor; in the other, high up, lies one white feather. He looks up at the red pointer: found wanting.
// Anchor: the pan with the foe on the cracked floor against the pan with the feather. Layers: hall -> balance -> foe in the left pan -> its lip -> feather, lip -> him at the right.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
module.exports = () => { const C = hy.card('ve_the_weighing', { land: [300, 480] }), lit = '#fff0cc'; G.judgementHall(C, {});
  const o = [506, 138], y1 = 586, sz = [o, y1, 256, 15, 338, { R: 134, bw: 120, hr: 300 }], part = p => G.greatBalance(C, ...sz.slice(0, 5), Object.assign({ part: p }, sz[5])), g = G.greatBalance(C, ...sz), l = g.l, r = g.r;
  G.slam(C, [l[0], 570], 140, { part: 'cracks' }); V.shade(C, l[0], 570, 170, 12, 0.7); part('panL');
  const F = B.foe(C, [l[0] - 12, l[1] + 14], 322, 1, { bend: [0, 14, -10, 2, 16], dy: [0, 0, 4, 8, 12], head: -4, L: [520, 200], lit, eyes: 'open', seed: 4 });
  V.dagger(C, F, F.sh(-1), [l[0] - 92, l[1] - 164], [l[0] - 98, l[1] - 246], -66, 150, 0.74); V.foeArm(C, F, F.sh(1), [l[0] + 74, l[1] - 160], [l[0] + 96, l[1] - 206], { open: -56, curl: 0.2 }, 0.52);
  part('frontL'); G.slam(C, [l[0], 570], 140, { part: 'dust' });
  G.feather(C, [r[0] + 2, r[1] - 22], 184, -8); part('frontR');
  const R = M.monk(C, { torso: -4, head: -16 }, { at: [1016, 402], scale: 0.62, mirror: true, lit: { dx: 5, rim: lit } }, { n: { to: [922, 306], open: true, view: 'back', point: 214, bend: 1, drop: 40, len: 1.1, curls: [0.05, 0.1, 0.2, 0.3] }, f: { to: [914, 424], flat: true, point: 178, cup: 0.4, bend: 1, drop: 44, len: 1.15, roll: 0.62 } });
  R.shadow(1004, 598, 130); C6.inked(C, () => { R.draw(); }, { k: 1.14 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
