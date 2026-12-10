'use strict';
// Ground Coat (hybrid): a broad brush laying a thick, even first coat of ink across a sheet of vellum tacked to a board,
// slow and covering (not Spatter's flung drops). The coat runs from the sheet's left edge to the brush, the grain of the
// strokes in it, a bead of wet ink at its front edge; the act moves left to right.
const hy = require('../hy');
const E = require('../elem');
const T = require('../scene3');
// attuned: the coat is the hero's course (water by default; render_all draws the course variants through this file)
module.exports = course => {
  const C = hy.card('el_lay_the_ground', { land: [700, 380], course }), pal = C.pal, c = E.col(C.course), ink = c.outer;
  C.fill('M0,540L1120,526L1120,612L0,612Z', '#140e0a');
  const P = T.coatedPanel(C, [[190, 250], [960, 222], [1010, 470], [140, 512]], { edge: 0.56, ink, seed: 5 });
  // the brush at the wet edge, pressed flat, its handle rising up and back to the upper left
  // the brush at the wet edge, pressed flat across most of the sheet's depth, its handle leaning on ahead up to the right
  const E0 = [P.e0[0] + 22, P.e0[1] + 44], E1 = [P.e1[0] + 6, P.e1[1] - 40];
  T.broadBrush(C, [E0[0] - 96, E0[1] + 6], [E1[0] - 100, E1[1] + 2], E0, E1, [1010, 140], { ink });
  C.streaks({ from: [560, 260], dir: [1, -0.05], n: 6, len: 160, spread: 120, col: pal[3], op: 0.3 });
  return C.svg();
};
module.exports.courses = true;
