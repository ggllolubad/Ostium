'use strict';
// Bind the Fear, "Horseshoe" (repair 2026-12-21). A stable at dusk; the plain board wall behind is full of lantern light. The hedge-witch holds up a huge worn horseshoe,
// points up, a hand on each side of it -> the company's fear, a ragged shade with a hood like the foe's own, is dragged backward through the shoe -> and into the foe's
// breast beyond. Anchor: the shoe's opening. Layers: stable -> shade up to the shoe -> shoe -> her -> shade beyond the shoe -> foe's breast -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bind_the_fear', { land: [600, 220] }), L = [720, 60], lit = '#ffc888'; X.stable(C, { L }); PV.halo(C, [700, 270], 330, 0.7, '#ffcf8c');
  const F = { spine: [[1010, 640], [1008, 530], [990, 430], [1002, 350], [1040, 280]], k: 1.12, face: -1, head: -16, L, lit, eyes: 'wide', seed: 6, glow: 0.24, far: { el: [1090, 440], wr: [1100, 330], hand: 'open' } }; const M = PV.cloak(C, F);
  const S = { spine: [[930, 414], [824, 366], [706, 296], [540, 184], [356, 112]], w: [14, 22, 32, 58, 42], k: 0.86, face: -1, head: 12, L: [300, -300], lit: '#b4a4e4', col0: '#140d20', eyes: 'wide', seed: 9, glow: 0.4, hem: true, shadow: false, wind: 0.2, folds: 6, near: { sh: [390, 146], el: [300, 214], wr: [200, 222], hand: 'open' }, far: { sh: [372, 96], el: [284, 40], wr: [190, 48], hand: 'open', flip: true } };
  const c = [700, 312], part = (id, x0, x1) => { C.def(`<clipPath id="${id}"><rect x="${x0}" y="-50" width="${x1 - x0}" height="720"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); PV.cloak(C, S); C.raw('</g>'); };
  PV.halo(C, [330, 130], 220, 0.3, '#8a78c0'); part('sha', -50, c[0] + 10); X.horseshoe(C, c, 156, { lit: '#fff4d8', sq: 0.9, a: -88, bright: 1, seed: 5 });
  part('shb', c[0] + 9, 1200); C.raw(`<path d="${smooth([[930, 372], [952, 396], [946, 424], [926, 446], [936, 408]], true, 0.4)}" fill="#000"/>`); for (const [x, y] of [[912, 372], [906, 448]]) C.raw(`<path d="M${x},${y}q22,${y < 400 ? 14 : -14} 34,${y < 400 ? 24 : -26}" stroke="#000" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${x},${y - 3}q22,${y < 400 ? 14 : -14} 34,${y < 400 ? 24 : -26}" stroke="${lit}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  PV.sleeve(C, [1030, 396], [1066, 510], [976, 512], 1.04, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, flip: true });
  const o = { at: [400, 512], scale: 1.08, hide: ['pin', 'poppet'] }; U.feetShadow(C, [310, 490], 606); const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 16, head: -10 }, o, { n: [c[0] - 62, c[1] + 150], f: [c[0] - 138, c[1] + 58], feet: { n: [310, 590], f: [480, 590] } }, { back: 22 }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd9a0' }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
