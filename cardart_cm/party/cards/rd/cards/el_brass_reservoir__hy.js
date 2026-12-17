'use strict';
// The Brass Reservoir (hybrid): the vessel opened, and every course it holds braided up out of it at once, each drawn
// as itself: fire, frost, lightning, water, toxin and the void wound round one another.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_brass_reservoir', { land: [560, 160], course: 'lightning' });
  ['void', 'toxin', 'water', 'frost', 'fire', 'lightning'].forEach((el, i) => { const pts = []; for (let t = 0; t <= 1.001; t += 0.1) { const w = 30 + t * 300; pts.push([560 + Math.sin(t * 6 + i * Math.PI / 3) * w, 290 - t * 300]); }
    hy.stream(C, el, pts, el === 'lightning' ? 16 : 30); });
  hy.V.rise(C, 'el_brass_reservoir', { at: [560, 440], h: 400, rot: 6 });
  return C.svg();
};
