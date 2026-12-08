'use strict';
// Death's Head: "Nigredo. First the matter must be blackened, then it can be made." A skull sinking into black
// matter in the crucible; the black crawls up over it and boils off in violet smoke.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('bk', { seed: 223, pal, focus: [560, 250], rays: 18, core: 1.2 });
  // smoke boiling up off it in curls
  for (let i = 0; i < 6; i++) { const x = 440 + i * 50, h = 200 + (i % 3) * 60; C.line(`M${x},330C${x - 60},${330 - h * 0.4} ${x + 70},${330 - h * 0.7} ${x + (i % 2 ? 40 : -40)},${330 - h}`, { w: 26 - i * 2, col: '#2a0e36', op: 0.8 }); C.line(`M${x},330C${x - 60},${330 - h * 0.4} ${x + 70},${330 - h * 0.7} ${x + (i % 2 ? 40 : -40)},${330 - h}`, { w: 6, col: pal[3], op: 0.5 }); }
  // the crucible, tipped toward us, glowing at the lip
  P.at(C, 560, 470, -10, 1, C2 => {
    C2.cel(smooth([[-260, -90], [260, -90], [230, 60], [140, 150], [-140, 150], [-230, 60]], true, 0.6), C2.lin('#6a5a6e', '#1a1220', 110), { w: 7, rim: [6, -4], shadow: poly([[0, -100], [300, -100], [300, 170], [0, 170]]) });
    C2.raw('<ellipse cx="0" cy="-90" rx="260" ry="50" fill="#0a0410" stroke="#140a06" stroke-width="6"/>');
    C2.raw(`<ellipse cx="0" cy="-90" rx="250" ry="44" fill="none" stroke="${pal[3]}" stroke-width="4" opacity="0.6"/>`);
  });
  // the skull, half sunk, the black running up over its crown
  P.at(C, 560, 250, 8, 1.6, C2 => {
    const B = C2.lin('#f0e6cc', '#8a7a5a', 120);
    C2.cel(smooth([[-90, -10], [-80, -90], [-20, -130], [50, -124], [96, -70], [96, 10], [70, 50], [40, 60], [-50, 60], [-84, 40]]), B, { w: 6, shadow: smooth([[20, -140], [120, -140], [120, 80], [10, 80]]) });
    C2.raw('<path d="M-60,-30C-60,-60 -16,-62 -14,-30C-14,0 -56,4 -60,-30Z" fill="#0a0410" stroke="#140a06" stroke-width="4"/><path d="M14,-30C14,-62 60,-62 62,-30C62,0 18,4 14,-30Z" fill="#0a0410" stroke="#140a06" stroke-width="4"/>');
    C2.raw(`<circle cx="-36" cy="-28" r="7" fill="${pal[3]}"/><circle cx="38" cy="-28" r="6" fill="${pal[3]}"/><path d="M-6,6L4,-8L12,8Z" fill="#0a0410"/>`);
    for (let i = 0; i < 6; i++) C2.raw(`<path d="M${-40 + i * 15},${36 + (i % 2) * 2}l${4 + (i % 3)},${14 - (i % 2) * 4}l${6 - (i % 2)},${-14 + (i % 2) * 3}z" fill="#e8dcc0" stroke="#140a06" stroke-width="2.5"/>`);
    C2.line('M40,-120L30,-80L50,-60', { w: 3.5 });
    // the black crawling up: tar over the crown and down the face in runnels
    C2.fill('M-90,50C-70,30 -40,40 -30,26C-10,10 10,30 30,20C50,10 70,30 92,24L96,80L-90,80Z', '#0a0410');
    for (const [x, l] of [[-30, 50], [10, 34], [56, 44]]) C2.fill(`M${x - 8},-4q8,${l} 0,${l + 14}q-8,${-l} 0,${-l - 14}z`.replace(/^M(\S+?),(\S+?)q/, (m, a, b) => `M${a},${b}q`), '#0a0410');
    C2.fill('M-40,-118C-20,-132 10,-134 30,-126C10,-120 -10,-112 -26,-100Z', '#0a0410', 0.9);
  });
  return C.svg();
};
