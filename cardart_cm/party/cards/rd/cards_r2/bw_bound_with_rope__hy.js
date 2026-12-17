'use strict';
// Bound Fast: a split stave bound whole again, the rope wound tight round the break and its end still in the coil at
// the foot; the splinters pressed back into the grain.
const K = require('../r2kit'), { hy, f, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('bw_bound_with_rope', { land: [560, 260] });
  // the stave: a thick oak spar standing upright, its foot planted in the floor, split down its middle where the rope holds it
  C.raw(`<ellipse cx="500" cy="598" rx="330" ry="26" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  C.g('translate(620,304) rotate(-3)', C2 => {
    // a spar broken off at the top in a jagged end, grain running its length, and the split gaping above and below the rope
    C2.cel(poly([[-46, -250], [-30, -282], [-12, -262], [4, -300], [22, -270], [42, -290], [50, 290], [-40, 296]]), '#6a4a2c', { w: 6, shadow: poly([[10, -300], [60, -300], [60, 300], [10, 300]]) });
    for (const x of [-30, -14, 18, 32]) C2.line(`M${x},-250C${x + 4},-120 ${x - 4},60 ${x + 2},280`, { w: 2.5, col: '#3a2614', op: 0.7 });
    C2.cel(poly([[-6, -160], [8, -150], [2, -96], [12, -40], [-4, 20], [8, 90], [-2, 150], [-14, 150], [-6, 90], [-18, 20], [-2, -40], [-12, -96]]), '#140a06', { w: 2 });
    for (const [x, y, a] of [[10, -150, -30], [-14, -120, 200], [12, 140, 30], [-16, 120, 160]]) C2.cel(poly([[x, y], [x + Math.cos(a * Math.PI / 180) * 40, y + Math.sin(a * Math.PI / 180) * 40 - 6], [x, y + 10]]), '#8a6440', { w: 3 });
    for (const y of [-70, -20, 30, 80]) { C2.cel(smooth([[-58, y - 16], [58, y - 22], [62, y + 6], [-56, y + 14]]), '#a8885a', { w: 4 }); for (const x of [-36, -12, 12, 36]) C2.line(`M${x - 6},${y - 14}L${x + 8},${y + 10}`, { w: 2.5, col: '#5a4028', op: 0.8 }); }
  });
  K.obj(C, 'bw_bound_with_rope', { at: [360, 470], h: 260, rot: 0 });
  C.line('M440,430C500,410 540,420 566,388', { w: 22, col: '#140a06' }); C.line('M440,430C500,410 540,420 566,388', { w: 13, col: '#a8885a' });
  return C.svg();
};
