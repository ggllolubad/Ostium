'use strict';
// Hourglass: "Turn it, and the hour you did not use comes back to you." The hourglass caught mid-turn, the sand in
// the air between the bulbs flowing back up, grains hanging like stars round it.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.power, C = new Card('hg', { seed: 401, pal, focus: [560, 300], rays: 20 });
  // the turning: an arc of motion round it
  C.smear([300, 520], [820, 80], -230, 60, { op: 0.5 });
  P.at(C, 560, 306, 32, 1.35, C2 => {
    const WD = C2.lin('#8a5a30', '#2a1808', 100);
    C2.cel(poly([[-150, -200], [150, -200], [150, -170], [-150, -170]]), WD, { w: 6 }); C2.cel(poly([[-150, 170], [150, 170], [150, 200], [-150, 200]]), WD, { w: 6 });
    for (const x of [-130, 130]) C2.cel(poly([[x - 10, -170], [x + 10, -170], [x + 10, 170], [x - 10, 170]]), WD, { w: 5 });
    const glass = 'M-100,-170C-100,-60 -14,-30 -14,0C-14,30 -100,60 -100,170L100,170C100,60 14,30 14,0C14,-30 100,-60 100,-170Z';
    C2.cel(glass, 'rgba(220,230,220,0.25)', { w: 5 });
    C2.fill('M-80,-170C-80,-110 -40,-80 -20,-60L20,-60C40,-80 80,-110 80,-170Z', '#d8a850');   // sand gathered in the top (turned)
    C2.fill('M-90,170C-60,140 60,140 90,170Z', '#d8a850');
    C2.line('M0,-60L0,140', { w: 4, col: '#e8c070' });
    P.spec(C2, [[-80, -150], [-60, -90], [-30, -40]], 10, 0.7); P.spec(C2, [[-80, 150], [-60, 90], [-30, 40]], 10, 0.5);
  });
  for (let i = 0; i < 40; i++) { const a = C.r() * Math.PI * 2, d = 200 + C.r() * 220; C.raw(`<circle cx="${f(560 + Math.cos(a) * d * 1.3)}" cy="${f(306 + Math.sin(a) * d * 0.7)}" r="${f(1.5 + C.r() * 3)}" fill="#f0d080" opacity="${(0.4 + C.r() * 0.5).toFixed(2)}"/>`); }
  return C.svg();
};
