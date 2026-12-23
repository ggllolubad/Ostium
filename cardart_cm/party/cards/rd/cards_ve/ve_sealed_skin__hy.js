'use strict';
// Sealed Skin. In the breach of a town wall he throws up his bare forearms; round seals of red wax stand along them and over his breast, and the sword that has struck one of them has snapped.
// Anchor: the struck seal. Layers: breach, dust -> foe -> him -> seals -> sword stump, flying point, chips.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_sealed_skin', { land: [600, 250] }), lit = '#ffe4b8'; H.wallBreach(C, {});
  C6.softSmoke(C, [[330, 440, 90], [470, 470, 80], [620, 450, 90], [200, 480, 90]], { cols: ['#8c7460', '#d8bc98', '#fff0d0'], op: 0.6, seed: 5 });
  const F = B.foe(C, [226, 640], 566, 1, { bend: [-30, -22, -6, 16, 36], head: 8, L: [620, 240], lit, eyes: 'wide', seed: 5, far: null });
  const lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: -2, head: 6 }, { at: [874, 552], scale: 1.2, mirror: true, lit: lt }, { n: { to: [652, 226], grip: 26, bend: 1, roll: 0.03, drop: 20, len: 1.1 }, f: { to: [640, 452], grip: -70, bend: 1, roll: 0.06, drop: 24, len: 1.1 } });
  C6.inked(C, () => R.draw(), { k: 1.12, tint: [1.04, 1, 0.94], w: 4 });
  const on = (s, t) => lerp(R['el_' + s], R['wr_' + s], t), an = s => C6.dg(R['el_' + s], R['wr_' + s]);
  [[0.26, 'leaf'], [0.62, 'flame'], [0.98, 'drop']].forEach(([t, m], i) => H.skinSeal(C, on('f', t), 18, m, { a: an('f') + 90, sq: 0.9, seed: i + 3 }));
  [[0.16, 'moon'], [0.53, 'crystal'], [0.92, 'flame']].forEach(([t, m], i) => H.skinSeal(C, on('n', t), 20.5, m, { a: an('n') + 90, sq: 0.92, seed: i + 9, crack: i === 1 }));
  [[[318, 336], 26, 'flame'], [[312, 388], 25, 'drop'], [[308, 438], 24, 'leaf']].forEach(([p, z, m], i) => H.skinSeal(C, R.B(p), z, m, { seed: i + 15 }));
  // the sword
  const h = on('n', 0.53), g = [430, 290], a = C6.dg(g, [h[0] - 22, h[1]]); V.foeArm(C, F, F.sh(1), [330, 400], [404, 296], null, 0.86); H.snappedBlade(C, [g[0] + 14, g[1]], a, 116, 26); const hl = V.hilt(C, [g[0] + 6, g[1]], a, 1.1); void hl; F.grip([g[0] - 14, g[1] + 2], a, 1.1);
  V.foeArm(C, F, F.sh(-1), [100, 380], [62, 290], { open: true }, 0.86);
  H.snappedBlade(C, [552, 148], -148, 118, 25, 'tip'); PV.halo(C, [h[0] - 26, h[1]], 70, 0.8, '#fff0c0'); H.steelBits(C, [h[0] - 34, h[1] - 2], 200, 96, {});
  return C.svg(); };
