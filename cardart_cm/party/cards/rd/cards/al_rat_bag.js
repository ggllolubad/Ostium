'use strict';
// Rat Bag: "The rats leave the dead first. Then they go next door." The sack bursts at the neck and the rats pour
// out at the viewer in a flood, a foul green breath rolling with them.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
const rat = (C, x, y, a, s, pal) => P.at(C, x, y, a, s, C2 => {
  const FUR = C2.lin('#6a5a4a', '#241a12', 100);
  C2.line('M-60,10C-110,20 -130,-20 -170,0', { w: 9 }); C2.line('M-60,10C-110,20 -130,-20 -170,0', { w: 5, col: '#c08a7a' });
  C2.cel(smooth([[-70, 0], [-40, -34], [20, -36], [60, -18], [96, 0], [60, 16], [0, 26], [-60, 20]]), FUR, { w: 5, rim: [4, -4] });
  C2.cel(smooth([[40, -30], [58, -52], [68, -26]]), '#a07a6a', { w: 4 });
  C2.raw(`<circle cx="70" cy="-8" r="5" fill="${pal[3]}"/><circle cx="96" cy="0" r="4" fill="#d09080"/><path d="M90,4l-10,8M96,6l-4,10" stroke="#140a06" stroke-width="2"/>`);
  C2.line('M90,-2l30,-10M90,2l32,4', { w: 1.5, op: 0.8 });
  C2.cel(capsule2([-40, 18], [-50, 40]), '#c08a7a', { w: 3 }); C2.cel(capsule2([30, 18], [44, 40]), '#c08a7a', { w: 3 });
});
const capsule2 = (a, b) => require('../kit').capsule(a, b, 6, 5);
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('rb', { seed: 251, pal, focus: [480, 260], rays: 20, core: 1.2 });
  // the foul breath rolling out in green billows
  for (let i = 0; i < 9; i++) { const x = 380 + i * 80, y = 360 + Math.sin(i) * 60, r = 70 + (i % 3) * 30; C.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#9ac03a" opacity="0.22"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#c8e870" opacity="0.18"/>`); }
  // the sack, slumped and bursting, a rope round its neck snapped
  P.at(C, 330, 360, -14, 1.2, C2 => {
    const BU = C2.lin('#b8a070', '#4a3a20', 110);
    C2.cel(smooth([[-180, 160], [-200, 0], [-120, -110], [-20, -140], [80, -100], [140, -20], [160, 120], [60, 190], [-100, 190]]), BU, { w: 7, rim: [6, -4], shadow: smooth([[0, -60], [200, -60], [200, 220], [0, 220]]) });
    C2.fill(smooth([[-120, -110], [-20, -140], [80, -100], [40, -60], [-60, -70]]), 'url(#hatchX)', 0.4);
    C2.raw('<path d="M60,-90C110,-60 140,-10 150,20C120,10 90,-40 60,-90Z" fill="#140a06"/>');   // the burst seam
    C2.line('M-40,-120C-20,-100 20,-104 40,-124', { w: 9, col: '#8a6a3a' });
  });
  rat(C, 560, 300, -6, 1.3, pal); rat(C, 700, 400, 10, 1.6, pal); rat(C, 520, 450, 22, 1.2, pal); rat(C, 860, 300, -14, 1.9, pal); rat(C, 900, 520, 16, 2.3, pal); rat(C, 640, 200, -24, 1.0, pal);
  C.streaks({ from: [700, 380], dir: [1, 0.1], n: 12, len: 300, spread: 220, col: pal[3], op: 0.3 });
  return C.svg();
};
