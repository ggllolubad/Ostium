'use strict';
// Thurible (hybrid): the censer swung on its chains, a heavy smoke rolling off it over every foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('ve_heavy_air', { land: [760, 340] });
  hy.foe(C, 'doubled', { at: [860, 600], h: 480 });
  hy.foe(C, 'cower', { at: [1030, 580], h: 440, back: true });
  hy.V.swing(C, 've_heavy_air', { at: [460, 320], h: 420, rot: -28, pivot: [300, 20], chain: false, wake: C2 => { for (let i = 0; i < 9; i++) C2.raw(`<ellipse cx="${520 + i * 70}" cy="${300 + i * 18}" rx="${90 + i * 16}" ry="${50 + i * 8}" fill="#cfc6b6" opacity="${(0.34 - i * 0.025).toFixed(3)}" filter="url(#soft2)"/>`); } });
  return C.svg();
};
