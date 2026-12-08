'use strict';
// The Great Bell: "The great bell has not rung since the flood. It rings for you." The bell caught at the top of its
// swing, the clapper striking; the sound breaks out of it in rings and the cracked bronze glows.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('gb', { seed: 227, pal, focus: [560, 330], rays: 22, core: 1.1 });
  for (const [r, w, op] of [[300, 12, 0.6], [400, 9, 0.45], [500, 7, 0.32], [610, 5, 0.22]]) C.raw(`<path d="M${560 - r},${360}A${r},${r * 0.8} 0 0 1 ${560 + r},${360}" fill="none" stroke="${pal[3]}" stroke-width="${w}" opacity="${op}" transform="rotate(-22 560 330)"/>`);
  // the yoke beam it hangs from, off the top
  P.at(C, 560, 60, -22, 1, C2 => { C2.cel(poly([[-420, -40], [420, -40], [420, 20], [-420, 20]]), C2.lin('#6a4a2a', '#2a1a10', 90), { w: 6 }); });
  P.at(C, 560, 80, -22, 1.05, C2 => {
    const BR = C2.lin('#f0c870', '#6a4614', 110);
    C2.cel(smooth([[-70, 0], [70, 0], [100, 90], [130, 260], [210, 380], [230, 420], [-230, 420], [-210, 380], [-130, 260], [-100, 90]], true, 0.6), BR, { w: 8, rim: [8, -2], shadow: smooth([[20, -10], [260, -10], [260, 440], [60, 440]]) });
    C2.cel(smooth([[-232, 400], [232, 400], [236, 440], [-236, 440]], true, 0.4), '#8a6420', { w: 6 });
    for (const y of [110, 150]) C2.line(`M${-104 - (y - 90) * 0.2},${y}L${104 + (y - 90) * 0.2},${y}`, { w: 5 });
    C2.raw('<text x="0" y="136" text-anchor="middle" font-family="serif" font-size="26" fill="#3a2408">+ IHS +</text>');
    P.spec(C2, [[-150, 360], [-110, 250], [-80, 120]], 18, 0.6);
    C2.line('M60,190L90,250L70,300L110,360', { w: 9, col: '#140a06' }); C2.line('M60,190L90,250L70,300L110,360', { w: 4, col: pal[3] });   // the crack, glowing
    C2.cel(smooth([[-34, -50], [34, -50], [40, 10], [-40, 10]]), '#5a3a14', { w: 5 });
    // the clapper swung out against the lip
    C2.line('M0,40L170,400', { w: 14 }); C2.line('M0,40L170,400', { w: 7, col: '#4a4a52' });
    C2.raw('<circle cx="176" cy="414" r="30" fill="#3a3a42" stroke="#140a06" stroke-width="6"/>');
  });
  C.burst([800, 470], 120, { dir: [1, 0.3] });
  // the foes below covering their ears, small and dark against the rings
  for (const [x, s] of [[160, 0.9], [960, 0.8], [1060, 0.7]]) P.at(C, x, 612, 0, s, C2 => { C2.fill(smooth([[-60, 0], [-56, -150], [-30, -230], [30, -230], [56, -150], [60, 0]]), '#14061c', 1, `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.6"`); C2.fill(smooth([[-40, -230], [-50, -300], [0, -330], [50, -300], [40, -230]]), '#14061c'); C2.fill('M-60,-300l-30,-30l20,60zM60,-300l30,-30l-20,60z', '#14061c'); });
  return C.svg();
};
