'use strict';
// The Brass Reservoir (hybrid): the game's vessel model opened, every course braided up out of it in one spiral.
const { Card, DK, f } = require('../kit');
module.exports = () => {
  const pal = ['#3a2a52', '#0a0612', '#8a6ac0', '#fff4c0'], C = new Card('brh', { seed: 241, pal, focus: [560, 140], rays: 24 });
  const cols = [['#e8661c', '#ffd27a'], ['#4596d4', '#eef8ff'], ['#f8e040', '#fffbe0'], ['#2c74b6', '#c8eaff'], ['#78a822', '#ecffa0'], ['#8a30aa', '#f0d4ff']];
  cols.forEach(([c0, c1], i) => { let d = ''; for (let t = 0; t <= 1.001; t += 0.02) { const y = 250 - t * 330, w = 30 + t * 250, x = 560 + Math.sin(t * 9 + i * Math.PI / 3) * w; d += (d ? 'L' : 'M') + f(x) + ',' + f(y); } C.line(d, { w: 22, col: '#140a06' }); C.line(d, { w: 15, col: c0 }); C.line(d, { w: 5, col: c1 }); });
  C.glow(560, 250, 150, '#fff4c0', 0.9);
  C.img('/home/claude/ostium/build/emblem2/_objcut/el_brass_reservoir.png', { at: [560, 440], h: 430, rot: 8, filter: 'url(#fig)' });
  return C.svg();
};
