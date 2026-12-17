'use strict';
// Fireguard (Block for every Conjunction this round): out on the field two courses have met on a foe, fire and
// lightning, and the Plasma goes up round it. The blast's backwash rolls back across the field as a wall of flame and
// parts round the fireguard hood, which stands in it untouched, its weather edge lit by the fire. The flames and the
// bolt are the game's own element FX (element_fx), the same ones a fight plays.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_reaction_shield', { land: [860, 300], course: 'fire' }), at = [430, 330], h = 400;
  P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [930, 610], h: 470 });
  const cj = [F.chest[0] - 20, F.chest[1] + 40];
  // the two courses meeting on the foe: a bolt down from the upper right, a flame in from the lower right
  C.raw(FX.stroke(C.r, 'lightning', [[1120, -20], [1100, 120], [1060, 260], cj], 18));
  C.raw(FX.stroke(C.r, 'fire', [[1150, 560], [1080, 470], cj], 34));
  C.raw(FX.impact(C.r, 'fire', cj, 110, { dir: [-1, 0] }));
  C.raw(FX.impact(C.r, 'lightning', [cj[0] + 10, cj[1] + 10], 70, { dir: [-1, 0] }));
  // the backwash: fire rolling back left along the floor from the blast, the hood standing in it; the flames behind the
  // hood rise over its shoulders on both sides, a low run of flame licks in front of its hem
  C.raw(FX.stroke(C.r, 'fire', [[cj[0] - 60, 520], [760, 540], [560, 545], [300, 540], [90, 530]], 62));
  K.obj(C, 'el_reaction_shield', { at, h, rot: -3, lit: { dx: 7, dy: 2, rim: '#ff9a40' } });
  C.raw(FX.stroke(C.r, 'fire', [[700, 600], [560, 606], [400, 606], [260, 600]], 30));
  // embers and ash blown past
  for (let i = 0; i < 24; i++) { const q = [80 + C.r() * 900, 60 + C.r() * 500]; C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(-6 - C.r() * 10)},${f(-1 - C.r() * 3)}" stroke="${C.r() < 0.6 ? '#eab45a' : '#2a2020'}" stroke-width="${f(2 + C.r() * 2)}" stroke-linecap="round"/>`); }
  return C.svg();
};
