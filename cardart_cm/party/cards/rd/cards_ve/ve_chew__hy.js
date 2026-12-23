'use strict';
// Grind. On the stone floor of a windmill he turns the runner stone of a great quern by its peg; the course goes in at the eye as hot lumps from his other hand and leaves the rim as fine glowing dust, straight up into the foe's face.
// Anchor: the quern. Layers: mill room -> foe -> him -> quern base, runner, peg -> his fist, lumps -> dust.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_chew', { land: [560, 330] }), fl = V.stoneFloor(C, {}); void fl; const lit = '#ffb464';
  require('../parts_ve4a').sackPile(C, [[1030, 500, 150, 84, 2], [1090, 432, 130, 74, -3]], '#a88c60');
  const DQ = [[672, 454], [730, 412], [778, 332], [820, 232], [858, 166], [898, 134]]; V.hotDust(C, DQ, 13, 52, { part: 'body' });
  const F = V.foe(C, [900, 596], 520, -1, { bend: [20, 14, 0, -8, 6], L: [640, 360], lit, eyes: 'wide', seed: 6, head: -16, far: null });
  V.cleaver(C, F, F.sh(-1), [1040, 306], [1056, 214], -80, 1, 0.78);
  const c = [530, 402], R0 = 158;
  PV.halo(C, [330, 260], 280, 0.4, '#ffd09a');
  const q0 = { pa: 196, fy: 596 }, a = 196 * Math.PI / 180, peg = [c[0] + Math.cos(a) * R0 * 0.76, c[1] + Math.sin(a) * R0 * 0.3 * 0.76 - 52];
  const R = M.monk(C, { torso: 17, head: 4 }, { at: [322, 356], scale: 0.86, lit: { rim: '#ffb468' }, legs: { n: { a: [250, 572] }, f: { a: [370, 572] } } }, { n: { to: peg, grip: -90, bend: 1, drop: 44 }, f: { to: [514, 268], open: true, view: 'back', point: 34, bend: 1, curl: 0.45, spread: 0.12, len: 1.1 } });
  V.shade(C, 520, 598, 260, 20, 0.6); R.shadow(310, 596, 110); V.bright(C, 1.12, () => R.draw());
  V.quern(C, c, R0, { ...q0, part: 'base' }); V.quern(C, c, R0, { ...q0, part: 'top' });
  V.bright(C, 1.12, () => R.top('n', ['hand']));
  [[546, 318, 17, 3], [520, 338, 13, 5], [542, 364, 16, 8], [524, 392, 13, 11]].forEach(e => V.hotLump(C, [e[0], e[1]], e[2], e[3]));
  F.arm(F.sh(1), [826, 420], [776, 342], 'open');
  V.hotDust(C, DQ, 13, 52, { n: 1500, part: 'grains' });
  require('../parts_el3').eyes(C, F, 1);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
