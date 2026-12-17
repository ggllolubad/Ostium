'use strict';
// Pin the Poppet: "Straw takes the shape you tell it. Then it takes the pin." Close on the straw poppet held up in a
// bandaged fist and the long pin driven down into its chest; the hex flares at the point, and beyond, the foe
// doubles over in the same place.
const { Card, smooth, poly, capsule, fist, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('pp', { seed: 137, pal, focus: [600, 290], rays: 22, core: 1.2 });
  P.at(C, 960, 360, 26, 1.0, C2 => { const D = '#160620', st = `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.7"`;
    C2.fill(smooth([[-70, 300], [-60, 90], [-20, -10], [50, 0], [80, 110], [70, 300]]), D, 1, st);
    C2.fill(smooth([[30, -10], [50, -90], [96, -100], [110, -50], [80, 0]]), D, 1, st);
    C2.raw(`<circle cx="30" cy="60" r="26" fill="${pal[3]}" opacity="0.75"/>`); });
  // the bandaged forearm up from the bottom, the fist round the poppet's legs
  const BAND = C.lin('#e0d2b0', '#7a6a4a', 100);
  C.cel(capsule([420, 700], [560, 470], 70, 58), BAND, { w: 6, rim: [6, -4] });
  for (let i = 0; i < 6; i++) C.line(`M${440 + i * 22},${660 - i * 36}l90,-30`, { w: 3, op: 0.55 });
  // the poppet: a straw body bound with red thread, button eyes, arms out
  P.at(C, 590, 330, -8, 1.5, C2 => {
    const ST = C2.lin('#e8c870', '#8a6a28', 110);
    C2.cel(smooth([[-50, -40], [50, -40], [60, 60], [30, 140], [-30, 140], [-60, 60]]), ST, { w: 5 });
    C2.cel(smooth([[-60, -20], [-140, -40], [-150, -10], [-60, 20]]), ST, { w: 5 }); C2.cel(smooth([[60, -20], [140, -50], [150, -16], [60, 20]]), ST, { w: 5 });
    C2.cel('M-48,-40a48,48 0 1,1 96,0a48,48 0 1,1 -96,0', ST, { w: 5 });
    for (let i = 0; i < 12; i++) C2.line(`M${-40 + i * 7},${-60 + (i % 3) * 30}l${4 - (i % 2) * 8},26`, { w: 2, col: '#7a5a18', op: 0.7 });
    for (const y of [-10, 60, 110]) C2.line(`M-56,${y}L56,${y + 6}`, { w: 6, col: '#b01e1e' });
    C2.raw('<path d="M-30,-56l14,14M-16,-56l-14,14" stroke="#140a06" stroke-width="5"/><circle cx="22" cy="-48" r="10" fill="#2a2a30" stroke="#140a06" stroke-width="3"/>');
    C2.line('M-20,-14Q0,-4 20,-14', { w: 4 });
  });
  fist(C, [580, 520], -72, 1.25, { glove: '#d8c8a4' });
  // the pin driven in from above at a slant, the hex flaring where it enters
  const pin = [600, 360];
  P.at(C, pin[0], pin[1], 53, 1.5, C2 => { C2.cel('M0,-3L-300,-5L-306,0L-300,5L0,3L16,0Z', C2.lin('#f0f2f6', '#7a8088', 90), { w: 3.5, tone: 0 }); C2.raw('<circle cx="-316" cy="0" r="18" fill="#c41e2a" stroke="#140a06" stroke-width="4"/><circle cx="-322" cy="-6" r="6" fill="#ff8a90"/>'); });
  C.glow(pin[0], pin[1], 140, pal[3], 0.85);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9 + 0.3, r = 80 + (i % 2) * 50; C.line(`M${pin[0]},${pin[1]}L${f(pin[0] + Math.cos(a) * r * 0.5)},${f(pin[1] + Math.sin(a) * r * 0.5)}L${f(pin[0] + Math.cos(a + 0.2) * r)},${f(pin[1] + Math.sin(a + 0.2) * r)}`, { w: 4, col: '#f6e6ff', op: 0.9 }); }
  return C.svg();
};
