'use strict';
// Coffin Nail: "It was always going to happen. Why wait?" A hammer drives a long iron nail into a coffin lid; the
// lid splits and nothing seeps out of the crack.
const { Card, smooth, poly, capsule, fist, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('cn', { seed: 371, pal, focus: [600, 330], rays: 20, course: 'void' });
  // the lid, seen steep, its planks running away from us
  const WD = C.lin('#6a4a2e', '#24160c', 100);
  C.cel(poly([[200, 612], [420, 250], [880, 230], [1040, 612]]), WD, { w: 7, shadow: poly([[700, 200], [1100, 200], [1100, 640], [800, 640]]) });
  for (const t of [0.25, 0.5, 0.75]) C.line(`M${200 + 840 * t},612L${420 + 460 * t},${250 - 20 * t}`, { w: 4, op: 0.7 });
  for (const [x, y] of [[440, 290], [860, 270], [300, 560], [980, 560]]) C.raw(`<circle cx="${x}" cy="${y}" r="9" fill="#2a2a30" stroke="#140a06" stroke-width="3"/>`);
  // the crack, with the void seeping up through it
  C.line('M600,350L560,430L620,500L580,612', { w: 14, col: '#0a0410' });
  C.ef('void', [592, 470], 80, [0, -1]);
  // the nail, driven half in, and the hammer coming down on its head
  P.at(C, 600, 340, 0, 1, C2 => { C2.cel(poly([[-10, -170], [10, -170], [7, 0], [0, 20], [-7, 0]]), C2.lin('#9aa0a8', '#3a3e46', 0), { w: 4 }); C2.cel(smooth([[-34, -182], [34, -182], [30, -166], [-30, -166]]), '#5a5e66', { w: 4 }); });
  C.burst([600, 160], 90, { dir: [0, -1] });
  P.at(C, 640, 80, 28, 1.2, C2 => { C2.cel(capsule([0, 0], [340, -10], 14, 16), C2.lin('#6a4a30', '#2a1a10', 90), { w: 5 }); C2.cel(poly([[-70, -40], [40, -44], [44, 40], [-70, 44]]), P.steelFill(C2), { w: 6 }); C2.cel(poly([[-96, -30], [-70, -34], [-70, 34], [-96, 30]]), '#4a4e56', { w: 5 }); });
  fist(C, [640 + Math.cos(28 * Math.PI / 180) * 300, 80 + Math.sin(28 * Math.PI / 180) * 300], 28, 1.1, { glove: '#c48a62' });
  C.streaks({ from: [600, 120], dir: [-0.5, -1], n: 8, len: 200, spread: 80, col: pal[3], op: 0.4 });
  return C.svg();
};
