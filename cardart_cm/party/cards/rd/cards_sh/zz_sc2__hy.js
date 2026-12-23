'use strict';
const K = require('../r2kit'), U = require('../parts_du2'), P4 = require('../parts_pv4'), M = require('../parts_ve4'), Q = require('../parts_or4'), { hy } = K;
module.exports = () => { const C = hy.card('zz_sc2', { land: [560, 260] }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#8a8878"/>');
  const lit = { dx: 5, dy: 4, rim: '#fff0c0' };
  const D = U.fit(C, 'duelist', { torso: 4, head: 0, cape: 0 }, { at: [150, 640], scale: 1.5, hide: ['rapier', 'dagger'] }, { n: [330, 420], f: [330, 520] }); K.lit(C, () => D.draw(), lit);
  P4.man(C, { torso: 2, head: 0 }, { at: [420, 640], scale: 1.5, lit }, { n: { to: [560, 480], hand: 'fist', grip: -90 }, f: { to: [560, 400], hand: 'fist', grip: -90 } }).put();
  M.monk(C, { torso: 4, head: 0 }, { at: [700, 640], scale: 1.5, legs: null, lit }, { n: { to: [820, 560], grip: 0 }, f: { to: [860, 400], open: true, view: 'palm', point: -80 } }).draw();
  const h = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, { at: [960, 600], scale: 1.5, hide: ['pin', 'poppet'] }, { n: [1100, 520], f: [1100, 440] }); K.lit(C, () => h.draw(), lit);
  return C.svg(); };
