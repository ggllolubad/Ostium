'use strict';
// Crosier. On the ice of a frozen canal lock he leans back and hauls on a tall crosier: its gilt crook has the foe's axe round the haft, right under the beard, and the foe stumbles toward him after its own weapon.
// Anchor: the crook round the haft. Layers: lock -> foe -> staff and back of the crook -> axe -> front of the crook -> him, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_draw_it_out', { land: [720, 200] }); B.canalLock(C, {}); const lit = '#fff0cc';
  const h0 = [842, 486], h1 = [712, 92], H = t => lerp(h0, h1, t), aH = W.ang(h0, h1);
  { const q = [[850, 596], [930, 590]]; for (const [x, y] of q) V.shade(C, x, y, 60, 7, 0.5); }
  const F = B.foe(C, [978, 588], 500, -1, { bend: [56, 26, -24, -70, -92], dy: [0, 0, 6, 20, 30], head: 8, L: [600, 60], lit, eyes: 'wide', seed: 4, far: null });
  BM.foeLeg(C, F, [944, 452], [896, 506], [882, 566], 178, 0.92);
  const g1 = H(0.52), g2 = H(0.2); F.arm(F.sh(-1), [884, 338], g1, null);
  const bt = [100, 316], sk = [664, 236]; const cr = B.crosier(C, bt, sk, 54, { part: 'back' });
  W.battleAxe(C, h0, h1, { sd: -1, W: 96, part: 'haft' }); B.crosier(C, bt, sk, 54, { part: 'front' }); W.battleAxe(C, h0, h1, { sd: -1, W: 96, part: 'head' });
  F.grip(g1, aH); F.arm(F.sh(1), [950, 444], g2, null); F.grip(g2, aH);
  for (const [x0, y0, l] of [[884, 594, 150], [920, 602, 190], [440, 584, -70]]) C.raw(`<path d="M${x0},${y0}q${l * 0.4},-7 ${l},-4" stroke="#f6fafc" stroke-width="5" fill="none" opacity="0.8" stroke-linecap="round"/>`);
  const S = t => lerp(bt, sk, t), a = W.ang(bt, sk);
  const R = M.monk(C, { torso: -20, head: 6 }, { at: [262, 372], scale: 0.8, lit: { rim: '#fff0cc' }, legs: { n: { a: [170, 552] }, f: { a: [372, 548] } } }, { n: { to: S(0.3), grip: a, bend: 1, drop: 36, len: 1.12 }, f: { to: S(0.5), grip: a, bend: 1, len: 1.15 } });
  R.shadow(170, 574, 70); R.shadow(376, 570, 70); V.bright(C, 1.12, () => R.draw());
  void cr; C.raw(''); B.crosier(C, bt, sk, 54, { part: 'staff' });
  V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n'); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
