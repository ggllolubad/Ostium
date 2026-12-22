'use strict';
// Bind the Fear, "Horseshoe" (repair 2026-12-21). A stable at dusk, one lantern. The hedge-witch, bent low, shoves a big worn horseshoe, points up, against the foe's
// breast -> the company's fear, a ragged shade with a hood like the foe's own, is dragged in backward from the left by its hem and pinned under the iron.
// Anchor: the shoe on the breast. Layers: stable -> foe -> shade -> shoe with its nails -> her -> her fists -> the foe's hand at the shoe.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bind_the_fear', { land: [700, 250] }), L = [800, 70], lit = '#ffc888'; X.stable(C, { L });
  const F = { spine: [[902, 640], [896, 530], [872, 430], [880, 350], [922, 282]], k: 1.16, face: -1, head: -14, L, lit, eyes: 'wide', seed: 6, glow: 0.24, far: { el: [1010, 470], wr: [1052, 372], hand: 'open' } }; PV.halo(C, [860, 280], 300, 0.35, '#ffb868'); const M = PV.cloak(C, F), c = [822, 408];
  // the fear: its hem under the shoe, its body stretched back up to the left, clawing for the way it came
  const S = { spine: [[830, 548], [826, 440], [778, 290], [664, 172], [480, 116], [310, 128]], w: [34, 36, 46, 56, 70, 42], k: 0.96, face: -1, head: 16, L: [300, -300], lit: '#a99ad8', col0: '#120c1c', eyes: 'wide', seed: 9, glow: 0.4, hem: true, shadow: false, wind: 0.2, folds: 6, near: { sh: [340, 170], el: [250, 252], wr: [140, 270], hand: 'open' }, far: { sh: [330, 120], el: [236, 60], wr: [128, 66], hand: 'open', flip: true } }; PV.halo(C, [420, 140], 260, 0.3, '#8a78c0'); PV.cloak(C, S);
  PV.halo(C, [c[0], c[1] + 6], 150, 0.36, '#ffdc98'); const H = X.horseshoe(C, c, 106, { lit: '#ffe4b8', sq: 0.84, a: -84 }); for (let i = 0; i < 9; i++) { const a = 200 + i * 20, p = [c[0] + Math.cos(a * U.D2) * 90, c[1] + Math.sin(a * U.D2) * 84]; if (i % 2) PV.fleck(C, p, 2.6, [Math.cos(a * U.D2), Math.sin(a * U.D2)], 6, 0.8); }
  const o = { at: [562, 480], scale: 1.08, hide: ['pin', 'poppet'] }; U.feetShadow(C, [480, 690], 598); const R = U.fit(C, 'hexweaver', { torso: 24, head: 2 }, o, { n: [c[0] - 30, c[1] + 104], f: [c[0] - 92, c[1] + 62], feet: { n: [440, 566], f: [682, 566] } }); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: '#ffd9a0' }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  PV.sleeve(C, [950, 420], [1030, 540], [946, 590], 1.04, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, flip: true });
  return C.svg();
};
