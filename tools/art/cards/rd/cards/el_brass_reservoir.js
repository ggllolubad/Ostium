'use strict';
// The Brass Reservoir: "Years of held breath in one brass vessel, opened once." The valve wrenched open and every
// course pours out of it at once, braided in one spiral of fire, frost, lightning, water, poison and void.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = ['#3a2a52', '#0a0612', '#8a6ac0', '#fff4c0'], C = new Card('br', { seed: 241, pal, focus: [560, 140], rays: 24, core: 1.4 });
  // six streams braided in a spiral up out of the spout
  const cols = [['#e8661c', '#ffd27a'], ['#4596d4', '#eef8ff'], ['#f8e040', '#fffbe0'], ['#2c74b6', '#c8eaff'], ['#78a822', '#ecffa0'], ['#8a30aa', '#f0d4ff']];
  cols.forEach(([c0, c1], i) => { let d = ''; for (let t = 0; t <= 1.001; t += 0.02) { const y = 300 - t * 360, w = 40 + t * 260, x = 560 + Math.sin(t * 9 + i * Math.PI / 3) * w; d += (d ? 'L' : 'M') + f(x) + ',' + f(y); }
    C.line(d, { w: 26, col: '#140a06' }); C.line(d, { w: 18, col: c0 }); C.line(d, { w: 6, col: c1 }); });
  C.glow(560, 300, 160, '#fff4c0', 0.9);
  // the vessel, riveted brass, tipped a little, the valve wheel spun loose
  P.at(C, 560, 470, 8, 1.15, C2 => {
    const BR = C2.lin('#f0c870', '#5a3a0c', 110);
    C2.cel(smooth([[-150, -140], [150, -140], [190, -40], [190, 140], [-190, 140], [-190, -40]], true, 0.6), BR, { w: 7, rim: [6, -6], shadow: poly([[40, -160], [220, -160], [220, 160], [40, 160]]) });
    for (const y of [-80, 30, 110]) C2.line(`M-188,${y}Q0,${y + 16} 188,${y}`, { w: 5 });
    for (let i = 0; i < 9; i++) C2.raw(`<circle cx="${-160 + i * 40}" cy="${-70 + (i % 2) * 2}" r="5" fill="#8a6420" stroke="#140a06" stroke-width="2"/>`);
    C2.cel(poly([[-40, -180], [40, -180], [50, -140], [-50, -140]]), BR, { w: 5 });
    C2.cel(smooth([[-14, -260], [14, -260], [20, -180], [-20, -180]]), BR, { w: 5 });
    P.spec(C2, [[-150, -20], [-170, 40], [-150, 120]], 14, 0.65);
    C2.cel(poly([[150, -10], [240, -10], [240, 20], [150, 20]]), BR, { w: 5 });   // side cock
  });
  P.at(C, 760, 270, 40, 1, C2 => { C2.raw('<circle r="46" fill="none" stroke="#140a06" stroke-width="16"/><circle r="46" fill="none" stroke="#c8a050" stroke-width="9"/><path d="M-46,0L46,0M0,-46L0,46" stroke="#140a06" stroke-width="10"/><path d="M-46,0L46,0M0,-46L0,46" stroke="#c8a050" stroke-width="5"/>'); });
  C.streaks({ from: [700, 230], dir: [1, -0.6], n: 5, len: 160, spread: 50, col: '#fff4c0', op: 0.6 });
  return C.svg();
};
