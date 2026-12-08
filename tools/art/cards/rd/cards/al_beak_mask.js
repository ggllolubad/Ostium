'use strict';
// Beak Mask: "Herbs in the beak, glass in the eyes. The plague never sees your face." The mask close and turned,
// its glass eyes lit; the herb smoke pours from the beak and curls round as a ward, and the plague breaks on it.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.skill, C = new Card('bm', { seed: 239, pal, focus: [560, 280], rays: 18, core: 1.2 });
  // the plague: sickly green motes coming in from the right, stopped at the smoke
  for (let i = 0; i < 30; i++) { const x = 900 + C.r() * 220, y = 40 + C.r() * 540; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + C.r() * 8)}" fill="#8aa83a" opacity="0.7" stroke="#140a06" stroke-width="2"/>`); }
  // the herb smoke: a broad curling ribbon round the mask, a ward
  const sm = 'M760,420C1000,420 1040,180 860,110C700,50 420,60 300,170C180,280 230,470 420,520C560,560 700,520 760,420';
  C.line(sm, { w: 90, col: '#cfe8d8', op: 0.25 }); C.line(sm, { w: 44, col: '#e8f6ee', op: 0.45 }); C.line(sm, { w: 10, col: '#ffffff', op: 0.7 });
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${600 + i * 30},${430 + (i % 2) * 10}l6,-10l6,10l-6,4z" fill="#6aa040" stroke="#140a06" stroke-width="2"/>`);   // leaves tumbling in it
  P.at(C, 470, 280, -16, 1.35, C2 => {
    const L = C2.lin('#8a5a36', '#2e1a0c', 110);
    C2.cel(smooth([[-150, -60], [-70, -150], [40, -150], [110, -90], [120, 20], [80, 110], [-40, 140], [-140, 70]]), L, { w: 7, rim: [8, -2], shadow: smooth([[0, 0], [160, -40], [160, 160], [0, 160]]) });   // the hood and face
    C2.cel(smooth([[60, -40], [300, 60], [440, 150], [430, 166], [280, 120], [70, 70]], true, 0.6), L, { w: 7, rim: [6, -6], shadow: poly([[60, 30], [450, 140], [450, 200], [60, 120]]) });   // the beak, long and curved down
    for (let i = 0; i < 4; i++) C2.line(`M${120 + i * 70},${-5 + i * 30}l-10,${50 - i * 6}`, { w: 3, op: 0.6 });   // stitched seams
    for (const [x, y, r] of [[-40, -40, 44], [60, -46, 34]]) { C2.raw(`<circle cx="${x}" cy="${y}" r="${r + 12}" fill="#b89040" stroke="#140a06" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C2.rad('#ffffff', pal[2], 0.4, 0.35, 0.8)}" stroke="#140a06" stroke-width="4"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#fff"/>`); C2.glow(x, y, r * 2.4, pal[3], 0.6); }
    C2.cel(smooth([[-160, -70], [-90, -190], [60, -200], [140, -120], [60, -150], [-60, -150]]), '#1e140c', { w: 6 });   // hat brim
  });
  return C.svg();
};
