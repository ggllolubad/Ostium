'use strict';
const K = require('../r2kit'), W = require('../parts_bw'), BM = require('../parts_bm'), M2 = require('../parts_el2'), Z = require('../parts_al6'), { hy } = K;
module.exports = () => { const C = hy.card('zz_sc1', { land: [560, 260] }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#8a8878"/>');
  const lit = { dx: 5, dy: 4, rim: '#fff0c0' };
  W.him(C, { torso: 10, head: 6 }, { at: [150, 640], scale: 1.5, lit }, { n: { to: [330, 420], grip: -90 }, f: { to: [330, 520], open: true, spread: 0.6 } }).draw();
  BM.man(C, { at: [440, 640], scale: 1.5, noBill: true, pose: { torso: 4, head: 0 }, n: [560, 480], f: [560, 540], lit: '#fff0c0', dx: 5 }).put();
  M2.mage(C, { torso: 0, head: 0 }, { at: [700, 640], scale: 1.5, legs: null, lit }, { n: { to: [820, 560], grip: 0 }, f: { to: [860, 500], open: true } }).draw();
  Z.al(C, { torso: 4, head: 0 }, { at: [940, 640], scale: 1.5, ground: false, lit }, { n: { to: [1060, 500], hand: 'fist', grip: -90 }, f: { to: [1070, 440], hand: 'fist', grip: -90 } }).put();
  return C.svg(); };
